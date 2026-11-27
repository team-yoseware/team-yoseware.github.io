/*
 * Team Yoseware — gerenciamento dos temas: light, dark e yoseware.
 */
(() => {
  const KEY = 'yose:theme';
  const THEMES = ['light', 'dark', 'yoseware'];
  const BAR = { light: '#ece8de', dark: '#0a0b0d', yoseware: '#100e18' };
  const root = document.documentElement;

  function current() {
    return THEMES.includes(root.dataset.theme) ? root.dataset.theme : 'dark';
  }

  function paint() {
    const theme = current();
    document.querySelectorAll('[data-theme-btn]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.themeBtn === theme));
    });
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.append(meta);
    }
    meta.content = BAR[theme];
  }

  function set(theme) {
    if (!THEMES.includes(theme)) return;
    root.dataset.theme = theme;
    try { localStorage.setItem(KEY, theme); } catch {}
    paint();
    document.dispatchEvent(new CustomEvent('yose:theme', { detail: theme }));
  }

  document.querySelectorAll('[data-theme-btn]').forEach(button => {
    button.addEventListener('click', () => set(button.dataset.themeBtn));
  });

  window.YoseTheme = { set, get current() { return current(); } };
  paint();
})();
