/* Site-wide course lesson registry. Question text and answers live in each lesson HTML. */
(function () {
  "use strict";
  const courses = {
  "cad": {
    "overview": "cad-overview",
    "sections": {
      "overview": []
    }
  },
  "prusa": {
    "overview": "printer-overview",
    "sections": {
      "overview": [
        "printer-overview"
      ],
      "slicer": [
        "slicer-introduction",
        "slicer-setup",
        "slicer-basic-workflow",
        "slicer-left-icon-bar",
        "slicer-right-panel",
        "slicer-top-tabs",
        "slicer-slice-preview"
      ],
      "mk4s": [
        "printer-introduction",
        "printer-components",
        "printer-loading-filament",
        "printer-print-sheet",
        "printer-menu-controls",
        "printer-starting-print",
        "printer-finishing-print"
      ],
      "design": [
        "design-introduction",
        "design-orientation",
        "design-dimensional-accuracy",
        "design-print-adhesion",
        "design-fillets-chamfers"
      ]
    }
  },
  "laser": {
    "overview": "laser-overview",
    "sections": {
      "overview": [
        "laser-overview"
      ],
      "studio": [
        "xtool-studio-introduction",
        "xtool-studio-initial-setup",
        "xtool-studio-basic-workflow",
        "xtool-studio-left-toolbar",
        "xtool-studio-top-toolbar",
        "xtool-studio-right-panel"
      ],
      "p2s": [
        "p2s-introduction",
        "p2s-main-components",
        "p2s-safety",
        "p2s-flat-stock"
      ],
      "design": [
        "laser-design-introduction",
        "laser-design-kerf",
        "laser-design-joints",
        "laser-design-artwork"
      ]
    }
  },
  "vinyl": {
    "overview": "vinyl-overview",
    "sections": {
      "overview": []
    }
  }
};
  Object.values(courses).forEach(course => {
    course.lessons = Object.values(course.sections).flat();
  });
  window.TrainingCourses = courses;
})();
