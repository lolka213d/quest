// ============================================================
//  Графика: комнаты, портреты, иконки улик (всё — inline SVG)
// ============================================================

const ART = {};

// ---------- Иконки улик ----------
ART.icon = (name) => {
  const p = {
    clock: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.6 1.6M10.5 3.5h3M12 3.5V6"/>',
    decanter: '<path d="M10 2.5h4M10.5 2.5v4.2L6.5 12a6 6 0 0 0 0 7.2c1 1.3 2.6 2.3 5.5 2.3s4.5-1 5.5-2.3a6 6 0 0 0 0-7.2l-4-5.3V2.5"/><path d="M6.6 15.5h10.8"/>',
    letter: '<rect x="3" y="5.5" width="18" height="13" rx="1"/><path d="m3.5 6.5 8.5 7 8.5-7"/><circle cx="12" cy="14.6" r="1.6" fill="currentColor"/>',
    ledger: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3Z"/><path d="M5 17a3 3 0 0 1 3-3h11M9 7.5h6M9 10.5h4"/>',
    receipt: '<path d="M6 2.5h12v19l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5-2 1.5Z"/><path d="M9 7h6M9 10.5h6M9 14h3.5"/>',
    burnt: '<path d="M5 3h14v10l-2 1.5 1 2-2.5.5-.5 2.5-2-1-1.5 2.5-1.5-2-2.5 1L7 17.5l-2-1Z"/><path d="M8 7h8M8 10h5"/>',
    typewriter: '<path d="M8 9V3h8v6"/><rect x="3" y="9" width="18" height="11" rx="1.5"/><path d="M6.5 13h1M10 13h1M13 13h1M16.5 13h1M8 16.5h8"/>',
    chess: '<circle cx="12" cy="6" r="2.6"/><path d="M9.5 9.5h5L13.5 15h-3ZM8 15h8l1 3.5H7ZM6 18.5h12v2.5H6Z"/>',
    packet: '<path d="M6 4h12v16H6Z"/><path d="M6 8h12M9.5 12.5h5M12 10v5"/>',
    voice: '<path d="M4 5.5h16v10H11l-4.5 4v-4H4Z"/><path d="M8 9.5h8M8 12.5h5"/>',
    snow: '<path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6M9.5 4.2 12 6.5l2.5-2.3M9.5 19.8 12 17.5l2.5 2.3"/>',
    ticket: '<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4Z"/><path d="M14.5 7v10" stroke-dasharray="1.6 1.6"/>',
    rx: '<rect x="4.5" y="3" width="15" height="18" rx="1"/><path d="M8.5 15V8h3a2 2 0 0 1 0 4h-3M11 12l4 4.5M15 12l-3.5 4.5"/>',
    glass: '<path d="M7 3h10l-.6 5a4.4 4.4 0 0 1-8.8 0Z"/><path d="M12 12.5V20M8.5 20.5h7"/>',
    idea: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.2 15.2 5.3 5.3M8 10.5h5M10.5 8v5"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="1.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>'
  }[name] || '<circle cx="12" cy="12" r="8"/>';
  return `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
};

// ---------- Портреты ----------
ART.portrait = (who, mood = "") => {
  const skin = "#c9a487", shade = "#8a6a56";
  const base = (body, head, front) => `
<svg class="portrait-svg ${mood}" viewBox="0 0 200 240" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
  <defs>
    <radialGradient id="pg-${who}" cx=".5" cy=".38" r=".7"><stop offset="0" stop-color="#3b3027"/><stop offset="1" stop-color="#0f0c0b"/></radialGradient>
    <linearGradient id="pl-${who}" x1="0" x2="1"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient>
  </defs>
  <rect width="200" height="240" fill="url(#pg-${who})"/>
  ${body}
  <rect x="88" y="138" width="24" height="34" fill="${shade}"/>
  <ellipse cx="100" cy="104" rx="38" ry="47" fill="${skin}"/>
  ${head}
  <g class="eyes"><ellipse cx="85" cy="104" rx="4" ry="3" fill="#1d1612"/><ellipse cx="115" cy="104" rx="4" ry="3" fill="#1d1612"/></g>
  <path d="M100 108c-2 7-4 12 0 14" fill="none" stroke="${shade}" stroke-width="2.2" stroke-linecap="round"/>
  ${front}
  <ellipse cx="100" cy="104" rx="38" ry="47" fill="url(#pl-${who})"/>
</svg>`;
  const P = {
    clara: base(
      `<path d="M18 240c8-52 40-72 82-72s74 20 82 72Z" fill="#1d2329"/><path d="M80 168h40l-6 22h-28Z" fill="#e9e1d0"/><path d="M84 168l16 30 16-30" fill="none" stroke="#c9b99a" stroke-width="2"/>`,
      `<path d="M56 116c-6-50 18-72 44-72s52 20 46 72l-2 34h-14l-2-56c-18-8-40-8-58 0l-2 56H58Z" fill="#141010"/><path d="M64 88c18-14 52-14 72 0" fill="none" stroke="#2a2220" stroke-width="3"/>`,
      `<g fill="none" stroke="#c7a46a" stroke-width="2.2"><circle cx="85" cy="104" r="10"/><circle cx="115" cy="104" r="10"/><path d="M95 103h10M75 101l-12-3M125 101l12-3"/></g><path d="M92 129c5 3 11 3 16 0" stroke="#8c2f2a" stroke-width="3.2" fill="none" stroke-linecap="round"/>`),
    hart: base(
      `<path d="M14 240c8-54 42-74 86-74s78 20 86 74Z" fill="#2b2a28"/><path d="M84 166h32l-16 44Z" fill="#e6dfd0"/><path d="M96 172h8l3 28-7 10-7-10Z" fill="#5c1f1f"/><path d="M84 166l-22 74M116 166l22 74" stroke="#1a1918" stroke-width="3"/>`,
      `<path d="M62 100c-4-22 0-34 6-40-8 22 0 40-2 52ZM138 100c4-22 0-34-6-40 8 22 0 40 2 52Z" fill="#9a958c"/><path d="M70 66c10-14 50-14 60 0" fill="none" stroke="#9a958c" stroke-width="3" opacity=".6"/>`,
      `<path d="M80 121c8-6 14-4 20 0 6-4 12-6 20 0-6 7-14 6-20 2-6 4-14 5-20-2Z" fill="#8e8a82"/><g fill="none" stroke="#c7a46a" stroke-width="1.8"><ellipse cx="85" cy="103" rx="9" ry="7"/><ellipse cx="115" cy="103" rx="9" ry="7"/><path d="M94 102h12M124 104q8 10 4 26"/></g>`),
    margaret: base(
      `<path d="M22 240c8-50 38-70 78-70s70 20 78 70Z" fill="#5e1c22"/><path d="M76 170l24 30 24-30" fill="${"#c9a487"}"/><g fill="#efe6d2">${[0,1,2,3,4,5,6,7,8].map(i=>{const a=Math.PI*(0.15+i*0.0875);return `<circle cx="${100-Math.cos(a)*24}" cy="${168+Math.sin(a)*22}" r="3"/>`}).join("")}</g>`,
      `<path d="M58 118c-8-48 14-70 42-70s52 22 42 70c-2-14-6-24-6-34-10 6-22 4-30-4-8 10-24 12-36 6 0 10-6 20-12 32Z" fill="#b48a4a"/><path d="M66 78c10 6 24 4 32-6M104 72c8 8 22 10 32 4" fill="none" stroke="#8c6a35" stroke-width="3"/><path d="M60 84c26-14 54-14 80 0" fill="none" stroke="#1b1716" stroke-width="5"/><path d="M134 82c14-24 6-44-4-54 2 18-2 34 4 54Z" fill="#e8e0cc"/>`,
      `<path d="M91 128c6 4 12 4 18 0" stroke="#9a2c2c" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M78 96l12-2M110 94l12 2" stroke="#4a3426" stroke-width="2" stroke-linecap="round"/>`),
    briggs: base(
      `<path d="M14 240c8-54 42-74 86-74s78 20 86 74Z" fill="#0f0e0e"/><path d="M80 164h40l-4 24H84Z" fill="#f1ece0"/><path d="M86 170l-6 8 6 8 14-6 14 6 6-8-6-8-14 6Z" fill="#0b0a0a"/><path d="M86 188l-10 52M114 188l10 52" stroke="#efe8da" stroke-width="2" opacity=".5"/>`,
      `<ellipse cx="62" cy="108" rx="7" ry="12" fill="${skin}"/><ellipse cx="138" cy="108" rx="7" ry="12" fill="${skin}"/><path d="M62 92c-2-34 18-44 38-44s42 10 38 44c-6-18-12-26-38-28-26 2-32 10-38 28Z" fill="#4a4744"/><path d="M70 70c18-8 42-8 60 0" fill="none" stroke="#6f6a65" stroke-width="2"/>`,
      `<path d="M90 130h20" stroke="#6e4b3d" stroke-width="3" stroke-linecap="round"/><path d="M78 95l13 1M109 96l13-1" stroke="#3b3631" stroke-width="3" stroke-linecap="round"/>`)
  };
  return P[who] || P.briggs;
};

