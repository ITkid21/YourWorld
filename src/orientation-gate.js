export function isLandscapeOrientation() {
  if (window.screen?.orientation?.angle !== undefined) {
    const angle = Math.abs(window.screen.orientation.angle);
    if (angle === 90 || angle === 270) return true;
  }
  if (window.matchMedia("(orientation: landscape)").matches) return true;
  if (window.matchMedia("(orientation: portrait)").matches) return false;
  return window.innerWidth > window.innerHeight;
}

export function addOrientationListeners(onChange) {
  const orientation = window.screen?.orientation;
  const media = window.matchMedia("(orientation: portrait)");
  let cleanedUp = false;

  const notify = () => {
    if (!cleanedUp) onChange(isLandscapeOrientation());
  };

  orientation?.addEventListener?.("change", notify);
  media.addEventListener?.("change", notify);
  window.addEventListener("resize", notify);
  window.addEventListener("orientationchange", notify);
  notify();

  return () => {
    cleanedUp = true;
    orientation?.removeEventListener?.("change", notify);
    media.removeEventListener?.("change", notify);
    window.removeEventListener("resize", notify);
    window.removeEventListener("orientationchange", notify);
  };
}
