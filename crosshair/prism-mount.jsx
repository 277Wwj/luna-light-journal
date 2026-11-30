import { render } from 'preact';
import './mount-crosshair';
import Prism from './Prism';

const prism = document.getElementById('photography-prism');
if (prism) {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const syncPrism = () => render(
    motion.matches ? null : <Prism
      animationType="3drotate"
      timeScale={0.6}
      height={3.5}
      baseWidth={5.5}
      scale={3}
      colors={['#737373']}
      glow={1}
      interactive
    />,
    prism
  );
  syncPrism();
  motion.addEventListener('change', syncPrism);
}
