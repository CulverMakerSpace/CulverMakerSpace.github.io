/* Site-wide lesson navigation. Every new course visit starts at that course overview. */
(function () {
  "use strict";
  let currentLessonId = "";
  const courseKey = document.body.dataset.course;
  const course = window.TrainingCourses?.[courseKey];
  function lessonIdFromPath(path) { return path.split("/").pop().replace(/\.html(?:[?#].*)?$/, ""); }
  function setActiveLessonLink(path, clickedLink) {
    document.querySelectorAll(".side-overview, .side-link, .side-section a").forEach(link => {
      link.classList.remove("active");
    });
    const id = lessonIdFromPath(path);
    const link = clickedLink || Array.from(document.querySelectorAll("[data-lesson-id]"))
      .find(candidate => candidate.dataset.lessonId === id);
    if (link) {
      link.classList.add("active");
      const parent = link.closest("details");
      if (parent) parent.open = true;
    }
  }
  function loadLesson(path, clickedLink) {
    const frame = document.getElementById("lesson-frame");
    if (!frame || !path || !/^content\/[a-z0-9-]+\.html$/i.test(path)) return;
    // Only allow the module's own linked lesson files, including its overview.
    const id = lessonIdFromPath(path);
    if (course && id !== course.overview && !course.lessons.includes(id)) return;
    currentLessonId = id;
    frame.src = path;
    setActiveLessonLink(path, clickedLink);
    window.TrainingProgress?.updateCourseProgress?.();
    window.TrainingIframe?.queueLessonFrameResize?.();
  }
  window.TrainingLoader = {
    loadLesson, getCurrentLessonId: () => currentLessonId,
    lessonIdFromPath, setActiveLessonLink
  };
  window.loadLesson = loadLesson;
  window.addEventListener("DOMContentLoaded", () => {
    const frame = document.getElementById("lesson-frame");
    if (!frame || !course) return;
    // Do not restore lastLesson or lastLaserLesson: top navigation must open the course home.
    const homepage = `content/${course.overview}.html`;
    currentLessonId = course.overview;
    if (!frame.getAttribute("src") || frame.getAttribute("src") !== homepage) frame.src = homepage;
    setActiveLessonLink(homepage);
    window.TrainingProgress?.updateCourseProgress?.();
  });
})();
