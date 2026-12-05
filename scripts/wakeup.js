
// Silently wakes the free Render server when the deployed app opens.
(function () {
  var RETRY_MS = 3000;
  var MAX_TRIES = 30;
  var HEALTH_URL =
    "https://student-budget-tracker-api.onrender.com/api/health";

  function prewarm() {
    var host = location.hostname;

    // Local development servers do not need waking up.
    if (host === "localhost" || host === "127.0.0.1") return;

    var tries = 0;

    function retry() {
      if (tries >= MAX_TRIES) return;
      setTimeout(attempt, RETRY_MS);
    }

    function attempt() {
      tries += 1;

      fetch(HEALTH_URL, { cache: "no-store" })
        .then(function (response) {
          // Any response below 500 means the server is awake.
          if (response.status < 500) return;
          retry();
        })
        .catch(retry);
    }

    attempt();
  }

  prewarm();
})();
