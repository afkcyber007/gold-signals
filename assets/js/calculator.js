/* XAU/USD lot size calculator */
(function () {
  "use strict";
  var root = document.querySelector("[data-calc]");
  if (!root) return;
  var $ = function (id) { return document.getElementById(id); };
  var mode = "prices";
  var money = function (v) { return "$" + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var num = function (id) { var v = parseFloat($(id).value); return isFinite(v) ? v : NaN; };

  function calc() {
    var balance = num("c-balance"), riskPct = num("c-risk"), contract = num("c-contract");
    var pip = parseFloat($("c-pip").value);
    var dist; // stop distance in $ of gold price
    if (mode === "prices") {
      dist = Math.abs(num("c-entry") - num("c-stop"));
    } else {
      var d = num("c-dist");
      dist = $("c-dist-unit").value === "pips" ? d * pip : d;
    }
    var warn = "";
    var riskAmt = balance * riskPct / 100;
    if (!(balance > 0) || !(riskPct > 0) || !(contract > 0) || !(dist > 0)) {
      $("r-lots").textContent = "0.00";
      ["r-risk", "r-dist", "r-oz", "r-per-dollar", "r-per-pip", "r-actual"].forEach(function (id) { $(id).textContent = "—"; });
      $("r-warn").textContent = "Enter a balance, risk % and a stop-loss that is different from the entry.";
      return;
    }
    var rawLots = riskAmt / (dist * contract);
    var lots = Math.floor(rawLots * 100 + 1e-9) / 100; // round down to 0.01
    var oz = lots * contract;
    var actual = lots * contract * dist;

    $("r-lots").textContent = lots.toFixed(2);
    $("r-risk").textContent = money(riskAmt);
    $("r-dist").textContent = "$" + dist.toFixed(2) + " (" + (dist / pip).toLocaleString("en-US", { maximumFractionDigits: 1 }) + " pips)";
    $("r-oz").textContent = oz.toLocaleString("en-US", { maximumFractionDigits: 2 }) + " oz";
    $("r-per-dollar").textContent = money(oz);
    $("r-per-pip").textContent = money(oz * pip) + " per " + pip.toFixed(2);
    $("r-actual").textContent = money(actual) + " (" + (actual / balance * 100).toFixed(2) + "%)";

    if (lots < 0.01) warn = "Your risk is too small for this stop: even 0.01 lots would risk " + money(0.01 * contract * dist) + ". Use a tighter stop, a larger risk %, or skip the trade.";
    else if (riskPct > 3) warn = "Risking more than 2–3% per trade can wipe out an account quickly during a losing streak.";
    else if (dist < 1) warn = "Very tight stop — spreads and normal gold volatility may hit it. Double-check the levels.";
    $("r-warn").textContent = warn;
  }

  root.querySelectorAll("[data-mode]").forEach(function (b) {
    b.addEventListener("click", function () {
      mode = b.getAttribute("data-mode");
      root.querySelectorAll("[data-mode]").forEach(function (x) { x.classList.toggle("is-active", x === b); });
      root.querySelectorAll("[data-show]").forEach(function (s) { s.hidden = s.getAttribute("data-show") !== mode; });
      calc();
    });
  });
  root.addEventListener("input", calc);
  root.addEventListener("change", calc);
  calc();
})();
