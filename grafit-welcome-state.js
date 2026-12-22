/* One opening per tab and origin, shared by every GRAFIT landing page. */
(() => {
  const root = document.documentElement;
  const pending = document.currentScript.dataset.pending || 'grafit-pending';
  const key = 'grafit-welcome-seen';
  let first = false;
  try {
    first = ![key, 'grafit-home-welcome', 'taipei-welcome'].some(k => sessionStorage.getItem(k));
    // Consume on entry, including deep links/reduced motion and before assets load.
    sessionStorage.setItem(key, 'seen');
    // Older cached landing pages also understand the consumed session.
    sessionStorage.setItem('grafit-home-welcome', 'seen');
    sessionStorage.setItem('taipei-welcome', 'seen');
  } catch { first = false; /* Fail open: keep the page usable, without an intro. */ }
  const query = new URLSearchParams(location.search);
  const dedicatedView = ['present', 'presentation', 'kiosk', 'kiosek', 'slide', 'game', 'print'].some(k => query.has(k));
  const navigation = performance.getEntriesByType('navigation')[0];
  if (!first || location.hash || dedicatedView ||
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      (navigation && navigation.type !== 'navigate')) return;
  root.classList.add(pending);
  setTimeout(() => root.classList.remove(pending), 2000);
  addEventListener('pagehide', () => root.classList.remove(pending), {once:true});
})();
