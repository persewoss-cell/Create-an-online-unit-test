// 앱 설치: 크롬·엣지가 주는 설치 기회(beforeinstallprompt)를 잡아 두었다가 [앱 설치] 버튼에서 쓴다.
// 이 파일은 main.jsx 에서 가장 먼저 불러서, 화면이 뜨기 전에 온 설치 기회도 놓치지 않는다.

let deferred = null;
let installed = false;
const listeners = new Set();
const emit = () => listeners.forEach((f) => f());

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); // 브라우저 기본 안내 대신 우리 버튼으로
    deferred = e;
    emit();
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    deferred = null;
    emit();
  });
}

/** 이미 설치된 앱(홈 화면·바탕화면 아이콘)으로 열었는지 */
export function runningAsApp() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

/** iPhone·iPad (사파리는 설치 버튼 기능이 없어 "홈 화면에 추가"로 안내) */
export function isIOS() {
  const ua = navigator.userAgent || '';
  return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

export function installState() {
  return { canPrompt: !!deferred, installed: installed || runningAsApp() };
}

export function onInstallChange(f) {
  listeners.add(f);
  return () => listeners.delete(f);
}

/** 브라우저의 설치 창을 띄운다. 설치했으면 true */
export async function promptInstall() {
  if (!deferred) return false;
  const e = deferred;
  deferred = null;
  e.prompt();
  const { outcome } = await e.userChoice;
  if (outcome === 'accepted') installed = true;
  emit();
  return outcome === 'accepted';
}

/** 서비스 워커 등록 (배포된 사이트에서만 — 개발 중에는 새로고침이 꼬이지 않게 건너뜀) */
export function registerServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
