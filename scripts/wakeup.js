// Shows a friendly message while the free Render server wakes up from sleep.
// 1. It watches every request to the API and shows a banner if one is slow.
// 2. When a page opens, it pings the server straight away, so the server starts
//    waking up before the person has finished typing.
(function () {
  var SLOW_MS = 3000;
  var RETRY_MS = 3000;
  var MAX_TRIES = 30; // about 90 seconds in total
  var HEALTH_URL = "https://student-budget-tracker-api.onrender.com/api/health";

  var banner = null;
  var pending = 0;
  var timer = null;
  var warming = false;

  function show() {
    if (banner) return;
    banner = document.createElement("div");
    banner.setAttribute("role", "status");
    banner.textContent =
      "Waking up the server. This can take up to a minute the first time. Please wait...";
    banner.style.cssText =
      "position:fixed;top:0;left:0;right:0;z-index:9999;padding:10px 16px;" +
      "text-align:center;background:#f5c542;color:#222;font:14px/1.4 system-ui,sans-serif;";
    (document.body || document.documentElement).appendChild(banner);
  }

  function hide() {
    if (banner) {
      banner.remove();
      banner = null;
    }
  }

  // Watch every request the app sends to the API
  var realFetch = window.fetch;
  window.fetch = function (input) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    if (url.indexOf("onrender.com") === -1) {
      return realFetch.apply(this, arguments);
    }
    pending += 1;
    if (pending === 1) timer = setTimeout(show, SLOW_MS);

    var request = realFetch.apply(this, arguments);
    var done = function () {
      pending -= 1;
      if (pending === 0) {
        clearTimeout(timer);
        timer = null;
        if (!warming) hide();
      }
    };
    request.then(done, done);
    return request;
  };

  // Wake the server as soon as the page opens
  function prewarm() {
    var host = location.hostname;
    if (host === "localhost" || host === "127.0.0.1") return; // local server never sleeps

    var tries = 0;
    var warmTimer = setTimeout(show, SLOW_MS);
    warming = true;

    function finish() {
      warming = false;
      clearTimeout(warmTimer);
      if (pending === 0) hide();
    }

    function retry() {
      if (tries >= MAX_TRIES) {
        finish();
        return;
      }
      setTimeout(attempt, RETRY_MS);
    }

    function attempt() {
      tries += 1;
      realFetch(HEALTH_URL, { cache: "no-store" })
        .then(function (response) {
          // Any answer below 500 means the server is awake
          if (response.status < 500) {
            finish();
          } else {
            retry();
          }
        })
        .catch(retry);
    }

    attempt();
  }

  prewarm();
})();