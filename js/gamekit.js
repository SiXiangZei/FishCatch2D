window.Moyu = window.Moyu || {};
(function (M) {
  M.GameKit = M.GameKit || {};
  const K = M.GameKit;

  K.NEW_PAGES = [
    { id: "luckywheel", name: "幸运转盘" },
    { id: "duckrace", name: "鸭子赛跑" },
    { id: "streetdice", name: "街头骰子" },
    { id: "hilo", name: "猜高低" },
    { id: "keno", name: "基诺" },
    { id: "pachinko", name: "弹珠" },
    { id: "moneywheel", name: "金钱轮" },
    { id: "dragontower", name: "龙塔" },
    { id: "mines", name: "扫雷" }
  ];

  K.defaultStates = function () {
    return {
      luckywheel: { phase: "bet", tier: "big", banner: "20 格均分 · 再转继续", kind: "", result: "—" },
      duckrace: { phase: "bet", pick: "faruk", banner: "押一只鸭子（左道更常赢）", kind: "", result: "—" },
      streetdice: { phase: "bet", banner: "7/11×2 · 点中×4 · 三轮退本", kind: "", rolls: [], point: 0 },
      hilo: { phase: "bet", tier: "wide", dir: "high", banner: "倍数 = 1/胜率", kind: "", pointer: null },
      keno: { phase: "bet", mode: 3, picks: [], banner: "选 3 或 6，开 4 钻", kind: "", draw: [] },
      pachinko: { phase: "bet", banner: "12 槽实测分布", kind: "", bin: null },
      moneywheel: { phase: "bet", color: "orange", banner: "橙/红更赚，绿蓝伤", kind: "", hit: null },
      dragontower: { phase: "bet", floor: 0, alive: true, banner: "龙眼/格数 · 倍数=1/存活", kind: "", stake: 0 },
      mines: { phase: "bet", mode: 3, first: true, safe: 0, opened: {}, mines: null, banner: "倍数随安全格累积", kind: "", stake: 0 }
    };
  };

  K.isBetting = function (page, st) {
    const s = st[page];
    return !!(s && s.phase === "bet");
  };
  K.isIdle = function (page, st) {
    const s = st[page];
    return !!(s && (s.phase === "bet" || s.phase === "done"));
  };
  K.resetAll = function (st) {
    const d = K.defaultStates();
    Object.keys(d).forEach(function (k) { st[k] = d[k]; });
  };

  K.cabIcon = function (id) {
    if (M.Visuals && M.Visuals.cabIcon) {
      const svg = M.Visuals.cabIcon(id);
      if (svg) return svg;
    }
    const map = {
      luckywheel: "🎡", duckrace: "🦆", streetdice: "🎲", hilo: "↕️",
      keno: "🎱", pachinko: "⚪", moneywheel: "💰", dragontower: "🐉", mines: "💣"
    };
    return map[id] || "?";
  };
})(window.Moyu);
