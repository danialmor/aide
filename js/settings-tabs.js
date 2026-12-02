/* Settings split into more tabs so every tab fits one screen without scrolling (owner's request 2026-12-02).
   Wraps the final settings render (after customizable-tabs.js and the recovery card) and keeps only the parts of each tab. */
(function () {
  'use strict';
  const A = window.Aide;
  if (!A || !A.views || !A.views.settings || !A._settingsTab) return;
  const V = A.views.settings, prev = V.render, stab = A._settingsTab;
  const TABS = [
    ['look', 'Appearance', 'ظاهر', 'look'],
    ['lang', 'Language', 'زبان', 'prefs'],
    ['cal', 'Calendar', 'تقویم', 'prefs'],
    ['hol', 'Holidays', 'تعطیلات', 'prefs'],
    ['profile', 'Profile', 'پروفایل', 'data'],
    ['work', 'Schedule & security', 'برنامه و امنیت', 'data'],
    ['store', 'Storage & backup', 'ذخیره و پشتیبان', 'data']
  ];
  let cur = 'look';
  const fa = () => (A.settings().lang || 'en') === 'fa';
  V.actions = () => [A.h('div', { class: 'seg aide-st-tabs', role: 'tablist', 'data-nofa': '' }, TABS.map(([k, en, f]) =>
    A.h('button', { type: 'button', role: 'tab', 'aria-selected': cur === k, onClick: () => { cur = k; A.route(); } }, fa() ? f : en)))];
  V.render = function (root) {
    const tab = TABS.find(t => t[0] === cur) || TABS[0];
    stab.v = tab[3];
    prev.call(this, root);
    root.classList.add('aide-st', 'aide-st-' + cur);
    const recovery = root.querySelector('.aide-recovery-card');
    if (recovery && cur !== 'store') recovery.remove();
    if (cur !== 'look') root.querySelectorAll('.aide-custom-tabs-card').forEach(e => e.remove());
    if (tab[3] === 'prefs') {
      const grid = root.querySelector('.prefgrid'); if (!grid) return;
      const cards = Array.from(grid.children);
      if (cur === 'lang') { cards.slice(2).forEach(c => c.remove()); return; }
      cards.slice(0, 2).forEach(c => c.remove());
      const cal = cards[2]; if (!cal) return;
      const rows = Array.from((cal.querySelector('.sett') || cal).children);
      if (cur === 'cal') { rows.slice(4).forEach(r => r.remove()); }
      else {
        rows.slice(0, 4).forEach(r => r.remove());
        const t = cal.querySelector('h3'); if (t) t.textContent = fa() ? 'تعطیلات' : 'Holidays';
      }
      return;
    }
    if (tab[3] === 'data' && !A.readOnly) {
      const stack = root.querySelector(':scope > .stack'); if (!stack) return;
      stack.classList.add('aide-st-cards'); stack.style.maxWidth = 'none';
      const secs = Array.from(stack.children), keep = { profile: [0, 1], work: [2, 3, 4], store: [5, 6] }[cur];
      secs.forEach((s, i) => { if (!keep.includes(i)) s.remove(); });
      if (cur === 'store' && recovery) { recovery.style.marginTop = '0'; stack.append(recovery); }
    }
  };
  const css = document.createElement('style');
  css.textContent = `
  .aide-st-tabs{flex-wrap:nowrap;max-width:100%;overflow-x:auto}
  .aide-st-tabs button{min-height:34px !important;padding:0 12px !important;font-size:13px !important;white-space:nowrap}
  .aide-st .prefgrid, .aide-st .aide-st-cards{display:grid !important;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:14px;align-items:start;margin:0}
  .aide-st .card{padding:18px 20px !important;border-radius:26px !important}
  .aide-st .card h3{font-size:16px;margin:0 0 6px}
  .aide-st .sett{gap:0 !important}
  .aide-st .sett > .line{padding:10px 0 !important;gap:14px;min-height:0}
  .aide-st .sett > .line b{font-size:13.5px}
  .aide-st .sett > .line .small{font-size:12px;line-height:1.6;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  .aide-st .seg button{min-height:32px !important;font-size:12.5px !important;padding:0 12px !important}
  .aide-st-hol .sett, .aide-st-cal .sett{display:grid !important;grid-template-columns:repeat(auto-fit,minmax(380px,1fr));column-gap:32px}
  .aide-st-hol .prefgrid, .aide-st-cal .prefgrid{grid-template-columns:1fr}
  .aide-st .aide-recovery-list{max-height:220px;overflow:auto}
  @media (min-width:1100px) and (min-height:700px){ html:has(.aide-st) .page{overflow:hidden !important} }
  `;
  document.head.append(css);
})();
