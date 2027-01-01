// 앱 설치(크롬 "앱 설치")를 위한 서비스 워커.
// 시험 내용이 늘 최신이어야 해서 아무것도 저장(캐시)하지 않는다 — 요청은 모두 그대로 인터넷으로 간다.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
