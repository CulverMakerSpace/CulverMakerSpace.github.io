/* Shared Quick Check renderer and answer checking. Page-specific data stays in each lesson. */
(function () {
  "use strict";
  const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  function resizeParent() {
    try { window.parent.TrainingIframe?.queueLessonFrameResize?.(); }
    catch (error) { /* Ignore cross-origin frames. */ }
  }
  function markComplete(id) {
    try {
      if (window.parent !== window && window.parent.TrainingProgress?.markLessonComplete) {
        window.parent.TrainingProgress.markLessonComplete(id);
        return;
      }
    } catch (error) { /* Fall back to the same-origin localStorage. */ }
    try {
      const completed = JSON.parse(localStorage.getItem("completedPages") || "[]");
      if (Array.isArray(completed) && !completed.includes(id)) {
        completed.push(id);
        localStorage.setItem("completedPages", JSON.stringify(completed));
      }
    } catch (error) { console.warn("Unable to save Quick Check progress", error); }
  }
  function makeElement(name, className, text) {
    const node = document.createElement(name);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function showComplete(quiz) {
    if (quiz.querySelector(".quick-check-complete")) return;
    quiz.appendChild(makeElement("p", "quick-check-complete", "Page complete. Progress has been saved."));
  }
  function renderQuiz(container) {
    const script = container.querySelector('script[type="application/json"].lesson-questions');
    if (!script) return;
    let data;
    try { data = JSON.parse(script.textContent); }
    catch (error) { console.error("Invalid lesson questions JSON:", error); return; }
    const lessonId = container.dataset.lessonId;
    if (!lessonId || !Array.isArray(data.questions) || !data.questions.length) return;
    const answered = new Set();
    data.questions.forEach((item, index) => {
      if (!item.prompt || !Array.isArray(item.options) || item.options.length < 2 ||
          !Number.isInteger(item.correct) || item.correct < 0 || item.correct >= item.options.length) return;
      const wrapper = makeElement("div", "quiz-question");
      wrapper.appendChild(makeElement("p", "quiz-prompt", `${index+1}. ${item.prompt}`));
      const feedback = makeElement("p", "feedback");
      feedback.setAttribute("aria-live", "polite");
      const buttons = item.options.map((option, optionIndex) => {
        const button = makeElement("button", "", `${ALPHABET[optionIndex]}. ${option.text}`);
        button.type = "button";
        button.dataset.answer = ALPHABET[optionIndex];
        if (option.image) {
          const img = document.createElement("img");
          img.src = option.image;
          img.alt = `Option ${ALPHABET[optionIndex]} icon`;
          img.className = "quiz-option-image";
          button.appendChild(img);
        }
        button.addEventListener("click", () => {
          if (answered.has(index)) return;
          buttons.forEach(btn => btn.classList.remove("correct", "incorrect"));
          if (optionIndex === item.correct) {
            answered.add(index);
            button.classList.add("correct");
            wrapper.classList.add("answered-correctly");
            feedback.textContent = "Correct.";
            buttons.forEach(btn => { btn.disabled = true; });
          } else {
            button.classList.add("incorrect");
            feedback.textContent = "Try again.";
          }
          if (answered.size === data.questions.length) {
            markComplete(lessonId);
            showComplete(container);
          }
          resizeParent();
        });
        wrapper.appendChild(button);
        return button;
      });
      wrapper.appendChild(feedback);
      container.appendChild(wrapper);
    });
    try {
      if (window.parent.TrainingProgress?.isLessonComplete?.(lessonId)) {
        const done = makeElement("p", "quiz-previously-complete", "You have previously completed this page. You can review the questions again.");
        container.insertBefore(done, container.querySelector(".quiz-question"));
      }
    } catch (error) { /* Direct lesson view. */ }
    resizeParent();
  }
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".quick-check").forEach(renderQuiz);
    resizeParent();
  });
})();
