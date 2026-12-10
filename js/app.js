/* E-Check & Test App  -  plain JS, no build step. Data lives in the browser (localStorage). */
(function () {
'use strict';
const KEY = 'echeck.app.v1';
const SECTIONS = window.ECHECK_SECTIONS, STEPS = window.ECHECK_STEPS;
const FUEL1 = window.FUEL1, FUEL2 = window.FUEL2, GUIDES = window.TROUBLE, GD = window.GUIDED;
const $ = (s, r) => (r || document).querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

/* ---------- state ---------- */
let S;
try { S = JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { S = null; }
if (!S) S = { cur: null, initials: '', boats: {} };
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Could not save (storage full or blocked)'); } }
function newBoatObj(prod) {
  return { header: { date: today(), prod: prod, boatModel: '', hin: '', engineModel: '', engineSerial: '', riggedBy: '', inspectedBy: '', options: '', notes: '' },
    steps: {}, ec: {}, defects: [], f1: { items: {}, insp: ['', '', ''], labelPsi: '', ohms: '', corr: [], sigName: '', sigDate: '' },
    f2: { items: {}, insp: ['', '', ''], gal: '', relief: '', tester: '', maxDrop: '', pt: {}, ff: {}, leaks: [], comments: '', complete: false, sigName: '', sigDate: '' } };
}
const B = () => S.boats[S.cur];
let tab = 'guide', ecFilter = 'all', ts = { guide: null, node: null, path: [], ctx: null, q: '' };
const TABS = [['guide', 'Guided E-Check'], ['boat', 'Boat'], ['def', 'Defects'], ['ts', 'Troubleshoot'], ['f1', 'Fuel Part 1'], ['f2', 'Fuel Part 2'], ['ec', 'Sheet'], ['walk', 'Steps'], ['rep', 'Report']];

/* ---------- helpers ---------- */
let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2200); }
function getp(o, p) { return p.split('.').reduce((a, k) => (a == null ? a : a[k]), o); }
function setp(o, p, v) { const k = p.split('.'); let a = o; for (let i = 0; i < k.length - 1; i++) { if (a[k[i]] == null) a[k[i]] = {}; a = a[k[i]]; } a[k[k.length - 1]] = v; }
const guideFor = name => GUIDES.find(g => g.sections.indexOf(name) > -1);
const allItems = () => { const out = []; SECTIONS.forEach(s => s.items.forEach(i => out.push({ s: s.name, id: i.id, q: i.q }))); return out; };
const ecStats = b => { let y = 0, n = 0, na = 0; allItems().forEach(i => { const r = (b.ec[i.id] || {}).r; if (r === 'Y') y++; else if (r === 'N') n++; else if (r === 'NA') na++; }); const tot = allItems().length; return { y, n, na, tot, done: y + n + na }; };
const openDefects = b => b.defects.filter(d => d.status === 'open');
function f1Done(b) { let t = 0, d = 0; FUEL1.forEach(g => g.items.forEach(i => { t++; const it = b.f1.items[i.n] || {}; if (it.na || (it.c || []).some(Boolean)) d++; })); return { t, d }; }
function f2Done(b) { let d = 0; FUEL2.forEach(i => { const it = b.f2.items[i.n] || {}; if (it.na || (it.c || []).some(Boolean)) d++; }); return { t: FUEL2.length, d }; }
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const prog = p => '<div class="prog"><i style="width:' + p + '%"></i></div>';
function addDefect(b, text, src, itemId) { const d = { id: 'd' + Date.now() + Math.random().toString(36).slice(2, 5), text: text, src: src || 'manual', itemId: itemId || null, status: 'open', note: '', ts: new Date().toISOString() }; b.defects.push(d); return d; }
function holdMin(gal) { gal = parseFloat(gal); if (!(gal > 0)) return null; return gal <= 50 ? 5 : 5 + Math.ceil((gal - 50) / 10); }
function minsBetween(a, c) { if (!a || !c) return null; const [h1, m1] = a.split(':').map(Number), [h2, m2] = c.split(':').map(Number); let d = (h2 * 60 + m2) - (h1 * 60 + m1); if (d < 0) d += 1440; return d; }

/* ---------- top bar ---------- */
function renderTop() {
  const sel = $('#boatSelect'), ids = Object.keys(S.boats);
  sel.innerHTML = ids.length ? ids.map(id => '<option value="' + esc(id) + '"' + (id === S.cur ? ' selected' : '') + '>Boat #' + esc(id) + '</option>').join('') : '<option>No boats yet</option>';
  const od = S.cur ? openDefects(B()).length : 0;
  $('#tabs').innerHTML = TABS.map(t => '<button data-tab="' + t[0] + '" class="' + (tab === t[0] ? 'on' : '') + '" role="tab">' + t[1] + (t[0] === 'def' && od ? '<span class="badge">' + od + '</span>' : '') + '</button>').join('');
}

/* ---------- views ---------- */
function viewBoat() {
  const b = B(), h = b.header;
  const f = (k, label, type) => '<label class="f">' + label + '<input type="' + (type || 'text') + '" data-b="header.' + k + '" value="' + esc(h[k]) + '"></label>';
  const st = ecStats(b), a = f1Done(b), c = f2Done(b);
  return '<div class="card"><h2>Boat #' + esc(b.header.prod) + '</h2><div class="grid">' +
    f('date', 'Date', 'date') + f('prod', 'Production #') + f('boatModel', 'Boat model') + f('hin', 'HIN') + f('engineModel', 'Engine model') + f('engineSerial', 'Engine serial') + f('riggedBy', 'Rigged by') + f('inspectedBy', 'Inspected by') + '</div>' +
    '<label class="f" style="margin-top:10px">Electrical options on this order (process step 1)<textarea data-b="header.options" placeholder="List every electrical option from the production order">' + esc(h.options) + '</textarea></label>' +
    '<label class="f" style="margin-top:10px">Notes<textarea data-b="header.notes">' + esc(h.notes) + '</textarea></label>' +
    '<label class="f" style="margin-top:10px;max-width:200px">My initials (auto-fills the sheets)<input type="text" class="ini" maxlength="4" data-g="initials" value="' + esc(S.initials) + '"></label></div>' +
    '<div class="card"><h2>Status</h2><div class="grid">' +
    stat('E-Check Sheet', st.done + ' / ' + st.tot, pct(st.done, st.tot)) + stat('Fuel Part 1', a.d + ' / ' + a.t, pct(a.d, a.t)) + stat('Fuel Part 2', c.d + ' / ' + c.t, pct(c.d, c.t)) +
    '<div><div class="muted">Open defects</div><div class="big" style="color:' + (openDefects(b).length ? 'var(--bad)' : 'var(--ok)') + '">' + openDefects(b).length + '</div></div></div></div>' +
    '<div class="card noprint"><h2>Data</h2><p class="muted">Everything is saved in this browser only. Export a backup file to move a boat to another device or keep a record.</p><div class="row">' +
    '<button class="btn" data-a="exportBoat">Export this boat (JSON)</button><button class="btn" data-a="exportAll">Export all boats</button><button class="btn" data-a="importData">Import file</button>' +
    '<button class="btn" data-a="csv">E-Check CSV</button><button class="btn bad" data-a="delBoat">Delete this boat</button></div></div>';
}
function stat(l, v, p) { return '<div><div class="muted">' + l + '</div><div class="big">' + v + '</div>' + prog(p) + '</div>'; }

function viewWalk() {
  const b = B(), done = STEPS.filter(s => (b.steps[s.n] || {}).done).length;
  return '<div class="card"><h2>End-of-Line E-Check: Work Instruction</h2><div class="muted">' + done + ' of ' + STEPS.length + ' steps done</div>' + prog(pct(done, STEPS.length)) +
    STEPS.map(s => { const st = b.steps[s.n] || {}; return '<div class="step ' + (st.done ? 'done' : '') + '"><input type="checkbox" data-a="step" data-n="' + s.n + '" ' + (st.done ? 'checked' : '') + ' aria-label="Step ' + s.n + '"><div class="n">' + s.n + '</div><div class="t">' + esc(s.t) + (s.media ? '<span class="media">photo / video</span>' : '') +
      (st.note ? '<div class="muted">Note: ' + esc(st.note) + '</div>' : '') + '</div><button class="btn sm" data-a="stepDefect" data-n="' + s.n + '" title="Log a problem found at this step">Problem</button></div>'; }).join('') + '</div>';
}

function viewEC() {
  const b = B(), st = ecStats(b);
  let h = '<div class="card"><h2>E-Check Inspection Sheet</h2><div class="muted">' + st.done + ' of ' + st.tot + ' answered &middot; ' + st.n + ' fail &middot; ' + st.na + ' N/A</div>' + prog(pct(st.done, st.tot)) +
    '<div class="row noprint">' + [['all', 'All'], ['todo', 'Unanswered'], ['fail', 'Fails']].map(f => '<button class="btn sm ' + (ecFilter === f[0] ? 'pri' : '') + '" data-a="ecf" data-v="' + f[0] + '">' + f[1] + '</button>').join('') + '</div></div><div class="card">';
  let shown = 0;
  SECTIONS.forEach(sec => {
    const items = sec.items.filter(i => { const r = (b.ec[i.id] || {}).r; return ecFilter === 'all' || (ecFilter === 'todo' && !r) || (ecFilter === 'fail' && r === 'N'); });
    if (!items.length) return;
    h += '<div class="sec">' + esc(sec.name) + '</div>';
    items.forEach(i => {
      shown++;
      const e = b.ec[i.id] || {}, d = b.defects.find(x => x.itemId == i.id);
      h += '<div class="item"><div class="q"><span class="num">' + i.id + '.</span>' + esc(i.q) + '</div><div class="row"><div class="seg">' +
        ['Y', 'N', 'NA'].map(v => '<button class="' + v.toLowerCase() + ' ' + (e.r === v ? 'on' : '') + '" data-a="ec" data-id="' + i.id + '" data-v="' + v + '">' + (v === 'Y' ? 'YES' : v === 'N' ? 'NO' : 'N/A') + '</button>').join('') +
        '</div><input type="text" class="ini" maxlength="4" placeholder="Init." data-b="ec.' + i.id + '.i" value="' + esc(e.i || '') + '" aria-label="Initials"></div>';
      if (e.r === 'N' && d) h += '<div class="defect"><b>Defect logged.</b> <span class="pill ' + (d.status === 'open' ? 'bad' : 'ok') + '">' + d.status + '</span><label class="f" style="margin-top:6px">Describe the defect<input type="text" data-b="defects.' + b.defects.indexOf(d) + '.note" value="' + esc(d.note) + '" placeholder="What exactly is wrong?"></label>' +
        '<div class="row noprint" style="margin-top:6px"><button class="btn sm pri" data-a="troubleFor" data-id="' + i.id + '" data-s="' + esc(sec.name) + '">Troubleshoot this</button></div></div>';
      h += '</div>';
    });
  });
  if (!shown) h += '<div class="empty">Nothing to show for this filter.</div>';
  return h + '</div>';
}

function chk(attrs, on, label, cls) { return '<span class="cb ' + (cls || '') + (on ? ' on' : '') + '" role="checkbox" aria-checked="' + !!on + '" tabindex="0" ' + attrs + '>' + label + '</span>'; }
function inspHeader(path, arr) { return '<div class="grid">' + [0, 1, 2].map(i => '<label class="f">Badge ' + (i + 1) + ' inspector<input type="text" data-b="' + path + '.' + i + '" value="' + esc(arr[i] || '') + '"></label>').join('') + '</div>'; }
function sharedHdr(b) { const h = b.header; return '<div class="muted" style="margin-bottom:8px"><b>Date</b> ' + esc(h.date) + ' &nbsp; <b>Boat</b> ' + esc(h.boatModel || '-') + ' &nbsp; <b>Prod #</b> ' + esc(h.prod) + ' &nbsp; <b>HIN</b> ' + esc(h.hin || '-') + ' &nbsp;<span class="noprint">(edit on the Boat tab)</span></div>'; }
function checkRow(path, n, it, noNA) {
  const c = it.c || [];
  return '<div class="checks noprint">' + [0, 1, 2].map(k => chk('data-a="fchk" data-p="' + path + '" data-n="' + n + '" data-k="' + k + '"', c[k], '<span>' + (k + 1) + '</span>')).join('') +
    (noNA ? '' : chk('data-a="fna" data-p="' + path + '" data-n="' + n + '"', it.na, 'N/A', 'na')) + '<span class="muted">badge column</span></div>';
}

function viewF1() {
  const b = B(), f = b.f1, d = f1Done(b), ready = d.d === d.t && !b.f1.corr.some(c => !c.ok);
  let h = '<div class="card"><h2>Fuel System Pre-Inspection <span class="muted">Part 1 of 2 &middot; SOP-OPS-361 &middot; Outboard Pontoon</span></h2>' + sharedHdr(b) +
    '<div class="muted">Complete BEFORE the pressure test. Check only your own badge column after personally verifying the item. Mark N/A only where the item does not apply.</div>' + inspHeader('f1.insp', f.insp) + '<div class="muted" style="margin-top:8px">' + d.d + ' of ' + d.t + ' items done</div>' + prog(pct(d.d, d.t)) + '</div>';
  FUEL1.forEach(g => {
    h += '<div class="card"><h3>' + g.group + '</h3>';
    g.items.forEach(i => {
      const it = f.items[i.n] || {};
      h += '<div class="f1item"><div><span class="num">' + i.n + '.</span> ' + esc(i.t) + '</div><div class="ref">' + esc(i.ref) + '</div>';
      if (i.field === 'labelPsi') h += '<label class="f" style="max-width:220px;margin-top:6px">Label pressure (PSI)<input type="number" step="0.1" data-b="f1.labelPsi" data-calc="1" value="' + esc(f.labelPsi) + '"></label>';
      if (i.field === 'ohms') h += '<label class="f" style="max-width:220px;margin-top:6px">Measured resistance (&Omega;)<input type="number" step="0.01" data-b="f1.ohms" data-calc="1" value="' + esc(f.ohms) + '"></label><div id="ohmMsg"></div>';
      h += checkRow('f1', i.n, it, i.noNA) + '</div>';
    });
    h += '</div>';
  });
  h += '<div class="card"><h3>Corrections Log</h3><div class="muted">Record every failed item, the fix, and the reinspection.</div>';
  f.corr.forEach((c, k) => { h += '<div class="item"><div class="grid"><label class="f">Item #<input type="text" data-b="f1.corr.' + k + '.item" value="' + esc(c.item) + '"></label><label class="f">Issue found<input type="text" data-b="f1.corr.' + k + '.issue" value="' + esc(c.issue) + '"></label><label class="f">Correction made<input type="text" data-b="f1.corr.' + k + '.fix" value="' + esc(c.fix) + '"></label><label class="f">Fixed by<input type="text" data-b="f1.corr.' + k + '.by" value="' + esc(c.by) + '"></label></div><div class="row" style="margin-top:6px">' + chk('data-a="corrOk" data-k="' + k + '"', c.ok, 'OK', '') + '<span class="muted">Reinspect OK</span><button class="btn sm noprint" data-a="corrDel" data-k="' + k + '">Remove</button></div></div>'; });
  h += '<button class="btn noprint" data-a="corrAdd">+ Add correction</button></div>';
  h += '<div class="card"><div class="result ' + (ready ? 'ok' : 'warn') + '">' + (ready ? 'All items pass: READY for the Pressure Test (Part 2)' : 'Not ready: finish every item and reinspect any corrections before signing.') + '</div><div class="grid" style="margin-top:10px"><label class="f">Inspector signature (type name)<input type="text" data-b="f1.sigName" value="' + esc(f.sigName) + '"></label><label class="f">Date<input type="date" data-b="f1.sigDate" value="' + esc(f.sigDate) + '"></label></div></div>';
  return h;
}

function f2calc(b) {
  const f = b.f2, need = holdMin(f.gal), lab = parseFloat(b.f1.labelPsi), out = [];
  const lo = 3, hi = isFinite(lab) && lab > 0 && lab < 5 ? lab : 5;
  ['pt', 'ff'].forEach(k => {
    const r = f[k] || {}, sp = parseFloat(r.sp), ep = parseFloat(r.ep), md = parseFloat(f.maxDrop), el = minsBetween(r.st, r.et), msgs = [];
    let status = 'none';
    if (isFinite(sp)) { if (sp < lo || sp > hi) msgs.push('Start pressure ' + sp + ' PSI is outside ' + lo + '-' + hi + ' PSI.'); }
    if (isFinite(sp) && isFinite(ep)) {
      const drop = Math.round((sp - ep) * 100) / 100; msgs.unshift('Pressure drop: ' + drop + ' PSI');
      if (isFinite(md)) { status = drop <= md ? 'ok' : 'bad'; msgs.push(drop <= md ? 'Within the ' + md + ' PSI limit.' : 'EXCEEDS the ' + md + ' PSI limit: leak-check and retest.'); } else { status = drop > 0 ? 'warn' : 'ok'; msgs.push(drop > 0 ? 'Pressure dropped: enter the max allowed drop (Part 2 item 5) to judge. Soapy-water every fitting.' : 'No pressure loss.'); }
    }
    if (el != null && need != null) { msgs.push('Hold time: ' + el + ' min of ' + need + ' min required.'); if (el < need) { status = 'bad'; msgs.push('HOLD TIME TOO SHORT.'); } }
    out.push({ k: k, msgs: msgs, status: status });
  });
  return { need: need, out: out, lo: lo, hi: hi };
}
function f2calcHtml(b) {
  const c = f2calc(b), f = b.f2;
  let h = '<div class="muted">Required hold: <b>' + (c.need == null ? 'enter tank capacity' : c.need + ' min') + '</b> &middot; Test pressure: <b>' + c.lo + '-' + c.hi + ' PSI</b>' + (b.f1.labelPsi ? ' (tank label ' + esc(b.f1.labelPsi) + ' PSI)' : '') + '</div>';
  c.out.forEach(o => { if (o.msgs.length) h += '<div class="result ' + (o.status === 'bad' ? 'bad' : o.status === 'ok' ? 'ok' : 'warn') + '"><b>' + (o.k === 'pt' ? 'Pressure Test' : 'Final Finish') + ':</b> ' + o.msgs.map(esc).join(' ') + '</div>'; });
  return h;
}

function viewF2() {
  const b = B(), f = b.f2, d = f2Done(b), p1 = f1Done(b).d === f1Done(b).t && !!b.f1.sigName;
  let h = '<div class="card"><h2>Fuel System Pressure Test <span class="muted">Part 2 of 2 &middot; SOP-OPS-361</span></h2>' + sharedHdr(b) +
    '<div class="result ' + (p1 ? 'ok' : 'warn') + '">' + (p1 ? 'Part 1 Pre-Inspection is complete and signed.' : 'Part 1 is not complete and signed yet. Do not begin the pressure test until it is.') + '</div>' +
    '<h3>Test setup: air or inert gas only</h3><div class="muted">Test pressure at least 3 PSI, NOT over 5 PSI &middot; Hold time 5 min (50 gal or less) + 1 min per extra 10 gal &middot; Fill hose: 2 clamps each end, band 1/2" min. Direct fill: test plug on the side.</div>' +
    inspHeader('f2.insp', f.insp) + '<div class="grid" style="margin-top:10px"><label class="f">Tank capacity (gal)<input type="number" data-b="f2.gal" data-calc="2" value="' + esc(f.gal) + '"></label><label class="f">Tank label pressure (PSI)<input type="number" data-b="f1.labelPsi" data-calc="2" value="' + esc(b.f1.labelPsi) + '"></label>' +
    '<label class="f">Relief valve set (PSI)<input type="number" data-b="f2.relief" value="' + esc(f.relief) + '"></label><label class="f">Max allowed pressure drop (PSI)<input type="number" step="0.1" data-b="f2.maxDrop" data-calc="2" value="' + esc(f.maxDrop) + '"></label><label class="f">Tester<input type="text" data-b="f2.tester" value="' + esc(f.tester) + '"></label></div><div id="f2calc" style="margin-top:8px">' + f2calcHtml(b) + '</div><div class="muted" style="margin-top:8px">' + d.d + ' of ' + d.t + ' checklist items done</div>' + prog(pct(d.d, d.t)) + '</div>';
  h += '<div class="card"><h3>Pressure Test Checklist</h3>';
  FUEL2.forEach(i => { const it = f.items[i.n] || {}; h += '<div class="f1item"><div><span class="num">' + i.n + '.</span> ' + esc(i.t) + '</div><div class="ref">' + esc(i.ref) + '</div>' + checkRow('f2', i.n, it) + '</div>'; });
  h += '</div><div class="card"><h3>Test Record</h3><table><tr><th></th><th>Pressure test</th><th>Final finish</th></tr>';
  const cell = (k, fld, type, ph) => '<td><input type="' + type + '" step="0.1" placeholder="' + (ph || '') + '" data-b="f2.' + k + '.' + fld + '" data-calc="2" value="' + esc((f[k] || {})[fld] || '') + '"></td>';
  h += '<tr><td>Date</td>' + cell('pt', 'date', 'date') + cell('ff', 'date', 'date') + '</tr><tr><td>Start PSI</td>' + cell('pt', 'sp', 'number') + cell('ff', 'sp', 'number') + '</tr><tr><td>Start time</td>' + cell('pt', 'st', 'time') + cell('ff', 'st', 'time') + '</tr><tr><td>End PSI</td>' + cell('pt', 'ep', 'number') + cell('ff', 'ep', 'number') + '</tr><tr><td>End time</td>' + cell('pt', 'et', 'time') + cell('ff', 'et', 'time') + '</tr>';
  h += '<tr><td>Result</td>' + ['pt', 'ff'].map(k => '<td><div class="seg">' + ['PASS', 'FAIL'].map(v => '<button class="' + (v === 'PASS' ? 'y' : 'n') + ' ' + ((f[k] || {}).res === v ? 'on' : '') + '" data-a="res" data-t="' + k + '" data-v="' + v + '">' + v + '</button>').join('') + '</div></td>').join('') + '</tr>';
  h += '<tr><td>Retest required?</td>' + ['pt', 'ff'].map(k => '<td><div class="seg">' + ['YES', 'NO'].map(v => '<button class="' + (v === 'YES' ? 'n' : 'y') + ' ' + ((f[k] || {}).retest === v ? 'on' : '') + '" data-a="retest" data-t="' + k + '" data-v="' + v + '">' + v + '</button>').join('') + '</div></td>').join('') + '</tr></table></div>';
  h += '<div class="card"><h3>Leak Log</h3><div class="muted">PT = Pressure Test &middot; FF = Final Finish. Log any leak and retest after repair.</div>';
  f.leaks.forEach((l, k) => { h += '<div class="item"><div class="grid"><label class="f">Test<select data-b="f2.leaks.' + k + '.test"><option></option>' + ['PT', 'FF'].map(v => '<option ' + (l.test === v ? 'selected' : '') + '>' + v + '</option>').join('') + '</select></label><label class="f">Leak location / fitting<input type="text" data-b="f2.leaks.' + k + '.loc" value="' + esc(l.loc) + '"></label><label class="f">Action taken<input type="text" data-b="f2.leaks.' + k + '.act" value="' + esc(l.act) + '"></label><label class="f">Retest<select data-b="f2.leaks.' + k + '.retest"><option></option>' + ['PASS', 'FAIL'].map(v => '<option ' + (l.retest === v ? 'selected' : '') + '>' + v + '</option>').join('') + '</select></label></div><button class="btn sm noprint" style="margin-top:6px" data-a="leakDel" data-k="' + k + '">Remove</button></div>'; });
  h += '<div class="row noprint"><button class="btn" data-a="leakAdd">+ Add leak</button><button class="btn pri" data-a="troubleFuel">Troubleshoot: tank will not hold pressure</button></div></div>';
  h += '<div class="card"><label class="f">Comments<textarea data-b="f2.comments">' + esc(f.comments) + '</textarea></label><div class="row" style="margin:10px 0">' + chk('data-a="f2complete"', f.complete, '&#10003;', '') + '<span>Test complete: system depressurized to 0 PSI, equipment removed, caps/plugs/vent restored</span></div><div class="grid"><label class="f">Inspector signature (type name)<input type="text" data-b="f2.sigName" value="' + esc(f.sigName) + '"></label><label class="f">Date<input type="date" data-b="f2.sigDate" value="' + esc(f.sigDate) + '"></label></div></div>';
  return h;
}

function viewDef() {
  const b = B();
  let h = '<div class="card"><h2>Defects</h2><div class="row noprint"><button class="btn pri" data-a="defAdd">+ Add defect</button><button class="btn" data-a="copyMsg">Copy text message for the B1 Electric chat</button></div></div>';
  if (!b.defects.length) return h + '<div class="card empty">No defects logged. Failed (NO) checklist items appear here automatically.</div>';
  h += '<div class="card">';
  b.defects.forEach((d, k) => {
    h += '<div class="item"><div class="row"><span class="pill ' + (d.status === 'open' ? 'bad' : 'ok') + '">' + d.status + '</span><b>' + esc(d.text) + '</b></div>' +
      '<label class="f" style="margin-top:6px">Description / repair notes<textarea data-b="defects.' + k + '.note">' + esc(d.note) + '</textarea></label>' +
      '<div class="row noprint" style="margin-top:6px"><button class="btn sm" data-a="defToggle" data-k="' + k + '">' + (d.status === 'open' ? 'Mark fixed' : 'Reopen') + '</button>' +
      (d.src === 'echeck' ? '<button class="btn sm pri" data-a="troubleFor" data-id="' + d.itemId + '">Troubleshoot</button>' : '<button class="btn sm pri" data-a="goTs">Troubleshoot</button>') +
      '<button class="btn sm bad" data-a="defDel" data-k="' + k + '">Delete</button></div></div>';
  });
  return h + '</div>';
}
function chatMsg(b) {
  const od = openDefects(b);
  return 'Boat #' + b.header.prod + ' E-Check ' + (od.length ? 'DEFECTS:' : 'complete, no open defects.') + '\n' + od.map((d, i) => (i + 1) + '. ' + d.text + (d.note ? ': ' + d.note : '')).join('\n') + (od.length ? '\n(Pics of defects attached if possible)' : '');
}

/* ---- troubleshooting ---- */
function viewTs() {
  if (!ts.guide) {
    const q = ts.q.toLowerCase().trim();
    const list = GUIDES.filter(g => !q || (g.title + ' ' + g.keywords + ' ' + g.sections.join(' ')).toLowerCase().indexOf(q) > -1);
    return '<div class="card">' + (ts.back ? '<button class="btn sm pri noprint" data-a="tsReturn">&larr; Back to check</button>' : '') + '<h2>Troubleshooting</h2><div class="muted">Pick the symptom, then answer yes/no questions to narrow down the fix. Starter content: edit <code>data/troubleshooting-data.js</code> to match your specs.</div>' +
      '<input type="text" id="tsq" placeholder="Search (horn, pump, USB, RGB, leak...)" value="' + esc(ts.q) + '" style="margin:10px 0"></div>' +
      (list.length ? list.map(g => '<button class="tcard" data-a="tsOpen" data-g="' + g.id + '"><b>' + esc(g.title) + '</b><div class="muted">' + esc(g.sections.join(' &middot; ')) + '</div></button>').join('') : '<div class="card empty">No guide matches.</div>');
  }
  const g = GUIDES.find(x => x.id === ts.guide), n = g.nodes[ts.node];
  let h = '<div class="card"><div class="row noprint">' + (ts.back ? '<button class="btn sm pri" data-a="tsReturn">&larr; Back to check</button>' : '') + '<button class="btn sm" data-a="tsHome">&larr; All guides</button><button class="btn sm" data-a="tsRestart">Restart</button>' + (ts.path.length ? '<button class="btn sm" data-a="tsBack">Back</button>' : '') + '</div><h2 style="margin-top:12px">' + esc(g.title) + '</h2>';
  if (ts.path.length) h += '<div class="path">' + ts.path.map(p => esc(p.q) + ' <b>' + p.a + '</b>').join(' &rarr; ') + '</div>';
  if (n[0] === '!') {
    h += '<div class="tans"><b>Do this:</b><div style="margin-top:6px">' + esc(n[1]) + '</div>' + (n[2] ? '<div class="muted" style="margin-top:8px"><b>If that does not fix it:</b> ' + esc(n[2]) + '</div>' : '') + '</div>' +
      '<div class="row noprint"><button class="btn pri" data-a="tsSave">Save to defect notes</button><button class="btn" data-a="tsRestart">Still not fixed: start over</button></div>';
  } else {
    h += '<div class="tq">' + esc(n[0]) + '</div><div class="row"><button class="btn pri" style="min-width:110px;min-height:48px" data-a="tsAns" data-v="y">YES</button><button class="btn" style="min-width:110px;min-height:48px" data-a="tsAns" data-v="n">NO</button></div>';
  }
  return h + '</div>';
}
function tsGo(target) { if (target.indexOf('go:') === 0) { ts.guide = target.slice(3); ts.node = GUIDES.find(x => x.id === ts.guide).start; ts.path = []; } else ts.node = target; }

function viewRep() {
  const b = B(), h = b.header, st = ecStats(b), od = openDefects(b);
  let r = '<div class="card"><div class="row noprint"><button class="btn pri" data-a="print">Print / save as PDF</button></div><h2>E-Check &amp; Fuel Test Report: Boat #' + esc(h.prod) + '</h2>' +
    '<table><tr><th>Date</th><td>' + esc(h.date) + '</td><th>Boat model</th><td>' + esc(h.boatModel) + '</td></tr><tr><th>Engine model</th><td>' + esc(h.engineModel) + '</td><th>Engine serial</th><td>' + esc(h.engineSerial) + '</td></tr><tr><th>Rigged by</th><td>' + esc(h.riggedBy) + '</td><th>Inspected by</th><td>' + esc(h.inspectedBy) + '</td></tr><tr><th>HIN</th><td colspan="3">' + esc(h.hin) + '</td></tr></table>' +
    (h.options ? '<h3>Electrical options</h3><div>' + esc(h.options).replace(/\n/g, '<br>') + '</div>' : '') + (h.notes ? '<h3>Notes</h3><div>' + esc(h.notes).replace(/\n/g, '<br>') + '</div>' : '') +
    '<h3>Summary</h3><div>E-Check: ' + st.done + '/' + st.tot + ' answered, ' + st.n + ' fail, ' + st.na + ' N/A &middot; Fuel Part 1 ' + f1Done(b).d + '/' + f1Done(b).t + ' &middot; Fuel Part 2 ' + f2Done(b).d + '/' + f2Done(b).t + ' &middot; Open defects: ' + od.length + '</div>';
  r += '<h3>Defects</h3>' + (b.defects.length ? '<table><tr><th>Status</th><th>Defect</th><th>Notes</th></tr>' + b.defects.map(d => '<tr><td>' + d.status + '</td><td>' + esc(d.text) + '</td><td>' + esc(d.note) + '</td></tr>').join('') + '</table>' : '<div>None</div>');
  r += '<h3>E-Check sheet</h3><table><tr><th>#</th><th>Item</th><th>Result</th><th>Init.</th></tr>';
  SECTIONS.forEach(s => { r += '<tr><th colspan="4">' + esc(s.name) + '</th></tr>'; s.items.forEach(i => { const e = b.ec[i.id] || {}; r += '<tr><td>' + i.id + '</td><td>' + esc(i.q) + '</td><td>' + ({ Y: 'YES', N: 'NO', NA: 'N/A' }[e.r] || '') + '</td><td>' + esc(e.i || '') + '</td></tr>'; }); });
  r += '</table><h3>Fuel Part 1 &mdash; Pre-Inspection (inspectors: ' + b.f1.insp.map((x, i) => (i + 1) + '=' + esc(x || '-')).join(', ') + ')</h3><table><tr><th>#</th><th>Item</th><th>Badges</th></tr>';
  FUEL1.forEach(g => g.items.forEach(i => { const it = b.f1.items[i.n] || {}; r += '<tr><td>' + i.n + '</td><td>' + esc(i.t) + (i.field === 'labelPsi' ? ' <b>Label: ' + esc(b.f1.labelPsi) + ' PSI</b>' : '') + (i.field === 'ohms' ? ' <b>Reading: ' + esc(b.f1.ohms) + ' &Omega;</b>' : '') + '</td><td>' + (it.na ? 'N/A' : (it.c || []).map((x, k) => x ? k + 1 : '').filter(Boolean).join(', ')) + '</td></tr>'; }));
  r += '</table><div>Signed: ' + esc(b.f1.sigName) + ' ' + esc(b.f1.sigDate) + '</div>';
  r += '<h3>Fuel Part 2 &mdash; Pressure Test (inspectors: ' + b.f2.insp.map((x, i) => (i + 1) + '=' + esc(x || '-')).join(', ') + ')</h3><div>Tank ' + esc(b.f2.gal) + ' gal &middot; Required hold ' + (holdMin(b.f2.gal) || '-') + ' min &middot; Relief ' + esc(b.f2.relief) + ' PSI &middot; Max drop ' + esc(b.f2.maxDrop) + ' PSI &middot; Tester ' + esc(b.f2.tester) + '</div><table><tr><th>#</th><th>Item</th><th>Badges</th></tr>';
  FUEL2.forEach(i => { const it = b.f2.items[i.n] || {}; r += '<tr><td>' + i.n + '</td><td>' + esc(i.t) + '</td><td>' + (it.na ? 'N/A' : (it.c || []).map((x, k) => x ? k + 1 : '').filter(Boolean).join(', ')) + '</td></tr>'; });
  r += '</table><table style="margin-top:8px"><tr><th></th><th>Pressure test</th><th>Final finish</th></tr>' + [['Date', 'date'], ['Start PSI', 'sp'], ['Start time', 'st'], ['End PSI', 'ep'], ['End time', 'et'], ['Result', 'res'], ['Retest', 'retest']].map(x => '<tr><td>' + x[0] + '</td><td>' + esc((b.f2.pt || {})[x[1]] || '') + '</td><td>' + esc((b.f2.ff || {})[x[1]] || '') + '</td></tr>').join('') + '</table>';
  if (b.f2.leaks.length) r += '<h3>Leak log</h3><table><tr><th>Test</th><th>Location</th><th>Action</th><th>Retest</th></tr>' + b.f2.leaks.map(l => '<tr><td>' + esc(l.test) + '</td><td>' + esc(l.loc) + '</td><td>' + esc(l.act) + '</td><td>' + esc(l.retest) + '</td></tr>').join('') + '</table>';
  r += '<div>Comments: ' + esc(b.f2.comments) + '</div><div>Test complete / depressurized: ' + (b.f2.complete ? 'YES' : 'no') + ' &middot; Signed: ' + esc(b.f2.sigName) + ' ' + esc(b.f2.sigDate) + '</div></div>';
  return r;
}


/* ---------- guided e-check ---------- */
function gCards() {
  const cards = [];
  GD.stages.forEach((st, si) => {
    if (st.steps.length || st.intro) cards.push({ t: 'do', si: si });
    st.items.forEach(id => cards.push({ t: 'check', si: si, id: id }));
  });
  cards.push({ t: 'end', si: GD.stages.length - 1 });
  return cards;
}
function gPos(b) { const c = gCards(); b.gd = b.gd || { i: 0 }; b.gd.i = Math.max(0, Math.min(b.gd.i || 0, c.length - 1)); return { cards: c, i: b.gd.i }; }
function hintsFor(item) { return GD.itemHints[item.id] || GD.hints[item.s] || ['Check the connectors, fuse and power/ground for this item against the drawing.']; }
function viewGuide() {
  const b = B(), P = gPos(b), card = P.cards[P.i], st = GD.stages[card.si];
  const checks = P.cards.filter(c => c.t === 'check'), answered = checks.filter(c => (b.ec[c.id] || {}).r).length;
  let h = '<div class="card"><div class="row" style="justify-content:space-between"><div><div class="muted">Stage ' + (card.si + 1) + ' of ' + GD.stages.length + '</div><h2 style="margin:0">' + esc(st.name) + '</h2></div>' +
    '<select id="gjump" style="max-width:190px" aria-label="Jump to stage">' + GD.stages.map((x, k) => '<option value="' + k + '"' + (k === card.si ? ' selected' : '') + '>' + (k + 1) + '. ' + esc(x.name) + '</option>').join('') + '</select></div>' +
    '<div class="muted" style="margin-top:8px">' + answered + ' of ' + checks.length + ' checks answered &middot; ' + openDefects(b).length + ' open defect' + (openDefects(b).length === 1 ? '' : 's') + '</div>' + prog(pct(answered, checks.length)) + '</div>';
  if (card.t === 'do') {
    h += '<div class="card"><h3 style="margin-top:0">Do this first</h3>';
    if (st.intro) h += '<div class="tans" style="background:#eef3ff;border-color:#b9c9f0">' + esc(st.intro) + '</div>';
    st.steps.forEach(n => { const s = STEPS.find(x => x.n === n); h += '<div class="step"><div class="n">' + n + '</div><div class="t" style="font-size:17px">' + esc(s.t) + (s.media ? '<span class="media">photo / video</span>' : '') + '</div></div>'; });
    if (st.links) h += '<div class="row noprint" style="margin-top:10px">' + st.links.map(l => '<button class="btn pri" data-a="gtab" data-t="' + l[0] + '">' + esc(l[1]) + '</button>').join('') + '</div>';
    h += '<div class="row noprint" style="margin-top:14px"><button class="btn big-btn pri" data-a="gdo">' + (st.steps.length ? 'Done &mdash; next' : 'Continue') + '</button>' + (P.i ? '<button class="btn" data-a="gprev">Back</button>' : '') + '</div></div>';
    return h;
  }
  if (card.t === 'end') {
    const od = openDefects(b);
    h += '<div class="card"><h2>All checks answered</h2><div class="result ' + (od.length ? 'bad' : 'ok') + '">' + (od.length ? od.length + ' open defect' + (od.length === 1 ? '' : 's') + ' to repair' : 'No open defects') + '</div>' +
      od.map(d => '<div class="defect"><b>' + esc(d.text) + '</b>' + (d.note ? '<div>' + esc(d.note) + '</div>' : '') + '</div>').join('') +
      '<div class="muted" style="margin:10px 0">Copy the message below into the B1 Electric chat, add photos of any defects, and upload your proof photos and videos to OneDrive under the boat number.</div><pre class="msg">' + esc(chatMsg(b)) + '</pre>' +
      '<div class="row noprint"><button class="btn big-btn pri" data-a="copyMsg">Copy chat message</button><button class="btn" data-a="gtab" data-t="rep">Open report</button><button class="btn" data-a="gprev">Back</button></div></div>';
    return h;
  }
  const item = allItems().find(x => x.id === card.id), e = b.ec[item.id] || {}, d = b.defects.find(x => x.itemId == item.id), g = guideFor(item.s);
  h += '<div class="card"><div class="muted">' + esc(item.s) + ' &middot; item ' + item.id + ' of ' + allItems().length + '</div><div class="tq" style="font-size:22px">' + esc(item.q) + '</div>';
  if (e.r === 'N' && d) {
    h += '<div class="defect"><b>Not passing. Look at:</b><ul style="margin:8px 0 8px 18px;padding:0">' + hintsFor(item).map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' +
      '<label class="f">What was wrong / what you did (optional)<input type="text" data-b="defects.' + b.defects.indexOf(d) + '.note" value="' + esc(d.note) + '"></label></div>' +
      '<div class="row noprint" style="margin-top:12px"><button class="btn big-btn pri" data-a="gfix" data-id="' + item.id + '">Fixed it &mdash; it passes now</button>' +
      '<button class="btn big-btn" data-a="gwalk" data-id="' + item.id + '">' + (g ? 'Walk me through it' : 'Open troubleshooting') + '</button></div>' +
      '<div class="row noprint" style="margin-top:8px"><button class="btn" data-a="gnext">Can&rsquo;t fix now: log defect &amp; continue</button></div>';
  } else {
    h += '<div class="row noprint" style="gap:12px;margin-top:6px"><button class="btn gbtn yes' + (e.r === 'Y' ? ' on' : '') + '" data-a="gans" data-id="' + item.id + '" data-v="Y">YES</button><button class="btn gbtn no' + (e.r === 'N' ? ' on' : '') + '" data-a="gans" data-id="' + item.id + '" data-v="N">NO</button></div>' +
      '<div class="row noprint" style="margin-top:10px"><button class="btn sm' + (e.r === 'NA' ? ' pri' : '') + '" data-a="gans" data-id="' + item.id + '" data-v="NA">Does not apply (N/A)</button></div>';
  }
  h += '<div class="row noprint" style="margin-top:14px">' + (P.i ? '<button class="btn" data-a="gprev">&larr; Back</button>' : '') + (e.r && e.r !== 'N' ? '<button class="btn" data-a="gnext">Skip ahead &rarr;</button>' : '') + '</div></div>';
  return h;
}
function gGo(b, delta) { const P = gPos(b); b.gd.i = Math.max(0, Math.min(P.cards.length - 1, P.i + delta)); window.scrollTo(0, 0); }

/* ---------- render ---------- */
function render() {
  const y = window.scrollY; renderTop();
  const v = $('#view');
  if (!S.cur) { v.innerHTML = '<div class="card empty"><h2>Welcome</h2><p>Start by adding the boat you are testing.</p><button class="btn pri" data-a="newBoat">+ New boat (Production #)</button></div>'; return; }
  v.innerHTML = { guide: viewGuide, boat: viewBoat, walk: viewWalk, ec: viewEC, f1: viewF1, f2: viewF2, def: viewDef, ts: viewTs, rep: viewRep }[tab]();
  if (tab === 'f1') ohmMsg();
  window.scrollTo(0, y);
}
function ohmMsg() { const el = $('#ohmMsg'); if (!el) return; const o = parseFloat(B().f1.ohms); el.innerHTML = isFinite(o) ? '<div class="result ' + (o < 1 ? 'ok' : o < 100 ? 'warn' : 'bad') + '">' + (o < 1 ? 'Passes (under 1 &Omega;).' : o < 100 ? 'Meets the CFR limit (<100 &Omega;) but FAILS the company rule (<1 &Omega;).' : 'FAILS: over 100 &Omega;.') + '</div>' : ''; }
function newBoat() {
  const p = (prompt('Production # for the new boat:') || '').trim(); if (!p) return;
  if (S.boats[p]) { S.cur = p; save(); render(); return toast('Boat already exists. Opened it.'); }
  S.boats[p] = newBoatObj(p); S.cur = p; tab = 'guide'; save(); render();
}
function dl(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type || 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
function setEC(id, v) {
  const b = B(), e = b.ec[id] = b.ec[id] || {}; e.r = v; if (!e.i && S.initials) e.i = S.initials;
  const it = allItems().find(x => x.id == id), idx = b.defects.findIndex(d => d.itemId == id);
  if (v === 'N') { if (idx < 0) addDefect(b, '[' + it.s + '] ' + it.q, 'echeck', id); else b.defects[idx].status = 'open'; }
  else if (idx > -1) { if (v === 'NA' || !b.defects[idx].note) b.defects.splice(idx, 1); else b.defects[idx].status = 'fixed'; }
}

/* ---------- events ---------- */
document.addEventListener('click', ev => {
  const t = ev.target.closest('[data-tab],[data-a]'); if (!t) return;
  if (t.dataset.tab) { tab = t.dataset.tab; return render(); }
  const a = t.dataset.a, b = S.cur ? B() : null, d = t.dataset;
  switch (a) {
    case 'newBoat': return newBoat();
    case 'gprev': gGo(b, -1); break;
    case 'gnext': gGo(b, 1); break;
    case 'gdo': { const P = gPos(b), st = GD.stages[P.cards[P.i].si]; st.steps.forEach(n => { (b.steps[n] = b.steps[n] || {}).done = true; }); gGo(b, 1); break; }
    case 'gtab': tab = d.t; break;
    case 'gans': { const cur = (b.ec[d.id] || {}).r; setEC(d.id, d.v); if (d.v !== 'N') gGo(b, 1); break; }
    case 'gfix': { let df = b.defects.find(x => x.itemId == d.id); if (df) df.status = 'fixed'; (b.ec[d.id] = b.ec[d.id] || {}).r = 'Y'; toast('Marked fixed'); gGo(b, 1); break; }
    case 'gwalk': { const it = allItems().find(x => x.id == d.id), g = guideFor(it.s), df = b.defects.find(x => x.itemId == d.id); ts = { guide: g ? g.id : null, node: g ? g.start : null, path: [], ctx: df ? df.id : null, q: g ? '' : it.s, back: true }; tab = 'ts'; break; }
    case 'step': { const s = b.steps[d.n] = b.steps[d.n] || {}; s.done = t.checked; break; }
    case 'stepDefect': { const s = STEPS.find(x => x.n == d.n), note = prompt('Describe the problem at step ' + d.n + ':'); if (!note) return; addDefect(b, 'Step ' + d.n + ': ' + note, 'step'); toast('Defect logged'); break; }
    case 'ecf': ecFilter = d.v; break;
    case 'ec': { const cur = (b.ec[d.id] || {}).r; setEC(d.id, cur === d.v ? '' : d.v); if (cur === d.v) { const i = b.defects.findIndex(x => x.itemId == d.id); if (i > -1 && !b.defects[i].note) b.defects.splice(i, 1); } break; }
    case 'troubleFor': { const sec = d.s || (allItems().find(x => x.id == d.id) || {}).s, g = guideFor(sec); tab = 'ts'; const df = b.defects.find(x => x.itemId == d.id); ts = { guide: null, node: null, path: [], ctx: df ? df.id : null, q: g ? '' : sec || '' }; if (g) { ts.guide = g.id; ts.node = g.start; } break; }
    case 'goTs': tab = 'ts'; ts = { guide: null, node: null, path: [], ctx: null, q: '' }; break;
    case 'troubleFuel': tab = 'ts'; ts = { guide: 'pressure', node: GUIDES.find(x => x.id === 'pressure').start, path: [], ctx: null, q: '' }; break;
    case 'fchk': { const o = getp(b, d.p).items, it = o[d.n] = o[d.n] || {}; it.c = it.c || [false, false, false]; it.c[d.k] = !it.c[d.k]; if (it.c[d.k]) it.na = false; break; }
    case 'fna': { const o = getp(b, d.p).items, it = o[d.n] = o[d.n] || {}; it.na = !it.na; if (it.na) it.c = [false, false, false]; break; }
    case 'corrAdd': b.f1.corr.push({ item: '', issue: '', fix: '', by: '', ok: false }); break;
    case 'corrDel': b.f1.corr.splice(d.k, 1); break;
    case 'corrOk': b.f1.corr[d.k].ok = !b.f1.corr[d.k].ok; break;
    case 'res': { const o = b.f2[d.t] = b.f2[d.t] || {}; o.res = o.res === d.v ? '' : d.v; break; }
    case 'retest': { const o = b.f2[d.t] = b.f2[d.t] || {}; o.retest = o.retest === d.v ? '' : d.v; break; }
    case 'leakAdd': b.f2.leaks.push({ test: '', loc: '', act: '', retest: '' }); break;
    case 'leakDel': b.f2.leaks.splice(d.k, 1); break;
    case 'f2complete': b.f2.complete = !b.f2.complete; break;
    case 'defAdd': { const x = prompt('Describe the defect:'); if (!x) return; addDefect(b, x, 'manual'); break; }
    case 'defToggle': b.defects[d.k].status = b.defects[d.k].status === 'open' ? 'fixed' : 'open'; break;
    case 'defDel': if (!confirm('Delete this defect?')) return; b.defects.splice(d.k, 1); break;
    case 'copyMsg': { const m = chatMsg(b); (navigator.clipboard ? navigator.clipboard.writeText(m).then(() => toast('Copied. Paste into the chat.'), () => prompt('Copy this:', m)) : prompt('Copy this:', m)); return; }
    case 'tsOpen': { const g = GUIDES.find(x => x.id === d.g); ts.guide = g.id; ts.node = g.start; ts.path = []; break; }
    case 'tsHome': ts = { guide: null, node: null, path: [], ctx: ts.ctx, q: '', back: ts.back }; break;
    case 'tsReturn': ts.back = false; tab = 'guide'; break;
    case 'tsRestart': ts.node = GUIDES.find(x => x.id === ts.guide).start; ts.path = []; break;
    case 'tsBack': { const p = ts.path.pop(); ts.node = p.id; break; }
    case 'tsAns': { const g = GUIDES.find(x => x.id === ts.guide), n = g.nodes[ts.node]; ts.path.push({ id: ts.node, q: n[0], a: d.v === 'y' ? 'Yes' : 'No' }); tsGo(d.v === 'y' ? n[1] : n[2]); break; }
    case 'tsSave': { const g = GUIDES.find(x => x.id === ts.guide), n = g.nodes[ts.node], line = 'Troubleshooting (' + g.title + '): ' + n[1]; let df = ts.ctx && b.defects.find(x => x.id === ts.ctx); if (!df) df = addDefect(b, 'Troubleshooting: ' + g.title, 'ts'); df.note = (df.note ? df.note + '\n' : '') + line; ts.ctx = df.id; toast('Saved to defect notes'); break; }
    case 'print': return window.print();
    case 'exportBoat': return dl('boat-' + b.header.prod + '-echeck.json', JSON.stringify({ boats: { [S.cur]: b } }, null, 1));
    case 'exportAll': return dl('echeck-all-boats.json', JSON.stringify(S, null, 1));
    case 'importData': { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json'; i.onchange = () => { const r = new FileReader(); r.onload = () => { try { const j = JSON.parse(r.result); Object.keys(j.boats || {}).forEach(k => { S.boats[k] = j.boats[k]; if (!S.cur) S.cur = k; }); save(); render(); toast('Imported'); } catch (e) { toast('That file could not be read'); } }; r.readAsText(i.files[0]); }; i.click(); return; }
    case 'csv': { const rows = [['Prod #', 'Item #', 'Section', 'Question', 'Result', 'Initials']]; allItems().forEach(i => { const e = b.ec[i.id] || {}; rows.push([b.header.prod, i.id, i.s, i.q, { Y: 'YES', N: 'NO', NA: 'N/A' }[e.r] || '', e.i || '']); }); return dl('boat-' + b.header.prod + '-echeck.csv', rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n'), 'text/csv'); }
    case 'delBoat': if (!confirm('Delete boat #' + S.cur + ' and all its data?')) return; delete S.boats[S.cur]; S.cur = Object.keys(S.boats)[0] || null; break;
    default: return;
  }
  save(); render();
});
document.addEventListener('keydown', ev => { if ((ev.key === ' ' || ev.key === 'Enter') && ev.target.classList && ev.target.classList.contains('cb')) { ev.preventDefault(); ev.target.click(); } });
document.addEventListener('input', ev => {
  const t = ev.target;
  if (t.id === 'tsq') { ts.q = t.value; const pos = t.selectionStart; render(); const n = $('#tsq'); n.focus(); n.setSelectionRange(pos, pos); return; }
  if (t.dataset.g) { S[t.dataset.g] = t.value; return save(); }
  if (!t.dataset.b || !S.cur) return;
  setp(B(), t.dataset.b, t.value); save();
  if (t.dataset.b === 'header.prod') { /* label only changes on reload */ }
  if (t.dataset.calc === '2') { const el = $('#f2calc'); if (el) el.innerHTML = f2calcHtml(B()); }
  if (t.dataset.b === 'f1.ohms') ohmMsg();
});
document.addEventListener('change', ev => { const t = ev.target; if (t.id === 'gjump') { const P = gPos(B()); B().gd.i = P.cards.findIndex(c => c.si === +t.value); save(); render(); return; } if (t.tagName === 'SELECT' && t.dataset.b) { setp(B(), t.dataset.b, t.value); save(); } if (t.id === 'boatSelect') { S.cur = t.value; save(); render(); } });
$('#newBoat').addEventListener('click', newBoat);
if (!S.cur) S.cur = Object.keys(S.boats)[0] || null;
render();
})();
