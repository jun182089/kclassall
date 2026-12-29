/*!
 * K클래스올 제휴·홍보 배너 일괄 스위치 (v77 · 2026-12-29)
 * ------------------------------------------------------------------
 *  window.__KCA_AFFILIATE_ENABLED__ — 이 값 하나로 사이트 전체의 제휴·홍보 배너를 켜고 끈다.
 *   · false: PC 왼쪽 제휴 카드 · 목록 중간 피드 광고 · 24번째 카드 뒤 하단 제휴 배너 ·
 *            🎒 겨울방학 추천 제휴 카드 · 지도 탭 하단 배너 · 강좌 상세 페이지(class-ads.js) 배너 ·
 *            linkprice 트래킹 픽셀 · '수수료를 제공받습니다' 제휴 고지 문구를 모두 숨긴다(외부 요청 0).
 *            (지우는 것이 아니라 숨기는 것 — 다시 true로 바꾸면 그대로 돌아온다)
 *   · true : 제휴 배너를 다시 표시한다.
 *  다음 검색등록 재신청·애드센스 승인 전까지 false로 둔다.
 *  GA4 추적 · ads.txt · /privacy/ · 가이드 · 강좌 페이지 · 공식 기관 신청 링크는 이 스위치와 무관하다.
 */
window.__KCA_AFFILIATE_ENABLED__ = false;
try {
  if (window.__KCA_AFFILIATE_ENABLED__ !== true) document.documentElement.classList.add("kca-aff-off");
} catch (e) {}
