import { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  FileSpreadsheet,
  Link2,
  LogOut,
  PlusCircle,
  Send,
  Settings2,
  X,
} from 'lucide-react';
import {
  ARTICULATION_OPTIONS,
  DYNAMIC_CHANGE_OPTIONS,
  DYNAMICS_OPTIONS,
  SCENES,
  TIMBRE_OPTIONS,
  TONALITY_OPTIONS,
} from '../data/musicCurriculum';
import {
  clearAccessToken,
  getAccessToken,
  googleSignIn,
  initAuth,
  logout,
} from '../lib/googleAuth';
import {
  APPS_SCRIPT_TEMPLATE,
  createSubmissionSpreadsheet,
  extractSpreadsheetId,
  fetchSpreadsheetMetadata,
  isValidAppsScriptUrl,
  SheetsApiError,
  SpreadsheetMetadata,
  submitMemoViaWebhook,
  testAppsScriptWebhook,
} from '../lib/sheetsService';
import { ScoringMemo } from '../types/music';
import { GoogleSignInButton } from './GoogleSignInButton';

const WEBHOOK_STORAGE_KEY = 'scene_music_submit_webhook_v1';
const SHEET_META_STORAGE_KEY = 'scene_music_target_sheet_v1';

interface SheetsSubmissionPanelProps {
  memo: ScoringMemo;
}

