(() => {
  const viewfinder = document.querySelector(".about-frame figure");
  const mark = viewfinder?.querySelector(".focus-mark");
  const tracking = matchMedia("(any-hover: hover) and (prefers-reduced-motion: no-preference)");

  viewfinder?.addEventListener("pointermove", event => {
    if (!mark || !tracking.matches || event.pointerType !== "mouse") return;
    const bounds = viewfinder.getBoundingClientRect();
    const position = (event.clientX - bounds.left) / bounds.width * 2 - 1;
    const travel = Math.min(50, bounds.width * .18);
    mark.style.setProperty("--focus-x", (position * travel).toFixed(1) + "px");
  });
  const centerMark = () => mark?.style.removeProperty("--focus-x");
  viewfinder?.addEventListener("pointerleave", centerMark);
  viewfinder?.addEventListener("pointercancel", centerMark);
  tracking.addEventListener("change", centerMark);

  if (!("IntersectionObserver" in window)) return;
  const stage = document.querySelector(".hero-stage");
  if (stage) {
    // The stationary frame keeps the threshold independent of the moving prints.
    const stackObserver = new IntersectionObserver(([entry]) => {
      stage.classList.add("stack-ready");
      stage.dataset.stack = !document.hidden && entry.intersectionRatio >= .52 ? "open" : "folded";
    }, { threshold: .52 });
    function foldStack() {
      stackObserver.disconnect();
      stage.classList.remove("stack-ready");
      stage.dataset.stack = "folded";
    }
    function watchStack() {
      foldStack();
      if (!document.hidden) stackObserver.observe(stage);
    }
    watchStack();
    document.addEventListener("visibilitychange", watchStack);
    window.addEventListener("pagehide", foldStack);
    window.addEventListener("pageshow", event => {
      if (event.persisted) watchStack();
    });
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const target = entry.target;
      if (entry.isIntersecting) {
        target.classList.add("in-view");
        if (!target.matches(".hero, .series-cover")) observer.unobserve(target);
      } else if (!target.contains(document.activeElement)) {
        target.classList.remove("in-view");
      }
    }
  }, { threshold: 0 });

  document.querySelectorAll(".hero, .about-tile, .series-cover, .film-rule, .service-rack, .journal-heading, .services-heading")
    .forEach(target => observer.observe(target));
})();
