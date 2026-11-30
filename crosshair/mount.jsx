import { render } from 'preact';
import './mount-crosshair';
import Galaxy from './Galaxy';

const sky = document.getElementById('photography-galaxy');
if (sky) {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const syncSky = () => render(
    motion.matches ? null : <Galaxy
      starColors={['#fff2dd', '#efae78', '#c2cde4', '#fff9ed']}
      density={1.05}
      glowIntensity={0.22}
      starSize={1.05}
      flareIntensity={0.7}
      twinkleIntensity={0.22}
      starSpeed={0.35}
      rotationSpeed={0.025}
      repulsionStrength={1.6}
      opacity={0.85}
      mouseRepulsion
      clickWarp
    />,
    sky
  );
  syncSky();
  motion.addEventListener('change', syncSky);
}
