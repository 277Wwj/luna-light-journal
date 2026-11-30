import { createRef, render } from 'preact';
import Crosshair from './Crosshair';

const mount = document.getElementById('photography-crosshair');
if (mount) {
  const stage = createRef();
  stage.current = mount.closest('.hero-stage');
  render(
    <Crosshair
      containerRef={stage}
      color="#ffffff"
      thickness={1}
      opacity={0.85}
      smoothing={0.35}
      targetEffect="lock"
      targetSelector="button[data-open-series]"
      showCoordinates
      clickPulse
    />,
    mount
  );
}
