/*! StrokeText (c) David Haz, React Bits. See crosshair/REACT-BITS-LICENSE.md.
 * Preact (c) 2015-present Jason Miller. See crosshair/PREACT-LICENSE.txt. */
import { render } from 'preact';
import StrokeText from './StrokeText';

for (const source of document.querySelectorAll('.hero-caption .stroke-source')) {
  const layer = document.createElement('span');
  layer.className = 'stroke-layer';
  layer.setAttribute('aria-hidden', 'true');
  source.after(layer);
  render(<StrokeText source={source} />, layer);
}
