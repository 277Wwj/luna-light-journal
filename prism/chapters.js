(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(any-hover: hover)');
  const figure = document.querySelector('.about-frame figure');
  const reticle = figure.querySelector('.focus-mark');
  function centerReticle() {
    reticle.style.removeProperty('--focus-x');
  }
  figure.addEventListener('pointermove', event => {
    if (reduce.matches || !finePointer.matches || event.pointerType !== 'mouse') return;
    const bounds = figure.getBoundingClientRect();
    const travel = Math.min(48, bounds.width * .17);
    reticle.style.setProperty('--focus-x', (((event.clientX - bounds.left) / bounds.width * 2 - 1) * travel) + 'px');
  }, { passive: true });
  figure.addEventListener('pointerleave', centerReticle);
  figure.addEventListener('pointercancel', centerReticle);

  if (!('IntersectionObserver' in window)) return;

  const sections = [...document.querySelectorAll('#about, #work, #services')];
  const chapters = new Map();
  const parts = new Map();

  for (const section of sections) {
    const heading = section.querySelector('.journal-heading');
    const title = heading.querySelector('h2');
    const ink = document.createElement('span');
    ink.className = 'chapter-heading-ink';
    ink.append(...title.childNodes);
    title.append(ink);

    const cards = section.querySelectorAll('.about-tile, .series-cover, .service-rack button');
    const chapter = { heading, headingStart: null, lastCardStart: 0 };
    chapters.set(section, chapter);
    for (const part of [heading, ...cards]) parts.set(part, chapter);
  }

  function finish(part) {
    observer.unobserve(part);
    part.removeAttribute('data-entrance');
    part.style.removeProperty('--entrance-delay');
  }

  function start(part, now) {
    const chapter = parts.get(part);
    if (chapter.headingStart === null) {
      chapter.headingStart = now;
      if (chapter.heading.dataset.entrance === 'waiting') {
        observer.unobserve(chapter.heading);
        chapter.heading.dataset.entrance = 'playing';
      }
    }
    if (part === chapter.heading || part.dataset.entrance !== 'waiting') return;

    // Only cards that actually reach the viewport join the sequence, including on a narrow screen.
    const startAt = Math.max(now, chapter.headingStart + 640, chapter.lastCardStart + 180);
    chapter.lastCardStart = startAt;
    part.style.setProperty('--entrance-delay', Math.round(startAt - now) + 'ms');
    observer.unobserve(part);
    part.dataset.entrance = 'playing';
  }

  const observer = new IntersectionObserver(entries => {
    const now = performance.now();
    for (const entry of entries) {
      if (entry.isIntersecting && entry.target.dataset.entrance === 'waiting') start(entry.target, now);
    }
  }, { rootMargin: '0px 0px -6% 0px' });

  function configure(skipVisible) {
    observer.disconnect();
    centerReticle();
    for (const chapter of chapters.values()) {
      chapter.headingStart = null;
      chapter.lastCardStart = 0;
    }
    for (const part of parts.keys()) {
      finish(part);
      if (reduce.matches || (skipVisible && part.getBoundingClientRect().top < innerHeight)) continue;
      part.dataset.entrance = 'waiting';
      observer.observe(part);
    }
  }

  document.addEventListener('animationend', event => {
    if (event.animationName === 'chapter-headline') {
      finish(event.target.closest('.journal-heading'));
    } else if (event.animationName === 'chapter-card' || event.animationName === 'chapter-tab') {
      finish(event.target);
    }
  });

  document.addEventListener('focusin', event => {
    const part = event.target.closest('[data-entrance]');
    if (part && parts.has(part)) finish(part);
  });

  reduce.addEventListener('change', () => configure(true));
  configure(false);
})();
