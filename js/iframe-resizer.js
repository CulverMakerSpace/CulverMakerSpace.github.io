/*
 * One-scrollbar lesson layout: expand each lesson iframe to its complete height.
 * The document in the outer course page is the only vertical page scroller.
 * Lessons send their natural height through lesson-height.js; a same-origin
 * measurement and observers in this script provide an independent fallback.
 */
(function () {
  "use strict";
  const MIN_HEIGHT = 280;
  const MESSAGE_TYPE = "culver-training:lesson-height";
  let observedDocument = null;
  let resizeObserver = null;
  let mutationObserver = null;
  let scheduled = false;

  function getFrame() {
    return document.getElementById("lesson-frame");
  }

  function getFrameDocument(frame) {
    try { return frame?.contentDocument || frame?.contentWindow?.document || null; }
    catch (_) { return null; }
  }

  function naturalHeight(doc) {
    if (!doc?.body || !doc.documentElement) return null;
    const body = doc.body;
    const rootTop = doc.documentElement.getBoundingClientRect().top;
    let bottom = 0;
    for (const element of body.children) {
      const style = doc.defaultView.getComputedStyle(element);
      if (style.display === "none" || style.position === "fixed") continue;
      const box = element.getBoundingClientRect();
      const margin = parseFloat(style.marginBottom) || 0;
      bottom = Math.max(bottom, box.bottom - rootTop + margin);
    }
    const bodyStyle = doc.defaultView.getComputedStyle(body);
    bottom += parseFloat(bodyStyle.paddingBottom) || 0;
    // Never use root.scrollHeight as the only measurement: it includes the
    // current viewport height and prevents shorter lessons from shrinking.
    // The extra few pixels avoid rounding-induced inner scrollbars.
    return Math.max(MIN_HEIGHT, Math.ceil(bottom + 12));
  }

  function applyHeight(height) {
    const frame = getFrame();
    const next = Math.ceil(Number(height));
    if (!frame || !Number.isFinite(next) || next < MIN_HEIGHT || next > 200000) return;
    if (Math.abs(frame.getBoundingClientRect().height - next) > 2) {
      frame.style.height = `${next}px`;
    }
    // After sizing, prevent a second scroll region from appearing in the lesson.
    frame.setAttribute("scrolling", "no");
    frame.style.overflow = "hidden";
  }

  function resizeLessonFrame() {
    const doc = getFrameDocument(getFrame());
    if (doc?.body) applyHeight(naturalHeight(doc));
  }

  function queueLessonFrameResize() {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(() => {
      scheduled = false;
      resizeLessonFrame();
    });
  }

  function disconnectObservers() {
    resizeObserver?.disconnect();
    mutationObserver?.disconnect();
    resizeObserver = null;
    mutationObserver = null;
    observedDocument = null;
  }

  function prepareLessonFrameResize() {
    disconnectObservers();
    const frame = getFrame();
    const doc = getFrameDocument(frame);
    if (!doc?.body) return;
    observedDocument = doc;

    // Measure after page render and on all subsequent dynamic content changes.
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(queueLessonFrameResize);
      resizeObserver.observe(doc.body);
      for (const child of doc.body.children) resizeObserver.observe(child);
    }
    if (typeof MutationObserver !== "undefined") {
      mutationObserver = new MutationObserver(queueLessonFrameResize);
      mutationObserver.observe(doc.body, { childList: true, subtree: true, characterData: true });
    }
    for (const asset of doc.querySelectorAll("img, video")) {
      for (const event of ["load", "error", "loadedmetadata", "loadeddata"]) {
        asset.addEventListener(event, queueLessonFrameResize);
      }
    }
    doc.fonts?.ready?.then(() => {
      if (doc === observedDocument) queueLessonFrameResize();
    });
    resizeLessonFrame();
    window.setTimeout(queueLessonFrameResize, 100);
    window.setTimeout(queueLessonFrameResize, 400);
    window.setTimeout(queueLessonFrameResize, 1200);
  }

  function onLessonHeightMessage(event) {
    const frame = getFrame();
    if (!frame || event.source !== frame.contentWindow) return;
    if (event.data?.type !== MESSAGE_TYPE) return;
    if (event.origin !== "null" && event.origin !== window.location.origin) return;
    // Ignore messages from the previous page when a new lesson is loading.
    try {
      const current = new URL(frame.getAttribute("src"), window.location.href).pathname;
      if (event.data.lessonPath !== current) return;
    } catch (_) { return; }
    applyHeight(event.data.height);
  }

  function init() {
    const frame = getFrame();
    if (!frame) return;
    // Do not create a nested scrollbar while waiting for the first measurement.
    frame.setAttribute("scrolling", "no");
    frame.style.overflow = "hidden";
    frame.addEventListener("load", prepareLessonFrameResize);
    window.addEventListener("resize", queueLessonFrameResize);
    window.addEventListener("message", onLessonHeightMessage);
    const doc = getFrameDocument(frame);
    if (doc?.body && doc.readyState !== "loading") prepareLessonFrameResize();
  }

  window.TrainingIframe = {
    resizeLessonFrame,
    prepareLessonFrameResize,
    queueLessonFrameResize
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
