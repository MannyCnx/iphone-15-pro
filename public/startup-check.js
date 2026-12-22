// If the app can't start (an error before React renders, or a browser
// without WebGL), show a short message instead of a blank page.
(function () {
  var errors = [];
  function remember(message) {
    if (message && errors.length < 3) errors.push(String(message));
  }
  window.addEventListener("error", function (e) {
    remember(e.message || (e.target && e.target.src && "Could not load " + e.target.src));
  }, true);
  window.addEventListener("unhandledrejection", function (e) {
    remember(e.reason && (e.reason.message || e.reason));
  });
  window.addEventListener("load", function () {
    setTimeout(function () {
      var root = document.getElementById("root");
      if (!root || root.childElementCount > 0) return;
      var box = document.createElement("div");
      box.style.cssText = "color:#fff;padding:2rem;font-family:sans-serif";
      var p = document.createElement("p");
      p.textContent = "Sorry, this page couldn't load in your browser.";
      box.appendChild(p);
      if (errors.length) {
        var d = document.createElement("p");
        d.style.cssText = "opacity:.6;font-size:.8rem";
        d.textContent = errors.join(" | ");
        box.appendChild(d);
      }
      root.appendChild(box);
    }, 4000);
  });
})();
