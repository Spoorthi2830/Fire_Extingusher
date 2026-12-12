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
    if (mood === "spray")
      return '<rect x="52" y="164" width="16" height="30" rx="8" fill="' + BLUE + '" transform="rotate(20 60 170)"/>' +
        '<rect x="134" y="160" width="34" height="15" rx="7.5" fill="' + BLUE + '"/>';
    return '<rect x="52" y="164" width="16" height="30" rx="8" fill="' + BLUE + '" transform="rotate(20 60 170)"/>' +
      '<rect x="132" y="164" width="16" height="30" rx="8" fill="' + BLUE + '" transform="rotate(-20 140 170)"/>';
  }

  function hydro(mood) {
    mood = mood || "idle";
    var face = mood === "spray" ? "determined" : mood;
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
      // head + visor
      '<rect x="26" y="42" width="148" height="114" rx="46" fill="' + BLUE + '"/>' +
      '<path d="M40 74 a40 40 0 0 1 40 -28" stroke="#fff" stroke-width="6" opacity=".35" fill="none" stroke-linecap="round"/>' +
      '<rect x="20" y="86" width="10" height="28" rx="5" fill="' + BLUE_D + '"/><rect x="170" y="86" width="10" height="28" rx="5" fill="' + BLUE_D + '"/>' +
      '<rect x="44" y="60" width="112" height="78" rx="32" fill="' + NAVY + '"/>' +
      '<g class="m-face">' + eyes(face) + '</g>' +
      '</g></svg>';
  }

  var FLAME = "M80 192 C40 192 20 164 24 134 C28 106 44 96 48 66 C60 78 64 92 66 102 C70 72 86 46 82 10 C108 32 126 64 120 98 C128 90 132 80 132 70 C146 92 144 120 138 136 C142 168 120 192 80 192Z";
  var CORE = "M80 192 C56 192 46 174 50 156 C53 142 62 136 64 120 C72 130 74 138 74 146 C80 132 88 124 88 106 C102 122 112 140 108 160 C112 154 114 148 114 144 C120 156 118 172 114 178 C108 188 96 192 80 192Z";

  function blazeFace(mood) {
    var lid = "", brows = "", mouth;
    var pupils = '<circle cx="66" cy="152" r="6" fill="#1A1F3D"/><circle cx="96" cy="152" r="6" fill="#1A1F3D"/>';
    if (mood === "sly") {
      lid = '<path d="M52 146 h28 v-6 h-28z M82 146 h28 v-6 h-28z" fill="#FF6A3D"/>';
      pupils = '<circle cx="68" cy="153" r="5.5" fill="#1A1F3D"/><circle cx="98" cy="153" r="5.5" fill="#1A1F3D"/>';
      mouth = '<path d="M74 168 q6 4 12 -2" stroke="#1A1F3D" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
    } else if (mood === "angry") {
      brows = '<path d="M52 134 l24 9 M110 134 l-24 9" stroke="#1A1F3D" stroke-width="5" stroke-linecap="round"/>';
      mouth = '<path d="M72 172 q9 -10 18 0 z" fill="#1A1F3D"/>';
    } else if (mood === "upset") {
      brows = '<path d="M56 140 l18 -6 M106 140 l-18 -6" stroke="#1A1F3D" stroke-width="4" stroke-linecap="round"/>';
      pupils = '<circle cx="66" cy="155" r="5" fill="#1A1F3D"/><circle cx="96" cy="155" r="5" fill="#1A1F3D"/>';
      mouth = '<path d="M73 172 q8 -8 16 0" stroke="#1A1F3D" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
    } else { // calm
      mouth = '<path d="M74 168 q7 6 14 0" stroke="#1A1F3D" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
    }
    return '<circle cx="66" cy="152" r="12" fill="#fff"/><circle cx="96" cy="152" r="12" fill="#fff"/>' + pupils + lid + brows + mouth;
  }

  // level 1..5 sizes the flame; "out" draws a smoke puff
  function blaze(level, mood) {
    if (level === "out") {
      return '<svg class="m-blaze m-out" viewBox="0 0 160 200" aria-hidden="true">' +
        '<g class="m-puff"><circle cx="64" cy="160" r="24" fill="#C9D3E6"/><circle cx="92" cy="150" r="28" fill="#D7DFEE"/><circle cx="110" cy="168" r="18" fill="#C9D3E6"/>' +
        '<rect x="44" y="164" width="84" height="22" rx="11" fill="#D7DFEE"/>' +
        '<path d="M70 160 h12 M96 160 h12" stroke="#7A86A3" stroke-width="4" stroke-linecap="round"/></g></svg>';
    }
    var s = [0, 0.5, 0.66, 0.82, 0.94, 1][level] || 0.6;
    return '<svg class="m-blaze" viewBox="0 0 160 200" aria-hidden="true">' +
      '<ellipse cx="80" cy="194" rx="' + 44 * s + '" ry="5" fill="#1A1F3D" opacity=".10"/>' +
      '<g transform="translate(' + 80 * (1 - s) + ' ' + 194 * (1 - s) + ') scale(' + s + ')"><g class="m-flicker">' +
      '<path d="' + FLAME + '" fill="#FF6A3D"/><path d="' + CORE + '" fill="#FFB547"/>' +
      blazeFace(mood || "calm") + '</g></g></svg>';
  }

  var SCENES = {
    0: { robot: "idle", flame: null, heat: 4, say: "No fires right now. Text me a deadline and I'll guard it." },
    1: { robot: "happy", flame: [1, "calm"], heat: 20, say: "🟢 Heads-up: {t} is coming up." },
    2: { robot: "idle", flame: [2, "sly"], heat: 42, say: "🟡 Prep time. I sent your checklist for {t}." },
    3: { robot: "alert", flame: [3, "angry"], heat: 64, say: "🟠 Alarm! {t}: do it now." },
    4: { robot: "determined", flame: [5, "angry"], heat: 88, say: "🔴 Veto window. Reply STOP or I call your backup." },
    5: { robot: "spray", flame: [2, "upset"], heat: 55, say: "🧯 Plan B sent: your backup is on {t}." },
    done: { robot: "celebrate", flame: ["out"], heat: 0, say: "Fire's out. {t} is done 🎉" },
  };

  function scene(level, title) {
    var sc = SCENES[level] || SCENES[0];
    return {
      robot: hydro(sc.robot),
      flame: sc.flame ? blaze(sc.flame[0], sc.flame[1]) : "",
      say: sc.say.replace("{t}", title || "your task"),
      heat: sc.heat,
    };
  }

  window.Mascot = { hydro: hydro, blaze: blaze, scene: scene };
})();
