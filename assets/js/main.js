/* Site behaviour: mobile menu, sticky header, Telegram bubble, lazy TradingView widgets, click tracking. */
(function () {
  "use strict";

  var store = {
    get: function (k) { try { return window.sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.sessionStorage.setItem(k, v); } catch (e) {} }
  };

  // ---- Mobile navigation
  var toggle = document.querySelector("[data-nav-toggle]");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // ---- Header border on scroll
  var header = document.querySelector("[data-header]");
  if (header) {
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // ---- Floating Telegram bubble
  var bubble = document.querySelector("[data-bubble]");
  if (bubble) {
    var card = bubble.querySelector("[data-bubble-card]");
    var btn = bubble.querySelector("[data-bubble-toggle]");
    var closeBtn = bubble.querySelector("[data-bubble-close]");
    var setOpen = function (open) {
      card.hidden = !open;
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) { bubble.classList.add("is-seen"); store.set("tgBubbleSeen", "1"); }
    };
    btn.addEventListener("click", function () { setOpen(card.hidden); });
    closeBtn.addEventListener("click", function () { setOpen(false); store.set("tgBubbleClosed", "1"); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !card.hidden) setOpen(false); });
    if (store.get("tgBubbleSeen")) bubble.classList.add("is-seen");
    // Auto-open once per visit after a delay (not if the visitor closed it already).
    var delay = parseFloat(bubble.getAttribute("data-delay") || "6") * 1000;
    if (!store.get("tgBubbleClosed") && !store.get("tgBubbleSeen") && delay > 0) {
      window.setTimeout(function () { if (card.hidden) setOpen(true); }, delay);
    }
  }

  // ---- TradingView widgets, loaded only when scrolled into view (keeps the page fast)
  var TV = "https://s3.tradingview.com/external-embedding/embed-widget-";
  function widgetConfig(type, symbol) {
    var common = { colorTheme: "dark", isTransparent: true, locale: "en" };
    if (type === "ticker") {
      return ["ticker-tape", Object.assign({
        symbols: [
          { proName: symbol, title: "Gold (XAU/USD)" },
          { proName: "OANDA:XAGUSD", title: "Silver" },
          { proName: "CAPITALCOM:DXY", title: "US Dollar Index" },
          { proName: "FOREXCOM:SPXUSD", title: "S&P 500" },
          { proName: "OANDA:EURUSD", title: "EUR/USD" },
          { proName: "BITSTAMP:BTCUSD", title: "Bitcoin" }
        ],
        showSymbolLogo: true, displayMode: "adaptive"
      }, common)];
    }
    if (type === "chart") {
      return ["advanced-chart", Object.assign({
        autosize: true, symbol: symbol, interval: "60", timezone: "Etc/UTC", style: "1",
        allow_symbol_change: false, hide_side_toolbar: false, withdateranges: true, support_host: "https://www.tradingview.com"
      }, common)];
    }
    if (type === "calendar") {
      return ["events", Object.assign({
        width: "100%", height: "100%", importanceFilter: "0,1", countryFilter: "us,eu,gb,cn,jp"
      }, common)];
    }
    if (type === "technicals") {
      return ["technical-analysis", Object.assign({
        interval: "1h", width: "100%", height: "100%", symbol: symbol, showIntervalTabs: true, displayMode: "single"
      }, common)];
    }
    return null;
  }
  function loadWidget(el) {
    if (el.getAttribute("data-loaded")) return;
    el.setAttribute("data-loaded", "1");
    var cfg = widgetConfig(el.getAttribute("data-tv"), el.getAttribute("data-symbol") || "OANDA:XAUUSD");
    if (!cfg) return;
    var box = document.createElement("div");
    box.className = "tradingview-widget-container";
    box.style.height = "100%";
    var inner = document.createElement("div");
    inner.className = "tradingview-widget-container__widget";
    inner.style.height = "calc(100% - 28px)";
    var copy = document.createElement("div");
    copy.className = "tradingview-widget-copyright";
    copy.innerHTML = '<a href="https://www.tradingview.com/" rel="noopener nofollow" target="_blank">Chart by TradingView</a>';
    var s = document.createElement("script");
    s.src = TV + cfg[0] + ".js";
    s.async = true;
    s.text = JSON.stringify(cfg[1]);
    box.appendChild(inner); box.appendChild(copy); box.appendChild(s);
    el.appendChild(box);
  }
  var widgets = document.querySelectorAll(".tv-lazy");
  if (widgets.length) {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { loadWidget(e.target); io.unobserve(e.target); } });
      }, { rootMargin: "300px 0px" });
      widgets.forEach(function (w) { io.observe(w); });
    } else {
      widgets.forEach(loadWidget);
    }
  }

  // ---- Track Telegram clicks in Google Analytics 4 (only if GA4 is configured)
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-track]");
    if (a && typeof window.gtag === "function") {
      window.gtag("event", "telegram_click", { placement: a.getAttribute("data-track"), link_url: a.href });
    }
  });
})();
