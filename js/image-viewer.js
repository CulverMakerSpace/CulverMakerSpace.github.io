/* Shared click-to-enlarge image viewer for lesson content. */
(function () {
  "use strict";
  document.addEventListener("DOMContentLoaded", () => {
    const overlay = document.getElementById("overlay");
    const overlayImg = document.getElementById("overlay-img");
    if (!overlay || !overlayImg) return;
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-label", "Enlarged image");
    function close() { overlay.classList.remove("active"); overlayImg.removeAttribute("src"); }
    document.querySelectorAll("img:not(#overlay-img)").forEach(img => {
      img.addEventListener("click", () => {
        if (!img.currentSrc && !img.src) return;
        overlayImg.src = img.currentSrc || img.src;
        overlayImg.alt = img.alt || "Enlarged lesson illustration";
        overlay.classList.add("active");
      });
    });
    overlay.addEventListener("click", close);
    document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  });
})();
