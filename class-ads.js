/*!
 * K클래스올 강좌 상세 페이지 공통 배너 (v34 · 2026-12-23 / v50 GA4 클릭 추적 · 2026-12-26 / v51 전환 동선 · 2026-12-26)
 * ------------------------------------------------------------------
 * - 981개 강좌 상세 페이지의 <div id="class-ad-slot" data-closed="..."> 한 곳에
 *   메인과 같은 11종 제휴 배너를 한 번에 1개씩 순환 표시한다.
 * - 배너 목록·링크·이미지·수수료 고지 문구는 이 파일 하나로만 관리한다.
 *   (개별 HTML에는 마커와 이 스크립트 로드만 있음 → 이 파일만 고치면 전체 반영)
 * - 페이지를 열 때마다 10초마다 자동 전환(호버·비활성 탭 정지) + 좌우 화살표(‹ ›)·좌우 스와이프(40px) 수동 넘김.
 * - 쿠팡 배너(vendor === "coupang") 바로 아래에 쿠팡 파트너스 수수료 문구를 표시.
 * - v51: ① 활성 페이지 '신청하기' 바로 아래에 쿠팡 슬림 카드 1칸(#detail-apply-ad · ad_slot detail_after_apply)
 *        ② 회전 배너 시작을 무작위 대신 쿠팡 일반 링크(seq 5/7) 중 위 카드와 다른 링크로 시작. */
