/**
 * Pause and detach a media element's source so WebKit/WKWebView tears down the
 * underlying audio/video pipeline immediately on close or source switch.
 */
export function stopMediaElement(element: HTMLMediaElement | null | undefined): void {
  if (!element) return;
  try {
    const src = element.currentSrc || element.getAttribute('src') || element.src;
    element.pause();
    element.removeAttribute('src');
    element.srcObject = null;
    element.load();
    if (src?.startsWith('blob:')) {
      URL.revokeObjectURL(src);
    }
  } catch {
    // Ignore teardown errors on already-detached media elements.
  }
}
