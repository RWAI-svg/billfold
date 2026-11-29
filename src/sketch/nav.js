// What a tap area does. A screen opened or reloaded directly has no history,
// so its back arrow goes to Home.
export function tapAction(hotspot, canGoBack) {
  if (hotspot.to === 'back') return canGoBack ? { type: 'back' } : { type: 'replace', to: '/home' };
  return { type: hotspot.replace ? 'replace' : 'push', to: `/${hotspot.to}` };
}