// ---------- Сцены комнат (800×450) ----------
const panels = (y, h, n = 8, color = "#3b2a1f") => {
  let s = "";
  for (let i = 0; i < n; i++) s += `<rect x="${i * (800 / n) + 12}" y="${y + 10}" width="${800 / n - 24}" height="${h - 20}"/>`;
  return `<g fill="none" stroke="${color}" stroke-width="2">${s}</g>`;
};
const wallClock = (x, y, r, a = 0) => `<g><circle cx="${x}" cy="${y}" r="${r + 4}" fill="#5b4126"/><circle cx="${x}" cy="${y}" r="${r}" fill="#d8c79c"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#3c2a1a" stroke-width="1.5" stroke-dasharray="1.5 ${(r * 2 * Math.PI) / 12 - 1.5}"/><path class="hand" style="transform-origin:${x}px ${y}px;animation-delay:-${a}s" d="M${x} ${y}V${y - r * 0.75}" stroke="#211812" stroke-width="2" stroke-linecap="round"/><path d="M${x} ${y}l${r * 0.45} ${r * 0.2}" stroke="#211812" stroke-width="2.6" stroke-linecap="round"/></g>`;

ART.room = (id) => {
  const R = {
    study: `
<svg class="scene-svg" viewBox="0 0 800 450" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="st-wall" x2="0" y2="1"><stop stop-color="#2d221c"/><stop offset="1" stop-color="#1a1310"/></linearGradient>
    <pattern id="st-paper" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M13 0v26" stroke="#3a2c23" stroke-width="7"/><circle cx="0" cy="13" r="2" fill="#463427"/></pattern>
    <linearGradient id="st-night" x2="0" y2="1"><stop stop-color="#0b1520"/><stop offset="1" stop-color="#435669"/></linearGradient>
    <radialGradient id="st-glow" cx=".76" cy=".52" r=".42"><stop stop-color="#ffcf7a" stop-opacity=".42"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="800" height="450" fill="url(#st-wall)"/>
  <rect width="800" height="300" fill="url(#st-paper)" opacity=".55"/>
  <rect y="300" width="800" height="72" fill="#2a1c15"/>${panels(300, 72)}
  <path d="M0 300h800" stroke="#6e5034" stroke-width="5"/>
  <rect y="372" width="800" height="78" fill="#140e0b"/>
  <path d="M140 450l84-74h352l84 74Z" fill="#561d1a"/><path d="M168 450l66-62h332l66 62Z" fill="none" stroke="#b08a4e" stroke-width="2" opacity=".55"/>
  <!-- окно -->
  <rect x="52" y="44" width="160" height="206" fill="#3a271b"/>
  <rect x="62" y="54" width="140" height="186" fill="url(#st-night)"/>
  <path d="M62 196l40-30 34 20 36-34 30 18v70H62Z" fill="#1b2630"/><path d="M62 214l46-20 40 16 54-22v52H62Z" fill="#c9d3d6" opacity=".35"/>
  <path d="M132 54v186M62 146h140" stroke="#3a271b" stroke-width="7"/>
  <path d="M40 38c18 60 18 150 4 222h-12V38Z M224 38c-18 60-18 150-4 222h12V38Z" fill="#4c1916"/>
  <!-- настенные часы -->
  ${wallClock(300, 96, 28, 1)}${wallClock(372, 66, 18, 7)}${wallClock(436, 124, 22, 3)}${wallClock(540, 78, 26, 5)}${wallClock(612, 140, 16, 2)}
  <!-- напольные часы -->
  <path d="M694 110h52v262h-52Z" fill="#3a2516"/><path d="M688 104h64l-6-18h-52Z" fill="#4b301c"/><circle cx="720" cy="140" r="20" fill="#d8c79c"/><path d="M720 140v-14M720 140l9 5" stroke="#211812" stroke-width="2.2" stroke-linecap="round"/>
  <rect x="704" y="176" width="32" height="150" fill="#1c120b"/><g class="pendulum" style="transform-origin:720px 180px"><path d="M720 180v110" stroke="#b08a4e" stroke-width="2"/><circle cx="720" cy="296" r="11" fill="#c9a35c"/></g>
  <!-- сейф -->
  <rect x="80" y="282" width="94" height="88" rx="3" fill="#2b2f2f" stroke="#151717" stroke-width="3"/><circle cx="127" cy="326" r="15" fill="#3b4040" stroke="#8f8f86" stroke-width="2"/><path d="M127 314v24M115 326h24" stroke="#8f8f86" stroke-width="1.5"/>
  <path d="M174 286l18-8v84l-18 8" fill="#1f2323"/><rect x="92" y="268" width="62" height="14" fill="#5c2e22"/><path d="M96 272h54" stroke="#c9a35c" stroke-width="1.5"/>
  <!-- столик с графином -->
  <path d="M226 288h96v8h-96Z" fill="#4a3221"/><path d="M236 296l-6 76M312 296l6 76" stroke="#2c1d13" stroke-width="6"/>
  <ellipse cx="274" cy="287" rx="40" ry="5" fill="#9b8a6a"/>
  <path d="M262 286c-8-6-10-18-2-26l4-6v-14h8v14l4 6c8 8 6 20-2 26Z" fill="#7a3d18" opacity=".85"/><path d="M262 240h12" stroke="#c9b28a" stroke-width="3"/>
  <path d="M288 286v-6l-5-10h14l-5 10v6" fill="none" stroke="#d8cbb0" stroke-width="2"/>
  <!-- стол -->
  <path d="M420 270h236v16H420Z" fill="#4b3020"/><path d="M430 286h46v86h-46ZM600 286h46v86h-46Z" fill="#3a2518"/><path d="M476 292h124v20H476Z" fill="#311f14"/>
  <path d="M470 262l46-6 28 8-44 6Z" fill="#e7dcc4"/><path d="M500 268l26-4 14 4-24 4Z" fill="#d9ccb0"/><circle cx="514" cy="266" r="4" fill="#9c1c1c"/>
  <path d="M592 268h22l-4-46h-14Z" fill="#2e3a2a"/><path d="M580 226h46l-10-22h-26Z" fill="#2f6b45"/><path d="M590 226h26" stroke="#e6c27a" stroke-width="2"/>
  <path d="M528 270c0-34 8-50 26-54" fill="none" stroke="#2a1b12" stroke-width="10"/>
  <!-- карманные часы -->
  <circle cx="376" cy="406" r="10" fill="#c9a35c" stroke="#6a4f22" stroke-width="2"/><circle cx="376" cy="406" r="6" fill="#efe3c2"/><path d="M376 396c10-8 24-6 30 2s20 6 26 0" fill="none" stroke="#c9a35c" stroke-width="1.6"/>
  <rect width="800" height="450" fill="url(#st-glow)"/>
</svg>`,

    salon: `
<svg class="scene-svg" viewBox="0 0 800 450" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="sa-wall" x2="0" y2="1"><stop stop-color="#1f2a24"/><stop offset="1" stop-color="#121915"/></linearGradient>
    <pattern id="sa-dam" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M20 4c8 8 8 24 0 32-8-8-8-24 0-32Z" fill="#26332c"/></pattern>
    <radialGradient id="sa-fire" cx=".19" cy=".74" r=".45"><stop stop-color="#ff8a3d" stop-opacity=".55"/><stop offset="1" stop-color="#ff8a3d" stop-opacity="0"/></radialGradient>
    <linearGradient id="sa-night" x2="0" y2="1"><stop stop-color="#0b1520"/><stop offset="1" stop-color="#3c4f60"/></linearGradient>
  </defs>
  <rect width="800" height="450" fill="url(#sa-wall)"/><rect width="800" height="300" fill="url(#sa-dam)" opacity=".8"/>
  <rect y="300" width="800" height="72" fill="#1b231e"/>${panels(300, 72, 8, "#2b3a31")}
  <path d="M0 300h800" stroke="#7c6440" stroke-width="5"/><rect y="372" width="800" height="78" fill="#120f0c"/>
  <path d="M260 450l60-62h300l60 62Z" fill="#2e3b52" opacity=".7"/>
  <!-- окно -->
  <rect x="462" y="44" width="118" height="200" fill="#2c3a33"/><rect x="472" y="54" width="98" height="180" fill="url(#sa-night)"/><path d="M521 54v180M472 140h98" stroke="#2c3a33" stroke-width="6"/>
  <path d="M452 36c14 70 12 150 2 214h-12V36ZM590 36c-14 70-12 150-2 214h12V36Z" fill="#5a2a1c"/>
  <!-- портрет над камином -->
  <rect x="92" y="54" width="122" height="134" fill="#6e5530"/><rect x="102" y="64" width="102" height="114" fill="#2a221b"/>
  <ellipse cx="153" cy="108" rx="20" ry="25" fill="#7d6450"/><path d="M118 178c4-32 18-44 35-44s31 12 35 44Z" fill="#191512"/>
  <!-- камин -->
  <path d="M60 196h186v16H60Z" fill="#8b8072"/><path d="M70 212h166v160H70Z" fill="#6f665b"/><path d="M96 236h114v136H96Z" fill="#0d0a08"/>
  <g class="fire"><path d="M112 372c-4-30 14-40 16-62 12 18 24 22 22 44 8-12 6-26 4-36 18 16 26 34 22 54Z" fill="#e8742c"/><path d="M128 372c0-18 8-24 10-36 8 12 14 16 12 30 6-6 6-12 6-18 10 10 10 16 8 24Z" fill="#ffc35c"/></g>
  <path d="M104 366h98l-6 8h-86Z" fill="#3a2414"/>
  <!-- шахматный столик -->
  <path d="M426 300h28l10 72h-48Z" fill="#3a2518"/><ellipse cx="440" cy="296" rx="74" ry="14" fill="#5a3b25"/>
  <path d="M400 294l40-10 40 10-40 10Z" fill="#e7dcc4"/><path d="M410 291.5l10-2.5 10 2.5-10 2.5ZM430 286.5l10-2.5 10 2.5-10 2.5ZM450 291.5l10-2.5 10 2.5-10 2.5ZM430 296.5l10-2.5 10 2.5-10 2.5Z" fill="#2a1d14"/>
  <path d="M420 286v-10h4v10M452 290v-14h5v14M462 296v-8h4v8" stroke="#efe6d0" stroke-width="3"/><path d="M432 300v-9M444 284l6-6" stroke="#191210" stroke-width="3.5"/>
  <path d="M334 372l12-90h44l4 90M542 372l-4-90h-44l-12 90" fill="none" stroke="#2b1c14" stroke-width="8"/>
  <!-- стул с пальто -->
  <path d="M650 160h70v130h-70Z" fill="#3a2518"/><path d="M644 290h82v14h-82ZM652 304v68M718 304v68" stroke="#2b1c14" stroke-width="8"/>
  <path d="M640 168c18-14 72-14 88 4l-6 140h-26l-6-80-14 80h-28Z" fill="#2c2a26"/><path d="M684 170v60" stroke="#1b1a18" stroke-width="3"/><path d="M698 220l10-2 2 14-10 2Z" fill="#e7dcc4"/>
  <!-- саквояж -->
  <path d="M548 396l8-34h44l8 34Z" fill="#3b2516"/><path d="M562 362c0-14 32-14 32 0" fill="none" stroke="#2a190f" stroke-width="5"/><path d="M552 376h52" stroke="#c9a35c" stroke-width="2"/>
  <rect width="800" height="450" fill="url(#sa-fire)" class="fire-glow"/>
</svg>`,

    clara: `
<svg class="scene-svg" viewBox="0 0 800 450" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="cl-wall" x2="0" y2="1"><stop stop-color="#1c2329"/><stop offset="1" stop-color="#11161a"/></linearGradient>
    <pattern id="cl-str" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M9 0v18" stroke="#222b33" stroke-width="2"/></pattern>
    <radialGradient id="cl-moon" cx=".84" cy=".3" r=".5"><stop stop-color="#bfd2e0" stop-opacity=".3"/><stop offset="1" stop-color="#bfd2e0" stop-opacity="0"/></radialGradient>
    <linearGradient id="cl-night" x2="0" y2="1"><stop stop-color="#0d1824"/><stop offset="1" stop-color="#4d6276"/></linearGradient>
  </defs>
  <rect width="800" height="450" fill="url(#cl-wall)"/><rect width="800" height="300" fill="url(#cl-str)"/>
  <rect y="300" width="800" height="72" fill="#1a1f23"/><path d="M0 300h800" stroke="#5b5d58" stroke-width="4"/><rect y="372" width="800" height="78" fill="#100e0c"/>
  <!-- окно -->
  <rect x="604" y="50" width="146" height="196" fill="#2b3035"/><rect x="614" y="60" width="126" height="176" fill="url(#cl-night)"/><circle cx="700" cy="104" r="16" fill="#e2e4d8" opacity=".8"/><path d="M677 60v176M614 148h126" stroke="#2b3035" stroke-width="6"/>
  <!-- шкаф -->
  <path d="M50 86h126v286H50Z" fill="#2c2119"/><path d="M113 92v274" stroke="#1a130e" stroke-width="3"/><circle cx="106" cy="232" r="3" fill="#c9a35c"/><circle cx="120" cy="232" r="3" fill="#c9a35c"/><path d="M44 80h138v10H44Z" fill="#3b2d22"/>
  <!-- стол -->
  <path d="M232 280h300v14H232Z" fill="#3e2b1d"/><path d="M244 294h12v78h-12ZM508 294h12v78h-12Z" fill="#2c1e14"/>
  <!-- лампа -->
  <path d="M282 280h16l-4-50h-8Z" fill="#2a2a26"/><path d="M262 232h56l-14-34h-28Z" fill="#43514a"/>
  <!-- машинка -->
  <path d="M352 280l8-34h80l8 34Z" fill="#161616"/><path d="M366 246v-28h68v28" fill="#f0eadb"/><path d="M356 236h88" stroke="#262626" stroke-width="8" stroke-linecap="round"/>
  <g fill="#8d8d84"><circle cx="372" cy="262" r="2.5"/><circle cx="384" cy="262" r="2.5"/><circle cx="396" cy="262" r="2.5"/><circle cx="408" cy="262" r="2.5"/><circle cx="420" cy="262" r="2.5"/><circle cx="432" cy="262" r="2.5"/><circle cx="378" cy="271" r="2.5"/><circle cx="390" cy="271" r="2.5"/><circle cx="402" cy="271" r="2.5"/><circle cx="414" cy="271" r="2.5"/><circle cx="426" cy="271" r="2.5"/></g>
  <!-- корзина -->
  <path d="M538 352h44l-6 46h-32Z" fill="#5a4630"/><path d="M542 362h36M544 374h32M546 386h28" stroke="#3a2c1d" stroke-width="2"/><circle cx="552" cy="350" r="7" fill="#d9d1bf"/><circle cx="566" cy="348" r="6" fill="#e6ddc8"/>
  <!-- кровать -->
  <path d="M630 300h170v72H630Z" fill="#2b3238"/><path d="M630 290h170v14H630Z" fill="#d6d0c0" opacity=".7"/><path d="M620 250h14v122h-14Z" fill="#2c2119"/>
  <rect width="800" height="450" fill="url(#cl-moon)"/>
</svg>`,

    orangery: `
<svg class="scene-svg" viewBox="0 0 800 450" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="or-sky" x2="0" y2="1"><stop stop-color="#0a1420"/><stop offset="1" stop-color="#3e5466"/></linearGradient>
    <radialGradient id="or-warm" cx=".3" cy=".8" r=".6"><stop stop-color="#e7b46a" stop-opacity=".28"/><stop offset="1" stop-color="#e7b46a" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="800" height="450" fill="url(#or-sky)"/>
  <path d="M0 330c120-24 260-10 400-18s280 6 400-8v146H0Z" fill="#c8d2d6" opacity=".22"/>
  <g fill="none" stroke="#6f7a6a" stroke-width="7"><path d="M40 372V120Q400 -30 760 120v252"/><path d="M40 120h720M160 58v314M280 30v342M520 30v342M640 58v314"/><path d="M40 246h720" stroke-width="4"/></g>
  <!-- дверь -->
  <path d="M430 116h132v256H430Z" fill="#26302b"/><path d="M442 128h108v232H442Z" fill="#9fb0b8" opacity=".35"/><path d="M496 128v232M442 244h108" stroke="#26302b" stroke-width="6"/>
  <path d="M442 330c20-8 40-6 54 0s38 6 54 0v30H442Z" fill="#e9eef0" opacity=".75"/><rect x="540" y="236" width="20" height="8" fill="#c9a35c"/>
  <rect y="372" width="800" height="78" fill="#2a2a22"/><path d="M0 372h800" stroke="#c5aa72" stroke-width="4"/>
  <path d="M0 410h800" stroke="#1f1f19" stroke-width="2"/>
  <!-- пальмы -->
  <g class="sway" style="transform-origin:192px 350px"><path d="M192 352V200" stroke="#5a4a32" stroke-width="8"/><g fill="#3f5b3d"><path d="M192 204c-40-20-80-6-100 22 40-10 70-6 100-22Z"/><path d="M192 204c40-24 84-12 104 14-40-8-72-2-104-14Z"/><path d="M192 204c-20-34-58-48-92-40 32 10 60 20 92 40Z"/><path d="M192 204c24-36 62-46 92-34-32 6-62 16-92 34Z"/><path d="M192 204c-4-40 12-66 32-80-8 30-18 52-32 80Z"/></g></g>
  <path d="M158 350h68l-8 52h-52Z" fill="#7a4a2c"/><path d="M152 344h80v10h-80Z" fill="#8a5634"/><circle cx="184" cy="346" r="4" fill="#9a9690"/><circle cx="198" cy="347" r="3" fill="#8a8680"/>
  <g class="sway" style="transform-origin:320px 360px;animation-delay:-2s"><path d="M320 362V250" stroke="#5a4a32" stroke-width="6"/><g fill="#4a6a46"><path d="M320 252c-30-16-60-6-76 16 30-8 52-4 76-16Z"/><path d="M320 252c30-18 62-8 78 10-30-6-54-2-78-10Z"/><path d="M320 252c4-30 20-48 36-56-8 22-18 38-36 56Z"/></g></g>
  <path d="M296 360h48l-6 40h-36Z" fill="#6a4026"/>
  <!-- скамья -->
  <path d="M610 336h126v10H610ZM620 346v40M726 346v40" stroke="#3b2e20" stroke-width="7" fill="#4c3a28"/><path d="M640 330l40-4 6 6-40 4Z" fill="#dcd4c0"/>
  <rect width="800" height="450" fill="url(#or-warm)"/>
</svg>`,

    library: `
<svg class="scene-svg" viewBox="0 0 800 450" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="li-wall" x2="0" y2="1"><stop stop-color="#241d17"/><stop offset="1" stop-color="#15110d"/></linearGradient>
    <radialGradient id="li-lamp" cx=".6" cy=".6" r=".45"><stop stop-color="#bfe38f" stop-opacity=".26"/><stop offset="1" stop-color="#bfe38f" stop-opacity="0"/></radialGradient>
    <linearGradient id="li-night" x2="0" y2="1"><stop stop-color="#0b1520"/><stop offset="1" stop-color="#3a4d5d"/></linearGradient>
  </defs>
  <rect width="800" height="450" fill="url(#li-wall)"/>
  <rect y="372" width="800" height="78" fill="#120e0b"/><path d="M0 372h800" stroke="#5e4630" stroke-width="4"/>
  <!-- полки слева -->
  <path d="M24 30h196v342H24Z" fill="#2b1f15"/>
  ${[60, 130, 200, 270, 340].map((y) => `<path d="M30 ${y}h184" stroke="#4a3624" stroke-width="6"/>` + [...Array(14)].map((_, i) => `<rect x="${36 + i * 12.5}" y="${y - 52 + (i % 3) * 4}" width="10" height="${50 - (i % 3) * 4}" fill="${["#6b2a22", "#2f4a3a", "#7a5a2a", "#3b3a5a", "#5a3a2a"][i % 5]}"/>`).join("")).join("")}
  <!-- полки справа -->
  <path d="M716 30h84v342h-84Z" fill="#2b1f15"/>
  ${[60, 130, 200, 270, 340].map((y) => `<path d="M720 ${y}h80" stroke="#4a3624" stroke-width="6"/>` + [...Array(6)].map((_, i) => `<rect x="${726 + i * 12.5}" y="${y - 50 + (i % 2) * 5}" width="10" height="${48 - (i % 2) * 5}" fill="${["#5a3a2a", "#2f4a3a", "#6b2a22"][i % 3]}"/>`).join("")).join("")}
  <!-- окно -->
  <rect x="300" y="50" width="160" height="190" fill="#2b1f15"/><rect x="310" y="60" width="140" height="170" fill="url(#li-night)"/><path d="M380 60v170M310 145h140" stroke="#2b1f15" stroke-width="6"/>
  <!-- кресло -->
  <path d="M330 372l6-40h128l6 40Z" fill="#3b1d1a"/><path d="M340 340c-6-50 0-80 10-96h100c10 16 16 46 10 96Z" fill="#5a2622"/><path d="M322 300c0-20 10-26 26-26v70h-26ZM478 300c0-20-10-26-26-26v70h26Z" fill="#4a1f1c"/>
  <path d="M388 312l30-6 22 6-30 6Z" fill="#e7dcc4"/><path d="M404 306l4-14 6 1-3 14Z" fill="#c9a35c"/>
  <!-- лампа -->
  <path d="M520 372v-150" stroke="#3a3326" stroke-width="5"/><path d="M494 226h52l-12-26h-28Z" fill="#2f6b45"/><path d="M504 372h32" stroke="#3a3326" stroke-width="6"/>
  <!-- глобус -->
  <path d="M672 372v-30M652 372h40" stroke="#4a3624" stroke-width="5"/><circle cx="672" cy="312" r="30" fill="#8a7a52"/><path d="M650 300c14 4 18 18 12 30M680 286c-6 12 6 20 18 22M660 326c8-4 18 2 22 10" fill="none" stroke="#5a4a2a" stroke-width="3"/><path d="M640 312a32 32 0 0 1 64 0" fill="none" stroke="#c9a35c" stroke-width="2"/>
  <rect width="800" height="450" fill="url(#li-lamp)"/>
</svg>`
  };
  return R[id] || R.study;
};

// ---------- Обложка: усадьба в метели ----------
ART.estate = `
<svg class="estate-svg" viewBox="0 0 900 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="es-sky" x2="0" y2="1"><stop stop-color="#070b10"/><stop offset=".6" stop-color="#1a2632"/><stop offset="1" stop-color="#55626a"/></linearGradient>
    <radialGradient id="es-moon"><stop stop-color="#efe8cf" stop-opacity=".7"/><stop offset="1" stop-color="#efe8cf" stop-opacity="0"/></radialGradient>
    <linearGradient id="es-fog" x2="0" y2="1"><stop stop-color="#9caeb3" stop-opacity="0"/><stop offset="1" stop-color="#d3dbd8" stop-opacity=".5"/></linearGradient>
  </defs>
  <rect width="900" height="520" fill="url(#es-sky)"/>
  <circle cx="680" cy="120" r="120" fill="url(#es-moon)"/><circle cx="680" cy="120" r="34" fill="#e8e3cc" opacity=".85"/>
  <path d="M0 290 120 230l90 40 120-90 90 60 100-70 120 90 110-60 150 70v250H0Z" fill="#141e27" opacity=".9"/>
  <path d="M0 380 160 300l120 50 120-110 120 90 100-40 140 90 140-60v200H0Z" fill="#0d151b"/>
  <!-- утёс и дом -->
  <path d="M330 380l40-60 40 20 30-40 40 20 40-30 50 30 30 60v150H330Z" fill="#080d11"/>
  <path d="M400 300h170v90H400Z" fill="#11181d"/><path d="M386 304l99-64 99 64Z" fill="#0b1115"/>
  <path d="M420 250h20v-40h22v40" fill="#0b1115"/><path d="M520 262h18v-50h16v62" fill="#0b1115"/>
  <g class="windows" fill="#e8b860"><rect x="418" y="318" width="16" height="22"/><rect x="448" y="318" width="16" height="22" opacity=".25"/><rect x="478" y="318" width="16" height="22"/><rect x="508" y="318" width="16" height="22" opacity=".3"/><rect x="538" y="318" width="16" height="22" class="flick"/><rect x="430" y="352" width="18" height="26" opacity=".3"/><rect x="520" y="352" width="18" height="26"/></g>
  <path d="M0 470c150-30 300-10 450-20s300 10 450-10v80H0Z" fill="#d6dedb" opacity=".55"/>
  <rect width="900" height="520" fill="url(#es-fog)"/>
</svg>`;
