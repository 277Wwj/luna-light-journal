(() => {
  const wipe = document.querySelector(".chapter-wipe");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let active;

  function clearWipe() {
    if (!active) return;
    active.animation?.cancel();
    active = null;
    wipe.hidden = true;
    document.documentElement.classList.remove("chapter-switching");
  }

  function arrive(trip) {
    trip.committed = true;
    // Keep native fragment history and browser Back/Forward scroll restoration.
    if (location.hash !== trip.hash) location.hash = trip.hash;
    if (trip.hash === "#top") {
      window.scrollTo({ top: 0, behavior: "instant" });
      document.querySelector(".signature").focus({ preventScroll: true });
    } else {
      trip.target.scrollIntoView({ behavior: "instant", block: "start" });
      trip.target.focus({ preventScroll: true });
    }
  }

  async function changeChapter(link, target) {
    clearWipe();
    const direction = target.getBoundingClientRect().top < 0 ? -1 : 1;
    const trip = { hash: link.hash, previous: location.hash, target, committed: false };
    active = trip;
    wipe.hidden = false;
    document.documentElement.classList.add("chapter-switching");
    try {
      trip.animation = wipe.animate([
        { transform: `translateY(${direction * 101}%)` },
        { transform: "translateY(0)" }
      ], { duration: 175, easing: "cubic-bezier(.5,0,.8,.45)", fill: "both" });
      await trip.animation.finished;
      if (active !== trip) return;
      arrive(trip);
      trip.animation.cancel();
      trip.animation = wipe.animate([
        { transform: "translateY(0)" },
        { transform: `translateY(${direction * -101}%)` }
      ], { duration: 260, easing: "cubic-bezier(.15,.66,.24,1)", fill: "both" });
      await trip.animation.finished;
    } catch {
      if (active === trip && !trip.committed) arrive(trip);
    } finally {
      if (active === trip) clearWipe();
    }
  }

  for (const link of document.querySelectorAll('.masthead a[href^="#"], .work-link, .colophon a[href^="#"]')) {
    link.addEventListener("click", event => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const target = document.getElementById(link.hash.slice(1));
      if (!target || reduceMotion.matches || !wipe.animate) return;
      if (!active && Math.abs(target.getBoundingClientRect().top) < 4) return;
      event.preventDefault();
      changeChapter(link, target);
    });
  }

  // An in-flight transition must yield to native history traversal or a direct anchor jump.
  function checkDestination() {
    if (active && location.hash !== (active.committed ? active.hash : active.previous)) clearWipe();
  }
  window.addEventListener("popstate", checkDestination);
  window.addEventListener("hashchange", checkDestination);
  window.addEventListener("pagehide", clearWipe);
  reduceMotion.addEventListener("change", () => {
    if (reduceMotion.matches && active) {
      if (!active.committed) arrive(active);
      clearWipe();
    }
  });
})();
