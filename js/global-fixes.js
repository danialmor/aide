/* Site-wide fixes (owner 2026-12-02):
   1) Digits are always Latin (0-9) everywhere, whatever the language — Persian, Arabic-Indic or others are rewritten.
   2) Today: the board header (hint + Reset/Saved) sits in the page top bar, in the empty space beside the title. */
(function () {
  'use strict';
  const RX = /[\u06F0-\u06F9\u0660-\u0669]/, RXG = /[\u06F0-\u06F9\u0660-\u0669]/g;
  const conv = c => String(c.charCodeAt(0) - (c.charCodeAt(0) >= 0x6F0 ? 0x6F0 : 0x660));
  const fixStr = s => s.replace(RXG, conv);
  function walk(node) {
    if (node.nodeType === 3) { if (RX.test(node.nodeValue)) {  node.nodeValue = fixStr(node.nodeValue); }  return; }
    if (node.nodeType !== 1 || node.tagName === 'SCRIPT' || node.tagName === 'STYLE') return;
    if ((node.tagName === 'INPUT' || node.tagName === 'TEXTAREA') && node.value && RX.test(node.value)) {  node.value = fixStr(node.value); }
    
    ['placeholder', 'title', 'aria-label'].forEach(a => { const v = node.getAttribute && node.getAttribute(a); if (v && RX.test(v)) node.setAttribute(a, fixStr(v));  });
    for (let c = node.firstChild; c; c = c.nextSibling) walk(c);
  }
  window.AideLatinDigits = function (doc) {
    doc = doc || document;
    walk(doc.body || doc.documentElement);
    new MutationObserver(ms => ms.forEach(m => {
      if (m.type === 'characterData') { const v = m.target.nodeValue; if (RX.test(v)) {  m.target.nodeValue = fixStr(v); }  }
      else m.addedNodes.forEach(walk);
    })).observe(doc.documentElement, { childList: true, subtree: true, characterData: true });
    doc.addEventListener('input', e => { const t = e.target; if (t && 'value' in t && RX.test(t.value)) {  const p = t.selectionStart; t.value = fixStr(t.value); try { t.setSelectionRange(p, p); } catch (_) {} }  }, true);
  };
  window.AideLatinDigits(document);
  /* For every document (main page and each template iframe), owner 2026-12-02:
     - Reset buttons are removed everywhere (they wiped whole boards). The timer's countdown reset stays.
     - Explanatory/hint texts are hidden; their text becomes a hover tooltip when the guide (Settings → Language →
       Persian descriptions) is on.
     - Right-click opens a small menu: Edit · Delete · New (where the section supports it). */
  const HINTS = '[class$="-pista"],[class*="-pista "],[class$="-pista-l"],.ac-hint,.topbar .sub,.sett .line .small.muted,.aide-custom-tabs-intro,.ceo-side p.muted';
  const guideOn = () => { try { const S = window.Aide && window.Aide.settings(); return !!(S && (S.faOn || S.guideOn)); } catch (_) { return false; } };
  window.AideDocEnhance = function (doc) {
    if (!doc || doc.__aideEnh) return; doc.__aideEnh = true;
    const win = doc.defaultView || window;
    const RESET = /\b(reset|restablec\w*|reinici\w*|start over)\b|بازنشانی|ریست/i;
    const isReset = b => b.hasAttribute('data-reinicia') || b.hasAttribute('data-restablecer') || b.hasAttribute('data-restablece') || b.classList.contains('ac-reset') ||
      RESET.test([b.textContent, b.getAttribute('aria-label'), b.getAttribute('title')].join(' '));
    const inTimer = () => doc === document && /^#\/timer/.test(location.hash || '');
    function sweep(root) {
      if (!root || !root.querySelectorAll) return;
      if (!inTimer()) root.querySelectorAll('button,[role=button]').forEach(b => { if (!b.__aideRs && isReset(b)) { b.__aideRs = 1; b.style.setProperty('display', 'none', 'important'); b.setAttribute('aria-hidden', 'true'); } });
      root.querySelectorAll(HINTS).forEach(el => {
        if (el.__aideHint) return; el.__aideHint = 1;
        const txt = (el.textContent || '').trim(); el.style.setProperty('display', 'none', 'important');
        const host = el.closest('.topbar,.line,section,header,.card,[class*="-cab"]') || el.parentElement;   // never <main>: it lives across pages
        if (host && txt) host.dataset.aideTip = (host.dataset.aideTip && host.dataset.aideTip.indexOf(txt) < 0 ? host.dataset.aideTip + '\n' + txt : txt).slice(0, 600);
      });
    }
    sweep(doc);
    new win.MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) { sweep(n); if (n.parentElement) sweep(n.parentElement); } }))).observe(doc.documentElement, { childList: true, subtree: true });
    doc.addEventListener('mouseover', e => {
      const host = e.target.closest && e.target.closest('[data-aide-tip]'); if (!host) return;
      if (guideOn()) { if (!host.title) host.title = host.dataset.aideTip; } else if (host.title === host.dataset.aideTip) host.removeAttribute('title');
    }, true);
    /* right-click menu */
    const st = doc.createElement('style');
    st.textContent = '.aide-cm{position:fixed;z-index:2147483000;min-width:170px;padding:6px;border-radius:18px;background:#fff;color:#1d1b20;box-shadow:0 18px 40px -12px rgba(0,0,0,.35),0 0 0 1px rgba(0,0,0,.06);font:600 13px/1 Vazirmatn,system-ui,sans-serif;direction:rtl}' +
      '.aide-cm button{display:flex;width:100%;align-items:center;gap:10px;height:38px;padding:0 14px;border:0;border-radius:12px;background:none;color:inherit;font:inherit;cursor:pointer;text-align:start}' +
      '.aide-cm button:hover{background:rgba(0,0,0,.06)}.aide-cm button.del{color:#c0362c}.aide-cm button[disabled]{opacity:.35;cursor:default}';
    (doc.head || doc.documentElement).append(st);
    let menu = null; const close = () => { if (menu) { menu.remove(); menu = null; } };
    doc.addEventListener('click', close, true); doc.addEventListener('scroll', close, true); win.addEventListener('blur', close);
    doc.addEventListener('keydown', e => { if (e.key === 'Escape') close(); }, true);
    const key = (el, k) => { const ev = new win.KeyboardEvent('keydown', { key: k, code: k, bubbles: true, cancelable: true }); el.dispatchEvent(ev); return ev.defaultPrevented; };
    const findNew = () => doc.querySelector('[data-nuevo],[data-nueva],[data-add],[data-anadir],[data-agrega]') ||
      Array.from(doc.querySelectorAll('button,[role=button]')).find(b => b.offsetParent && /^\s*(\+\s*)?(new|nuevo|nueva|add|añadir|agregar|جدید|افزودن|رویداد جدید)\b/i.test((b.textContent || b.getAttribute('aria-label') || '').trim()));
    doc.addEventListener('contextmenu', e => {
      const t = e.target; if (!t || !t.closest) return;
      if (t.closest('input,textarea,select,[contenteditable=true],a[href]')) return;
      close(); e.preventDefault();
      const item = t.closest('[data-id][tabindex],[data-id][role=button],[tabindex]:not(main):not(body):not(html),[data-ev],[data-evento],.ac-card,li,article');
      const pt = { bubbles: true, cancelable: true, view: win, clientX: e.clientX, clientY: e.clientY };
      const edit = () => { if (!item) return; try { item.focus({ preventScroll: true }); } catch (_) {}
        const handled = !t.dispatchEvent(new win.MouseEvent('dblclick', pt));
        if (!['F2', 'Enter'].some(k => key(item, k)) && !handled && doc === document) t.dispatchEvent(new win.MouseEvent('click', pt)); };
      const del = () => { if (!item) return; try { item.focus({ preventScroll: true }); } catch (_) {}
        if (!win.confirm('این مورد حذف شود؟\nDelete this item?')) return;
        if (!key(item, 'Delete')) { if (!key(item, 'Backspace')) { const b = item.querySelector('[data-borra],[data-borrar],[data-eliminar],[data-delete],[aria-label*="Delete" i],[aria-label*="Eliminar" i],[aria-label*="حذف"]'); if (b) b.click(); } } };
      const nb = findNew();
      const add = () => { if (nb) nb.click(); else if (doc === document && window.Aide && window.Aide.ev && window.Aide.ev.edit) window.Aide.ev.edit(null, {}); else { const n = doc.querySelector('.tb-new'); if (n) n.click(); } };
      menu = doc.createElement('div'); menu.className = 'aide-cm'; menu.setAttribute('role', 'menu');
      const mk = (label, fn, cls, off) => { const b = doc.createElement('button'); b.type = 'button'; b.textContent = label; if (cls) b.className = cls; if (off) b.disabled = true; b.onclick = ev => { ev.stopPropagation(); close(); fn(); }; menu.append(b); };
      mk('✎  ویرایش', edit, '', !item); mk('＋  افزودن مورد جدید', add, '', false); mk('🗑  حذف', del, 'del', !item);
      (doc.body || doc.documentElement).append(menu);
      const r = menu.getBoundingClientRect(), W = win.innerWidth, H = win.innerHeight;
      menu.style.left = Math.min(e.clientX, W - r.width - 8) + 'px'; menu.style.top = Math.min(e.clientY, H - r.height - 8) + 'px';
    }, true);
  };
  window.AideDocEnhance(document);

  try { const A = window.Aide; if (A && A.settings) { const S = A.settings(); if (S && S.digits !== 'latin') { S.digits = 'latin'; } } } catch (_) {}

  /* Today: move the board header into the top bar. */
  function placeBoardHead() {
    if (!/^#\/today/.test(location.hash || '#/today')) return;
    const head = document.querySelector('.main .ac-cab-pagina'), top = document.querySelector('.main .topbar');
    if (!head || !top || top.contains(head)) return;
    const grow = top.querySelector(':scope > .grow');
    head.classList.add('ac-cab-in-top');
    if (grow) grow.replaceWith(head); else top.insertBefore(head, top.lastChild);
    const acts = head.querySelector('.ac-acciones'), firstBtn = top.querySelector(':scope > .btn, :scope > button');
    if (acts && firstBtn) { acts.classList.add('ac-acts-in-top'); firstBtn.before(acts); }
  }
  new MutationObserver(placeBoardHead).observe(document.documentElement, { childList: true, subtree: true });
  const css = document.createElement('style');
  css.textContent = `
  .topbar .ac-cab-in-top{flex:1 1 auto;min-width:0;width:auto !important;align-self:center;align-items:center !important;padding:0 12px !important;margin:0 !important;gap:12px}
  .topbar .ac-cab-in-top .ac-titulo{min-width:0}
  .topbar .ac-cab-in-top .ac-hint{margin:0;font-size:12px;color:var(--soft);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .topbar:has(.ac-cab-in-top){align-items:center !important;gap:8px !important;flex-wrap:nowrap}
  .topbar .ac-acts-in-top{flex:none;display:flex !important;align-items:center;gap:8px;margin:0 !important}
  .topbar .ac-acts-in-top > *{height:var(--ctl-h,38px) !important;min-height:var(--ctl-h,38px) !important;margin:0 !important;display:inline-flex !important;align-items:center}
  @media (max-width:1100px){ .topbar .ac-cab-in-top .ac-titulo{display:none} }
  `;
  document.head.append(css);
})();