(function () {
  "use strict";

  /* ===== v50(2026-12-26): GA4 클릭 이벤트 — 제휴 배너 affiliate_click · 기관 신청 apply_click =====
     - /class/{id}/ 1,031장이 모두 이 파일을 로드하므로, 개별 HTML을 고치지 않고 이 한 곳에서 추적한다.
     - 쿠팡 직영 캐러셀(1071774·1071773)은 타 도메인 iframe이라 내부 클릭을 잡을 수 없다(가짜 이벤트 없음).
     - 링크 이동을 막지 않는다(preventDefault 없음) · transport_type: 'beacon' · gtag 없으면 조용히 통과. */
  function kcaV50Network(href) {
    try {
      var h = new URL(href, location.href).hostname.toLowerCase();
      if (/(^|\.)coupang\.com$/.test(h) || /(^|\.)coupa\.ng$/.test(h)) return "coupang";
      if (/(^|\.)linkprice\.com$/.test(h) || /(^|\.)lptag\.net$/.test(h)) return "linkprice";
      if (/(^|\.)toss\.im$/.test(h) || /(^|\.)toss\.shopping$/.test(h) || /(^|\.)toss\.to$/.test(h)) return "toss";
      if (/(^|\.)appu\.kr$/.test(h) || /(^|\.)aliexpress\.com$/.test(h)) return "aliexpress";
    } catch (e) {}
    return "";
  }
  function kcaV50Track(name, params) {
    try {
      if (typeof window.gtag === "function") window.gtag("event", name, Object.assign({ transport_type: "beacon" }, params));
    } catch (e) {}
  }
  function kcaV50Text(el) {
    return el ? (el.textContent || "").replace(/\s+/g, " ").trim() : "";
  }
  /* 상세 페이지 마크업에서 항목 메타를 읽는다 — build_class_pages.py 재생성 뒤에도 같은 구조(빵 경로·배지)라 유지된다. */
  function kcaV50ApplyMeta() {
    var id = "";
    try {
      var m = location.pathname.match(/\/class\/([^\/]+)\/?/);
      if (m) id = decodeURIComponent(m[1]);
    } catch (e) {}
    var region = "";
    var cr = document.querySelectorAll(".crumbs a");
    if (cr.length >= 2) region = kcaV50Text(cr[1]);
    var cat = "";
    var catEl = document.querySelector(".hero .badges .badge.kid, .hero .badges .badge.adult");
    if (catEl) {
      if (catEl.classList.contains("kid")) cat = "kid";
      else cat = kcaV50Text(catEl) === "청년" ? "youth" : "adult";
    }
    var st = "";
    var stEl = document.querySelector(".hero .badges .badge.open, .hero .badges .badge.upcoming, .hero .badges .badge.soon, .hero .badges .badge.closed");
    if (stEl) {
      st = stEl.classList.contains("closed") ? "closed"
        : stEl.classList.contains("soon") ? "closing"
        : stEl.classList.contains("upcoming") ? "upcoming" : "open";
    }
    return { item_id: id, region: region, category: cat, status: st };
  }
  document.addEventListener("click", function (e) {
    var t = e.target;
    var a = t && t.closest ? t.closest("a[href]") : null;
    if (!a) return;
    var href = a.href || "";
    var pagePath = location.pathname;
    if (a.classList.contains("apply-btn")) {
      var m = kcaV50ApplyMeta();
      kcaV50Track("apply_click", {
        item_id: m.item_id,
        region: m.region,
        category: m.category,
        status: m.status,
        link_url: href,
        page_path: pagePath
      });
      return;
    }
    var net = kcaV50Network(href);
    if (!net) return;
    var al = (a.getAttribute("aria-label") || "").trim();
    if (!al) {
      var img = a.querySelector("img");
      al = img && img.alt ? img.alt.trim() : kcaV50Text(a);
    }
    kcaV50Track("affiliate_click", {
      affiliate_network: net,
      /* v51: 신청 버튼 바로 아래 슬림 카드(#detail-apply-ad)는 detail_after_apply 로 구분 */
      ad_slot: a.closest("#class-ad-slot") ? "detail_banner" : (a.closest("#detail-apply-ad") ? "detail_after_apply" : "detail_other"),
      ad_label: al.slice(0, 80),
      link_url: href,
      page_path: pagePath
    });
  }, true);

  var COUPANG_NOTE = "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.";
  var ROTATE_MS = 10000;

  /* ===== 메인 index.html FEED_ADS 11종과 동일한 배너 목록 =====
     바꾸려면 이 배열만 수정하세요. (vendor: 업체 키 · note: 필수 고지 문구) */
  var CLASS_ADS = [
    { vendor: "myrealtrip", href: "https://click.linkprice.com/click.php?m=myrealtrip&a=A100712796&l=jGwo&u_id=", img: "https://img.linkprice.com/files/glink/myrealtrip/20260108/695f049fedd94_728x90.png", alt: "마이리얼트립 제휴 배너" },
    { vendor: "toss", type: "og", href: "https://toss.shopping/_m/t4b7XmBw", img: "/banners/toss_deals_800x150.png", alt: "토스쇼핑 선착순 특가", w: 800, h: 150, note: "✱ 이 포스팅은 토스쇼핑 쉐어링크 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다." },
    { vendor: "babybjorn", href: "https://click.linkprice.com/click.php?m=babybjorn&a=A100712796&l=65zU&u_id=", img: "https://img.linkprice.com/files/glink/babybjorn/20220922/lY5rG4dezsjfC_Babybjorn/babybjorn linkprice 728 90.png", alt: "Babybjorn 제휴 배너" },
    { vendor: "toss", type: "og", href: "https://toss.shopping/_m/9lywZMru", img: "/banners/toss_home_800x150.png", alt: "토스쇼핑", w: 800, h: 150, note: "✱ 이 포스팅은 토스쇼핑 쉐어링크 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다." },
    { vendor: "klook", href: "https://click.linkprice.com/click.php?m=klook&a=A100712796&l=0015&u_id=", img: "http://img.linkprice.com/files/glink/klook/20181011/5bbee16abf19a_468_60.jpg", alt: "클룩 제휴 배너" },
    { vendor: "coupang", type: "holiday", badge: "쿠팡", href: "https://link.coupang.com/a/jLIhZ6lcrY", title: "🧩 겨울방학 실내놀이 · 보드게임", sub: "아이와 집에서 즐기는 흔한남매 방탈출 보드게임 보기", cta: "보러 가기 →", note: "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다." },
    { vendor: "toss", type: "og", href: "https://toss.shopping/_m/Zp30TBcy", img: "/banners/toss_fresh_800x150.png", alt: "토스쇼핑 오아시스", w: 800, h: 150, note: "✱ 이 포스팅은 토스쇼핑 쉐어링크 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다." },
    { vendor: "coupang", type: "holiday", badge: "쿠팡", href: "https://link.coupang.com/a/jLIh0b61lc", title: "🎒 초등 새학기 · 입학 준비물 세트", sub: "스테들러 학용품 문구 세트 한 번에 준비하기", cta: "보러 가기 →", note: "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다." },
    { vendor: "ypbooks", href: "https://click.linkprice.com/click.php?m=ypbooks&a=A100712796&l=ripq&u_id=", img: "https://img.linkprice.com/files/glink/ypbooks/20250206/67a43806d24d0_728x90.png", alt: "인터넷영풍문고 제휴 배너" },
    { vendor: "ali", type: "og", href: "https://appu.kr/?i=12545775", img: "/banners/ali_800x150.png", alt: "알리익스프레스", w: 800, h: 150, note: "이 포스팅은 알리익스프레스 제휴 마케팅 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다." },
    { vendor: "coupang", type: "coupang_carousel", src: "https://ads-partners.coupang.com/widgets.html?id=1071774&template=carousel&trackingCode=AF8219068&subId=kclassall&width=680&height=140&tsource=", note: "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다." }
  ];

  var slot = document.getElementById("class-ad-slot");

  /* ===== v51(2026-12-26): '신청하기' 바로 아래 쿠팡 슬림 카드 1칸 (ad_slot: detail_after_apply) =====
     - v50 실측: 신청하기 버튼(모바일 y≈936)보다 478px 아래에야 배너가 있었다 → 버튼 바로 아래로 끌어올린다.
     - 링크 2종(겨울방학 보드게임 jLIhZ6lcrY · 초등 새학기 문구 세트 jLIh0b61lc)을 페이지 ID(경로) 해시로 반반 노출.
     - 활성(접수 중·접수예정·마감 임박) 페이지만. 마감 페이지의 비활성 버튼 아래에는 넣지 않는다(기존 하단 배너 유지).
     - target=_blank rel="noopener noreferrer sponsored" + 쿠팡 파트너스 수수료 고지 한 줄. */
  var DETAIL_CARD_ADS = [
    { seq: 5, href: "https://link.coupang.com/a/jLIhZ6lcrY", badge: "쿠팡", title: "🧩 겨울방학 실내놀이 · 보드게임", sub: "아이와 집에서 즐기는 흔한남매 방탈출 보드게임 보기", cta: "보러 가기 →", note: COUPANG_NOTE },
    { seq: 7, href: "https://link.coupang.com/a/jLIh0b61lc", badge: "쿠팡", title: "🎒 초등 새학기 · 입학 준비물 세트", sub: "스테들러 학용품 문구 세트 한 번에 준비하기", cta: "보러 가기 →", note: COUPANG_NOTE }
  ];
  var kcaV51DetailCard = null; // 카드를 넣었으면 그 광고 객체(회전 배너 시작 링크를 다르게 고르는 데 쓴다)
  var DAA_CSS = [
    "#detail-apply-ad{margin:12px 0 2px;min-width:0;font-family:\"Pretendard\",-apple-system,BlinkMacSystemFont,\"Apple SD Gothic Neo\",\"Noto Sans KR\",\"Segoe UI\",sans-serif;line-height:1.5;}",
    "#detail-apply-ad *{box-sizing:border-box;}",
    "#detail-apply-ad .daa-card{display:flex;flex-direction:column;gap:6px;min-width:0;padding:10px 12px 8px;background:var(--surface,#FFFFFF);border:1px solid #DCEDEA;border-radius:14px;box-shadow:0 2px 8px rgba(17,24,39,.05);}",
    "#detail-apply-ad .daa-label{align-self:flex-start;display:inline-flex;align-items:center;justify-content:center;padding:1px 8px;border-radius:999px;font-size:10.5px;font-weight:800;letter-spacing:.08em;line-height:1.5;color:#64748B;background:#F1F5F5;border:1px solid #DCE7E5;white-space:nowrap;}",
    "#detail-apply-ad .daa-html{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-width:0;min-height:64px;padding:10px 12px;line-height:1.4;text-decoration:none;border-radius:10px;color:#1F2937;background:linear-gradient(120deg,#FFF5F5 0%,#FFFDF9 52%,#EEF7F2 100%);border:1px solid #F2D8D5;box-shadow:0 1px 4px rgba(17,24,39,.06);}",
    "#detail-apply-ad .daa-txt{display:flex;flex-direction:column;justify-content:center;gap:4px;flex:1 1 auto;min-width:0;line-height:1.4;}",
    "#detail-apply-ad .daa-heading{display:flex;align-items:flex-start;gap:6px;min-width:0;}",
    "#detail-apply-ad .daa-badge{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;background:#C81E1E;color:#FFFFFF;border:1px solid #B91C1C;font-size:11.5px;font-weight:800;line-height:1.35;padding:2px 6px;border-radius:5px;letter-spacing:-0.01em;white-space:nowrap;}",
    "#detail-apply-ad .daa-html strong{display:block;flex:1 1 auto;min-width:0;margin:0;font-size:14.5px;font-weight:800;line-height:1.38;white-space:normal;word-break:keep-all;color:#B42318;letter-spacing:-0.02em;}",
    "#detail-apply-ad .daa-sub{display:block;margin:0;font-size:12px;font-weight:500;line-height:1.4;white-space:normal;word-break:keep-all;color:#475569;}",
    "#detail-apply-ad .daa-go{flex:0 0 auto;white-space:nowrap;background:#2E7D5B;color:#fff;font-size:12.5px;font-weight:700;padding:7px 12px;border-radius:999px;line-height:1.2;}",
    "#detail-apply-ad .daa-note{margin:0;text-align:center;font-size:10px;line-height:1.4;color:#9CA3AF;word-break:keep-all;overflow-wrap:anywhere;}",
    "@media (max-width:400px){#detail-apply-ad .daa-html{padding:9px 10px;gap:8px;}#detail-apply-ad .daa-html strong{font-size:13.5px;}#detail-apply-ad .daa-sub{font-size:11.5px;}#detail-apply-ad .daa-go{padding:6px 10px;font-size:12px;}}",
    "@media (prefers-color-scheme: dark){#detail-apply-ad .daa-card{background:#182226;border-color:#2A3A3D;box-shadow:none;}#detail-apply-ad .daa-label{background:#243337;border-color:#324A4D;color:#9AA3AF;}}"
  ].join("\n");

  function kcaV51PickDetailAd() {
    var path = location.pathname || "";
    var h = 0;
    for (var i = 0; i < path.length; i++) h = (h * 31 + path.charCodeAt(i)) % 100003;
    return (h % 2 === 0) ? DETAIL_CARD_ADS[0] : DETAIL_CARD_ADS[1];
  }

  function kcaV51MountDetailCard() {
    var applyBtn = document.querySelector(".actions a.apply-btn"); // 마감 페이지는 <button disabled> 라 null → 넣지 않음
    if (!applyBtn || document.getElementById("detail-apply-ad")) return;
    var ad = kcaV51PickDetailAd();
    kcaV51DetailCard = ad;
    if (!document.getElementById("detail-apply-ad-css")) {
      var st = document.createElement("style");
      st.id = "detail-apply-ad-css";
      st.textContent = DAA_CSS;
      (document.head || document.documentElement).appendChild(st);
    }
    var wrap = document.createElement("div");
    wrap.id = "detail-apply-ad";
    wrap.setAttribute("aria-label", "추천 광고");
    wrap.setAttribute("data-vendor", "coupang");
    wrap.setAttribute("data-seq", String(ad.seq));
    wrap.innerHTML = '<div class="daa-card">' +
      '<span class="daa-label">광고</span>' +
      '<a class="daa-html" href="' + esc(ad.href) + '" target="_blank" rel="noopener noreferrer sponsored" aria-label="' + esc(ad.badge + " " + ad.title) + '">' +
        '<span class="daa-txt"><span class="daa-heading"><span class="daa-badge">' + esc(ad.badge) + '</span><strong>' + esc(ad.title) + '</strong></span>' +
        '<span class="daa-sub">' + esc(ad.sub) + '</span></span>' +
        '<span class="daa-go">' + esc(ad.cta) + '</span>' +
      '</a>' +
      '<p class="daa-note">' + esc(ad.note) + '</p>' +
      '</div>';
    /* 신청하기 버튼 바로 아래(버튼 안내문 다음, 링크 복사 버튼 앞)에 끼워 넣는다 */
    var after = applyBtn.nextElementSibling;
    if (after && after.classList && after.classList.contains("note")) after.insertAdjacentElement("afterend", wrap);
    else applyBtn.insertAdjacentElement("afterend", wrap);
  }
  kcaV51MountDetailCard();

  if (!slot) return;

  /* ===== 스타일 주입 (#class-ad-slot 범위로 한정) ===== */
  var CSS = [
    "#class-ad-slot{position:relative;margin:18px 0;min-width:0;font-family:\"Pretendard\",-apple-system,BlinkMacSystemFont,\"Apple SD Gothic Neo\",\"Noto Sans KR\",\"Segoe UI\",sans-serif;line-height:1.5;color:var(--text,#1F2937);}",
    "#class-ad-slot *{box-sizing:border-box;}",
    "#class-ad-slot .cad-card{position:relative;overflow:hidden;min-width:0;display:flex;flex-direction:column;align-items:stretch;justify-content:center;gap:6px;min-height:120px;padding:8px 12px 10px;background:var(--surface,#FFFFFF);border:1px solid var(--line,#DCEDEA);border-radius:14px;box-shadow:0 2px 8px rgba(17,24,39,.05);}",
    "#class-ad-slot .cad-label{position:relative;z-index:6;align-self:flex-start;flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;padding:1px 8px;border-radius:999px;font-size:10.5px;font-weight:800;letter-spacing:.08em;line-height:1.5;color:#64748B;background:#F1F5F5;border:1px solid #DCE7E5;white-space:nowrap;}",
    "#class-ad-slot .cad-card.has-nav{padding-left:32px;padding-right:32px;}",
    "#class-ad-slot .cad-inner{position:relative;width:100%;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:1;transform:translateX(0);transition:transform .5s cubic-bezier(.22,.61,.36,1),opacity .4s ease;}",
    "#class-ad-slot .cad-inner.is-leaving{opacity:0;transform:translateX(-18%);}",
    "#class-ad-slot .cad-inner.is-entering{transition:none;opacity:0;transform:translateX(18%);}",
    "#class-ad-slot .cad-inner.is-leaving-rev{opacity:0;transform:translateX(18%);}",
    "#class-ad-slot .cad-inner.is-entering-rev{transition:none;opacity:0;transform:translateX(-18%);}",
    "#class-ad-slot a{display:block;line-height:0;text-decoration:none;}",
    "#class-ad-slot img{display:block;width:auto;max-width:100%;height:auto;max-height:90px;object-fit:contain;margin:0 auto;border-radius:10px;border:0;box-shadow:0 1px 4px rgba(17,24,39,.08);}",
    "#class-ad-slot .cad-html{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:84px;padding:14px 16px;line-height:1.4;border-radius:10px;color:#1F2937;background:linear-gradient(120deg,#FFF5F5 0%,#FFFDF9 52%,#EEF7F2 100%);border:1px solid #F2D8D5;box-shadow:0 1px 4px rgba(17,24,39,.06);}",
    "#class-ad-slot .cad-txt{display:flex;flex-direction:column;justify-content:center;gap:6px;flex:1 1 auto;min-width:0;line-height:1.4;}",
    "#class-ad-slot .cad-heading{display:flex;align-items:flex-start;gap:6px;min-width:0;}",
    "#class-ad-slot .cad-html strong{display:block;flex:1 1 auto;min-width:0;margin:0;font-size:15.5px;font-weight:800;line-height:1.4;white-space:normal;word-break:keep-all;color:#B42318;letter-spacing:-0.02em;}",
    "#class-ad-slot .cad-sub{display:block;margin:0;font-size:13px;font-weight:500;line-height:1.4;white-space:normal;word-break:keep-all;color:#475569;}",
    "#class-ad-slot .cad-go{flex:0 0 auto;white-space:nowrap;background:#2E7D5B;color:#fff;font-size:13px;font-weight:700;padding:8px 14px;border-radius:999px;line-height:1.2;}",
    "#class-ad-slot .cad-badge{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;background:#C81E1E;color:#FFFFFF;border:1px solid #B91C1C;font-size:12px;font-weight:800;line-height:1.35;padding:2px 7px;border-radius:5px;letter-spacing:-0.01em;white-space:nowrap;}",
    "#class-ad-slot .cad-og{display:block;width:min(680px,100%);margin:0 auto;line-height:0;}",
    "#class-ad-slot .cad-og img{display:block;width:100%;max-width:100%;height:auto;max-height:none;aspect-ratio:800/150;object-fit:cover;border-radius:10px;}",
    "#class-ad-slot .cad-note{margin:4px 0 0;text-align:center;font-size:10.5px;line-height:1.4;color:#9CA3AF;word-break:keep-all;overflow-wrap:anywhere;}",
    "#class-ad-slot .cad-og + .cad-note{margin:6px 0 0;font-size:10px;}",
    "#class-ad-slot .cad-carousel{width:100%;max-width:680px;margin:0 auto;}",
    "#class-ad-slot .cad-carousel iframe{display:block;width:100%;max-width:680px;height:140px;border:0;border-radius:10px;margin:0 auto;background:transparent;overflow:hidden;}",
    "#class-ad-slot .cad-carousel .cad-note{margin:6px 0 0;}",
    "#class-ad-slot .cad-nav{position:absolute;top:50%;transform:translateY(-50%);z-index:7;width:28px;height:28px;padding:0;margin:0;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.9);border:1px solid #DCE7E5;color:#334155;font-size:19px;font-weight:800;line-height:1;cursor:pointer;font-family:inherit;box-shadow:0 1px 4px rgba(17,24,39,.10);-webkit-user-select:none;user-select:none;}",
    "#class-ad-slot .cad-nav:hover{background:#FFFFFF;border-color:#9FCBC4;color:#008B7B;}",
    "#class-ad-slot .cad-nav:active{transform:translateY(-50%) scale(0.94);}",
    "#class-ad-slot .cad-nav.prev{left:2px;}",
    "#class-ad-slot .cad-nav.next{right:2px;}",
    "@media (max-width:480px){#class-ad-slot .cad-card.has-nav{padding-left:30px;padding-right:30px;}#class-ad-slot .cad-card.has-nav .cad-html{padding:12px 13px;gap:8px;}#class-ad-slot .cad-nav.prev{left:0;}#class-ad-slot .cad-nav.next{right:0;}}",
    "@media (prefers-color-scheme: dark){#class-ad-slot .cad-card{box-shadow:none;}#class-ad-slot .cad-label{background:#243337;border-color:#324A4D;color:#9AA3AF;}}"
  ].join("\n");

  if (!document.getElementById("class-ads-css")) {
    var st = document.createElement("style");
    st.id = "class-ads-css";
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function noteOf(ad) {
    if (ad.note) return ad.note;
    return ad.vendor === "coupang" ? COUPANG_NOTE : "";
  }

  function bannerHtml(ad) {
    var note = noteOf(ad);
    var noteHtml = note ? '<p class="cad-note">' + esc(note) + "</p>" : "";
    if (ad.type === "coupang_carousel") {
      return '<div class="cad-carousel" aria-label="쿠팡 파트너스 추천 상품">' +
        '<iframe src="' + esc(ad.src) + '" width="680" height="140" loading="lazy" referrerpolicy="unsafe-url" scrolling="no" title="쿠팡 파트너스 추천 상품"></iframe>' +
        noteHtml + "</div>";
    }
    if (ad.type === "holiday") {
      var badge = ad.badge ? '<span class="cad-badge">' + esc(ad.badge) + "</span>" : "";
      var sub = ad.sub ? '<span class="cad-sub">' + esc(ad.sub) + "</span>" : "";
      var aria = (ad.badge ? ad.badge + " " : "") + ad.title;
      return '<a class="cad-html" href="' + esc(ad.href) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(aria) + '">' +
        '<div class="cad-txt"><div class="cad-heading">' + badge + "<strong>" + esc(ad.title) + "</strong></div>" + sub + "</div>" +
        '<span class="cad-go">' + esc(ad.cta) + "</span></a>" + noteHtml;
    }
    if (ad.type === "og") {
      return '<a class="cad-og" href="' + esc(ad.href) + '" target="_blank" rel="noopener noreferrer sponsored" aria-label="' + esc(ad.alt) + '">' +
        '<img src="' + esc(ad.img) + '" alt="' + esc(ad.alt) + '" width="' + (ad.w || 1200) + '" height="' + (ad.h || 630) + '" loading="lazy" /></a>' + noteHtml;
    }
    return '<a href="' + esc(ad.href) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(ad.alt) + '">' +
      '<img src="' + esc(ad.img) + '" alt="' + esc(ad.alt) + '" width="728" height="90" loading="lazy" /></a>' + noteHtml;
  }

  var n = CLASS_ADS.length;
  /* v51: 회전 배너 시작 — 무작위 1/11(iframe 포함) 대신 쿠팡 일반 링크(seq 5 또는 7)로 시작.
     위쪽 '신청하기 바로 아래' 카드(#detail-apply-ad)와는 다른 링크로 시작해 두 링크가 겹치지 않게 한다.
     카드가 없는 마감 페이지에서는 seq 5(겨울방학 보드게임 jLIhZ6lcrY). */
  var cur = kcaV51DetailCard ? (kcaV51DetailCard.seq === 5 ? 7 : 5) : 5;
  var swapping = false;
  var timer = null;
  var hover = false;

  slot.innerHTML = '<div class="cad-card has-nav" data-vendor="" data-seq="">' +
    '<span class="cad-label">광고</span>' +
    '<div class="cad-inner"></div>' +
    '<button type="button" class="cad-nav prev" aria-label="이전 배너">‹</button>' +
    '<button type="button" class="cad-nav next" aria-label="다음 배너">›</button>' +
    "</div>";

  var card = slot.querySelector(".cad-card");
  var inner = slot.querySelector(".cad-inner");

  function paint(next, dir) {
    cur = ((next % n) + n) % n;
    card.setAttribute("data-seq", String(cur));
    card.setAttribute("data-vendor", CLASS_ADS[cur].vendor || "");
    if (dir === 0) {
      inner.innerHTML = bannerHtml(CLASS_ADS[cur]);
      return;
    }
    if (swapping) return;
    swapping = true;
    var leave = dir < 0 ? "is-leaving-rev" : "is-leaving";
    var enter = dir < 0 ? "is-entering-rev" : "is-entering";
    inner.classList.add(leave);
    setTimeout(function () {
      if (!slot.isConnected) { swapping = false; return; }
      inner.innerHTML = bannerHtml(CLASS_ADS[cur]);
      inner.classList.remove(leave);
      inner.classList.add(enter);
      void inner.offsetWidth;
      inner.classList.remove(enter);
      setTimeout(function () { swapping = false; }, 550);
    }, 400);
  }

  function restart() {
    if (timer) { clearInterval(timer); timer = null; }
    start();
  }

  function start() {
    if (timer) return;
    timer = setInterval(function () {
      if (document.hidden || hover) return;
      if (swapping) return;
      paint(cur + 1, 1);
    }, ROTATE_MS);
  }

  var prevBtn = slot.querySelector(".cad-nav.prev");
  var nextBtn = slot.querySelector(".cad-nav.next");
  if (prevBtn) prevBtn.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); paint(cur - 1, -1); restart(); });
  if (nextBtn) nextBtn.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); paint(cur + 1, 1); restart(); });

  card.addEventListener("mouseenter", function () { hover = true; });
  card.addEventListener("mouseleave", function () { hover = false; });

  var sx = 0, sy = 0, tracking = false;
  card.addEventListener("touchstart", function (e) {
    if (!e.touches || e.touches.length !== 1) { tracking = false; return; }
    sx = e.touches[0].clientX; sy = e.touches[0].clientY; tracking = true;
  }, { passive: true });
  card.addEventListener("touchend", function (e) {
    if (!tracking) return;
    tracking = false;
    var t = e.changedTouches && e.changedTouches[0];
    if (!t) return;
    var dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    paint(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    restart();
  }, { passive: true });
  card.addEventListener("touchcancel", function () { tracking = false; }, { passive: true });

  /* 첫 배너 렌더 + 나머지 배너 이미지 미리 받기 */
  paint(cur, 0);
  CLASS_ADS.forEach(function (ad) {
    if (ad.img) { var im = new Image(); im.src = ad.img; }
  });
  start();
})();
