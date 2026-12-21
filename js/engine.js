window.Moyu = window.Moyu || {};
(function (M) {
  M.Engine = M.Engine || {};
  const E = M.Engine;

  function rnd() {
    if (typeof M.randInt === "function") return M.randInt(1000000) / 1000000;
    return Math.random();
  }
  function randInt(n) {
    if (typeof M.randInt === "function") return M.randInt(n);
    return Math.floor(Math.random() * n);
  }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }

  /* PRNG guards */
  E.guards = { crashLastWasInstant: false, penguinSkipStep1: false, dragonSkipFloor1: false };

  /* ===== Roulette — European single-zero, RTP 97.30% (copied) ===== */
  E.rouletteSpin = function () {
    return randInt(37);
  };
  E.rouletteSettle = function (side, n) {
    if (side === "zero") return n === 0 ? 36 : 0;
    if (n === 0) return 0;
    const red = M.RED && M.RED.has ? M.RED.has(n) : [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36].indexOf(n) >= 0;
    if (side === "red") return red ? 2 : 0;
    if (side === "black") return !red ? 2 : 0;
    if (side === "odd") return (n % 2 === 1) ? 2 : 0;
    if (side === "even") return (n % 2 === 0) ? 2 : 0;
    if (side === "low") return (n >= 1 && n <= 18) ? 2 : 0;
    if (side === "high") return (n >= 19 && n <= 36) ? 2 : 0;
    return 0;
  };

  /* ===== Lucky / Prize wheel — 20 equal segments, EV 1.0 (copied) ===== */
  E.LUCKY_SEGMENTS = [
    { mult: 5, label: "5x" },
    { mult: 3, label: "3x" }, { mult: 3, label: "3x" },
    { mult: 2, label: "2x" }, { mult: 2, label: "2x" },
    { mult: 0.5, label: "0.5x" }, { mult: 0.5, label: "0.5x" }, { mult: 0.5, label: "0.5x" },
    { mult: 0.25, label: "0.25x" }, { mult: 0.25, label: "0.25x" }, { mult: 0.25, label: "0.25x" }, { mult: 0.25, label: "0.25x" },
    { mult: 0.1, label: "0.1x" }, { mult: 0.1, label: "0.1x" }, { mult: 0.1, label: "0.1x" }, { mult: 0.1, label: "0.1x" }, { mult: 0.1, label: "0.1x" },
    { mult: 0, label: "0x" },
    { mult: -1, label: "再转" }, { mult: -1, label: "再转" }
  ];
  E.luckySpinOnce = function () {
    return E.LUCKY_SEGMENTS[randInt(E.LUCKY_SEGMENTS.length)];
  };
  /** Spin Again re-rolls; expected return 1.0. tier ignored (copied wheel, not old tier model). */
  E.luckySettle = function (tier) {
    for (let guard = 0; guard < 40; guard++) {
      const seg = E.luckySpinOnce();
      if (seg.mult >= 0) return seg.mult;
    }
    return 1;
  };

  /* ===== Duck race — 4x all; left-lane bias (copied, corrected names) ===== */
  E.DUCKS = [
    { id: "faruk", name: "法鲁克", lane: 1, p: 0.337, mult: 4 },
    { id: "erlaf", name: "厄拉夫", lane: 2, p: 0.274, mult: 4 },
    { id: "yarl", name: "亚尔", lane: 3, p: 0.204, mult: 4 },
    { id: "jabin", name: "贾宾", lane: 4, p: 0.186, mult: 4 }
  ];
  E.duckRace = function () {
    let r = rnd();
    for (let i = 0; i < E.DUCKS.length; i++) {
      r -= E.DUCKS[i].p;
      if (r <= 0) return E.DUCKS[i];
    }
    return E.DUCKS[E.DUCKS.length - 1];
  };
  E.duckSettle = function (pickId, winner) {
    const w = winner || E.duckRace();
    const pick = E.DUCKS.find(function (d) { return d.id === pickId; }) || E.DUCKS[0];
    return { winner: w, mult: w.id === pick.id ? pick.mult : 0 };
  };

  /* ===== Blackjack — BJ 2:1 → return 3x; player natural beats dealer; no split (copied) ===== */
  E.bjDeal = function () {
    const deck = M.freshDeck ? M.freshDeck(false) : [];
    return {
      deck: deck,
      player: [deck.pop(), deck.pop()],
      dealer: [deck.pop(), deck.pop()]
    };
  };
  E.BJ_WIN = 2;
  E.BJ_NATURAL = 3;
  E.bjRoundBasic = function () {
    const d = E.bjDeal();
    const playerBJ = M.isBlackjack(d.player);
    const dealerBJ = M.isBlackjack(d.dealer);
    if (playerBJ && dealerBJ) return { mult: E.BJ_NATURAL, kind: "bj_beats" };
    if (playerBJ) return { mult: E.BJ_NATURAL, kind: "bj" };
    if (dealerBJ) return { mult: 0, kind: "dealer_bj" };
    while (M.handValue(d.player) < 17 && d.deck.length) d.player.push(d.deck.pop());
    const pv = M.handValue(d.player);
    if (pv > 21) return { mult: 0, kind: "bust" };
    while (M.handValue(d.dealer) < 17 && d.deck.length) d.dealer.push(d.deck.pop());
    const dv = M.handValue(d.dealer);
    if (dv > 21) return { mult: E.BJ_WIN, kind: "dealer_bust" };
    if (pv > dv) return { mult: E.BJ_WIN, kind: "win" };
    if (pv < dv) return { mult: 0, kind: "lose" };
    return { mult: 1, kind: "push" };
  };

  /* ===== Slots — equal 4 symbols; lines/diamond/X/full; symbol factors (copied). Icons kept. ===== */
  E.SLOT_SYMS = [
    { icon: "🍒", factor: 1.75 },
    { icon: "🍋", factor: 1.25 },
    { icon: "🍇", factor: 0.75 },
    { icon: "🍉", factor: 0.25 }
  ];
  E.SLOT_LINES = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];
  E.SLOT_DIAMOND = [1, 3, 5, 7];
  E.SLOT_X = [0, 2, 4, 6, 8];
  E.SLOT_FULL = [0,1,2,3,4,5,6,7,8];
  E.pickSlotSym = function () {
    return E.SLOT_SYMS[randInt(E.SLOT_SYMS.length)];
  };
  E.slotsSpin = function () {
    const grid = [];
    for (let i = 0; i < 9; i++) grid.push(E.pickSlotSym().icon);
    return grid;
  };
  function sameIcons(grid, idxs) {
    const a = grid[idxs[0]];
    for (let i = 1; i < idxs.length; i++) if (grid[idxs[i]] !== a) return null;
    return a;
  }
  function factorOf(icon) {
    const sym = E.SLOT_SYMS.find(function (s) { return s.icon === icon; });
    return sym ? sym.factor : 1;
  }
  E.slotsEvaluate = function (grid) {
    let total = 0;
    const winning = [];
    function addPattern(idxs, base) {
      const icon = sameIcons(grid, idxs);
      if (!icon) return;
      total += base * factorOf(icon);
      winning.push(idxs.slice());
    }
    for (let li = 0; li < E.SLOT_LINES.length; li++) addPattern(E.SLOT_LINES[li], 2);
    addPattern(E.SLOT_DIAMOND, 5);
    addPattern(E.SLOT_X, 20);
    addPattern(E.SLOT_FULL, 59);
    return { mult: Math.round(total * 1000) / 1000, lines: winning };
  };

  /* ===== Street dice / craps (copied) ===== */
  E.diceRoll = function () {
    return 1 + randInt(6) + 1 + randInt(6);
  };
  E.streetDiceRound = function () {
    const first = E.diceRoll();
    if (first === 7 || first === 11) return { mult: 2, kind: "natural", rolls: [first] };
    if (first === 2 || first === 3 || first === 12) return { mult: 0, kind: "craps", rolls: [first] };
    const point = first;
    const rolls = [first];
    for (let i = 0; i < 3; i++) {
      const r = E.diceRoll();
      rolls.push(r);
      if (r === point) return { mult: 4, kind: "point", rolls: rolls };
      if (r === 7) return { mult: 0, kind: "seven_out", rolls: rolls };
    }
    return { mult: 1, kind: "refund", rolls: rolls };
  };

  /* ===== Penguin — fair martingale; fail rates inferred, mult = 1/cumSurvival ===== */
  E.PENG = (function () {
    const fail = [0.10, 0.15, 0.20, 0.25, 0.30];
    let surv = 1;
    return fail.map(function (f) {
      surv *= (1 - f);
      return { fail: f, mult: Math.round((1 / surv) * 1000) / 1000 };
    });
  })();
  E.penguinStep = function (stepIndex, forcePass) {
    if (forcePass) return { ok: true, mult: E.PENG[stepIndex].mult };
    if (rnd() < E.PENG[stepIndex].fail) return { ok: false, mult: 0 };
    return { ok: true, mult: E.PENG[stepIndex].mult };
  };
  E.penguinSafeRound = function () {
    let skip1 = E.guards.penguinSkipStep1;
    E.guards.penguinSkipStep1 = false;
    for (let i = 0; i < 3; i++) {
      const force = (i === 0 && skip1);
      const r = E.penguinStep(i, force);
      if (!r.ok) {
        if (i === 0) E.guards.penguinSkipStep1 = true;
        return 0;
      }
    }
    return E.PENG[2].mult;
  };

  /* ===== Crash — 15% instant crash; else 1/r clamped (copied) ===== */
  E.INSTANT_CRASH = 0.15;
  E.CRASH_MAX = 1000;
  E.crashAt = function () {
    if (rnd() < E.INSTANT_CRASH) {
      E.guards.crashLastWasInstant = true;
      return 1.0;
    }
    E.guards.crashLastWasInstant = false;
    const r = Math.max(1e-9, rnd());
    return clamp(1 / r, 1.001, E.CRASH_MAX);
  };
  E.crashSafeRound = function () {
    const at = E.crashAt();
    if (at < 1.50) return 0;
    return 1.50;
  };

  /* ===== Hi-Lo — mult = 1/P (copied formula; tiers keep UI) ===== */
  E.HILO = {
    wide: { p: 0.60 },
    half: { p: 0.50 },
    narrow: { p: 0.30 },
    tip: { p: 0.10 }
  };
  E.hiloSettle = function (tier, guessHigh) {
    const t = E.HILO[tier] || E.HILO.wide;
    const p = t.p;
    const hit = rnd() < p;
    const pointer = Math.round(rnd() * 1000) / 10;
    const mult = hit ? Math.round((1 / p) * 1000) / 1000 : 0;
    return { pointer: pointer, mult: mult };
  };

  /* ===== Keno — 16 pick / draw 4; fair scaled 1/P tiers (inferred) ===== */
  E.kenoDraw = function () {
    const pool = [];
    for (let i = 1; i <= 16; i++) pool.push(i);
    M.shuffle(pool);
    return pool.slice(0, 4).sort(function (a, b) { return a - b; });
  };
  function comb(n, k) {
    if (k < 0 || k > n) return 0;
    if (k === 0 || k === n) return 1;
    let r = 1;
    for (let i = 1; i <= k; i++) r = r * (n - k + i) / i;
    return Math.round(r);
  }
  E.kenoProbExact = function (picks, hits, drawn, total) {
    drawn = drawn || 4; total = total || 16;
    return comb(picks, hits) * comb(total - picks, drawn - hits) / comb(total, drawn);
  };
  E.kenoSettle = function (picks, draw) {
    draw = draw || E.kenoDraw();
    const set = {};
    draw.forEach(function (n) { set[n] = true; });
    let hits = 0;
    picks.forEach(function (n) { if (set[n]) hits++; });
    const n = picks.length;
    let mult = 0;
    if (n === 3) {
      // pay hits 2 and 3; scale so EV = P2*m2+P3*m3 = 1 with m_h = c/P(h), c=1/2
      if (hits === 2) mult = 0.5 / E.kenoProbExact(3, 2);
      else if (hits === 3) mult = 0.5 / E.kenoProbExact(3, 3);
    } else if (n === 6) {
      // pay hits 3 and 4; same fair split
      if (hits === 3) mult = 0.5 / E.kenoProbExact(6, 3);
      else if (hits === 4) mult = 0.5 / E.kenoProbExact(6, 4);
    }
    mult = Math.round(mult * 1000) / 1000;
    return { hits: hits, draw: draw, mult: mult };
  };

  /* ===== Plinko — 12 bins measured distribution (copied) ===== */
  E.PACH_MULTS = [24, 6, 2.8, 1.2, 0.5, 0.2, 0.2, 0.5, 1.2, 2.8, 6, 24];
  E.PACH_P = [0.0059, 0.0097, 0.0153, 0.0294, 0.0882, 0.3444, 0.3470, 0.0899, 0.0298, 0.0143, 0.0092, 0.0062];
  E.PACH_STUCK = 0.0108;
  E.pachinkoDrop = function () {
    let r = rnd();
    if (r < E.PACH_STUCK) return { bin: -1, mult: 0, stuck: true };
    r -= E.PACH_STUCK;
    // renormalize remaining over bin probs (they sum to 0.9892)
    for (let i = 0; i < E.PACH_P.length; i++) {
      r -= E.PACH_P[i];
      if (r <= 0) return { bin: i, mult: E.PACH_MULTS[i], stuck: false };
    }
    return { bin: 5, mult: E.PACH_MULTS[5], stuck: false };
  };

  /* ===== Money wheel — 37 segments (copied) ===== */
  E.MONEY = [
    { id: "green", segments: 14, mult: 2, name: "绿" },
    { id: "blue", segments: 10, mult: 3, name: "蓝" },
    { id: "red", segments: 8, mult: 5, name: "红" },
    { id: "orange", segments: 5, mult: 10, name: "橙" }
  ];
  E.moneyWheelSpin = function () {
    const slot = randInt(37);
    let acc = 0;
    for (let i = 0; i < E.MONEY.length; i++) {
      acc += E.MONEY[i].segments;
      if (slot < acc) return E.MONEY[i];
    }
    return E.MONEY[0];
  };
  E.moneyWheelSettle = function (colorId) {
    const hit = E.moneyWheelSpin();
    const pick = E.MONEY.find(function (c) { return c.id === colorId; }) || E.MONEY[0];
    return { hit: hit, mult: hit.id === pick.id ? pick.mult : 0 };
  };

  /* ===== Dragon tower — eyes/cells fail; mult = 1/cumSurvival (inferred from existing cells/eyes + article) ===== */
  E.DRAGON = (function () {
    const floors = [
      { cells: 10, eyes: 1 },
      { cells: 8, eyes: 2 },
      { cells: 5, eyes: 2 },
      { cells: 5, eyes: 3 }
    ];
    let surv = 1;
    return floors.map(function (f) {
      const fail = f.eyes / f.cells;
      surv *= (1 - fail);
      return {
        cells: f.cells,
        eyes: f.eyes,
        fail: fail,
        mult: Math.round((1 / surv) * 1000) / 1000
      };
    });
  })();
  E.dragonPick = function (floorIndex, forcePass) {
    if (forcePass) return { ok: true, mult: E.DRAGON[floorIndex].mult };
    if (rnd() < E.DRAGON[floorIndex].fail) return { ok: false, mult: 0 };
    return { ok: true, mult: E.DRAGON[floorIndex].mult };
  };
  E.dragonSafeRound = function () {
    let skip = E.guards.dragonSkipFloor1;
    E.guards.dragonSkipFloor1 = false;
    for (let i = 0; i < 2; i++) {
      const force = (i === 0 && skip);
      const r = E.dragonPick(i, force);
      if (!r.ok) {
        if (i === 0) E.guards.dragonSkipFloor1 = true;
        return 0;
      }
    }
    return E.DRAGON[1].mult;
  };

  /* ===== Mines — N=25, mult = Π 1/P(safe) (copied formula) ===== */
  E.minesBoard = function (mineCount) {
    const cells = [];
    for (let i = 0; i < 25; i++) cells.push(false);
    let left = mineCount;
    while (left > 0) {
      const i = randInt(25);
      if (!cells[i]) { cells[i] = true; left--; }
    }
    return cells;
  };
  E.minesMultiplier = function (mineCount, revealed) {
    if (revealed <= 0) return 1;
    const N = 25;
    const S = N - mineCount;
    let num = 1;
    for (let i = 0; i < revealed; i++) {
      const p = (S - i) / (N - i);
      if (p <= 0) return 0;
      num *= 1 / p;
    }
    return Math.round(num * 1000) / 1000;
  };
  E.MINES_SAFE_MULT = [0,0,0,0,0].map(function (_, i) { return E.minesMultiplier(3, i + 1); });
  E.MINES_RISK_MULT = [0,0,0].map(function (_, i) { return E.minesMultiplier(8, i + 1); });
  E.minesSafeRound = function () {
    const first = randInt(25);
    const mines = [];
    for (let i = 0; i < 25; i++) mines.push(false);
    let left = 3;
    while (left > 0) {
      const i = randInt(25);
      if (i !== first && !mines[i]) { mines[i] = true; left--; }
    }
    const remaining = [];
    for (let i = 0; i < 25; i++) if (i !== first) remaining.push(i);
    for (let i = remaining.length - 1; i > 0; i--) {
      const j = randInt(i + 1);
      const t = remaining[i]; remaining[i] = remaining[j]; remaining[j] = t;
    }
    let safe = 0;
    for (let k = 0; k < remaining.length && safe < 3; k++) {
      if (mines[remaining[k]]) return 0;
      safe++;
    }
    return E.minesMultiplier(3, 3);
  };

  /* ===== Baccarat — two cards each, no third; P/B 2x; tie bet 8x; P/B lose on tie (copied) ===== */
  E.BAC_BANKER = 2;
  E.BAC_PLAYER = 2;
  E.BAC_TIE = 8;
  E.bacRound = function (side) {
    const deck = M.freshDeck(false);
    const player = [deck.pop(), deck.pop()];
    const banker = [deck.pop(), deck.pop()];
    const p = M.bacPoint(player), b = M.bacPoint(banker);
    if (p === b) {
      if (side === "tie") return { mult: E.BAC_TIE, kind: "tie_win" };
      return { mult: 0, kind: "tie_lose" };
    }
    if (side === "tie") return { mult: 0, kind: "tie_lose" };
    if (side === "player") return { mult: p > b ? E.BAC_PLAYER : 0, kind: p > b ? "win" : "lose" };
    if (side === "banker") return { mult: b > p ? E.BAC_BANKER : 0, kind: b > p ? "win" : "lose" };
    return { mult: 0, kind: "bad" };
  };

  /* ===== Coin flip — fair 50/50 (copied) ===== */
  E.coinFlip = function () {
    return rnd() < 0.5 ? "heads" : "tails";
  };

  /* Video poker helper for autotest — uses M.evaluateHand */
  E.pokerDealHold = function () {
    const deck = M.freshDeck(true);
    const hand = [deck.pop(), deck.pop(), deck.pop(), deck.pop(), deck.pop()];
    const holds = [false, false, false, false, false];
    const ev0 = M.evaluateHand(hand);
    const wildIdx = []; const byRank = {};
    hand.forEach(function (c, i) {
      if (c.wild) wildIdx.push(i);
      else { if (!byRank[c.rank]) byRank[c.rank] = []; byRank[c.rank].push(i); }
    });
    const ranks = Object.keys(byRank).map(Number).sort(function (a, b) { return b - a; });
    function holdRank(r) { (byRank[r] || []).forEach(function (i) { holds[i] = true; }); }
    function holdWilds() { wildIdx.forEach(function (i) { holds[i] = true; }); }
    function holdAll() { for (let i = 0; i < 5; i++) holds[i] = true; }
    if (ev0.id === "rs" || ev0.id === "sf" || ev0.id === "fl" || ev0.id === "st" || ev0.id === "5k" || ev0.id === "4k" || ev0.id === "fh" || ev0.id === "2p" || ev0.id === "1p") {
      holdAll();
    } else if (ev0.id === "3k") {
      var best = 0, tripR = null;
      ranks.forEach(function (r) { if ((byRank[r] || []).length >= best) { best = byRank[r].length; tripR = r; } });
      if (best >= 2) holdRank(tripR); else if (ranks.length) holdRank(ranks[0]);
      holdWilds();
    } else if (ranks.length) {
      holdRank(ranks[0]);
      holdWilds();
    }
    for (let i = 0; i < 5; i++) if (!holds[i]) hand[i] = deck.pop();
    return (M.evaluateHand(hand).mult || 0);
  };

  E.DEBT_ALLIN_WIN_P = 0.45;
  E.SHREDDER_BUYBACK = { eye: 8, mouth: 6, legs: 12 };
  E.CHALLENGE_TICKETS = function (floor) { return 2 + Math.max(1, Math.floor(floor || 1)); };
})(window.Moyu);
