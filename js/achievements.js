window.Moyu = window.Moyu || {};

(function (M) {
  M.ACHIEVEMENTS = [
    { id: "early_bird", name: "早起的火箭", desc: "炸火箭在 1.05x 前就炸了", icon: "🌅", tier: "odd", pts: 15 },
    { id: "greed_snake", name: "贪心不足蛇吞象", desc: "炸火箭飞到 10x 以上还没收，然后炸了", icon: "🐍", tier: "odd", pts: 25 },
    { id: "crash_cash2", name: "稳一点也好", desc: "炸火箭成功收下 ≥1.5x", icon: "🚀", tier: "normal", pts: 10 },
    { id: "peng_splash", name: "企鹅走丢了", desc: "企鹅第一步就掉水", icon: "💧", tier: "odd", pts: 10 },
    { id: "peng_saint", name: "渡河圣人", desc: "企鹅一次走到 5x 并收下", icon: "🐧", tier: "rare", pts: 30 },
    { id: "tie_addict", name: "和气生财？", desc: "百家乐连押「和」输满 5 次", icon: "🎲", tier: "odd", pts: 20 },
    { id: "bj_natural", name: "庄家克星", desc: "21 点拿到黑杰克", icon: "🃏", tier: "rare", pts: 20 },
    { id: "fruit_zero", name: "水果忍无可忍", desc: "水果忍者一局 0x", icon: "🍒", tier: "odd", pts: 10 },
    { id: "rou_zero", name: "绿到发光", desc: "轮盘开出 0", icon: "🟢", tier: "rare", pts: 25 },
    { id: "lucky_23333", name: "数字崇拜", desc: "分数刚好停在 23333", icon: "✨", tier: "odd", pts: 35 },
    { id: "broke_beauty", name: "破产美学", desc: "分数低于 10 时再领救济", icon: "🪙", tier: "normal", pts: 10 },
    { id: "tab_hopper", name: "三连击柜面", desc: "60 秒内切换 5 个不同游戏", icon: "📺", tier: "odd", pts: 15 },
    { id: "fate_hacker", name: "改命人", desc: "使用过后台改分", icon: "🛠️", tier: "odd", pts: 5, hidden: true },
    { id: "poker_take", name: "见好就收", desc: "同花顺成功收下奖金", icon: "♠", tier: "normal", pts: 10 },

    { id: "day1_clear", name: "第一天活口", desc: "成功度过第 1 天", icon: "🐣", tier: "normal", pts: 15 },
    { id: "quota_kiss", name: "刚好擦线", desc: "收工时筹码不超过配额的 102%", icon: "💋", tier: "odd", pts: 20 },
    { id: "allin_maiden", name: "梭哈处女秀", desc: "下过一注梭哈", icon: "🎰", tier: "odd", pts: 10 },
    { id: "minbet_monk", name: "最低注苦行僧", desc: "用刚好最低注打满 10 局", icon: "🧘", tier: "odd", pts: 15 },
    { id: "floor2_visa", name: "二层签证", desc: "第一次踏进第 2 层（第 4 天）", icon: "🛂", tier: "normal", pts: 20 },
    { id: "floor3_visa", name: "三层签证", desc: "第一次踏进第 3 层（第 7 天）", icon: "🏢", tier: "normal", pts: 25 },
    { id: "floor4_visa", name: "顶楼通行证", desc: "第一次踏进第 4 层（第 10 天）", icon: "🏙️", tier: "rare", pts: 30 },
    { id: "hundred_k", name: "六个零附近", desc: "筹码达到 100K", icon: "🤑", tier: "rare", pts: 25 },
    { id: "time_hero", name: "压哨晋级", desc: "剩余不足 30 秒时收工过关", icon: "⏱️", tier: "odd", pts: 20 },
    { id: "naked_shift", name: "裸奔上班", desc: "不接挑战就过完一天", icon: "🏃", tier: "odd", pts: 15 },
    { id: "double_quota", name: "配额翻倍狂", desc: "收工时筹码 ≥ 配额的 2 倍", icon: "📈", tier: "rare", pts: 30 },
    { id: "mono_gamer", name: "专一赌徒", desc: "一天里只玩过一种桌子就过关", icon: "🎯", tier: "odd", pts: 15 },
    { id: "quarter_club", name: "四分之一俱乐部", desc: "用 1/4 注连赢 3 局", icon: "🧀", tier: "odd", pts: 15 },
    { id: "debt_eve", name: "还债前夜", desc: "成功度过第 12 天", icon: "🌙", tier: "rare", pts: 40 },
    { id: "burial_tourist", name: "埋尸地观光客", desc: "第一次掉进埋尸地", icon: "🪦", tier: "odd", pts: 10 },

    { id: "duck_whisperer", name: "鸭子仙人", desc: "鸭子赛跑押中冠军", icon: "🦆", tier: "odd", pts: 20 },
    { id: "keno_rain", name: "基诺下雨天", desc: "基诺一次中 3 个及以上", icon: "🎱", tier: "rare", pts: 25 },
    { id: "mine_face", name: "扫雷表情包", desc: "扫雷在可计价的点击里踩雷", icon: "💣", tier: "odd", pts: 10 },
    { id: "dragon_top", name: "龙塔登顶", desc: "龙塔收到第 4 层", icon: "🐉", tier: "rare", pts: 35 },
    { id: "street_snake", name: "街头蛇眼", desc: "街头骰子开局掷出 2 点", icon: "🐍", tier: "odd", pts: 15 },

    { id: "wheel_tip", name: "尖格赌狗", desc: "幸运转盘尖格中奖", icon: "🎡", tier: "odd", pts: 20 },
    { id: "pach_edge", name: "弹珠擦边", desc: "弹珠掉进两侧 8 倍槽", icon: "⚪", tier: "rare", pts: 25 },
    { id: "money_gold", name: "金色幻觉", desc: "金钱轮押金并命中", icon: "🥇", tier: "odd", pts: 20 },
    { id: "hilo_tip", name: "针尖猎人", desc: "猜高低针尖档猜中", icon: "🧵", tier: "odd", pts: 20 },
    { id: "shred_eye", name: "独眼龙上钟", desc: "卖掉眼睛换票", icon: "👁️", tier: "odd", pts: 15 },
    { id: "shred_full", name: "零件人", desc: "眼睛、嘴、腿都卖过", icon: "🦾", tier: "rare", pts: 30 },
    { id: "climb_touch", name: "无效攀岩", desc: "摸过攀爬架", icon: "🧗", tier: "odd", pts: 10 },
    { id: "debt_pay", name: "体面还债", desc: "第 13天选择付清", icon: "🧾", tier: "normal", pts: 25 },
    { id: "debt_yolo", name: "债上加债", desc: "第 13 天梭哈并获胜", icon: "💥", tier: "rare", pts: 40 },
    { id: "mines_risk", name: "雷区游客", desc: "扫雷选择 8 雷险盘", icon: "☠️", tier: "odd", pts: 15 }
  ];
})(window.Moyu);
