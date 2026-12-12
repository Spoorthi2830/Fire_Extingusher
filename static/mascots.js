/* Fire Extinguisher mascots: "Hydro" (walking extinguisher) and "Ember"/"Blaze" (flame).
   Hand-drawn inline SVG, no dependencies. Exposes only window.FE. */
(function (root) {
  'use strict';
  var INK = '#14121a';
  var uid = 0;

  function num(v, d) { v = Number(v); return isFinite(v) && v > 0 ? v : d; }
  function r1(v) { return Math.round(v * 10) / 10; }

  /* ---------------- Hydro ---------------- */
  // la / ra = left / right arm rotation (0 = hanging down; positive swings left arm out)
  var HP = {
    idle:  { la: 30,  ra: -30,  brow: 'M37 51Q42 48 47 51M53 51Q58 48 63 51', mouth: 'M45 72Q50 76 55 72', needle: -80 },
    wave:  { la: 155, ra: -28, brow: 'M37 50Q42 46 47 50M53 50Q58 46 63 50', mouth: 'M44 71Q50 78 56 71', needle: -70 },
    prep:  { la: 30,  ra: -55,  brow: 'M37 51L47 50M53 50L63 51', mouth: 'M46 73L54 73', needle: -20, clip: 1 },
    alarm: { la: 140, ra: -140, brow: 'M36 53L47 47M53 47L64 53', mouth: 'O', needle: 100, bang: 1 },
    spray: { la: 30,  ra: -100, brow: 'M37 48L47 52M53 52L63 48', mouth: 'M45 73L55 72', needle: 115, spray: 1 },
    cheer: { la: 150, ra: -150, brow: 'M37 49Q42 45 47 49M53 49Q58 45 63 49', mouth: 'open', needle: -90 },
    sorry: { la: 10,  ra: -10,   brow: 'M37 53L47 50M53 50L63 53', mouth: 'M45 75Q50 71 55 75', needle: 60 }
  };

  function arm(x, a, color) {
    return '<rect x="-4.5" y="-2" width="9" height="26" rx="4.5" fill="' + color + '" stroke="' + INK +
      '" stroke-width="2.5" transform="translate(' + x + ' 80) rotate(' + a + ')"/>';
  }

  function hydro(pose, size, color) {
    if (pose === undefined) pose = 'idle';
    var p = HP[pose] || HP.idle;
    size = num(size, 110);
    color = color || '#2F6BFF';
    var h = r1(size * 140 / 112);
    var s = '<svg class="fe-svg fe-hydro-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 6 112 140" width="' + size +
      '" height="' + h + '" overflow="visible" style="overflow:visible" role="img" aria-label="Hydro the fire extinguisher, ' + pose + '">';
    // feet
    s += '<ellipse cx="39" cy="137" rx="9" ry="5" fill="' + INK + '"/><ellipse cx="61" cy="137" rx="9" ry="5" fill="' + INK + '"/>';
    // clipboard sits behind the hand
    if (p.clip) {
      s += '<g transform="rotate(8 93 96)"><rect x="84" y="84" width="19" height="25" rx="2.5" fill="#F4E3C3" stroke="' + INK +
        '" stroke-width="2.2"/><rect x="89" y="81" width="9" height="5" rx="1.5" fill="#9AA3B5" stroke="' + INK +
        '" stroke-width="1.5"/><path d="M88 92h11M88 97h11M88 102h7" stroke="' + INK + '" stroke-width="1.6" stroke-linecap="round"/></g>';
    }
    // arms behind body
    s += arm(29, p.la, color) + arm(71, p.ra, color);
    // body capsule + highlight + band
    s += '<rect x="26" y="40" width="48" height="96" rx="24" fill="' + color + '" stroke="' + INK + '" stroke-width="2.5"/>';
    s += '<rect x="32" y="52" width="5" height="38" rx="2.5" fill="#fff" opacity=".35"/>';
    s += '<path d="M27.5 114h45" stroke="#fff" stroke-width="5" opacity=".45"/>';
    // valve, cap, lever, carry handle
    s += '<rect x="41" y="30" width="18" height="12" rx="3" fill="#9AA3B5" stroke="' + INK + '" stroke-width="2"/>';
    s += '<path d="M48 25L31 19M46 24V17L69 11" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
    s += '<rect x="37" y="23" width="26" height="8" rx="4" fill="#C9CFDB" stroke="' + INK + '" stroke-width="2"/>';
    // hose + nozzle
    if (p.spray) {
      s += '<path d="M59 35C86 30 93 58 94 73" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>';
      s += '<path d="M93 73L106 71" stroke="' + INK + '" stroke-width="7"/><path d="M105 71.2L110 70.5" stroke="#9AA3B5" stroke-width="9"/>';
      s += '<g fill="#7CC4FF"><circle cx="117" cy="69" r="2.4"/><circle cx="124" cy="73" r="1.8"/><circle cx="122" cy="64" r="1.6"/><circle cx="130" cy="68" r="1.4"/></g>';
    } else {
      s += '<path d="M59 35C80 31 88 48 82 64C79 72 85 80 91 77" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>';
      s += '<path d="M90 77.5L97 73.5" stroke="' + INK + '" stroke-width="7"/><path d="M96.5 73.8L99.5 72" stroke="#9AA3B5" stroke-width="8"/>';
    }
    // face
    s += '<g fill="' + INK + '"><ellipse cx="42" cy="62" rx="4" ry="6"/><ellipse cx="58" cy="62" rx="4" ry="6"/></g>';
    s += '<g fill="#fff"><circle cx="43.4" cy="59.6" r="1.5"/><circle cx="59.4" cy="59.6" r="1.5"/></g>';
    s += '<path d="' + p.brow + '" fill="none" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/>';
    if (p.mouth === 'O') s += '<ellipse cx="50" cy="74" rx="3" ry="3.8" fill="' + INK + '"/>';
    else if (p.mouth === 'open') s += '<path d="M43 71Q50 82 57 71Z" fill="' + INK + '"/><path d="M46.5 76.5Q50 74.5 53.5 76.5Q50 79 46.5 76.5Z" fill="#FF7A8A"/>';
    else s += '<path d="' + p.mouth + '" fill="none" stroke="' + INK + '" stroke-width="2.2" stroke-linecap="round"/>';
    // pressure gauge: green zone left, red zone right, needle by urgency
    s += '<circle cx="50" cy="96" r="9.5" fill="#fff" stroke="' + INK + '" stroke-width="2.5"/>';
    s += '<path d="M44.8 99A6 6 0 0 1 47 90.8" fill="none" stroke="#2BB673" stroke-width="2.6"/>';
    s += '<path d="M53 90.8A6 6 0 0 1 55.2 99" fill="none" stroke="#FF4D3D" stroke-width="2.6"/>';
    s += '<path d="M50 96V89.5" stroke="' + INK + '" stroke-width="1.8" stroke-linecap="round" transform="rotate(' + p.needle + ' 50 96)"/>';
    s += '<circle cx="50" cy="96" r="1.6" fill="' + INK + '"/>';
    // alarm burst
    if (p.bang) {
      s += '<path d="M14 12L18 18L25 16L23 23L29 27L22 30L23 37L17 34L12 39L10 32L3 31L7 25L3 19L10 18Z" fill="#FFD15C" stroke="' + INK +
        '" stroke-width="2" stroke-linejoin="round"/><path d="M15.5 20.5V28" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/><circle cx="15.5" cy="32" r="1.6" fill="' + INK + '"/>';
    }
    return s + '</svg>';
  }

  /* ---------------- Ember / Blaze ---------------- */
  var SHAPE = {
    flame: { o: 'M50 6C60 30 84 44 84 76C84 98 68 112 50 112C32 112 16 98 16 76C16 44 40 30 50 6Z',
             c: 'M50 44C58 60 70 70 70 88C70 102 61 110 50 110C39 110 30 102 30 88C30 70 42 60 50 44Z',
             g: ['#FF5A36', '#FF8A3D'], core: '#FFD15C' },
    blaze: { o: 'M50-8C56 10 62 20 66 28C70 22 74 16 76 6C88 28 90 50 88 76C87 100 70 114 50 114C30 114 13 100 12 76C10 52 16 34 25 12C28 22 30 26 34 30C40 18 46 8 50-8Z',
             c: 'M50 30C56 46 70 60 72 84C72 102 62 111 50 111C38 111 28 102 28 84C30 62 44 48 50 30Z',
             g: ['#E8341C', '#FF6A2D'], core: '#FFC94A' }
  };
  var MOODS = ['sleepy', 'calm', 'watching', 'sly', 'gusto', 'angry', 'upset', 'joy'];

  function eyes(ry) {
    return '<g fill="' + INK + '"><ellipse cx="41" cy="80" rx="3.6" ry="' + ry + '"/><ellipse cx="59" cy="80" rx="3.6" ry="' + ry + '"/></g>' +
      '<g fill="#fff"><circle cx="42.2" cy="78" r="1.3"/><circle cx="60.2" cy="78" r="1.3"/></g>';
  }
  function lids(core, cut) { // covers the top of each eye down to y=cut, with a lid line
    var t = 72;
    return '<g fill="' + core + '"><rect x="36.5" y="' + t + '" width="9" height="' + (cut - t) + '"/><rect x="54.5" y="' + t + '" width="9" height="' + (cut - t) + '"/></g>' +
      '<path d="M36.5 ' + cut + 'h9M54.5 ' + cut + 'h9" stroke="' + INK + '" stroke-width="2" stroke-linecap="round"/>';
  }
  function line(d, w) {
    return '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="' + (w || 2.2) + '" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  var GRIN = '<path d="M43 90Q50 101 57 90Z" fill="' + INK + '"/><path d="M46.5 95Q50 93 53.5 95Q50 97.5 46.5 95Z" fill="#FF7A8A"/>';

  function face(mood, core) {
    var cheeks = '<g fill="#FF6F8E" opacity=".55"><ellipse cx="33" cy="90" rx="4.6" ry="2.8"/><ellipse cx="67" cy="90" rx="4.6" ry="2.8"/></g>';
    var f = cheeks;
    switch (mood) {
      case 'sleepy': f += line('M37 80Q41 84 45 80M55 80Q59 84 63 80') + line('M48 93Q50 95 52 93', 2); break;
      case 'watching': f += '<g transform="translate(-1.6 0)">' + eyes(5) + '</g>' + lids(core, 77) + line('M46 93L54 93'); break;
      case 'sly': f += eyes(5) + lids(core, 79.5) + line('M55 70Q60 66.5 64 70') + line('M44 92Q52 95 57 89'); break;
      case 'gusto': f += eyes(5.8) + line('M36 71Q41 67 46 71M54 71Q59 67 64 71') + GRIN; break;
      case 'angry': f += eyes(4.6) + line('M35.5 71L46 75M54 75L64.5 71', 2.8) + line('M44 95Q50 89 56 95'); break;
      case 'upset': f += eyes(5) + line('M36 73.5L46 70M54 70L64 73.5') + line('M44 95Q47 92 50 95Q53 92 56 95') +
        '<path d="M64.5 84Q66.5 88 64.5 90Q62.5 88 64.5 84Z" fill="#7CC4FF"/>'; break;
      case 'joy': f += line('M37 82Q41 76 45 82M55 82Q59 76 63 82', 2.6) + GRIN; break;
      default: f += eyes(5) + line('M45 91Q50 95 55 91'); // calm
    }
    return f;
  }

  function ember(stage, mood, size) {
    if (stage === undefined) stage = 'flame';
    if (mood === undefined) mood = 'calm';
    if (['ember', 'flame', 'blaze', 'out'].indexOf(stage) < 0) stage = 'flame';
    if (MOODS.indexOf(mood) < 0) mood = 'calm';
    size = num(size, 80);
    var h = r1(size * 1.2);
    var name = stage === 'blaze' ? 'Blaze' : 'Ember';
    var s = '<svg class="fe-svg fe-ember-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 120" width="' + size + '" height="' + h +
      '" overflow="visible" style="overflow:visible" role="img" aria-label="' + name + ' the flame, ' + stage + ', ' + mood + '">';
    if (stage === 'out') {
      s += '<ellipse cx="50" cy="113" rx="15" ry="4" fill="#8B8FA0"/>';
      s += '<path d="M51 70C38 58 62 50 50 36C42 26 55 18 50 8" fill="none" stroke="#BFC6D3" stroke-width="8" stroke-linecap="round"/>';
      s += '<g fill="#BFC6D3"><circle cx="50" cy="88" r="20"/><circle cx="35" cy="98" r="13"/><circle cx="65" cy="98" r="13"/><rect x="30" y="98" width="40" height="13" rx="6"/></g>';
      s += '<g transform="translate(0 10)">' + face('sleepy', '#BFC6D3') + '</g>';
      return s + '</svg>';
    }
    var sh = SHAPE[stage === 'blaze' ? 'blaze' : 'flame'];
    var id = 'feg' + (++uid);
    s += '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + sh.g[0] +
      '"/><stop offset="1" stop-color="' + sh.g[1] + '"/></linearGradient></defs>';
    s += '<ellipse cx="50" cy="113" rx="' + (stage === 'ember' ? 11 : 16) + '" ry="4.5" fill="#5A3B3F"/><ellipse cx="50" cy="111.6" rx="7" ry="1.6" fill="#FF8A3D"/>';
    s += '<g class="fe-flame-body"' + (stage === 'ember' ? ' transform="translate(50 112) scale(.62) translate(-50 -112)"' : '') + '>';
    s += '<path d="' + sh.o + '" fill="url(#' + id + ')" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>';
    s += '<path d="' + sh.c + '" fill="' + sh.core + '"/>';
    s += face(mood, sh.core) + '</g>';
    return s + '</svg>';
  }

  /* ---------------- Scenes ---------------- */
  var SCENES = {
    snooze:  { h: 'idle',  hc: 'fe-bob',   e: ['ember', 'sleepy'],  ec: 'fe-breathe', fx: 'z' },
    prep:    { h: 'prep',  hc: 'fe-bob',   e: ['flame', 'watching'], ec: 'fe-bob fe-slow' },
    wake:    { h: 'alarm', hc: 'fe-shake', e: ['flame', 'gusto'],   ec: 'fe-flicker', fx: 'spark' },
    'catch': { h: 'spray', hc: 'fe-chase', e: ['blaze', 'angry'],   ec: 'fe-dodge', fx: 'spark' },
    douse:   { h: 'spray', hc: 'fe-bob',   e: ['blaze', 'upset'],   ec: 'fe-douse', fx: 'drop' },
    burnt:   { h: 'sorry', hc: 'fe-bob fe-slow', e: ['ember', 'upset'], ec: 'fe-breathe' },
    snuffed: { h: 'cheer', hc: 'fe-cheer', e: ['out', 'sleepy'],    ec: 'fe-breathe fe-slow', fx: 'puff' }
  };

  function spans(cls, n, extra) {
    var out = '';
    for (var i = 0; i < n; i++) out += '<span class="' + cls + '" style="--i:' + i + ';animation-delay:' + (i * (extra || 0.6)).toFixed(2) + 's"' +
      (cls.indexOf('fe-z') === 0 ? '>z</span>' : '></span>');
    return out;
  }

  function scene(name, opts) {
    opts = opts || {};
    if (!SCENES.hasOwnProperty(name)) name = 'snooze';
    var c = SCENES[name];
    var k = num(opts.size, 0) ? num(opts.size, 96) / 96 : 1;
    var H = Math.round(96 * k), E = Math.round(72 * k);
    var height = num(opts.height, 220);
    var html = '<div class="fe-scene fe-scene--' + name + '" style="height:' + height + 'px">';
    html += '<div class="fe-ground"></div>';
    if (c.fx === 'drop') {
      // stream from Hydro's nozzle (~95% across, ~53% up its svg) toward the flame
      var nozY = Math.round(14 + H * 1.25 * 0.53);
      html += '<div class="fe-stream" style="left:calc(5% + ' + Math.round(H * 1.02) + 'px);right:calc(8% + ' + Math.round(E * 0.45) +
        'px);bottom:' + (nozY - 44) + 'px;height:60px">' + spans('fe-drop', 6, 0.18) + '</div>';
    }
    html += '<div class="fe-actor fe-actor--hydro ' + c.hc + '" style="left:5%;bottom:14px">' + hydro(c.h, H, opts.color) + '</div>';
    html += '<div class="fe-actor fe-actor--ember" style="right:8%;bottom:14px;width:' + E + 'px">';
    html += '<div class="fe-ember-wrap ' + c.ec + '">' + ember(c.e[0], c.e[1], E) + '</div>';
    if (c.fx === 'z') html += spans('fe-z', 3, 1);
    if (c.fx === 'spark') html += spans('fe-spark fe-spark--l', 3, 0.45) + spans('fe-spark fe-spark--r', 3, 0.45);
    if (c.fx === 'puff') html += spans('fe-puff', 4, 0.7);
    html += '</div></div>';
    return html;
  }

  function levelScene(level) {
    if (level === 'done') return 'snuffed';
    if (level === 'catch') return 'catch';
    var map = { 0: 'snooze', 1: 'snooze', 2: 'prep', 3: 'wake', 4: 'douse', 5: 'burnt' };
    return map[Number(level)] || 'snooze';
  }

  function mount(el, name, opts) {
    if (!el) return;
    if (!SCENES.hasOwnProperty(name)) name = 'snooze';
    el.innerHTML = scene(name, opts);
    if (el.dataset) el.dataset.scene = name;
  }

  root.FE = {
    hydro: hydro, ember: ember, scene: scene, levelScene: levelScene, mount: mount,
    poses: Object.keys(HP), stages: ['ember', 'flame', 'blaze', 'out'], moods: MOODS.slice(), scenes: Object.keys(SCENES)
  };
})(typeof window !== 'undefined' ? window : this);
