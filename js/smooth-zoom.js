/**
 * Smooth, Google Maps–style mouse-wheel zoom for Leaflet.
 *
 * Leaflet's built-in wheel zoom jumps between levels. This replaces it: each wheel
 * event moves a target zoom, and every animation frame eases the map toward that
 * target, keeping the point under the cursor fixed. Needs `zoomSnap: 0` on the map.
 *
 * Usage: SmoothWheelZoom.enable(map)  (with `scrollWheelZoom: false` on the map)
 */
const SmoothWheelZoom = (() => {
  'use strict';

  /** How much one wheel "pixel" changes the zoom. ~1 level per 4 mouse-wheel notches. */
  const ZOOM_PER_PIXEL = 1 / 400;
  /** Fraction of the remaining distance covered each frame (higher = snappier). */
  const EASING = 0.22;
  /** Pixels per line / page for wheels that report in lines or pages (Firefox, some mice). */
  const LINE_PX = 16;
  const PAGE_PX = 400;

  function enable(map) {
    const container = map.getContainer();
    let goalZoom = null;
    let anchorLatLng = null; // map point that stays under the cursor
    let anchorPoint = null; // cursor position in container pixels
    let frame = null;

    function wheelPixels(event) {
      const unit = event.deltaMode === 1 ? LINE_PX : event.deltaMode === 2 ? PAGE_PX : 1;
      return event.deltaY * unit;
    }

    function step() {
      const zoom = map.getZoom();
      let next = zoom + (goalZoom - zoom) * EASING;
      const done = Math.abs(goalZoom - next) < 0.002;
      if (done) next = goalZoom;

      // Keep anchorLatLng under the cursor at the new zoom.
      const offset = anchorPoint.subtract(map.getSize().divideBy(2));
      let center = map.unproject(map.project(anchorLatLng, next).subtract(offset), next);
      if (map.options.maxBounds && map._limitCenter) {
        center = map._limitCenter(center, next, map.options.maxBounds);
      }
      map._move(center, next);

      if (done) {
        frame = null;
        goalZoom = null;
        map._moveEnd(true);
      } else {
        frame = requestAnimationFrame(step);
      }
    }

    container.addEventListener('wheel', (event) => {
      event.preventDefault();
      const point = map.mouseEventToContainerPoint(event);

      if (goalZoom === null) {
        // Starting a new zoom gesture: stop any pan/fly animation in progress.
        map.stop();
        goalZoom = map.getZoom();
        map._moveStart(true, false);
      }
      anchorPoint = point;
      anchorLatLng = map.containerPointToLatLng(point);

      goalZoom = Math.min(map.getMaxZoom(), Math.max(map.getMinZoom(),
        goalZoom - wheelPixels(event) * ZOOM_PER_PIXEL));

      if (frame === null) frame = requestAnimationFrame(step);
    }, { passive: false });
  }

  return { enable };
})();
