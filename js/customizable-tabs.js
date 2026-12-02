/* AIDE · Customizable navigation
 * Per-account section visibility. Preferences use A.save('settings'), which
 * writes through the existing online account-preferences API.
 */
(function () {
  'use strict';
  const A = window.Aide;
  if (!A || !A.views || !A.views.settings) return;

  const SECTIONS = [
    ['today', 'امروز', 'Today'],
    ['calendar', 'تقویم', 'Calendar'],
    ['repeats', 'تکرارها', 'Repeats'],
    ['roadmap', 'نقشه راه', 'Roadmap'],
    ['requests', 'درخواست‌ها', 'Requests'],
    ['availability', 'زمان‌های آزاد', 'Availability'],
    ['tasks', 'کارها', 'Tasks'],
    ['notes', 'دفترچه یادداشت', 'Notebook'],
    ['timer', 'زمان‌سنج‌ها', 'Timers'],
    ['people', 'افراد', 'People'],
    ['themes', 'تم‌ها', 'Themes'],
    ['team', 'تیم', 'Team'],
    ['ceo-view', 'نمای مدیرعامل', 'CEO view'],
    ['tpl-lunario', 'تقویم ماهانه', 'Monthly calendar'],
    ['tpl-semana', 'برنامه هفتگی', 'Weekly planner'],
    ['tpl-epoca', 'نمای سال تا روز', 'Year to day'],
    ['tpl-parangon', 'مقایسه بازه‌ها', 'Compare periods'],
    ['tpl-turno', 'رزرو وقت', 'Book a time'],
    ['tpl-vencimientos', 'سررسیدها', 'Due dates'],
    ['tpl-solape', 'تداخل تقویم‌ها', 'Calendar clashes'],
    ['tpl-estadia', 'انتخاب بازه', 'Date range'],
    ['tpl-franjas', 'ساعات حضور', 'Office hours'],
    ['tpl-itinerario', 'برنامه فصلی', 'Quarter plan'],
    ['tpl-recurrencia', 'تکرار رویداد', 'Repeat rule'],
    ['tpl-rueda', 'انتخاب تاریخ', 'Date picker'],
    ['tpl-esfera', 'تنظیم زمان', 'Time dial'],
    ['tpl-puntual', 'شمارش معکوس', 'Countdown'],
    ['tpl-convite', 'دعوت‌نامه جلسه', 'Meeting invite'],
    ['manager', 'مدیرعامل', 'Manager'],
    ['users', 'کاربران', 'Users'],
    ['settings', 'تنظیمات', 'Settings']
  ];
  const MANAGER_SECTIONS = new Set(['manager', 'themes', 'settings', 'layouts', 'template-anaquel', 'template-convite', 'template-epoca', 'template-lunario', 'template-parangon', 'template-semana', 'template-solape', 'template-tregua', 'template-turno', 'template-vencimientos']);
  const defaults = () => [];
  function availableSections() {
    if (A.role === 'manager') return SECTIONS.filter(([id]) => MANAGER_SECTIONS.has(id));
    return SECTIONS.filter(([id]) => id !== 'manager' && (id !== 'users' || A.role === 'admin'));
  }
  function isVisible(id) {
    const hidden = A.settings().hiddenSections || defaults();
    const legacy = id.replace(/^template-/, 'moxen-');
    return id === 'settings' || (!hidden.includes(id) && !hidden.includes(legacy));
  }
  function applyVisibility() {
    if (!A.db || !A.db.data) return;
    const allowed = new Set(availableSections().map(([id]) => id));
    document.querySelectorAll('a[href^="#/"]').forEach(a => {
      const id = (a.getAttribute('href') || '').slice(2).split('?')[0];
      if (!SECTIONS.some(s => s[0] === id)) return;
      a.hidden = !allowed.has(id) || !isVisible(id);
      a.setAttribute('aria-hidden', String(a.hidden));
      if (a.hidden) a.tabIndex = -1;
      else a.removeAttribute('tabindex');
    });
  }

  const oldRender = A.views.settings.render;
  A.views.settings.render = function (root) {
    oldRender.call(this, root);
    const h = A.h;
    const S = A.settings();
    if (!Array.isArray(S.hiddenSections)) S.hiddenSections = [];
    const list = h('div', { class: 'aide-custom-tabs-list' });
    function renderRows() {
      list.replaceChildren();
      availableSections().forEach(([id, fa, en]) => {
        const input = h('input', {
          type: 'checkbox',
          checked: id === 'settings' || isVisible(id),
          disabled: id === 'settings',
          'aria-label': 'نمایش ' + fa,
          onChange: e => {
            const hidden = new Set(A.settings().hiddenSections || []);
            if (e.target.checked) { hidden.delete(id); hidden.delete(id.replace(/^template-/, 'moxen-')); }
            else if (id !== 'settings') hidden.add(id);
            A.settings().hiddenSections = Array.from(hidden);
            A.save('settings');
            A.rebuild();
            applyVisibility();
            if (A.toast) A.toast(e.target.checked ? 'بخش فعال شد: ' + fa : 'بخش غیرفعال شد: ' + fa);
          }
        });
        const label = h('label', { class: 'aide-custom-tab-row', for: 'aide-tab-' + id },
          h('span', { class: 'aide-custom-tab-name' }, fa, h('small', null, en)),
          input);
        input.id = 'aide-tab-' + id;
        list.append(label);
      });
    }
    renderRows();
    const style = h('style', null, `
      .aide-custom-tabs-card{display:flex;flex-direction:column;min-height:0;padding:20px !important;border-radius:28px !important}
      .aide-ct-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:4px}
      .aide-ct-head h3{margin:0;font-size:17px}
      .aide-ct-count{font-size:12px;font-weight:700;color:var(--accent);background:color-mix(in srgb,var(--accent) 12%,transparent);padding:4px 10px;border-radius:999px;white-space:nowrap}
      .aide-custom-tabs-intro{color:var(--soft);font-size:12px;line-height:1.7;margin:0 0 12px}
      .aide-custom-tabs-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px;overflow:auto;min-height:0;flex:1;align-content:start;padding:2px}
      .aide-custom-tab-row{position:relative;display:flex;align-items:center;justify-content:space-between;gap:8px;height:38px;padding:0 12px;border-radius:999px;background:var(--canvas);box-shadow:0 1px 0 var(--rim) inset,0 6px 16px -14px var(--shadow-soft);cursor:pointer;font-size:13px;font-weight:600;transition:background .15s,color .15s,opacity .15s}
      .aide-custom-tab-row:has(input:not(:checked)){opacity:.55}
      .aide-custom-tab-row:has(input:checked){background:var(--paper)}
      .aide-custom-tab-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .aide-custom-tab-name small{display:none}
      .aide-custom-tab-row input{appearance:none;-webkit-appearance:none;flex:none;width:30px;height:18px;border-radius:999px;background:var(--line);position:relative;cursor:pointer;transition:background .15s;margin:0}
      .aide-custom-tab-row input::after{content:"";position:absolute;top:2px;inset-inline-start:2px;width:14px;height:14px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:inset-inline-start .18s}
      .aide-custom-tab-row input:checked{background:var(--accent)}
      .aide-custom-tab-row input:checked::after{inset-inline-start:14px}
      .aide-custom-tab-row input:disabled{opacity:.6;cursor:not-allowed}
      .aide-ct-foot{display:flex;justify-content:flex-end;gap:8px;margin-top:12px}
      .aide-look-grid{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(300px,1fr);gap:16px;align-items:stretch}
      .aide-look-grid > .sn-escena{min-height:0 !important;width:100% !important;margin:0 !important;padding:0 !important}
      .aide-look-grid > .sn-escena{display:block !important}
      .aide-look-grid .sn-ventana{width:100% !important;margin:0 !important;height:580px}
      .aide-look-grid > .aide-custom-tabs-card{margin:0 !important;height:580px;box-sizing:border-box}
      @media(max-width:1100px){.aide-look-grid{grid-template-columns:1fr}.aide-look-grid > .aide-custom-tabs-card{height:auto}}
      @media(max-width:600px){.aide-custom-tabs-list{grid-template-columns:1fr 1fr}}
    `);
    const count = h('span', { class: 'aide-ct-count' });
    const updCount = () => { const all = list.querySelectorAll('input'), on = list.querySelectorAll('input:checked'); count.textContent = on.length + ' / ' + all.length; };
    list.addEventListener('change', () => setTimeout(updCount, 0)); updCount();
    const card = h('section', { class: 'card aide-custom-tabs-card' },
      h('div', { class: 'aide-ct-head' }, h('h3', null, 'تب‌های منو'), count),
      h('p', { class: 'aide-custom-tabs-intro' }, 'روشن یا خاموش کنید تا تب در منو دیده شود. اطلاعات بخش حذف نمی‌شود.'),
      list,
      h('div', { class: 'aide-ct-foot' },
        h('button', { type: 'button', class: 'btn sm', onClick: () => {
          A.settings().hiddenSections = [];
          A.save('settings');
          A.rebuild();
          applyVisibility();
          renderRows(); updCount();
          if (A.toast) A.toast('همه بخش‌های مجاز فعال شدند.');
        } }, 'نمایش همه')));
    root.append(style);
    const scene = root.querySelector(':scope > .sn-escena, :scope > [data-sintonia]');
    if (scene) { const grid = h('div', { class: 'aide-look-grid' }); scene.replaceWith(grid); grid.append(scene, card); }
    else root.append(card);
    setTimeout(applyVisibility, 0);
  };

  if (typeof A.on === 'function') A.on('change', () => setTimeout(applyVisibility, 0));
  window.addEventListener('hashchange', () => setTimeout(applyVisibility, 0));
  const observer = new MutationObserver(() => applyVisibility());
  observer.observe(document.body, { childList: true, subtree: true });
  setTimeout(applyVisibility, 0);
})();