import {
  ARTICULATION_OPTIONS,
  DYNAMIC_CHANGE_OPTIONS,
  DYNAMICS_OPTIONS,
  SCENES,
  TIMBRE_OPTIONS,
  TONALITY_OPTIONS,
} from '../data/musicCurriculum';
import { ScoringMemo } from '../types/music';

export interface SpreadsheetMetadata {
  spreadsheetId: string;
  title: string;
  spreadsheetUrl: string;
  sheets: string[];
}

export class SheetsApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export const SUBMISSION_HEADERS = [
  '제출 일시',
  '학번/이름',
  '선택 장면',
  '수행평가 실제 장면 메모',
  '01 빠르기 (BPM)',
  '빠르기 선택 이유',
  '02 셈여림',
  '셈여림 선택 이유',
  '03 셈여림의 변화',
  '변화 선택 이유',
  '04 조성',
  '조성 선택 이유',
  '05 악기의 음색',
  '음색 선택 이유',
  '06 주법',
  '주법 선택 이유',
];

export function extractSpreadsheetId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const urlMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (urlMatch?.[1]) return urlMatch[1];
  if (/^[a-zA-Z0-9-_]{20,}$/.test(trimmed)) return trimmed;
  return null;
}

function escapeSheetRange(sheetName: string, range: string): string {
  const escapedName = sheetName.replace(/'/g, "''");
  return encodeURIComponent(`'${escapedName}'!${range}`);
}

export async function fetchSpreadsheetMetadata(
  spreadsheetId: string,
  accessToken: string
): Promise<SpreadsheetMetadata> {
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}?fields=spreadsheetId,spreadsheetUrl,properties.title,sheets.properties.title`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    const msg =
      errData?.error?.message ||
      '스프레드시트 정보를 불러오지 못했습니다. 주소와 권한을 확인해 주세요.';
    throw new SheetsApiError(msg, res.status);
  }

  const data = await res.json();
  const sheets = Array.isArray(data.sheets)
    ? data.sheets
        .map((s: { properties?: { title?: string } }) => s.properties?.title)
        .filter((t: unknown): t is string => typeof t === 'string')
    : [];

  return {
    spreadsheetId: data.spreadsheetId,
    title: data.properties?.title || '제목 없는 스프레드시트',
    spreadsheetUrl:
      data.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${data.spreadsheetId}/edit`,
    sheets,
  };
}

export async function createSubmissionSpreadsheet(
  accessToken: string,
  title = '오늘부터 음악감독(노쌤) 수행평가 설계 제출 현황'
): Promise<SpreadsheetMetadata> {
  const res = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: { title },
      sheets: [{ properties: { title: '제출목록' } }],
    }),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new SheetsApiError(
      errData?.error?.message || '새 스프레드시트를 생성하지 못했습니다.',
      res.status
    );
  }

  const created = await res.json();
  const spreadsheetId = created.spreadsheetId as string;
  const sheetName = created.sheets?.[0]?.properties?.title || '제출목록';

  // Populate header row on the newly created sheet
  await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${escapeSheetRange(sheetName, 'A1:P1')}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        values: [SUBMISSION_HEADERS],
      }),
    }
  );

  return {
    spreadsheetId,
    title: created.properties?.title || title,
    spreadsheetUrl:
      created.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
    sheets: [sheetName],
  };
}

export async function readSheetRows(
  spreadsheetId: string,
  sheetName: string,
  accessToken: string
): Promise<string[][]> {
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${escapeSheetRange(sheetName, 'A1:P50')}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new SheetsApiError(
      errData?.error?.message || '시트 데이터를 읽어오지 못했습니다.',
      res.status
    );
  }

  const data = await res.json();
  return Array.isArray(data.values) ? (data.values as string[][]) : [];
}

