/*! StrokeText adapted from React Bits. See REACT-BITS-LICENSE.md. */
import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';

const SVG_NS = 'http://www.w3.org/2000/svg';

// Let HTML shape and wrap the original copy. The SVG follows each glyph, including
// the italic run and any fallback face the browser selects for Chinese.
function measureLetters(source, svg) {
  const origin = svg.getBoundingClientRect();
  const nodes = document.createTreeWalker(source, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  const sampleRange = document.createRange();
  const fragment = document.createDocumentFragment();

  for (let node = nodes.nextNode(); node; node = nodes.nextNode()) {
    const parent = node.parentElement;
    const style = getComputedStyle(parent);
    // A zero-height inline block sits on the alphabetic baseline. Measuring a
    // copy in the same font also accounts for different ascent in fallback fonts.
    const sample = document.createElement('span');
    sample.style.cssText = 'position:absolute;top:0;left:0;width:0;height:0;overflow:hidden;visibility:hidden;white-space:pre;';
    const copy = node.cloneNode();
    const marker = document.createElement('span');
    marker.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline;';
    sample.append(copy, marker);
    parent.append(sample);
    try {
      const baseline = marker.getBoundingClientRect().top;
      let offset = 0;
      for (const letter of node.data) {
        const start = offset;
        offset += letter.length;
        if (!letter.trim()) continue;
        range.setStart(node, start);
        range.setEnd(node, offset);
        sampleRange.setStart(copy, start);
        sampleRange.setEnd(copy, offset);
        const rect = range.getBoundingClientRect();
        const ascent = baseline - sampleRange.getBoundingClientRect().top;
        const glyph = document.createElementNS(SVG_NS, 'text');
        glyph.setAttribute('x', rect.left - origin.left);
        glyph.setAttribute('y', rect.top - origin.top + ascent);
        glyph.style.fontFamily = style.fontFamily;
        glyph.style.fontSize = style.fontSize;
        glyph.style.fontWeight = style.fontWeight;
        glyph.style.fontStyle = style.fontStyle;
        glyph.style.letterSpacing = 'normal';
        glyph.textContent = letter;
        fragment.append(glyph);
      }
    } finally {
      sample.remove();
    }
  }
  svg.replaceChildren(fragment);
  return Array.from(svg.children);
}

export default function StrokeText({ source }) {
  const overlay = useRef(null);

  useLayoutEffect(() => {
    const svg = overlay.current;
    const caption = source.parentElement;
    const heading = caption.matches('h1');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timeline = null;
    let disposed = false;
    let entered = false;
    let fontsReady = false;
    let introduced = false;
    let width = 0;
    let height = 0;

    function finish() {
      timeline?.kill();
      timeline = null;
      svg.style.visibility = 'hidden';
      caption.classList.remove('stroke-drawing');
      svg.replaceChildren();
    }

    function play(redraw) {
      const letters = measureLetters(source, svg);
      if (!letters.length) return;
      width = svg.clientWidth;
      height = svg.clientHeight;
      const dash = Math.max(parseFloat(getComputedStyle(source).fontSize) * 7, 200);
      const duration = heading ? 1.35 : 1.0;
      const stagger = heading ? 0.035 : 0.022;
      // Keep the native fill visible on hover. A warmer second pass is legible
      // against both the ivory title and the smaller grey introduction.
      svg.setAttribute('stroke', redraw ? '#ffbd89' : '#fff6e9');
      svg.setAttribute('stroke-width', heading ? 1.25 : 0.65);
      svg.style.opacity = '1';
      gsap.set(letters, { strokeDasharray: dash, strokeDashoffset: dash, fillOpacity: 0 });
      svg.style.visibility = 'visible';
      if (!redraw) caption.classList.add('stroke-drawing');
      timeline = gsap.timeline({ onComplete: finish });
      timeline.to(letters, {
        strokeDashoffset: 0, duration: redraw ? duration * 0.8 : duration,
        ease: 'power2.out', stagger
      }, 0);
      if (redraw) {
        timeline.to(svg, { opacity: 0, duration: 0.24 }, '>');
      } else {
        timeline.to(letters, {
          fillOpacity: 1, strokeOpacity: 0, duration: 0.55, ease: 'power2.out', stagger
        }, duration + 0.16);
      }
    }

    function introduce() {
      if (disposed || introduced || !entered || !fontsReady) return;
      introduced = true;
      if (!motion.matches) play(false);
    }

    function hover(event) {
      if (introduced && !timeline && !motion.matches && event.pointerType === 'mouse') play(true);
    }

    function motionChanged() {
      if (motion.matches) finish();
    }

    const visibility = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      entered = true;
      visibility.disconnect();
      introduce();
    });
    visibility.observe(caption);
    const resize = new ResizeObserver(() => {
      // A rotation or breakpoint change can reflow a line mid-draw. Hand it
      // directly back to HTML; the next pointer entry measures the new layout.
      if (timeline && (width !== svg.clientWidth || height !== svg.clientHeight)) finish();
    });
    resize.observe(caption);
    Promise.resolve(document.fonts?.ready).then(() => {
      fontsReady = true;
      introduce();
    });
    caption.addEventListener('pointerenter', hover);
    motion.addEventListener('change', motionChanged);
    return () => {
      disposed = true;
      visibility.disconnect();
      resize.disconnect();
      caption.removeEventListener('pointerenter', hover);
      motion.removeEventListener('change', motionChanged);
      finish();
    };
  }, [source]);

  return <svg ref={overlay} aria-hidden="true" focusable="false"
    fill="currentColor" strokeLinejoin="round" strokeLinecap="round"
    paintOrder="stroke fill" style={{ visibility: 'hidden' }} />;
}
