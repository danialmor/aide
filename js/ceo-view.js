/* AIDE · CEO view tab (secretary side). Creates/revokes the CEO's private read-only link and shows exactly what the CEO sees. */
(function () {
  'use strict';
  const A = window.Aide; if (!A || !A.views) return;
  const h = A.h, KEY = 'aide.ceoLink';
  const base = new URL('./ceo.html', location.href.split('#')[0]).href;
  const linkFor = t => base + '#k=' + t;
  const saved = () => { try { return localStorage.getItem(KEY) || '' } catch (e) { return '' } };
  A.views['ceo-view'] = {
    title: 'CEO view', sub: 'What the CEO sees: meetings, appointments and reminders — on a private link, no password', flush: false,
    render(root) {
      const fa = (A.settings().lang || 'en') === 'fa', t = (f, e) => fa ? f : e;
      const tok = saved(), S = A.settings();
      const KEYS = ['stats', 'brief', 'today', 'next', 'reminders', 'projects', 'insights', 'focus', 'nextmeet', 'load', 'conflicts', 'people', 'away', 'overdue', 'ask'];
      const NAMES = { stats: [t('اعداد', 'Numbers'), t('جلسات امروز، این هفته، یادآورها، جلسه‌ی بعد', 'Meetings today, this week, reminders, next meeting')], brief: [t('خلاصه‌ی هوشمند', 'Smart brief'), t('یک خط خلاصه‌ی روز', 'One-line summary of the day')], today: [t('امروز', 'Today'), t('جلسه‌های امروز', "Today's meetings")], next: [t('روزهای آینده', 'Next days'), t('۱۴ روز آینده', 'The next 14 days')], reminders: [t('یادآورها', 'Reminders'), t('یادآورهای باز', 'Open reminders')], projects: [t('کنترل پروژه', 'Project control'), t('وضعیت هر پروژه', 'Status of every project')],
        insights: ['✦ ' + t('بینش‌های هوشمند', 'Smart insights'), t('تحلیل خودکار هفته: شلوغ‌ترین روز، جلسه‌های پشت‌سرهم، تداخل، زمان آزاد', 'Automatic analysis: busiest day, back-to-back, conflicts, free time')],
        focus: [t('زمان‌های آزاد امروز', 'Free time today'), t('بهترین وقت برای تماس یا تمرکز', 'Best time for a call or focus')],
        nextmeet: [t('جلسه‌ی بعدی', 'Next meeting'), t('شمارش معکوس، مکان و افراد', 'Countdown, place and people')],
        load: [t('بار کاری هفته', 'Week load'), t('ساعت جلسه در هر روز', 'Meeting hours per day')],
        conflicts: [t('تداخل‌ها', 'Conflicts'), t('جلسه‌های هم‌زمان در ۷ روز آینده', 'Overlaps in the next 7 days')],
        people: [t('افراد این هفته', 'People this week'), t('بیشترین جلسه با چه کسی', 'Who the CEO meets most')],
        away: [t('سفر و خارج از دفتر', 'Travel & away'), t('۳۰ روز آینده', 'Next 30 days')],
        overdue: [t('یادآورهای عقب‌افتاده', 'Overdue reminders'), t('مواردی که از موعدشان گذشته', 'Past their due date')],
        ask: ['✦ ' + t('دستیار هوش مصنوعی', 'AI assistant'), t('دستیار محلی VERTEX، روی دستگاه مدیرعامل', 'VERTEX local assistant, on the CEO’s device')] };
      const DEF = { phone: { order: ['brief', 'nextmeet', 'stats', 'insights', 'today', 'focus', 'reminders', 'overdue', 'conflicts', 'load', 'people', 'away', 'next', 'projects', 'ask'], hide: {}, wide: {} }, desktop: { order: KEYS.slice(), hide: {}, wide: { stats: 1, brief: 1, projects: 1, insights: 1 } } };
      if (!S.ceoLayout) S.ceoLayout = JSON.parse(JSON.stringify(DEF));
      const LY = S.ceoLayout; ['phone', 'desktop'].forEach(m => { LY[m] = LY[m] || JSON.parse(JSON.stringify(DEF[m])); LY[m].hide = LY[m].hide || {}; LY[m].wide = LY[m].wide || {}; KEYS.forEach(k => { if (!LY[m].order.includes(k)) LY[m].order.push(k); }); });
      const OP = LY.opts = Object.assign({ theme: 'light', privacy: false, greeting: '', refresh: 2, defaultView: 'all', showFilter: true, density: 'normal' }, LY.opts || {});
      const V = A.views['ceo-view'], mode = V._mode || 'phone', pane = V._pane || 'layout';
      const save = (rerender) => { S.ceoTiles = { brief: !LY.desktop.hide.brief, projects: !LY.desktop.hide.projects }; A.save('settings'); if (rerender !== false) A.route(); else refreshPreview(); };
      const ic = n => A.ico(n);
      /* link bar */
      const url = h('input', { type: 'text', readonly: true, value: tok ? linkFor(tok) : '', placeholder: t('لینک خصوصی اینجا نمایش داده می‌شود…', 'The private link appears here…') });
      const make = h('button', { class: 'btn primary', type: 'button', onClick: async () => { try { const r = await A.api('/api/ceo-link', 'POST', {}); localStorage.setItem(KEY, r.token); A.toast && A.toast(t('لینک جدید ساخته شد؛ لینک قبلی دیگر کار نمی‌کند.', 'New private link created. The old one stops working.')); A.route() } catch (e) { A.toast && A.toast(t('ساخت لینک ممکن نشد: ', 'Could not create the link: ') + (e.message || '')) } } }, ic('plus'), h('span', null, tok ? t('لینک جدید', 'New link') : t('ساخت لینک', 'Create link')));
      const copy = h('button', { class: 'icon-btn', type: 'button', title: t('کپی لینک', 'Copy link'), disabled: !tok, onClick: () => { (navigator.clipboard ? navigator.clipboard.writeText(url.value) : Promise.reject()).then(() => A.toast && A.toast(t('کپی شد.', 'Copied.')), () => { url.select(); document.execCommand('copy') }) } }, ic('copy'));
      const open = h('a', { class: 'icon-btn', title: t('باز کردن', 'Open'), href: tok ? linkFor(tok) : '#', target: '_blank', rel: 'noopener' }, ic('eye'));
      const share = h('button', { class: 'icon-btn', type: 'button', title: t('ارسال', 'Share'), hidden: !navigator.share, disabled: !tok || !navigator.share, onClick: () => navigator.share({ title: 'CEO', url: url.value }).catch(() => { }) }, ic('copy'));
      const revoke = h('button', { class: 'icon-btn danger', type: 'button', title: t('غیرفعال کردن لینک', 'Turn off link'), disabled: !tok, onClick: async () => { if (A.confirm && !await A.confirm(t('غیرفعال کردن لینک', 'Turn off link'), t('مدیرعامل دیگر نمی‌تواند لینک فعلی را باز کند.', 'The CEO will no longer be able to open the current link.'))) return; try { await A.api('/api/ceo-link', 'DELETE'); localStorage.removeItem(KEY); A.route() } catch (e) { A.toast && A.toast(t('ممکن نشد.', 'Could not turn off the link.')) } } }, ic('trash'));
      const linkCard = h('section', { class: 'cv-card cv-link' },
        h('div', { class: 'cv-head' }, h('b', null, t('لینک خصوصی مدیرعامل', 'Private link for the CEO')), h('span', { class: 'cv-dot ' + (tok ? 'on' : '') }, tok ? t('فعال', 'Active') : t('بدون لینک', 'No link'))),
        h('div', { class: 'cv-row' }, url, copy, open, share, revoke, make));
      /* tabs: layout | display */
      const tabs = h('div', { class: 'seg cv-tabs', role: 'tablist' }, [['layout', t('چیدمان کارت‌ها', 'Card layout')], ['display', t('تنظیمات نمایش', 'Display settings')]].map(([k, n]) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(pane === k), onClick: () => { V._pane = k; A.route(); } }, n)));
      let body;
      if (pane === 'layout') {
        const L = LY[mode];
        const seg = h('div', { class: 'seg' }, [['phone', t('گوشی', 'Phone')], ['desktop', t('رومیزی', 'Desktop')]].map(([v, n]) => h('button', { type: 'button', 'aria-selected': String(mode === v), onClick: () => { V._mode = v; A.route(); } }, n)));
        const list = h('div', { class: 'cv-list' }, L.order.map((k, i) => h('div', { class: 'cv-item' + (L.hide[k] ? ' off' : '') },
          h('label', { class: 'cv-sw' }, h('input', { type: 'checkbox', checked: !L.hide[k], onChange: e => { if (e.target.checked) delete L.hide[k]; else L.hide[k] = 1; save(); } }), h('i')),
          h('span', { class: 'cv-name' }, h('b', null, NAMES[k][0]), h('small', null, NAMES[k][1])),
          mode === 'desktop' ? h('button', { class: 'cv-chip', type: 'button', onClick: () => { if (L.wide[k]) delete L.wide[k]; else L.wide[k] = 1; save(); } }, L.wide[k] ? t('تمام عرض', 'Full width') : t('یک ستون', '1 column')) : null,
          h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Up', disabled: i === 0, onClick: () => { L.order.splice(i - 1, 0, L.order.splice(i, 1)[0]); save(); } }, '↑'),
          h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Down', disabled: i === L.order.length - 1, onClick: () => { L.order.splice(i + 1, 0, L.order.splice(i, 1)[0]); save(); } }, '↓'))));
        const reset = h('button', { class: 'cv-chip', type: 'button', onClick: () => { if (!confirm(t('چیدمان این حالت به پیش‌فرض برگردد؟', 'Restore the default layout for this mode?'))) return; LY[mode] = JSON.parse(JSON.stringify(DEF[mode])); save(); } }, t('چیدمان پیش‌فرض', 'Default layout'));
        body = h('div', { class: 'cv-pane' }, h('div', { class: 'cv-head' }, seg, h('span', { class: 'grow' }), reset), list);
      } else {
        const opt = (label, ctrl) => h('div', { class: 'cv-opt' }, h('b', null, label), ctrl);
        const pick = (k, opts) => h('div', { class: 'seg' }, opts.map(([v, n]) => h('button', { type: 'button', 'aria-selected': String(OP[k] === v), onClick: () => { OP[k] = v; save(); } }, n)));
        const sw = k => h('label', { class: 'cv-sw' }, h('input', { type: 'checkbox', checked: !!OP[k], onChange: e => { OP[k] = e.target.checked; save(); } }), h('i'));
        const greet = h('input', { type: 'text', dir: 'auto', value: OP.greeting, placeholder: t('خوش‌آمد خودکار (صبح بخیر، …)', 'Automatic (Good morning, …)'), onChange: e => { OP.greeting = e.target.value.trim(); save(); } });
        body = h('div', { class: 'cv-pane cv-opts' },
          opt(t('ظاهر صفحه', 'Page look'), pick('theme', [['light', t('روشن', 'Light')], ['dark', t('تیره', 'Dark')], ['auto', t('خودکار', 'Auto')]])),
          opt(t('حریم خصوصی: عنوان جلسه‌ها به «مشغول» تبدیل شود', 'Privacy: show meetings as “Busy”'), sw('privacy')),
          opt(t('نمایش پیش‌فرض', 'Default filter'), pick('defaultView', [['all', t('همه', 'All')], ['work', t('کاری', 'Work')], ['personal', t('شخصی', 'Personal')]])),
          opt(t('دکمه‌های فیلتر برای مدیرعامل', 'Filter buttons for the CEO'), sw('showFilter')),
          opt(t('تراکم', 'Density'), pick('density', [['normal', t('معمولی', 'Normal')], ['compact', t('فشرده', 'Compact')]])),
          opt(t('به‌روزرسانی خودکار', 'Auto refresh'), pick('refresh', [[1, '1m'], [2, '2m'], [5, '5m'], [15, '15m']])),
          opt(t('متن خوش‌آمد', 'Greeting'), greet));
      }
      const side = h('div', { class: 'cv-side' }, linkCard, h('section', { class: 'cv-card cv-main' }, tabs, body));
      const prev = h('div', { class: 'cv-prev' });
      function refreshPreview() { prev.replaceChildren(tok ? h('iframe', { src: linkFor(tok) + '&pv=' + encodeURIComponent(JSON.stringify(LY)), title: 'CEO preview' }) : h('div', { class: 'cv-empty' }, t('برای دیدن نمای گوشی مدیرعامل، اول لینک خصوصی را بسازید.', 'Create the private link to see the CEO’s phone view here.'))); }
      refreshPreview();
      root.append(h('div', { class: 'cv' }, side, prev));
      if (!document.getElementById('cv-css')) { const st = document.createElement('style'); st.id = 'cv-css'; st.textContent = `
        .cv{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:18px;align-items:start}
        .cv-side{display:grid;gap:14px;min-width:0}
        .cv-card{background:var(--paper);border-radius:26px;padding:16px 18px;box-shadow:0 1px 0 var(--rim) inset,0 10px 26px -18px var(--shadow-soft);display:grid;gap:12px}
        .cv-head{display:flex;align-items:center;gap:10px}.cv-head b{font-size:15px}.cv-head .grow{flex:1}
        .cv-dot{font-size:12px;font-weight:700;padding:3px 10px;border-radius:999px;background:var(--line-fine);color:var(--soft)}.cv-dot.on{background:color-mix(in srgb,#2f9e6e 16%,transparent);color:#2f9e6e}
        .cv-row{display:flex;gap:8px;align-items:center}.cv-row input{flex:1;min-width:0;height:38px;border-radius:999px;padding:0 14px;font-size:13px}
        .cv .icon-btn{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;flex:none}.cv .icon-btn.danger{color:var(--danger,#c0362c)}
        .cv .btn{min-height:38px!important;font-size:13px!important}
        .cv-tabs{align-self:start;justify-self:start}
        .cv-pane{display:grid;gap:10px}
        .cv-list{display:grid;gap:6px;grid-template-columns:repeat(auto-fill,minmax(330px,1fr))}
        .cv-item{display:flex;align-items:center;gap:10px;min-height:44px;padding:0 10px;border-radius:999px;background:var(--canvas)}
        .cv-item.off{opacity:.5}.cv-item .icon-btn{width:30px;height:30px}
        .cv-name{flex:1;min-width:0;display:flex;gap:8px;align-items:baseline;overflow:hidden;white-space:nowrap}.cv-name b{font-size:13px}.cv-name small{font-size:11.5px;color:var(--soft);overflow:hidden;text-overflow:ellipsis}
        .cv-chip{height:30px;padding:0 12px;border-radius:999px;border:0;background:var(--paper);box-shadow:0 1px 0 var(--rim) inset,0 4px 10px -8px var(--shadow-soft);font:inherit;font-size:12px;font-weight:600;cursor:pointer;color:inherit}
        .cv-sw{position:relative;display:inline-flex;flex:none;cursor:pointer}.cv-sw input{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer}
        .cv-sw i{width:34px;height:20px;border-radius:999px;background:var(--line);position:relative;transition:background .15s}.cv-sw i::after{content:"";position:absolute;top:2px;inset-inline-start:2px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:inset-inline-start .18s}
        .cv-sw input:checked + i{background:var(--accent)}.cv-sw input:checked + i::after{inset-inline-start:16px}
        .cv-opts{grid-template-columns:repeat(auto-fit,minmax(300px,1fr));column-gap:24px}
        .cv-opt{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:46px;padding:4px 0;border-bottom:1px solid var(--line-fine)}.cv-opt b{font-size:13px}
        .cv-opt input[type=text]{height:36px;border-radius:999px;padding:0 14px;font-size:13px;width:200px}
        .cv .seg button{min-height:32px!important;font-size:12.5px!important}
        .cv-prev{display:flex;justify-content:center}
        .cv-prev iframe,.cv-empty{display:block;height:calc(100dvh - 240px);min-height:480px;max-height:760px;aspect-ratio:9/19.5;width:auto;border:10px solid #111;border-radius:44px;background:#fff;box-sizing:border-box}
        .cv-empty{display:grid;place-items:center;text-align:center;padding:24px;color:var(--soft);font-size:13px}
        @media(max-width:900px){.cv{grid-template-columns:1fr}}
        @media(min-width:901px) and (min-height:700px){html:has(.cv) .page{overflow:hidden!important}}
      `; document.head.append(st); }
    }
  };
})();