export function formatMemoAsRow(memo: ScoringMemo): string[] {
  const sceneTitle =
    SCENES.find((s) => s.id === memo.selectedSceneId)?.title ??
    memo.selectedSceneId;
  const dynLabel =
    DYNAMICS_OPTIONS.find((d) => d.id === memo.config.dynamics)?.term ??
    memo.config.dynamics;
  const dynChangeLabel =
    DYNAMIC_CHANGE_OPTIONS.find((d) => d.id === memo.config.dynamicChange)
      ?.term ?? memo.config.dynamicChange;
  const tonalityLabel =
    TONALITY_OPTIONS.find((t) => t.id === memo.config.tonality)?.name ??
    memo.config.tonality;
  const timbreLabel =
    TIMBRE_OPTIONS.find((t) => t.id === memo.config.timbre)?.name ??
    memo.config.timbre;
  const articulationLabel =
    ARTICULATION_OPTIONS.find((a) => a.id === memo.config.articulation)?.term ??
    memo.config.articulation;

  const timestamp = new Date().toLocaleString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  return [
    timestamp,
    memo.studentName.trim(),
    sceneTitle,
    memo.customSceneNote.trim() || '-',
    `${memo.config.bpm} BPM`,
    memo.rationale.tempo.trim() || '-',
    dynLabel,
    memo.rationale.dynamics.trim() || '-',
    dynChangeLabel,
    memo.rationale.dynamicChange.trim() || '-',
    tonalityLabel,
    memo.rationale.tonality.trim() || '-',
    timbreLabel,
    memo.rationale.timbre.trim() || '-',
    articulationLabel,
    memo.rationale.articulation.trim() || '-',
  ];
}

export async function appendMemoToSheet(
  spreadsheetId: string,
  sheetName: string,
  memo: ScoringMemo,
  accessToken: string
): Promise<void> {
  // Check if sheet is currently empty; if so, insert header row first
  const existing = await readSheetRows(spreadsheetId, sheetName, accessToken);
  if (existing.length === 0) {
    const headerRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        spreadsheetId
      )}/values/${escapeSheetRange(sheetName, 'A1:P1')}?valueInputOption=USER_ENTERED`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ values: [SUBMISSION_HEADERS] }),
      }
    );
    if (!headerRes.ok) {
      const errData = await headerRes.json().catch(() => ({}));
      throw new SheetsApiError(
        errData?.error?.message || '시트 헤더 행을 추가하지 못했습니다.',
        headerRes.status
      );
    }
  }

  const row = formatMemoAsRow(memo);
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${escapeSheetRange(
      sheetName,
      'A1:P1'
    )}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        values: [row],
      }),
    }
  );

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new SheetsApiError(
      errData?.error?.message || '시트에 설계 내용을 제출하지 못했습니다.',
      res.status
    );
  }
}

export const APPS_SCRIPT_TEMPLATE = `const HEADERS = [
  '제출 일시', '학번/이름', '선택 장면', '수행평가 실제 장면 메모',
  '01 빠르기 (BPM)', '빠르기 선택 이유', '02 셈여림', '셈여림 선택 이유',
  '03 셈여림의 변화', '변화 선택 이유', '04 조성', '조성 선택 이유',
  '05 악기의 음색', '음색 선택 이유', '06 주법', '주법 선택 이유'
];

function doGet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheets()[0];
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, title: ss.getName(), rowCount: sheet.getLastRow() }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var data = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheets()[0];
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
    }
    sheet.appendRow(data.row);
    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, rowCount: sheet.getLastRow() }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}`;

export function isValidAppsScriptUrl(url: string): boolean {
  const trimmed = url.trim();
  return /^https:\/\/script\.google\.com\/(a\/macros\/[^/]+\/)?macros\/s\/[a-zA-Z0-9_-]+\/exec(\?.*)?$/.test(
    trimmed
  );
}

export async function testAppsScriptWebhook(
  webhookUrl: string
): Promise<{ ok: boolean; title?: string; rowCount?: number }> {
  const res = await fetch(webhookUrl.trim(), {
    method: 'GET',
    redirect: 'follow',
  });
  if (!res.ok) {
    throw new Error('Apps Script 연결 확인에 실패했습니다.');
  }
  const data = await res.json();
  return data as { ok: boolean; title?: string; rowCount?: number };
}

export async function submitMemoViaWebhook(
  webhookUrl: string,
  memo: ScoringMemo
): Promise<{ ok: boolean; unverified?: boolean; rowCount?: number }> {
  const row = formatMemoAsRow(memo);
  const payload = JSON.stringify({ row });

  try {
    // Use text/plain to avoid CORS preflight (OPTIONS) rejected by Google Apps Script
    const res = await fetch(webhookUrl.trim(), {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: payload,
      redirect: 'follow',
    });

    if (res.ok) {
      const data = await res.json().catch(() => ({ ok: true }));
      if (data && data.ok === false) {
        throw new Error(data.error || '시트 기록 중 오류가 발생했습니다.');
      }
      return { ok: true, rowCount: data?.rowCount };
    }
    throw new Error('웹 앱 응답 오류가 발생했습니다.');
  } catch (err) {
    // Some iframe sandboxes block reading cross-origin redirect responses even when POST succeeded
    if (err instanceof TypeError) {
      await fetch(webhookUrl.trim(), {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: payload,
      });
      return { ok: true, unverified: true };
    }
    throw err;
  }
}

