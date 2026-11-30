import { render } from 'preact';
import Crosshair from './Crosshair';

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
