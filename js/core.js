window.Moyu = window.Moyu || {};

(function (M) {
  M.SUITS = [
    { id: "s", symbol: "♠", color: "black" },
    { id: "h", symbol: "♥", color: "red" },
    { id: "d", symbol: "♦", color: "red" },
    { id: "c", symbol: "♣", color: "black" }
  ];
  M.RANK_LABEL = {
    14: "A", 13: "K", 12: "Q", 11: "J", 10: "10",
    9: "9", 8: "8", 7: "7", 6: "6", 5: "5", 4: "4", 3: "3", 2: "2"
  };
  M.PAY = [
    { id: "5k", abbr: "5.K.", name: "五条", mult: 200 },
    { id: "rs", abbr: "R.S.", name: "同花大顺", mult: 100 },
    { id: "sf", abbr: "S.F.", name: "同花顺", mult: 50 },
    { id: "4k", abbr: "4.K.", name: "四条", mult: 25 },
    { id: "fh", abbr: "F.H.", name: "葫芦", mult: 9 },
    { id: "fl", abbr: "F.L.", name: "同花", mult: 6 },
    { id: "st", abbr: "S.T.", name: "顺子", mult: 4 },
    { id: "3k", abbr: "3.K.", name: "三条", mult: 3 },
    { id: "2p", abbr: "2.P.", name: "两对", mult: 2 },
    { id: "1p", abbr: "1.P.", name: "一对", mult: 1 }
  ];
  M.BETS = [10, 20, 50, 100, 200, 500];
  M.SAVE_KEY = "moyu-cabinet-v1";
  M.RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
  /* 欧式轮盘顺时针顺序，0 在正上方 */
  M.ROU_ORDER = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
  M.rouAngle = function (n) {
    const i = Math.max(0, M.ROU_ORDER.indexOf(n));
    const slice = 360 / M.ROU_ORDER.length;
    return i * slice + slice / 2;
  };
  M.SLOT_SYMS = [
    { icon: "🍒", base: 1.75, w: 1 },
    { icon: "🍋", base: 1.25, w: 1 },
    { icon: "🍇", base: 0.75, w: 1 },
    { icon: "🍉", base: 0.25, w: 1 }
  ];
  M.PENG_MULTS = [1.111, 1.307, 1.634, 2.178, 3.112];
  M.PENG_FAIL = [0.10, 0.15, 0.20, 0.25, 0.30];
  M.SLOT_LINES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];

  M.randInt = function (n) {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return buf[0] % n;
  };

  M.shuffle = function (arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = M.randInt(i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  M.freshDeck = function (withJokers) {
    const deck = [];
    for (const suit of M.SUITS) {
      for (let rank = 2; rank <= 14; rank++) deck.push({ rank, suit: suit.id, wild: false });
    }
    if (withJokers) {
      deck.push({ rank: 0, suit: "j", wild: true, joker: "small" });
      deck.push({ rank: 0, suit: "j", wild: true, joker: "big" });
    }
    return M.shuffle(deck);
  };

  M.money = function (n) {
    n = Math.max(0, Number(n) || 0);
    if (!isFinite(n)) return "0";
    if (n < 1000) return String(Math.floor(n + 1e-9));
    const units = [
      { v: 1e9, s: "B" },
      { v: 1e6, s: "M" },
      { v: 1e3, s: "K" }
    ];
    for (let i = 0; i < units.length; i++) {
      const u = units[i];
      if (n >= u.v) {
        const x = n / u.v;
        let t = String(Number(x.toPrecision(4)));
        if (/e/i.test(t)) t = x.toFixed(3).replace(/\.?0+$/, "");
        return t + u.s;
      }
    }
    return String(Math.floor(n));
  };

  M.validCard = function (c) {
    return !!c && (c.wild === true || (typeof c.rank === "number" && typeof c.suit === "string"));
  };

  M.handValue = function (cards) {
    let total = 0;
    let aces = 0;
    for (const c of cards) {
      if (c.rank === 14) { aces += 1; total += 11; }
      else if (c.rank >= 11) total += 10;
      else total += c.rank;
    }
    while (total > 21 && aces > 0) { total -= 10; aces -= 1; }
    return total;
  };

  M.isBlackjack = function (cards) {
    return cards.length === 2 && M.handValue(cards) === 21;
  };

  M.bacPoint = function (cards) {
    let t = 0;
    for (const c of cards) {
      if (c.rank === 14) t += 1;
      else if (c.rank >= 10) t += 0;
      else t += c.rank;
    }
    return t % 10;
  };

  M.faceBac = function (c) {
    if (c.rank === 14) return 1;
    if (c.rank >= 10) return 0;
    return c.rank;
  };

  M.cardHTML = function (card, i, bare, held) {
    if (card.wild) {
      const big = card.joker === "big";
      return `<div class="slot${held ? " held" : ""}">
        <button type="button" class="card joker ${big ? "big" : "small"}" data-i="${i}">
          <span class="corner tl"><b>JOKER</b></span>
          <span class="center">${big ? "大王" : "小王"}</span>
          <span class="corner br"><b>JOKER</b></span>
        </button>${bare ? "" : '<span class="tag">HOLD</span>'}</div>`;
    }
    const suit = M.SUITS.find((s) => s.id === card.suit);
    const label = M.RANK_LABEL[card.rank];
    return `<div class="slot${held ? " held" : ""}">
      <button type="button" class="card ${suit.color}" data-i="${i}">
        <span class="corner tl"><b>${label}</b><i>${suit.symbol}</i></span>
        <span class="center">${suit.symbol}</span>
        <span class="corner br"><b>${label}</b><i>${suit.symbol}</i></span>
      </button>${bare ? "" : '<span class="tag">HOLD</span>'}</div>`;
  };

  M.backs = function (n) {
    return Array.from({ length: n }, () => '<div class="slot"><div class="card back"></div></div>').join("");
  };

  M.pickSlot = function () {
    if (M.Engine && M.Engine.pickSlotSym) return M.Engine.pickSlotSym().icon;
    const total = M.SLOT_SYMS.reduce((s, x) => s + x.w, 0);
    let r = M.randInt(total);
    for (const s of M.SLOT_SYMS) {
      if (r < s.w) return s.icon;
      r -= s.w;
    }
    return M.SLOT_SYMS[0].icon;
  };

  M.slotBase = function (icon) {
    const hit = M.SLOT_SYMS.find((s) => s.icon === icon);
    return hit ? hit.base : 0.34;
  };

  M.slotsEvaluate = function (grid) {
    if (M.Engine && M.Engine.slotsEvaluate) {
      const ev = M.Engine.slotsEvaluate(grid);
      const cells = new Set();
      (ev.lines || []).forEach((line) => line.forEach((i) => cells.add(i)));
      return { mult: ev.mult, cells: [...cells] };
    }
    return { mult: 0, cells: [] };
  };

  M.slotsPay = function (grid, stake) {
    const ev = M.slotsEvaluate(grid);
    return { win: Math.floor(stake * ev.mult), mult: ev.mult, cells: ev.cells };
  };

  M.crashAt = function () {
    if (M.Engine && M.Engine.crashAt) return M.Engine.crashAt();
    const u = Math.max(0.01, (M.randInt(10000) + 1) / 10000);
    return Math.max(1.15, Math.min(20, Math.floor((1.0 / u) * 100) / 100));
  };

  M.bacThird = function (player, banker, deck) {
    const p0 = M.bacPoint(player);
    const b0 = M.bacPoint(banker);
    if (p0 >= 8 || b0 >= 8) return;
    let third = null;
    if (p0 <= 5) {
      third = deck.pop();
      player.push(third);
    }
    const b = M.bacPoint(banker);
    const pt = third == null ? null : M.faceBac(third);
    let draw = false;
    if (third == null) draw = b <= 5;
    else if (b <= 2) draw = true;
    else if (b === 3) draw = pt !== 8;
    else if (b === 4) draw = pt >= 2 && pt <= 7;
    else if (b === 5) draw = pt >= 4 && pt <= 7;
    else if (b === 6) draw = pt === 6 || pt === 7;
    if (draw) banker.push(deck.pop());
  };

  M.evaluateHand = function (cards) {
    if (!cards || cards.length !== 5) return { id: null, mult: 0, title: "未中奖", abbr: "" };
    const wilds = cards.filter((c) => c.wild).length;
    const naturals = cards.filter((c) => !c.wild);
    const counts = {};
    for (const c of naturals) counts[c.rank] = (counts[c.rank] || 0) + 1;
    const sorted = Object.values(counts).sort((a, b) => b - a);
    const c1 = sorted[0] || 0;
    const c2 = sorted[1] || 0;
    const unique = Object.keys(counts).map(Number);
    const distinct = unique.length === naturals.length;
    const same = naturals.length > 0 && naturals.every((c) => c.suit === naturals[0].suit);
    const windows = [];
    // Ace always low (article): A-2-3-4-5 and 2..9TJQK only — no T-J-Q-K-A as straight
    for (let h = 6; h <= 13; h++) windows.push([0, 1, 2, 3, 4].map((k) => h - k));
    windows.push([14, 5, 4, 3, 2]);
    const fits = (w) => {
      if (!distinct) return false;
      const set = new Set(w);
      if (unique.some((r) => !set.has(r))) return false;
      return 5 - unique.length <= wilds;
    };
    let id = null;
    if (unique.length === 1 && c1 >= 1 && c1 + wilds >= 5) id = "5k";
    else if (same && fits([14, 13, 12, 11, 10])) id = "rs";
    else if (same && windows.some(fits)) id = "sf";
    else if (c1 >= 1 && c1 + wilds >= 4) id = "4k";
    else if ((() => {
      for (let w1 = 0; w1 <= wilds; w1++) if (c1 + w1 >= 3 && c2 + (wilds - w1) >= 2) return true;
      return false;
    })()) id = "fh";
    else if (same) id = "fl";
    else if (windows.some(fits)) id = "st";
    else if (c1 >= 1 && c1 + wilds >= 3) id = "3k";
    else if (wilds === 0 && c1 === 2 && c2 === 2) id = "2p";
    else {
      let best = 0;
      for (const [r, n] of Object.entries(counts)) if (n >= 2) best = Math.max(best, +r);
      if (wilds >= 1 && unique.length) best = Math.max(best, ...unique);
      if (best >= 2) id = "1p";
    }
    if (!id) return { id: null, mult: 0, title: "未中奖", abbr: "" };
    const row = M.PAY.find((p) => p.id === id);
    let detail = "";
    if (["5k", "4k", "3k", "1p"].includes(id)) {
      let bestR = 0, bestC = -1;
      for (const [r, n] of Object.entries(counts)) {
        const rank = +r;
        if (n > bestC || (n === bestC && rank > bestR)) { bestC = n; bestR = rank; }
      }
      detail = M.RANK_LABEL[bestR];
    } else if (id === "2p") {
      detail = Object.entries(counts).filter(([, n]) => n >= 2).map(([r]) => +r).sort((a, b) => b - a).map((r) => M.RANK_LABEL[r]).join(" · ");
    }
    let title = row.name;
    if (id === "1p") title = "一对 " + detail;
    else if (detail) title = row.name + " " + detail;
    return { id, mult: row.mult, abbr: row.abbr, title };
  };

  M.doubleSide = function (card) {
    if (card.wild) return "joker";
    if (card.rank === 7) return "tie";
    if (card.rank >= 8 && card.rank <= 13) return "high";
    return "low";
  };

  
  /* ===== day / floor (网页版方案 · 第一步) ===== */
  M.START_BANKROLL = 1000;
  M.DAY_TIME_MS = 5 * 60 * 1000;
  M.CASINO_DAYS = 12;
  M.DEBT_DAY = 13;
  M.FLOOR_RATIO = { 1: 0.20, 2: 0.30, 3: 0.40, 4: 0.50 };
  M.FLOOR_MIN_BET = { 1: 0.05, 2: 0.08, 3: 0.10, 4: 0.15 };
  M.DAY_TABLE_COUNT = { 1: 5, 2: 5, 3: 5, 4: 5 };
  M.FLOOR_START_CHIPS = M.START_BANKROLL;
  M.FLOOR_TIME_MS = M.DAY_TIME_MS;
  M.ITEM_CARRY_MAX = 10;
  M.SHOP_OFFER_COUNT = 5;
  M.COSM_OFFER_COUNT = 5;
  M.floorOfDay = function (day) {
    const d = Math.max(1, Math.floor(day || 1));
    if (d >= 10) return 4;
    if (d >= 7) return 3;
    if (d >= 4) return 2;
    return 1;
  };
  M.quotaRatio = function (floor) {
    return M.FLOOR_RATIO[Math.max(1, Math.min(4, floor))] || 0.2;
  };
  M.minBetRatio = function (floor) {
    return M.FLOOR_MIN_BET[Math.max(1, Math.min(4, floor))] || 0.05;
  };
  M.dayQuota = function (entryBankroll, floor) {
    const base = Math.max(0, Math.floor(entryBankroll || 0));
    return Math.max(1, Math.ceil(base * (1 + M.quotaRatio(floor))));
  };
  M.minBetAmount = function (bankroll, floor) {
    const b = Math.max(0, Math.floor(bankroll || 0));
    return Math.max(1, Math.ceil(b * M.minBetRatio(floor)));
  };
  /** +3，每超出配额 10% 再 +1，额外最多 +5 */
  M.dayTickets = function (credits, quota) {
    const c = Math.max(0, credits || 0);
    const q = Math.max(1, quota || 1);
    if (c < q) return 0;
    const extra = Math.min(5, Math.floor(((c - q) / q) / 0.1));
    return 3 + extra;
  };
  M.floorTarget = function (n) {
    const floor = Math.max(1, Math.floor(n || 1));
    return 1600 + (floor - 1) * 700;
  };
  M.floorTickets = function (remainingChips, floor) {
    return Math.floor(Math.max(0, remainingChips) / 200) + Math.max(1, Math.floor(floor || 1));
  };
  M.clampBet = function (amount, bankroll, floor) {
    const bal = Math.max(0, Math.floor(bankroll || 0));
    if (bal <= 0) return 0;
    const minB = Math.min(bal, M.minBetAmount(bal, floor));
    let n = Math.max(0, Math.floor(amount || 0));
    if (n < minB) n = minB;
    if (n > bal) n = bal;
    return n;
  };
  M.betQuarter = function (bankroll, floor) {
    const bal = Math.max(0, Math.floor(bankroll || 0));
    const minB = M.minBetAmount(bal, floor);
    return M.clampBet(Math.max(minB, Math.floor(bal / 4)), bal, floor);
  };
  M.betHalf = function (bankroll, floor) {
    const bal = Math.max(0, Math.floor(bankroll || 0));
    const minB = M.minBetAmount(bal, floor);
    return M.clampBet(Math.max(minB, Math.floor(bal / 2)), bal, floor);
  };
  M.betAllIn = function (bankroll, floor) {
    const bal = Math.max(0, Math.floor(bankroll || 0));
    return M.clampBet(bal, bal, floor);
  };

  M.ITEMS = [
    { id: "angel", name: "天使之轮", price: 3, tip: "输后可转一次，65% 拿回本次亏损", kind: "reactive" },
    { id: "devil", name: "恶魔之轮", price: 3, tip: "赢后可转一次，65% 再拿 2 倍利润，35% 丢掉利润", kind: "reactive" },
    { id: "drink", name: "饮料", price: 4, tip: "短时间里利润 ×2", kind: "active" },
    { id: "golden", name: "黄金筹码", price: 4, tip: "下一注按当前最高注免费打", kind: "active" },
    { id: "shock", name: "电击器", price: 4, tip: "本层这张桌子的最高注变为 2 倍", kind: "active" },
    { id: "insurance", name: "保险", price: 5, tip: "本层每次输掉退回注码的 25%", kind: "active" },
    { id: "confidence", name: "赌徒自信", price: 5, tip: "本层利润 ×1.5，可与饮料叠成 ×3", kind: "active" },
    { id: "timemachine", name: "时光机", price: 6, tip: "倒回本层最近一小段的筹码和倒计时（最贵）", kind: "active" }
  ];
  M.itemById = function (id) {
    return M.ITEMS.find((it) => it.id === id) || null;
  };
  M.pickShopOffer = function () {
    const pool = M.ITEMS.map((it) => it.id);
    const out = [];
    while (out.length < M.SHOP_OFFER_COUNT && pool.length) {
      const i = M.randInt(pool.length);
      out.push(pool.splice(i, 1)[0]);
    }
    return out;
  };

  M.cardName = function (card) {
    if (card.wild) return card.joker === "big" ? "大王" : "小王";
    const suit = M.SUITS.find((s) => s.id === card.suit);
    return suit.symbol + M.RANK_LABEL[card.rank];
  };
  M.DEBT_ALLIN_WIN_P = 0.45;
  M.SHREDDER_BUYBACK = { eye: 8, mouth: 6, legs: 12 };
  M.CHALLENGE_TICKET_BASE = 2;
})(window.Moyu);
