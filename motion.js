(() => {
  const hero = document.querySelector(".hero");
  const toggle = hero.querySelector(".motion-toggle");
  toggle.addEventListener("click", () => {
    const paused = hero.classList.toggle("is-still");
    toggle.setAttribute("aria-label", paused ? "播放叠图动画" : "暂停叠图动画");
    toggle.querySelector("b").textContent = paused ? "播放" : "暂停";
  });
  const viewfinder = document.querySelector(".about-frame figure");
  const mark = viewfinder.querySelector(".focus-mark");
  const tracking = matchMedia("(any-hover: hover) and (prefers-reduced-motion: no-preference)");

  viewfinder.addEventListener("pointermove", event => {
    if (!tracking.matches || event.pointerType !== "mouse") return;
    const bounds = viewfinder.getBoundingClientRect();
    const position = (event.clientX - bounds.left) / bounds.width * 2 - 1;
    const travel = Math.min(50, bounds.width * .18);
    mark.style.setProperty("--focus-x", (position * travel).toFixed(1) + "px");
  });
  const centerMark = () => mark.style.removeProperty("--focus-x");
  viewfinder.addEventListener("pointerleave", centerMark);
  viewfinder.addEventListener("pointercancel", centerMark);
  tracking.addEventListener("change", centerMark);

  if (!("IntersectionObserver" in window)) return;
  toggle.hidden = false;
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
