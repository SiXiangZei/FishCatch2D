/* autotest — only with ?autotest=1 */
(function () {
  if (!/[?&]autotest=1\b/.test(location.search)) return;
  const log = [];
  function say(m) {
    log.push(m);
    console.log('[autotest]', m);
    let el = document.getElementById('autotestOut');
    if (!el) {
      el = document.createElement('pre');
      el.id = 'autotestOut';
      el.style.cssText = 'position:fixed;right:8px;bottom:8px;z-index:9999;max-width:42vw;max-height:40vh;overflow:auto;background:#000c;color:#0f0;font:12px monospace;padding:8px';
      document.body.appendChild(el);
    }
    el.textContent = log.join('\n');
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function B() { return window.Moyu && window.Moyu.AppBridge; }
  async function shot(name) {
    document.title = 'SHOT:' + name;
    await wait(400);
  }

  async function run() {
    say('boot');
    for (let i = 0; i < 100 && !B(); i++) await wait(50);
    if (!B()) { say('FAIL no AppBridge'); document.title = 'AUTOTEST_FAIL'; return; }
    const M = window.Moyu;
    const b = B();
    try { localStorage.removeItem(M.SAVE_KEY); } catch (e) {}
    location.reload();
  }

  // After reload with autotest, continue from here — use session flag
  async function run2() {
    say('boot2');
    for (let i = 0; i < 120 && !B(); i++) await wait(50);
    if (!B()) { say('FAIL no AppBridge'); document.title = 'AUTOTEST_FAIL'; return; }
    const M = window.Moyu;
    const b = B();

    // Ensure clean lobby — no shredder panel visible
    const panel = document.getElementById('shredderPanel');
    const dlgSh = document.getElementById('dlg-shredder');
    say('shredderPanel_visible=' + !!(panel && !panel.hidden && getComputedStyle(panel).display !== 'none'));
    say('dlg_shredder_open=' + !!(dlgSh && dlgSh.open));
    await shot('lobby-clean');

    // Normal play must not show autotest overlay when not autotest — we are in autotest so overlay ok
    // Depart day 1
    const car = document.getElementById('btnCar') || document.querySelector('[data-action="depart"], #carStart, .map-car, #lobbyCar');
    // use bridge
    if (typeof b.enterCarStart === 'function') b.enterCarStart();
    else {
      const t = b.getTower(); t.day = 1; t.phase = 'lobby';
      const btn = document.querySelector('#carHit, #btnDepart, .car-hit, [data-go="casino"]');
      if (btn) btn.click();
    }
    await wait(800);
    // try begin floor
    if (b.getTower().phase !== 'playing') {
      try { b.beginFloorPlay && b.beginFloorPlay(); } catch (e) {}
      // click 出发 if present
      document.querySelectorAll('button').forEach(function (btn) {
        if (/出发|上车|进场/.test(btn.textContent || '')) btn.click();
      });
    }
    await wait(1000);
    say('phase=' + b.getTower().phase + ' day=' + b.getTower().day + ' floor=' + b.getTower().floor);
    const tables = (b.getTower().dayTables || b.getTower().tables || []);
    say('tables=' + JSON.stringify(tables));
    const bad = tables.some(function (id) { return id === 'crash' || id === 'penguin'; });
    say('floor1_no_crash_penguin=' + (!bad));
    await shot('casino-day1');

    // Play a new table if available
    const prefer = ['luckywheel','duckrace','streetdice','hilo','keno','pachinko','moneywheel','dragontower','mines'];
    let played = null;
    for (let i = 0; i < prefer.length; i++) {
      if (tables.indexOf(prefer[i]) >= 0) { played = prefer[i]; break; }
    }
    if (!played && tables[0]) played = tables[0];
    if (played) {
      b.setPage && b.setPage(played);
      // open via UI chips
      document.querySelectorAll('[data-table], .table-chip, .cab-table').forEach(function (el) {
        if ((el.getAttribute('data-table') || el.dataset.game || '') === played) el.click();
      });
      await wait(500);
      b.setBet(M.minBet ? M.minBet(b.getTower().floor || 1, b.getCredits()) : 50);
      const go = document.querySelector('#lwGo, #duckGo, #diceGo, #hiloGo, #kenoGo, #pachGo, #mwGo, #dtStart, #minesStart, .btn.gold');
      if (go) go.click();
      await wait(800);
      say('played=' + played + ' credits=' + b.getCredits());
      await shot('new-table');
    }

    // Quota + end day
    const t = b.getTower();
    t.entryBankroll = b.getCredits();
    const quota = Math.floor((t.entryBankroll || b.getCredits()) * 1.2);
    b.setCredits(Math.max(b.getCredits(), quota + 10));
    document.querySelectorAll('button').forEach(function (btn) {
      if (/今天收工|收工/.test(btn.textContent || '')) btn.click();
    });
    await wait(600);
    say('after_end day=' + b.getTower().day + ' credits=' + b.getCredits());

    // Back lobby, open shredder via object
    if (b.getTower().phase !== 'lobby') {
      document.querySelectorAll('button').forEach(function (btn) {
        if (/大厅|回大厅|离开/.test(btn.textContent || '')) btn.click();
      });
    }
    await wait(400);
    const shredBtn = document.getElementById('lobbyShredder');
    if (shredBtn) shredBtn.click();
    await wait(400);
    say('shredder_open=' + !!(document.getElementById('dlg-shredder') && document.getElementById('dlg-shredder').open));
    await shot('shredder-open');
    const sell = document.querySelector('[data-shred-sell="eye"]');
    if (sell) sell.click();
    await wait(300);
    const buy = document.querySelector('[data-shred-buy="eye"]');
    if (buy) buy.click();
    await wait(300);
    const closeSh = document.getElementById('shredderClose');
    if (closeSh) closeSh.click();

    // Jump to day 13 via save and open debt
    document.body.dataset.debtShown = '';
    b.getTower().day = 13;
    b.getTower().phase = 'debt';
    b.setCredits(5000);
    b.save();
    if (M.openDebtDialog) M.openDebtDialog();
    await wait(500);
    const debt = document.getElementById('dlg-debt');
    say('debt_open=' + !!(debt && debt.open));
    await shot('day13-debt');

    // Test 付清
    const pay = document.getElementById('debtPay');
    if (pay) pay.click();
    await wait(500);
    say('after_pay credits=' + b.getCredits() + ' day=' + b.getTower().day);
    await shot('debt-pay-end');

    // Reset for 梭哈 win
    document.body.dataset.debtShown = '';
    b.getTower().day = 13; b.getTower().phase = 'debt'; b.setCredits(4000); b.save();
    const origRand = Math.random;
    Math.random = function () { return 0.01; }; // win
    if (M.openDebtDialog) M.openDebtDialog();
    await wait(200);
    const allin = document.getElementById('debtAllin');
    if (allin) allin.click();
    Math.random = origRand;
    await wait(400);
    say('after_allin_win credits=' + b.getCredits());
    await shot('debt-allin-win');

    // 梭哈 lose
    document.body.dataset.debtShown = '';
    b.getTower().day = 13; b.getTower().phase = 'debt'; b.setCredits(3000); b.save();
    Math.random = function () { return 0.99; };
    if (M.openDebtDialog) M.openDebtDialog();
    await wait(200);
    if (document.getElementById('debtAllin')) document.getElementById('debtAllin').click();
    Math.random = origRand;
    await wait(800);
    say('after_allin_lose phase=' + b.getTower().phase);
    await shot('debt-allin-lose');

    // persistence
    b.save();
    const raw = localStorage.getItem(M.SAVE_KEY);
    say('save_bytes=' + (raw ? raw.length : 0));

    say('AUTOTEST_OK');
    document.title = 'AUTOTEST_OK';
  }

  if (!sessionStorage.getItem('moyu_autotest_reloaded')) {
    sessionStorage.setItem('moyu_autotest_reloaded', '1');
    // clear once then reload
    for (let i = 0; i < 80; i++) {
      if (B()) break;
    }
    setTimeout(async function () {
      for (let i = 0; i < 100 && !B(); i++) await wait(50);
      if (B() && window.Moyu) {
        try { localStorage.removeItem(window.Moyu.SAVE_KEY); } catch (e) {}
      }
      location.reload();
    }, 200);
  } else {
    setTimeout(function () { run2().catch(function (e) { say('ERR ' + e); document.title = 'AUTOTEST_FAIL'; }); }, 300);
  }
})();
