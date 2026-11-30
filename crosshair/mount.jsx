import { render } from 'preact';
import Crosshair from './Crosshair';
import Galaxy from './Galaxy';

const mount = document.getElementById('photography-crosshair');
if (mount) {
  const reader = document.getElementById('series-dialog');
  // A modal sits above page z-indexes. Keep one viewfinder and promote it with the reader.
  function syncReaderLayer() {
    if (reader.open) {
      reader.append(mount);
      if (mount.showPopover) {
        mount.popover = 'manual';
        mount.showPopover();
      }
    } else {
      mount.removeAttribute('popover');
      document.body.append(mount);
    }
  }
  new MutationObserver(syncReaderLayer).observe(reader, { attributes: true, attributeFilter: ['open'] });
  render(
    <Crosshair
      color="#ffffff"
      thickness={1}
      opacity={0.85}
      smoothing={0.35}
      targetEffect="lock"
      showCoordinates
      clickPulse
    />,
    mount
  );
}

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
