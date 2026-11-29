// The size the screens are drawn at. A wide browser window gets a phone-sized frame;
// a narrow window or a native app uses everything it has.
export function frameSize({ width, height }, isWeb) {
  if (!isWeb || width <= 500) return { width, height, framed: false };
  // A little space around it, at least 480 high, but never past the window: the page
  // itself cannot scroll.
  return { width: 375, height: Math.min(812, Math.max(height - 32, Math.min(480, height))), framed: true };
}
