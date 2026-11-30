(() => {
  const root = document.documentElement;
  const stage = document.querySelector(".hero-stage");
  if (!stage) return;

  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  function finishOpening() {
    root.classList.remove("prism-opening");
  }

  // The CTA closes the opening timeline. CSS falls through to the final layout
  // even when animation events are skipped during background-tab throttling.
  const action = document.querySelector(".work-link");
  action.addEventListener("animationend", event => {
    if (event.animationName === "opening-action") finishOpening();
  });
  document.addEventListener("focusin", event => {
    if (event.target.matches(":focus-visible")) {
      finishOpening();
      if (stage.contains(event.target)) stage.dataset.stack = "open";
    }
  });
  window.addEventListener("hashchange", finishOpening);
  window.addEventListener("pagehide", finishOpening);
  motion.addEventListener("change", finishOpening);

  if (!("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < .1) {
      finishOpening();
      stage.dataset.stack = "folded";
    } else if (entry.intersectionRatio >= .32) {
      stage.dataset.stack = "open";
    }
  }, { threshold: [0, .1, .32] });
  function watchStage() {
    observer.disconnect();
    if (document.hidden) {
      finishOpening();
      stage.dataset.stack = "folded";
    } else {
      observer.observe(stage);
    }
  }
  document.addEventListener("visibilitychange", watchStage);
  window.addEventListener("pageshow", event => {
    if (event.persisted) watchStage();
  });
  watchStage();
})();
