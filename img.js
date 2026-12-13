/* Captures d'écran dans les réponses : glisser-déposer, coller (Cmd/Ctrl+V) ou choisir un fichier. Images réduites puis gardées dans ce navigateur. */
(function(){
"use strict";
const KEY = 'atlas-img-v1';
let ST = {};
try { ST = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch(e) { ST = {}; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(ST)); return true; } catch(e) { return false; } };
const get = k => ST[k] || [];
const has = k => get(k).length > 0;

function shrink(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const MAX = 1400, r = Math.min(1, MAX / Math.max(im.width, im.height));
      const cv = document.createElement('canvas'); cv.width = Math.round(im.width * r); cv.height = Math.round(im.height * r);
      const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(im, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url); res(cv.toDataURL('image/jpeg', 0.8)); };
    im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('image illisible')); };
    im.src = url;
  });
}
async function add(k, files) {
  const imgs = [...files].filter(f => f && f.type && f.type.startsWith('image/')); if (!imgs.length) return;
  const list = ST[k] = get(k).slice();
  for (const f of imgs) { try { list.push(await shrink(f)); } catch(e) {} }
  if (!save()) { list.splice(list.length - imgs.length); save(); msg(k, 'Plus de place dans ce navigateur : supprime d’anciennes captures.'); }
  refresh(k);
}
function remove(k, i) { const list = get(k).slice(); list.splice(i, 1); if (list.length) ST[k] = list; else delete ST[k]; save(); refresh(k); }
function clear(prefix) { Object.keys(ST).forEach(k => { if (k.startsWith(prefix)) delete ST[k]; }); save(); }
function blobs(k) { return get(k).map(d => { const [h, b] = d.split(','); const bin = atob(b), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Blob([u], {type: h.slice(5, h.indexOf(';'))}); }); }

const thumbs = (k, ro) => get(k).map((d, i) => `<span class="im-th"><a href="${d}" target="_blank" rel="noopener"><img src="${d}" alt="Capture ${i + 1}"></a>${ro ? '' : `<button type="button" class="im-x" data-im-del="${k}" data-i="${i}" aria-label="Supprimer la capture">✕</button>`}</span>`).join('');
function zone(k) { return `<div class="im-zone" data-im-key="${k}"><div class="im-list">${thumbs(k)}</div><button type="button" class="im-add" data-im-pick="${k}">📎 Glisse une capture ici, colle-la (⌘V) ou clique pour choisir</button><span class="im-msg" aria-live="polite"></span></div>`; }
function view(k) { return has(k) ? `<div class="im-list im-ro">${thumbs(k, true)}</div>` : ''; }
function refresh(k) { document.querySelectorAll(`.im-zone[data-im-key="${CSS.escape(k)}"] .im-list`).forEach(el => { el.innerHTML = thumbs(k); }); document.dispatchEvent(new CustomEvent('ximg-change', {detail: k})); }
function msg(k, t) { document.querySelectorAll(`.im-zone[data-im-key="${CSS.escape(k)}"] .im-msg`).forEach(el => { el.textContent = t; setTimeout(() => { el.textContent = ''; }, 5000); }); }

/* la zone active d'une carte = la zone dans le même bloc question */
const zoneFrom = el => { const card = el && el.closest && el.closest('article, .x-q'); return card ? card.querySelector('.im-zone') : null; };
document.addEventListener('dragover', e => { const z = zoneFrom(e.target); if (!z || !e.dataTransfer || ![...e.dataTransfer.types].includes('Files')) return; e.preventDefault(); z.classList.add('im-over'); });
document.addEventListener('dragleave', e => { const z = zoneFrom(e.target); if (z && !z.closest('article, .x-q').contains(e.relatedTarget)) z.classList.remove('im-over'); });
document.addEventListener('drop', e => { const z = zoneFrom(e.target); if (!z) return; e.preventDefault(); z.classList.remove('im-over'); add(z.dataset.imKey, e.dataTransfer.files); });
document.addEventListener('paste', e => { const z = zoneFrom(e.target) || zoneFrom(document.activeElement); if (!z) return; const files = [...(e.clipboardData && e.clipboardData.files || [])].filter(f => f.type.startsWith('image/')); if (!files.length) return; e.preventDefault(); add(z.dataset.imKey, files); });
document.addEventListener('click', e => {
  const p = e.target.closest('[data-im-pick]'); if (p) { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = true; inp.onchange = () => add(p.dataset.imPick, inp.files); inp.click(); return; }
  const d = e.target.closest('[data-im-del]'); if (d) { e.preventDefault(); remove(d.dataset.imDel, +d.dataset.i); }
});

const st = document.createElement('style'); st.textContent = `
.im-zone{margin-top:8px;border:1.5px dashed var(--line);border-radius:10px;padding:8px;transition:border-color .15s,background .15s}
.im-zone.im-over{border-color:var(--accent);background:var(--accent-soft)}
.im-list{display:flex;flex-wrap:wrap;gap:8px}
.im-list:empty{display:none}
.im-zone .im-list:not(:empty){margin-bottom:8px}
.im-ro{margin-top:8px}
.im-th{position:relative;display:inline-block}
.im-th img{display:block;max-height:140px;max-width:240px;border-radius:8px;border:1px solid var(--line);background:#fff}
.im-ro .im-th img{max-height:260px;max-width:min(100%,520px)}
.im-x{position:absolute;top:-8px;right:-8px;width:24px;height:24px;border-radius:50%;border:0;background:var(--bad);color:#fff;font-size:12px;cursor:pointer}
.im-add{width:100%;border:0;background:none;color:var(--muted);font:inherit;font-size:14px;padding:6px;cursor:pointer;text-align:left}
.im-add:hover{color:var(--accent)}
.im-msg{font-size:13px;color:var(--bad)}`;
document.head.append(st);

window.XIMG = {get, has, add, remove, clear, blobs, zone, view};
})();
