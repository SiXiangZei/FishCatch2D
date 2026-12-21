/* Extra tables + lobby shredder/climb/debt — uses M.AppBridge from app.js */
(function () {
  const M = window.Moyu;
  function B() { return M.AppBridge; }
  function $(id) { return document.getElementById(id); }

  const VIEW_HTML = {
    luckywheel: '<div class="view" id="view-luckywheel" hidden><section class="brand"><h1>幸运转盘</h1><div class="tools"><button class="ghost" data-rules="luckywheel" type="button">规则</button></div><div class="banner" id="banner-luckywheel">选大格稳打</div></section><div class="xg-row" id="lwTiers"></div><div class="meta">结果：<strong id="lwResult">—</strong></div><div class="controls"><div class="credit-box"><div class="num credit-num">0</div></div><div class="actions"><button class="btn gold" id="lwGo" type="button">开转</button></div><div class="bet-box"><small>押注 BET</small><div class="bet-row bet-quick"><button class="step bet-q" data-bet-q="quarter" type="button">1/4</button><button class="step bet-q" data-bet-q="half" type="button">1/2</button><button class="step bet-q bet-allin" data-bet-q="allin" type="button">梭哈</button></div><div class="num bet-num">20</div></div></div></div>',
    duckrace: '<div class="view" id="view-duckrace" hidden><section class="brand"><h1>鸭子赛跑</h1><div class="tools"><button class="ghost" data-rules="duckrace" type="button">规则</button></div><div class="banner" id="banner-duckrace">押一只鸭子</div></section><div class="xg-row" id="duckPicks"></div><div class="meta">冠军：<strong id="duckResult">—</strong></div><div class="controls"><div class="credit-box"><div class="num credit-num">0</div></div><div class="actions"><button class="btn gold" id="duckGo" type="button">开跑</button></div><div class="bet-box"><small>押注 BET</small><div class="bet-row bet-quick"><button class="step bet-q" data-bet-q="quarter" type="button">1/4</button><button class="step bet-q" data-bet-q="half" type="button">1/2</button><button class="step bet-q bet-allin" data-bet-q="allin" type="button">梭哈</button></div><div class="num bet-num">20</div></div></div></div>',
    streetdice: '<div class="view" id="view-streetdice" hidden><section class="brand"><h1>街头骰子</h1><div class="tools"><button class="ghost" data-rules="streetdice" type="button">规则</button></div><div class="banner" id="banner-streetdice">过关线</div></section><div class="meta">骰点：<strong id="diceResult">—</strong></div><div class="controls"><div class="credit-box"><div class="num credit-num">0</div></div><div class="actions"><button class="btn gold" id="diceGo" type="button">掷骰</button></div><div class="bet-box"><small>押注 BET</small><div class="bet-row bet-quick"><button class="step bet-q" data-bet-q="quarter" type="button">1/4</button><button class="step bet-q" data-bet-q="half" type="button">1/2</button><button class="step bet-q bet-allin" data-bet-q="allin" type="button">梭哈</button></div><div class="num bet-num">20</div></div></div></div>',
    hilo: '<div class="view" id="view-hilo" hidden><section class="brand"><h1>猜高低</h1><div class="tools"><button class="ghost" data-rules="hilo" type="button">规则</button></div><div class="banner" id="banner-hilo">拨档猜高低</div></section><div class="xg-row" id="hiloTiers"></div><div class="xg-row"><button class="chip" data-hilo-dir="high" type="button">更高</button><button class="chip" data-hilo-dir="low" type="button">更低</button></div><div class="meta">指针：<strong id="hiloResult">—</strong></div><div class="controls"><div class="credit-box"><div class="num credit-num">0</div></div><div class="actions"><button class="btn gold" id="hiloGo" type="button">落下</button></div><div class="bet-box"><small>押注 BET</small><div class="bet-row bet-quick"><button class="step bet-q" data-bet-q="quarter" type="button">1/4</button><button class="step bet-q" data-bet-q="half" type="button">1/2</button><button class="step bet-q bet-allin" data-bet-q="allin" type="button">梭哈</button></div><div class="num bet-num">20</div></div></div></div>',
    keno: '<div class="view" id="view-keno" hidden><section class="brand"><h1>基诺</h1><div class="tools"><button class="ghost" data-rules="keno" type="button">规则</button></div><div class="banner" id="banner-keno">选 3 格稳打</div></section><div class="xg-row"><button class="chip" data-keno-mode="3" type="button">选3</button><button class="chip" data-keno-mode="6" type="button">选6</button></div><div class="keno-grid" id="kenoGrid"></div><div class="meta">开奖：<strong id="kenoResult">—</strong></div><div class="controls"><div class="credit-box"><div class="num credit-num">0</div></div><div class="actions"><button class="btn gold" id="kenoGo" type="button">开奖</button></div><div class="bet-box"><small>押注 BET</small><div class="bet-row bet-quick"><button class="step bet-q" data-bet-q="quarter" type="button">1/4</button><button class="step bet-q" data-bet-q="half" type="button">1/2</button><button class="step bet-q bet-allin" data-bet-q="allin" type="button">梭哈</button></div><div class="num bet-num">20</div></div></div></div>',
    pachinko: '<div class="view" id="view-pachinko" hidden><section class="brand"><h1>弹珠</h1><div class="tools"><button class="ghost" data-rules="pachinko" type="button">规则</button></div><div class="banner" id="banner-pachinko">弹一颗</div></section><div class="meta">槽位：<strong id="pachResult">—</strong></div><div class="controls"><div class="credit-box"><div class="num credit-num">0</div></div><div class="actions"><button class="btn gold" id="pachGo" type="button">落下</button></div><div class="bet-box"><small>押注 BET</small><div class="bet-row bet-quick"><button class="step bet-q" data-bet-q="quarter" type="button">1/4</button><button class="step bet-q" data-bet-q="half" type="button">1/2</button><button class="step bet-q bet-allin" data-bet-q="allin" type="button">梭哈</button></div><div class="num bet-num">20</div></div></div></div>',
    moneywheel: '<div class="view" id="view-moneywheel" hidden><section class="brand"><h1>金钱轮</h1><div class="tools"><button class="ghost" data-rules="moneywheel" type="button">规则</button></div><div class="banner" id="banner-moneywheel">选颜色</div></section><div class="xg-row" id="mwColors"></div><div class="meta">开出：<strong id="mwResult">—</strong></div><div class="controls"><div class="credit-box"><div class="num credit-num">0</div></div><div class="actions"><button class="btn gold" id="mwGo" type="button">开转</button></div><div class="bet-box"><small>押注 BET</small><div class="bet-row bet-quick"><button class="step bet-q" data-bet-q="quarter" type="button">1/4</button><button class="step bet-q" data-bet-q="half" type="button">1/2</button><button class="step bet-q bet-allin" data-bet-q="allin" type="button">梭哈</button></div><div class="num bet-num">20</div></div></div></div>',
    dragontower: '<div class="view" id="view-dragontower" hidden><section class="brand"><h1>龙塔</h1><div class="tools"><button class="ghost" data-rules="dragontower" type="button">规则</button></div><div class="banner" id="banner-dragontower">往上爬</div></section><div class="meta">层数：<strong id="dtFloor">0</strong> · 倍数：<strong id="dtMult">—</strong></div><div class="controls"><div class="credit-box"><div class="num credit-num">0</div></div><div class="actions"><button class="btn gold" id="dtStart" type="button">开战</button><button class="btn cyan" id="dtClimb" type="button" hidden>再爬</button><button class="btn red" id="dtCash" type="button" hidden>收下</button></div><div class="bet-box"><small>押注 BET</small><div class="bet-row bet-quick"><button class="step bet-q" data-bet-q="quarter" type="button">1/4</button><button class="step bet-q" data-bet-q="half" type="button">1/2</button><button class="step bet-q bet-allin" data-bet-q="allin" type="button">梭哈</button></div><div class="num bet-num">20</div></div></div></div>',
    mines: '<div class="view" id="view-mines" hidden><section class="brand"><h1>扫雷</h1><div class="tools"><button class="ghost" data-rules="mines" type="button">规则</button></div><div class="banner" id="banner-mines">3 雷稳盘</div></section><div class="xg-row"><button class="chip" data-mines-mode="3" type="button">3雷稳</button><button class="chip" data-mines-mode="8" type="button">8雷险</button></div><div class="mines-grid" id="minesGrid"></div><div class="meta">安全点：<strong id="minesSafe">0</strong> · 倍：<strong id="minesMult">—</strong></div><div class="controls"><div class="credit-box"><div class="num credit-num">0</div></div><div class="actions"><button class="btn gold" id="minesStart" type="button">开战</button><button class="btn red" id="minesCash" type="button" hidden>收下</button></div><div class="bet-box"><small>押注 BET</small><div class="bet-row bet-quick"><button class="step bet-q" data-bet-q="quarter" type="button">1/4</button><button class="step bet-q" data-bet-q="half" type="button">1/2</button><button class="step bet-q bet-allin" data-bet-q="allin" type="button">梭哈</button></div><div class="num bet-num">20</div></div></div></div>'
  };


  function injectPlayfields() {
    const V = M.Visuals || {};
    function put(viewId, html, beforeSel, markerId) {
      const view = document.getElementById(viewId);
      if (!view) return;
      if (markerId && document.getElementById(markerId)) return;
      if (!markerId && view.querySelector(".pf")) return;
      const box = document.createElement("div");
      box.innerHTML = html;
      const node = box.firstChild;
      if (!node) return;
      const before = beforeSel ? view.querySelector(beforeSel) : null;
      if (before && before.parentNode) before.parentNode.insertBefore(node, before);
      else {
        const brand = view.querySelector(".brand");
        if (brand && brand.nextSibling) view.insertBefore(node, brand.nextSibling);
        else view.appendChild(node);
      }
    }
    if (V.buildLuckyWheel) put("view-luckywheel", V.buildLuckyWheel(), "#lwTiers", "lwBoard");
    if (V.buildDuckTrack) put("view-duckrace", V.buildDuckTrack(), "#duckPicks", "duckBoard");
    if (V.buildDiceTable) put("view-streetdice", V.buildDiceTable(), ".meta", "diceBoard");
    if (V.buildHiloBar) put("view-hilo", V.buildHiloBar(), "#hiloTiers", "hiloBoard");
    if (V.buildPlinkoBoard) put("view-pachinko", V.buildPlinkoBoard(), ".meta", "plinkoBoard");
    if (V.buildMoneyWheel) put("view-moneywheel", V.buildMoneyWheel(), "#mwColors", "mwBoard");
    if (V.buildDragonTower) put("view-dragontower", V.buildDragonTower(), ".meta", "dtBoard");
    const fl = document.getElementById("dtFloors");
    if (fl && !fl._built && M.Engine && M.Engine.DRAGON) {
      fl._built = 1;
      fl.innerHTML = M.Engine.DRAGON.map(function (f, i) {
        return "<div class='dragon-floor' data-df='" + i + "'>第 " + (i + 1) + " 层 · ×" + f.mult + "</div>";
      }).join("");
    }
  }
  function ensureViews() {
    const screen = document.querySelector('.screen') || document.body;
    Object.keys(VIEW_HTML).forEach(function (id) {
      if (!$('view-' + id)) {
        const wrap = document.createElement('div');
        wrap.innerHTML = VIEW_HTML[id];
        const node = wrap.firstChild;
        const poker = $('view-poker');
        if (poker && poker.parentNode) poker.parentNode.appendChild(node);
        else screen.appendChild(node);
      }
    });
  }

  function ensureLobbyExtras() {
    const lobby = $('lobby');
    if (!lobby || $('lobbyShredder')) return;
    const box = document.createElement('div');
    box.innerHTML =
      '<button class="map-prop lobby-extra lobby-shredder-shop" id="lobbyShredder" type="button" style="left:2.77%;bottom:35.6%" title="碎尸机" aria-label="碎尸机"><img src="sprites/lobby-shredder-factory.png" alt="" draggable="false"></button>' +
      '<button class="map-prop lobby-extra" id="lobbyClimb" type="button" style="left:22%;bottom:48%" title="攀爬架">🧗</button>' +
      '<dialog id="dlg-shredder" class="dlg-shredder"><h2>碎尸机</h2><p>把身体零件卖成点券。买回价略高（占位）。</p>' +
      '<div class="debt-actions shred-actions">' +
      '<button type="button" class="btn red" data-shred-sell="eye">卖眼 +7</button>' +
      '<button type="button" class="btn red" data-shred-sell="mouth">卖嘴 +5</button>' +
      '<button type="button" class="btn red" data-shred-sell="legs">卖腿 +10</button>' +
      '</div><hr><p>买回</p><div class="debt-actions shred-actions">' +
      '<button type="button" class="btn gold" data-shred-buy="eye">买眼 8</button>' +
      '<button type="button" class="btn gold" data-shred-buy="mouth">买嘴 6</button>' +
      '<button type="button" class="btn gold" data-shred-buy="legs">买腿 12</button>' +
      '</div><div class="debt-actions" style="margin-top:10px"><button type="button" class="btn cyan" id="shredderClose">关掉</button></div></dialog>' +
      '<dialog id="dlg-debt" class="dlg-debt"><h2>第 13 天 · 还债</h2><p id="debtText">债等于进门本金。</p>' +
      '<div class="debt-actions">' +
      '<button class="btn gold" id="debtPay" type="button">付清</button>' +
      '<button class="btn red" id="debtAllin" type="button">梭哈</button>' +
      '<button class="btn cyan" id="debtClose" type="button">等等</button>' +
      '</div></dialog>' +
      '<dialog id="dlg-debt-left" class="dlg-debt"><h2>债已付清</h2><p>筹码归零，人离开了赌场。点券、成就和装扮都留着。</p>' +
      '<div class="debt-actions"><button class="btn gold" id="debtLeftNew" type="button">开始新的一局</button></div></dialog>';
    while (box.firstChild) lobby.appendChild(box.firstChild);
  }

function ensureRules() {
    const rules = {
      luckywheel: '<dialog id="dlg-luckywheel"><h2>幸运转盘</h2><ol><li>20 格等可能</li><li>5 / 3 / 2 / 0.5 / 0.25 / 0.1 / 0 / 再转</li><li>再转＝再来一次，期望 100%</li></ol></dialog>',
      duckrace: '<dialog id="dlg-duckrace"><h2>鸭子赛跑</h2><ol><li>押中返还 4 倍</li><li>左道更常赢：法鲁克≈33.7%，厄拉夫≈27.4%，亚尔≈20.4%，贾宾≈18.6%</li></ol></dialog>',
      streetdice: '<dialog id="dlg-streetdice"><h2>街头骰子</h2><ol><li>开局 7/11 得 2x；2/3/12 输</li><li>其余成点，3 次内掷中得 4x，掷出 7 输</li><li>3 次未中退回本金</li></ol></dialog>',
      hilo: '<dialog id="dlg-hilo"><h2>猜高低</h2><ol><li>倍数 = 1 / 猜中概率</li><li>整体公平 100%</li></ol></dialog>',
      keno: '<dialog id="dlg-keno"><h2>基诺</h2><ol><li>16 格开 4 钻</li><li>选 3：中 2、中 3 按 1/P 分摊，合计期望约 100%</li><li>选 6：中 3、中 4 同上</li></ol></dialog>',
      pachinko: '<dialog id="dlg-pachinko"><h2>弹珠</h2><ol><li>12 槽：24 / 6 / 2.8 / 1.2 / 0.5 / 0.2 对称</li><li>按实测落点；约 1.08% 卡住吞注</li><li>期望约 78%</li></ol></dialog>',
      moneywheel: '<dialog id="dlg-moneywheel"><h2>金钱轮</h2><ol><li>37 格：绿14×2、蓝10×3、红8×5、橙5×10</li><li>只押橙或红期望才过 100%</li></ol></dialog>',
      dragontower: '<dialog id="dlg-dragontower"><h2>龙塔</h2><ol><li>每层失败率 = 龙眼/格子</li><li>倍数 = 1 / 累计存活概率</li><li>可中途收下</li></ol></dialog>',
      mines: '<dialog id="dlg-mines"><h2>扫雷</h2><ol><li>25 格</li><li>倍数按已开安全格累乘 1/P(安全)</li><li>第一下保证安全（不计入倍数）</li></ol></dialog>'
    };
    Object.keys(rules).forEach(function (k) {
      if (!$('dlg-' + k)) {
        const d = document.createElement('div');
        d.innerHTML = rules[k];
        document.body.appendChild(d.firstChild);
      }
    });
  }

  function applyBodyFx() {
    const b = B(); if (!b) return;
    const parts = b.getBodyParts();
    document.body.classList.toggle('shred-eye', !!parts.eye);
    document.body.classList.toggle('shred-mouth', !!parts.mouth);
    document.body.classList.toggle('shred-legs', !!parts.legs);
    if (typeof b.refreshPlayerLooks === 'function') b.refreshPlayerLooks();
  }

  function stakeOrAbort() {
    const b = B();
    b.syncBet();
    const bet = b.getBet();
    if (bet <= 0 || (!b.getTower().buffs.goldenReady && b.getCredits() < bet)) return 0;
    return b.takeStake(bet);
  }

  function playSimple(page, settleFn) {
    const b = B();
    if (b.getBusy() || b.getPage() !== page) return;
    if (!b.towerPlayable()) return;
    const xg = b.getXg()[page];
    if (xg.phase === 'done') {
      xg.phase = 'bet'; xg.kind = ''; xg.banner = '可改注再来';
      b.save(); b.render(); return;
    }
    if (xg.phase !== 'bet') return;
    b.unlockAudio();
    const stake = stakeOrAbort();
    if (!stake) return;
    b.setBet(stake);
    const mult = settleFn(xg, stake);
    if (mult > 0) {
      const got = b.awardPayout(stake, Math.floor(stake * mult));
      xg.kind = mult >= 5 ? 'mega' : 'win';
      xg.banner = (mult === 1 ? '退回本金' : '赢 +' + M.money(got.add));
      b.noteRoundOutcome('win');
      if (mult >= 5) b.celebrate();
    } else if (mult === 0) {
      xg.kind = 'lose'; xg.banner = '没中';
      b.noteLoss(stake); b.noteRoundOutcome('loss');
    } else {
      // push already returned inside settle via award — shouldn't happen
    }
    xg.phase = 'done';
    b.save(); b.render();
  }

  function bindExtra() {
    ensureViews();
    ensureLobbyExtras();
    ensureRules();
    applyBodyFx();

    // tiers etc.
    const lw = $('lwTiers');
    if (lw && !lw._b) {
      lw._b = 1;
      lw.innerHTML = '<button class="chip" data-lw="big" type="button">大格</button><button class="chip" data-lw="mid" type="button">中格</button><button class="chip" data-lw="tip" type="button">尖格</button>';
      lw.onclick = function (e) {
        const t = e.target.getAttribute('data-lw'); if (!t) return;
        B().getXg().luckywheel.tier = t; B().render();
      };
    }
    if ($('lwGo') && !$('lwGo')._b) {
      $('lwGo')._b = 1;
      $('lwGo').onclick = function () {
        playSimple('luckywheel', function (xg) {
          const mult = M.Engine.luckySettle(xg.tier || 'big');
          xg.result = '×' + mult;
          if (mult >= 5) B().unlockAch('wheel_tip');
          return mult;
        });
      };
    }

    const ducks = $('duckPicks');
    if (ducks && !ducks._b) {
      ducks._b = 1;
      ducks.innerHTML = M.Engine.DUCKS.map(function (d) {
        return '<button class="chip" data-duck="' + d.id + '" type="button">' + d.name + ' ' + d.mult + 'x</button>';
      }).join('');
      ducks.onclick = function (e) {
        const id = e.target.getAttribute('data-duck'); if (!id) return;
        B().getXg().duckrace.pick = id; B().render();
      };
    }
    if ($('duckGo') && !$('duckGo')._b) {
      $('duckGo')._b = 1;
      $('duckGo').onclick = function () {
        playSimple('duckrace', function (xg) {
          const r = M.Engine.duckSettle(xg.pick || 'lead');
          xg.result = r.winner.name;
          xg.winnerId = r.winner.id;
          if (r.mult > 0) B().unlockAch('duck_whisperer');
          return r.mult;
        });
      };
    }

    if ($('diceGo') && !$('diceGo')._b) {
      $('diceGo')._b = 1;
      $('diceGo').onclick = function () {
        playSimple('streetdice', function (xg) {
          const r = M.Engine.streetDiceRound();
          xg.result = r.rolls.join(' → ') + ' · ' + r.kind;
          if (r.rolls[0] === 2) B().unlockAch('street_snake');
          return r.mult;
        });
      };
    }

    const ht = $('hiloTiers');
    if (ht && !ht._b) {
      ht._b = 1;
      ht.innerHTML = '<button class="chip" data-hilo="wide" type="button">宽</button><button class="chip" data-hilo="half" type="button">对半</button><button class="chip" data-hilo="narrow" type="button">窄</button><button class="chip" data-hilo="tip" type="button">针尖</button>';
      ht.onclick = function (e) {
        const t = e.target.getAttribute('data-hilo'); if (!t) return;
        B().getXg().hilo.tier = t; B().render();
      };
      document.querySelectorAll('[data-hilo-dir]').forEach(function (btn) {
        btn.onclick = function () { B().getXg().hilo.dir = btn.getAttribute('data-hilo-dir'); B().render(); };
      });
    }
    if ($('hiloGo') && !$('hiloGo')._b) {
      $('hiloGo')._b = 1;
      $('hiloGo').onclick = function () {
        playSimple('hilo', function (xg) {
          const r = M.Engine.hiloSettle(xg.tier || 'wide', xg.dir !== 'low');
          xg.result = String(r.pointer);
          xg.pointer = r.pointer;
          if (xg.tier === 'tip' && r.mult > 0) B().unlockAch('hilo_tip');
          return r.mult;
        });
      };
    }

    const kg = $('kenoGrid');
    if (kg && !kg._b) {
      kg._b = 1;
      let html = '';
      for (let i = 1; i <= 16; i++) html += '<button type="button" class="keno-cell" data-keno="' + i + '">' + i + '</button>';
      kg.innerHTML = html;
      kg.onclick = function (e) {
        const n = +e.target.getAttribute('data-keno'); if (!n) return;
        const xg = B().getXg().keno;
        const mode = xg.mode || 3;
        const i = xg.picks.indexOf(n);
        if (i >= 0) xg.picks.splice(i, 1);
        else if (xg.picks.length < mode) xg.picks.push(n);
        B().render();
      };
      document.querySelectorAll('[data-keno-mode]').forEach(function (btn) {
        btn.onclick = function () {
          const xg = B().getXg().keno;
          xg.mode = +btn.getAttribute('data-keno-mode');
          xg.picks = [];
          B().render();
        };
      });
    }
    if ($('kenoGo') && !$('kenoGo')._b) {
      $('kenoGo')._b = 1;
      $('kenoGo').onclick = function () {
        const b = B(); const xg = b.getXg().keno;
        if ((xg.picks || []).length !== (xg.mode || 3)) { xg.banner = '先选满 ' + (xg.mode || 3) + ' 格'; b.render(); return; }
        playSimple('keno', function (xg) {
          const r = M.Engine.kenoSettle(xg.picks.slice());
          xg.draw = r.draw; xg.result = '中' + r.hits + ' · ' + r.draw.join(',');
          if (r.hits >= 3) b.unlockAch('keno_rain');
          return r.mult;
        });
      };
    }

    if ($('pachGo') && !$('pachGo')._b) {
      $('pachGo')._b = 1;
      $('pachGo').onclick = function () {
        const b = B();
        if (b.getBusy() || b.getPage() !== 'pachinko') return;
        if (!b.towerPlayable()) return;
        const xg = b.getXg().pachinko;
        if (xg.phase === 'done') {
          xg.phase = 'bet'; xg.kind = ''; xg.banner = '可改注再来';
          const ball = $('plinkoBall'); if (ball) ball.hidden = true;
          document.querySelectorAll('.plinko-bin.hit').forEach(function (el) { el.classList.remove('hit'); });
          b.save(); b.render(); return;
        }
        if (xg.phase !== 'bet' || xg._anim) return;
        b.unlockAudio();
        const stake = stakeOrAbort();
        if (!stake) return;
        b.setBet(stake);
        const r = M.Engine.pachinkoDrop();
        xg._anim = true;
        xg.phase = 'spin';
        xg.bin = r.stuck ? -1 : r.bin;
        xg.result = r.stuck ? '卡住 · 吞注' : ('槽' + r.bin + ' · ×' + r.mult);
        xg.banner = '落下中…';
        b.render();
        function finish() {
          xg._anim = false;
          if (r.stuck || r.mult <= 0) {
            xg.kind = 'lose'; xg.banner = r.stuck ? '卡住吞注' : '没中';
            b.noteLoss(stake); b.noteRoundOutcome('loss');
          } else {
            const got = b.awardPayout(stake, Math.floor(stake * r.mult));
            xg.kind = r.mult >= 5 ? 'mega' : 'win';
            xg.banner = '赢 +' + M.money(got.add);
            b.noteRoundOutcome('win');
            if (r.mult >= 8) b.unlockAch('pach_edge');
            if (r.mult >= 5) b.celebrate();
          }
          xg.phase = 'done';
          b.save(); b.render();
        }
        if (M.Visuals && M.Visuals.animatePlinko) {
          M.Visuals.animatePlinko(r.bin, !!r.stuck, finish);
        } else {
          finish();
        }
      };
    }

    const mw = $('mwColors');
    if (mw && !mw._b) {
      mw._b = 1;
      mw.innerHTML = M.Engine.MONEY.map(function (c) {
        return '<button class="chip" data-mw="' + c.id + '" type="button">' + c.name + ' ' + c.mult + 'x</button>';
      }).join('');
      mw.onclick = function (e) {
        const id = e.target.getAttribute('data-mw'); if (!id) return;
        B().getXg().moneywheel.color = id; B().render();
      };
    }
    if ($('mwGo') && !$('mwGo')._b) {
      $('mwGo')._b = 1;
      $('mwGo').onclick = function () {
        playSimple('moneywheel', function (xg) {
          const r = M.Engine.moneyWheelSettle(xg.color || 'green');
          xg.hit = r.hit; xg.result = r.hit.name;
          if (xg.color === 'orange' && r.mult > 0) B().unlockAch('money_gold');
          return r.mult;
        });
      };
    }

    // Dragon tower interactive
    if ($('dtStart') && !$('dtStart')._b) {
      $('dtStart')._b = 1;
      $('dtStart').onclick = function () {
        const b = B(); const xg = b.getXg().dragontower;
        if (!b.towerPlayable() || b.getPage() !== 'dragontower') return;
        if (xg.phase === 'done') { xg.phase = 'bet'; xg.floor = 0; xg.alive = true; xg.banner = '往上爬'; b.save(); b.render(); return; }
        if (xg.phase !== 'bet') return;
        const stake = stakeOrAbort(); if (!stake) return;
        b.setBet(stake); xg.stake = stake; xg.floor = 0; xg.alive = true; xg.phase = 'run';
        xg.banner = '点「再爬」或「收下」'; b.save(); b.render();
      };
      $('dtClimb').onclick = function () {
        const b = B(); const xg = b.getXg().dragontower;
        if (xg.phase !== 'run' || !xg.alive) return;
        const idx = xg.floor;
        if (idx >= 4) return;
        const force = (idx === 0 && M.Engine.guards.dragonSkipFloor1);
        if (force) M.Engine.guards.dragonSkipFloor1 = false;
        const r = M.Engine.dragonPick(idx, force);
        if (!r.ok) {
          xg.alive = false; xg.phase = 'done'; xg.kind = 'lose'; xg.banner = '龙眼！';
          if (idx === 0) M.Engine.guards.dragonSkipFloor1 = true;
          b.noteLoss(xg.stake); b.noteRoundOutcome('loss'); b.save(); b.render(); return;
        }
        xg.floor = idx + 1;
        xg.banner = '第 ' + xg.floor + ' 层 · ×' + r.mult;
        if (xg.floor >= 4) {
          // auto top
          const got = b.awardPayout(xg.stake, Math.floor(xg.stake * r.mult));
          xg.phase = 'done'; xg.kind = 'mega'; xg.banner = '登顶 +' + M.money(got.add);
          b.unlockAch('dragon_top'); b.celebrate(); b.noteRoundOutcome('win');
        }
        b.save(); b.render();
      };
      $('dtCash').onclick = function () {
        const b = B(); const xg = b.getXg().dragontower;
        if (xg.phase !== 'run' || !xg.alive || xg.floor < 1) return;
        const mult = M.Engine.DRAGON[xg.floor - 1].mult;
        const got = b.awardPayout(xg.stake, Math.floor(xg.stake * mult));
        xg.phase = 'done'; xg.kind = 'win'; xg.banner = '收下 +' + M.money(got.add);
        if (xg.floor >= 4) b.unlockAch('dragon_top');
        b.noteRoundOutcome('win'); b.save(); b.render();
      };
    }

    // Mines
    function buildMinesGrid() {
      const g = $('minesGrid'); if (!g) return;
      let html = '';
      for (let i = 0; i < 25; i++) html += '<button type="button" class="mine-cell" data-mine="' + i + '"></button>';
      g.innerHTML = html;
    }
    if ($('minesStart') && !$('minesStart')._b) {
      $('minesStart')._b = 1;
      buildMinesGrid();
      document.querySelectorAll('[data-mines-mode]').forEach(function (btn) {
        btn.onclick = function () {
          B().getXg().mines.mode = +btn.getAttribute('data-mines-mode');
          if (B().getXg().mines.mode === 8) B().unlockAch('mines_risk');
          B().render();
        };
      });
      $('minesStart').onclick = function () {
        const b = B(); const xg = b.getXg().mines;
        if (!b.towerPlayable() || b.getPage() !== 'mines') return;
        if (xg.phase === 'done') {
          xg.phase = 'bet'; xg.first = true; xg.safe = 0; xg.opened = {}; xg.mines = null; xg.banner = '开战';
          buildMinesGrid(); b.save(); b.render(); return;
        }
        const stake = stakeOrAbort(); if (!stake) return;
        b.setBet(stake); xg.stake = stake; xg.phase = 'run'; xg.first = true; xg.safe = 0; xg.opened = {};
        xg.mines = null; xg.banner = '点格子；第一下安全';
        buildMinesGrid(); b.save(); b.render();
      };
      $('minesGrid').onclick = function (e) {
        const b = B(); const xg = b.getXg().mines;
        if (xg.phase !== 'run') return;
        const idx = +e.target.getAttribute('data-mine'); if (isNaN(idx)) return;
        if (xg.opened[idx]) return;
        const mode = xg.mode || 3;
        if (xg.first) {
          // place mines excluding first
          xg.mines = [];
          for (let i = 0; i < 25; i++) xg.mines.push(false);
          let left = mode;
          while (left > 0) {
            const j = M.randInt(25);
            if (j !== idx && !xg.mines[j]) { xg.mines[j] = true; left--; }
          }
          xg.first = false; xg.opened[idx] = 'safe';
          e.target.classList.add('safe');
          xg.banner = '第一下安全，继续点或收下';
          b.save(); b.render(); return;
        }
        xg.opened[idx] = true;
        if (xg.mines[idx]) {
          e.target.classList.add('boom');
          xg.phase = 'done'; xg.kind = 'lose'; xg.banner = '踩雷！';
          b.unlockAch('mine_face');
          b.noteLoss(xg.stake); b.noteRoundOutcome('loss'); b.save(); b.render(); return;
        }
        e.target.classList.add('safe');
        xg.safe += 1;
        const mines = mode === 8 ? 8 : 3;
        const mult = M.Engine.minesMultiplier(mines, xg.safe);
        xg.banner = '安全 ×' + xg.safe + ' · 现倍 ' + mult;
        b.save(); b.render();
      };
      $('minesCash').onclick = function () {
        const b = B(); const xg = b.getXg().mines;
        if (xg.phase !== 'run' || xg.safe < 1) return;
        const mode = xg.mode || 3;
        const mines = mode === 8 ? 8 : 3;
        const mult = M.Engine.minesMultiplier(mines, xg.safe);
        const got = b.awardPayout(xg.stake, Math.floor(xg.stake * mult));
        xg.phase = 'done'; xg.kind = 'win'; xg.banner = '收下 +' + M.money(got.add);
        b.noteRoundOutcome('win'); b.save(); b.render();
      };
    }

    // Shredder / climb / debt
    if ($('lobbyShredder') && !$('lobbyShredder')._b) {
      $('lobbyShredder')._b = 1;
      $('lobbyShredder').onclick = function () {
        const d = $('dlg-shredder');
        if (d && d.showModal) { try { d.showModal(); } catch (err) { d.setAttribute('open', ''); } }
        else if (d) d.setAttribute('open', '');
      };
      if ($('shredderClose')) $('shredderClose').onclick = function () {
        const d = $('dlg-shredder'); if (d && d.open) d.close();
      };
      const shredRoot = $('dlg-shredder');
      if (shredRoot) shredRoot.onclick = function (e) {
        const b = B();
        const sell = e.target.getAttribute('data-shred-sell');
        const buy = e.target.getAttribute('data-shred-buy');
        const meta = b.getMeta();
        if (!meta.shredder) meta.shredder = { eye: false, mouth: false, legs: false };
        const parts = b.getBodyParts();
        const prices = M.Engine.SHREDDER_BUYBACK;
        const sellTickets = { eye: 7, mouth: 5, legs: 10 };
        if (sell) {
          if (meta.shredder[sell]) { b.showLobbyToast('这块已经卖过了'); return; }
          meta.shredder[sell] = true;
          parts[sell] = true;
          b.setTickets(b.getTickets() + sellTickets[sell]);
          if (sell === 'eye') b.unlockAch('shred_eye');
          if (meta.shredder.eye && meta.shredder.mouth && meta.shredder.legs) b.unlockAch('shred_full');
          applyBodyFx(); b.save(); b.render();
          b.showLobbyToast('卖掉了 · +' + sellTickets[sell] + ' 点券');
        }
        if (buy) {
          if (!meta.shredder[buy]) { b.showLobbyToast('没有卖掉这块'); return; }
          const cost = prices[buy];
          if (b.getTickets() < cost) { b.showLobbyToast('点券不够'); return; }
          b.setTickets(b.getTickets() - cost);
          meta.shredder[buy] = false; parts[buy] = false;
          applyBodyFx(); b.save(); b.render();
          b.showLobbyToast('买回来了 · -' + cost + ' 点券');
        }
      };
    }
    if ($('lobbyClimb') && !$('lobbyClimb')._b) {
      $('lobbyClimb')._b = 1;
      $('lobbyClimb').onclick = function () {
        B().unlockAch('climb_touch');
        B().showLobbyToast('攀爬架晃了晃……什么也没掉下来。');
      };
    }
    if ($('debtLeftNew') && !$('debtLeftNew')._b) {
      $('debtLeftNew')._b = 1;
      $('debtLeftNew').onclick = function () {
        const d = $('dlg-debt-left'); if (d && d.open) d.close();
        const b = B();
        if (b.startNewRun) b.startNewRun();
      };
    }
    if ($('debtPay') && !$('debtPay')._b) {
      $('debtPay')._b = 1;
      $('debtPay').onclick = function () {
        const b = B();
        const dlg = $('dlg-debt'); if (dlg && dlg.open) dlg.close();
        b.setCredits(0);
        const t = b.getTower();
        t.phase = 'left';
        b.unlockAch('debt_pay');
        b.save(); b.render();
        showDebtLeft();
      };
      $('debtAllin').onclick = function () {
        const b = B();
        const win = Math.random() < (M.DEBT_ALLIN_WIN_P || 0.45);
        if (win) {
          b.setCredits(b.getCredits() * 2);
          b.unlockAch('debt_yolo');
          b.showLobbyToast('梭哈赢了！债务勾销，本金翻倍。');
          const t = b.getTower(); t.phase = 'lobby'; t.day = 1; t.floor = 1;
          b.save(); b.render();
        } else {
          b.showLobbyToast('梭哈输了……');
          b.getTower().phase = 'debt';
          b.failFloor('debt');
        }
        const dlg = $('dlg-debt'); if (dlg && dlg.open) dlg.close();
      };
      $('debtClose').onclick = function () { const d = $('dlg-debt'); if (d && d.open) d.close(); };
    }

    // rules buttons
    document.querySelectorAll('[data-rules]').forEach(function (btn) {
      if (btn._xg) return; btn._xg = 1;
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-rules');
        const dlg = $('dlg-' + id);
        if (dlg && dlg.showModal) dlg.showModal();
      });
    });
  }

  function showDebtLeft() {
    ensureLobbyExtras();
    const d = $('dlg-debt-left');
    if (!d || d.open) return;
    if (d.showModal) { try { d.showModal(); } catch (e) { d.setAttribute('open', ''); } }
    else d.setAttribute('open', '');
  }
  M.showDebtLeft = showDebtLeft;

  M.openDebtDialog = function () {
    const b = B(); if (!b) return;
    if (b.getTower() && b.getTower().phase === 'left') { showDebtLeft(); return; }
    document.body.dataset.debtShown = '1';
    if (b.openBossRoom) b.openBossRoom();
    else if (M.AppBridge && M.AppBridge.openBossRoom) M.AppBridge.openBossRoom();
  };

  function renderExtra() {
    const b = B(); if (!b) return;
    ensureViews();
    applyBodyFx();
    const page = b.getPage();
    const xg = b.getXg();
    // show/hide views
    Object.keys(VIEW_HTML).forEach(function (id) {
      const el = $('view-' + id);
      if (el) el.hidden = page !== id;
    });
    // interactive buttons visibility
    if (page === 'dragontower' && xg.dragontower) {
      const run = xg.dragontower.phase === 'run';
      if ($('dtClimb')) $('dtClimb').hidden = !run;
      if ($('dtCash')) $('dtCash').hidden = !(run && xg.dragontower.floor >= 1);
      if ($('dtFloor')) $('dtFloor').textContent = String(xg.dragontower.floor || 0);
      if ($('dtMult')) {
        const f = xg.dragontower.floor || 0;
        $('dtMult').textContent = f > 0 ? String(M.Engine.DRAGON[f - 1].mult) : '—';
      }
      if ($('banner-dragontower')) {
        $('banner-dragontower').textContent = xg.dragontower.banner;
        $('banner-dragontower').className = 'banner ' + (xg.dragontower.kind || '');
      }
    }
    if (page === 'mines' && xg.mines) {
      if ($('minesCash')) $('minesCash').hidden = !(xg.mines.phase === 'run' && xg.mines.safe >= 1);
      if ($('minesSafe')) $('minesSafe').textContent = String(xg.mines.safe || 0);
      if ($('minesMult')) {
        const mode = xg.mines.mode || 3;
        const minesN = mode === 8 ? 8 : 3;
        $('minesMult').textContent = xg.mines.safe > 0 ? String(M.Engine.minesMultiplier(minesN, xg.mines.safe)) : '—';
      }
      if ($('banner-mines')) {
        $('banner-mines').textContent = xg.mines.banner;
        $('banner-mines').className = 'banner ' + (xg.mines.kind || '');
      }
    }
    // banners for simple games
    ['luckywheel','duckrace','streetdice','hilo','keno','pachinko','moneywheel'].forEach(function (id) {
      const el = $('banner-' + id);
      if (el && xg[id]) { el.textContent = xg[id].banner; el.className = 'banner ' + (xg[id].kind || ''); }
    });
    if ($('lwResult') && xg.luckywheel) $('lwResult').textContent = xg.luckywheel.result || '—';
    if ($('duckResult') && xg.duckrace) $('duckResult').textContent = xg.duckrace.result || '—';
    if ($('diceResult') && xg.streetdice) $('diceResult').textContent = xg.streetdice.result || '—';
    if ($('hiloResult') && xg.hilo) $('hiloResult').textContent = xg.hilo.result || '—';
    if ($('kenoResult') && xg.keno) $('kenoResult').textContent = xg.keno.result || '—';
    if ($('pachResult') && xg.pachinko) $('pachResult').textContent = xg.pachinko.result || '—';
    if ($('mwResult') && xg.moneywheel) $('mwResult').textContent = xg.moneywheel.result || '—';
    // visual sync
    if (page === 'hilo' && xg.hilo && $('hiloKnob') && xg.hilo.pointer != null) {
      const p = Math.max(0, Math.min(100, Number(xg.hilo.pointer) || 50));
      $('hiloKnob').style.left = p + '%';
    }
    if (page === 'keno' && xg.keno) {
      document.querySelectorAll('.keno-cell').forEach(function (cell) {
        const n = +cell.getAttribute('data-keno');
        cell.classList.toggle('on', (xg.keno.picks || []).indexOf(n) >= 0);
        cell.classList.toggle('hit', (xg.keno.draw || []).indexOf(n) >= 0);
      });
    }
    if (page === 'dragontower' && xg.dragontower) {
      document.querySelectorAll('.dragon-floor').forEach(function (el) {
        const i = +el.getAttribute('data-df');
        const f = xg.dragontower.floor || 0;
        el.classList.toggle('cleared', i < f);
        el.classList.toggle('current', i === f && xg.dragontower.phase === 'run');
      });
    }
    if (page === 'duckrace' && xg.duckrace && xg.duckrace.phase === 'done') {
      document.querySelectorAll('.duck-lane').forEach(function (lane) {
        const id = lane.getAttribute('data-duck-lane');
        lane.classList.toggle('won', id === xg.duckrace.winnerId);
      });
    }
    // debt day: stay in lobby until player starts; left dialog still ok
    const t = b.getTower();
    if (t && t.phase === 'left') {
      const dl = $('dlg-debt-left');
      if (dl && !dl.open) showDebtLeft();
    }
  }

  function patchRender() {
    const b = B(); if (!b || b._extraPatched) return;
    const orig = b.render;
    if (typeof orig !== 'function') return;
    b._extraPatched = true;
    // Can't easily wrap closure render; poll
    setInterval(function () {
      if (!B()) return;
      renderExtra();
    }, 400);
  }

  function bootExtra() {
    if (!B()) { setTimeout(bootExtra, 50); return; }
    bindExtra();
    patchRender();
    renderExtra();
    setTimeout(function () { try { injectPlayfields(); } catch (e) { console.error(e); } }, 0);
    setTimeout(function () { try { injectPlayfields(); } catch (e) { console.error(e); } }, 500);
    // re-bind quick bets on new views
    document.querySelectorAll('[data-bet-q]').forEach(function (btn) {
      if (btn._xgBet) return; btn._xgBet = 1;
      btn.addEventListener('click', function () {
        // app.js already binds applyQuickBet on boot for existing; new nodes need this
        const kind = btn.getAttribute('data-bet-q');
        const ev = new MouseEvent('click', { bubbles: true });
        // fallback: set bet via bridge using M helpers
        const br = B();
        const credits = br.getCredits();
        const floor = br.getTower().floor || 1;
        if (kind === 'quarter') br.setBet(M.betQuarter(credits, floor));
        else if (kind === 'half') br.setBet(M.betHalf(credits, floor));
        else if (kind === 'allin') { br.setBet(M.betAllIn(credits, floor)); br.unlockAch('allin_maiden'); }
        br.save(); br.render();
      });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(bootExtra, 0); });
  else setTimeout(bootExtra, 0);
})();
