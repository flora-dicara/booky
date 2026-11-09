(() => {
  const DEFAULTS = { building: '1,JMHH', earliestStart: '12:00 PM', latestStart: '1:00 PM', idealStart: '12:30 PM', idealMinutes: 60, minMinutes: 30, checkEveryMin: 3, autoBook: true, keepUpgrading: true };
  const KEY = 'gsrAutoBookState', CFGKEY = 'gsrAutoBookCfg';
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const toMin = t => { const [, h, m, ap] = t.match(/(\d+):(\d+)\s*(AM|PM)/i); return (+h % 12 + (/pm/i.test(ap) ? 12 : 0)) * 60 + +m; };
  const fmt = m => { const h = Math.floor(m / 60), mm = String(m % 60).padStart(2, '0'); return `${h % 12 || 12}:${mm} ${h < 12 ? 'AM' : 'PM'}`; };
  const ls = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }, del(k) { try { localStorage.removeItem(k); } catch {} } };
  const CFG = Object.assign({}, DEFAULTS, ls.get(CFGKEY) || {});
  const today = new Date().toDateString(); let state = ls.get(KEY) || {}; if (state.date !== today) state = { date: today }; state.booked = state.booked || [];
  let timer = null, busy = false;

  // ---------- control panel (also shuts down any older version) ----------
  try { clearInterval(window.GSR?.timer); window.GSR?.stop?.(); } catch {}
  document.getElementById('gsr-banner')?.remove();
  document.getElementById('gsr-panel')?.remove();
  const P = document.createElement('div'); P.id = 'gsr-panel';
  const siteSel = document.querySelector('select.custom-select');
  const buildings = siteSel ? [...siteSel.options].map(o => [o.value, o.text]) : [['1,JMHH', 'Huntsman Hall']];
  const times = []; for (let m = 7 * 60; m <= 23 * 60 + 30; m += 30) times.push(fmt(m));
  const opt = (list, cur) => list.map(([v, t]) => `<option value="${v}"${String(v) === String(cur) ? ' selected' : ''}>${t}</option>`).join('');
  const tOpt = cur => opt(times.map(t => [t, t]), cur);
  const lens = [30, 60, 90, 120, 150, 180].map(n => [n, n + ' min']);
  P.innerHTML = `
  <style>
    #gsr-panel{position:fixed;bottom:12px;right:12px;z-index:99999;width:300px;background:#011f5b;color:#fff;font:13px/1.35 system-ui,sans-serif;border-radius:10px;box-shadow:0 6px 20px rgba(0,0,0,.35);overflow:hidden}
    #gsr-panel .hd{display:flex;justify-content:space-between;align-items:center;padding:8px 12px;background:#00143d;cursor:pointer;font-weight:600}
    #gsr-panel .bd{padding:10px 12px;display:grid;grid-template-columns:auto 1fr;gap:6px 8px;align-items:center}
    #gsr-panel label{color:#cdd6ea}
    #gsr-panel select{width:100%;padding:3px 4px;border-radius:5px;border:0;font:inherit;color:#111;background:#fff}
    #gsr-panel .sw{display:flex;align-items:center;gap:6px;grid-column:1/3}
    #gsr-panel .btns{grid-column:1/3;display:flex;gap:6px;margin-top:4px}
    #gsr-panel button{flex:1;border:0;border-radius:6px;padding:7px 0;font:600 13px system-ui;cursor:pointer}
    #gsr-panel .go{background:#2ecc71;color:#05210f}#gsr-panel .st{background:#e74c3c;color:#fff}#gsr-panel .rs{background:#d0d7e6;color:#011f5b}
    #gsr-panel .status{grid-column:1/3;background:rgba(255,255,255,.08);border-radius:6px;padding:6px 8px;white-space:pre-line;min-height:34px}
    #gsr-panel.min .bd{display:none}
  </style>
  <div class="hd"><span>🏠 Room auto-booker <span id="gsr-dot">⚪</span></span><span id="gsr-min">–</span></div>
  <div class="bd">
    <label>Building</label><select data-k="building">${opt(buildings, CFG.building)}</select>
    <label>Earliest start</label><select data-k="earliestStart">${tOpt(CFG.earliestStart)}</select>
    <label>Ideal start</label><select data-k="idealStart">${tOpt(CFG.idealStart)}</select>
    <label>Latest start</label><select data-k="latestStart">${tOpt(CFG.latestStart)}</select>
    <label>Ideal length</label><select data-k="idealMinutes" data-n>${opt(lens, CFG.idealMinutes)}</select>
    <label>Min length</label><select data-k="minMinutes" data-n>${opt(lens, CFG.minMinutes)}</select>
    <label>Check every</label><select data-k="checkEveryMin" data-n>${opt([1, 2, 3, 5, 10, 15].map(n => [n, n + ' min']), CFG.checkEveryMin)}</select>
    <div class="sw"><input type="checkbox" id="gsr-ab" data-k="autoBook"${CFG.autoBook ? ' checked' : ''}><label for="gsr-ab">Book automatically (off = alert only)</label></div>
    <div class="sw"><input type="checkbox" id="gsr-up" data-k="keepUpgrading"${CFG.keepUpgrading ? ' checked' : ''}><label for="gsr-up">Keep looking for a longer slot</label></div>
    <div class="btns"><button class="go">▶ Start</button><button class="st">■ Stop</button><button class="rs" title="Forget bookings this tool made">Reset</button></div>
    <div class="status" id="gsr-status">Set your times, then press Start.</div>
  </div>`;
  document.body.appendChild(P);
  const $ = s => P.querySelector(s);
  P.querySelectorAll('[data-k]').forEach(el => el.addEventListener('change', () => {
    CFG[el.dataset.k] = el.type === 'checkbox' ? el.checked : el.hasAttribute('data-n') ? +el.value : el.value;
    ls.set(CFGKEY, CFG);
    if (timer) { start(); log('Settings updated — restarted with new settings.'); }
  }));
  $('.hd').onclick = () => { P.classList.toggle('min'); $('#gsr-min').textContent = P.classList.contains('min') ? '+' : '–'; };
  $('.go').onclick = () => start();
  $('.st').onclick = () => stop('Stopped.');
  $('.rs').onclick = () => { ls.del(KEY); state = { date: today, booked: [] }; log('Booking memory cleared.'); };

  const log = (msg, big = false) => {
    const line = `${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} — ${msg}`;
    console.log('[GSR]', line);
    $('#gsr-status').textContent = line + (state.booked.length ? `\nBooked: ${state.booked.map(b => `${b.room} ${fmt(b.start)} (${b.minutes}m)`).join(', ')}` : '');
    if (big) {
      document.title = '🔔 ' + msg;
      try { if (Notification.permission === 'granted') new Notification('Wharton Spaces', { body: msg }); } catch {}
      try { const c = new AudioContext(), o = c.createOscillator(); o.connect(c.destination); o.start(); o.stop(c.currentTime + 0.4); } catch {}
    }
  };

  // ---------- site interaction ----------
  const setSel = (s, v) => { Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, v); s.dispatchEvent(new Event('change', { bubbles: true })); };
  async function refreshGrid() {
    if (!document.querySelector('select.custom-select') && document.querySelector('#reserve_form')) {
      document.querySelector('.fa-arrow-left')?.closest('a,button,div')?.click(); await wait(1500);
    }
    const sel = document.querySelector('select.custom-select');
    if (!sel) throw new Error('Building dropdown not found — go back to the main Spaces page');
    const other = [...sel.options].map(o => o.value).find(v => v !== CFG.building);
    setSel(sel, other); await wait(2000);
    setSel(document.querySelector('select.custom-select'), CFG.building); await wait(2500);
    document.querySelector('.grid-grid-view')?.click();
    for (let i = 0; i < 20 && !document.querySelector('td.grid-item'); i++) await wait(300);
  }
  function readGrid() {
    const rooms = [...document.querySelectorAll('thead th')].slice(1).map(t => t.innerText.replace(/\s+/g, ' ').trim());
    const rows = [...document.querySelectorAll('tbody tr')];
    const tms = rows.map(r => r.querySelector('.table__time')?.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean).map(toMin);
    const grid = rows.filter(r => !r.querySelector('.table__time'));
    const open = grid.map(r => [...r.children].map(td => (td.querySelector('.box') && !td.querySelector('.box.unavailable')) ? td.querySelector('.add') : null));
    return { rooms, times: tms, open };
  }
  function candidates(g) {
    const lo = toMin(CFG.earliestStart), hi = toMin(CFG.latestStart), ideal = toMin(CFG.idealStart), out = [];
    g.times.forEach((t, ti) => {
      if (t < lo || t > hi) return;
      g.rooms.forEach((room, ri) => {
        if (!g.open[ti]?.[ri]) return;
        let n = 1; while (n * 30 < CFG.idealMinutes && g.open[ti + n]?.[ri]) n++;
        const minutes = n * 30; if (minutes < CFG.minMinutes) return;
        out.push({ room, ri, ti, start: t, minutes, score: (minutes >= CFG.idealMinutes ? 0 : 1000) + Math.abs(t - ideal) });
      });
    });
    return out.sort((a, b) => a.score - b.score);
  }
  async function book(g, c, nSlots) {
    // Clicking a grid box opens the form for 30 min. For longer, use List View with a duration set.
    let opened = false;
    if (nSlots > 1) {
      try {
        document.querySelector('.grid-list-view')?.click(); await wait(1500);
        const sels = [...document.querySelectorAll('select.custom-select')];
        const tSel = sels.find(s => [...s.options].some(o => /T\d\d:\d\d/.test(o.value)));
        const dSel = sels.find(s => [...s.options].some(o => /minute/i.test(o.text)));
        const tOpt = tSel && [...tSel.options].find(o => /\d+:\d+\s*(AM|PM)/i.test(o.text) && toMin(o.text) === c.start);
        if (tSel && dSel && tOpt) {
          setSel(tSel, tOpt.value); await wait(1500);
          setSel(dSel, String(nSlots * 30)); await wait(2500);
          const num = c.room.split(' ').pop();
          const items = [...document.querySelectorAll('.list-view__item')];
          const item = items.find(el => el.innerText.replace(/\s+/g, ' ').includes(c.room))
            || items.find(el => new RegExp('(^|\\D)' + num + '(\\D|$)').test(el.innerText));
          if (item) { item.click(); opened = true; }
        }
      } catch {}
      if (!opened) { // fall back to a 30-min booking in the same room
        nSlots = 1; await refreshGrid(); g = readGrid();
        if (!g.open[c.ti]?.[c.ri]) throw new Error(`${c.room} at ${fmt(c.start)} is no longer open`);
      }
    }
    if (!opened) g.open[c.ti][c.ri].click();
    for (let i = 0; i < 20 && !document.querySelector('#reserve_form'); i++) await wait(300);
    const form = document.querySelector('#reserve_form');
    if (!form) throw new Error('Reservation form did not open');
    const submit = [...form.querySelectorAll('input[type=submit],input[type=button],button')].find(b => /book now/i.test(b.value || b.innerText))
      || [...form.querySelectorAll('input[type=submit],input[type=button],button')].filter(b => /reserve|submit|book|confirm/i.test(b.value || b.innerText)).pop()
      || form.querySelector('input[type=submit],button[type=submit]');
    if (!submit) throw new Error('Submit button not found on the reservation form');
    submit.click();
    for (let i = 0; i < 40 && /creating reservation/i.test(document.body.innerText); i++) await wait(500);
    await wait(1500);
    const errs = document.querySelector('#reserve_form .alert, #reserve_form [class*=error]');
    if (errs && errs.innerText.trim()) throw new Error('Site said: ' + errs.innerText.trim().slice(0, 150));
    const b = { room: c.room, start: c.start, minutes: nSlots * 30 };
    state.booked.push(b); ls.set(KEY, state);
    log(`BOOKED ${b.room} at ${fmt(b.start)} for ${b.minutes} min`, true);
    document.querySelector('.fa-arrow-left')?.closest('a,button,div')?.click();
    await wait(1500);
  }
  function heldMinutes() {
    const s = [...state.booked].sort((a, b) => a.start - b.start); let best = 0, cur = 0, end = -1;
    s.forEach(b => { cur = b.start === end ? cur + b.minutes : b.minutes; end = b.start + b.minutes; best = Math.max(best, cur); });
    return best;
  }

  async function check() {
    const now = new Date(), nowMin = now.getHours() * 60 + now.getMinutes();
    if (nowMin > toMin(CFG.latestStart)) return stop('Past latest start time — stopped.', true);
    await refreshGrid();
    const g = readGrid(), have = heldMinutes();
    if (have >= CFG.idealMinutes) return stop(`Holding ${have} min — done.`, true);
    if (!state.booked.length) {
      const c = candidates(g)[0];
      if (!c) return log(`No openings ${CFG.earliestStart}–${CFG.latestStart}. Next check in ${CFG.checkEveryMin} min.`);
      if (!CFG.autoBook) return log(`OPEN: ${c.room} at ${fmt(c.start)} for ${c.minutes} min — book it!`, true);
      return book(g, c, c.minutes / 30);
    }
    if (!CFG.keepUpgrading) return stop(`Holding ${have} min. Upgrades off — stopped.`);
    const cur = state.booked[state.booked.length - 1], curRi = g.rooms.indexOf(cur.room);
    const afterTi = g.times.indexOf(cur.start + cur.minutes), beforeTi = g.times.indexOf(cur.start - 30);
    for (const ri of [curRi, curRi - 1, curRi + 1]) for (const ti of [afterTi, beforeTi]) {
      if (ri >= 0 && ti >= 0 && g.open[ti]?.[ri]) {
        const c = { room: g.rooms[ri], ri, ti, start: g.times[ti] };
        if (!CFG.autoBook) return log(`Extension open: ${c.room} at ${fmt(c.start)}`, true);
        log(`Extending: ${c.room} at ${fmt(c.start)}`); return book(g, c, 1);
      }
    }
    const full = candidates(g).find(c => c.minutes >= CFG.idealMinutes);
    if (full) {
      if (!CFG.autoBook) return log(`Full slot open: ${full.room} ${fmt(full.start)} (${full.minutes}m)`, true);
      await book(g, full, full.minutes / 30);
      return stop(`Upgraded to ${full.room} ${fmt(full.start)} (${full.minutes}m). Cancel your earlier short booking in My Reservations.`, true);
    }
    log(`Holding ${have} min; no upgrade yet. Next check in ${CFG.checkEveryMin} min.`);
  }
  const run = async () => { if (busy) return; busy = true; try { await check(); } catch (e) { log('Problem: ' + e.message, true); } finally { busy = false; } };
  function start() {
    clearInterval(timer); timer = setInterval(run, CFG.checkEveryMin * 60000);
    $('#gsr-dot').textContent = '🟢';
    try { if (Notification.permission === 'default') Notification.requestPermission(); } catch {}
    log('Running. Checking now.'); run();
  }
  function stop(msg, big) { clearInterval(timer); timer = null; $('#gsr-dot').textContent = '⚪'; log(msg, big); }
  window.GSR = { start, stop: () => stop('Stopped.'), CFG };
})();