function getInitialWebhookUrl(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get('submitUrl');
    if (fromQuery && isValidAppsScriptUrl(fromQuery)) {
      window.localStorage.setItem(WEBHOOK_STORAGE_KEY, fromQuery.trim());
      return fromQuery.trim();
    }
    const saved = window.localStorage.getItem(WEBHOOK_STORAGE_KEY);
    if (saved && isValidAppsScriptUrl(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage/URL errors
  }
  const envUrl = import.meta.env.VITE_SUBMIT_WEBHOOK_URL;
  if (typeof envUrl === 'string' && isValidAppsScriptUrl(envUrl)) {
    return envUrl.trim();
  }
  return '';
}

function getInitialSheetInput(): string {
  try {
    const raw = window.localStorage.getItem(SHEET_META_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { spreadsheetId?: string };
      return parsed.spreadsheetId || '';
    }
  } catch {
    // Ignore
  }
  return '';
}

export function SheetsSubmissionPanel({ memo }: SheetsSubmissionPanelProps) {
  // Zero-login student submission webhook state
  const [webhookUrl, setWebhookUrl] = useState<string>(getInitialWebhookUrl);
  const [webhookDraft, setWebhookDraft] = useState<string>(getInitialWebhookUrl);
  const [connectedSheetTitle, setConnectedSheetTitle] = useState<string | null>(
    null
  );
  const [isTestingWebhook, setIsTestingWebhook] = useState(false);

  // Teacher settings panel toggle
  const [showTeacherSetup, setShowTeacherSetup] = useState<boolean>(
    () => !getInitialWebhookUrl()
  );

  // Teacher Google OAuth state (optional, for creating a formatted sheet quickly)
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [sheetInput, setSheetInput] = useState<string>(getInitialSheetInput);
  const [metadata, setMetadata] = useState<SpreadsheetMetadata | null>(null);
  const [isLoadingSheet, setIsLoadingSheet] = useState(false);

  // Submission & modal state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [copiedScript, setCopiedScript] = useState(false);
  const [copiedStudentLink, setCopiedStudentLink] = useState(false);

  useEffect(() => {
    const unsub = initAuth(
      (authedUser) => {
        setUser(authedUser);
        setNeedsAuth(false);
      },
      () => {
        setNeedsAuth(true);
      }
    );
    return () => unsub();
  }, []);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setErrorMsg(null);
    try {
      const res = await googleSignIn();
      if (res) {
        setUser(res.user);
        setNeedsAuth(false);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Google 로그인에 실패했습니다. 팝업 차단을 확인해 주세요.'
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setNeedsAuth(true);
    setMetadata(null);
  };

  const handleCreateNewSheet = async () => {
    const token = await getAccessToken();
    if (!token) {
      setNeedsAuth(true);
      return;
    }

    setIsLoadingSheet(true);
    setErrorMsg(null);
    try {
      const created = await createSubmissionSpreadsheet(token);
      setMetadata(created);
      setSheetInput(created.spreadsheetId);
      window.localStorage.setItem(
        SHEET_META_STORAGE_KEY,
        JSON.stringify({ spreadsheetId: created.spreadsheetId })
      );
    } catch (err) {
      if (err instanceof SheetsApiError && err.status === 401) {
        clearAccessToken();
        setNeedsAuth(true);
      }
      setErrorMsg(
        err instanceof Error
          ? err.message
          : '새 스프레드시트를 생성하지 못했습니다.'
      );
    } finally {
      setIsLoadingSheet(false);
    }
  };

  const handleConnectExistingSheet = async () => {
    const id = extractSpreadsheetId(sheetInput);
    if (!id) {
      setErrorMsg('올바른 Google 스프레드시트 주소 또는 ID를 입력해 주세요.');
      return;
    }
    const token = await getAccessToken();
    if (!token) {
      setNeedsAuth(true);
      return;
    }

    setIsLoadingSheet(true);
    setErrorMsg(null);
    try {
      const meta = await fetchSpreadsheetMetadata(id, token);
      setMetadata(meta);
      window.localStorage.setItem(
        SHEET_META_STORAGE_KEY,
        JSON.stringify({ spreadsheetId: meta.spreadsheetId })
      );
    } catch (err) {
      if (err instanceof SheetsApiError && err.status === 401) {
        clearAccessToken();
        setNeedsAuth(true);
      }
      setErrorMsg(
        err instanceof Error
          ? err.message
          : '스프레드시트 정보를 불러오지 못했습니다.'
      );
    } finally {
      setIsLoadingSheet(false);
    }
  };

  const handleSaveAndTestWebhook = async () => {
    const trimmed = webhookDraft.trim();
    if (!isValidAppsScriptUrl(trimmed)) {
      setErrorMsg(
        '올바른 Google Apps Script 웹 앱 주소(https://script.google.com/macros/s/.../exec)를 입력해 주세요.'
      );
      return;
    }

    setIsTestingWebhook(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const result = await testAppsScriptWebhook(trimmed);
      setWebhookUrl(trimmed);
      window.localStorage.setItem(WEBHOOK_STORAGE_KEY, trimmed);
      setConnectedSheetTitle(result.title || '교사용 Google 스프레드시트');
      setSuccessMsg(
        `연결 성공! '${result.title || '교사용 시트'}'에 학생 무로그인 제출이 활성화되었습니다.`
      );
    } catch {
      // Even if GET CORS check is restricted in sandbox, save the valid URL
      setWebhookUrl(trimmed);
      window.localStorage.setItem(WEBHOOK_STORAGE_KEY, trimmed);
      setConnectedSheetTitle('교사용 Google 스프레드시트');
      setSuccessMsg(
        '웹 앱 주소가 저장되었습니다. 아래 제출 버튼으로 테스트 제출을 해보세요.'
      );
    } finally {
      setIsTestingWebhook(false);
    }
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(APPS_SCRIPT_TEMPLATE);
      setCopiedScript(true);
      window.setTimeout(() => setCopiedScript(false), 2200);
    } catch {
      // Ignore
    }
  };

  const handleCopyStudentLink = async () => {
    if (!webhookUrl) return;
    try {
      const shareUrl = `${window.location.origin}${
        window.location.pathname
      }?submitUrl=${encodeURIComponent(webhookUrl)}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopiedStudentLink(true);
      window.setTimeout(() => setCopiedStudentLink(false), 2200);
    } catch {
      // Ignore
    }
  };

  const handleOpenConfirm = () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!memo.studentName.trim()) {
      setErrorMsg('제출 전 위쪽 "학번 / 이름" 칸을 먼저 입력해 주세요.');
      return;
    }
    if (!webhookUrl) {
      setErrorMsg(
        '아직 선생님 시트 제출 주소가 연결되지 않았습니다. 아래 "교사용 시트 연동 설정"에서 웹 앱 주소를 연결해 주세요.'
      );
      setShowTeacherSetup(true);
      return;
    }
    setShowConfirmModal(true);
  };

  const handleConfirmSubmit = async () => {
    if (!webhookUrl) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await submitMemoViaWebhook(webhookUrl, memo);
      setShowConfirmModal(false);
      setSuccessMsg(
        res.unverified
          ? `${memo.studentName.trim()} 학생의 설계 내용이 선생님 Google 시트로 전송되었습니다.`
          : `${memo.studentName.trim()} 학생의 설계 내용이 선생님 Google 시트에 정상 제출되었습니다.`
      );
    } catch (err) {
      setShowConfirmModal(false);
      setErrorMsg(
        err instanceof Error
          ? err.message
          : '제출 중 오류가 발생했습니다. 웹 앱 배포 권한이 "모든 사용자"로 되어 있는지 확인해 주세요.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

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

  return (
    <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6 sm:p-8 no-print">
      {/* Primary Student Submission Header (No Google Sign-In Required) */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700">
            <FileSpreadsheet className="h-4 w-4" />
            <span>구글 로그인 없는 일괄 제출</span>
          </div>
          <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
            선생님 Google 스프레드시트로 바로 제출하기
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            학생은 별도의 Google 계정 로그인 없이 위 설계 내용을 입력한 뒤 버튼 한 번으로 제출할 수 있습니다.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowTeacherSetup((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          <Settings2 className="h-3.5 w-3.5 text-slate-500" />
          <span>교사용 시트 연동 설정</span>
          {showTeacherSetup ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {/* Feedback Alerts */}
      {errorMsg && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="mt-5 flex items-center gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Student Action Bar */}
      <div className="mt-5 flex flex-col justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50 p-5 sm:flex-row sm:items-center">
        <div>
          <div className="text-sm font-semibold text-slate-900">
            {webhookUrl
              ? `제출 준비 완료 · ${
                  connectedSheetTitle || '선생님 Google 시트 연결됨'
                }`
              : '교사용 제출 주소가 아직 연결되지 않았습니다'}
          </div>
          <p className="mt-1 text-xs text-slate-600">
            {webhookUrl
              ? 'Google 로그인 없이 학번/이름과 6대 요소 설계 내용이 교사 시트에 한 행으로 추가됩니다.'
              : '선생님이 아래 연동 설정에서 웹 앱 주소를 1회 연결하고 학생 공유 링크를 배포해 주세요.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenConfirm}
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          <Send className="h-4 w-4" />
          <span>선생님 시트로 바로 제출하기</span>
        </button>
      </div>

      {/* Teacher Setup Section (1-time setup by teacher) */}
      {showTeacherSetup && (
        <div className="mt-6 space-y-6 border-t border-slate-200 pt-6">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              교사용 초기 설정 (한 번만 설정하면 모든 학생이 로그인 없이 제출 가능)
            </h3>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              내 Google 계정의 스프레드시트에 학생 제출을 자동으로 쌓으려면, 시트에 아래 Apps Script를 1회 등록하고 웹 앱 URL을 연결하세요.
            </p>
          </div>

          {/* Step A: Optional Google Sheet Creation with Teacher OAuth */}
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-indigo-700">
                  1단계 (선택) · 내 계정에 제출용 시트 만들기
                </div>
                <div className="mt-0.5 text-xs text-slate-600">
                  이미 사용 중인 Google 스프레드시트가 있다면 이 단계를 건너뛰고 바로 2단계로 진행해도 됩니다.
                </div>
              </div>

              {needsAuth ? (
                <GoogleSignInButton
                  onClick={handleLogin}
                  disabled={isLoggingIn}
                />
              ) : (
                <div className="flex items-center gap-2.5">
                  <span className="text-xs text-slate-600">
                    {user?.email}
                  </span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-50"
                  >
                    <LogOut className="h-3 w-3" />
                    <span>로그아웃</span>
                  </button>
                </div>
              )}
            </div>

            {!needsAuth && (
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => void handleCreateNewSheet()}
                  disabled={isLoadingSheet}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60 whitespace-nowrap"
                >
                  <PlusCircle className="h-3.5 w-3.5" />
                  <span>
                    {isLoadingSheet
                      ? '생성 중...'
                      : '내 계정에 새 제출용 시트 만들기'}
                  </span>
                </button>

                <input
                  type="text"
                  placeholder="또는 기존 시트 URL/ID 확인"
                  value={sheetInput}
                  onChange={(e) => setSheetInput(e.target.value)}
                  className="min-w-[220px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => void handleConnectExistingSheet()}
                  disabled={isLoadingSheet}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  <Link2 className="h-3.5 w-3.5" />
                  <span>시트 열기</span>
                </button>

                {metadata && (
                  <a
                    href={metadata.spreadsheetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 underline ml-1 whitespace-nowrap"
                  >
                    <span>‘{metadata.title}’ 바로 열기</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Step B: Apps Script Copy & Guide */}
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-indigo-700">
                  2단계 · Google 시트에 무로그인 제출 스크립트 배포
                </div>
                <ol className="mt-1.5 list-decimal list-inside space-y-1 text-xs text-slate-700 leading-relaxed">
                  <li>
                    내 Google 스프레드시트 상단 메뉴에서{' '}
                    <strong className="font-semibold">확장 프로그램 &gt; Apps Script</strong>
                    를 엽니다.
                  </li>
                  <li>
                    기존 코드를 지우고 아래 스크립트를 붙여넣은 뒤 저장(Ctrl+S)합니다.
                  </li>
                  <li>
                    우측 상단 <strong className="font-semibold">배포 &gt; 새 배포</strong>에서 유형을{' '}
                    <strong className="font-semibold">웹 앱</strong>으로 고르고,{' '}
                    ‘다음 사용자 권한으로 실행: <strong className="font-semibold">나</strong>’,{' '}
                    ‘액세스 권한이 있는 사용자: <strong className="font-semibold">모든 사용자</strong>’로 배포합니다.
                    <span className="text-slate-500">
                      {' '}
                      (경고 화면이 뜨면 고급 &gt; 안전하지 않음으로 이동을 누르면 됩니다)
                    </span>
                  </li>
                </ol>
              </div>

              <button
                type="button"
                onClick={() => void handleCopyScript()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 whitespace-nowrap shrink-0"
              >
                {copiedScript ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>스크립트 복사 완료</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Apps Script 코드 복사</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Step C: Paste Web App URL & Share Link */}
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-3">
            <div className="text-xs font-semibold text-indigo-700">
              3단계 · 웹 앱 URL 연결 및 학생 공유 링크 복사
            </div>
            <div className="flex flex-wrap gap-2 sm:flex-nowrap">
              <input
                type="url"
                placeholder="https://script.google.com/macros/s/.../exec"
                value={webhookDraft}
                onChange={(e) => setWebhookDraft(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              />
              <button
                type="button"
                onClick={() => void handleSaveAndTestWebhook()}
                disabled={isTestingWebhook}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                <Link2 className="h-4 w-4" />
                <span>{isTestingWebhook ? '연결 중...' : '연결 저장'}</span>
              </button>
            </div>

            {webhookUrl && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3">
                <p className="text-xs text-slate-600">
                  아래 링크를 학생들에게 공유하면 학생들이 열자마자 구글 로그인 없이 바로 선생님 시트로 제출할 수 있습니다.
                </p>
                <button
                  type="button"
                  onClick={() => void handleCopyStudentLink()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-800 hover:bg-indigo-100 whitespace-nowrap shrink-0"
                >
                  {copiedStudentLink ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span>학생 공유용 링크 복사됨</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>학생용 무로그인 제출 링크 복사</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-sheet-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h3
                  id="confirm-sheet-title"
                  className="font-display text-lg font-bold text-slate-900"
                >
                  선생님 Google 시트로 제출할까요?
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  제출 확정 시 아래 설계 내용이 교사 시트에 한 행으로 추가됩니다.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                aria-label="닫기"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500 shrink-0">제출자</dt>
                <dd className="font-semibold text-slate-900 text-right">
                  {memo.studentName.trim()}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500 shrink-0">선택 장면</dt>
                <dd className="text-slate-800 text-right">{sceneTitle}</dd>
              </div>
              <div className="border-t border-slate-100 pt-2.5 text-xs text-slate-600 leading-relaxed">
                <span className="font-semibold text-slate-800">선택한 6대 요소: </span>
                <span className="font-mono-tabular">{memo.config.bpm} BPM</span> ·{' '}
                {dynLabel} · {dynChangeLabel} · {tonalityLabel} · {timbreLabel} ·{' '}
                {articulationLabel}
              </div>
            </dl>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                disabled={isSubmitting}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                취소
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmSubmit()}
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 whitespace-nowrap"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{isSubmitting ? '제출 중...' : '제출 확정'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
