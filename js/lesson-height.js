/*
 * Report the complete, natural height of a lesson to its containing course page.
 * This is shared by every training module; lesson content and quiz data stay local.
 */
(function () {
  "use strict";
  if (window.parent === window) return;
  const MESSAGE_TYPE = "culver-training:lesson-height";
  const MIN_HEIGHT = 280;
  let scheduled = false;

  function measureNaturalHeight() {
    const body = document.body;
    if (!body) return MIN_HEIGHT;
    const origin = document.documentElement.getBoundingClientRect().top;
    let bottom = 0;
    for (const element of body.children) {
      const style = getComputedStyle(element);
      if (style.display === "none" || style.position === "fixed") continue;
      const bounds = element.getBoundingClientRect();
      bottom = Math.max(bottom, bounds.bottom - origin + (parseFloat(style.marginBottom) || 0));
    }
    bottom += parseFloat(getComputedStyle(body).paddingBottom) || 0;
    return Math.max(MIN_HEIGHT, Math.ceil(bottom + 12));
  }

  function reportHeight() {
    window.parent.postMessage({
      type: MESSAGE_TYPE,
      lessonPath: window.location.pathname,
      height: measureNaturalHeight()
    }, "*");
  }

  function scheduleReport() {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(() => {
      scheduled = false;
      reportHeight();
    });
  }

  function init() {
    reportHeight();
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(scheduleReport);
      observer.observe(document.body);
      for (const element of document.body.children) {
        if (getComputedStyle(element).position !== "fixed") observer.observe(element);
      }
    }
    if (typeof MutationObserver !== "undefined") {
      const observer = new MutationObserver(scheduleReport);
      observer.observe(document.body, { subtree: true, childList: true, characterData: true });
    }
    for (const element of document.querySelectorAll("img, video")) {
      for (const event of ["load", "error", "loadedmetadata", "loadeddata"]) {
        element.addEventListener(event, scheduleReport);
      }
    }
    document.fonts?.ready?.then(scheduleReport);
    window.addEventListener("resize", scheduleReport);
    window.setTimeout(scheduleReport, 100);
    window.setTimeout(scheduleReport, 400);
    window.setTimeout(scheduleReport, 1200);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
