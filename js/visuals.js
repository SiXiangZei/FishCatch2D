window.Moyu = window.Moyu || {};
(function (M) {
  M.Visuals = M.Visuals || {};
  const V = M.Visuals;

  function svg(inner) {
    return "<svg class='cab-ico' viewBox='0 0 32 32' aria-hidden='true'>" + inner + "</svg>";
  }

  V.CAB = {
    poker: svg("<rect x='4' y='6' width='11' height='15' rx='1.5' fill='#f7f3ea' stroke='#222' stroke-width='1'/><text x='9.5' y='16' text-anchor='middle' font-size='8' fill='#111'>A</text><text x='9.5' y='22' text-anchor='middle' font-size='7' fill='#111'>♠</text><rect x='17' y='8' width='11' height='15' rx='1.5' fill='#f7f3ea' stroke='#222' stroke-width='1'/><text x='22.5' y='18' text-anchor='middle' font-size='8' fill='#c0392b'>K</text><text x='22.5' y='24' text-anchor='middle' font-size='7' fill='#c0392b'>♥</text>"),
    bj: svg("<rect x='3' y='7' width='12' height='16' rx='1.5' fill='#f7f3ea' stroke='#222' stroke-width='1'/><text x='9' y='17' text-anchor='middle' font-size='8' fill='#111'>A</text><text x='9' y='23' text-anchor='middle' font-size='7' fill='#111'>♠</text><rect x='16' y='7' width='12' height='16' rx='1.5' fill='#f7f3ea' stroke='#222' stroke-width='1'/><text x='22' y='18' text-anchor='middle' font-size='7' fill='#c0392b'>10</text><text x='22' y='24' text-anchor='middle' font-size='7' fill='#c0392b'>♥</text>"),
    bac: svg("<rect x='2' y='8' width='12' height='15' rx='1.5' fill='#f7f3ea' stroke='#222' stroke-width='1'/><text x='8' y='17' text-anchor='middle' font-size='7' fill='#c0392b'>8</text><text x='8' y='23' text-anchor='middle' font-size='6' fill='#c0392b'>♦</text><rect x='17' y='8' width='12' height='15' rx='1.5' fill='#f7f3ea' stroke='#222' stroke-width='1'/><text x='23' y='17' text-anchor='middle' font-size='7' fill='#111'>7</text><text x='23' y='23' text-anchor='middle' font-size='6' fill='#111'>♣</text><text x='8' y='6' text-anchor='middle' font-size='5' fill='#e8c86a'>庄</text><text x='23' y='6' text-anchor='middle' font-size='5' fill='#7ec8ff'>闲</text>"),
    roulette: svg("<circle cx='16' cy='16' r='13' fill='#1a3d2a' stroke='#c9a227' stroke-width='2'/><circle cx='16' cy='16' r='10' fill='none' stroke='#c0392b' stroke-width='3' stroke-dasharray='4 3'/><circle cx='16' cy='16' r='10' fill='none' stroke='#111' stroke-width='3' stroke-dasharray='4 3' stroke-dashoffset='3.5'/><circle cx='16' cy='16' r='3.5' fill='#e8c86a' stroke='#8a6b1a' stroke-width='1'/>"),
    crash: svg("<path d='M4 26 L14 18 L22 10' fill='none' stroke='#e23b3b' stroke-width='2.2' stroke-linecap='round'/><path d='M20 6 L26 4 L24 10 L28 12 L22 14 L20 10 Z' fill='#f4f6fa' stroke='#9aa6b8' stroke-width='0.8'/><circle cx='22' cy='10' r='1.6' fill='#3aa0e8'/>"),
    penguin: svg("<ellipse cx='11' cy='28' rx='3' ry='1.4' fill='#7ec8ff'/><ellipse cx='21' cy='28' rx='3' ry='1.4' fill='#7ec8ff'/><ellipse cx='16' cy='18' rx='7' ry='9' fill='#1b1f2a'/><ellipse cx='16' cy='20' rx='4.5' ry='6' fill='#f7f9fc'/><circle cx='13.5' cy='14' r='1.1' fill='#111'/><circle cx='18.5' cy='14' r='1.1' fill='#111'/><path d='M14 16.5 L18 16.5 L16 18.5 Z' fill='#f5a623'/>"),
    slots: svg("<rect x='3' y='5' width='26' height='22' rx='3' fill='#1a2230' stroke='#7ef0ff' stroke-width='1.5'/><text x='9' y='14' text-anchor='middle' font-size='7'>🍉</text><text x='16' y='20' text-anchor='middle' font-size='7'>🍒</text><text x='23' y='14' text-anchor='middle' font-size='7'>🍋</text><text x='9' y='24' text-anchor='middle' font-size='7'>🍇</text><text x='23' y='24' text-anchor='middle' font-size='7'>🍉</text>"),
    luckywheel: svg("<circle cx='16' cy='16' r='13' fill='#222' stroke='#e8c86a' stroke-width='1.5'/><path d='M16 16 L16 3 A13 13 0 0 1 27.2 10 Z' fill='#9b59b6'/><path d='M16 16 L27.2 10 A13 13 0 0 1 27.2 22 Z' fill='#3498db'/><path d='M16 16 L27.2 22 A13 13 0 0 1 16 29 Z' fill='#2ecc71'/><path d='M16 16 L16 29 A13 13 0 0 1 4.8 22 Z' fill='#f1c40f'/><path d='M16 16 L4.8 22 A13 13 0 0 1 4.8 10 Z' fill='#e67e22'/><path d='M16 16 L4.8 10 A13 13 0 0 1 16 3 Z' fill='#e74c3c'/><circle cx='16' cy='16' r='3' fill='#e8c86a'/>"),
    duckrace: svg("<rect x='2' y='6' width='28' height='5' rx='1' fill='#f5a5c8'/><rect x='2' y='12' width='28' height='5' rx='1' fill='#f1c40f'/><rect x='2' y='18' width='28' height='5' rx='1' fill='#5dade2'/><rect x='2' y='24' width='28' height='5' rx='1' fill='#58d68d'/><circle cx='10' cy='8.5' r='1.6' fill='#fff'/><circle cx='18' cy='14.5' r='1.6' fill='#fff'/><circle cx='8' cy='20.5' r='1.6' fill='#fff'/><circle cx='22' cy='26.5' r='1.6' fill='#fff'/>"),
    streetdice: svg("<rect x='4' y='10' width='11' height='11' rx='2' fill='#f7f3ea' stroke='#333' stroke-width='1'/><circle cx='7' cy='13' r='1' fill='#222'/><circle cx='12' cy='18' r='1' fill='#222'/><rect x='17' y='12' width='11' height='11' rx='2' fill='#f7f3ea' stroke='#333' stroke-width='1'/><circle cx='20' cy='15' r='1' fill='#222'/><circle cx='22.5' cy='17.5' r='1' fill='#222'/><circle cx='25' cy='20' r='1' fill='#222'/>"),
    hilo: svg("<rect x='3' y='14' width='26' height='6' rx='3' fill='#1a3d2a' stroke='#2ecc71' stroke-width='1'/><rect x='3' y='14' width='13' height='6' rx='3' fill='#2ecc71'/><rect x='16' y='14' width='13' height='6' rx='3' fill='#e74c3c'/><circle cx='16' cy='17' r='3.2' fill='#e67e22' stroke='#fff' stroke-width='1'/><text x='6' y='12' font-size='5' fill='#8f8'>低</text><text x='24' y='12' font-size='5' fill='#e88' text-anchor='middle'>高</text>"),
    keno: svg("<rect x='4' y='4' width='24' height='24' rx='2' fill='#3e2723' stroke='#8d6e63' stroke-width='1'/><rect x='6' y='6' width='4.5' height='4.5' fill='#e67e22'/><rect x='11.5' y='6' width='4.5' height='4.5' fill='#5d4037'/><rect x='17' y='6' width='4.5' height='4.5' fill='#e67e22'/><rect x='22.5' y='6' width='4.5' height='4.5' fill='#5d4037'/><rect x='6' y='11.5' width='4.5' height='4.5' fill='#5d4037'/><rect x='11.5' y='11.5' width='4.5' height='4.5' fill='#e67e22'/><rect x='17' y='11.5' width='4.5' height='4.5' fill='#5d4037'/><rect x='22.5' y='11.5' width='4.5' height='4.5' fill='#5d4037'/><rect x='6' y='17' width='4.5' height='4.5' fill='#e67e22'/><rect x='11.5' y='17' width='4.5' height='4.5' fill='#5d4037'/><rect x='17' y='17' width='4.5' height='4.5' fill='#5d4037'/><rect x='22.5' y='17' width='4.5' height='4.5' fill='#e67e22'/><rect x='6' y='22.5' width='4.5' height='4.5' fill='#5d4037'/><rect x='11.5' y='22.5' width='4.5' height='4.5' fill='#e67e22'/><rect x='17' y='22.5' width='4.5' height='4.5' fill='#5d4037'/><rect x='22.5' y='22.5' width='4.5' height='4.5' fill='#5d4037'/>"),
    pachinko: svg("<path d='M16 3 L28 26 L4 26 Z' fill='#1a2230' stroke='#7ef0ff' stroke-width='1'/><circle cx='16' cy='8' r='1' fill='#ddd'/><circle cx='12' cy='12' r='1' fill='#ddd'/><circle cx='20' cy='12' r='1' fill='#ddd'/><circle cx='10' cy='16' r='1' fill='#ddd'/><circle cx='16' cy='16' r='1' fill='#ddd'/><circle cx='22' cy='16' r='1' fill='#ddd'/><circle cx='8' cy='20' r='1' fill='#ddd'/><circle cx='14' cy='20' r='1' fill='#ddd'/><circle cx='18' cy='20' r='1' fill='#ddd'/><circle cx='24' cy='20' r='1' fill='#ddd'/><rect x='4' y='26' width='3' height='4' fill='#f1c40f'/><rect x='7.5' y='26' width='3' height='4' fill='#1abc9c'/><rect x='11' y='26' width='3' height='4' fill='#e91e63'/><rect x='14.5' y='26' width='3' height='4' fill='#2ecc71'/><rect x='18' y='26' width='3' height='4' fill='#e91e63'/><rect x='21.5' y='26' width='3' height='4' fill='#1abc9c'/><rect x='25' y='26' width='3' height='4' fill='#f1c40f'/>"),
    moneywheel: svg("<circle cx='16' cy='16' r='13' fill='#111' stroke='#e8c86a' stroke-width='1.5'/><path d='M16 16 L16 3 A13 13 0 0 1 25 7 Z' fill='#2ecc71'/><path d='M16 16 L25 7 A13 13 0 0 1 29 16 Z' fill='#3498db'/><path d='M16 16 L29 16 A13 13 0 0 1 25 25 Z' fill='#e74c3c'/><path d='M16 16 L25 25 A13 13 0 0 1 16 29 Z' fill='#e67e22'/><path d='M16 16 L16 29 A13 13 0 0 1 7 25 Z' fill='#2ecc71'/><path d='M16 16 L7 25 A13 13 0 0 1 3 16 Z' fill='#3498db'/><path d='M16 16 L3 16 A13 13 0 0 1 7 7 Z' fill='#e74c3c'/><path d='M16 16 L7 7 A13 13 0 0 1 16 3 Z' fill='#e67e22'/><circle cx='16' cy='16' r='3.2' fill='#222' stroke='#e8c86a' stroke-width='1'/>"),
    dragontower: svg("<ellipse cx='16' cy='8' rx='7' ry='5' fill='#27ae60' stroke='#1e8449' stroke-width='1'/><circle cx='13' cy='7' r='1.3' fill='#fff'/><circle cx='19' cy='7' r='1.3' fill='#fff'/><circle cx='13.2' cy='7' r='0.6' fill='#111'/><circle cx='19.2' cy='7' r='0.6' fill='#111'/><path d='M14 10 L16 13 L18 10' fill='#e91e63'/><rect x='8' y='14' width='16' height='3.5' rx='1.5' fill='#8e44ad'/><rect x='9' y='18.5' width='14' height='3.5' rx='1.5' fill='#9b59b6'/><rect x='10' y='23' width='12' height='3.5' rx='1.5' fill='#8e44ad'/><rect x='11' y='27.5' width='10' height='3' rx='1.5' fill='#9b59b6'/>"),
    mines: svg("<rect x='3' y='3' width='26' height='26' rx='2' fill='#1a2230' stroke='#555' stroke-width='1'/><rect x='5' y='5' width='6' height='6' fill='#c0392b'/><rect x='13' y='5' width='6' height='6' fill='#27ae60'/><rect x='21' y='5' width='6' height='6' fill='#c0392b'/><rect x='5' y='13' width='6' height='6' fill='#c0392b'/><rect x='13' y='13' width='6' height='6' fill='#222'/><circle cx='16' cy='16' r='1.5' fill='#eee'/><rect x='21' y='13' width='6' height='6' fill='#27ae60'/><rect x='5' y='21' width='6' height='6' fill='#27ae60'/><rect x='13' y='21' width='6' height='6' fill='#c0392b'/><rect x='21' y='21' width='6' height='6' fill='#c0392b'/>")
  };

  V.cabIcon = function (id) {
    return V.CAB[id] || "";
  };

  V.MULTS = [24, 6, 2.8, 1.2, 0.5, 0.2, 0.2, 0.5, 1.2, 2.8, 6, 24];
  V.BIN_COLORS = ["#f1c40f", "#1abc9c", "#e91e63", "#3498db", "#2ecc71", "#9b59b6", "#9b59b6", "#2ecc71", "#3498db", "#e91e63", "#1abc9c", "#f1c40f"];

  V.buildPlinkoBoard = function () {
    const mults = V.MULTS;
    const colors = V.BIN_COLORS;
    let pegs = "";
    const rows = 8;
    for (let r = 0; r < rows; r++) {
      const n = r + 3;
      for (let c = 0; c < n; c++) {
        const x = 50 + (c - (n - 1) / 2) * 9;
        const y = 8 + r * 8.5;
        pegs += "<span class='plinko-peg' style='left:" + x + "%;top:" + y + "%'></span>";
      }
    }
    let bins = "";
    for (let i = 0; i < 12; i++) {
      bins += "<div class='plinko-bin' data-bin='" + i + "' style='background:" + colors[i] + "'><span>" + mults[i] + "</span></div>";
    }
    return "<div class='pf plinko-pf' id='plinkoBoard'>" +
      "<div class='plinko-frame'>" +
      "<div class='plinko-pegs' id='plinkoPegs'>" + pegs + "</div>" +
      "<div class='plinko-ball' id='plinkoBall' hidden></div>" +
      "<div class='plinko-bins' id='plinkoBins'>" + bins + "</div>" +
      "</div></div>";
  };

  V.buildLuckyWheel = function () {
    return "<div class='pf wheel-pf' id='lwBoard'><div class='wheel-disk' id='lwDisk'></div><div class='wheel-pointer'></div><div class='wheel-hub'>转</div></div>";
  };
  V.buildDuckTrack = function () {
    const ducks = (M.Engine && M.Engine.DUCKS) ? M.Engine.DUCKS : [
      { id: "faruk", name: "法鲁克" }, { id: "olaf", name: "厄拉夫" },
      { id: "yar", name: "亚尔" }, { id: "jabin", name: "贾宾" }
    ];
    const colors = ["#f5a5c8", "#f1c40f", "#5dade2", "#58d68d"];
    let lanes = "";
    for (let i = 0; i < 4; i++) {
      const d = ducks[i] || { id: "d" + i, name: "鸭" + (i + 1) };
      lanes += "<div class='duck-lane' data-duck-lane='" + d.id + "' style='background:" + colors[i] + "'>" +
        "<span class='duck-runner' id='duckRun-" + d.id + "'>🦆</span>" +
        "<span class='duck-name'>" + d.name + "</span></div>";
    }
    return "<div class='pf duck-pf' id='duckBoard'>" + lanes + "</div>";
  };
  function dieFace(n) {
    const spots = {
      1: [[50,50]],
      2: [[28,28],[72,72]],
      3: [[28,28],[50,50],[72,72]],
      4: [[28,28],[72,28],[28,72],[72,72]],
      5: [[28,28],[72,28],[50,50],[28,72],[72,72]],
      6: [[28,28],[72,28],[28,50],[72,50],[28,72],[72,72]]
    };
    const dots = (spots[n] || spots[1]).map(function (p) {
      return "<circle cx='" + p[0] + "' cy='" + p[1] + "' r='8' fill='#222'/>";
    }).join("");
    return "<svg viewBox='0 0 100 100' class='die-svg' aria-hidden='true'><rect x='4' y='4' width='92' height='92' rx='16' fill='#f7f3ea' stroke='#333' stroke-width='6'/>" + dots + "</svg>";
  }
  V.dieFace = dieFace;
  V.buildDiceTable = function () {
    return "<div class='pf dice-pf' id='diceBoard'><div class='dice-felt'><div class='die' id='dieA'>" + dieFace(1) + "</div><div class='die' id='dieB'>" + dieFace(2) + "</div></div></div>";
  };
  V.buildHiloBar = function () {
    return "<div class='pf hilo-pf' id='hiloBoard'><div class='hilo-bar'><span class='hilo-low'>低</span><div class='hilo-track'><div class='hilo-knob' id='hiloKnob'></div></div><span class='hilo-high'>高</span></div></div>";
  };
  V.buildMoneyWheel = function () {
    return "<div class='pf wheel-pf mw-pf' id='mwBoard'><div class='wheel-disk mw-disk' id='mwDisk'></div><div class='wheel-pointer'></div><div class='wheel-hub'>转</div></div>";
  };
  V.buildDragonTower = function () {
    return "<div class='pf dragon-pf' id='dtBoard'><div class='dragon-head'>🐉</div><div class='dragon-floors' id='dtFloors'></div></div>";
  };

  // Animate plinko ball to a predetermined bin (or stuck). Does NOT re-roll.
  V.animatePlinko = function (bin, stuck, done) {
    const ball = document.getElementById("plinkoBall");
    const board = document.getElementById("plinkoBoard");
    if (!ball || !board) { if (done) done(); return; }
    document.querySelectorAll(".plinko-bin.hit").forEach(function (el) { el.classList.remove("hit"); });
    ball.hidden = false;
    ball.classList.remove("falling", "stuck");
    ball.style.left = "50%";
    ball.style.top = "2%";
    const colors = ["#ff6b9d", "#7bed9f", "#70a1ff", "#eccc68", "#ff7f50", "#a29bfe"];
    ball.style.background = colors[Math.floor(Math.random() * colors.length)];

    const steps = stuck ? 10 : 16;
    const targetX = stuck ? 50 + (Math.random() * 20 - 10) : (8.3 + bin * (83.4 / 11));
    let i = 0;
    const path = [];
    let x = 50;
    for (let s = 0; s < steps; s++) {
      const t = (s + 1) / steps;
      const y = 2 + t * (stuck ? 55 : 78);
      if (stuck && s > 6) {
        path.push({ x: x, y: Math.min(y, 48) });
      } else {
        const wobble = Math.sin(s * 1.7 + bin * 0.4) * (10 * (1 - t));
        x = 50 + (targetX - 50) * t + wobble;
        path.push({ x: x, y: y });
      }
    }

    function tick() {
      if (i >= path.length) {
        if (stuck) {
          ball.classList.add("stuck");
        } else {
          const binEl = document.querySelector(".plinko-bin[data-bin='" + bin + "']");
          if (binEl) binEl.classList.add("hit");
          ball.style.left = targetX + "%";
          ball.style.top = "82%";
        }
        setTimeout(function () { if (done) done(); }, 280);
        return;
      }
      const p = path[i++];
      ball.style.left = p.x + "%";
      ball.style.top = p.y + "%";
      ball.classList.add("falling");
      setTimeout(tick, 70);
    }
    tick();
  };
})(window.Moyu);
