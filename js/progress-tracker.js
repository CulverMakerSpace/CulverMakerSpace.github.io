/* Shared progress tracking for all training modules; legacy completedPages storage is preserved. */
(function () {
  "use strict";
  const courses = window.TrainingCourses || {};
  const allLessons = new Set(Object.values(courses).flatMap(course => course.lessons));
  const completedKey = "completedPages";

  function getCompletedPages() {
    try {
      const stored = JSON.parse(localStorage.getItem(completedKey) || "[]");
      return Array.isArray(stored) ? stored.filter(id => typeof id === "string") : [];
    } catch (error) { return []; }
  }
  function saveCompletedPages(ids) {
    try { localStorage.setItem(completedKey, JSON.stringify(Array.from(new Set(ids)))); }
    catch (error) { console.warn("Unable to save training progress", error); }
  }
  function isLessonComplete(id) { return getCompletedPages().includes(id); }
  function getPercentComplete(ids) {
    if (!ids || !ids.length) return 0;
    const completed = new Set(getCompletedPages());
    return Math.round(100 * ids.filter(id => completed.has(id)).length / ids.length);
  }
  function getCourseLessons(courseKey) { return courses[courseKey]?.lessons || []; }
  function isSectionComplete(courseKey, sectionKey) {
    const ids = courses[courseKey]?.sections?.[sectionKey] || [];
    return ids.length > 0 && ids.every(isLessonComplete);
  }
  function updateCourseProgress() {
    const courseKey = document.body.dataset.course;
    const course = courses[courseKey];
    if (!course) return;
    const percent = getPercentComplete(course.lessons);
    const counter = document.getElementById(`${courseKey}-progress`);
    const label = document.getElementById(`${courseKey}-section-progress`);
    if (counter) counter.textContent = `${percent}%`;
    if (label) label.textContent = `${percent}% complete`;
    // Smaller modules without lessons still show 0% until real assessment is added.
    const generic = document.querySelector(".sidebar-content > .progress:not([id])");
    if (generic) generic.textContent = `${percent}%`;
    document.querySelectorAll("[data-lesson-id]").forEach(link => {
      link.classList.toggle("complete", isLessonComplete(link.dataset.lessonId));
    });
    document.querySelectorAll("[data-section]").forEach(section => {
      section.classList.toggle("complete", isSectionComplete(courseKey, section.dataset.section));
    });
    const currentLessonId = window.TrainingLoader?.getCurrentLessonId?.();
    const status = document.getElementById("current-lesson-status");
    if (status && currentLessonId) {
      status.textContent = isLessonComplete(currentLessonId)
        ? "This page is complete."
        : "Complete the quick check to mark this page complete.";
    }
  }
  function updateHomeProgress() {
    const ids = Object.values(courses).flatMap(course => course.lessons);
    for (const [key, course] of Object.entries(courses)) {
      const label = document.getElementById(`${key}-progress`);
      if (label && !document.body.dataset.course) {
        label.textContent = `${getPercentComplete(course.lessons)}% complete`;
      }
    }
    const overall = document.getElementById("overall-progress");
    if (overall) overall.textContent = `${getPercentComplete(ids)}%`;
  }
  function refresh() { updateCourseProgress(); updateHomeProgress(); }
  function markLessonComplete(id) {
    if (!allLessons.has(id)) return;
    const completed = getCompletedPages();
    if (!completed.includes(id)) saveCompletedPages([...completed, id]);
    refresh();
  }
  function clearLessonComplete(id) {
    saveCompletedPages(getCompletedPages().filter(saved => saved !== id));
    refresh();
  }
  window.TrainingProgress = {
    getCompletedPages, saveCompletedPages, isLessonComplete, getPercentComplete,
    getCourseLessons, isSectionComplete, markLessonComplete, clearLessonComplete,
    updateCourseProgress, updateHomeProgress, refresh
  };
  window.markLessonComplete = markLessonComplete;
  window.clearLessonComplete = clearLessonComplete;
  window.addEventListener("DOMContentLoaded", refresh);
  window.addEventListener("storage", event => {
    if (event.key === completedKey || event.key === null) refresh();
  });
})();
