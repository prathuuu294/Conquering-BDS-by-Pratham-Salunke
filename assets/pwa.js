// Registers the service worker so the site can be installed and opened offline.
(function () {
  if (!("serviceWorker" in navigator)) return;
  window.addEventListener("load", function () {
    // Relative paths keep this working under the /Conquering-BDS-by-Pratham-Salunke/ subfolder.
    navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch(function (err) {
      console.warn("Service worker registration failed:", err);
    });
  });
})();
