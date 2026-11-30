// Claude Layout settings panel. Layout-On puts this into Claude's window: a
// small round button (bottom right) or Ctrl+Shift+L opens sliders that change
// the look live. Settings are kept only in this window's local storage on
// your PC. Nothing is sent anywhere. Layout-Off removes the panel.
(() => {
  if (window.__clPanelRemove) window.__clPanelRemove();
  const root = document.documentElement;
  const KEY = 'claudeLayout.settings';
  const SLIDERS = [
    // [css variable, label, min, max, step, unit, default]
    ['--cl-veil', 'Wallpaper dimming', 0, 90, 1, '%', 45],
    ['--cl-panel', 'Message & chat box solidness', 0, 100, 1, '%', 72],
    ['--cl-sidebar', 'Sidebar & pins solidness', 0, 100, 1, '%', 8],
    ['--cl-blur', 'Blur behind messages', 0, 40, 1, 'px', 18],
    ['--cl-sidebar-blur', 'Blur behind sidebar', 0, 30, 1, 'px', 4],
    ['--cl-vignette', 'Dark edges', 0, 1, 0.05, '', 0.7],
    ['--cl-glow', 'Centre glow', 0, 0.5, 0.02, '', 0.16],
    ['--cl-drift-time', 'Drift speed (seconds per sway)', 5, 60, 1, 's', 20],
  ];
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {} };
  const set = (v, value, unit) => root.style.setProperty(v, value + unit);
  const applyAll = () => {
    for (const [v, , , , , unit, def] of SLIDERS) set(v, saved[v] ?? def, unit);
    root.classList.toggle('cl-still', saved.still === true);
  };
  applyAll();

  const el = (tag, style, text) => {
    const n = document.createElement(tag);
    if (style) n.style.cssText = style;
    if (text != null) n.textContent = text;
    return n;
  };
  const font = 'font:13px/1.4 system-ui,sans-serif;color:#eee;text-shadow:none;';

  const btn = el('button', 'position:fixed;right:18px;bottom:96px;z-index:2147483646;width:34px;height:34px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:rgba(23,23,28,.85);color:#fff;cursor:pointer;font-size:16px;box-shadow:0 4px 14px rgba(0,0,0,.4);', '🎨');
  btn.title = 'Claude Layout settings (Ctrl+Shift+L)';

  const box = el('div', font + 'position:fixed;right:18px;bottom:138px;z-index:2147483647;width:290px;max-height:70vh;overflow:auto;padding:14px 16px;border-radius:14px;background:#17171c;border:1px solid rgba(255,255,255,.18);box-shadow:0 16px 40px rgba(0,0,0,.6);display:none;');
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', 'Claude Layout settings');
  box.appendChild(el('div', 'font-weight:600;font-size:14px;margin-bottom:10px;', 'Claude Layout'));

  const inputs = [];
  for (const [v, label, min, max, step, unit, def] of SLIDERS) {
    const row = el('label', 'display:block;margin:0 0 10px;');
    const top = el('div', 'display:flex;justify-content:space-between;margin-bottom:2px;');
    const val = el('span', 'opacity:.75;');
    top.append(el('span', null, label), val);
    const r = el('input', 'width:100%;accent-color:#d97757;');
    Object.assign(r, { type: 'range', min, max, step, value: saved[v] ?? def });
    const show = () => { val.textContent = r.value + unit; };
    r.addEventListener('input', () => { saved[v] = Number(r.value); set(v, r.value, unit); show(); save(); });
    show();
    row.append(top, r);
    box.appendChild(row);
    inputs.push([r, v, def, show]);
  }

  const stillRow = el('label', 'display:flex;gap:8px;align-items:center;margin:4px 0 12px;cursor:pointer;');
  const still = el('input');
  still.type = 'checkbox';
  still.checked = saved.still === true;
  still.addEventListener('change', () => { saved.still = still.checked; root.classList.toggle('cl-still', still.checked); save(); });
  stillRow.append(still, el('span', null, 'Keep the wallpaper still'));
  box.appendChild(stillRow);

  const reset = el('button', font + 'width:100%;padding:7px;border-radius:8px;border:1px solid rgba(255,255,255,.25);background:#2a2a31;cursor:pointer;', 'Reset to defaults');
  reset.addEventListener('click', () => {
    saved = {};
    save();
    for (const [r, , def, show] of inputs) { r.value = def; show(); }
    still.checked = false;
    applyAll();
  });
  box.appendChild(reset);

  const toggle = () => { box.style.display = box.style.display === 'none' ? 'block' : 'none'; };
  btn.addEventListener('click', toggle);
  const onKey = e => { if (e.ctrlKey && e.shiftKey && (e.key === 'L' || e.key === 'l')) { e.preventDefault(); toggle(); } };
  window.addEventListener('keydown', onKey, true);

  const mount = () => { if (!btn.isConnected) document.body.append(btn, box); };
  mount();
  // Put the button back if the page redraws itself.
  const keep = setInterval(mount, 2000);

  window.__clPanelRemove = () => {
    clearInterval(keep);
    window.removeEventListener('keydown', onKey, true);
    btn.remove();
    box.remove();
    for (const [v] of SLIDERS) root.style.removeProperty(v);
    root.classList.remove('cl-still');
    delete window.__clPanelRemove;
  };
  return 'panel ready';
})()
