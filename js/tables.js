window.Moyu = window.Moyu || {};

(function (M) {
  M.TABLES = [
    { id: "roulette", name: "轮盘", floor: 1, ready: true, icon: "◎" },
    { id: "luckywheel", name: "幸运转盘", floor: 1, ready: true, icon: "🎡" },
    { id: "duckrace", name: "鸭子赛跑", floor: 1, ready: true, icon: "🦆" },
    { id: "bj", name: "21点", floor: 1, ready: true, icon: "21" },
    { id: "slots", name: "水果忍者", floor: 1, ready: true, icon: "🍉" },
    { id: "streetdice", name: "街头骰子", floor: 1, ready: true, icon: "🎲" },
    { id: "penguin", name: "企鹅过冰", floor: 2, ready: true, icon: "🐧" },
    { id: "crash", name: "炸火箭", floor: 2, ready: true, icon: "🚀" },
    { id: "hilo", name: "猜高低", floor: 2, ready: true, icon: "↕️" },
    { id: "keno", name: "基诺", floor: 2, ready: true, icon: "🎱" },
    { id: "pachinko", name: "弹珠", floor: 2, ready: true, icon: "⚪" },
    { id: "moneywheel", name: "金钱轮", floor: 2, ready: true, icon: "💰" },
    { id: "dragontower", name: "龙塔", floor: 3, ready: true, icon: "🐉" },
    { id: "poker", name: "同花顺", floor: 3, ready: true, icon: "♠" },
    { id: "mines", name: "扫雷", floor: 3, ready: true, icon: "💣" },
    { id: "bac", name: "百家乐", floor: 3, ready: true, icon: "B" }
  ];

  M.tableById = function (id) {
    return M.TABLES.find(function (t) { return t.id === id; }) || null;
  };

  M.floorTablePool = function (floor) {
    const f = Math.max(1, Math.min(4, Math.floor(floor || 1)));
    // Floor 1: only the six floor-1 machines. Crash and other later machines cannot spawn.
    // Floor 2: floor-1 and floor-2 machines, except street dice, which cannot spawn there.
    // Floors 3 and 4: every machine, including street dice and crash.
    if (f <= 1) return M.TABLES.filter(function (t) { return t.floor <= 1; });
    if (f === 2) {
      return M.TABLES.filter(function (t) { return t.floor <= 2 && t.id !== "streetdice"; });
    }
    return M.TABLES.slice();
  };

  M.pickDayTables = function (floor, count) {
    const f = Math.max(1, Math.min(4, Math.floor(floor || 1)));
    const want = count != null ? count : (M.DAY_TABLE_COUNT[f] || 5);
    const ready = M.floorTablePool(f).filter(function (t) { return t.ready; });
    const pool = ready.map(function (t) { return t.id; });
    M.shuffle(pool);
    return pool.slice(0, Math.min(want, pool.length));
  };

  M.dayTablesMatchFloor = function (floor, ids) {
    const f = Math.max(1, Math.min(4, Math.floor(floor || 1)));
    const want = M.DAY_TABLE_COUNT[f] || 5;
    if (!Array.isArray(ids) || ids.length !== want) return false;
    const allowed = {};
    M.floorTablePool(f).forEach(function (t) { if (t.ready) allowed[t.id] = true; });
    const seen = {};
    for (let i = 0; i < ids.length; i++) {
      const id = ids[i];
      if (!allowed[id] || seen[id]) return false;
      seen[id] = true;
    }
    return true;
  };
})(window.Moyu);
