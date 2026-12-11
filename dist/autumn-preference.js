(() => {
  const root = document.documentElement;
  const key = 'nho:appearance:v1';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let preference = {theme: 'day', leaves: true};
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved) preference = {theme: saved.theme === 'night' ? 'night' : 'day', leaves: saved.leaves !== false};
  } catch { /* Appearance defaults also work when storage is unavailable. */ }
  root.dataset.nhoTheme = preference.theme;

  function refresh() {
    const meta = document.querySelector('meta[name="theme-color"]');
    const color = getComputedStyle(root).getPropertyValue('--theme-color').trim();
    if (meta && color) meta.content = color;

    const layer = document.querySelector('.leaf-fall');
    if (!layer) return;
    const visible = preference.leaves && !motion.matches && ['', '#home'].includes(location.hash);
    layer.hidden = !visible;
    layer.toggleAttribute('data-active', visible && !document.hidden);
  }

  window.nhoAppearance = () => ({...preference, reducedMotion: motion.matches});
  document.addEventListener('change', event => {
    const control = event.target;
    if (control.name === 'nho-theme') preference.theme = control.value === 'night' ? 'night' : 'day';
    else if (control.id === 'nho-leaf-motion') preference.leaves = control.checked;
    else return;
    root.dataset.nhoTheme = preference.theme;
    try { localStorage.setItem(key, JSON.stringify(preference)); } catch { /* Keep the choice for this visit. */ }
    refresh();
  });

  document.addEventListener('DOMContentLoaded', refresh);
  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('hashchange', refresh);
  motion.addEventListener('change', () => {
    const switchInput = document.querySelector('#nho-leaf-motion');
    if (switchInput) switchInput.disabled = motion.matches;
    const note = document.querySelector('#nho-motion-note');
    if (note) note.hidden = !motion.matches;
    refresh();
  });
})();
