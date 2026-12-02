/* Site-wide fixes (owner 2026-12-02):
   1) Digits are always Latin (0-9) everywhere, whatever the language — Persian, Arabic-Indic or others are rewritten.
   2) Today: the board header (hint + Reset/Saved) sits in the page top bar, in the empty space beside the title. */
(function () {
  'use strict';
  const RX = /[۰-۹٠-٩]/g;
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
  /* Safety + editing for any document (main page and every template iframe):
     - every Reset / بازنشانی / Restablecer button asks first (it can wipe a whole board);
     - right-click on an item opens its editor (double-click, Enter/F2 on the focused item). */
  window.AideDocEnhance = function (doc) {
    if (!doc || doc.__aideEnh) return; doc.__aideEnh = true;
    const win = doc.defaultView || window;
    const RESET = /\b(reset|restablec\w*|reinici\w*|start over)\b|بازنشانی|ریست/i;
    doc.addEventListener('click', e => {
      const b = e.target.closest && e.target.closest('button,[role=button],a');
      if (!b || b.__aideOk) return;
      const txt = [b.textContent, b.getAttribute('aria-label'), b.getAttribute('title')].join(' ');
      const isReset = RESET.test(txt) || b.hasAttribute('data-reinicia') || b.hasAttribute('data-restablecer') || b.hasAttribute('data-restablece') || b.classList.contains('ac-reset');
      if (!isReset) return;
      if (/^#\/timer/.test((window.location.hash || '')) && doc === document) return;   // timer reset only resets a countdown
      if (!win.confirm('بازنشانی همه‌ی تغییرات این بخش را پاک می‌کند و به حالت اول برمی‌گرداند.\nمطمئن هستید؟\n\nReset will erase all changes in this section. Continue?')) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    }, true);
    doc.addEventListener('contextmenu', e => {
      const t = e.target; if (!t || !t.closest) return;
      if (t.closest('input,textarea,select,[contenteditable=true],a[href]')) return;   // keep the normal menu for text and links
      const item = t.closest('[tabindex]:not(main):not(body),[data-id],[data-ev],[data-evento],.ac-card,[class*="-ev"],[class*="evento"],[class*="event"],li,article');
      if (!item) return;
      e.preventDefault();
      try { item.focus({ preventScroll: true }); } catch (_) {}
      const opt = { bubbles: true, cancelable: true, view: win, clientX: e.clientX, clientY: e.clientY };
      const dbl = new win.MouseEvent('dblclick', opt); const handled = !t.dispatchEvent(dbl);
      ['F2', 'Enter'].some(k => { const ev = new win.KeyboardEvent('keydown', { key: k, code: k, bubbles: true, cancelable: true }); item.dispatchEvent(ev); return ev.defaultPrevented; });
      if (!handled && doc === document && !t.closest('button')) t.dispatchEvent(new win.MouseEvent('click', opt));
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
