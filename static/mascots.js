/* Fire Extinguisher mascots: original flat-vector characters, inline SVG, no image assets.
   Hydro: a small blue extinguisher robot (dark visor face, hose nozzle on top, canister body).
   Blaze: a two-tone flame that grows with the escalation level.
   API: Mascot.hydro(mood) -> svg string; Mascot.blaze(level, mood) -> svg string;
        Mascot.scene(state) -> {robot, flame, say, heat}  */
(function () {
  var BLUE = "#4F7CF7", BLUE_D = "#3A63DA", NAVY = "#1A1F3D", RED = "#F0533F";

  function eyes(mood) {
    var L = 80, R = 120, Y = 98;
    switch (mood) {
      case "happy":
      case "celebrate":
        return '<path d="M' + (L - 10) + ' ' + (Y + 4) + ' q10 -14 20 0 M' + (R - 10) + ' ' + (Y + 4) + ' q10 -14 20 0" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>' +
          (mood === "celebrate"
            ? '<path d="M90 112 q10 12 20 0 z" fill="#fff"/>'
            : '<path d="M93 113 q7 6 14 0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>');
      case "alert":
        return '<circle cx="' + L + '" cy="' + Y + '" r="13" fill="#fff"/><circle cx="' + R + '" cy="' + Y + '" r="13" fill="#fff"/>' +
          '<circle cx="' + (L + 3) + '" cy="' + (Y + 2) + '" r="5" fill="' + NAVY + '"/><circle cx="' + (R + 3) + '" cy="' + (Y + 2) + '" r="5" fill="' + NAVY + '"/>' +
          '<ellipse cx="100" cy="118" rx="5" ry="6" fill="#fff"/>';
      case "worried":
        return '<circle cx="' + L + '" cy="' + (Y + 2) + '" r="10" fill="#fff"/><circle cx="' + R + '" cy="' + (Y + 2) + '" r="10" fill="#fff"/>' +
          '<path d="M68 80 l18 -6 M132 80 l-18 -6" stroke="#fff" stroke-width="4" stroke-linecap="round"/>' +
          '<path d="M92 118 q4 -5 8 0 q4 5 8 0" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
      case "determined":
        return '<path d="M' + (L - 11) + ' ' + (Y - 2) + ' h22 a11 11 0 0 1 -22 0z M' + (R - 11) + ' ' + (Y - 2) + ' h22 a11 11 0 0 1 -22 0z" fill="#fff"/>' +
          '<path d="M66 82 l22 6 M134 82 l-22 6" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>' +
          '<path d="M93 116 h14" stroke="#fff" stroke-width="4" stroke-linecap="round"/>';
      case "wink":
        return '<circle cx="' + L + '" cy="' + Y + '" r="11" fill="#fff"/>' +
          '<path d="M' + (R - 11) + ' ' + (Y + 3) + ' q11 -12 22 0" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>' +
          '<path d="M93 113 q8 8 16 -1" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>';
      case "sleep":
        return '<path d="M70 100 h20 M110 100 h20" stroke="#fff" stroke-width="5" stroke-linecap="round"/>' +
          '<text x="140" y="70" fill="#fff" font-size="16" font-weight="700" font-family="system-ui">z</text>';
      default: // idle
        return '<circle cx="' + L + '" cy="' + Y + '" r="11" fill="#fff"/><circle cx="' + R + '" cy="' + Y + '" r="11" fill="#fff"/>' +
          '<path d="M94 114 q6 6 12 0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>';
    }
  }

  function arms(mood) {
    if (mood === "celebrate")
      return '<rect x="44" y="140" width="16" height="34" rx="8" fill="' + BLUE + '" transform="rotate(35 52 170)"/>' +
        '<rect x="140" y="140" width="16" height="34" rx="8" fill="' + BLUE + '" transform="rotate(-35 148 170)"/>';
    var left = '<rect x="52" y="164" width="16" height="30" rx="8" fill="' + BLUE + '" transform="rotate(20 60 170)"/>';
    if (mood === "wave")
      return left;
    if (mood === "balloon" || mood === "magic")
      return left + '<rect x="134" y="160" width="34" height="15" rx="7.5" fill="' + BLUE + '"/>';
    if (mood === "ball") return "";
    if (mood === "spray")
      return '<rect x="52" y="164" width="16" height="30" rx="8" fill="' + BLUE + '" transform="rotate(20 60 170)"/>' +
        '<rect x="134" y="160" width="34" height="15" rx="7.5" fill="' + BLUE + '"/>';
    return '<rect x="52" y="164" width="16" height="30" rx="8" fill="' + BLUE + '" transform="rotate(20 60 170)"/>' +
      '<rect x="132" y="164" width="16" height="30" rx="8" fill="' + BLUE + '" transform="rotate(-20 140 170)"/>';
  }

  function star(cx, cy, r, fill) {
    return '<path d="M' + cx + ' ' + (cy - r) + ' Q' + cx + ' ' + cy + ' ' + (cx + r) + ' ' + cy + ' Q' + cx + ' ' + cy + ' ' + cx + ' ' + (cy + r) +
      ' Q' + cx + ' ' + cy + ' ' + (cx - r) + ' ' + cy + ' Q' + cx + ' ' + cy + ' ' + cx + ' ' + (cy - r) + 'Z" fill="' + fill + '"/>';
  }

  // idle tricks: props drawn in front of Hydro
  function props(mood) {
    if (mood === "wave")
      return '<g transform="rotate(48 152 170)"><g class="m-wavearm"><rect x="148" y="120" width="17" height="50" rx="8.5" fill="' + BLUE + '"/>' +
        '<circle cx="156.5" cy="124" r="11" fill="' + BLUE + '"/></g></g>';
    if (mood === "balloon")
      return '<g class="m-balloon"><path d="M166 168 Q184 130 184 82" stroke="#1A1F3D" stroke-width="1.8" fill="none"/>' +
        '<path d="M179 84 l5 -7 l5 7z" fill="#F5A623"/><ellipse cx="184" cy="50" rx="24" ry="29" fill="#FFC23D"/>' +
        '<path d="M172 36 q4 -9 13 -10" stroke="#fff" stroke-width="4.5" opacity=".7" fill="none" stroke-linecap="round"/></g>';
    if (mood === "ball")
      return '<g class="m-toss"><circle cx="100" cy="170" r="19" fill="#35C2D9"/><circle cx="100" cy="170" r="19" fill="none" stroke="#1E9DB3" stroke-width="2"/>' +
        '<path d="M89 160 q5 -5 11 -5" stroke="#fff" stroke-width="4" opacity=".75" fill="none" stroke-linecap="round"/></g>' +
        '<rect x="72" y="182" width="26" height="15" rx="7.5" fill="' + BLUE + '"/><rect x="102" y="182" width="26" height="15" rx="7.5" fill="' + BLUE + '"/>';
    if (mood === "magic")
      return '<g class="m-wand"><path d="M164 168 L192 124" stroke="#1A1F3D" stroke-width="6" stroke-linecap="round"/>' + star(194, 120, 13, "#FFC23D") + '</g>' +
        '<g class="m-twinkle">' + star(196, 84, 9, "#FFC23D") + star(174, 96, 6, "#FFD86B") + star(206, 104, 6, "#FFD86B") + '</g>';
    return "";
  }

  var FACE = { spray: "determined", wave: "happy", balloon: "happy", magic: "wink", ball: "idle" };

  function hydro(mood) {
    mood = mood || "idle";
    var face = FACE[mood] || mood;
    var spray = mood === "spray"
      ? '<g class="m-spray">' +
        '<circle cx="178" cy="22" r="5" fill="#8FD3FF"/><circle cx="192" cy="34" r="4" fill="#8FD3FF"/>' +
        '<circle cx="186" cy="12" r="3.5" fill="#B9E4FF"/><circle cx="198" cy="20" r="3" fill="#B9E4FF"/></g>'
      : "";
    return '<svg class="m-hydro m-' + mood + '" viewBox="0 0 210 232" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<ellipse cx="100" cy="222" rx="50" ry="7" fill="#1A1F3D" opacity=".10"/>' +
      '<g class="m-bob">' +
      // hose + nozzle on top
      '<path d="M114 44 C118 20 146 12 160 24" stroke="' + NAVY + '" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<path d="M156 16 l18 -4 l2 18 l-16 2z" fill="' + NAVY + '"/>' + spray +
      '<rect x="88" y="30" width="28" height="16" rx="7" fill="' + RED + '"/>' +
      // body (canister) + feet
      '<ellipse cx="84" cy="210" rx="11" ry="7" fill="' + NAVY + '"/><ellipse cx="116" cy="210" rx="11" ry="7" fill="' + NAVY + '"/>' +
      arms(mood) +
      '<rect x="68" y="148" width="64" height="62" rx="22" fill="' + BLUE + '"/>' +
      '<rect x="68" y="172" width="64" height="14" fill="#fff" opacity=".9"/>' +
      '<path d="M100 174 c-4 5 -5 7 -5 8 a5 5 0 0 0 10 0 c0 -1 -1 -3 -5 -8z" fill="' + BLUE + '"/>' +
      // head + visor (tilts and turns left/right)
      '<g class="m-head">' +
      '<rect x="26" y="42" width="148" height="114" rx="46" fill="' + BLUE + '"/>' +
      '<path d="M40 74 a40 40 0 0 1 40 -28" stroke="#fff" stroke-width="6" opacity=".35" fill="none" stroke-linecap="round"/>' +
      '<g class="m-turn">' +
      '<rect x="20" y="86" width="10" height="28" rx="5" fill="' + BLUE_D + '"/><rect x="170" y="86" width="10" height="28" rx="5" fill="' + BLUE_D + '"/>' +
      '<rect x="44" y="60" width="112" height="78" rx="32" fill="' + NAVY + '"/>' +
      '<g class="m-face">' + eyes(face) + '</g></g>' +
      '</g>' + props(mood) + '</g></svg>';
  }

  // Blaze: solid flame with three tips and a wavy (scalloped) base
  var FIRE = "#F2593A";
  var FLAME = "M28 182 C22 150 22 118 34 96 C42 78 48 62 48 38 C58 50 64 60 66 72 C72 52 80 34 90 10 C100 34 112 58 112 84 C120 78 128 72 136 62 C140 90 136 112 134 128 C140 150 138 168 132 182 q-13 12 -26 0 q-13 12 -26 0 q-13 12 -26 0 q-13 12 -26 0Z";
  var EMBER = "M36 182 C32 150 48 124 80 124 C112 124 128 150 124 182 q-11 11 -22 0 q-11 11 -22 0 q-11 11 -22 0 q-11 11 -22 0Z";

  function blazeFace(mood, low) {
    var y = low ? 154 : 138, L = 62, R = 102, ink = "#141414";
    var whites = '<circle cx="' + L + '" cy="' + y + '" r="14" fill="#fff"/><circle cx="' + R + '" cy="' + y + '" r="14" fill="#fff"/>';
    var pupils = '<g class="m-look"><circle cx="' + (L + 1) + '" cy="' + (y + 1) + '" r="7.5" fill="' + ink + '"/><circle cx="' + (R + 1) + '" cy="' + (y + 1) + '" r="7.5" fill="' + ink + '"/></g>';
    var extra = "", mouth = "";
    var m = y + 16;
    if (mood === "sly") {
      extra = '<path d="M' + (L - 14) + ' ' + (y - 3) + ' h28 v-11 h-28z M' + (R - 14) + ' ' + (y - 3) + ' h28 v-11 h-28z" fill="' + FIRE + '"/>' +
        '<path d="M' + (L - 13) + ' ' + (y - 3) + ' h26 M' + (R - 13) + ' ' + (y - 3) + ' h26" stroke="' + ink + '" stroke-width="3.5" stroke-linecap="round"/>';
      mouth = '<path d="M76 ' + m + ' q6 6 12 0" stroke="' + ink + '" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
    } else if (mood === "angry") {
      extra = '<path d="M' + (L - 14) + ' ' + (y - 16) + ' l26 10 v-12z M' + (R + 14) + ' ' + (y - 16) + ' l-26 10 v-12z" fill="' + FIRE + '"/>' +
        '<path d="M' + (L - 13) + ' ' + (y - 13) + ' l24 9 M' + (R + 13) + ' ' + (y - 13) + ' l-24 9" stroke="' + ink + '" stroke-width="4.5" stroke-linecap="round"/>';
      mouth = '<path d="M73 ' + (m + 6) + ' q9 -14 18 0 q-9 -4 -18 0z" fill="' + ink + '"/>';
    } else if (mood === "upset") {
      pupils = '<circle cx="' + L + '" cy="' + (y + 2) + '" r="6" fill="' + ink + '"/><circle cx="' + R + '" cy="' + (y + 2) + '" r="6" fill="' + ink + '"/>';
      extra = '<path d="M' + (L - 13) + ' ' + (y - 8) + ' l14 -5 M' + (R + 13) + ' ' + (y - 8) + ' l-14 -5" stroke="' + ink + '" stroke-width="3.5" stroke-linecap="round"/>';
      mouth = '<path d="M75 ' + (m + 2) + ' q7 -7 14 0" stroke="' + ink + '" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
    } else if (mood === "watching") {
      mouth = '<circle cx="82" cy="' + (m - 2) + '" r="2.6" fill="' + ink + '"/>';
    } else { // calm / friendly
      mouth = '<path d="M75 ' + (m - 2) + ' q7 7 14 0" stroke="' + ink + '" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
    }
    return whites + pupils + extra + mouth;
  }

  // level 1..5 sizes the flame; "out" draws a smoke puff; mood "upset" shows a dying ember
  // trick: "hop" | "walk" | "sparks" | "grow" | "" (plain sway)
  function blaze(level, mood, trick) {
    if (level === "out") {
      return '<svg class="m-blaze m-out" viewBox="0 0 160 200" aria-hidden="true">' +
        '<g class="m-puff"><circle cx="64" cy="160" r="24" fill="#C9D3E6"/><circle cx="92" cy="150" r="28" fill="#D7DFEE"/><circle cx="110" cy="168" r="18" fill="#C9D3E6"/>' +
        '<rect x="44" y="164" width="84" height="22" rx="11" fill="#D7DFEE"/>' +
        '<path d="M70 160 h12 M96 160 h12" stroke="#7A86A3" stroke-width="4" stroke-linecap="round"/></g></svg>';
    }
    var s = [0, 0.5, 0.66, 0.82, 0.94, 1][level] || 0.6;
    var ember = mood === "upset";
    return '<svg class="m-blaze" viewBox="0 0 160 200" aria-hidden="true">' +
      '<ellipse cx="80" cy="192" rx="' + 50 * s + '" ry="5" fill="#1A1F3D" opacity=".10"/>' +
      '<g transform="translate(' + 80 * (1 - s) + ' ' + 190 * (1 - s) + ') scale(' + s + ')">' +
      (trick === "sparks" && !ember
        ? '<g class="m-sparks"><circle cx="70" cy="40" r="5" fill="' + FIRE + '"/><circle cx="104" cy="30" r="4" fill="#FF8A5C"/><circle cx="124" cy="56" r="4.5" fill="' + FIRE + '"/></g>'
        : "") +
      '<g class="m-trick' + (trick && !ember ? " m-t-" + trick : "") + '"><g class="m-flicker' + (ember ? " m-shiver" : "") + '">' +
      '<path d="' + (ember ? EMBER : FLAME) + '" fill="' + FIRE + '"/>' +
      blazeFace(mood || "calm", ember) + '</g></g></g></svg>';
  }

  var SCENES = {
    0: { robot: "idle", flame: null, heat: 4, say: "No fires right now. Text me a deadline and I'll guard it." },
    1: { robot: "happy", flame: [1, "watching"], heat: 20, say: "🟢 Heads-up: {t} is coming up." },
    2: { robot: "idle", flame: [2, "sly"], heat: 42, say: "🟡 Prep time. I sent your checklist for {t}." },
    3: { robot: "alert", flame: [3, "angry"], heat: 64, say: "🟠 Alarm! {t}: do it now." },
    4: { robot: "determined", flame: [5, "angry"], heat: 88, say: "🔴 Veto window. Reply STOP or I call your backup." },
    5: { robot: "spray", flame: [4, "upset"], heat: 55, say: "🧯 Plan B sent: your backup is on {t}." },
    done: { robot: "celebrate", flame: ["out"], heat: 0, say: "Fire's out. {t} is done 🎉" },
  };

  function scene(level, title, trick) {
    var sc = SCENES[level] || SCENES[0];
    return {
      robot: hydro(sc.robot),
      flame: sc.flame ? blaze(sc.flame[0], sc.flame[1], trick) : "",
      say: sc.say.replace("{t}", title || "your task"),
      heat: sc.heat,
    };
  }

  // motion: idle bob, head tilt + left/right turn, flame sway with eyes glancing side to side
  var CSS = [
    ".m-bob{animation:m-bob 3s ease-in-out infinite}",
    "@keyframes m-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}",
    ".m-head{transform-origin:100px 150px;animation:m-tilt 7s ease-in-out infinite}",
    "@keyframes m-tilt{0%,18%,100%{transform:rotate(0)}26%,40%{transform:rotate(-6deg)}52%,62%{transform:rotate(0)}70%,86%{transform:rotate(6deg)}}",
    ".m-turn{animation:m-turn 7s ease-in-out infinite}",
    "@keyframes m-turn{0%,18%,100%{transform:translateX(0)}26%,40%{transform:translateX(-12px)}52%,62%{transform:translateX(0)}70%,86%{transform:translateX(12px)}}",
    ".m-celebrate .m-bob{animation:m-hop .7s ease-in-out infinite}",
    "@keyframes m-hop{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}",
    ".m-alert .m-head,.m-determined .m-head,.m-spray .m-head{animation:m-shake .5s ease-in-out infinite}",
    ".m-alert .m-turn,.m-determined .m-turn,.m-spray .m-turn{animation:none}",
    "@keyframes m-shake{0%,100%{transform:rotate(0)}25%{transform:rotate(-2deg)}75%{transform:rotate(2deg)}}",
    ".m-sleep .m-head{animation:m-nod 4s ease-in-out infinite}.m-sleep .m-turn{animation:none}",
    "@keyframes m-nod{0%,100%{transform:rotate(0)}50%{transform:rotate(5deg)}}",
    ".m-flicker{transform-origin:80px 186px;animation:m-sway 3.2s ease-in-out infinite}",
    "@keyframes m-sway{0%,100%{transform:rotate(0) scale(1,1)}20%{transform:rotate(-5deg) scale(1.02,.98)}45%{transform:rotate(0) scale(.98,1.04)}70%{transform:rotate(5deg) scale(1.02,.98)}}",
    ".m-shiver{animation:m-shiver 1.4s ease-in-out infinite}",
    "@keyframes m-shiver{0%,100%{transform:scale(1,1)}50%{transform:scale(1.04,.94)}}",
    ".m-look{animation:m-look 3.2s ease-in-out infinite}",
    "@keyframes m-look{0%,100%{transform:translateX(0)}20%,30%{transform:translateX(-4px)}65%,78%{transform:translateX(4px)}}",
    ".m-spray circle{animation:m-drop .7s linear infinite}",
    "@keyframes m-drop{from{transform:translate(0,0);opacity:1}to{transform:translate(16px,10px);opacity:0}}",
    ".m-puff{animation:m-puff 2.4s ease-in-out infinite}",
    "@keyframes m-puff{0%,100%{transform:translateY(0);opacity:.95}50%{transform:translateY(-6px);opacity:.75}}",
    // Hydro idle tricks
    ".m-wavearm{transform-box:fill-box;transform-origin:50% 100%;animation:m-wave .55s ease-in-out infinite alternate}",
    "@keyframes m-wave{from{transform:rotate(-16deg)}to{transform:rotate(24deg)}}",
    ".m-balloon{transform-box:fill-box;transform-origin:0% 100%;animation:m-float 2.6s ease-in-out infinite}",
    "@keyframes m-float{0%,100%{transform:rotate(-3deg) translateY(0)}50%{transform:rotate(5deg) translateY(-5px)}}",
    ".m-toss{animation:m-toss 1.1s cubic-bezier(.33,0,.67,1) infinite}",
    "@keyframes m-toss{0%,100%{transform:translateY(0)}50%{transform:translateY(-34px)}}",
    ".m-wand{transform-box:fill-box;transform-origin:0% 100%;animation:m-wand .9s ease-in-out infinite alternate}",
    "@keyframes m-wand{from{transform:rotate(-10deg)}to{transform:rotate(12deg)}}",
    ".m-twinkle path{transform-box:fill-box;transform-origin:50% 50%;animation:m-twk 1.2s ease-in-out infinite}",
    ".m-twinkle path:nth-child(2){animation-delay:.4s}.m-twinkle path:nth-child(3){animation-delay:.8s}",
    "@keyframes m-twk{0%,100%{transform:scale(.3);opacity:.3}50%{transform:scale(1.15);opacity:1}}",
    // Blaze tricks
    ".m-trick{transform-box:fill-box;transform-origin:50% 100%}",
    ".m-t-hop{animation:m-fhop .9s cubic-bezier(.3,0,.7,1) infinite}",
    "@keyframes m-fhop{0%,100%{transform:translateY(0) scale(1.06,.92)}15%{transform:translateY(0) scale(1,1)}50%{transform:translateY(-26px) scale(.96,1.05)}85%{transform:translateY(0) scale(1,1)}}",
    ".m-t-walk{animation:m-fwalk 2.4s ease-in-out infinite}",
    "@keyframes m-fwalk{0%,100%{transform:translateX(0) rotate(0)}20%{transform:translateX(-14px) rotate(-6deg) translateY(-4px)}40%{transform:translateX(-22px) rotate(0)}60%{transform:translateX(-8px) rotate(6deg) translateY(-4px)}80%{transform:translateX(6px) rotate(0)}}",
    ".m-t-grow{animation:m-fgrow 1.6s ease-in-out infinite}",
    "@keyframes m-fgrow{0%,100%{transform:scale(1)}45%,60%{transform:scale(1.14,1.18)}}",
    ".m-sparks circle{animation:m-ember 1.3s ease-out infinite}",
    ".m-sparks circle:nth-child(2){animation-delay:.45s}.m-sparks circle:nth-child(3){animation-delay:.9s}",
    "@keyframes m-ember{0%{transform:translateY(20px);opacity:0}25%{opacity:1}100%{transform:translateY(-34px);opacity:0}}",
    "@media (prefers-reduced-motion:reduce){.m-hydro *,.m-blaze *{animation:none!important}}"
  ].join("\n");
  if (typeof document !== "undefined" && !document.getElementById("mascot-css")) {
    var st = document.createElement("style"); st.id = "mascot-css"; st.textContent = CSS; document.head.appendChild(st);
  }

  window.Mascot = { hydro: hydro, blaze: blaze, scene: scene };
})();
