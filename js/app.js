(function () {
  const M = window.Moyu;
  const $ = (id) => document.getElementById(id);
  const PAGES = [
    { id: "poker", name: "同花顺" },
    { id: "bj", name: "21点" },
    { id: "bac", name: "百家乐" },
    { id: "crash", name: "炸火箭" },
    { id: "penguin", name: "企鹅过冰" },
    { id: "slots", name: "水果忍者" },
    { id: "roulette", name: "轮盘" }
  ].concat((M.GameKit && M.GameKit.NEW_PAGES) || []);

  let page = "poker";
  let credits = 1000;
  let best = 1000;
  let bet = 20;
  let muted = false;
  let flash = "";
  let busy = false;
  let audioCtx = null;

  let phase = "bet";
  let cards = null;
  let deck = [];
  let holds = [false, false, false, false, false];
  let pending = 0;
  let streak = 0;
  let hitId = null;
  let bannerText = "押好注，发五张牌";
  let bannerKind = "";
  let guessCard = null;

  let bj = { phase: "bet", deck: [], player: [], dealer: [], stake: 0, canDouble: false, hideHole: true, banner: "押好注，开一局", kind: "", result: "—" };
  let bac = { phase: "bet", side: null, player: [], banker: [], deck: [], banner: "选边下注，然后开牌", kind: "", result: "—" };
  let crash = { phase: "bet", stake: 0, mult: 1, at: 0, timer: null, banner: "押好注，起飞", kind: "" };
  let peng = { phase: "bet", stake: 0, step: 0, alive: true, jumping: false, banner: "押好注，让企鹅上路", kind: "" };
  let slots = { phase: "bet", grid: Array(9).fill("🍒"), mult: 0, banner: "押好注，拉一把", kind: "" };
  let rou = { phase: "bet", side: null, n: null, rot: 0, banner: "选好押法，转轮", kind: "", result: "—", timer: null };
  let xg = (M.GameKit && M.GameKit.defaultStates) ? M.GameKit.defaultStates() : {};
  let bodyParts = { eye: false, mouth: false, legs: false }; // shredder sold flags

  let meta = {
    unlocked: {},
    skin: "neon",
    stats: { bacTieLoss: 0, pageHops: [] },
    shop: { owned: {}, spentPts: 0 },
    mascot: { head: null, beard: null, body: null, face: null, prop: null, aura: null, color: "blue", mood: "idle" },
    shredder: { eye: false, mouth: false, legs: false }
  };
  let shopPreview = null;
  let shopSelected = null;
  const ACHIEVEMENTS = M.ACHIEVEMENTS;
  const SKINS = [
    { id: "neon", name: "霓虹默认", need: 0, tip: "出厂配色" },
    { id: "wood", name: "复古木纹", need: 3, tip: "解锁 3 个成就" },
    { id: "glitch", name: "故障风", need: 8, tip: "解锁 8 个成就" }
  ];
  const BODY_COLORS = [
    { id: "red", name: "红", tip: "活力番茄红" },
    { id: "orange", name: "橙", tip: "摸鱼暖橙" },
    { id: "yellow", name: "黄", tip: "香蕉醒目黄" },
    { id: "green", name: "绿", tip: "值班绿灯绿" },
    { id: "blue", name: "蓝", tip: "出厂默认蓝" },
    { id: "indigo", name: "靛", tip: "深夜靛蓝" },
    { id: "purple", name: "紫", tip: "离谱葡萄紫" }
  ];
  const SLOT_LABEL = { head: "头部", beard: "胡子", body: "身体", face: "脸", prop: "道具", aura: "特效", color: "颜色" };
  const SHOP_ITEMS = [
    { id: "hat_top", name: "庄家礼仪帽", slot: "head", price: 15, tip: "黑礼帽，假装很专业" },
    { id: "hat_bunny", name: "老板来了兔耳", slot: "head", price: 20, tip: "老板一来就竖起来" },
    { id: "hat_crown", name: "破产国王", slot: "head", price: 25, tip: "歪皇冠，气场全开" },
    { id: "hat_cone", name: "路障锥桶", slot: "head", price: 18, tip: "PVZ 同款路障，稳如老僵尸" },
    { id: "hat_propeller", name: "竹蜻蜓小帽", slot: "head", price: 16, tip: "转起来好像能飞" },
    { id: "hat_egg", name: "太阳煎蛋", slot: "head", price: 14, tip: "早餐顶在头上" },
    { id: "hat_plunger", name: "马桶搋子", slot: "head", price: 18, tip: "疏通灵感专用" },
    { id: "hat_noodle", name: "泡面爆炸头", slot: "head", price: 20, tip: "加班续命发型" },
    { id: "hair_mohawk", name: "朋克莫西干", slot: "head", price: 16, tip: "柜面炸街" },
    { id: "hair_afro", name: "爆炸头", slot: "head", price: 18, tip: "体积即正义" },
    { id: "hair_bowl", name: "乖乖西瓜皮", slot: "head", price: 12, tip: "看起来很好管" },
    { id: "hair_ponytail", name: "元气高马尾", slot: "head", price: 15, tip: "甩一下更精神" },
    { id: "face_stache", name: "薯片式卷须", slot: "beard", price: 12, tip: "假胡子加持" },
    { id: "beard_handlebar", name: "绅士八字胡", slot: "beard", price: 14, tip: "翘起来才算数" },
    { id: "beard_full", name: "络腮大胡子", slot: "beard", price: 16, tip: "下巴也要存在感" },
    { id: "beard_goatee", name: "山羊胡", slot: "beard", price: 12, tip: "精致一小撮" },
    { id: "beard_santa", name: "圣诞老人白须", slot: "beard", price: 20, tip: "摸鱼也要过节" },
    { id: "beard_braid", name: "双辫长须", slot: "beard", price: 18, tip: "胡子也能扎小辫" },
    { id: "beard_fu", name: "关公长髯", slot: "beard", price: 22, tip: "气场拉满" },
    { id: "body_suit", name: "西装革履", slot: "body", price: 22, tip: "假装去开会" },
    { id: "body_hoodie", name: "摸鱼连帽卫衣", slot: "body", price: 18, tip: "工位隐身衣" },
    { id: "body_cape", name: "超人小披风", slot: "body", price: 25, tip: "拯救下班的人" },
    { id: "body_hawaiian", name: "夏威夷花衬衫", slot: "body", price: 16, tip: "心已经在海边" },
    { id: "body_overalls", name: "工地背带裤", slot: "body", price: 18, tip: "修机台专用" },
    { id: "body_scarf", name: "暖冬红围巾", slot: "body", price: 14, tip: "柜面也要保暖" },
    { id: "face_3d", name: "立体幻觉", slot: "face", price: 18, tip: "红蓝眼镜看世界", group: "other" },
    { id: "face_x", name: "今日已寄", slot: "face", price: 10, tip: "偶尔眼睛变 X", group: "other" },
    { id: "prop_saw", name: "桌下电锯", slot: "prop", price: 30, tip: "纯装饰，不动真格", group: "other" },
    { id: "aura_cash", name: "钞能力场", slot: "aura", price: 22, tip: "假钞粒子飘飘", group: "other" }
  ];

  /* ===== tower climb ===== */
  let tickets = 0;
  let itemCart = [];
  let cosmCart = [];
  let tower = defaultTower();
  let towerTicker = null;
  let towerLastTick = 0;
  let towerHistStamp = 0;

  function defaultTower() {
    return {
      day: 1,
      floor: 1,
      phase: "lobby",
      timeLeftMs: M.DAY_TIME_MS,
      entryBankroll: M.START_BANKROLL,
      quota: M.dayQuota(M.START_BANKROLL, 1),
      dayTables: [],
      playedGames: {},
      inventory: [],
      shopOffer: [],
      cosmOffer: [],
      shopRefreshed: false,
      shopMandatory: true,
      buffs: emptyBuffs(),
      lastBet: null,
      lastResult: null,
      pendingOffer: null,
      history: [],
      floorStartedAt: 0,
      targetReached: false,
      winStreak: 0,
      challenge: null,
      challengeAccepted: false,
      inGame: false,
      quarterWinStreak: 0,
      bossWithdrawn: false,
      openingDone: false
    };
  }
  const FLOOR_CHALLENGES = [
    { id: "crash_3x", text: "炸火箭收下 ≥1.5x", goal: 1 },
    { id: "peng_3x", text: "企鹅走到 1.90x 并收下", goal: 1 },
    { id: "poker_take", text: "同花顺成功收下奖金", goal: 1 },
    { id: "bj_win", text: "21 点赢一局", goal: 1 },
    { id: "bac_win", text: "百家乐押中一次", goal: 1 },
    { id: "rou_win", text: "轮盘押中一次", goal: 1 },
    { id: "slots_2x", text: "水果忍者一局 ≥2x", goal: 1 },
    { id: "win_streak_3", text: "本层连续赢 3 局", goal: 3 }
  ];
  function challengeReward(floor) {
    if (M.Engine && M.Engine.CHALLENGE_TICKETS) return M.Engine.CHALLENGE_TICKETS(floor);
    return 2 + Math.max(1, Math.floor(floor || 1));
  }
  function pickFloorChallenge(excludeId) {
    const pool = FLOOR_CHALLENGES.filter((c) => c.id !== excludeId);
    const hit = pool[M.randInt(pool.length)] || FLOOR_CHALLENGES[0];
    return {
      id: hit.id,
      text: hit.text,
      goal: hit.goal,
      progress: 0,
      done: false,
      rewarded: false,
      reward: challengeReward(tower.floor)
    };
  }
  function ensureChallenge() {
    if (!tower.challenge || !FLOOR_CHALLENGES.some((c) => c.id === tower.challenge.id)) {
      tower.challenge = pickFloorChallenge();
    }
    if (typeof tower.challenge.reward !== "number") tower.challenge.reward = challengeReward(tower.floor);
    if (typeof tower.challenge.progress !== "number") tower.challenge.progress = 0;
    tower.challenge.done = !!tower.challenge.done;
    tower.challenge.rewarded = !!tower.challenge.rewarded;
  }
  function bumpChallenge(id, amount) {
    if (tower.phase !== "playing" || !tower.challengeAccepted) return;
    ensureChallenge();
    const ch = tower.challenge;
    if (!ch || ch.done || ch.id !== id) return;
    ch.progress = Math.min(ch.goal, (ch.progress || 0) + (amount || 1));
    if (ch.progress >= ch.goal) completeChallenge();
    else { renderTowerHud(); save(); }
  }
  function completeChallenge() {
    if (!tower.challengeAccepted) return;
    ensureChallenge();
    const ch = tower.challenge;
    if (!ch || ch.rewarded) return;
    ch.done = true;
    ch.progress = ch.goal;
    ch.rewarded = true;
    const gain = ch.reward || challengeReward(tower.floor);
    tickets += gain;
    if ($("achToast")) {
      const t = $("achToast");
      t.hidden = false;
      t.innerHTML = "<b>挑战完成</b><span>" + ch.text + " · +" + gain + " 点券</span>";
      clearTimeout(completeChallenge._t);
      completeChallenge._t = setTimeout(() => { t.hidden = true; }, 2600);
    }
    renderTowerHud();
    save();
  }
  function noteRoundOutcome(kind) {
    if (tower.phase !== "playing") return;
    if (kind === "win") {
      tower.winStreak = (tower.winStreak || 0) + 1;
      if (tower._lastStakeWasQuarter) {
        tower.quarterWinStreak = (tower.quarterWinStreak || 0) + 1;
        if (tower.quarterWinStreak >= 3) unlockAch("quarter_club");
      } else {
        tower.quarterWinStreak = 0;
      }
      ensureChallenge();
      if (tower.challengeAccepted && tower.challenge && tower.challenge.id === "win_streak_3" && !tower.challenge.done) {
        tower.challenge.progress = Math.min(tower.challenge.goal, tower.winStreak);
        if (tower.challenge.progress >= tower.challenge.goal) completeChallenge();
        else renderTowerHud();
      }
    } else if (kind === "loss") {
      tower.winStreak = 0;
      tower.quarterWinStreak = 0;
      if (tower.challengeAccepted && tower.challenge && tower.challenge.id === "win_streak_3" && !tower.challenge.done) {
        tower.challenge.progress = 0;
        renderTowerHud();
      }
    }
  }
  function emptyBuffs() {
    return {
      drinkUntil: 0,
      insurance: false,
      confidence: false,
      shockGame: null,
      goldenReady: false
    };
  }
  function ensureTower() {
    if (!tower || typeof tower !== "object") tower = defaultTower();
    if (!Array.isArray(tower.inventory)) tower.inventory = [];
    if (!Array.isArray(tower.shopOffer)) tower.shopOffer = [];
    if (!Array.isArray(tower.cosmOffer)) tower.cosmOffer = [];
    if (!tower.buffs || typeof tower.buffs !== "object") tower.buffs = emptyBuffs();
    if (!Array.isArray(tower.history)) tower.history = [];
    if (!Array.isArray(tower.dayTables)) tower.dayTables = [];
    if (!tower.playedGames || typeof tower.playedGames !== "object") tower.playedGames = {};
    tower.inventory = tower.inventory.filter((id) => !!M.itemById(id)).slice(0, M.ITEM_CARRY_MAX);
    tickets = Math.max(0, Math.floor(tickets || 0));
    if (tower.bossWithdrawn == null) tower.bossWithdrawn = false;
    tower.day = Math.max(1, Math.floor(tower.day || 1));
    tower.floor = M.floorOfDay(tower.day);
    if (typeof tower.entryBankroll !== "number" || tower.entryBankroll < 0) {
      tower.entryBankroll = Math.max(0, Math.floor(credits || M.START_BANKROLL));
    }
    if (typeof tower.quota !== "number" || tower.quota < 1) {
      tower.quota = M.dayQuota(tower.entryBankroll, tower.floor);
    }
    tower.targetReached = !!tower.targetReached;
    tower.winStreak = Math.max(0, Math.floor(tower.winStreak || 0));
    tower.quarterWinStreak = Math.max(0, Math.floor(tower.quarterWinStreak || 0));
    tower.inGame = !!tower.inGame;
    tower.challengeAccepted = !!tower.challengeAccepted;
    if (!["lobby", "shop", "playing", "failed", "burial", "debt", "left"].includes(tower.phase)) tower.phase = "lobby";
    ensureChallenge();
    if (!meta.shredder || typeof meta.shredder !== "object") meta.shredder = { eye: false, mouth: false, legs: false };
    bodyParts.eye = !!meta.shredder.eye;
    bodyParts.mouth = !!meta.shredder.mouth;
    bodyParts.legs = !!meta.shredder.legs;
  }
  function floorTargetNow() {
    ensureTower();
    return Math.max(1, Math.floor(tower.quota || M.dayQuota(tower.entryBankroll || credits, tower.floor || 1)));
  }
  function formatTimer(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m + ":" + String(r).padStart(2, "0");
  }
  function anyDialogOpen() {
    return [...document.querySelectorAll("dialog")].some((d) => d.open);
  }
  function towerShouldPause() {
    return tower.phase !== "playing" || anyDialogOpen() || !!tower.pendingOffer;
  }
  function effectiveBets() {
    const bets = M.BETS.slice();
    if (tower.buffs.shockGame && tower.buffs.shockGame === page) {
      const boosted = bets[bets.length - 1] * 2;
      if (!bets.includes(boosted)) bets.push(boosted);
    }
    return bets;
  }
  function maxBetAvailable() {
    ensureTower();
    if (tower.buffs.goldenReady) return Math.max(bet, M.betAllIn(Math.max(credits, bet), tower.floor || 1));
    return M.betAllIn(credits, tower.floor || 1);
  }
  function profitMult() {
    let m = 1;
    if (tower.buffs.confidence) m *= 1.5;
    if (tower.buffs.drinkUntil && Date.now() < tower.buffs.drinkUntil) m *= 2;
    return m;
  }
  function inventoryCount(id) {
    return tower.inventory.filter((x) => x === id).length;
  }
  function removeOneItem(id) {
    const i = tower.inventory.indexOf(id);
    if (i < 0) return false;
    tower.inventory.splice(i, 1);
    return true;
  }
  function noteHistory() {
    if (tower.phase !== "playing") return;
    const now = Date.now();
    tower.history.push({
      t: now,
      credits,
      timeLeftMs: tower.timeLeftMs,
      pending,
      phase,
      page
    });
    const cut = now - 60000;
    tower.history = tower.history.filter((h) => h.t >= cut);
  }
  function takeStake(amount) {
    amount = Math.max(0, Math.floor(amount || 0));
    if (!tower.buffs.goldenReady) noteStakePlaced(amount);
    if (tower.buffs.goldenReady) {
      amount = effectiveBets()[effectiveBets().length - 1];
      tower.buffs.goldenReady = false;
      tower.lastBet = { stake: amount, free: true, at: Date.now() };
      noteHistory();
      return amount;
    }
    if (amount <= 0 || credits < amount) return 0;
    credits -= amount;
    tower.lastBet = { stake: amount, free: false, at: Date.now() };
    noteHistory();
    return amount;
  }
  function awardPayout(stake, gross) {
    stake = Math.max(0, Math.floor(stake || 0));
    gross = Math.max(0, Math.floor(gross || 0));
    const free = !!(tower.lastBet && tower.lastBet.free && tower.lastBet.stake === stake);
    const rawProfit = Math.max(0, gross - stake);
    const mult = profitMult();
    const adjProfit = Math.floor(rawProfit * mult);
    let add;
    if (free) add = adjProfit;
    else if (gross < stake) add = gross;
    else add = stake + adjProfit;
    credits += add;
    if (credits > best) best = credits;
    tower.lastResult = { type: "win", stake, rawProfit, adjProfit, add, free, at: Date.now() };
    tower.pendingOffer = null;
    if (adjProfit > 0 && inventoryCount("devil") > 0) {
      tower.pendingOffer = { type: "devil", profit: adjProfit, stake };
    }
    noteHistory();
    if (adjProfit > 0) noteRoundOutcome("win");
    markTargetReached();
    return { add, adjProfit, rawProfit };
  }
  function noteLoss(stake) {
    stake = Math.max(0, Math.floor(stake || 0));
    const free = !!(tower.lastBet && tower.lastBet.free && tower.lastBet.stake === stake);
    let refund = 0;
    if (!free && tower.buffs.insurance && stake > 0) {
      refund = Math.floor(stake * 0.25);
      if (refund > 0) credits += refund;
    }
    const lossAmount = free ? 0 : Math.max(0, stake - refund);
    tower.lastResult = { type: "loss", stake, refund, lossAmount, free, at: Date.now() };
    tower.pendingOffer = null;
    if (!free && lossAmount > 0 && inventoryCount("angel") > 0) {
      tower.pendingOffer = { type: "angel", lossAmount, stake };
    }
    noteHistory();
    if (!free) noteRoundOutcome("loss");
    maybeFailBroke();
    markTargetReached();
  }
  function markTargetReached() {
    if (tower.phase !== "playing") return;
    if (credits >= floorTargetNow()) {
      if (!tower.targetReached) tower.targetReached = true;
      renderTowerHud();
      save();
    } else if (tower.targetReached) {
      tower.targetReached = false;
      renderTowerHud();
    }
  }
  function maybeClearFloor() {
    markTargetReached();
  }
  function maybeFailBroke() {
    if (tower.phase !== "playing") return;
    if (credits >= floorTargetNow()) return;
    if (tower.buffs.goldenReady) return;
    const minBet = M.minBetAmount(credits, tower.floor || 1);
    if (credits >= minBet) return;
    if (!pageDoneIdle()) return;
    failFloor("broke");
  }
  function pageDoneIdle() {
    return (page === "poker" && phase === "bet")
      || (page === "bj" && (bj.phase === "bet" || bj.phase === "done"))
      || (page === "bac" && (bac.phase === "bet" || bac.phase === "done"))
      || (page === "crash" && (crash.phase === "bet" || crash.phase === "done"))
      || (page === "penguin" && (peng.phase === "bet" || peng.phase === "done"))
      || (page === "slots" && (slots.phase === "bet" || slots.phase === "done"))
      || (page === "roulette" && (rou.phase === "bet" || rou.phase === "done"))
      || (M.GameKit && M.GameKit.isIdle(page, xg));
  }
  function clearFloor() {
    if (tower.phase !== "playing") return;
    if (credits < floorTargetNow()) return;
    const clearedDay = tower.day;
    const clearedFloor = tower.floor;
    const q = floorTargetNow();
    const gained = M.dayTickets(credits, q);
    tickets += gained;
    const bonusMsg = (tower.challenge && tower.challenge.rewarded) ? "（挑战奖励已入账）" : "";
    const timeLeft = tower.timeLeftMs;
    const accepted = !!tower.challengeAccepted;
    const playedIds = Object.keys(tower.playedGames || {});

    if (clearedDay === 1) unlockAch("day1_clear");
    if (clearedDay === 12) unlockAch("debt_eve");
    if (credits <= q * 1.02) unlockAch("quota_kiss");
    if (credits >= q * 2) unlockAch("double_quota");
    if (timeLeft < 30000) unlockAch("time_hero");
    if (!accepted) unlockAch("naked_shift");
    if (playedIds.length === 1) unlockAch("mono_gamer");
    if (credits >= 100000) unlockAch("hundred_k");

    tower.phase = "lobby";
    tower.shopMandatory = false;
    tower.shopRefreshed = false;
    tower.inventory = [];
    tower.buffs = emptyBuffs();
    tower.pendingOffer = null;
    tower.lastBet = null;
    tower.lastResult = null;
    tower.history = [];
    tower.targetReached = false;
    tower.winStreak = 0;
    tower.quarterWinStreak = 0;
    tower.playedGames = {};
    tower.day = clearedDay + 1;
    tower.floor = M.floorOfDay(tower.day);
    tower.challengeAccepted = false;
    tower.challenge = pickFloorChallenge(tower.challenge && tower.challenge.id);
    tower.shopOffer = M.pickShopOffer();
    tower.cosmOffer = [];
    tower.dayTables = [];
    rollCosmOffer(true);
    setPlayingUi(false);
    closeGamePopup();
    showLobby();
    if (tower.day >= M.DEBT_DAY) {
      tower.phase = "debt";
      tower.bossWithdrawn = false;
      showLobbyToast("第 12 天过关！+" + gained + " 点券" + bonusMsg + "。筹码 " + M.money(credits) + " 已保留。点出发进入 BOSS 房。");
    } else {
      showLobbyToast("第 " + clearedDay + " 天过关（" + clearedFloor + " 层）！+" + gained + " 点券" + bonusMsg + "。筹码留下，可补给后出发第 " + tower.day + " 天。");
    }
    save();
    render();
  }
  function failFloor(reason) {
    if (tower.phase !== "playing" && tower.phase !== "shop" && tower.phase !== "lobby" && !(tower.phase === "debt" && reason === "debt")) return;
    if ((tower.phase === "shop" || tower.phase === "lobby") && reason !== "manual") return;
    if (reason === "time" && credits >= floorTargetNow()) {
      clearFloor();
      return;
    }
    if (tower.phase === "burial") return;
    tower.phase = "burial";
    tower.inventory = [];
    tower.buffs = emptyBuffs();
    tower.pendingOffer = null;
    tower.lastBet = null;
    tower.lastResult = null;
    tower.history = [];
    tower.targetReached = false;
    tower.winStreak = 0;
    tower.quarterWinStreak = 0;
    tower.challengeAccepted = false;
    unlockAch("burial_tourist");
    setPlayingUi(false);
    const dlgBp = $("dlg-backpack");
    if (dlgBp && dlgBp.open) dlgBp.close();
    playBurialSequence(reason === "time" ? "time" : "broke");
  }
  function beginFloorPlay() {
    ensureTower();
    if (tower.day >= M.DEBT_DAY) {
      tower.phase = "debt";
      tower.bossWithdrawn = !!tower.bossWithdrawn;
      openBossRoom();
      return;
    }
    closeMapScenes();
    showGameFromLobby();
    if (credits < 1) credits = M.START_BANKROLL;
    if (credits > best) best = credits;
    tower.floor = M.floorOfDay(tower.day);
    tower.entryBankroll = Math.max(0, Math.floor(credits));
    tower.quota = M.dayQuota(tower.entryBankroll, tower.floor);
    tower.dayTables = M.pickDayTables(tower.floor);
    tower.playedGames = {};
    tower.phase = "playing";
    tower.inGame = true;
    tower.timeLeftMs = M.DAY_TIME_MS;
    tower.shopMandatory = false;
    tower.buffs = emptyBuffs();
    tower.pendingOffer = null;
    tower.lastBet = null;
    tower.lastResult = null;
    tower.history = [];
    tower.targetReached = false;
    tower.winStreak = 0;
    tower.quarterWinStreak = 0;
    if (!tower.challenge) tower.challenge = pickFloorChallenge();
    else {
      tower.challenge.progress = 0;
      tower.challenge.done = false;
      tower.challenge.rewarded = false;
      tower.challenge.reward = challengeReward(tower.floor);
    }
    tower.floorStartedAt = Date.now();
    if (tower.floor === 2) unlockAch("floor2_visa");
    if (tower.floor === 3) unlockAch("floor3_visa");
    if (tower.floor === 4) unlockAch("floor4_visa");
    if (credits >= 100000) unlockAch("hundred_k");
    setPlayingUi(true);
    towerHistStamp = 0;
    fillCasinoCabinets();
    if (M.GameKit && M.GameKit.defaultStates) xg = M.GameKit.defaultStates();
    phase = "bet"; cards = null; pending = 0; streak = 0; hitId = null; guessCard = null;
    bannerText = "第 " + tower.day + " 天 · " + tower.floor + " 层，配额 " + M.money(tower.quota);
    bannerKind = "";
    bj = { phase: "bet", deck: [], player: [], dealer: [], stake: 0, canDouble: false, hideHole: true, banner: "第 " + tower.day + " 天，押注开局", kind: "", result: "—" };
    bac = { phase: "bet", side: null, player: [], banker: [], deck: [], banner: "选边下注", kind: "", result: "—" };
    stopCrash();
    crash = { phase: "bet", stake: 0, mult: 1, at: 0, timer: null, banner: "押好注，起飞", kind: "" };
    peng = { phase: "bet", stake: 0, step: 0, alive: true, jumping: false, banner: "押好注，让企鹅上路", kind: "" };
    slots = { phase: "bet", grid: Array(9).fill("🍒"), mult: 0, banner: "押好注，拉一把", kind: "" };
    if (rou.timer) { clearTimeout(rou.timer); rou.timer = null; }
    rou = { phase: "bet", side: null, n: null, rot: rou.rot || 0, banner: "选好押法，转轮", kind: "", result: "—", timer: null };
    bet = M.betQuarter(credits, tower.floor);
    noteHistory();
    save();
    render();
  }
  function rollShopOffer(forceNew) {
    if (!forceNew && tower.shopOffer && tower.shopOffer.length === M.SHOP_OFFER_COUNT) return;
    tower.shopOffer = M.pickShopOffer();
  }
  function rollCosmOffer(forceNew) {
    ensureShopMeta();
    if (!forceNew && tower.cosmOffer && tower.cosmOffer.length === M.COSM_OFFER_COUNT) return;
    const pool = SHOP_ITEMS.map((it) => it.id);
    const out = [];
    while (out.length < M.COSM_OFFER_COUNT && pool.length) {
      const i = M.randInt(pool.length);
      out.push(pool.splice(i, 1)[0]);
    }
    tower.cosmOffer = out;
  }
  function lobbyIsShowing() {
    const lobby = $("lobby");
    return !!(lobby && !lobby.hidden);
  }
  function openItemShop(mandatory, hint) {
    ensureTower();
    hideBootSplash();
    if (tower.phase === "playing" && !lobbyIsShowing()) {
      openBackpack();
      return;
    }
    tower.shopMandatory = !!mandatory;
    if (!tower.shopOffer || !tower.shopOffer.length) rollShopOffer(false);
    else rollShopOffer(false);
    const scene = $("sceneItems");
    if (!scene) return;
    const hintEl = $("itemShopHint");
    if (hintEl) hintEl.textContent = hint || "买好道具后回到大地图，点轿车上车开爬。最多带 10 件。";
    const title = $("itemShopTitle");
    if (title) title.textContent = tower.floor <= 1 ? "出发前道具商店" : ("第 " + tower.floor + " 层前 · 道具商店");
    const lobby = $("lobby");
    if (lobby) lobby.hidden = true;
    scene.hidden = false;
    itemCart = [];
    const walker = $("itemShopWalker");
    if (walker) { walker.style.left = "18%"; walker.style.bottom = "22%"; }
    followCart("itemCart", 18, 22);
    syncItemWalkBean();
    renderItemShop();
    bindWalkMaps();
  }
  function refreshItemShop() {
    if (tower.shopRefreshed) return;
    tower.shopRefreshed = true;
    tower.shopOffer = M.pickShopOffer();
    itemCart = [];
    renderItemShop();
    save();
  }

  function gameAsk(message, withCancel) {
    return new Promise((resolve) => {
      let dlg = $("dlg-game-ask");
      if (!dlg) {
        dlg = document.createElement("dialog");
        dlg.id = "dlg-game-ask";
        dlg.className = "dlg-game-ask";
        document.body.appendChild(dlg);
      }
      dlg.innerHTML = '<p id="gameAskText"></p><div class="game-ask-actions"><button class="btn cyan" id="gameAskYes" type="button">确定</button><button class="btn gold" id="gameAskNo" type="button">取消</button></div>';
      const text = $("gameAskText");
      const yes = $("gameAskYes");
      const no = $("gameAskNo");
      text.textContent = message;
      no.hidden = !withCancel;
      const finish = (ok) => {
        yes.onclick = null;
        no.onclick = null;
        dlg.oncancel = null;
        if (dlg.open) dlg.close();
        resolve(ok);
      };
      yes.onclick = () => finish(true);
      no.onclick = () => finish(false);
      dlg.oncancel = (e) => { e.preventDefault(); finish(false); };
      if (dlg.open) dlg.close();
      if (dlg.showModal) dlg.showModal();
      else dlg.show();
    });
  }

  function returnItemFromCart(id) {
    const i = itemCart.indexOf(id);
    if (i < 0) return;
    itemCart.splice(i, 1);
    renderItemShop();
    showLobbyToast("已放回货架");
  }
  function pickItemToCart(id) {
    const it = M.itemById(id);
    if (!it) return;
    if (itemCart.indexOf(id) >= 0) {
      returnItemFromCart(id);
      return;
    }
    if (tower.inventory.length + itemCart.length >= M.ITEM_CARRY_MAX) {
      showLobbyToast("背包最多 " + M.ITEM_CARRY_MAX + " 件");
      return;
    }
    itemCart.push(id);
    shopPreview = "item:" + id;
    renderItemShop();
  }
  async function checkoutItemCart() {
    if (!itemCart.length) {
      showLobbyToast("推车是空的，先去台柱拿货");
      return;
    }
    let total = 0;
    const names = [];
    itemCart.forEach((id) => {
      const it = M.itemById(id);
      if (!it) return;
      total += it.price;
      names.push(it.name);
    });
    if (tickets < total) {
      await gameAsk("点券不够。需要 " + total + "，当前 " + tickets + "。", false);
      return;
    }
    if (!(await gameAsk("结账购买：" + names.join("、") + "（共 " + total + " 点券）？", true))) return;
    itemCart.forEach((id) => {
      if (tower.inventory.length >= M.ITEM_CARRY_MAX) return;
      const it = M.itemById(id);
      if (!it || tickets < it.price) return;
      tickets -= it.price;
      tower.inventory.push(id);
    });
    itemCart = [];
    renderItemShop();
    save();
    renderTowerHud();
    renderItemTray();
    showLobbyToast("结账完成");
  }
  function buyTowerItem(id) {
    pickItemToCart(id);
  }
  function renderItemShop() {
    ensureTower();
    if ($("itemTicketBal")) $("itemTicketBal").textContent = M.money(tickets);
    if ($("itemCarryCount")) $("itemCarryCount").textContent = String(tower.inventory.length);
    const shelf = $("itemShopShelf");
    if (shelf) {
      shelf.innerHTML = tower.shopOffer.map((id) => {
        const it = M.itemById(id);
        if (!it) return "";
        const taken = itemCart.indexOf(id) >= 0;
        const selected = shopPreview === ("item:" + it.id);
        return '<button type="button" class="shop-pedestal' + (selected ? " selected" : "") + (taken ? " taken" : "") + '" data-item-pick="' + it.id + '"' + (taken ? ' title="点一下放回货架"' : "") + '>' +
          '<div class="ped-item"><img src="sprites/item-' + it.id + '.png" alt="' + it.name + '"></div>' +
          '<div class="ped-stem"></div>' +
          '<div class="ped-base"></div>' +
          '<div class="name">' + it.name + '</div>' +
          '<span class="price-tag">' + it.price + " 点券</span>" +
          "</button>";
      }).join("");
    }
    renderCartBasket("item");
    const notice = $("itemNoticeText");
    if (notice) {
      if (shopPreview && String(shopPreview).indexOf("item:") === 0) {
        const it = M.itemById(String(shopPreview).slice(5));
        if (it) notice.textContent = it.name + "：" + it.tip;
      } else {
        notice.textContent = "点货架上的道具，这里会显示它的效果。";
      }
    }
    const owned = $("itemOwned");
    if (owned) {
      if (!tower.inventory.length) owned.innerHTML = '<span class="admin-hint">还没买道具</span>';
      else {
        const counts = {};
        tower.inventory.forEach((id) => { counts[id] = (counts[id] || 0) + 1; });
        owned.innerHTML = Object.keys(counts).map((id) => {
          const it = M.itemById(id);
          return '<span class="item-pill">' + (it ? it.name : id) + (counts[id] > 1 ? (" ×" + counts[id]) : "") + "</span>";
        }).join("");
      }
    }
    const ref = $("btnItemRefresh");
    if (ref) {
      ref.disabled = !!tower.shopRefreshed;
      ref.classList.toggle("ready", !tower.shopRefreshed);
      ref.classList.toggle("spent", !!tower.shopRefreshed);
      ref.title = tower.shopRefreshed ? "本轮已刷新" : "刷新货架";
    }
  }
  function renderTowerHud() {
    ensureTower();
    if ($("towerDay")) $("towerDay").textContent = String(Math.min(tower.day, M.DEBT_DAY));
    if ($("towerFloor")) $("towerFloor").textContent = String(tower.floor);
    if ($("towerTarget")) $("towerTarget").textContent = M.money(floorTargetNow());
    if ($("towerCredits")) $("towerCredits").textContent = M.money(credits);
    const scoreLine = $("towerScoreLine");
    if (scoreLine) {
      const reached = credits >= floorTargetNow();
      scoreLine.classList.toggle("short", !reached);
      scoreLine.classList.toggle("reached", reached);
    }
    if ($("towerTickets")) $("towerTickets").textContent = M.money(tickets);
    if ($("lobbyTickets")) $("lobbyTickets").textContent = M.money(tickets);
    const timer = $("towerTimer");
    if (timer) {
      timer.textContent = formatTimer(tower.timeLeftMs);
      timer.className = "casino-timer";
      if (towerShouldPause() && tower.phase === "playing") timer.classList.add("paused");
      if (tower.timeLeftMs <= 60000 && tower.phase === "playing") timer.classList.add("urgent");
    }
    syncMapChallengeBoard();
    const ch = tower.challenge;
    const chip = $("towerChallengeChip");
    const label = $("towerChallenge");
    const metaLine = $("towerChallengeMeta");
    if (label && ch) {
      if (!tower.challengeAccepted) {
        label.textContent = "未接取";
        if (metaLine) metaLine.textContent = "";
        if (chip) chip.classList.remove("done");
      } else {
        label.textContent = ch.done ? ("✓ " + ch.text) : ch.text;
        if (metaLine) {
          if (ch.done) metaLine.textContent = "已领 +" + (ch.reward || challengeReward(tower.floor));
          else metaLine.textContent = "进度 " + (ch.progress || 0) + "/" + ch.goal + " · 奖励 +" + (ch.reward || challengeReward(tower.floor));
        }
        if (chip) chip.classList.toggle("done", !!ch.done);
      }
    } else if (label && !ch) {
      label.textContent = "未接取";
      if (metaLine) metaLine.textContent = "";
    }
    const endBtn = $("btnEndFloor");
    if (endBtn) {
      const show = tower.phase === "playing" && credits >= floorTargetNow();
      endBtn.hidden = !show;
      endBtn.textContent = "今天收工";
      tower.targetReached = show;
    }
  }
  function renderItemTray() {
    const tray = $("itemTray");
    const offer = $("itemOffer");
    if (!tray) return;
    const pills = [];
    if (tower.phase === "playing") {
      const counts = {};
      tower.inventory.forEach((id) => { counts[id] = (counts[id] || 0) + 1; });
      Object.keys(counts).forEach((id) => {
        const it = M.itemById(id);
        if (!it) return;
        const active = it.kind === "active";
        pills.push(
          '<button type="button" class="item-pill" data-item-use="' + id + '"' +
          (active ? ' title="双击使用"' : ' title="被动，结算时触发"') + ">" +
          it.name + (counts[id] > 1 ? (" ×" + counts[id]) : "") +
          (active ? "<small>双击</small>" : "<small>被动</small>") + "</button>"
        );
      });
      if (tower.buffs.insurance) pills.push('<span class="item-pill buff">保险生效中</span>');
      if (tower.buffs.confidence) pills.push('<span class="item-pill buff">自信 +50% 利润</span>');
      if (tower.buffs.shockGame) {
        const nm = (PAGES.find((p) => p.id === tower.buffs.shockGame) || { name: tower.buffs.shockGame }).name;
        pills.push('<span class="item-pill buff">电击 · ' + nm + " 最高注×2</span>");
      }
      if (tower.buffs.goldenReady) pills.push('<span class="item-pill buff">黄金筹码待打出</span>');
      if (tower.buffs.drinkUntil && Date.now() < tower.buffs.drinkUntil) {
        const left = Math.max(0, Math.ceil((tower.buffs.drinkUntil - Date.now()) / 1000));
        pills.push('<span class="item-pill buff">饮料 ' + left + "s</span>");
      }
    }
    tray.innerHTML = pills.join("");
    if (offer) {
      if (tower.pendingOffer && tower.phase === "playing") {
        offer.hidden = false;
        const t = $("itemOfferText");
        if (tower.pendingOffer.type === "angel") {
          if (t) t.textContent = "天使之轮：65% 拿回亏损 " + M.money(tower.pendingOffer.lossAmount) + "。要转吗？";
        } else if (t) {
          t.textContent = "恶魔之轮：65% 再拿 " + M.money(tower.pendingOffer.profit * 2) + "，35% 丢掉利润 " + M.money(tower.pendingOffer.profit) + "。要转吗？";
        }
      } else {
        offer.hidden = true;
      }
    }
  }
  function activateItem(id) {
    if (tower.phase !== "playing" || busy) return;
    const it = M.itemById(id);
    if (!it || it.kind !== "active") return;
    if (!inventoryCount(id)) return;
    if (id === "drink") {
      if (bodyParts.mouth || (meta.shredder && meta.shredder.mouth)) {
        showLobbyToast("嘴卖了，喝不了饮料");
        return;
      }
      removeOneItem(id);
      tower.buffs.drinkUntil = Date.now() + 45000;
    } else if (id === "golden") {
      removeOneItem(id);
      tower.buffs.goldenReady = true;
    } else if (id === "shock") {
      removeOneItem(id);
      tower.buffs.shockGame = page;
    } else if (id === "insurance") {
      if (tower.buffs.insurance) return;
      removeOneItem(id);
      tower.buffs.insurance = true;
    } else if (id === "confidence") {
      if (tower.buffs.confidence) return;
      removeOneItem(id);
      tower.buffs.confidence = true;
    } else if (id === "timemachine") {
      removeOneItem(id);
      useTimeMachine();
    } else return;
    save();
    render();
  }
  function useTimeMachine() {
    const now = Date.now();
    const target = now - 45000;
    const started = tower.floorStartedAt || now;
    if (!tower.history.length || now - started <= 45000) {
      credits = Math.max(0, Math.floor(tower.entryBankroll || M.START_BANKROLL));
      tower.timeLeftMs = M.DAY_TIME_MS;
    } else {
      let snap = tower.history[0];
      for (let i = 0; i < tower.history.length; i++) {
        if (tower.history[i].t <= target) snap = tower.history[i];
      }
      credits = Math.max(0, Math.floor(snap.credits));
      tower.timeLeftMs = Math.min(M.FLOOR_TIME_MS, Math.max(0, Math.floor(snap.timeLeftMs)));
    }
    // cancel volatile rounds
    stopCrash();
    if (rou.timer) { clearTimeout(rou.timer); rou.timer = null; }
    phase = "bet"; pending = 0; cards = null;
    bj.phase = "bet"; bac.phase = "bet"; crash.phase = "bet"; peng.phase = "bet"; slots.phase = "bet"; rou.phase = "bet";
    tower.pendingOffer = null;
    tower.lastBet = null;
    tower.lastResult = null;
    if (credits > best) best = credits;
    noteHistory();
  }
  function resolveItemOffer(use) {
    const offer = tower.pendingOffer;
    tower.pendingOffer = null;
    if (!offer || !use) { renderItemTray(); return; }
    if (offer.type === "angel") {
      if (!removeOneItem("angel")) { render(); return; }
      if (M.randInt(100) < 65) {
        credits += offer.lossAmount;
        if (credits > best) best = credits;
        flash = "win";
      } else {
        flash = "lose";
      }
    } else if (offer.type === "devil") {
      if (!removeOneItem("devil")) { render(); return; }
      if (credits < offer.profit) { render(); return; }
      if (M.randInt(100) < 65) {
        credits += offer.profit * 2;
        if (credits > best) best = credits;
        flash = "win";
      } else {
        credits -= offer.profit;
        flash = "lose";
      }
    }
    noteHistory();
    maybeClearFloor();
    maybeFailBroke();
    save();
    render();
  }
  function setPlayingUi(on) {
    document.body.classList.toggle("is-playing", !!on);
    const bp = $("btnBackpack");
    if (bp) bp.hidden = !on;
  }
  function closeMapScenes() {
    const items = $("sceneItems");
    const cosm = $("sceneCosmetics");
    const casino = $("sceneCasino");
    const boss = $("sceneBoss");
    if (items) items.hidden = true;
    if (cosm) cosm.hidden = true;
    if (casino) casino.hidden = true;
    if (boss) boss.hidden = true;
  }
  function showLobbyToast(msg) {
    const t = $("lobbyToast");
    if (!t) return;
    t.hidden = false;
    t.textContent = msg;
    clearTimeout(showLobbyToast._t);
    showLobbyToast._t = setTimeout(() => { t.hidden = true; }, 4200);
  }
  function syncMapChallengeBoard() {
    ensureChallenge();
    const ch = tower.challenge;
    const text = $("mapChallengeText");
    const meta = $("mapChallengeMeta");
    const state = $("mapChallengeState");
    if (text && ch) text.textContent = ch.text;
    if (meta && ch) meta.textContent = "奖励 +" + (ch.reward || challengeReward(tower.floor));
    if (state) {
      state.textContent = tower.challengeAccepted ? "已接取" : "点击接取";
      state.classList.toggle("accepted", !!tower.challengeAccepted);
    }
  }
  function acceptMapChallenge() {
    if (tower.phase === "playing" || tower.phase === "burial") return;
    ensureChallenge();
    tower.challengeAccepted = true;
    if (tower.challenge) {
      tower.challenge.progress = 0;
      tower.challenge.done = false;
      tower.challenge.rewarded = false;
      tower.challenge.reward = challengeReward(tower.floor);
    }
    syncMapChallengeBoard();
    showLobbyToast("已接取挑战：" + (tower.challenge ? tower.challenge.text : "") + "（完成后 +" + challengeReward(tower.floor) + " 点券）");
    save();
  }
  function showLobby() {
    ensureTower();
    if (tower.phase !== "playing" && tower.phase !== "burial" && tower.phase !== "debt" && tower.phase !== "left") tower.phase = "lobby";
    closeMapScenes();
    const lobby = $("lobby");
    const stage = $("stage");
    const burial = $("burialScene");
    const casino = $("sceneCasino");
    const boss = $("sceneBoss");
    if (lobby) lobby.hidden = false;
    if (stage) stage.hidden = true;
    if (burial) burial.hidden = true;
    if (casino) casino.hidden = true;
    if (boss) boss.hidden = true;
    tower.inGame = false;
    setPlayingUi(false);
    const car = $("lobbyCar");
    if (car) {
      car.classList.remove("starting", "drive-off");
      car.disabled = false;
    }
    const lobbyWalker = $("lobbyWalker");
    if (lobbyWalker) {
      lobbyWalker.hidden = false;
      lobbyWalker.style.left = "18%";
      lobbyWalker.style.bottom = "24%";
      lobbyWalker.classList.remove("walking");
    }
    refreshLobbyBeans();
    syncMapChallengeBoard();
    renderTowerHud();
  }
  function showGameFromLobby() {
    hideBootSplash();
    closeMapScenes();
    const lobby = $("lobby");
    const stage = $("stage");
    const casino = $("sceneCasino");
    if (lobby) lobby.hidden = true;
    if (stage) stage.hidden = true;
    if (casino) casino.hidden = false;
    tower.inGame = true;
    fillCasinoCabinets();
    bindWalkMaps();
    refreshCasinoBeans();
    refreshMascot();
    renderTowerHud();
  }
  function openGamePopup(gameId) {
    if (tower.phase !== "playing") return;
    if (gameId) switchPage(gameId);
    const lobby = $("lobby");
    const casino = $("sceneCasino");
    const stage = $("stage");
    if (lobby) lobby.hidden = true;
    if (casino) casino.hidden = false;
    if (stage) stage.hidden = false;
    refreshMascot();
    render();
  }
  function closeGamePopup() {
    const stage = $("stage");
    const kp = $("dlg-keypad");
    const bp = $("dlg-backpack");
    if (stage) stage.hidden = true;
    if (kp && kp.open) kp.close();
    if (bp && bp.open) bp.close();
    if (tower.phase === "playing") {
      const casino = $("sceneCasino");
      if (casino) casino.hidden = false;
      refreshCasinoBeans();
      renderTowerHud();
    }
  }
  function refreshCasinoBeans() {
    ensureShopMeta();
    const look = equippedLook();
    const set = (id, src, show) => {
      const el = $(id);
      if (!el) return;
      if (!show || !src) { el.hidden = true; el.removeAttribute("src"); return; }
      el.hidden = false;
      el.src = src;
    };
    set("casinoWalkPlain", playerPlainSrc(look.color), true);
    if (look.body === "body_cape") {
      set("casinoWalkBack", SPRITE.body_cape_back, true);
      set("casinoWalkBody", SPRITE.body_cape_front, true);
    } else {
      set("casinoWalkBack", null, false);
      set("casinoWalkBody", look.body ? SPRITE[look.body] : null, !!look.body);
    }
    set("casinoWalkBeard", look.beard ? SPRITE[look.beard] : null, !!look.beard);
    set("casinoWalkFace", look.face ? SPRITE[look.face] : null, !!look.face);
    set("casinoWalkHat", look.head ? SPRITE[look.head] : null, !!look.head);
    if ($("casinoWalkName")) $("casinoWalkName").textContent = mascotName();
  }
    function showCoinExitState(msg) {
    ensureTower();
    tower.phase = "coin_exit";
    tower.inGame = false;
    setPlayingUi(false);
    showLobby();
    let box = document.getElementById("coinExitBanner");
    if (!box) {
      box = document.createElement("div");
      box.id = "coinExitBanner";
      box.style.cssText = "position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.82);color:#fff;font-size:20px;text-align:center;padding:24px;";
      document.body.appendChild(box);
    }
    box.hidden = false;
    box.innerHTML = "<div><p style=\"margin:0 0 12px\">" + (msg || "抛硬币输了，本局结束") + "</p><p style=\"opacity:.75;font-size:14px;margin:0\">关不掉窗口就停在这里，刷新可再开。</p></div>";
    try { window.close(); } catch (e) {}
    save(); render();
  }
  function askCoinThenEnter() {
    ensureTower();
    let dlg = document.getElementById("dlg-coinflip");
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.id = "dlg-coinflip";
      dlg.innerHTML = "<h2>进场抛硬币？</h2><p>可以跳过。抛了的话，猜中进场，猜错退出本局。</p><div style=\"display:flex;gap:8px;flex-wrap:wrap;justify-content:center\"><button type=\"button\" class=\"btn cyan\" id=\"coinSkip\">不抛，直接进</button><button type=\"button\" class=\"btn gold\" id=\"coinHeads\">抛 · 正面</button><button type=\"button\" class=\"btn gold\" id=\"coinTails\">抛 · 反面</button></div>";
      document.body.appendChild(dlg);
      function finishEnter() {
        if (dlg.open) dlg.close();
        const ban = document.getElementById("coinExitBanner");
        if (ban) ban.hidden = true;
        beginFloorPlay();
        save(); render();
      }
      function doFlip(guess) {
        const face = (M.Engine && M.Engine.coinFlip) ? M.Engine.coinFlip() : (Math.random() < 0.5 ? "heads" : "tails");
        const ok = (guess === face);
        if (dlg.open) dlg.close();
        if (ok) {
          showLobbyToast("硬币 " + (face === "heads" ? "正面" : "反面") + " · 进场");
          finishEnter();
        } else {
          showCoinExitState("硬币是" + (face === "heads" ? "正面" : "反面") + "，你猜错了，退出本局");
        }
      }
      dlg.querySelector("#coinSkip").onclick = finishEnter;
      dlg.querySelector("#coinHeads").onclick = function () { doFlip("heads"); };
      dlg.querySelector("#coinTails").onclick = function () { doFlip("tails"); };
    }
    if (typeof dlg.showModal === "function") dlg.showModal();
    else dlg.setAttribute("open", "open");
  }

function enterCarStart() {
    ensureTower();
    if (tower.phase === "coin_exit" || !tower.openingDone) {
      showOpeningCoin();
      return;
    }
    if (tower.phase === "left") {
      if (window.Moyu && Moyu.showDebtLeft) Moyu.showDebtLeft();
      return;
    }
    if (tower.day >= M.DEBT_DAY || tower.phase === "debt") {
      tower.phase = "debt";
      openBossRoom();
      save(); render();
      return;
    }
    if (tower.phase === "playing") {
      showGameFromLobby();
      setPlayingUi(true);
      save();
      render();
      return;
    }
    if (tower.phase === "burial") return;
    const car = $("lobbyCar");
    if (car && car.classList.contains("starting")) return;
    closeMapScenes();
    if (car) {
      car.classList.remove("drive-off");
      car.classList.add("starting");
      car.disabled = true;
    }
    // walk toward car then depart
    const walker = $("lobbyWalker");
    if (walker) {
      walker.style.left = "78%";
      walker.style.bottom = "18%";
      walker.classList.add("walking");
    }
    setTimeout(() => {
      if (car) car.classList.add("drive-off");
      if (walker) walker.hidden = true;
    }, 550);
    setTimeout(() => {
      if (walker) walker.classList.remove("walking");
      if (car) {
        car.classList.remove("starting", "drive-off");
        car.disabled = false;
      }
      beginFloorPlay();
      save(); render();
    }, 1900);
  }
  function refreshLobbyBeans() {
    ensureShopMeta();
    const look = equippedLook();
    const set = (id, src, show) => {
      const el = $(id);
      if (!el) return;
      if (!show || !src) { el.hidden = true; el.removeAttribute("src"); return; }
      el.hidden = false;
      el.src = src;
    };
    set("lobbyWalkPlain", playerPlainSrc(look.color), true);
    if (look.body === "body_cape") {
      set("lobbyWalkBack", SPRITE.body_cape_back, true);
      set("lobbyWalkBody", SPRITE.body_cape_front, true);
    } else {
      set("lobbyWalkBack", null, false);
      set("lobbyWalkBody", look.body ? SPRITE[look.body] : null, !!look.body);
    }
    set("lobbyWalkBeard", look.beard ? SPRITE[look.beard] : null, !!look.beard);
    set("lobbyWalkFace", look.face ? SPRITE[look.face] : null, !!look.face);
    set("lobbyWalkHat", look.head ? SPRITE[look.head] : null, !!look.head);
    if ($("lobbyWalkName")) $("lobbyWalkName").textContent = mascotName();
  }
  function moveLobbyWalker(clientX, clientY) {
    moveMapWalker("lobbyGround", "lobbyWalker", clientX, clientY, 6, 94, 8, 78);
  }
  function moveMapWalker(groundId, walkerId, clientX, clientY, minX, maxX, minY, maxY, cartId) {
    const ground = $(groundId);
    const walker = $(walkerId);
    if (!ground || !walker) return;
    const rect = ground.getBoundingClientRect();
    let x = ((clientX - rect.left) / rect.width) * 100;
    let y = ((rect.bottom - clientY) / rect.height) * 100;
    x = Math.max(minX, Math.min(maxX, x));
    y = Math.max(minY, Math.min(maxY, y));
    walker.style.left = x + "%";
    walker.style.bottom = y + "%";
    walker.classList.add("walking");
    clearTimeout(walker._walkT);
    walker._walkT = setTimeout(() => walker.classList.remove("walking"), 560);
    if (cartId) followCart(cartId, x, y);
  }
  function followCart(cartId, x, y) {
    const cart = $(cartId);
    if (!cart) return;
    cart.style.left = Math.max(10, Math.min(88, x + 9)) + "%";
    // keep the cart on the floor beside the player, below the display stands
    cart.style.bottom = Math.max(8, Math.min(26, y - 1)) + "%";
  }
  function walkInFront(groundId, walkerId, target, cartId) {
    const ground = $(groundId);
    const walker = $(walkerId);
    if (!ground || !walker || !target) return;
    const g = ground.getBoundingClientRect();
    const t = target.getBoundingClientRect();
    let x = ((t.left + t.width / 2 - g.left) / g.width) * 100;
    x = Math.max(8, Math.min(90, x));
    const y = 22;
    walker.style.left = x + "%";
    walker.style.bottom = y + "%";
    walker.classList.add("walking");
    clearTimeout(walker._walkT);
    walker._walkT = setTimeout(() => walker.classList.remove("walking"), 560);
    if (cartId) followCart(cartId, x, y);
  }
  function syncWalkBean(prefix) {
    ensureShopMeta();
    const look = equippedLook();
    const set = (id, src, show) => {
      const el = $(id);
      if (!el) return;
      if (!show || !src) { el.hidden = true; el.removeAttribute("src"); return; }
      el.hidden = false;
      el.src = src;
    };
    set(prefix + "Plain", playerPlainSrc(look.color), true);
    if (look.body === "body_cape") {
      set(prefix + "Back", SPRITE.body_cape_back, true);
      set(prefix + "Body", SPRITE.body_cape_front, true);
    } else {
      set(prefix + "Back", null, false);
      set(prefix + "Body", look.body ? SPRITE[look.body] : null, !!look.body);
    }
    set(prefix + "Beard", look.beard ? SPRITE[look.beard] : null, !!look.beard);
    set(prefix + "Face", look.face ? SPRITE[look.face] : null, !!look.face);
    set(prefix + "Hat", look.head ? SPRITE[look.head] : null, !!look.head);
    const nameEl = $(prefix.replace("Walk", "Walk").includes("item") ? "itemWalkName" : (prefix.indexOf("cosm") === 0 ? "cosmWalkName" : (prefix.indexOf("casino") === 0 ? "casinoWalkName" : null)));
  }
  function syncItemWalkBean() {
    ensureShopMeta();
    const look = equippedLook();
    const set = (id, src, show) => {
      const el = $(id);
      if (!el) return;
      if (!show || !src) { el.hidden = true; el.removeAttribute("src"); return; }
      el.hidden = false; el.src = src;
    };
    set("itemWalkPlain", playerPlainSrc(look.color), true);
    if (look.body === "body_cape") {
      set("itemWalkBack", SPRITE.body_cape_back, true);
      set("itemWalkBody", SPRITE.body_cape_front, true);
    } else {
      set("itemWalkBack", null, false);
      set("itemWalkBody", look.body ? SPRITE[look.body] : null, !!look.body);
    }
    set("itemWalkBeard", look.beard ? SPRITE[look.beard] : null, !!look.beard);
    set("itemWalkFace", look.face ? SPRITE[look.face] : null, !!look.face);
    set("itemWalkHat", look.head ? SPRITE[look.head] : null, !!look.head);
    if ($("itemWalkName")) $("itemWalkName").textContent = mascotName();
  }
  function syncCosmWalkBean() {
    ensureShopMeta();
    const look = equippedLook();
    const set = (id, src, show) => {
      const el = $(id);
      if (!el) return;
      if (!show || !src) { el.hidden = true; el.removeAttribute("src"); return; }
      el.hidden = false; el.src = src;
    };
    set("cosmWalkPlain", playerPlainSrc(look.color), true);
    if (look.body === "body_cape") {
      set("cosmWalkBack", SPRITE.body_cape_back, true);
      set("cosmWalkBody", SPRITE.body_cape_front, true);
    } else {
      set("cosmWalkBack", null, false);
      set("cosmWalkBody", look.body ? SPRITE[look.body] : null, !!look.body);
    }
    set("cosmWalkBeard", look.beard ? SPRITE[look.beard] : null, !!look.beard);
    set("cosmWalkFace", look.face ? SPRITE[look.face] : null, !!look.face);
    set("cosmWalkHat", look.head ? SPRITE[look.head] : null, !!look.head);
    if ($("cosmWalkName")) $("cosmWalkName").textContent = mascotName();
  }
  function renderCartBasket(kind) {
    const ids = kind === "item" ? itemCart : cosmCart;
    const basket = $(kind === "item" ? "itemCartBasket" : "cosmCartBasket");
    const count = $(kind === "item" ? "itemCartCount" : "cosmCartCount");
    if (basket) {
      basket.innerHTML = ids.map((id) => {
        const src = kind === "item" ? ("sprites/item-" + id + ".png") : cosmCutSrc(id);
        return '<img src="' + src + '" alt="" data-cart-kind="' + kind + '" data-cart-return="' + id + '" title="点一下放回货架">';
      }).join("");
    }
    if (count) {
      count.textContent = String(ids.length);
      count.setAttribute("data-n", String(ids.length));
    }
  }
  let keypadBuffer = "";
  function openKeypad() {
    if (tower.phase !== "playing") return;
    const dlg = $("dlg-keypad");
    const disp = $("keypadDisplay");
    if (!dlg) return;
    keypadBuffer = String(bet || 0);
    if (disp) disp.textContent = keypadBuffer;
    if (!dlg.open) dlg.showModal();
  }
  function applyKeypadAction(k) {
    const disp = $("keypadDisplay");
    if (k >= "0" && k <= "9") {
      if (keypadBuffer === "0") keypadBuffer = k;
      else if (keypadBuffer.length < 7) keypadBuffer += k;
    } else if (k === "back") {
      keypadBuffer = keypadBuffer.slice(0, -1) || "0";
    } else if (k === "half") {
      keypadBuffer = String(M.betHalf(credits, tower.floor || 1));
    } else if (k === "quarter") {
      keypadBuffer = String(M.betQuarter(credits, tower.floor || 1));
    } else if (k === "allin") {
      keypadBuffer = String(M.betAllIn(credits, tower.floor || 1));
      unlockAch("allin_maiden");
    } else if (k === "ok") {
      let n = Math.max(0, Math.floor(Number(keypadBuffer) || 0));
      if (!tower.buffs || !tower.buffs.goldenReady) n = M.clampBet(n, credits, tower.floor || 1);
      else n = Math.min(n, Math.max(0, credits));
      if (n >= credits && credits > 0) unlockAch("allin_maiden");
      bet = n;
      const dlg = $("dlg-keypad");
      if (dlg && dlg.open) dlg.close();
      save();
      render();
      return;
    }
    if (disp) disp.textContent = keypadBuffer;
  }
  function bindKeypad() {
    const grid = $("keypadGrid");
    if (grid && !grid._bound) {
      grid._bound = true;
      grid.addEventListener("click", (e) => {
        const b = e.target.closest("[data-k]");
        if (b) applyKeypadAction(b.getAttribute("data-k"));
      });
    }
    if ($("btnOpenKeypad") && !$("btnOpenKeypad")._bound) {
      $("btnOpenKeypad")._bound = true;
      $("btnOpenKeypad").onclick = openKeypad;
    }
    if ($("btnKeypadClose") && !$("btnKeypadClose")._bound) {
      $("btnKeypadClose")._bound = true;
      $("btnKeypadClose").onclick = () => {
        const dlg = $("dlg-keypad");
        if (dlg && dlg.open) dlg.close();
      };
    }
    // also open keypad when clicking bet-num boxes
    document.querySelectorAll(".bet-box").forEach((box) => {
      if (box._kp) return;
      box._kp = true;
      box.addEventListener("click", (e) => {
        if (e.target.closest(".bet-minus, .bet-plus")) return;
        openKeypad();
      });
    });
  }

  function cabIconHtml(id) {
    if (M.Visuals && M.Visuals.cabIcon) {
      const svg = M.Visuals.cabIcon(id);
      if (svg) return svg;
    }
    if (M.GameKit && M.GameKit.cabIcon) {
      const ico = M.GameKit.cabIcon(id);
      if (ico && ico.indexOf("<svg") === 0) return ico;
      if (ico) return "<span class='cab-ico-text'>" + ico + "</span>";
    }
    return "";
  }

  function fillCasinoCabinets() {
    ensureTower();
    let ids = Array.isArray(tower.dayTables) ? tower.dayTables.slice() : [];
    if (!ids.length || !M.dayTablesMatchFloor(tower.floor || 1, ids)) {
      ids = M.pickDayTables(tower.floor || 1);
      tower.dayTables = ids;
    }
    const games = ids.map(function (id) {
      const t = M.tableById(id) || { id: id, name: id, icon: "?" };
      return { id: t.id, label: t.name, icon: t.icon || "?" };
    });
    const mk = (g) => '<button class="arcade-cab" type="button" data-game="' + g.id + '">' +
      '<span class="cab-marquee">' + g.label + '</span>' +
      '<span class="cab-bezel"><span class="cab-screen">' + cabIconHtml(g.id) + '</span></span>' +
      '<span class="cab-body"><span class="cab-btn"></span><span class="cab-btn"></span><span class="cab-btn"></span></span>' +
      '<span class="cab-base"></span></button>';
    const top = $("casinoCabinetsTop");
    const bot = $("casinoCabinetsBot");
    const mid = Math.ceil(games.length / 2) || 0;
    if (top) top.innerHTML = games.slice(0, mid).map(mk).join("");
    if (bot) bot.innerHTML = games.slice(mid).map(mk).join("");
    const npcs = $("casinoNpcs");
    if (npcs && !npcs.dataset.ready) {
      npcs.dataset.ready = "1";
      npcs.innerHTML =
        '<div class="cas-npc n1" title="荷官"><div class="lobby-bean-stack smoker-stack"><img class="lobby-bean-plain" src="sprites/plain-blue.png" alt="" draggable="false"><img class="lobby-bean-body" src="sprites/overlay-body_suit.png" alt="" draggable="false"><img class="lobby-bean-beard" src="sprites/overlay-face_stache.png" alt="" draggable="false"><img class="lobby-bean-hat" src="sprites/overlay-hat_top.png" alt="" draggable="false"></div></div>' +
        '<div class="cas-npc n2" title="客人"><div class="lobby-bean-stack smoker-stack"><img class="lobby-bean-plain" src="sprites/plain-orange.png" alt="" draggable="false"><img class="lobby-bean-body" src="sprites/overlay-body_hawaiian.png" alt="" draggable="false"><img class="lobby-bean-hat" src="sprites/overlay-hair_afro.png" alt="" draggable="false"></div></div>' +
        '<div class="cas-npc n3" title="路人"><div class="lobby-bean-stack smoker-stack"><img class="lobby-bean-plain" src="sprites/plain-green.png" alt="" draggable="false"><img class="lobby-bean-body" src="sprites/overlay-body_hoodie.png" alt="" draggable="false"><img class="lobby-bean-hat" src="sprites/overlay-hair_bowl.png" alt="" draggable="false"></div></div>' +
        '<div class="cas-npc n4" title="游客"><div class="lobby-bean-stack smoker-stack"><img class="lobby-bean-plain" src="sprites/plain-yellow.png" alt="" draggable="false"><img class="lobby-bean-body" src="sprites/overlay-body_overalls.png" alt="" draggable="false"><img class="lobby-bean-hat" src="sprites/overlay-hat_cone.png" alt="" draggable="false"></div></div>' +
        '<div class="cas-npc n5" title="常客"><div class="lobby-bean-stack smoker-stack"><img class="lobby-bean-plain" src="sprites/plain-purple.png" alt="" draggable="false"><img class="lobby-bean-body" src="sprites/overlay-body_scarf.png" alt="" draggable="false"><img class="lobby-bean-beard" src="sprites/overlay-beard_handlebar.png" alt="" draggable="false"><img class="lobby-bean-hat" src="sprites/overlay-hair_ponytail.png" alt="" draggable="false"></div></div>' +
        '<div class="cas-npc n6" title="赌客"><div class="lobby-bean-stack smoker-stack"><img class="lobby-bean-plain" src="sprites/plain-red.png" alt="" draggable="false"><img class="lobby-bean-back" src="sprites/overlay-body_cape_back.png" alt="" draggable="false"><img class="lobby-bean-body" src="sprites/overlay-body_cape_front.png" alt="" draggable="false"><img class="lobby-bean-hat" src="sprites/overlay-hair_mohawk.png" alt="" draggable="false"></div></div>';
    }
  }
  function bindWalkMaps() {
    const itemGround = $("itemShopGround");
    if (itemGround && !itemGround._bound) {
      itemGround._bound = true;
      itemGround.addEventListener("click", (e) => {
        if (e.target.closest(".shop-pedestal, #btnItemRefresh, #itemCounter, #btnItemLeave, #itemNoticeBoard")) return;
        moveMapWalker("itemShopGround", "itemShopWalker", e.clientX, e.clientY, 8, 92, 8, 70, "itemCart");
      });
    }
    const cosmGround = $("cosmShopGround");
    if (cosmGround && !cosmGround._bound) {
      cosmGround._bound = true;
      cosmGround.addEventListener("click", (e) => {
        if (e.target.closest(".shop-pedestal, #wardrobeDoor, #cosmCounter, #btnCosmLeave, .wardrobe-overlay")) return;
        moveMapWalker("cosmShopGround", "cosmShopWalker", e.clientX, e.clientY, 8, 92, 8, 70, "cosmCart");
      });
    }
    const casinoGround = $("casinoGround");
    if (casinoGround && !casinoGround._bound) {
      casinoGround._bound = true;
      casinoGround.addEventListener("click", (e) => {
        if (e.target.closest(".arcade-cab, #btnEndFloor, #casinoPlaque")) return;
        moveMapWalker("casinoGround", "casinoWalker", e.clientX, e.clientY, 8, 92, 10, 72);
      });
    }
    const cosmShelf = $("cosmOfferShelf");
    if (cosmShelf && !cosmShelf._bound) {
      cosmShelf._bound = true;
      cosmShelf.addEventListener("click", (e) => {
        const ped = e.target.closest("[data-cosm-pick]");
        if (!ped) return;
        const id = ped.getAttribute("data-cosm-pick");
        walkInFront("cosmShopGround", "cosmShopWalker", ped, "cosmCart");
        pickCosmToCart(id);
      });
    }
    if ($("itemCounter") && !$("itemCounter")._chk) {
      $("itemCounter")._chk = true;
      $("itemCounter").onclick = (e) => {
        e.stopPropagation();
        moveMapWalker("itemShopGround", "itemShopWalker", e.clientX, e.clientY, 8, 92, 8, 70, "itemCart");
        checkoutItemCart();
      };
    }
    if ($("cosmCounter") && !$("cosmCounter")._chk) {
      $("cosmCounter")._chk = true;
      $("cosmCounter").onclick = (e) => {
        e.stopPropagation();
        moveMapWalker("cosmShopGround", "cosmShopWalker", e.clientX, e.clientY, 8, 92, 8, 70, "cosmCart");
        checkoutCosmCart();
      };
    }
    // also walk toward pedestal when picking items
    const itemShelf = $("itemShopShelf");
    if (itemShelf && !itemShelf._walkPick) {
      itemShelf._walkPick = true;
      itemShelf.addEventListener("click", (e) => {
        const ped = e.target.closest("[data-item-pick]");
        if (!ped) return;
        walkInFront("itemShopGround", "itemShopWalker", ped, "itemCart");
      });
    }
  }
  function bindCasinoAndPopup() {
    fillCasinoCabinets();
    const bindCabs = (box) => {
      if (!box || box._bound) return;
      box._bound = true;
      box.addEventListener("click", (e) => {
        const cab = e.target.closest("[data-game]");
        if (!cab) return;
        moveMapWalker("casinoGround", "casinoWalker", e.clientX, e.clientY, 8, 92, 10, 72);
        openGamePopup(cab.getAttribute("data-game"));
      });
    };
    bindCabs($("casinoCabinetsTop"));
    bindCabs($("casinoCabinetsBot"));
    if ($("btnCloseGamePopup") && !$("btnCloseGamePopup")._bound) {
      $("btnCloseGamePopup")._bound = true;
      $("btnCloseGamePopup").onclick = closeGamePopup;
    }
    if ($("gamePopupBackdrop") && !$("gamePopupBackdrop")._bound) {
      $("gamePopupBackdrop")._bound = true;
      $("gamePopupBackdrop").onclick = closeGamePopup;
    }
    if ($("btnCasinoLeave") && !$("btnCasinoLeave")._bound) {
      $("btnCasinoLeave")._bound = true;
      $("btnCasinoLeave").onclick = () => {
        // during a floor, leaving casino goes back to lobby rest only if not playing? keep player in casino while playing
        if (tower.phase === "playing") {
          showLobbyToast("本层进行中，点街机继续，或达成目标后通关。");
          return;
        }
        showLobby();
      };
    }
  }
  function bindLobby() {
    const ground = $("lobbyGround");
    const car = $("lobbyCar");
    if (ground && !ground._bound) {
      ground._bound = true;
      ground.addEventListener("click", (e) => {
        if (e.target.closest("#lobbyCar, #mapItemShop, #mapCosmeticsShop, #mapAchBoard, #mapChallengeBoard, #lobbyReset")) return;
        moveLobbyWalker(e.clientX, e.clientY);
      });
    }
    if (car && !car._bound) {
      car._bound = true;
      car.addEventListener("click", (e) => {
        e.stopPropagation();
        enterCarStart();
      });
    }
    const resetBtn = $("lobbyReset");
    if (resetBtn && !resetBtn._bound) {
      resetBtn._bound = true;
      resetBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        resetGameKeepMeta();
      });
    }
    const itemShop = $("mapItemShop");
    if (itemShop && !itemShop._bound) {
      itemShop._bound = true;
      itemShop.addEventListener("click", (e) => {
        e.stopPropagation();
        moveLobbyWalker(e.clientX, e.clientY);
        openItemShop(false, "大地图道具商店。买好后离开，再点轿车上车。");
      });
    }
    const cosmShop = $("mapCosmeticsShop");
    if (cosmShop && !cosmShop._bound) {
      cosmShop._bound = true;
      cosmShop.addEventListener("click", (e) => {
        e.stopPropagation();
        moveLobbyWalker(e.clientX, e.clientY);
        openShopDlg();
      });
    }
    const achBoard = $("mapAchBoard");
    if (achBoard && !achBoard._bound) {
      achBoard._bound = true;
      achBoard.addEventListener("click", (e) => {
        e.stopPropagation();
        openAchievements();
      });
    }
    const chBoard = $("mapChallengeBoard");
    if (chBoard && !chBoard._bound) {
      chBoard._bound = true;
      chBoard.addEventListener("click", (e) => {
        e.stopPropagation();
        acceptMapChallenge();
      });
    }
    refreshLobbyBeans();
    syncMapChallengeBoard();
  }
  function startTowerTicker() {
    if (towerTicker) return;
    towerLastTick = Date.now();
    towerTicker = setInterval(() => {
      const now = Date.now();
      const dt = now - towerLastTick;
      towerLastTick = now;
      if (tower.phase === "playing" && !towerShouldPause()) {
        tower.timeLeftMs = Math.max(0, tower.timeLeftMs - dt);
        if (!towerHistStamp || now - towerHistStamp >= 500) {
          noteHistory();
          towerHistStamp = now;
        }
        if (tower.timeLeftMs <= 0) {
          failFloor("time");
          return;
        }
      }
      renderTowerHud();
      if (tower.buffs.drinkUntil) renderItemTray();
    }, 200);
  }

  function tone(freq, t, dur, type, vol) {
    if (muted || !audioCtx) return;
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type || "square";
    o.frequency.value = freq;
    g.gain.value = vol ?? 0.03;
    o.connect(g);
    g.connect(audioCtx.destination);
    o.start(audioCtx.currentTime + t);
    o.stop(audioCtx.currentTime + t + dur);
  }
  function unlockAudio() {
    if (muted) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === "suspended") audioCtx.resume();
  }
  function celebrate() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const s = ["♠", "♥", "♦", "♣"];
    for (let i = 0; i < 12; i++) {
      const e = document.createElement("span");
      e.textContent = s[i % 4];
      e.style.left = (8 + Math.random() * 84) + "%";
      e.style.color = i % 2 ? "#ff5a6a" : "#49d4ff";
      $("fx").appendChild(e);
      setTimeout(() => e.remove(), 1000);
    }
  }
  function lock(ms) {
    busy = true;
    setTimeout(() => { busy = false; render(); }, ms);
  }
  function unlockedCount() {
    return Object.keys(meta.unlocked).length;
  }
  function achPoints() {
    return ACHIEVEMENTS.reduce((s, a) => s + ((meta.unlocked[a.id] && !a.pending) ? a.pts : 0), 0);
  }
  function shopBalance() {
    return Math.max(0, achPoints() - (meta.shop.spentPts || 0));
  }
  function defaultMascot() {
    return { head: null, beard: null, body: null, face: null, prop: null, aura: null, color: "blue", mood: "idle", name: "摸鱼豆" };
  }
  function ensureShopMeta() {
    if (!meta.shop || typeof meta.shop !== "object") meta.shop = { owned: {}, spentPts: 0 };
    if (!meta.shop.owned || typeof meta.shop.owned !== "object") meta.shop.owned = {};
    meta.shop.spentPts = Math.max(0, Math.floor(meta.shop.spentPts || 0));
    if (!meta.mascot || typeof meta.mascot !== "object") meta.mascot = defaultMascot();
    // migrate old hat/face_stache saves
    if (meta.mascot.hat && !meta.mascot.head) {
      meta.mascot.head = meta.mascot.hat;
    }
    delete meta.mascot.hat;
    if (meta.mascot.face === "face_stache") {
      meta.mascot.beard = "face_stache";
      meta.mascot.face = null;
    }
    if (!meta.mascot.color || !BODY_COLORS.some((c) => c.id === meta.mascot.color)) meta.mascot.color = "blue";
    ["head", "beard", "body", "face", "prop", "aura"].forEach((slot) => {
      const id = meta.mascot[slot];
      if (id && !SHOP_ITEMS.some((it) => it.id === id && it.slot === slot)) meta.mascot[slot] = null;
      if (id && !meta.shop.owned[id]) meta.mascot[slot] = null;
    });
    if (!["idle", "win", "lose"].includes(meta.mascot.mood)) meta.mascot.mood = "idle";
  }
  function equippedLook() {
    return {
      head: meta.mascot.head || null,
      beard: meta.mascot.beard || null,
      body: meta.mascot.body || null,
      face: meta.mascot.face || null,
      prop: meta.mascot.prop || null,
      aura: meta.mascot.aura || null,
      color: meta.mascot.color || "blue"
    };
  }
  function previewLook() {
    const base = equippedLook();
    if (!shopPreview) return base;
    if (String(shopPreview).indexOf("color:") === 0) {
      return Object.assign({}, base, { color: shopPreview.slice(6) });
    }
    const item = SHOP_ITEMS.find((it) => it.id === shopPreview);
    if (!item) return base;
    const next = Object.assign({}, base, { [item.slot]: item.id });
    // head is exclusive — previewing a head clears other heads visually via slot overwrite
    return next;
  }
  const SPRITE = {
    plain: "sprites/plain.png",
    hat_top: "sprites/overlay-hat_top.png",
    hat_bunny: "sprites/overlay-hat_bunny.png",
    hat_crown: "sprites/overlay-hat_crown.png",
    hat_cone: "sprites/overlay-hat_cone.png",
    hat_propeller: "sprites/overlay-hat_propeller.png",
    hat_egg: "sprites/overlay-hat_egg.png",
    hat_plunger: "sprites/overlay-hat_plunger.png",
    hat_noodle: "sprites/overlay-hat_noodle.png",
    hair_mohawk: "sprites/overlay-hair_mohawk.png",
    hair_afro: "sprites/overlay-hair_afro.png",
    hair_bowl: "sprites/overlay-hair_bowl.png",
    hair_ponytail: "sprites/overlay-hair_ponytail.png",
    face_3d: "sprites/overlay-face_3d.png",
    face_stache: "sprites/overlay-face_stache.png",
    face_x: "sprites/overlay-face_x.png",
    beard_handlebar: "sprites/overlay-beard_handlebar.png",
    beard_full: "sprites/overlay-beard_full.png",
    beard_goatee: "sprites/overlay-beard_goatee.png",
    beard_santa: "sprites/overlay-beard_santa.png",
    beard_braid: "sprites/overlay-beard_braid.png",
    beard_fu: "sprites/overlay-beard_fu.png",
    body_suit: "sprites/overlay-body_suit.png",
    body_hoodie: "sprites/overlay-body_hoodie.png",
    body_hawaiian: "sprites/overlay-body_hawaiian.png",
    body_overalls: "sprites/overlay-body_overalls.png",
    body_scarf: "sprites/overlay-body_scarf.png",
    body_cape_back: "sprites/overlay-body_cape_back.png",
    body_cape_front: "sprites/overlay-body_cape_front.png"
  };
  function plainForColor(color) {
    const id = color || "blue";
    if (BODY_COLORS.some((c) => c.id === id)) return "sprites/plain-" + id + ".png";
    return SPRITE.plain;
  }
  function playerPlainSrc(color) {
    const base = plainForColor(color);
    let suffix = "";
    if (bodyParts.legs) suffix += "-ball";
    if (bodyParts.eye) suffix += "-eye";
    if (bodyParts.mouth) suffix += "-mouth";
    if (!suffix) return base;
    return base.replace(/\.png$/, suffix + ".png");
  }
  function refreshPlayerLooks() {
    refreshLobbyBeans();
    refreshCasinoBeans();
    syncItemWalkBean();
    syncCosmWalkBean();
    refreshBurialJumper();
    refreshBossBeans();
    if (typeof refreshMascot === "function") refreshMascot();
  }
  function propAuraSvg(id) {
    if (id === "prop_saw") {
      return '<g transform="translate(168 300) rotate(8)">' +
        '<rect x="-8" y="2" width="16" height="22" rx="4" fill="#6b4226"/>' +
        '<path d="M8 0 L62 0 L60 26 L8 22 Z" fill="#c5cad0" stroke="#333" stroke-width="1.5"/>' +
        '<path d="M14 26 L18 34 L22 26 L26 34 L30 26 L34 34 L38 26 L42 34 L46 26 L50 34 L54 26 L58 34 L60 26" fill="#c5cad0" stroke="#333" stroke-width="1"/>' +
        '</g>';
    }
    if (id === "aura_cash") {
      return '<g>' +
        '<g class="cash-bill" transform="translate(18 170) rotate(-15)"><rect width="28" height="15" rx="2" fill="#49d67a" stroke="#1f8a48" stroke-width="1.2"/><text x="8" y="11" font-size="10" fill="#146b38">$</text></g>' +
        '<g class="cash-bill" transform="translate(210 150) rotate(12)"><rect width="28" height="15" rx="2" fill="#49d67a" stroke="#1f8a48" stroke-width="1.2"/><text x="8" y="11" font-size="10" fill="#146b38">$</text></g>' +
        '<g class="cash-bill" transform="translate(30 300) rotate(8)"><rect width="28" height="15" rx="2" fill="#49d67a" stroke="#1f8a48" stroke-width="1.2"/><text x="8" y="11" font-size="10" fill="#146b38">$</text></g>' +
        '<g class="cash-bill" transform="translate(200 290) rotate(-10)"><rect width="28" height="15" rx="2" fill="#49d67a" stroke="#1f8a48" stroke-width="1.2"/><text x="8" y="11" font-size="10" fill="#146b38">$</text></g>' +
        '</g>';
    }
    return "";
  }
  function cosmOnPedestalHtml(itemId) {
    let layers = '<img src="' + plainForColor("blue") + '" alt="">';
    if (itemId === "body_cape") {
      layers = '<img src="' + SPRITE.body_cape_back + '" alt="">' + layers + '<img src="' + SPRITE.body_cape_front + '" alt="">';
    } else if (SPRITE[itemId]) {
      layers += '<img src="' + SPRITE[itemId] + '" alt="">';
    } else {
      layers += '<img src="' + cosmCutSrc(itemId) + '" alt="">';
    }
    return '<span class="ped-bean">' + layers + "</span>";
  }
  function cosmCutSrc(itemId) {
    const map = {
      hat_top: "sprites/shop-hat_top.png",
      hat_bunny: "sprites/shop-hat_bunny.png",
      hat_crown: "sprites/shop-hat_crown.png",
      hat_cone: "sprites/shop-hat_cone.png",
      hat_propeller: "sprites/shop-hat_propeller.png",
      hat_egg: "sprites/shop-hat_egg.png",
      hat_plunger: "sprites/shop-hat_plunger.png",
      hat_noodle: "sprites/shop-hat_noodle.png",
      hair_mohawk: "sprites/shop-hair_mohawk.png",
      hair_afro: "sprites/shop-hair_afro.png",
      hair_bowl: "sprites/shop-hair_bowl.png",
      hair_ponytail: "sprites/shop-hair_ponytail.png",
      face_stache: "sprites/shop-face_stache.png",
      face_3d: "sprites/shop-face_3d.png",
      face_x: "sprites/shop-face_x.png",
      beard_handlebar: "sprites/shop-beard_handlebar.png",
      beard_full: "sprites/shop-beard_full.png",
      beard_goatee: "sprites/shop-beard_goatee.png",
      beard_santa: "sprites/shop-beard_santa.png",
      beard_braid: "sprites/shop-beard_braid.png",
      beard_fu: "sprites/shop-beard_fu.png",
      body_suit: "sprites/shop-body_suit.png",
      body_hoodie: "sprites/shop-body_hoodie.png",
      body_cape: "sprites/shop-body_cape.png",
      body_hawaiian: "sprites/shop-body_hawaiian.png",
      body_overalls: "sprites/shop-body_overalls.png",
      body_scarf: "sprites/shop-body_scarf.png",
      prop_saw: "sprites/shop-prop_saw.png",
      aura_cash: "sprites/shop-aura_cash.png"
    };
    return map[itemId] || ("sprites/shop-" + itemId + ".png");
  }
  function shopPreviewHtml(itemId, colorId) {
    const color = colorId || (meta.mascot && meta.mascot.color) || "blue";
    const cut = {
      hat_top: "sprites/shop-hat_top.png",
      hat_bunny: "sprites/shop-hat_bunny.png",
      hat_crown: "sprites/shop-hat_crown.png",
      face_3d: "sprites/shop-face_3d.png",
      face_stache: "sprites/shop-face_stache.png",
      face_x: "sprites/shop-face_x.png",
      prop_saw: "sprites/shop-prop_saw.png",
      aura_cash: "sprites/shop-aura_cash.png"
    };
    // stacked preview with current body color when we have overlays
    const item = SHOP_ITEMS.find((it) => it.id === itemId);
    if ((item && (SPRITE[itemId] || itemId === "body_cape"))) {
      let layers = '<img src="' + plainForColor(color) + '" alt="">';
      if (itemId === "body_cape") {
        layers = '<img src="' + SPRITE.body_cape_back + '" alt="">' + layers +
          '<img src="' + SPRITE.body_cape_front + '" alt="">';
      } else if (item.slot === "body") {
        layers += '<img src="' + SPRITE[itemId] + '" alt="">';
      } else if (item.slot === "head" || item.slot === "beard" || item.slot === "face") {
        layers += '<img src="' + SPRITE[itemId] + '" alt="">';
      } else if (cut[itemId]) {
        return '<img src="' + cut[itemId] + '" alt="">';
      }
      return '<span class="shop-stack">' + layers + "</span>";
    }
    const src = cut[itemId] || plainForColor(color);
    return '<img src="' + src + '" alt="">';
  }
  function setLayer(img, src) {
    if (!img) return;
    if (src) {
      img.src = src;
      img.hidden = false;
    } else {
      img.removeAttribute("src");
      img.hidden = true;
    }
  }
  function renderMascotCosmetics(look) {
    const hatImg = $("mascotHatImg");
    const faceImg = $("mascotFaceImg");
    const beardImg = $("mascotBeardImg");
    const bodyImg = $("mascotBodyImg");
    const bodyBack = $("mascotBodyBackImg");
    const prop = $("mascotProp");
    const aura = $("mascotAura");
    const plain = $("mascotPlain");
    const stage = $("mascotStage");
    if (!hatImg || !faceImg || !prop || !aura || !plain || !stage) return;
    plain.src = playerPlainSrc(look.color);
    if (look.body === "body_cape") {
      setLayer(bodyBack, SPRITE.body_cape_back);
      setLayer(bodyImg, SPRITE.body_cape_front);
    } else {
      setLayer(bodyBack, null);
      setLayer(bodyImg, look.body && SPRITE[look.body] ? SPRITE[look.body] : null);
    }
    setLayer(beardImg, look.beard && SPRITE[look.beard] ? SPRITE[look.beard] : null);
    setLayer(faceImg, look.face && SPRITE[look.face] ? SPRITE[look.face] : null);
    setLayer(hatImg, look.head && SPRITE[look.head] ? SPRITE[look.head] : null);
    prop.innerHTML = look.prop ? propAuraSvg(look.prop) : "";
    aura.innerHTML = look.aura ? propAuraSvg(look.aura) : "";
    stage.classList.toggle("has-face-x", look.face === "face_x");
  }

  const DEFAULT_MASCOT_NAME = "摸鱼豆";
  const MASCOT_NAME_MAX = 8;
  function cleanMascotName(value) {
    const text = String(value || "").replace(/\s+/g, " ").trim().slice(0, MASCOT_NAME_MAX);
    return text || DEFAULT_MASCOT_NAME;
  }
  function mascotName() {
    ensureShopMeta();
    return cleanMascotName(meta.mascot.name);
  }
  function renderMascotCaption(mood) {
    const cap = $("mascotCaption");
    if (!cap || cap.querySelector("input")) return;
    const next = mood === "win" || mood === "lose" ? mood : "idle";
    cap.textContent = next === "win" ? "赢麻了" : next === "lose" ? "已寄" : mascotName();
  }
  function beginRenameMascot() {
    const cap = $("mascotCaption");
    if (!cap || cap.querySelector("input")) return;
    ensureShopMeta();
    const input = document.createElement("input");
    input.className = "mascot-name-input";
    input.type = "text";
    input.maxLength = MASCOT_NAME_MAX;
    input.value = mascotName();
    input.setAttribute("aria-label", "给摸鱼豆改名");
    cap.textContent = "";
    cap.appendChild(input);
    input.focus();
    input.select();
    let done = false;
    const finish = (ok) => {
      if (done) return;
      done = true;
      if (ok) {
        meta.mascot.name = cleanMascotName(input.value);
        save();
      }
      if (input.parentNode === cap) input.remove();
      renderMascotCaption("idle");
    };
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); finish(true); }
      else if (e.key === "Escape") { e.preventDefault(); finish(false); }
    });
    input.addEventListener("blur", () => finish(true));
    input.addEventListener("click", (e) => e.stopPropagation());
  }

  function setMascotMood(mood) {
    ensureShopMeta();
    const stage = $("mascotStage");
    if (!stage) return;
    const next = mood === "win" || mood === "lose" ? mood : "idle";
    meta.mascot.mood = next;
    stage.classList.remove("mood-idle", "mood-win", "mood-lose");
    stage.classList.add("mood-" + next);
    renderMascotCaption(next);
    const faceImg = $("mascotFaceImg");
    if (faceImg && next === "lose" && !previewLook().face) {
      faceImg.src = SPRITE.face_x;
      faceImg.hidden = false;
      clearTimeout(setMascotMood._x);
      setMascotMood._x = setTimeout(() => {
        if (!previewLook().face) {
          faceImg.removeAttribute("src");
          faceImg.hidden = true;
        }
      }, 1100);
    }
    clearTimeout(setMascotMood._t);
    if (next !== "idle") {
      setMascotMood._t = setTimeout(() => setMascotMood("idle"), next === "win" ? 900 : 1100);
    }
  }
  function tickFaceX() {
    const stage = $("mascotStage");
    if (!stage || !stage.classList.contains("has-face-x")) return;
    if (!stage.classList.contains("mood-idle")) return;
    if (Math.random() > 0.35) return;
    stage.classList.add("x-flash");
    setTimeout(() => stage.classList.remove("x-flash"), 480);
  }
  function refreshMascot() {
    ensureShopMeta();
    renderMascotCosmetics(previewLook());
    const stage = $("mascotStage");
    if (stage && !stage.classList.contains("mood-win") && !stage.classList.contains("mood-lose")) {
      stage.classList.add("mood-idle");
    }
  }
  function showAchToast(a) {
    const el = $("achToast");
    if (!el) return;
    el.hidden = false;
    el.innerHTML = "<b>成就解锁 · " + a.name + "</b><span>" + a.desc + "</span>";
    clearTimeout(showAchToast._t);
    showAchToast._t = setTimeout(() => { el.hidden = true; }, 3200);
    tone(740, 0, 0.06, "square", 0.03);
    tone(990, 0.07, 0.08, "square", 0.03);
  }
  function unlockAch(id) {
    if (meta.unlocked[id]) return false;
    const a = ACHIEVEMENTS.find((x) => x.id === id);
    if (!a || a.pending) return false;
    meta.unlocked[id] = Date.now();
    showAchToast(a);
    save();
    return true;
  }
  function checkCreditAchs() {
    if (credits === 23333) unlockAch("lucky_23333");
  }
  function flashCabinet(kind) {
    const box = $("cabinet");
    if (!box || !kind) return;
    box.classList.remove("cabinet-flash-win", "cabinet-flash-lose");
    void box.offsetWidth;
    box.classList.add(kind === "win" ? "cabinet-flash-win" : "cabinet-flash-lose");
    setMascotMood(kind === "win" ? "win" : "lose");
    clearTimeout(flashCabinet._t);
    flashCabinet._t = setTimeout(() => {
      box.classList.remove("cabinet-flash-win", "cabinet-flash-lose");
    }, 420);
  }
  function applySkin(id, persist) {
    let skin = SKINS.find((s) => s.id === id) || SKINS[0];
    if (unlockedCount() < skin.need) {
      if (persist === false) skin = SKINS[0];
      else return false;
    }
    meta.skin = skin.id;
    document.body.classList.remove("skin-neon", "skin-wood", "skin-glitch");
    document.body.classList.add("skin-" + skin.id);
    if (persist !== false) save();
    return true;
  }
  function renderAchievements() {
    const list = $("achList");
    if (!list) return;
    $("achCount").textContent = String(unlockedCount());
    $("achTotal").textContent = String(ACHIEVEMENTS.filter((a) => !a.pending).length);
    $("achPoints").textContent = String(achPoints());
    list.innerHTML = ACHIEVEMENTS.map((a) => {
      const on = !!meta.unlocked[a.id];
      if (a.pending) {
        return '<div class="ach-card locked pending"><div class="ico">' + a.icon + '</div><div><div class="name">' + a.name +
          '</div><div class="desc">' + a.desc + '（桌子尚未开放）</div></div><div class="tag">待实装 · ' + a.pts + 'pt</div></div>';
      }
      if (a.hidden && !on) {
        return '<div class="ach-card locked hidden-locked"><div class="ico">❓</div><div><div class="name">隐藏成就</div><div class="desc">继续摸鱼就会遇见</div></div><div class="tag">???</div></div>';
      }
      return '<div class="ach-card ' + (on ? "" : "locked ") + a.tier + '"><div class="ico">' + a.icon +
        '</div><div><div class="name">' + a.name + '</div><div class="desc">' + a.desc +
        '</div></div><div class="tag">' + (on ? ("+" + a.pts + "pt") : (a.pts + "pt")) + '</div></div>';
    }).join("");
  }
  function renderSkinPicks() {
    const box = $("skinPicks");
    if (!box) return;
    const n = unlockedCount();
    box.innerHTML = SKINS.map((s) => {
      const ok = n >= s.need;
      const active = meta.skin === s.id;
      return '<button class="skin-pick' + (active ? " active" : "") + '" type="button" data-skin="' + s.id + '"' +
        (ok ? "" : " disabled") + "><span>" + s.name + "<small>" + s.tip +
        (ok ? "" : " · 还差 " + (s.need - n) + " 个") + "</small></span><span>" +
        (active ? "使用中" : ok ? "选用" : "锁定") + "</span></button>";
    }).join("");
    box.querySelectorAll("[data-skin]").forEach((b) => {
      b.onclick = () => {
        if (applySkin(b.dataset.skin)) renderSkinPicks();
      };
    });
  }
  function openAchievements() {
    renderAchievements();
    const dlg = $("dlg-achievements");
    if (!dlg) return;
    if (dlg.open) dlg.close();
    dlg.show();
  }
  function closeAchievements() {
    const dlg = $("dlg-achievements");
    if (dlg && dlg.open) dlg.close();
  }
  function openSkinDlg() {
    openShopDlg();
  }
  function renderShopShelf() {
    ensureShopMeta();
    const bal = shopBalance();
    if ($("shopBalance")) $("shopBalance").textContent = String(bal);
    if ($("shopSpent")) $("shopSpent").textContent = String(meta.shop.spentPts || 0);
    renderColorShelf();
    fillShopShelf($("shopShelfHead"), SHOP_ITEMS.filter((it) => it.slot === "head"));
    fillShopShelf($("shopShelfBeard"), SHOP_ITEMS.filter((it) => it.slot === "beard"));
    fillShopShelf($("shopShelfBody"), SHOP_ITEMS.filter((it) => it.slot === "body"));
    fillShopShelf($("shopShelfOther"), SHOP_ITEMS.filter((it) => it.group === "other"));
    renderCosmOfferShelf();
    updateShopActions();
    refreshMascot();
  }
  function renderCosmOfferShelf() {
    const shelf = $("cosmOfferShelf");
    if (!shelf) return;
    ensureShopMeta();
    rollCosmOffer(false);
    const bal = shopBalance();
    const color = (previewLook().color) || "blue";
    shelf.innerHTML = (tower.cosmOffer || []).map((id) => {
      const it = SHOP_ITEMS.find((x) => x.id === id);
      if (!it) return "";
      const owned = !!meta.shop.owned[it.id];
      const equipped = meta.mascot[it.slot] === it.id;
      const taken = !owned && cosmCart.indexOf(id) >= 0;
      const selected = shopSelected === it.id;
      let badge = owned ? (equipped ? "装备中" : "已拥有") : (it.price + " 点");
      return '<button type="button" class="shop-pedestal' + (selected ? " selected" : "") + (taken ? " taken" : "") + '" data-cosm-pick="' + it.id + '"' +
        (owned ? ' data-owned="1"' : "") + (taken ? ' title="点一下放回货架"' : "") + ">" +
        '<div class="ped-item">' + cosmOnPedestalHtml(it.id) + '</div>' +
        '<div class="ped-stem"></div>' +
        '<div class="ped-base"></div>' +
        '<div class="name">' + it.name + '</div>' +
        '<span class="price-tag">' + badge + "</span>" +
        "</button>";
    }).join("");
    renderCartBasket("cosm");
  }
  function returnCosmFromCart(id) {
    const i = cosmCart.indexOf(id);
    if (i < 0) return;
    cosmCart.splice(i, 1);
    renderCosmOfferShelf();
    showLobbyToast("已放回货架");
  }
  function pickCosmToCart(id) {
    ensureShopMeta();
    const it = SHOP_ITEMS.find((x) => x.id === id);
    if (!it) return;
    if (meta.shop.owned[it.id]) {
      selectShopItem(id);
      return;
    }
    if (cosmCart.indexOf(id) >= 0) {
      returnCosmFromCart(id);
      return;
    }
    cosmCart.push(id);
    shopSelected = id;
    shopPreview = id;
    renderCosmOfferShelf();
  }
  async function checkoutCosmCart() {
    ensureShopMeta();
    if (!cosmCart.length) {
      showLobbyToast("推车是空的，先去台柱拿衣服");
      return;
    }
    let total = 0;
    const names = [];
    const buyable = [];
    cosmCart.forEach((id) => {
      const it = SHOP_ITEMS.find((x) => x.id === id);
      if (!it || meta.shop.owned[it.id]) return;
      total += it.price;
      names.push(it.name);
      buyable.push(it);
    });
    if (!buyable.length) { cosmCart = []; renderCosmOfferShelf(); return; }
    if (shopBalance() < total) {
      await gameAsk("成就点不够。需要 " + total + "，当前 " + shopBalance() + "。", false);
      return;
    }
    if (!(await gameAsk("结账购买：" + names.join("、") + "（共 " + total + " 成就点）？", true))) return;
    buyable.forEach((it) => {
      if (meta.shop.owned[it.id]) return;
      if (shopBalance() < it.price) return;
      meta.shop.owned[it.id] = true;
      meta.shop.spentPts = (meta.shop.spentPts || 0) + it.price;
      meta.mascot[it.slot] = it.id;
    });
    cosmCart = [];
    save();
    renderShopShelf();
    refreshMascot();
    syncCosmWalkBean();
    showLobbyToast("结账完成");
  }
  function renderColorShelf() {
    const box = $("shopColors");
    if (!box) return;
    const cur = (meta.mascot && meta.mascot.color) || "blue";
    const previewColor = (shopPreview && String(shopPreview).indexOf("color:") === 0) ? shopPreview.slice(6) : cur;
    box.innerHTML = BODY_COLORS.map((c) => {
      const selected = shopSelected === ("color:" + c.id) || (!shopSelected && cur === c.id);
      const active = cur === c.id;
      let cls = "shop-card color-card";
      if (selected) cls += " active";
      if (active) cls += " equipped owned";
      return '<button class="' + cls + '" type="button" data-color="' + c.id + '">' +
        '<span class="shop-preview"><img src="sprites/shop-color_' + c.id + '.png" alt=""></span>' +
        '<span class="shop-meta"><span class="name">' + c.name + '</span><small>' + c.tip +
        '</small><span class="price">' + (active ? "使用中" : "换色") + "</span></span></button>";
    }).join("");
    box.querySelectorAll("[data-color]").forEach((b) => {
      b.onclick = () => selectColor(b.dataset.color);
    });
  }
  function fillShopShelf(box, items) {
    if (!box) return;
    const bal = shopBalance();
    const color = (previewLook().color) || "blue";
    box.innerHTML = items.map((it) => {
      const owned = !!meta.shop.owned[it.id];
      const equipped = meta.mascot[it.slot] === it.id;
      const selected = shopSelected === it.id;
      const cant = !owned && bal < it.price;
      let badge = owned ? (equipped ? "装备中" : "已拥有") : (it.price + " 点");
      let cls = "shop-card";
      if (selected) cls += " active";
      if (owned) cls += " owned";
      if (equipped) cls += " equipped";
      if (cant) cls += " cant";
      const priceAttr = owned ? "" : ' data-buy="' + it.id + '"';
      return '<button class="' + cls + '" type="button" data-shop="' + it.id + '">' +
        '<span class="shop-preview">' + shopPreviewHtml(it.id, color) + '</span>' +
        '<span class="shop-meta"><span class="name">' + it.name + '</span><small>' + it.tip +
        ' · ' + (SLOT_LABEL[it.slot] || it.slot) +
        '</small><span class="price"' + priceAttr + '>' + badge + "</span></span></button>";
    }).join("");
    box.querySelectorAll("[data-shop]").forEach((b) => {
      b.onclick = (e) => {
        const price = e.target.closest("[data-buy]");
        if (price && !meta.shop.owned[b.dataset.shop]) {
          askBuyShopItem(b.dataset.shop);
          return;
        }
        selectShopItem(b.dataset.shop);
      };
    });
  }
  function updateShopActions() {
    return;
  }
  let pendingBuyId = null;
  function askBuyShopItem(id) {
    ensureShopMeta();
    const it = SHOP_ITEMS.find((x) => x.id === id);
    if (!it || meta.shop.owned[it.id]) return;
    pendingBuyId = id;
    shopSelected = id;
    shopPreview = id;
    renderShopShelf();
    const text = $("buyConfirmText");
    const yes = $("buyConfirmYes");
    const dlg = $("dlg-buy-confirm");
    if (!text || !yes || !dlg) return;
    const poor = shopBalance() < it.price;
    text.textContent = poor
      ? ("点数不够，购买「" + it.name + "」需要 " + it.price + " 点。")
      : ("是否购买「" + it.name + "」（" + it.price + " 点）？");
    yes.hidden = poor;
    yes.disabled = poor;
    if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.show(); }
  }
  function closeBuyConfirm() {
    pendingBuyId = null;
    const dlg = $("dlg-buy-confirm");
    if (dlg && dlg.open) dlg.close();
  }
  function selectColor(id) {
    ensureShopMeta();
    if (!BODY_COLORS.some((c) => c.id === id)) return;
    shopSelected = "color:" + id;
    shopPreview = "color:" + id;
    meta.mascot.color = id;
    save();
    renderShopShelf();
    refreshMascot();
  }
  function selectShopItem(id) {
    ensureShopMeta();
    const it = SHOP_ITEMS.find((x) => x.id === id);
    if (!it) return;
    shopSelected = id;
    if (meta.shop.owned[it.id]) {
      if (meta.mascot[it.slot] === it.id) {
        meta.mascot[it.slot] = null;
        shopPreview = null;
      } else {
        meta.mascot[it.slot] = it.id;
        shopPreview = null;
      }
      save();
      renderShopShelf();
      refreshMascot();
      return;
    }
    shopPreview = id;
    renderShopShelf();
  }
  function buyShopItem() {
    ensureShopMeta();
    const it = SHOP_ITEMS.find((x) => x.id === (pendingBuyId || shopSelected));
    if (!it) return;
    if (meta.shop.owned[it.id]) {
      equipShopItem(it.id);
      return;
    }
    if (shopBalance() < it.price) return;
    meta.shop.owned[it.id] = true;
    meta.shop.spentPts = (meta.shop.spentPts || 0) + it.price;
    meta.mascot[it.slot] = it.id;
    shopPreview = null;
    pendingBuyId = null;
    save();
    closeBuyConfirm();
    renderShopShelf();
    renderSkinPicks();
    refreshMascot();
  }
  function equipShopItem(id) {
    ensureShopMeta();
    const it = SHOP_ITEMS.find((x) => x.id === (id || shopSelected));
    if (!it || !meta.shop.owned[it.id]) return;
    meta.mascot[it.slot] = it.id;
    shopPreview = null;
    save();
    renderShopShelf();
    refreshMascot();
  }
  function unequipShopItem() {
    ensureShopMeta();
    const it = SHOP_ITEMS.find((x) => x.id === shopSelected);
    if (!it) return;
    if (meta.mascot[it.slot] === it.id) meta.mascot[it.slot] = null;
    shopPreview = null;
    save();
    renderShopShelf();
    refreshMascot();
  }
  function openShopDlg() {
    if (tower.phase === "playing" && !lobbyIsShowing()) return;
    hideBootSplash();
    ensureShopMeta();
    shopSelected = null;
    shopPreview = null;
    rollCosmOffer(false);
    renderShopShelf();
    renderSkinPicks();
    renderWardrobe();
    const input = $("cosmRenameInput");
    if (input) input.value = mascotName();
    const lobby = $("lobby");
    if (lobby) lobby.hidden = true;
    const scene = $("sceneCosmetics");
    if (scene) scene.hidden = false;
    cosmCart = [];
    const walker = $("cosmShopWalker");
    if (walker) { walker.style.left = "22%"; walker.style.bottom = "20%"; }
    followCart("cosmCart", 22, 20);
    syncCosmWalkBean();
    const door = $("wardrobeDoor");
    const inner = $("wardrobeInner");
    if (door) door.hidden = false;
    if (inner) inner.hidden = true;
    bindWalkMaps();
  }
  function leaveCosmeticsScene() {
    cosmCart = [];
    closeMapScenes();
    const lobby = $("lobby");
    if (lobby) lobby.hidden = false;
    refreshLobbyBeans();
    refreshMascot();
  }
  function leaveItemScene() {
    itemCart = [];
    closeMapScenes();
    const lobby = $("lobby");
    if (lobby) lobby.hidden = false;
    renderTowerHud();
  }
  function renderWardrobe() {
    ensureShopMeta();
    renderColorShelf();
    renderSkinPicks();
    const list = $("wardrobeList");
    if (!list) return;
    list.innerHTML = SHOP_ITEMS.map((it) => {
      const owned = !!meta.shop.owned[it.id];
      const on = owned && meta.mascot[it.slot] === it.id;
      if (!owned) {
        return '<div class="wardrobe-locked">' + it.name + " · " + (SLOT_LABEL[it.slot] || it.slot) +
          " · 未解锁（" + it.price + " 成就点）<small>" + it.tip + "</small></div>";
      }
      return '<button type="button" class="' + (on ? "on" : "") + '" data-wardrobe="' + it.id + '">' +
        it.name + " · " + (SLOT_LABEL[it.slot] || it.slot) + (on ? "（穿着中，点击脱下）" : "（点击穿上）") +
        "<small>" + it.tip + "</small></button>";
    }).join("");
    list.querySelectorAll("[data-wardrobe]").forEach((b) => {
      b.onclick = () => {
        selectShopItem(b.dataset.wardrobe);
        renderWardrobe();
        refreshLobbyBeans();
      };
    });
  }
  function openBackpack() {
    if (tower.phase !== "playing") return;
    const dlg = $("dlg-backpack");
    const list = $("backpackList");
    if (!dlg || !list) return;
    if (!tower.inventory.length) {
      list.innerHTML = '<span class="admin-hint">背包是空的</span>';
    } else {
      const counts = {};
      tower.inventory.forEach((id) => { counts[id] = (counts[id] || 0) + 1; });
      list.innerHTML = Object.keys(counts).map((id) => {
        const it = M.itemById(id);
        if (!it) return "";
        const canUse = it.kind === "active";
        return '<div class="item-card" data-bp-item="' + id + '" title="' + (canUse ? "双击使用" : "被动，结算时触发") + '"><div><div class="name">' + it.name + (counts[id] > 1 ? (" ×" + counts[id]) : "") +
          '</div><small>' + it.tip + (canUse ? " · 双击使用" : " · 被动") + '</small></div></div>';
      }).join("");
      list.querySelectorAll("[data-bp-item]").forEach((card) => {
        card.ondblclick = () => {
          const id = card.getAttribute("data-bp-item");
          const it = M.itemById(id);
          if (!it || it.kind !== "active") return;
          activateItem(id);
          openBackpack();
          renderItemTray();
        };
      });
    }
    if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.show(); }
  }
  const BURIAL_LINES = [
    "又一个赌徒，被埋进了摸鱼赌场的后院。",
    "点券还在，命没了。下一轮见。",
    "西装豆掐灭烟头：这坑，永远有空位。",
    "乌鸦叫了一声。账，结清了。",
    "铲子还热着。大地图的轿车，已经在等下一趟。",
    "荷官豆弹了弹烟灰：这位客人，筹码比运气先到账。",
    "本局最佳表演：把目标分输成了墓碑上的装饰。",
    "坑里的裹尸袋挪了挪位置：新邻居，别挤。",
    "赌场公告：输光可以，别把运气也埋进来。",
    "乌鸦补了一句：下次记得，火箭不是用来追的。"
  ];
  function refreshBurialJumper() {
    ensureShopMeta();
    const look = equippedLook();
    const set = (id, src, show) => {
      const el = $(id);
      if (!el) return;
      if (!show || !src) { el.hidden = true; el.removeAttribute("src"); return; }
      el.hidden = false;
      el.src = src;
    };
    set("burialJumpPlain", playerPlainSrc(look.color), true);
    if (look.body === "body_cape") {
      set("burialJumpBack", SPRITE.body_cape_back, true);
      set("burialJumpBody", SPRITE.body_cape_front, true);
    } else {
      set("burialJumpBack", null, false);
      set("burialJumpBody", look.body ? SPRITE[look.body] : null, !!look.body);
    }
    set("burialJumpBeard", look.beard ? SPRITE[look.beard] : null, !!look.beard);
    set("burialJumpFace", look.face ? SPRITE[look.face] : null, !!look.face);
    set("burialJumpHat", look.head ? SPRITE[look.head] : null, !!look.head);
  }
  function finishBurialToLobby() {
    tower.day = 1;
    tower.floor = 1;
    tower.phase = "lobby";
    tower.shopMandatory = false;
    tower.shopRefreshed = false;
    tower.challengeAccepted = false;
    tower.challenge = pickFloorChallenge();
    tower.shopOffer = M.pickShopOffer();
    tower.cosmOffer = [];
    tower.dayTables = [];
    tower.playedGames = {};
    tower.entryBankroll = M.START_BANKROLL;
    tower.quota = M.dayQuota(M.START_BANKROLL, 1);
    rollCosmOffer(true);
    credits = M.START_BANKROLL;
    tower.timeLeftMs = M.DAY_TIME_MS;
    const scene = $("burialScene");
    if (scene) {
      scene.classList.remove("jumping", "fadeout", "show-line");
      scene.hidden = true;
    }
    const epitaph = $("burialEpitaph");
    if (epitaph) { epitaph.hidden = true; epitaph.textContent = ""; }
    const rebirth = $("btnBurialRebirth");
    if (rebirth) rebirth.hidden = true;
    if (scene) scene.classList.remove("show-rebirth");
    clearBurialTimers();
    burialJumped = false;
    const jumper = $("burialJumper");
    if (jumper) { jumper.style.cssText = ""; jumper.classList.remove("walking"); }
    const walker = $("lobbyWalker");
    if (walker) {
      walker.style.left = "18%";
      walker.style.bottom = "24%";
      walker.classList.remove("walking");
    }
    showLobby();
    tower.openingDone = false;
    save();
    render();
    showOpeningCoin();
  }
  // 埋尸地：失败后人物站在坑外，由玩家自己点地走动，点进坑里才跳下去
  const BURIAL_START = { left: 40, bottom: 10 };
  let burialTimers = [];
  let burialArrivedTimer = null;
  let burialJumped = false;
  function clearBurialTimers() {
    burialTimers.forEach((t) => clearTimeout(t));
    burialTimers = [];
    clearTimeout(burialArrivedTimer);
    burialArrivedTimer = null;
  }
  // 背景图按 xMidYMid slice 铺满，把屏幕坐标换算成 SVG（1600x820）坐标
  function burialSvgPoint(clientX, clientY) {
    const world = $("burialWorld");
    if (!world) return null;
    const rect = world.getBoundingClientRect();
    const scale = Math.max(rect.width / 1600, rect.height / 820);
    const offX = (rect.width - 1600 * scale) / 2;
    const offY = (rect.height - 820 * scale) / 2;
    return {
      x: (clientX - rect.left - offX) / scale,
      y: (clientY - rect.top - offY) / scale
    };
  }
  function burialInPit(pt) {
    return !!pt && pt.x >= 544 && pt.x <= 1050 && pt.y >= 256 && pt.y <= 616;
  }
  function burialJumperPoint() {
    const j = $("burialJumper");
    if (!j) return null;
    const r = j.getBoundingClientRect();
    return burialSvgPoint(r.left + r.width / 2, r.bottom - 2);
  }
  function burialWalkerJumped() {
    if (burialJumped || tower.phase !== "burial") return;
    const scene = $("burialScene");
    const jumper = $("burialJumper");
    if (!scene || scene.hidden) return;
    burialJumped = true;
    if (jumper) jumper.classList.remove("walking");
    scene.classList.add("jumping");
    const epitaph = $("burialEpitaph");
    burialTimers.push(setTimeout(() => { scene.classList.add("fadeout"); }, 1100));
    burialTimers.push(setTimeout(() => {
      if (epitaph) {
        epitaph.hidden = false;
        scene.classList.add("show-line");
      }
    }, 2700));
    // 不自动回大厅：墓志铭出现后显示「重生」，玩家点击才回大厅
    burialTimers.push(setTimeout(() => {
      const btn = $("btnBurialRebirth");
      if (btn) { btn.hidden = false; scene.classList.add("show-rebirth"); }
    }, 3700));
  }
  function onBurialClick(e) {
    if (tower.phase !== "burial" || burialJumped) return;
    const scene = $("burialScene");
    if (!scene || scene.hidden) return;
    const pt = burialSvgPoint(e.clientX, e.clientY);
    moveMapWalker("burialWorld", "burialJumper", e.clientX, e.clientY, 5, 95, 4, 80);
    clearTimeout(burialArrivedTimer);
    burialArrivedTimer = null;
    if (burialInPit(pt)) {
      burialArrivedTimer = setTimeout(() => {
        burialArrivedTimer = null;
        burialWalkerJumped();
      }, 650);
    }
  }
  function bindBurialGround() {
    const world = $("burialWorld");
    if (world && !world._bound) {
      world._bound = true;
      world.addEventListener("click", onBurialClick);
    }
  }
  function playBurialSequence(reason) {
    const lobby = $("lobby");
    const stage = $("stage");
    const casino = $("sceneCasino");
    const scene = $("burialScene");
    if (lobby) lobby.hidden = true;
    if (stage) stage.hidden = true;
    if (casino) casino.hidden = true;
    if (!scene) {
      finishBurialToLobby();
      return;
    }
    clearBurialTimers();
    burialJumped = false;
    refreshBurialJumper();
    bindBurialGround();
    scene.hidden = false;
    scene.classList.remove("jumping", "fadeout", "show-line");
    const jumper = $("burialJumper");
    if (jumper) {
      jumper.style.cssText = "";
      jumper.style.left = BURIAL_START.left + "%";
      jumper.style.bottom = BURIAL_START.bottom + "%";
      jumper.classList.remove("walking");
    }
    if ($("burialJumpName")) $("burialJumpName").textContent = mascotName();
    const rebirthBtn = $("btnBurialRebirth");
    if (rebirthBtn) {
      rebirthBtn.hidden = true;
      if (!rebirthBtn._bound) {
        rebirthBtn._bound = true;
        rebirthBtn.onclick = (e) => {
          e.stopPropagation();
          if (tower.phase === "burial" && burialJumped) finishBurialToLobby();
        };
      }
    }
    scene.classList.remove("show-rebirth");
    const epitaph = $("burialEpitaph");
    if (epitaph) {
      epitaph.hidden = true;
      epitaph.textContent = BURIAL_LINES[M.randInt(BURIAL_LINES.length)];
    }
    save();
  }
  function toggleFullscreen() {
    const root = document.documentElement;
    if (!document.fullscreenElement) {
      root.requestFullscreen?.().then(() => {
        document.body.classList.add("is-fullscreen");
        $("btnFullscreen").textContent = "退出全屏";
      }).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => {
        document.body.classList.remove("is-fullscreen");
        $("btnFullscreen").textContent = "全屏";
      }).catch(() => {});
    }
  }
  function hideBootSplash() {
    const splash = $("bootSplash");
    if (!splash) return;
    splash.classList.add("off");
    splash.setAttribute("hidden", "");
    splash.style.display = "none";
  }
  function runBootSplash() {
    const splash = $("bootSplash");
    if (!splash) return;
    if (/[?&]demo=/.test(location.search) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      hideBootSplash();
      return;
    }
    setTimeout(hideBootSplash, 1750);
  }
  function applyQuickBet(kind) {
    if (!pageBetting() || busy) return;
    ensureTower();
    if (kind === "quarter") bet = M.betQuarter(credits, tower.floor || 1);
    else if (kind === "half") bet = M.betHalf(credits, tower.floor || 1);
    else if (kind === "allin") {
      bet = M.betAllIn(credits, tower.floor || 1);
      unlockAch("allin_maiden");
    }
    save();
    render();
  }
  function noteStakePlaced(stake) {
    ensureTower();
    stake = Math.max(0, Math.floor(stake || 0));
    tower.playedGames = tower.playedGames || {};
    tower.playedGames[page] = true;
    // called before credits are deducted
    const pre = Math.max(0, Math.floor(credits));
    const minPre = M.minBetAmount(pre, tower.floor || 1);
    meta.stats = meta.stats || {};
    if (stake === minPre) {
      meta.stats.minBetHands = (meta.stats.minBetHands || 0) + 1;
      if (meta.stats.minBetHands >= 10) unlockAch("minbet_monk");
    }
    const q = M.betQuarter(pre, tower.floor || 1);
    tower._lastStakeWasQuarter = stake === q;
    if (stake >= pre && pre > 0) unlockAch("allin_maiden");
    if (pre >= 100000) unlockAch("hundred_k");
  }

  function syncBet() {
    ensureTower();
    if (tower.buffs.goldenReady) {
      if (bet < 1) bet = M.betQuarter(Math.max(credits, 1), tower.floor || 1);
      return;
    }
    if (credits < 1) { bet = 0; return; }
    bet = M.clampBet(bet || M.betQuarter(credits, tower.floor || 1), credits, tower.floor || 1);
  }
  function towerPlayable() {
    return tower.phase === "playing";
  }
  function pageBetting() {
    if (tower.phase !== "playing") return false;
    return (page === "poker" && phase === "bet")
      || (page === "bj" && bj.phase === "bet")
      || (page === "bac" && bac.phase === "bet")
      || (page === "crash" && crash.phase === "bet")
      || (page === "penguin" && peng.phase === "bet")
      || (page === "slots" && slots.phase === "bet")
      || (page === "roulette" && rou.phase === "bet")
      || (M.GameKit && M.GameKit.isBetting(page, xg));
  }
  function canRefill() {
    return false;
  }
  function setBanner(id, text, kind) {
    const el = $("banner-" + id);
    if (!el) return;
    el.textContent = text;
    el.className = "banner " + (kind || "");
  }
  function stopCrash() {
    if (crash.timer) { clearInterval(crash.timer); crash.timer = null; }
  }

  function settleLeave() {
    if (page === "poker") {
      if ((phase === "won" || phase === "double") && pending > 0) {
        awardPayout(bet, pending);
      }
      phase = "bet"; cards = null; pending = 0; streak = 0; hitId = null; guessCard = null;
      bannerText = "已切页"; bannerKind = "";
    } else if (page === "bj") {
      if (bj.phase === "play") bjFinish(true);
      else if (bj.phase === "done") bj.phase = "bet";
    } else if (page === "crash" && crash.phase === "run") {
      stopCrash(); crash.phase = "bet"; crash.banner = "切页取消本局";
    } else if (page === "crash" && crash.phase === "coast") {
      stopCrash();
      crash.phase = "done";
      crash.kind = "win";
      crash.boomed = false;
      crash.banner = crashCashBanner(false);
    } else if (page === "penguin" && peng.phase === "run") {
      peng.phase = "bet"; peng.jumping = false; peng.banner = "切页取消本局";
    } else if (page === "slots" && slots.phase === "spin") {
      slots.phase = "bet";
    } else if (page === "roulette" && rou.phase === "spin") {
      if (rou.timer) { clearTimeout(rou.timer); rou.timer = null; }
      rou.phase = "bet"; rou.banner = "切页取消本局";
    } else if (M.GameKit && M.GameKit.NEW_PAGES.some(function (p) { return p.id === page; })) {
      const st = xg[page];
      if (st && st.phase === "run") { st.phase = "bet"; st.banner = "切页取消本局"; }
    }
  }
  function switchPage(next) {
    if (page === next || busy) return;
    settleLeave();
    page = next;
    const now = Date.now();
    meta.stats.pageHops = (meta.stats.pageHops || []).filter((h) => now - h.t < 60000);
    if (!meta.stats.pageHops.some((h) => h.id === next)) meta.stats.pageHops.push({ id: next, t: now });
    const uniq = new Set(meta.stats.pageHops.map((h) => h.id));
    if (uniq.size >= 5) unlockAch("tab_hopper");
    save();
    render();
  }
  function stepBet(dir) {
    if (!pageBetting() || busy) return;
    ensureTower();
    if (dir < 0) bet = M.betQuarter(credits, tower.floor || 1);
    else bet = M.betHalf(credits, tower.floor || 1);
    save();
    render();
  }
  function refill() {
    if (!canRefill()) return;
    if (credits < 10) unlockAch("broke_beauty");
    credits += 1000;
    const msg = "又领了 1000 分";
    if (page === "poker") { bannerText = msg; bannerKind = ""; }
    else if (page === "bj") bj.banner = msg;
    else if (page === "bac") bac.banner = msg;
    else if (page === "crash") crash.banner = msg;
    else if (page === "penguin") peng.banner = msg;
    else if (page === "slots") slots.banner = msg;
    else rou.banner = msg;
    checkCreditAchs();
    save();
    render();
  }

  /* poker */
  function primary() {
    unlockAudio();
    if (busy || page !== "poker") return;
    if (phase === "bet") deal();
    else if (phase === "hold") draw();
  }
  function deal() {
    if (!towerPlayable()) return;
    syncBet();
    if (bet <= 0 || (!tower.buffs.goldenReady && credits < bet)) return;
    const stake = takeStake(bet);
    if (!stake) return;
    bet = stake;
    deck = M.freshDeck(true);
    cards = deck.splice(0, 5);
    holds = [false, false, false, false, false];
    pending = 0; streak = 0; hitId = null; guessCard = null; phase = "hold";
    const live = M.evaluateHand(cards);
    bannerKind = "live";
    bannerText = live.id ? ("现牌已是" + live.title) : "点要留的牌，然后换牌";
    save(); render(); tone(440, 0, 0.05, "square", 0.03); lock(400);
  }
  function draw() {
    cards = cards.map((c, i) => (holds[i] ? c : deck.pop()));
    const hand = M.evaluateHand(cards);
    hitId = hand.id; guessCard = null;
    if (hand.id) {
      pending = hand.mult * bet; phase = "won";
      bannerKind = hand.mult >= 20 ? "mega" : "win";
      bannerText = hand.title + " · +" + M.money(pending);
      if (hand.mult >= 20) celebrate();
      tone(659, 0, 0.08, "square", 0.03);
    } else {
      pending = 0; phase = "bet"; bannerKind = "lose"; bannerText = "未中奖"; flash = "lose";
      noteLoss(bet);
      tone(180, 0, 0.12, "sawtooth", 0.03);
    }
    if (credits > best) best = credits;
    save(); render(); lock(420);
  }
  function startDouble() {
    if (busy || page !== "poker" || phase !== "won" || pending <= 0 || streak >= 4) return;
    phase = "double"; guessCard = null; bannerKind = "win";
    bannerText = "比倍中，待收 " + M.money(pending);
    save(); render();
  }
  function guess(side) {
    if (page !== "poker" || phase !== "double" || busy || streak >= 4) return;
    unlockAudio();
    const card = M.freshDeck(true)[0];
    guessCard = card;
    const sideName = M.doubleSide(card);
    const name = M.cardName(card);
    if (sideName === "tie") { bannerText = "开出 " + name + "，平局"; save(); render(); return; }
    if (sideName === "joker" || sideName === side) {
      pending *= 2; streak += 1; bannerKind = "mega";
      bannerText = "猜对，待收 " + M.money(pending);
      if (streak >= 4) { phase = "won"; bannerText = "连赢6次，先收下 " + M.money(pending); }
    } else {
      pending = 0; streak = 0; phase = "bet"; hitId = null; bannerKind = "lose";
      bannerText = "开出 " + name + "，比倍没中"; flash = "lose";
      noteLoss(bet);
    }
    save(); render();
  }
  function take() {
    if (busy || page !== "poker" || (phase !== "won" && phase !== "double") || pending <= 0) return;
    const got = awardPayout(bet, pending);
    bannerText = "收下 " + M.money(got.add);
    pending = 0; streak = 0; guessCard = null; phase = "bet"; flash = "win"; bannerKind = "win";
    unlockAch("poker_take");
    bumpChallenge("poker_take", 1);
    checkCreditAchs();
    save(); render();
  }

  /* bj */
  function bjDeal() {
    unlockAudio();
    if (busy || page !== "bj") return;
    if (bj.phase === "bet" && !towerPlayable()) return;
    if (bj.phase === "done") {
      bj.phase = "bet";
      bj.result = "—";
      bj.banner = "可改注，再发牌";
      bj.kind = "";
      save();
      render();
      return;
    }
    if (bj.phase !== "bet") return;
    syncBet();
    if (bet <= 0 || (!tower.buffs.goldenReady && credits < bet)) return;
    const stake = takeStake(bet);
    if (!stake) return;
    bet = stake;
    bj.stake = stake;
    bj.deck = M.freshDeck(false);
    bj.player = [bj.deck.pop(), bj.deck.pop()];
    bj.dealer = [bj.deck.pop(), bj.deck.pop()];
    bj.hideHole = true;
    bj.canDouble = credits >= bj.stake;
    bj.result = "进行中";
    const pBJ = M.isBlackjack(bj.player);
    const dBJ = M.isBlackjack(bj.dealer);
    if (pBJ || dBJ) {
      bj.hideHole = false;
      if (pBJ) {
        const win = Math.floor(bj.stake * ((M.Engine && M.Engine.BJ_NATURAL) || 3));
        const got = awardPayout(bj.stake, win);
        bj.result = "黑杰克 +" + M.money(got.add); bj.kind = "mega"; bj.banner = (dBJ ? "你的黑杰克压过庄家 · +" : "黑杰克！+") + M.money(got.add); celebrate();
        unlockAch("bj_natural");
        bumpChallenge("bj_win", 1);
      } else { bj.result = "庄家黑杰克"; bj.kind = "lose"; bj.banner = "庄家黑杰克"; flash = "lose"; noteLoss(bj.stake); }
      bj.phase = "done"; bj.canDouble = false;
      if (credits > best) best = credits;
      checkCreditAchs();
    } else {
      bj.phase = "play"; bj.kind = "live"; bj.banner = "你 " + M.handValue(bj.player) + " 点";
    }
    save(); render(); lock(300);
  }
  function bjHit() {
    if (busy || page !== "bj" || bj.phase !== "play") return;
    bj.player.push(bj.deck.pop());
    bj.canDouble = false;
    const t = M.handValue(bj.player);
    if (t > 21) {
      bj.hideHole = false; bj.phase = "done"; bj.result = "你爆了"; bj.kind = "lose";
      bj.banner = "你 " + t + " 点，爆了"; flash = "lose";
      noteLoss(bj.stake);
    } else { bj.kind = "live"; bj.banner = "你 " + t + " 点"; }
    save(); render();
  }
  function bjStand() {
    if (busy || page !== "bj" || bj.phase !== "play") return;
    bjFinish(false);
  }
  function bjDoubleDown() {
    if (busy || page !== "bj" || bj.phase !== "play" || !bj.canDouble || credits < bj.stake) return;
    if (credits < bj.stake) return;
    credits -= bj.stake; bj.stake *= 2; bj.player.push(bj.deck.pop()); bj.canDouble = false;
    tower.lastBet = { stake: bj.stake, free: false, at: Date.now() };
    if (M.handValue(bj.player) > 21) {
      bj.hideHole = false; bj.phase = "done"; bj.result = "双倍后爆了"; bj.kind = "lose";
      bj.banner = "双倍后爆了"; flash = "lose"; noteLoss(bj.stake); save(); render(); return;
    }
    bjFinish(false);
  }
  function bjFinish(fromLeave) {
    bj.hideHole = false; bj.canDouble = false;
    while (M.handValue(bj.dealer) < 17) bj.dealer.push(bj.deck.pop());
    const p = M.handValue(bj.player);
    const d = M.handValue(bj.dealer);
    if (d > 21 || p > d) {
      const got = awardPayout(bj.stake, Math.floor(bj.stake * ((M.Engine && M.Engine.BJ_WIN) || 2)));
      bj.result = "你赢 +" + M.money(got.add); bj.kind = "win";
      bj.banner = "你" + p + " 庄" + d + " +" + M.money(got.add); flash = "win";
      bumpChallenge("bj_win", 1);
    } else if (p === d) {
      awardPayout(bj.stake, bj.stake);
      bj.result = "平局"; bj.kind = "win"; bj.banner = "平局退注";
    } else {
      bj.result = "庄家赢"; bj.kind = "lose"; bj.banner = "你" + p + " 庄" + d; flash = "lose";
      noteLoss(bj.stake);
    }
    if (fromLeave) bj.banner = "切页结算 · " + bj.banner;
    bj.phase = "done";
    if (credits > best) best = credits;
    checkCreditAchs();
    save(); render();
  }

  /* bac */
  function bacDeal() {
    unlockAudio();
    if (busy || page !== "bac") return;
    if (bac.phase === "bet" && !towerPlayable()) return;
    if (bac.phase === "done") {
      bac.phase = "bet";
      bac.result = "—";
      bac.player = [];
      bac.banker = [];
      bac.banner = "可换边，再开牌";
      bac.kind = "";
      save();
      render();
      return;
    }
    if (bac.phase !== "bet") return;
    if (!bac.side) { bac.banner = "先选闲/庄/和"; bac.kind = "live"; render(); return; }
    syncBet();
    if (bet <= 0 || (!tower.buffs.goldenReady && credits < bet)) return;
    const stake = takeStake(bet);
    if (!stake) return;
    bet = stake;
    bac.deck = M.freshDeck(false);
    bac.player = [bac.deck.pop(), bac.deck.pop()];
    bac.banker = [bac.deck.pop(), bac.deck.pop()];
    // GWYF: two cards each only
    const p = M.bacPoint(bac.player);
    const b = M.bacPoint(bac.banker);
    let winner = "tie";
    if (p > b) winner = "player";
    else if (b > p) winner = "banker";
    bac.result = "闲" + p + " 庄" + b;
    if (winner === "tie") {
      if (bac.side === "tie") {
        const got = awardPayout(stake, Math.floor(stake * ((M.Engine && M.Engine.BAC_TIE) || 8))); bac.kind = "mega"; bac.banner = "和！+" + M.money(got.add); celebrate();
        flash = "win";
        bumpChallenge("bac_win", 1);
        meta.stats.bacTieLoss = 0;
      } else {
        bac.kind = "lose"; bac.banner = "开和，闲/庄注作废"; flash = "lose";
        noteLoss(stake);
        meta.stats.bacTieLoss = (meta.stats.bacTieLoss || 0) + 1;
      }
    } else if (bac.side === winner) {
      const bacMult = winner === "banker" ? ((M.Engine && M.Engine.BAC_BANKER) || 2) : ((M.Engine && M.Engine.BAC_PLAYER) || 2);
      const got = awardPayout(stake, Math.floor(stake * bacMult)); bac.kind = "win";
      bac.banner = (winner === "player" ? "闲" : "庄") + "赢 +" + M.money(got.add); flash = "win";
      bumpChallenge("bac_win", 1);
      meta.stats.bacTieLoss = 0;
    } else {
      bac.kind = "lose"; bac.banner = (winner === "player" ? "闲" : "庄") + "赢，这注没了"; flash = "lose";
      noteLoss(stake);
      if (bac.side === "tie") {
        meta.stats.bacTieLoss = (meta.stats.bacTieLoss || 0) + 1;
        if (meta.stats.bacTieLoss >= 5) unlockAch("tie_addict");
      } else meta.stats.bacTieLoss = 0;
    }
    bac.phase = "done";
    if (credits > best) best = credits;
    checkCreditAchs();
    save(); render(); lock(280);
  }

  /* crash */
  let crashTrailPts = [];
  let crashPulseAt = 1;
  function crashProgress(mult) {
    return Math.min(1, Math.log10(Math.max(1, mult || 1)) / 2);
  }
  function crashPos(t) {
    const ease = Math.pow(t, 1.35);
    return {
      left: 8 + t * 78,
      bottom: 10 + ease * 72,
      rot: -28 - t * 28
    };
  }
  function crashMultClass(mult, pulse) {
    let tier = "tier1";
    if (mult >= 25) tier = "tier5";
    else if (mult >= 10) tier = "tier4";
    else if (mult >= 5) tier = "tier3";
    else if (mult >= 2) tier = "tier2";
    return "big-mult " + tier + (pulse ? " pulse" : "");
  }
  function setCrashMult(pulse) {
    const el = $("crashMult");
    if (!el) return;
    el.textContent = crash.mult.toFixed(2) + "x";
    el.className = crashMultClass(crash.mult, !!pulse);
  }
  function updateCrashTrail(t, reset) {
    const glow = $("crashTrailGlow");
    const core = $("crashTrailPath");
    if (!glow || !core) return;
    if (reset) crashTrailPts = [];
    const p = crashPos(t);
    const x = (p.left / 100) * 400;
    const y = 180 - (p.bottom / 100) * 180;
    if (!crashTrailPts.length) crashTrailPts.push([x, y]);
    else {
      const last = crashTrailPts[crashTrailPts.length - 1];
      if (Math.hypot(x - last[0], y - last[1]) >= 4) crashTrailPts.push([x, y]);
    }
    if (crashTrailPts.length < 2) {
      glow.setAttribute("d", "");
      core.setAttribute("d", "");
      return;
    }
    let d = "M " + crashTrailPts[0][0].toFixed(1) + " " + crashTrailPts[0][1].toFixed(1);
    for (let i = 1; i < crashTrailPts.length; i++) {
      d += " L " + crashTrailPts[i][0].toFixed(1) + " " + crashTrailPts[i][1].toFixed(1);
    }
    glow.setAttribute("d", d);
    core.setAttribute("d", d);
  }
  function setRocketFlight() {
    const rocket = $("crashRocket");
    if (!rocket) return;
    const t = crashProgress(crash.mult);
    const p = crashPos(t);
    rocket.style.left = p.left + "%";
    rocket.style.bottom = p.bottom + "%";
    rocket.style.transform = "rotate(" + p.rot + "deg)";
    updateCrashTrail(t, false);
  }
  function crashExplode() {
    const rocket = $("crashRocket");
    const boom = $("crashBoom");
    const t = crashProgress(crash.mult);
    const p = crashPos(t);
    if (rocket) {
      rocket.classList.remove("fly");
      rocket.classList.add("crash");
    }
    if (boom) {
      boom.hidden = false;
      boom.style.left = p.left + "%";
      boom.style.top = (100 - p.bottom) + "%";
    }
  }
  function crashStart() {
    unlockAudio();
    if (busy || page !== "crash") return;
    if (crash.phase === "bet" && !towerPlayable()) return;
    if (crash.phase === "done") {
      crash.phase = "bet";
      crash.mult = 1;
      crash.banner = "可改注，再起飞";
      crash.kind = "";
      crash.cashedAt = 0;
      crash.gotAdd = 0;
      crash.boomed = false;
      resetRocket();
      save();
      render();
      return;
    }
    if (crash.phase !== "bet") return;
    syncBet();
    if (bet <= 0 || (!tower.buffs.goldenReady && credits < bet)) return;
    const stake = takeStake(bet);
    if (!stake) return;
    bet = stake;
    crash.stake = stake; crash.mult = 1; crash.at = M.crashAt();
    crash.cashedAt = 0; crash.gotAdd = 0; crash.boomed = false;
    crash.phase = "run"; crash.kind = "live"; crash.banner = "飞起来了，看好时机收下";
    crashPulseAt = 1;
    resetRocket();
    const rocket = $("crashRocket");
    if (rocket) rocket.classList.add("fly");
    save(); render(); stopCrash();
    crash.timer = setInterval(() => {
      if (crash.phase !== "run" && crash.phase !== "coast") return;
      crash.mult = Math.min(crash.at, Math.round((crash.mult + 0.01 + crash.mult * 0.012) * 100) / 100);
      if (crash.mult >= crash.at) {
        stopCrash();
        if (crash.phase === "coast") {
          crash.phase = "done";
          crash.kind = "win";
          crash.boomed = true;
          crash.banner = crashCashBanner(true);
          setRocketFlight();
          crashExplode();
          tone(140, 0, 0.14, "sawtooth", 0.03);
        } else {
          crash.phase = "done"; crash.kind = "lose";
          crash.banner = "炸了 @ " + crash.at.toFixed(2) + "x"; flash = "lose";
          noteLoss(crash.stake);
          setRocketFlight();
          crashExplode();
          tone(140, 0, 0.14, "sawtooth", 0.03);
          if (crash.at <= 1.05) unlockAch("early_bird");
          if (crash.at >= 10) unlockAch("greed_snake");
        }
        if (credits > best) best = credits;
        checkCreditAchs();
        save(); render();
      } else {
        renderCrashLive();
        save();
      }
    }, 80);
    lock(180);
  }
  function crashCashBanner(exploded) {
    const at = Number(crash.cashedAt || crash.mult || 1);
    const add = M.money(crash.gotAdd || 0);
    const peak = Number(crash.at || 0).toFixed(2);
    if (exploded) return "收下 " + at.toFixed(2) + "x · +" + add + " · 后来炸在 " + peak + "x";
    return "收下 " + at.toFixed(2) + "x · +" + add + " · 本来能跑到 " + peak + "x";
  }
  function crashCash() {
    if (page !== "crash" || crash.phase !== "run") return;
    const win = Math.floor(crash.stake * crash.mult);
    const got = awardPayout(crash.stake, win);
    crash.cashedAt = crash.mult;
    crash.gotAdd = got.add;
    crash.kind = "win";
    flash = "win";
    if (crash.mult >= 1.5) unlockAch("crash_cash2");
    if (crash.mult >= 3) bumpChallenge("crash_3x", 1);
    tone(880, 0, 0.08, "square", 0.03);
    checkCreditAchs();
    if (crash.at >= 20) {
      crash.phase = "coast";
      crash.boomed = false;
      crash.banner = "收下 " + crash.cashedAt.toFixed(2) + "x · +" + M.money(got.add) + " · 火箭继续飞";
      const rocket = $("crashRocket");
      if (rocket) rocket.classList.add("fly");
      save(); render();
      return;
    }
    stopCrash();
    const rocket = $("crashRocket");
    if (rocket) rocket.classList.remove("fly");
    crash.phase = "done";
    crash.boomed = false;
    crash.banner = crashCashBanner(false);
    save(); render();
  }
  function resetRocket() {
    const rocket = $("crashRocket");
    const boom = $("crashBoom");
    if (!rocket) return;
    rocket.hidden = false;
    rocket.classList.remove("fly", "crash");
    rocket.style.opacity = "1";
    const p = crashPos(0);
    rocket.style.left = p.left + "%";
    rocket.style.bottom = p.bottom + "%";
    rocket.style.transform = "rotate(" + p.rot + "deg)";
    crashTrailPts = [];
    updateCrashTrail(0, true);
    if (boom) {
      boom.hidden = true;
      boom.style.left = "";
      boom.style.top = "";
    }
  }
  function renderCrashLive() {
    const pulse = crash.mult - crashPulseAt >= 0.08 || crash.mult >= crashPulseAt + 0.08;
    if (pulse) crashPulseAt = crash.mult;
    setCrashMult(pulse);
    if (pulse) {
      const el = $("crashMult");
      if (el) {
        el.classList.remove("pulse");
        void el.offsetWidth;
        el.classList.add("pulse");
      }
    }
    const shown = crash.cashedAt > 0 ? crash.cashedAt : crash.mult;
    $("crashPay").textContent = M.money(Math.floor(crash.stake * shown));
    setRocketFlight();
    setBanner("crash", crash.banner, crash.kind);
  }

  /* penguin */
  function resetPenguinVisual() {
    const face = $("pengFace");
    if (!face) return;
    face.classList.remove("fall", "jump");
    face.style.opacity = "1";
    face.style.transform = "";
    face.textContent = "🐧";
  }
  function placePenguin(step, animate) {
    const face = $("pengFace");
    const row = $("iceRow");
    if (!face || !row || !row.children.length) return;
    const idx = Math.max(0, Math.min(step, row.children.length - 1));
    const tile = row.children[idx];
    const left = tile.offsetLeft + (tile.offsetWidth - face.offsetWidth) / 2;
    face.style.left = left + "px";
    face.classList.remove("fall");
    face.style.opacity = "1";
    if (animate) {
      face.classList.remove("jump");
      void face.offsetWidth;
      face.classList.add("jump");
      setTimeout(() => face.classList.remove("jump"), 400);
    }
  }
  function pengStart() {
    unlockAudio();
    if (busy || page !== "penguin" || peng.jumping) return;
    if (peng.phase === "bet" && !towerPlayable()) return;
    if (peng.phase === "done") {
      peng.phase = "bet";
      peng.banner = "可改注，再开始";
      peng.kind = "";
      peng.jumping = false;
      resetPenguinVisual();
      save();
      render();
      return;
    }
    if (peng.phase !== "bet") return;
    syncBet();
    if (bet <= 0 || (!tower.buffs.goldenReady && credits < bet)) return;
    const stake = takeStake(bet);
    if (!stake) return;
    bet = stake;
    peng.stake = stake; peng.step = 0; peng.alive = true; peng.jumping = false; peng.phase = "run";
    peng.kind = "live"; peng.banner = "点前进，或中途收下";
    resetPenguinVisual();
    save(); render();
    requestAnimationFrame(() => placePenguin(0, false));
  }
  function pengGo() {
    if (page !== "penguin" || peng.phase !== "run" || !peng.alive || peng.jumping) return;
    const idx = peng.step;
    const pengLen = (M.Engine && M.Engine.PENG) ? M.Engine.PENG.length : M.PENG_MULTS.length;
    if (idx >= pengLen) { pengCash(); return; }
    peng.jumping = true;
    placePenguin(idx, true);
    tone(520, 0, 0.04, "square", 0.02);
    setTimeout(() => {
      const forcePass = (idx === 0 && M.Engine && M.Engine.guards && M.Engine.guards.penguinSkipStep1);
      if (forcePass && M.Engine) M.Engine.guards.penguinSkipStep1 = false;
      const pengFail = (M.Engine && M.Engine.PENG && M.Engine.PENG[idx]) ? M.Engine.PENG[idx].fail : M.PENG_FAIL[idx];
      if (!forcePass && Math.random() < pengFail) {
        peng.alive = false; peng.phase = "done"; peng.kind = "lose"; peng.jumping = false;
        peng.banner = "第" + (idx + 1) + "步掉水了"; flash = "lose";
        if (idx === 0 && M.Engine && M.Engine.guards) M.Engine.guards.penguinSkipStep1 = true;
        if (idx === 0) unlockAch("peng_splash");
        noteLoss(peng.stake);
        const face = $("pengFace");
        face.textContent = "🐧";
        face.classList.add("fall");
        tone(150, 0, 0.12, "sawtooth", 0.03);
        if (idx === 0) unlockAch("peng_splash");
        save(); render(); return;
      }
      peng.step += 1;
      peng.kind = "live";
      const pengMult = (M.Engine && M.Engine.PENG && M.Engine.PENG[peng.step - 1]) ? M.Engine.PENG[peng.step - 1].mult : M.PENG_MULTS[peng.step - 1];
      peng.banner = "走到第" + peng.step + "步 · " + pengMult + "x";
      if (peng.step >= ((M.Engine && M.Engine.PENG) ? M.Engine.PENG.length : M.PENG_MULTS.length)) {
        const win = Math.floor(peng.stake * ((M.Engine && M.Engine.PENG && M.Engine.PENG[peng.step - 1]) ? M.Engine.PENG[peng.step - 1].mult : M.PENG_MULTS[peng.step - 1]));
        const got = awardPayout(peng.stake, win);
        peng.phase = "done"; peng.kind = "mega";
        peng.banner = "过河成功 +" + M.money(got.add); flash = "win"; celebrate();
        if (peng.step >= ((M.Engine && M.Engine.PENG) ? M.Engine.PENG.length : M.PENG_MULTS.length)) unlockAch("peng_saint");
        if (((M.Engine && M.Engine.PENG && M.Engine.PENG[peng.step - 1]) ? M.Engine.PENG[peng.step - 1].mult : M.PENG_MULTS[peng.step - 1]) >= 1.9) bumpChallenge("peng_3x", 1);
        checkCreditAchs();
      }
      peng.jumping = false;
      save(); render();
      placePenguin(Math.min(peng.step, ((M.Engine && M.Engine.PENG) ? M.Engine.PENG.length : M.PENG_MULTS.length) - 1), false);
    }, 320);
  }
  function pengCash() {
    if (page !== "penguin" || peng.phase !== "run" || peng.step <= 0 || peng.jumping) return;
    const win = Math.floor(peng.stake * ((M.Engine && M.Engine.PENG && M.Engine.PENG[peng.step - 1]) ? M.Engine.PENG[peng.step - 1].mult : M.PENG_MULTS[peng.step - 1]));
    const got = awardPayout(peng.stake, win);
    peng.phase = "done"; peng.kind = "win";
    peng.banner = "收下 " + ((M.Engine && M.Engine.PENG && M.Engine.PENG[peng.step - 1]) ? M.Engine.PENG[peng.step - 1].mult : M.PENG_MULTS[peng.step - 1]) + "x · +" + M.money(got.add);
    flash = "win";
    if (((M.Engine && M.Engine.PENG && M.Engine.PENG[peng.step - 1]) ? M.Engine.PENG[peng.step - 1].mult : M.PENG_MULTS[peng.step - 1]) >= 1.9) bumpChallenge("peng_3x", 1);
    checkCreditAchs();
    save(); render();
  }

  /* slots */
  function ensureSlotGrid() {
    const box = $("slotGrid");
    if (!box || box.children.length === 9) return;
    box.innerHTML = Array.from({ length: 9 }, (_, i) =>
      '<div class="reel" id="sg' + i + '">' + (slots.grid[i] || "🍒") + "</div>"
    ).join("");
  }
  function slotsSpin() {
    unlockAudio();
    if (busy || page !== "slots") return;
    if (slots.phase === "bet" && !towerPlayable()) return;
    if (slots.phase === "done") {
      slots.phase = "bet";
      slots.banner = "可改注，再转动";
      slots.kind = "";
      save();
      render();
      return;
    }
    if (slots.phase !== "bet") return;
    syncBet();
    if (bet <= 0 || (!tower.buffs.goldenReady && credits < bet)) return;
    const stake = takeStake(bet);
    if (!stake) return;
    bet = stake;
    slots.stake = stake;
    slots.phase = "spin"; slots.kind = "live"; slots.banner = "转动中…"; slots.mult = 0;
    ensureSlotGrid();
    for (let i = 0; i < 9; i++) {
      const el = $("sg" + i);
      if (el) { el.classList.add("spin"); el.classList.remove("win"); }
    }
    save(); render();
    const final = Array.from({ length: 9 }, () => M.pickSlot());
    let tick = 0;
    const iv = setInterval(() => {
      tick += 1;
      for (let i = 0; i < 9; i++) {
        const el = $("sg" + i);
        if (el) el.textContent = M.pickSlot();
      }
      if (tick > 14) {
        clearInterval(iv);
        final.forEach((v, i) => {
          const el = $("sg" + i);
          if (!el) return;
          el.textContent = v;
          el.classList.remove("spin");
        });
        slots.grid = final;
        const stakeNow = slots.stake || bet;
        const result = M.slotsPay(final, stakeNow);
        slots.mult = result.mult;
        result.cells.forEach((i) => {
          const el = $("sg" + i);
          if (el) el.classList.add("win");
        });
        if (result.win > 0) {
          const got = awardPayout(stakeNow, result.win);
          slots.kind = result.mult >= 10 ? "mega" : "win";
          slots.banner = result.mult.toFixed(2) + "x · +" + M.money(got.add);
          flash = "win";
          if (result.mult >= 2) bumpChallenge("slots_2x", 1);
          if (result.mult >= 10) celebrate();
          tone(780, 0, 0.1, "square", 0.03);
        } else {
          slots.kind = "lose"; slots.banner = "没中"; flash = "lose";
          noteLoss(stakeNow);
          tone(160, 0, 0.1, "sawtooth", 0.03);
          unlockAch("fruit_zero");
        }
        slots.phase = "done";
        if (credits > best) best = credits;
        checkCreditAchs();
        save(); render();
      }
    }, 70);
  }

  /* roulette */
  function ensureRouWheel() {
    const svg = $("rouFace");
    if (!svg || svg.dataset.ready === "rb-odd") return;
    const cx = 100, cy = 100, R = 98, rIn = 50;
    const N = M.ROU_ORDER.length;
    const slice = (Math.PI * 2) / N;
    let html = '<circle cx="100" cy="100" r="99.2" fill="#0a1018" stroke="#49d4ff" stroke-width="2.4"/>';
    M.ROU_ORDER.forEach((num, i) => {
      const a0 = -Math.PI / 2 + i * slice;
      const a1 = a0 + slice;
      const x0 = cx + R * Math.cos(a0), y0 = cy + R * Math.sin(a0);
      const x1 = cx + R * Math.cos(a1), y1 = cy + R * Math.sin(a1);
      const xi0 = cx + rIn * Math.cos(a0), yi0 = cy + rIn * Math.sin(a0);
      const xi1 = cx + rIn * Math.cos(a1), yi1 = cy + rIn * Math.sin(a1);
      const fill = num === 0 ? "#1faa5a" : (num % 2 === 1 ? "#c41228" : "#151515");
      const d = "M " + xi0.toFixed(2) + " " + yi0.toFixed(2) +
        " L " + x0.toFixed(2) + " " + y0.toFixed(2) +
        " A " + R + " " + R + " 0 0 1 " + x1.toFixed(2) + " " + y1.toFixed(2) +
        " L " + xi1.toFixed(2) + " " + yi1.toFixed(2) +
        " A " + rIn + " " + rIn + " 0 0 0 " + xi0.toFixed(2) + " " + yi0.toFixed(2) + " Z";
      html += '<path data-n="' + num + '" d="' + d + '" fill="' + fill + '" stroke="#0a0a0a" stroke-width="0.55"/>';
      const am = a0 + slice / 2;
      const tr = (R + rIn) / 2;
      const tx = cx + tr * Math.cos(am);
      const ty = cy + tr * Math.sin(am);
      const deg = (am * 180) / Math.PI + 90;
      html += '<text data-n="' + num + '" x="' + tx.toFixed(2) + '" y="' + ty.toFixed(2) +
        '" fill="#fff" font-size="7" font-weight="800" font-family="Consolas,monospace" text-anchor="middle" dominant-baseline="middle" transform="rotate(' +
        deg.toFixed(2) + " " + tx.toFixed(2) + " " + ty.toFixed(2) + ')">' + num + "</text>";
    });
    html += '<circle cx="100" cy="100" r="49" fill="#0c1520" stroke="rgba(73,212,255,.35)" stroke-width="1"/>';
    svg.innerHTML = html;
    svg.dataset.ready = "rb-odd";
  }
  function setRouPointer(deg, animate) {
    const el = $("rouPointer");
    if (!el) return;
    if (!animate) {
      el.style.transition = "none";
      el.style.transform = "rotate(" + deg + "deg)";
      void el.offsetWidth;
      el.style.transition = "";
    } else {
      el.style.transform = "rotate(" + deg + "deg)";
    }
  }
  function markRouHit(n) {
    document.querySelectorAll("#rouFace path[data-n], #rouFace text[data-n]").forEach((node) => {
      node.classList.toggle("hit", Number(node.getAttribute("data-n")) === n);
    });
  }
  function setRouHub(n, spinning) {
    const hub = $("wheelNum");
    const box = hub && hub.parentElement;
    if (!hub || !box) return;
    box.classList.remove("spinning", "zero");
    if (spinning) {
      hub.textContent = "…";
      box.classList.add("spinning");
      return;
    }
    if (n == null || n === "") {
      hub.textContent = "—";
      return;
    }
    hub.textContent = String(n);
    if (n === 0) box.classList.add("zero");
  }
  function rouSpin() {
    unlockAudio();
    if (busy || page !== "roulette") return;
    if (rou.phase === "bet" && !towerPlayable()) return;
    if (rou.phase === "done") {
      rou.phase = "bet";
      rou.result = "—";
      rou.banner = "可换押法，再转轮";
      rou.kind = "";
      save();
      render();
      return;
    }
    if (rou.phase !== "bet") return;
    if (!rou.side) { rou.banner = "先选押法"; rou.kind = "live"; render(); return; }
    syncBet();
    if (bet <= 0 || (!tower.buffs.goldenReady && credits < bet)) return;
    const stake = takeStake(bet);
    if (!stake) return;
    bet = stake;
    ensureRouWheel();
    markRouHit(-1);
    rou.phase = "spin"; rou.kind = "live"; rou.banner = "指针转动中…";
    const n = M.randInt(37);
    rou.n = n;
    const target = M.rouAngle(n);
    const cur = ((rou.rot || 0) % 360 + 360) % 360;
    let delta = (target - cur + 360) % 360;
    if (delta < 40) delta += 360;
    rou.rot = (rou.rot || 0) + 1800 + delta;
    setRouHub(null, true);
    setRouPointer(rou.rot, true);
    tone(420, 0, 0.05, "square", 0.02);
    save(); render();
    if (rou.timer) clearTimeout(rou.timer);
    rou.timer = setTimeout(() => {
      rou.timer = null;
      if (page !== "roulette" || rou.phase !== "spin") return;
      const color = n === 0 ? "绿" : (M.RED.has(n) ? "红" : "黑");
      setRouHub(n, false);
      markRouHit(n);
      rou.result = n + " · " + color;
      let win = 0;
      const s = rou.side;
      const evenMult = 2;
      if (s === "zero") win = (n === 0) ? Math.floor(stake * 36) : 0;
      else if (n === 0) win = 0; // European: even-money loses on 0
      else {
        if (s === "red" && M.RED.has(n)) win = Math.floor(stake * evenMult);
        if (s === "black" && !M.RED.has(n)) win = Math.floor(stake * evenMult);
        if (s === "odd" && n % 2 === 1) win = Math.floor(stake * evenMult);
        if (s === "even" && n % 2 === 0) win = Math.floor(stake * evenMult);
        if (s === "low" && n >= 1 && n <= 18) win = Math.floor(stake * evenMult);
        if (s === "high" && n >= 19 && n <= 36) win = Math.floor(stake * evenMult);
      }
      if (n === 0) unlockAch("rou_zero");
      if (win > 0) {
        const got = awardPayout(stake, win);
        rou.kind = s === "zero" ? "mega" : "win";
        rou.banner = "开 " + n + "，+" + M.money(got.add); flash = "win";
        bumpChallenge("rou_win", 1);
        if (s === "zero") celebrate();
        tone(880, 0, 0.08, "square", 0.03);
      } else {
        rou.kind = "lose"; rou.banner = "开 " + n + "，没中"; flash = "lose";
        noteLoss(stake);
        tone(160, 0, 0.12, "sawtooth", 0.03);
      }
      rou.phase = "done";
      if (credits > best) best = credits;
      checkCreditAchs();
      save(); render();
    }, 3300);
  }

  function chipSvg(color) {
    return '<svg class="credit-chip ' + color + '" viewBox="0 0 40 28" aria-hidden="true">' +
      '<ellipse class="edge" cx="20" cy="17.2" rx="16.2" ry="8.6"/>' +
      '<ellipse class="face" cx="20" cy="12.2" rx="16.2" ry="8.6"/>' +
      '<ellipse class="rim" cx="20" cy="12.2" rx="13.4" ry="6.8"/>' +
      '<ellipse class="core" cx="20" cy="12.2" rx="5.4" ry="2.9"/>' +
      '<ellipse class="shine" cx="14.5" cy="9.2" rx="5.5" ry="2.2"/>' +
      "</svg>";
  }
  function chipColorsFor(amount) {
    const denoms = [
      { v: 25000, c: "gold" },
      { v: 10000, c: "black" },
      { v: 5000, c: "purple" },
      { v: 1000, c: "green" },
      { v: 500, c: "blue" },
      { v: 100, c: "red" },
      { v: 25, c: "white" }
    ];
    const out = [];
    let left = Math.max(0, Math.floor(amount));
    for (let i = 0; i < denoms.length; i++) {
      const d = denoms[i];
      let n = Math.floor(left / d.v);
      left -= n * d.v;
      n = Math.min(n, 4);
      for (let j = 0; j < n; j++) out.push(d.c);
    }
    if (!out.length && amount > 0) out.push("white");
    return out.slice(0, 10);
  }
  function chipPyramidRows(n) {
    if (n <= 0) return [];
    if (n === 1) return [1];
    if (n === 2) return [1, 1];
    const rowsBottom = [];
    let left = n;
    let w = Math.min(4, Math.ceil((Math.sqrt(8 * n + 1) - 1) / 2));
    while (left > 0) {
      const take = Math.min(w, left);
      rowsBottom.push(take);
      left -= take;
      w = Math.max(1, Math.min(w - 1, left));
    }
    return rowsBottom.reverse();
  }
  function ensureCreditUi() {
    document.querySelectorAll(".credit-box").forEach((box) => {
      if (box.querySelector(".credit-row")) return;
      const num = box.querySelector(".credit-num");
      if (!num) return;
      const row = document.createElement("div");
      row.className = "credit-row";
      const stack = document.createElement("div");
      stack.className = "chip-stack";
      num.replaceWith(row);
      row.appendChild(stack);
      row.appendChild(num);
    });
  }
  function renderChips() {
    ensureCreditUi();
    const colors = chipColorsFor(credits);
    const rows = chipPyramidRows(colors.length);
    const chipW = 34;
    const chipH = 24;
    const gapX = 16;
    const gapY = 8;
    const maxCols = rows.length ? Math.max.apply(null, rows) : 1;
    const stackW = Math.max(chipW, (maxCols - 1) * gapX + chipW);
    const stackH = Math.max(chipH, (rows.length - 1) * gapY + chipH);
    document.querySelectorAll(".chip-stack").forEach((stack) => {
      stack.style.width = stackW + "px";
      stack.style.height = stackH + "px";
      let idx = 0;
      const placed = [];
      rows.forEach((len, r) => {
        const rowWidth = (len - 1) * gapX + chipW;
        const offsetX = (stackW - rowWidth) / 2;
        for (let c = 0; c < len; c++) {
          placed.push({
            color: colors[idx++] || "white",
            left: offsetX + c * gapX,
            top: r * gapY,
            z: 100 + r * 10 + c
          });
        }
      });
      stack.innerHTML = placed.map((p) => chipSvg(p.color)).join("");
      [...stack.children].forEach((el, i) => {
        const p = placed[i];
        el.style.left = p.left + "px";
        el.style.top = p.top + "px";
        el.style.zIndex = String(p.z);
      });
    });
  }
  function openAdmin() {
    const dlg = $("dlg-admin");
    if (!dlg) return;
    $("adminCur").textContent = M.money(credits);
    $("adminBest").textContent = M.money(best);
    $("adminVal").value = String(credits);
    dlg.show();
    setTimeout(() => { $("adminVal").focus(); $("adminVal").select(); }, 30);
  }
  function applyAdminCredits(next) {
    credits = Math.max(0, Math.floor(Number(next) || 0));
    if (credits > best) best = credits;
    $("adminCur").textContent = M.money(credits);
    $("adminBest").textContent = M.money(best);
    $("adminVal").value = String(credits);
    unlockAch("fate_hacker");
    checkCreditAchs();
    maybeClearFloor();
    maybeFailBroke();
    save();
    render();
  }
  function render() {
    if (pageBetting()) syncBet();
    PAGES.forEach((p) => {
      const v = $("view-" + p.id);
      if (v) v.hidden = page !== p.id;
      document.querySelectorAll('.tab[data-page="' + p.id + '"]').forEach((t) => t.classList.toggle("active", page === p.id));
    });
    document.querySelector(".screen").classList.toggle("phase-hold", page === "poker" && phase === "hold");
    document.querySelectorAll(".credit-num").forEach((n) => {
      n.textContent = M.money(credits);
      n.className = "num credit-num" + (flash ? " flash-" + flash : "");
    });
    renderChips();
    document.querySelectorAll(".bet-num").forEach((n) => { n.textContent = bet ? M.money(bet) : "0"; });
    const sub = page === "poker" && pending > 0 ? ("待收 " + M.money(pending)) : (best ? ("最高 " + M.money(best)) : "");
    document.querySelectorAll(".pending-line").forEach((n) => { n.textContent = sub; });
    document.querySelectorAll(".mute-btn").forEach((b) => { b.textContent = muted ? "声音关" : "声音开"; });
    document.querySelectorAll(".bet-minus, .bet-plus, .bet-q, [data-bet-q]").forEach((b) => { b.disabled = !pageBetting() || busy; });
    document.querySelectorAll(".refill-btn").forEach((b) => { b.hidden = !canRefill(); });
    renderTowerHud();
    renderItemTray();

    if (page === "poker") renderPoker();
    else if (page === "bj") renderBj();
    else if (page === "bac") renderBac();
    else if (page === "crash") renderCrash();
    else if (page === "penguin") renderPeng();
    else if (page === "slots") renderSlots();
    else if (page === "roulette") renderRou();

    if (flash) {
      const mark = flash;
      flashCabinet(mark === "win" || mark === "mega" ? "win" : "lose");
      setTimeout(() => {
        if (flash === mark) {
          flash = "";
          document.querySelectorAll(".credit-num").forEach((n) => { n.className = "num credit-num"; });
        }
      }, 700);
    }
  }

  function renderPoker() {
    setBanner("poker", bannerText, bannerKind);
    M.PAY.forEach((row) => {
      const pts = M.money(row.mult * (bet || 0));
      const jack = document.querySelector('[data-jack="' + row.id + '"] em');
      if (jack) jack.textContent = pts;
      const tr = document.querySelector('[data-pay="' + row.id + '"]');
      if (!tr) return;
      tr.querySelector(".pts").textContent = pts;
      tr.classList.toggle("hit", row.id === hitId);
      const live = phase === "hold" ? M.evaluateHand(cards) : null;
      tr.classList.toggle("preview", phase === "hold" && live && live.id === row.id && row.id !== hitId);
    });
    $("cards").innerHTML = !cards ? M.backs(5) : cards.map((c, i) => M.cardHTML(c, i, false, holds[i])).join("");
    $("guess").hidden = phase !== "double";
    $("guessCard").innerHTML = guessCard ? M.cardHTML(guessCard, 0, true, false) : '<div class="slot"><div class="card back"></div></div>';
    const all = holds.every(Boolean);
    $("go").hidden = phase !== "bet" && phase !== "hold";
    $("go").textContent = phase === "hold" ? (all ? "开牌" : "换牌") : "发牌";
    $("go").disabled = busy || (phase === "bet" && (credits < 10 || bet <= 0));
    $("take").hidden = !((phase === "won" || phase === "double") && pending > 0);
    $("doub").hidden = !(phase === "won" && pending > 0 && streak < 6);
  }
  function renderBj() {
    setBanner("bj", bj.banner, bj.kind);
    $("bjStake").textContent = M.money(bj.stake || (bj.phase === "bet" ? bet : 0));
    $("bjResult").textContent = bj.result;
    $("playerTotal").textContent = bj.player.length ? String(M.handValue(bj.player)) : "0";
    $("dealerTotal").textContent = !bj.dealer.length ? "?" : (bj.hideHole
      ? ((bj.dealer[0].rank === 14 ? 11 : bj.dealer[0].rank >= 11 ? 10 : bj.dealer[0].rank) + "+?")
      : String(M.handValue(bj.dealer)));
    $("playerCards").innerHTML = bj.player.length ? bj.player.map((c, i) => M.cardHTML(c, i, true, false)).join("") : M.backs(2);
    $("dealerCards").innerHTML = !bj.dealer.length ? M.backs(2) : bj.dealer.map((c, i) =>
      (bj.hideHole && i === 1) ? '<div class="slot"><div class="card back"></div></div>' : M.cardHTML(c, i, true, false)
    ).join("");
    const play = bj.phase === "play";
    const wait = bj.phase === "bet" || bj.phase === "done";
    $("bjDeal").hidden = !wait;
    $("bjDeal").textContent = bj.phase === "done" ? "再来" : "发牌";
    $("bjDeal").disabled = busy || (bj.phase === "bet" && (credits < 10 || bet <= 0));
    $("bjHit").hidden = $("bjStand").hidden = $("bjDouble").hidden = !play;
    $("bjDouble").disabled = busy || !bj.canDouble;
  }
  function renderBac() {
    setBanner("bac", bac.banner, bac.kind);
    $("bacSide").textContent = bac.side ? ({ player: "闲", banker: "庄", tie: "和" }[bac.side]) : "未选";
    $("bacResult").textContent = bac.result;
    $("bacP").textContent = bac.player.length ? String(M.bacPoint(bac.player)) : "-";
    $("bacB").textContent = bac.banker.length ? String(M.bacPoint(bac.banker)) : "-";
    $("bacPlayer").innerHTML = bac.player.length ? bac.player.map((c, i) => M.cardHTML(c, i, true, false)).join("") : M.backs(2);
    $("bacBanker").innerHTML = bac.banker.length ? bac.banker.map((c, i) => M.cardHTML(c, i, true, false)).join("") : M.backs(2);
    document.querySelectorAll("#bacChoices .chip").forEach((b) => {
      b.classList.toggle("active", b.dataset.bac === bac.side);
      b.disabled = bac.phase !== "bet";
    });
    $("bacDeal").textContent = bac.phase === "done" ? "再来" : "开牌";
    $("bacDeal").disabled = busy || (bac.phase === "bet" && (credits < 10 || bet <= 0 || !bac.side)) || (bac.phase !== "bet" && bac.phase !== "done");
  }
  function renderCrash() {
    setBanner("crash", crash.banner, crash.kind);
    setCrashMult(false);
    const shown = crash.cashedAt > 0 ? crash.cashedAt : crash.mult;
    $("crashPay").textContent = M.money(Math.floor((crash.stake || 0) * shown));
    if (crash.phase === "bet") resetRocket();
    else if (crash.phase === "run" || crash.phase === "coast") {
      const rocket = $("crashRocket");
      if (rocket) {
        rocket.hidden = false;
        rocket.classList.add("fly");
        rocket.classList.remove("crash");
      }
      if ($("crashBoom")) $("crashBoom").hidden = true;
      setRocketFlight();
    } else if (crash.phase === "done" && (crash.kind === "lose" || crash.boomed)) {
      setRocketFlight();
      crashExplode();
    } else if (crash.phase === "done") {
      const rocket = $("crashRocket");
      if (rocket) {
        rocket.classList.remove("fly", "crash");
        rocket.hidden = false;
      }
      if ($("crashBoom")) $("crashBoom").hidden = true;
      setRocketFlight();
    }
    $("crashStart").hidden = crash.phase === "run" || crash.phase === "coast";
    $("crashStart").textContent = crash.phase === "done" ? "再来" : "起飞";
    $("crashStart").disabled = busy || (crash.phase === "bet" && (credits < 10 || bet <= 0));
    $("crashCash").hidden = crash.phase !== "run";
  }
  function iceFloeSvg() {
    return '<svg class="ice-art" viewBox="0 0 88 62" aria-hidden="true">' +
      '<ellipse class="floe-side" cx="44" cy="46" rx="36" ry="12" fill="#5aa8d4"/>' +
      '<ellipse class="floe-top" cx="44" cy="34" rx="36" ry="16" fill="#e8f7ff"/>' +
      '<ellipse class="floe-shine" cx="34" cy="28" rx="16" ry="6" fill="#ffffff" opacity=".55"/>' +
      '<path d="M26 33h14M48 37h11M30 39h8" stroke="#9fd0ea" stroke-width="1.8" stroke-linecap="round" fill="none" opacity=".85"/>' +
      '<ellipse cx="44" cy="34" rx="36" ry="16" fill="none" stroke="rgba(90,160,200,.35)" stroke-width="1.2"/>' +
      "</svg>";
  }
  function renderPeng() {
    setBanner("penguin", peng.banner, peng.kind);
    $("iceRow").innerHTML = M.PENG_MULTS.map((m, i) => {
      const dead = !peng.alive && i === peng.step;
      const done = i < peng.step;
      const here = peng.alive && ((peng.phase === "run" && i === Math.min(peng.step, M.PENG_MULTS.length - 1)) || (peng.phase === "done" && peng.alive && i === peng.step - 1));
      const cls = "ice" + (dead ? " dead" : done ? " done" : "") + (here ? " here" : "");
      return '<div class="' + cls + '">' + iceFloeSvg() + '<span class="ice-label">' + m + "x</span></div>";
    }).join("");
    $("pengStep").textContent = String(peng.step);
    $("pengMult").textContent = peng.step ? M.PENG_MULTS[peng.step - 1] + "x" : "—";
    $("pengPay").textContent = peng.step ? M.money(Math.floor(peng.stake * M.PENG_MULTS[peng.step - 1])) : "0";
    if (peng.phase === "bet") resetPenguinVisual();
    $("pengStart").hidden = peng.phase === "run";
    $("pengStart").textContent = peng.phase === "done" ? "再来" : "开始";
    $("pengStart").disabled = busy || (peng.phase === "bet" && (credits < 10 || bet <= 0));
    $("pengGo").hidden = $("pengCash").hidden = peng.phase !== "run";
    $("pengGo").disabled = peng.jumping;
    $("pengCash").disabled = peng.step <= 0 || peng.jumping;
    requestAnimationFrame(() => {
      let stand = 0;
      if (peng.phase === "run") stand = Math.min(peng.step, M.PENG_MULTS.length - 1);
      else if (peng.step > 0) stand = Math.min(peng.step - 1, M.PENG_MULTS.length - 1);
      if (peng.alive || peng.phase === "bet") placePenguin(stand, false);
    });
  }
  function renderSlots() {
    ensureSlotGrid();
    setBanner("slots", slots.banner, slots.kind);
    slots.grid.forEach((v, i) => {
      const el = $("sg" + i);
      if (el) el.textContent = v;
    });
    $("slotsMult").textContent = (slots.mult || 0) + "x";
    $("slotsSpin").textContent = slots.phase === "done" ? "再来" : "转动";
    $("slotsSpin").disabled = busy || slots.phase === "spin" || (slots.phase === "bet" && (credits < 10 || bet <= 0));
  }
  function renderRou() {
    ensureRouWheel();
    setBanner("roulette", rou.banner, rou.kind);
    $("rouSide").textContent = ({ red: "红", black: "黑", odd: "单", even: "双", low: "1-18", high: "19-36", zero: "0" }[rou.side]) || "未选";
    $("rouResult").textContent = rou.result;
    if (rou.phase === "spin") setRouHub(null, true);
    else if (typeof rou.n === "number") {
      setRouHub(rou.n, false);
      markRouHit(rou.n);
      setRouPointer(rou.rot || M.rouAngle(rou.n), false);
    } else {
      setRouHub(null, false);
      markRouHit(-1);
      setRouPointer(rou.rot || 0, false);
    }
    document.querySelectorAll("#rouChoices .chip").forEach((b) => {
      b.classList.toggle("active", b.dataset.rou === rou.side);
      b.disabled = rou.phase !== "bet";
    });
    $("rouSpin").textContent = rou.phase === "done" ? "再来" : "转轮";
    $("rouSpin").disabled = busy || rou.phase === "spin" || (rou.phase === "bet" && (credits < 10 || bet <= 0 || !rou.side));
  }

  function save() {
    try {
      localStorage.setItem(M.SAVE_KEY, JSON.stringify({
        page, credits, best, muted, bet, tickets,
        phase, cards, deck, holds, pending, streak, hitId, bannerText, bannerKind,
        bj, bac: { phase: bac.phase === "done" ? "bet" : bac.phase, side: bac.side, banner: bac.banner },
        crash: { phase: (crash.phase === "run" || crash.phase === "coast") ? (crash.phase === "coast" ? "done" : "bet") : crash.phase, banner: crash.banner },
        peng: { phase: peng.phase === "run" ? "bet" : peng.phase, banner: peng.banner },
        slots: { phase: slots.phase === "spin" ? "bet" : slots.phase, grid: slots.grid, mult: slots.mult, banner: slots.banner, stake: slots.stake || 0 },
        rou: { phase: rou.phase === "spin" ? "bet" : rou.phase, side: rou.side, banner: rou.banner },
        tower: {
          day: tower.day || 1,
          floor: tower.floor,
          entryBankroll: tower.entryBankroll || 0,
          quota: tower.quota || 0,
          dayTables: Array.isArray(tower.dayTables) ? tower.dayTables.slice() : [],
          playedGames: tower.playedGames || {},
          phase: tower.phase === "lobby" ? "lobby" : tower.phase,
          timeLeftMs: tower.timeLeftMs,
          inventory: tower.inventory.slice(),
          shopOffer: tower.shopOffer.slice(),
          cosmOffer: (tower.cosmOffer || []).slice(),
          shopRefreshed: !!tower.shopRefreshed,
          shopMandatory: !!tower.shopMandatory,
          buffs: {
            drinkUntil: tower.buffs.drinkUntil || 0,
            insurance: !!tower.buffs.insurance,
            confidence: !!tower.buffs.confidence,
            shockGame: tower.buffs.shockGame || null,
            goldenReady: !!tower.buffs.goldenReady
          },
          floorStartedAt: tower.floorStartedAt || 0,
          history: (tower.history || []).slice(-120),
          targetReached: !!tower.targetReached,
          winStreak: Math.max(0, Math.floor(tower.winStreak || 0)),
          inGame: !!tower.inGame,
          challengeAccepted: !!tower.challengeAccepted,
          challenge: tower.challenge ? {
            id: tower.challenge.id,
            text: tower.challenge.text,
            goal: tower.challenge.goal,
            progress: tower.challenge.progress || 0,
            done: !!tower.challenge.done,
            rewarded: !!tower.challenge.rewarded,
            reward: tower.challenge.reward || challengeReward(tower.floor)
          } : null,
          bossWithdrawn: !!tower.bossWithdrawn,
          openingDone: !!tower.openingDone
        },
        meta: {
          unlocked: meta.unlocked,
          skin: meta.skin,
          shredder: meta.shredder || { eye: false, mouth: false, legs: false },
          stats: { bacTieLoss: meta.stats.bacTieLoss || 0, pageHops: meta.stats.pageHops || [] },
          shop: {
            owned: meta.shop && meta.shop.owned ? meta.shop.owned : {},
            spentPts: meta.shop ? Math.max(0, Math.floor(meta.shop.spentPts || 0)) : 0
          },
          mascot: {
            head: (meta.mascot && meta.mascot.head) || null,
            beard: (meta.mascot && meta.mascot.beard) || null,
            body: (meta.mascot && meta.mascot.body) || null,
            face: (meta.mascot && meta.mascot.face) || null,
            prop: (meta.mascot && meta.mascot.prop) || null,
            aura: (meta.mascot && meta.mascot.aura) || null,
            color: (meta.mascot && meta.mascot.color) || "blue",
            name: cleanMascotName(meta.mascot && meta.mascot.name),
            mood: "idle"
          }
        }
      }));
    } catch (e) { /* ignore */ }
  }
  function load() {
    try {
      let saved = JSON.parse(localStorage.getItem(M.SAVE_KEY) || "null");
      if (!saved) {
        const old = JSON.parse(localStorage.getItem("moyu-local-v3") || localStorage.getItem("moyu-local-v2") || localStorage.getItem("tonghuashun-local-v1") || "null");
        if (old && typeof old.credits === "number") saved = { credits: old.credits, best: old.best, muted: old.muted, bet: old.bet, page: "poker" };
      }
      if (!saved || typeof saved.credits !== "number") return;
      credits = Math.max(0, Math.floor(saved.credits));
      best = Math.max(credits, Math.floor(saved.best || credits));
      muted = !!saved.muted;
      tickets = Math.max(0, Math.floor(saved.tickets || 0));
      if (typeof saved.bet === "number" && saved.bet > 0) bet = Math.floor(saved.bet);
      if (PAGES.some((p) => p.id === saved.page)) page = saved.page;
      if (saved.meta && typeof saved.meta === "object") {
        meta.unlocked = saved.meta.unlocked && typeof saved.meta.unlocked === "object" ? saved.meta.unlocked : {};
        meta.skin = SKINS.some((s) => s.id === saved.meta.skin) ? saved.meta.skin : "neon";
        meta.stats.bacTieLoss = Math.max(0, Math.floor((saved.meta.stats && saved.meta.stats.bacTieLoss) || 0));
        meta.stats.pageHops = Array.isArray(saved.meta.stats && saved.meta.stats.pageHops) ? saved.meta.stats.pageHops : [];
        meta.shredder = saved.meta.shredder && typeof saved.meta.shredder === "object" ? {
          eye: !!saved.meta.shredder.eye,
          mouth: !!saved.meta.shredder.mouth,
          legs: !!saved.meta.shredder.legs
        } : { eye: false, mouth: false, legs: false };
        bodyParts.eye = !!meta.shredder.eye;
        bodyParts.mouth = !!meta.shredder.mouth;
        bodyParts.legs = !!meta.shredder.legs;
        meta.shop = { owned: {}, spentPts: 0 };
        if (saved.meta.shop && typeof saved.meta.shop === "object") {
          meta.shop.spentPts = Math.max(0, Math.floor(saved.meta.shop.spentPts || 0));
          if (saved.meta.shop.owned && typeof saved.meta.shop.owned === "object") {
            Object.keys(saved.meta.shop.owned).forEach((id) => {
              if (SHOP_ITEMS.some((it) => it.id === id) && saved.meta.shop.owned[id]) meta.shop.owned[id] = true;
            });
          }
        }
        meta.mascot = defaultMascot();
        if (saved.meta.mascot && typeof saved.meta.mascot === "object") {
          const m = saved.meta.mascot;
          // migrate hat -> head, face_stache -> beard
          if (m.hat && !m.head) m.head = m.hat;
          if (m.face === "face_stache") { m.beard = "face_stache"; m.face = null; }
          if (m.color && BODY_COLORS.some((c) => c.id === m.color)) meta.mascot.color = m.color;
          if (typeof m.name === "string") meta.mascot.name = cleanMascotName(m.name);
          ["head", "beard", "body", "face", "prop", "aura"].forEach((slot) => {
            const id = m[slot];
            if (id && meta.shop.owned[id] && SHOP_ITEMS.some((it) => it.id === id && it.slot === slot)) {
              meta.mascot[slot] = id;
            }
          });
        }
      }
      if (Array.isArray(saved.cards) && saved.cards.length === 5 && Array.isArray(saved.deck) && saved.cards.length + saved.deck.length === 54 && ["hold", "won", "double"].includes(saved.phase)) {
        cards = saved.cards; deck = saved.deck;
        holds = [0, 1, 2, 3, 4].map((i) => !!(saved.holds && saved.holds[i]));
        phase = saved.phase; pending = Math.max(0, Math.floor(saved.pending || 0));
        streak = Math.max(0, Math.floor(saved.streak || 0)); hitId = saved.hitId || null;
        bannerText = saved.bannerText || bannerText; bannerKind = saved.bannerKind || "";
        if ((phase === "won" || phase === "double") && pending <= 0) phase = "bet";
      }
      if (saved.bj && (saved.bj.phase === "play" || saved.bj.phase === "done") && Array.isArray(saved.bj.player)) {
        bj = Object.assign(bj, saved.bj);
        if (bj.phase === "play") bj.canDouble = !!bj.canDouble && credits >= bj.stake && bj.player.length === 2;
      }
      if (saved.bac) { bac.side = saved.bac.side || null; bac.banner = saved.bac.banner || bac.banner; }
      if (saved.rou) rou.side = saved.rou.side || null;
      if (saved.slots && Array.isArray(saved.slots.grid) && saved.slots.grid.length === 9) {
        slots.grid = saved.slots.grid;
        slots.mult = saved.slots.mult || 0;
        slots.stake = Math.max(0, Math.floor(saved.slots.stake || 0));
      }
      if (saved.tower && typeof saved.tower === "object") {
        ensureTower();
        // migrate endless-tower saves → day 1 (keep tickets/cosmetics/meta)
        if (saved.tower.day == null) {
          tower.day = 1;
          tower.floor = 1;
          tower.entryBankroll = M.START_BANKROLL;
          tower.quota = M.dayQuota(M.START_BANKROLL, 1);
          tower.dayTables = [];
          tower.playedGames = {};
          // reset run chips to start; meta/tickets already loaded
          credits = M.START_BANKROLL;
          if (credits > best) best = credits;
        } else {
          tower.day = Math.max(1, Math.floor(saved.tower.day || 1));
          tower.floor = M.floorOfDay(tower.day);
          tower.entryBankroll = Math.max(0, Math.floor(saved.tower.entryBankroll != null ? saved.tower.entryBankroll : credits));
          tower.quota = Math.max(1, Math.floor(saved.tower.quota || M.dayQuota(tower.entryBankroll, tower.floor)));
          tower.dayTables = Array.isArray(saved.tower.dayTables) ? saved.tower.dayTables.slice() : [];
          tower.playedGames = saved.tower.playedGames && typeof saved.tower.playedGames === "object" ? saved.tower.playedGames : {};
        }
        tower.phase = ["lobby", "shop", "playing", "failed", "burial", "debt", "left", "coin_exit"].includes(saved.tower.phase) ? saved.tower.phase : "lobby";
        if (typeof saved.tower.openingDone === "boolean") {
          tower.openingDone = saved.tower.openingDone;
        } else {
          // 旧存档：只要这一局已经开始过，就当作开场硬币已经问过
          const legacyStarted = tower.day > 1 || ["playing", "shop", "debt", "left"].includes(tower.phase) ||
            (Array.isArray(tower.history) && tower.history.length > 0) || (Array.isArray(tower.dayTables) && tower.dayTables.length > 0);
          tower.openingDone = !!legacyStarted;
        }
        if (tower.phase === "coin_exit") tower.openingDone = false;
        if (tower.phase === "left") credits = 0;
        if (tower.phase === "failed") tower.phase = "lobby";
        if (tower.phase === "burial") tower.phase = "lobby";
        tower.timeLeftMs = Math.max(0, Math.floor(saved.tower.timeLeftMs != null ? saved.tower.timeLeftMs : M.DAY_TIME_MS));
        tower.inventory = Array.isArray(saved.tower.inventory) ? saved.tower.inventory.filter((id) => !!M.itemById(id)).slice(0, M.ITEM_CARRY_MAX) : [];
        tower.shopOffer = Array.isArray(saved.tower.shopOffer) ? saved.tower.shopOffer.filter((id) => !!M.itemById(id)) : [];
        tower.cosmOffer = Array.isArray(saved.tower.cosmOffer) ? saved.tower.cosmOffer.filter((id) => SHOP_ITEMS.some((it) => it.id === id)) : [];
        tower.shopRefreshed = !!saved.tower.shopRefreshed;
        tower.shopMandatory = !!saved.tower.shopMandatory && tower.phase === "shop";
        tower.floorStartedAt = Math.max(0, Math.floor(saved.tower.floorStartedAt || 0));
        tower.history = Array.isArray(saved.tower.history) ? saved.tower.history : [];
        tower.targetReached = !!saved.tower.targetReached;
        tower.winStreak = Math.max(0, Math.floor(saved.tower.winStreak || 0));
        tower.inGame = !!saved.tower.inGame;
        tower.challengeAccepted = !!saved.tower.challengeAccepted;
        tower.bossWithdrawn = !!saved.tower.bossWithdrawn;
        if (saved.tower.challenge && typeof saved.tower.challenge === "object" && FLOOR_CHALLENGES.some((c) => c.id === saved.tower.challenge.id)) {
          const c = saved.tower.challenge;
          const base = FLOOR_CHALLENGES.find((x) => x.id === c.id);
          tower.challenge = {
            id: c.id,
            text: base.text,
            goal: base.goal,
            progress: Math.max(0, Math.floor(c.progress || 0)),
            done: !!c.done,
            rewarded: !!c.rewarded,
            reward: Math.max(0, Math.floor(c.reward || challengeReward(tower.floor)))
          };
        } else {
          tower.challenge = pickFloorChallenge();
        }
        const b = saved.tower.buffs || {};
        tower.buffs = emptyBuffs();
        tower.buffs.drinkUntil = Math.max(0, Math.floor(b.drinkUntil || 0));
        tower.buffs.insurance = !!b.insurance;
        tower.buffs.confidence = !!b.confidence;
        tower.buffs.shockGame = PAGES.some((p) => p.id === b.shockGame) ? b.shockGame : null;
        tower.buffs.goldenReady = !!b.goldenReady;
        if (tower.phase === "playing") tower.targetReached = credits >= floorTargetNow();
      } else {
        tower = defaultTower();
        tickets = Math.max(0, Math.floor(saved.tickets || 0));
        credits = M.FLOOR_START_CHIPS;
        tower.challenge = pickFloorChallenge();
      }
    } catch (e) { /* ignore */ }
  }

  function boot() {
    $("tabs").innerHTML = PAGES.map((p, i) =>
      '<button class="tab' + (i ? "" : " active") + '" type="button" data-page="' + p.id + '">' + p.name + "</button>"
    ).join("");
    $("jackpots").innerHTML = M.PAY.slice(0, 4).map((r) =>
      '<div class="jackpot" data-jack="' + r.id + '"><b>' + r.abbr + "</b><span>" + r.name + "</span><em>0</em></div>"
    ).join("");
    $("pay").innerHTML = M.PAY.map((r) =>
      '<tr data-pay="' + r.id + '"><td class="abbr">' + r.abbr + '</td><td class="name">' + r.name + '</td><td class="pts">0</td></tr>'
    ).join("");

    load();
    applySkin(meta.skin, false);
    ensureShopMeta();
    refreshMascot();
    setMascotMood("idle");
    runBootSplash();
    document.querySelectorAll(".tab").forEach((t) => t.addEventListener("click", () => switchPage(t.dataset.page)));
    document.querySelectorAll("[data-rules]").forEach((b) => b.addEventListener("click", () => $("dlg-" + b.dataset.rules).show()));
    document.addEventListener("pointerdown", (e) => {
      const openDlgs = [...document.querySelectorAll("dialog[open]")];
      if (!openDlgs.length) return;
      const confirm = $("dlg-buy-confirm");
      if (confirm && confirm.open) {
        if (confirm.contains(e.target)) return;
        const cosm = $("sceneCosmetics");
        if (cosm && !cosm.hidden && cosm.contains(e.target)) return;
        closeBuyConfirm();
      }
      const hit = openDlgs.find((d) => d.contains(e.target));
      if (hit) return;
      openDlgs.forEach((d) => {
        if (!d.open) return;
        d.close();
      });
      swallowOutsideClick = true;
    }, true);
    let swallowOutsideClick = false;
    document.addEventListener("click", (e) => {
      if (!swallowOutsideClick) return;
      swallowOutsideClick = false;
      e.preventDefault();
      e.stopPropagation();
    }, true);
    if ($("buyConfirmYes")) $("buyConfirmYes").onclick = () => buyShopItem();
    if ($("buyConfirmNo")) $("buyConfirmNo").onclick = () => closeBuyConfirm();
    document.querySelectorAll(".mute-btn").forEach((b) => b.addEventListener("click", () => { muted = !muted; save(); render(); }));
    document.querySelectorAll(".refill-btn").forEach((b) => b.addEventListener("click", refill));
    document.querySelectorAll(".bet-minus").forEach((b) => b.addEventListener("click", () => stepBet(-1)));
    document.querySelectorAll(".bet-plus").forEach((b) => b.addEventListener("click", () => stepBet(1)));
    document.querySelectorAll("[data-bet-q]").forEach((b) => b.addEventListener("click", () => applyQuickBet(b.getAttribute("data-bet-q"))));
    $("btnAchievements").onclick = openAchievements;
    const achDlg = $("dlg-achievements");
    if (achDlg && !achDlg._outside) {
      achDlg._outside = true;
      document.addEventListener("click", (e) => {
        if (!achDlg.open) return;
        if (achDlg.contains(e.target)) return;
        if (e.target.closest && e.target.closest("#mapAchBoard, #btnAchievements")) return;
        closeAchievements();
      });
    }
    $("btnShop").onclick = openShopDlg;
    if ($("btnItems")) $("btnItems").onclick = () => {
      if (tower.phase === "playing") openBackpack();
      else openItemShop(false, "大地图道具商店。");
    };
    if ($("btnBackpack")) $("btnBackpack").onclick = openBackpack;
    if ($("casinoBackpack")) $("casinoBackpack").onclick = (e) => {
      e.stopPropagation();
      openBackpack();
    };
    if ($("btnBackpackClose")) $("btnBackpackClose").onclick = () => {
      const d = $("dlg-backpack");
      if (d && d.open) d.close();
    };
    if ($("btnItemLeave")) $("btnItemLeave").onclick = leaveItemScene;
    if ($("btnCosmLeave")) $("btnCosmLeave").onclick = leaveCosmeticsScene;
    [["sceneItems", leaveItemScene], ["sceneCosmetics", leaveCosmeticsScene]].forEach((pair) => {
      const el = $(pair[0]);
      if (!el || el._outside) return;
      el._outside = true;
      el.addEventListener("click", (e) => {
        if (e.target === el) pair[1]();
      });
    });
    if ($("btnCosmRename")) $("btnCosmRename").onclick = () => {
      const input = $("cosmRenameInput");
      if (!input) return;
      ensureShopMeta();
      meta.mascot.name = cleanMascotName(input.value);
      save();
      refreshLobbyBeans();
      renderMascotCaption("idle");
      showLobbyToast("名字已改为「" + mascotName() + "」");
    };
    if ($("wardrobeDoor")) $("wardrobeDoor").onclick = () => {
      const door = $("wardrobeDoor");
      const inner = $("wardrobeInner");
      if (door) door.hidden = true;
      if (inner) inner.hidden = false;
      const input = $("cosmRenameInput");
      if (input) input.value = mascotName();
      renderWardrobe();
    };
    const wardrobeInner = $("wardrobeInner");
    if (wardrobeInner && !wardrobeInner._outside) {
      wardrobeInner._outside = true;
      wardrobeInner.addEventListener("click", (e) => {
        if (e.target.closest(".wardrobe-sheet")) return;
        wardrobeInner.hidden = true;
        const door = $("wardrobeDoor");
        if (door) door.hidden = false;
      });
    }
    const mascotCaption = $("mascotCaption");
    if (mascotCaption) mascotCaption.addEventListener("click", beginRenameMascot);
    $("btnFullscreen").onclick = toggleFullscreen;
    const itemShelf = $("itemShopShelf");
    if (itemShelf && !itemShelf._bound) {
      itemShelf._bound = true;
      itemShelf.addEventListener("click", (e) => {
        const ped = e.target.closest("[data-item-pick]");
        if (!ped) return;
        const id = ped.getAttribute("data-item-pick");
        pickItemToCart(id);
      });
    }
    ["itemCart", "cosmCart"].forEach((cartId) => {
      const cart = $(cartId);
      if (!cart || cart._ret) return;
      cart._ret = true;
      cart.addEventListener("click", (e) => {
        const img = e.target.closest("[data-cart-return]");
        if (!img) return;
        e.stopPropagation();
        const id = img.getAttribute("data-cart-return");
        if (img.getAttribute("data-cart-kind") === "cosm") returnCosmFromCart(id);
        else returnItemFromCart(id);
      });
    });
    if ($("btnItemRefresh")) $("btnItemRefresh").onclick = () => refreshItemShop();
    if ($("itemOfferYes")) $("itemOfferYes").onclick = () => resolveItemOffer(true);
    if ($("itemOfferNo")) $("itemOfferNo").onclick = () => resolveItemOffer(false);
    const tray = $("itemTray");
    if (tray) {
      tray.addEventListener("dblclick", (e) => {
        const btn = e.target.closest("[data-item-use]");
        if (btn) activateItem(btn.getAttribute("data-item-use"));
      });
    }
    bindCasinoAndPopup();
    bindKeypad();
    ensureTower();
    startTowerTicker();
    bindLobby();
    setInterval(tickFaceX, 5000);
    // always land in lobby first; car resumes run or opens shop
    showLobby();
    if (openingCoinNeeded()) {
      hideBootSplash();
      showOpeningCoin();
    }
    if ($("btnEndFloor")) $("btnEndFloor").onclick = () => {
      if (tower.phase === "playing" && credits >= floorTargetNow()) clearFloor();
    };
    if (/[?&]demo=shop\b/.test(location.search)) {
      setTimeout(function () {
        try { openShopDlg(); } catch (e) {}
      }, 500);
    }
    document.addEventListener("fullscreenchange", () => {
      const on = !!document.fullscreenElement;
      document.body.classList.toggle("is-fullscreen", on);
      $("btnFullscreen").textContent = on ? "退出全屏" : "全屏";
    });

    let creditClicks = 0;
    let creditClickTimer = null;
    document.querySelectorAll(".credit-box").forEach((box) => {
      box.addEventListener("click", () => {
        creditClicks += 1;
        clearTimeout(creditClickTimer);
        creditClickTimer = setTimeout(() => { creditClicks = 0; }, 450);
        if (creditClicks >= 3) {
          creditClicks = 0;
          openAdmin();
        }
      });
    });
    $("adminApply").onclick = () => applyAdminCredits($("adminVal").value);
    $("adminSyncBest").onclick = () => {
      best = credits;
      $("adminBest").textContent = M.money(best);
      save();
      render();
    };
    document.querySelectorAll("[data-admin-delta]").forEach((b) => {
      b.addEventListener("click", () => applyAdminCredits(credits + Number(b.dataset.adminDelta)));
    });
    $("adminVal").addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        applyAdminCredits($("adminVal").value);
      }
    });

    $("go").onclick = primary; $("take").onclick = take; $("doub").onclick = startDouble;
    $("low").onclick = () => guess("low"); $("high").onclick = () => guess("high");
    $("cards").onclick = (e) => {
      const btn = e.target.closest("[data-i]");
      if (!btn || page !== "poker" || phase !== "hold") return;
      holds[+btn.dataset.i] = !holds[+btn.dataset.i];
      tone(620, 0, 0.04, "square", 0.02); save(); render();
    };
    $("bjDeal").onclick = bjDeal; $("bjHit").onclick = bjHit; $("bjStand").onclick = bjStand; $("bjDouble").onclick = bjDoubleDown;
    $("bacDeal").onclick = bacDeal;
    document.querySelectorAll("#bacChoices .chip").forEach((b) => b.onclick = () => {
      if (bac.phase !== "bet") return; bac.side = b.dataset.bac; save(); render();
    });
    $("crashStart").onclick = crashStart; $("crashCash").onclick = crashCash;
    $("pengStart").onclick = pengStart; $("pengGo").onclick = pengGo; $("pengCash").onclick = pengCash;
    $("slotsSpin").onclick = slotsSpin;
    $("rouSpin").onclick = rouSpin;
    document.querySelectorAll("#rouChoices .chip").forEach((b) => b.onclick = () => {
      if (rou.phase !== "bet") return; rou.side = b.dataset.rou; save(); render();
    });

    document.addEventListener("keydown", (e) => {
      if (e.target.matches("input, textarea, select")) return;
      if (e.key === "`" || e.code === "Backquote") {
        e.preventDefault();
        const dlg = $("dlg-admin");
        if (dlg && dlg.open) dlg.close();
        else openAdmin();
        return;
      }
      if ([...document.querySelectorAll("dialog")].some((d) => d.open)) {
        if (e.key === "Escape") document.querySelectorAll("dialog").forEach((d) => d.close());
        return;
      }
      if (e.code === "Space") {
        e.preventDefault();
        if (page === "poker") { if (phase === "won" || phase === "double") take(); else primary(); }
        else if (page === "bj" && (bj.phase === "bet" || bj.phase === "done")) bjDeal();
        else if (page === "bac" && (bac.phase === "bet" || bac.phase === "done")) bacDeal();
        else if (page === "crash" && (crash.phase === "bet" || crash.phase === "done")) crashStart();
        else if (page === "penguin") {
          if (peng.phase === "bet" || peng.phase === "done") pengStart();
          else if (peng.phase === "run") pengGo();
        } else if (page === "slots" && (slots.phase === "bet" || slots.phase === "done")) slotsSpin();
        else if (page === "roulette" && (rou.phase === "bet" || rou.phase === "done")) rouSpin();
        return;
      }
      const k = e.key.toLowerCase();
      if (pageBetting() && (e.key === "ArrowLeft" || e.key === "-")) stepBet(-1);
      if (pageBetting() && (e.key === "ArrowRight" || e.key === "+" || e.key === "=")) stepBet(1);
      if (page === "poker" && phase === "hold" && e.key >= "1" && e.key <= "5") {
        holds[+e.key - 1] = !holds[+e.key - 1]; save(); render();
      }
      if (page === "poker" && phase === "double" && e.key === "ArrowLeft") guess("low");
      if (page === "poker" && phase === "double" && e.key === "ArrowRight") guess("high");
      if (page === "bj" && bj.phase === "play") {
        if (k === "h") bjHit(); if (k === "s") bjStand(); if (k === "d") bjDoubleDown();
      }
      if (k === "c") {
        if (page === "crash") crashCash();
        if (page === "penguin") pengCash();
      }
    });
    document.addEventListener("pointerdown", unlockAudio);
    render();
  }


  window.__moyuDebug = {
    get() {
      return {
        credits, tickets, bet, page, phase: tower.phase, floor: tower.floor,
        target: floorTargetNow(), timeLeftMs: tower.timeLeftMs, inventory: tower.inventory.slice(),
        shopOffer: tower.shopOffer.slice(), cosmOffer: (tower.cosmOffer || []).slice(), shopRefreshed: tower.shopRefreshed,
        casinoHidden: !!(document.getElementById("sceneCasino") && document.getElementById("sceneCasino").hidden),
        popupHidden: !!(document.getElementById("stage") && document.getElementById("stage").hidden),
        buffs: Object.assign({}, tower.buffs), pendingOffer: tower.pendingOffer,
        pengFail: M.PENG_FAIL.slice(), crashSample: M.crashAt(),
        challenge: tower.challenge ? Object.assign({}, tower.challenge) : null,
        challengeAccepted: !!tower.challengeAccepted,
        targetReached: !!tower.targetReached, inGame: !!tower.inGame,
        lobbyHidden: !!(document.getElementById("lobby") && document.getElementById("lobby").hidden),
        stageHidden: !!(document.getElementById("stage") && document.getElementById("stage").hidden),
        endBtnHidden: !!(document.getElementById("btnEndFloor") && document.getElementById("btnEndFloor").hidden),
        sceneItemsHidden: !!(document.getElementById("sceneItems") && document.getElementById("sceneItems").hidden),
        sceneCosmeticsHidden: !!(document.getElementById("sceneCosmetics") && document.getElementById("sceneCosmetics").hidden),
        burialHidden: !!(document.getElementById("burialScene") && document.getElementById("burialScene").hidden),
        isPlayingUi: document.body.classList.contains("is-playing"),
        backpackHidden: !!(document.getElementById("btnBackpack") && document.getElementById("btnBackpack").hidden),
        credits
      };
    },
    setTickets(n) { tickets = Math.max(0, Math.floor(n)); save(); render(); },
    setCredits(n) { credits = Math.max(0, Math.floor(n)); if (credits > best) best = credits; markTargetReached(); save(); render(); },
    endFloor() { if (credits >= floorTargetNow()) clearFloor(); },
    setChallenge(id) {
      const base = FLOOR_CHALLENGES.find((c) => c.id === id);
      if (!base) return;
      tower.challenge = { id: base.id, text: base.text, goal: base.goal, progress: 0, done: false, rewarded: false, reward: challengeReward(tower.floor) };
      tower.challengeAccepted = true;
      save(); renderTowerHud();
    },
    acceptChallenge() { acceptMapChallenge(); },
    completeChallenge() { completeChallenge(); },
    showLobby() { showLobby(); },
    enterCar() { enterCarStart(); },
    showGame() { showGameFromLobby(); setPlayingUi(tower.phase === "playing"); render(); },
    openPopup(id) { openGamePopup(id || page); },
    closePopup() { closeGamePopup(); },
    setInventory(arr) { tower.inventory = (arr || []).filter((id) => !!M.itemById(id)).slice(0, M.ITEM_CARRY_MAX); save(); render(); },
    setTimeLeft(ms) { tower.timeLeftMs = Math.max(0, Math.floor(ms)); renderTowerHud(); },
    begin() { beginFloorPlay(); },
    openShop(m) { openItemShop(!!m); },
    openCosmetics() { openShopDlg(); },
    openBackpack() { openBackpack(); },
    refresh() { refreshItemShop(); },
    activate(id) { activateItem(id); },
    award(stake, gross) { return awardPayout(stake, gross); },
    lose(stake) { noteLoss(stake); save(); render(); },
    resolveOffer(use) { resolveItemOffer(!!use); },
    pauseCheck() { return towerShouldPause(); },
    forceFail(reason) { failFloor(reason || "time"); },
    playBurial() { playBurialSequence("broke"); }
  };



  function refreshBossBeans() {
    ensureShopMeta();
    const look = equippedLook();
    const set = (id, src, show) => {
      const el = $(id);
      if (!el) return;
      if (!show || !src) { el.hidden = true; el.removeAttribute("src"); return; }
      el.hidden = false;
      el.src = src;
    };
    set("bossWalkPlain", playerPlainSrc(look.color), true);
    if (look.body === "body_cape") {
      set("bossWalkBack", SPRITE.body_cape_back, true);
      set("bossWalkBody", SPRITE.body_cape_front, true);
    } else {
      set("bossWalkBack", null, false);
      set("bossWalkBody", look.body ? SPRITE[look.body] : null, !!look.body);
    }
    set("bossWalkBeard", look.beard ? SPRITE[look.beard] : null, !!look.beard);
    set("bossWalkFace", look.face ? SPRITE[look.face] : null, !!look.face);
    set("bossWalkHat", look.head ? SPRITE[look.head] : null, !!look.head);
    if ($("bossWalkName")) $("bossWalkName").textContent = mascotName();
  }
  function bossToast(msg) {
    const t = $("bossToast");
    if (!t) { showLobbyToast(msg); return; }
    t.hidden = false;
    t.textContent = msg;
    clearTimeout(bossToast._t);
    bossToast._t = setTimeout(() => { t.hidden = true; }, 3200);
  }
  function syncBossHud() {
    if ($("bossCredits")) $("bossCredits").textContent = M.money(credits);
    const st = $("bossStatus");
    const atm = $("bossAtm");
    const coin = $("bossCoinTable");
    const man = $("bossMan");
    const withdrawn = !!(tower && tower.bossWithdrawn);
    if (st) st.textContent = withdrawn ? "已取钱。左边抛硬币，右边还债。" : "先到中间 ATM 取钱";
    if (atm) {
      atm.classList.toggle("done", withdrawn);
      atm.classList.toggle("ready", !withdrawn);
      if ($("bossAtmScreen")) $("bossAtmScreen").textContent = withdrawn ? "已取" : "ATM";
    }
    if (coin) coin.classList.toggle("boss-locked", !withdrawn);
    if (man) man.classList.toggle("boss-locked", !withdrawn);
  }
  function openBossRoom() {
    ensureTower();
    tower.phase = "debt";
    if (tower.bossWithdrawn == null) tower.bossWithdrawn = false;
    closeMapScenes();
    const lobby = $("lobby");
    const stage = $("stage");
    const casino = $("sceneCasino");
    const boss = $("sceneBoss");
    if (lobby) lobby.hidden = true;
    if (stage) stage.hidden = true;
    if (casino) casino.hidden = true;
    if (boss) boss.hidden = false;
    tower.inGame = false;
    setPlayingUi(false);
    refreshBossBeans();
    syncBossHud();
    bindBossRoom();
    save();
  }
  function bindBossRoom() {
    const ground = $("bossGround");
    if (ground && !ground._bound) {
      ground._bound = true;
      ground.addEventListener("click", (e) => {
        if (e.target.closest("#bossAtm, #bossCoinTable, #bossMan")) return;
        moveMapWalker("bossGround", "bossWalker", e.clientX, e.clientY, 8, 92, 8, 70);
      });
    }
    if ($("bossAtm") && !$("bossAtm")._b) {
      $("bossAtm")._b = 1;
      $("bossAtm").onclick = (e) => {
        e.stopPropagation();
        moveMapWalker("bossGround", "bossWalker", e.clientX, e.clientY, 8, 92, 8, 70);
        if (tower.bossWithdrawn) { bossToast("钱已经取出来了"); return; }
        tower.bossWithdrawn = true;
        bossToast("已取出筹码 " + M.money(credits) + "。可以还债或抛硬币。");
        syncBossHud();
        save(); render();
      };
    }
    if ($("bossMan") && !$("bossMan")._b) {
      $("bossMan")._b = 1;
      $("bossMan").onclick = async (e) => {
        e.stopPropagation();
        moveMapWalker("bossGround", "bossWalker", e.clientX, e.clientY, 8, 92, 8, 70);
        if (!tower.bossWithdrawn) { bossToast("先去 ATM 取钱"); return; }
        if (!(await gameAsk("把全部筹码交给老板还清债务？还清后筹码归零并离开赌场。", true))) return;
        credits = 0;
        tower.phase = "left";
        unlockAch("debt_pay");
        save(); render();
        if (window.Moyu && Moyu.showDebtLeft) Moyu.showDebtLeft();
        else showLobbyToast("债已付清，人离开了赌场。");
      };
    }
    if ($("bossCoinTable") && !$("bossCoinTable")._b) {
      $("bossCoinTable")._b = 1;
      $("bossCoinTable").onclick = async (e) => {
        e.stopPropagation();
        moveMapWalker("bossGround", "bossWalker", e.clientX, e.clientY, 8, 92, 8, 70);
        if (!tower.bossWithdrawn) { bossToast("先去 ATM 取钱"); return; }
        if (!(await gameAsk("最后一搏：抛硬币。赢了本金翻倍，输了进埋尸地。约一半一半。", true))) return;
        const win = ((M.Engine && M.Engine.coinFlip) ? M.Engine.coinFlip() : (Math.random() < 0.5 ? "heads" : "tails")) === "heads";
        if (win) {
          credits = Math.max(0, Math.floor(credits * 2));
          if (credits > best) best = credits;
          unlockAch("debt_yolo");
          tower.phase = "lobby";
          tower.day = 1;
          tower.floor = 1;
          tower.bossWithdrawn = false;
          tower.entryBankroll = M.START_BANKROLL;
          tower.quota = M.dayQuota(Math.max(credits, 1), 1);
          tower.dayTables = [];
          tower.playedGames = {};
          closeMapScenes();
          showLobby();
          showLobbyToast("抛硬币赢了！本金翻倍。债务勾销，从第 1 天再来。");
          save(); render();
        } else {
          bossToast("抛硬币输了……");
          tower.bossWithdrawn = false;
          failFloor("debt");
        }
      };
    }
  }
  async function resetGameKeepMeta() {
    if (!(await gameAsk("重置游戏？只保留装扮和成就，点券会清零，回到第 1 天。", true))) return;
    tickets = 0;
    credits = M.START_BANKROLL;
    if (credits > best) best = credits;
    bet = 20;
    page = "poker";
    phase = "bet";
    cards = null;
    deck = [];
    holds = [false, false, false, false, false];
    pending = 0;
    streak = 0;
    hitId = null;
    bannerText = "押好注，发五张牌";
    bannerKind = "";
    guessCard = null;
    bj = { phase: "bet", deck: [], player: [], dealer: [], stake: 0, canDouble: false, hideHole: true, banner: "押好注，开一局", kind: "", result: "—" };
    bac = { phase: "bet", side: null, player: [], banker: [], deck: [], banner: "选边下注，然后开牌", kind: "", result: "—" };
    crash = { phase: "bet", stake: 0, mult: 1, at: 0, timer: null, banner: "押好注，起飞", kind: "" };
    peng = { phase: "bet", stake: 0, step: 0, alive: true, jumping: false, banner: "押好注，让企鹅上路", kind: "" };
    slots = { phase: "bet", grid: Array(9).fill("🍒"), mult: 0, banner: "押好注，拉一把", kind: "" };
    rou = { phase: "bet", side: null, n: null, rot: 0, banner: "选好押法，转轮", kind: "", result: "—", timer: null };
    if (M.GameKit && M.GameKit.resetAll) M.GameKit.resetAll(xg);
    else if (M.GameKit && M.GameKit.defaultStates) xg = M.GameKit.defaultStates();
    bodyParts.eye = false;
    bodyParts.mouth = false;
    bodyParts.legs = false;
    if (meta) {
      meta.shredder = { eye: false, mouth: false, legs: false };
    }
    tower = defaultTower();
    tower.challenge = pickFloorChallenge();
    tower.shopOffer = M.pickShopOffer();
    rollCosmOffer(true);
    const ban = document.getElementById("coinExitBanner");
    if (ban) ban.hidden = true;
    document.body.dataset.debtShown = "";
    closeMapScenes();
    showLobby();
    tower.openingDone = false;
    save();
    location.reload();
  }

  function startDebtLeftNewRun() {
    credits = M.START_BANKROLL;
    if (credits > best) best = credits;
    tower.day = 1;
    tower.floor = 1;
    tower.phase = "lobby";
    tower.entryBankroll = M.START_BANKROLL;
    tower.quota = M.dayQuota(M.START_BANKROLL, 1);
    tower.dayTables = [];
    tower.playedGames = {};
    tower.timeLeftMs = M.DAY_TIME_MS;
    tower.inGame = false;
    showLobby();
    tower.openingDone = false;
    save();
    render();
    showOpeningCoin();
  }

  // ===== 开场抛硬币：新一局的第一屏（黑屏） =====
  const OPENING_LINES = [
    "你觉得你运气很好？",
    "硬币说了算，你不算。",
    "正面是命运，反面是埋尸地的预约。",
    "先问硬币同不同意你上班。",
    "今天的工资，硬币替你保管。",
    "抛吧，反正埋尸地不挑客人。",
    "运气这种东西，硬币借你用一下。",
    "老板说：先让硬币面试你。"
  ];
  const OPENING_SKIP_TAUNTS = [
    "不敢抛？那就从这边溜进去。",
    "怂了就走这边，硬币不拦胆小鬼。",
    "不抛也行，反正硬币多半也不站你这边。",
    "跳过可以，脸皮厚就从这儿进。",
    "硬币懒得理你，自己滚进去吧。",
    "怕输就别抛，门在右边。",
    "不赌的人，请从这边悄悄上班。"
  ];
  const OPENING_LOSE_LINES = [
    "硬币摇了摇头。游戏下班了。",
    "输了。硬币已经帮你关了游戏，不用谢。",
    "输的那面朝上，你的运气朝下。",
    "硬币不同意你上班。明天再来问问它。",
    "埋尸地的预约已确认。开玩笑的，只是游戏关了。"
  ];
  let openingBusy = false;
  let openingAutoTimer = 0;
  function openingCoinNeeded() {
    ensureTower();
    if (/[?&]demo=/.test(location.search)) return false;
    if (tower.phase === "coin_exit") return true;
    if (tower.openingDone) return false;
    return tower.phase === "lobby" || tower.phase === "failed" || tower.phase === "burial";
  }
  function showOpeningCoin() {
    const box = $("openingCoin");
    if (!box) return;
    ensureTower();
    hideBootSplash();
    openingBusy = false;
    box.hidden = false;
    box.classList.remove("leaving", "lost");
    const line = $("openingCoinLine");
    if (line) line.textContent = OPENING_LINES[M.randInt(OPENING_LINES.length)];
    const res = $("openingCoinResult");
    if (res) res.textContent = "";
    const hint = $("openingCoinHint");
    if (hint) hint.hidden = true;
    const skipText = $("openingCoinSkipText");
    if (skipText) skipText.textContent = OPENING_SKIP_TAUNTS[M.randInt(OPENING_SKIP_TAUNTS.length)];
    const skipBox = $("openingCoinSkip");
    if (skipBox) skipBox.hidden = false;
    const toss = $("openingCoinToss");
    const flip = $("openingCoinFlip");
    if (toss) toss.classList.remove("tossing");
    if (flip) { flip.classList.remove("spin-heads", "spin-tails", "land-tails"); flip.style.transform = ""; }
    const stage = box.querySelector(".opening-coin-stage");
    if (stage) stage.classList.remove("airborne");
    bindOpeningCoin();
    clearTimeout(openingAutoTimer);
  }
  function openingPass() {
    const box = $("openingCoin");
    tower.openingDone = true;
    if (tower.phase === "coin_exit") tower.phase = "lobby";
    save();
    if (!box) return;
    box.classList.add("leaving");
    setTimeout(() => {
      box.hidden = true;
      box.classList.remove("leaving");
      showLobby();
      render();
    }, 900);
  }
  function openingLose(face) {
    const box = $("openingCoin");
    tower.phase = "coin_exit";
    tower.openingDone = false;
    tower.inGame = false;
    save();
    if (!box) return;
    box.classList.add("lost");
    const line = $("openingCoinLine");
    if (line) line.textContent = OPENING_LOSE_LINES[M.randInt(OPENING_LOSE_LINES.length)];
    const res = $("openingCoinResult");
    if (res) res.textContent = "硬币翻到了输的一面。";
    setTimeout(() => {
      try { window.close(); } catch (e) {}
      setTimeout(() => {
        const hint = $("openingCoinHint");
        if (hint && box && !box.hidden) hint.hidden = false;
      }, 600);
    }, 1800);
  }
  function openingFlip() {
    if (openingBusy) return;
    openingBusy = true;
    clearTimeout(openingAutoTimer);
    const box = $("openingCoin");
    const face = (M.Engine && M.Engine.coinFlip) ? M.Engine.coinFlip() : (Math.random() < 0.5 ? "heads" : "tails");
    const toss = $("openingCoinToss");
    const flip = $("openingCoinFlip");
    const stage = box.querySelector(".opening-coin-stage");
    if (flip) { flip.classList.remove("spin-heads", "spin-tails", "land-tails"); flip.style.transform = ""; }
    if (toss) toss.classList.remove("tossing");
    void box.offsetWidth;
    if (toss) toss.classList.add("tossing");
    if (flip) flip.classList.add(face === "heads" ? "spin-heads" : "spin-tails");
    if (stage) stage.classList.add("airborne");
    setTimeout(() => { if (stage) stage.classList.remove("airborne"); }, 2300);
    setTimeout(() => {
      if (toss) toss.classList.remove("tossing");
      if (flip) {
        flip.classList.remove("spin-heads", "spin-tails");
        if (face === "tails") flip.classList.add("land-tails");
      }
      const ok = face === "heads";
      const res = $("openingCoinResult");
      if (ok) {
        if (res) res.textContent = "硬币翻到了赢的一面。硬币放你进去。";
        setTimeout(() => { openingBusy = false; openingPass(); }, 1100);
      } else {
        setTimeout(() => { openingLose(face); }, 900);
      }
    }, 2650);
  }
  function bindOpeningCoin() {
    const skip = $("openingCoinSkip");
    const toss = $("openingCoinToss");
    if (skip && !skip._b) {
      skip._b = 1;
      const go = () => {
        if (openingBusy) return;
        openingBusy = true;
        clearTimeout(openingAutoTimer);
        openingPass();
      };
      skip.onclick = go;
      skip.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } };
    }
    if (toss && !toss._b) {
      toss._b = 1;
      toss.onclick = () => openingFlip();
      toss.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openingFlip(); } };
    }
  }

  M.AppBridge = {
    $: $,
    getPage: function () { return page; },
    setPage: function (p) { page = p; },
    getCredits: function () { return credits; },
    setCredits: function (v) { credits = v; if (credits > best) best = credits; },
    getBet: function () { return bet; },
    setBet: function (v) { bet = v; },
    getTickets: function () { return tickets; },
    setTickets: function (v) { tickets = Math.max(0, Math.floor(v)); },
    getBusy: function () { return busy; },
    getXg: function () { return xg; },
    getMeta: function () { return meta; },
    getTower: function () { return tower; },
    getBodyParts: function () { return bodyParts; },
    refreshPlayerLooks: refreshPlayerLooks,
    takeStake: takeStake,
    awardPayout: awardPayout,
    noteLoss: noteLoss,
    noteRoundOutcome: noteRoundOutcome,
    unlockAch: unlockAch,
    bumpChallenge: bumpChallenge,
    towerPlayable: towerPlayable,
    syncBet: syncBet,
    save: save,
    render: render,
    lock: lock,
    celebrate: celebrate,
    unlockAudio: unlockAudio,
    tone: tone,
    showLobbyToast: showLobbyToast,
    failFloor: failFloor,
    clearFloor: clearFloor,
    showLobby: showLobby,
    enterCar: enterCarStart,
    begin: beginFloorPlay,
    endDay: clearFloor,
    startNewRun: startDebtLeftNewRun,
    openBossRoom: openBossRoom,
    gameAsk: gameAsk,
    resetGame: resetGameKeepMeta,
    showOpeningCoin: showOpeningCoin
  };

  document.addEventListener("DOMContentLoaded", boot);
})();