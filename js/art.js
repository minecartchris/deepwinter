/* ============================================================
   DEEPWINTER — drawn art (inline SVG, no image files, no emoji).
   GLYPH: card pictures and UI icons, 64×64, two tones taken from
          CSS: currentColor (light) and --g2 (shade).
   FIG:   the miner and every enemy, 160×160, feet at y = 150.
   ============================================================ */
const A = 'fill="currentColor"', B = 'fill="var(--g2)"';
const LINE = 'fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"';

const PICK = `<path ${B} d="M29 17h6l1 42h-8z"/><path ${A} d="M4 27C14 11 24 8 32 8s18 3 28 19c-10-7-18-9-28-9s-18 2-28 9z"/>`;
const SHIELD = `<path ${A} d="M32 5l23 8v17c0 15-10 24-23 30C19 54 9 45 9 30V13z"/><path ${B} d="M32 12l16 6v13c0 11-7 17-16 22z"/>`;
const FLAKE = `<g ${LINE}><path d="M32 6v52M9.500 19l45 26M54.500 19l-45 26"/><path d="M25 10l7 7 7-7M25 54l7-7 7 7M10 28l9-3-2-9M54 36l-9 3 2 9M54 28l-9-3 2-9M10 36l9 3-2 9"/></g>`;
const BOLT = `<path ${A} d="M37 3L12 36h15l-5 25 27-35H33z"/>`;
const FLAME = `<path ${A} d="M33 4c3 12 17 17 17 34 0 13-8 22-18 22S14 51 14 39c0-9 5-13 8-20 3 4 4 7 4 10 5-6 8-14 7-25z"/><path ${B} d="M33 31c2 7 8 9 8 17 0 6-4 10-9 10s-9-4-9-10c0-7 8-9 10-17z"/>`;
const HEART = `<path ${A} d="M32 58C12 43 5 34 5 23 5 14 12 8 19 8c6 0 10 3 13 8 3-5 7-8 13-8 7 0 14 6 14 15 0 11-7 20-27 35z"/>`;
const DROP = (x, y, s) => `<path ${A} transform="translate(${x} ${y}) scale(${s})" d="M0-14C6-5 9 0 9 6A9 9 0 0 1-9 6C-9 0-6-5 0-14z"/>`;

const GLYPH = {
  /* cards */
  pick: PICK,
  heavypick: `<path ${B} d="M28 14h8l2 46H26z"/><path ${A} d="M1 32C8 13 20 5 32 5s24 8 31 27C52 24 43 21 32 21S12 24 1 32z"/><path ${B} d="M24 7h16v14H24z"/>`,
  barbpick: `${PICK}<path ${A} d="M8 40l9 4-8 6zM56 38l-9 4 8 6zM20 52l8 1-5 8z"/>`,
  pact: `<g transform="translate(7 2) scale(.78)">${HEART}</g><path fill="var(--g2)" d="M37 12L20 36h11l-5 24 22-31H37z"/>`,
  thorns: `<path ${A} d="M32 14l14 5v13c0 10-6 15-14 19-8-4-14-9-14-19V19z"/><path ${B} d="M32 1l5 10H27zM4 16l12 2-5 9zM60 16l-12 2 5 9zM3 42l12-5 1 11zM61 42l-12-5-1 11zM32 63l5-9H27z"/>`,
  feast: `<path ${B} d="M4 34h56c0 14-10 22-18 24H22C14 56 4 48 4 34z"/><path ${A} d="M2 30h60v6H2z"/><g transform="translate(17 0) scale(.46)">${HEART}</g>`,
  echo: `<path ${B} d="M10 6h30v42H10z"/><path ${A} d="M24 16h30v42H24z"/><path fill="var(--g2)" d="M41 24L30 40h8l-3 12 13-17h-8z"/>`,
  snowball: `<circle cx="38" cy="36" r="20" ${A}/><path ${B} d="M38 16a20 20 0 0 1 0 40c9-6 13-12 13-20S47 21 38 16z"/><path ${LINE} d="M4 20h12M2 34h11M6 48h12"/>`,
  potion: `<path fill="#d9c39a" d="M23 3h18v9H23z"/><path fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" d="M26 13v11L10 48c-4 7 0 13 7 13h30c7 0 11-6 7-13L38 24V13"/><path ${B} d="M19 40h26l6 10c2 4 0 8-4 8H17c-4 0-6-4-4-8z"/>`,
  moss: `<path ${B} d="M4 60c0-14 12-20 28-20s28 6 28 20z"/><path ${LINE} d="M18 42V26M32 40V16M46 42V28"/><circle cx="18" cy="22" r="7" ${A}/><circle cx="32" cy="11" r="8" ${A}/><circle cx="46" cy="24" r="7" ${A}/>${DROP(12, 54, .5)}${DROP(33, 54, .5)}${DROP(52, 54, .5)}`,
  roots: `<path ${LINE} stroke-width="6" d="M32 4v22M32 26C28 40 12 38 8 58M32 26c4 14 20 12 24 32M32 26c-2 14-10 22-8 34M32 26c2 14 10 22 8 34"/><path ${B} d="M20 4h24l-6 14H26z"/>`,
  venompick: `${PICK}${DROP(12, 46, 1)}${DROP(52, 42, .75)}`,
  shield: SHIELD,
  ironshield: `${SHIELD}<g ${LINE}><path d="M32 6v52M10 28h44"/></g>`,
  wall: `<path ${A} d="M4 16h26v13H4zM34 16h26v13H34zM4 48h26v11H4zM34 48h26v11H34z"/><path ${B} d="M4 32h12v13H4zM20 32h24v13H20zM48 32h12v13H48z"/><path ${A} d="M4 7h12v6H4zM26 7h12v6H26zM48 7h12v6H48z"/>`,
  dynamite: `<path ${B} d="M12 24h12v36H12zM40 24h12v36H40z"/><path ${A} d="M25 20h14v40H25z"/><path ${A} d="M10 36h44v7H10z"/><path ${LINE} d="M32 19c0-9 6-10 12-10"/><path ${A} d="M50 1l2 6 6 1-5 4 1 6-5-3-6 2 3-6-3-5 6 1z"/>`,
  lantern: `<path ${LINE} d="M22 15c0-13 20-13 20 0"/><path ${A} d="M18 15h28v7H18zM15 53h34v7H15z"/><path ${B} d="M20 24h24v27H20z"/><path ${A} d="M32 28c1 6 7 8 7 14a7 7 0 0 1-14 0c0-6 6-8 7-14z"/>`,
  spike: `<path ${A} d="M32 2l12 34-12 26-12-26z"/><path ${B} d="M32 2l12 34-12 26z"/><path ${A} d="M12 28l7 17-6 15-7-14zM52 28l6 18-7 14-6-15z"/>`,
  wind: `<g ${LINE}><path d="M5 23h32c11 0 11-15 1-15-5 0-7 3-7 6M5 34h45c12 0 12 16 1 16-5 0-7-3-7-6M5 45h22c9 0 9 13 1 13-4 0-6-2-6-5"/></g>`,
  rocks: `<path ${A} d="M4 58l6-18 16-4 9 12-3 10z"/><path ${B} d="M34 58l4-14 13-3 9 9v8z"/><path ${A} d="M24 4l15 4 3 14-12 7-13-8z"/><path ${B} d="M46 21l10 3 1 10-9 3-7-7z"/>`,
  flake: FLAKE,
  shieldwind: `<g transform="translate(16 0) scale(.74)">${SHIELD}</g><g ${LINE}><path d="M3 44h24M8 53h36M3 62h22"/></g>`,
  coal: `<path ${B} d="M8 48l8-20 17-9 18 10 7 19-13 11H18z"/><path ${A} d="M22 40l9-10 6 8 9 2-7 6 1 8-9-5-9 3 3-7z"/>`,
  frosthand: `<path ${B} d="M14 60V38l-7-9 5-4 8 7V13h7v17h3V7h7v23h3V11h7v21h3V19h7v24c0 8-5 12-8 17z"/><path ${LINE} d="M33 38v16M26 42l14 8M40 42l-14 8"/>`,
  shatter: `<path ${A} d="M28 3L9 26l17 7z"/><path ${B} d="M34 3l20 21-21 10z"/><path ${A} d="M8 33l17 7-1 20z"/><path ${B} d="M56 31L32 41l3 20z"/>`,
  bolts: `<g transform="translate(-9 8) scale(.68)">${BOLT}</g><g transform="translate(12 -2) scale(.82)">${BOLT}</g><g transform="translate(32 14) scale(.62)">${BOLT}</g>`,
  bolt: BOLT,
  flame: FLAME,
  cloud: `<path ${B} d="M14 32a11 11 0 0 1 3-20 15 15 0 0 1 28-2 12 12 0 0 1 6 22z"/><path ${A} d="M10 42a9 9 0 0 1 6-16 13 13 0 0 1 25-1 10 10 0 0 1 11 17z"/>${DROP(18, 53, .62)}${DROP(33, 55, .62)}${DROP(47, 53, .62)}`,
  blast: `<path ${A} d="M32 1l7 15 15-9-6 16 15 4-14 9 10 14-17-2-3 15-9-13-12 11 1-17-17-1 13-11L3 20l17 1z"/><path ${B} d="M32 20l4 8 9-1-6 7 4 8-9-2-6 7-1-9-9-3 8-5z"/>`,
  target: `<circle cx="32" cy="32" r="21" ${LINE}/><circle cx="32" cy="32" r="8" ${A}/><path ${LINE} d="M32 3v14M32 47v14M3 32h14M47 32h14"/>`,
  hammer: `<path ${B} d="M27 26h9l2 35H25z"/><path ${A} d="M8 7h36l12 6v10l-12 6H8z"/><path ${B} d="M8 7h9v22H8z"/>`,
  slash: `<path ${A} d="M8 9c22 5 38 20 45 46C38 38 25 24 8 9z"/><path ${B} d="M25 3c18 7 29 20 34 38C49 27 39 14 25 3z"/><path ${B} d="M3 27c15 5 27 16 33 34C25 48 15 38 3 27z"/>`,
  whet: `<path ${A} d="M54 3l6 6-32 36-12 2 3-12z"/><path ${B} d="M4 48h38v12H4z"/><path ${LINE} d="M46 34l8 3M43 41l7 6"/>`,
  horn: `<path ${A} d="M4 26l10-3C30 21 42 14 52 5l7 37c-13-5-26-6-41-3L7 41z"/><path ${B} d="M14 23c16-2 28-9 38-18l4 18c-14 1-26 5-40 9z"/><path ${B} d="M17 40l10-1 4 19H21z"/>`,
  mend: `<path ${A} d="M24 6h16v18h18v16H40v18H24V40H6V24h18z"/><path ${B} d="M32 6h8v18h18v8H32z"/>`,
  siphon: `<g transform="translate(9 0) scale(.72)">${HEART}</g><path ${LINE} d="M14 46c0 16 36 16 36 0M43 50l7-6 6 8"/>`,
  scythe: `<path ${B} d="M41 8l7 3-22 52-7-3z"/><path ${A} d="M48 11C30-1 12 5 2 27c13-11 26-13 41-5z"/>`,
  drain: `${HEART}<path ${B} d="M20 26h7l3 16 3-9 4-7h7L33 51z"/>`,
  mountain: `<path ${B} d="M2 58L25 12l13 22 7-10 17 34z"/><path ${A} d="M25 12l11 19-7-3-5 6-5-5-5 4z"/><path ${A} d="M8 60c8-14 20-3 25-10 7-8 18-2 23 10z"/>`,
  claw: `<path ${A} d="M12 4c2 19 1 36-5 54 12-16 15-35 5-54zM30 2c3 21 2 40-5 60 13-18 17-40 5-60zM48 4c2 19 1 36-5 54 13-16 16-35 5-54z"/>`,

  /* ui */
  sword: `<path ${A} d="M57 4L54 19 28 45l-9-9L45 10z"/><path ${B} d="M10 33l21 21-5 5-9-9-9 10-5-5 10-9-8-8z"/>`,
  heart: HEART,
  gem: `<path ${A} d="M14 9h36l12 17-30 33L2 26z"/><path ${B} d="M32 9h18l12 17-30 33z"/>`,
  ore: `<path ${A} d="M8 40l10-22 20-10 18 16-5 24-23 9z"/><path ${B} d="M38 8l18 16-5 24-23 9 4-26z"/>`,
  cards: `<path ${B} d="M8 12l26-5 8 42-26 5z"/><path ${A} d="M24 16h30v42H24z"/>`,
  skull: `<path ${A} d="M32 4c16 0 26 10 26 25 0 8-4 14-10 17v13H16V46C10 43 6 37 6 29 6 14 16 4 32 4z"/><path fill="#0a1020" d="M14 28a7 7 0 1 0 14 0 7 7 0 1 0-14 0zM36 28a7 7 0 1 0 14 0 7 7 0 1 0-14 0zM32 37l5 9H27zM25 52h3v7h-3zM36 52h3v7h-3z"/>`,
  crown: `<path ${A} d="M6 16l14 13L32 6l12 23 14-13-5 32H11z"/><path ${B} d="M11 51h42v8H11z"/>`,
  unknown: `<path ${LINE} stroke-width="8" d="M20 22c0-17 26-17 26 0 0 11-13 10-13 21"/><circle cx="33" cy="56" r="5" ${A}/>`,
  shaft: `<path ${A} d="M4 60L32 6l28 54H46V44c0-18-28-18-28 0v16z"/>`,
  stairs: `<path ${A} d="M4 8h15v13h14v13h14v13h13v12H4z"/>`,
  up: `<path ${A} d="M32 5l23 25H41v29H23V30H9z"/>`,
  ladder: `<path ${A} d="M14 3h7v58h-7zM43 3h7v58h-7z"/><path ${B} d="M21 12h22v6H21zM21 26h22v6H21zM21 40h22v6H21z"/>`,
  satchel: `<path ${LINE} d="M20 20c0-18 24-18 24 0"/><path ${A} d="M8 20h48v40H8z"/><path ${B} d="M8 20h48v16L32 44 8 36z"/><path ${A} d="M27 36h10v14H27z"/>`,
  gear: `<path ${A} d="M27 3h10l2 8 6 3 8-4 6 8-6 6 1 7 7 4-3 9-8-1-5 5 1 8-9 3-5-7h-6l-5 7-9-3 1-8-5-5-8 1-3-9 7-4 1-7-6-6 6-8 8 4 6-3z"/><circle cx="32" cy="32" r="10" fill="#21160c"/>`,
  coin: `<circle cx="32" cy="32" r="27" ${A}/><circle cx="32" cy="32" r="20" ${B}/><path ${A} d="M32 17l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z"/>`,
  trash: `<path ${A} d="M12 20h40l-4 40H16z"/><path ${B} d="M8 10h16V4h16v6h16v7H8zM23 27h5l1 26h-5zM36 27h5l-1 26h-5z"/>`,
  sound: `<path ${A} d="M4 23h13L33 8v48L17 41H4z"/><path ${LINE} d="M42 22c6 5 6 15 0 20M49 13c12 9 12 29 0 38"/>`,
  mute: `<path ${A} d="M4 23h13L33 8v48L17 41H4z"/><path ${LINE} d="M42 23l17 18M59 23L42 41"/>`,
  down: `<path ${A} d="M32 59L9 34h14V5h18v29h14z"/>`,
};
function glyph(name, cls) {
  return `<svg class="glyph ${cls || ''}" viewBox="0 0 64 64" aria-hidden="true">${GLYPH[name] || GLYPH.unknown}</svg>`;
}

/* which picture each card shows */
const CARD_ART = {
  pick_swing: 'pick', brace: 'shield', dynamite: 'dynamite', lantern_oil: 'lantern', ice_spike: 'spike',
  deep_breath: 'wind', heavy_pick: 'heavypick', iron_brace: 'ironshield', cave_in: 'rocks', frost_nova: 'flake',
  second_wind: 'shieldwind', warm_coal: 'coal', frostbite: 'frosthand', shatter: 'shatter', overcharge: 'bolts',
  kindling: 'flame', venom_pick: 'venompick', toxic_cloud: 'cloud', detonate: 'blast', expose: 'target',
  bash: 'hammer', hamstring: 'slash', sharpen: 'whet', war_cry: 'horn', mend: 'mend', siphon: 'siphon',
  barbed_pick: 'barbpick', leech_moss: 'moss', hungry_roots: 'roots',
  snowball: 'snowball', blood_pact: 'pact', thorn_coat: 'thorns', feast: 'feast', echo: 'echo',
  surge: 'bolt', reap: 'scythe', bulwark: 'wall', lifedrain: 'drain', avalanche: 'mountain', rampage: 'claw',
};

/* ---------- figures ---------- */
const eyes = (x1, x2, y, r, c) => `<circle cx="${x1}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${c}"/>`;
const ICE = '#a9dcff', MID = '#5f86c4', LOW = '#38538a', INK = '#1a2746', GLOW = '#ffd569', RED = '#ff6b6b';

const FIG = {
  miner: `
    <path fill="#8a5a33" d="M128 34h8l-6 92h-8z"/><path fill="#c9d6ea" d="M106 46c12-22 40-24 52-2-16-9-36-8-52 2z"/>
    <path fill="#2b2233" d="M56 122h19v28H50c0-6 2-9 6-10zM83 122h19v18c4 1 6 4 6 10H83z"/>
    <path fill="#b8622d" d="M50 78c4-12 54-12 60 0l6 50H44z"/><path fill="#8f4720" d="M80 70c16 0 28 2 30 8l6 50H80z"/>
    <path fill="#5a2f1a" d="M46 112h68l1 8H45z"/><path fill="#ffd569" d="M74 110h12v12H74z"/>
    <path fill="#e9c39b" d="M60 42h42v20c0 12-10 18-21 18S60 74 60 62z"/><path fill="#7a4526" d="M60 60c14 5 28 5 42 0v6c0 12-10 20-21 20S60 78 60 66z"/>
    <circle cx="87" cy="53" r="3" fill="#1a1420"/><circle cx="98" cy="53" r="3" fill="#1a1420"/>
    <path fill="#e8a93c" d="M54 44c0-32 54-32 54 0l6 4H50z"/><path fill="#b97f22" d="M50 43h64v6H50z"/>
    <circle cx="97" cy="29" r="9" fill="#fff3c4"/><circle cx="97" cy="29" r="5" fill="#fff"/>
    <path fill="#8f4720" d="M108 80c10 4 18 12 24 22l-8 8c-6-6-12-10-18-12z"/><circle cx="127" cy="105" r="7" fill="#e9c39b"/>
    <path fill="#b8622d" d="M50 80c-12 6-20 20-20 34l10 2c2-10 8-18 16-22z"/>
    <path fill="none" stroke="#c9d6ea" stroke-width="3" d="M26 119c0-10 16-10 16 0"/><path fill="#c9d6ea" d="M22 118h24v5H22zM22 142h24v5H22z"/><path fill="#ffd569" d="M25 123h18v19H25z"/>`,
  frost_sprite: `
    <path fill="${MID}" d="M80 20l16 34 36-10-20 32 26 26-37 1-6 37-15-26-15 26-6-37-37-1 26-26-20-32 36 10z"/>
    <path fill="${ICE}" d="M80 42l11 20 22-2-11 18 11 18-22-1-11 19-11-19-22 1 11-18-11-18 22 2z"/>
    ${eyes(71, 89, 76, 5, INK)}<path fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" d="M72 90c5 4 11 4 16 0"/>`,
  icicle_bat: `
    <path fill="${LOW}" d="M66 66C44 34 22 32 2 44c12 6 12 18 10 34 10-8 18-6 24 4 6-7 14-7 20 2zM94 66c22-32 44-34 64-22-12 6-12 18-10 34-10-8-18-6-24 4-6-7-14-7-20 2z"/>
    <path fill="${MID}" d="M58 44l10 12h24l10-12 2 34c0 18-10 30-24 30S56 96 56 78z"/>
    ${eyes(70, 90, 74, 5, GLOW)}<path fill="#eaf6ff" d="M68 90h8l-4 16zM84 90h8l-4 16z"/><path fill="${ICE}" d="M10 78l6 20 4-22zM150 78l-6 20-4-22z"/>`,
  snow_wisp: `
    <path fill="${LOW}" d="M80 26c36 0 50 30 40 56-8 22-30 24-30 40 0 14 12 16 20 14-10 14-44 16-44-12 0-18-20-22-26-42-8-28 6-56 40-56z"/>
    <path fill="${ICE}" d="M80 40c22 0 34 18 28 38-6 16-26 22-34 16 14 0 20-12 14-22-6-8-20-4-18 8-20-14-12-40 10-40z"/>
    ${eyes(72, 94, 60, 6, INK)}`,
  blizzard_hound: `
    <path fill="${LOW}" d="M96 82l46-10 12-22 2 34-16 22-4 44h-14l-4-34-28 2z"/>
    <path fill="${MID}" d="M30 66l4-32 18 18 20 2 24 24 14 14-6 30-8 28H82l2-26-18-4-4 30H48l-2-40-20-8-20 4 2-16z"/>
    <path fill="${ICE}" d="M52 52l20 2 24 24 14 14-14-4-10 8-10-14-14 6z"/>
    <circle cx="38" cy="66" r="5" fill="${GLOW}"/><path fill="#eaf6ff" d="M12 90h8l-3 9zM24 90h7l-3 9z"/><path fill="${INK}" d="M4 76h9v8H5z"/>`,
  pebble_golem: `
    <path fill="${LOW}" d="M44 114l30 2-4 34H36zM86 116l30-2 8 36H90z"/>
    <path fill="${MID}" d="M42 58l36-10 42 10 8 38-18 24H54L34 96z"/><path fill="${LOW}" d="M84 48l36 10 8 38-18 24H84z"/>
    <path fill="${MID}" d="M8 78l22-16 12 18-6 36-22 6zM152 78l-22-16-12 18 6 36 22 6z"/>
    <path fill="#7da2da" d="M56 24l24-8 26 10 4 26-28 10-28-10z"/>${eyes(70, 92, 40, 5, GLOW)}
    <path fill="none" stroke="${ICE}" stroke-width="3" d="M60 74l14 12-8 16M100 70l-6 14 12 10"/>`,
  frost_hexer: `
    <path fill="#6b4a34" d="M126 40h6v110h-6z"/><path fill="${ICE}" d="M129 14l12 18-12 18-12-18z"/>
    <path fill="${LOW}" d="M80 52c26 0 36 40 44 98H34c8-58 20-98 46-98z"/><path fill="${MID}" d="M80 52c-26 0-38 40-46 98h38z"/>
    <path fill="${INK}" d="M58 58h44v18c0 12-10 18-22 18s-22-6-22-18z"/>${eyes(71, 90, 72, 5, ICE)}
    <path fill="#7da2da" d="M80 4l28 46 14 8H38l14-8z"/><path fill="${LOW}" d="M80 4l28 46 14 8H80z"/>
    <path fill="${MID}" d="M106 88l24-4 2 14-24 6z"/>`,
  venom_spider: `
    <g fill="none" stroke="${LOW}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"><path d="M58 92L30 62 8 96M56 102L24 86 6 128M58 112l-28 6-10 32M66 120l-16 14-4 16M102 92l28-30 22 34M104 102l32-16 18 42M102 112l28 6 10 32M94 120l16 14 4 16"/></g>
    <ellipse cx="80" cy="80" rx="34" ry="32" fill="${MID}"/><path fill="#9fe08a" d="M80 54l10 14-10 14-10-14z"/>
    <ellipse cx="80" cy="116" rx="22" ry="18" fill="#7da2da"/>${eyes(72, 88, 112, 5, RED)}${eyes(62, 98, 108, 3, RED)}
    <path fill="#eaf6ff" d="M70 128h7l-2 14zM83 128h7l-5 14z"/>`,
  ice_wraith: `
    <path fill="${LOW}" d="M80 14c34 0 44 34 44 66l8 58-20-14-14 24-18-20-18 20-14-24-20 14 8-58c0-32 10-66 44-66z"/>
    <path fill="${MID}" d="M80 14c-34 0-44 34-44 66l-8 58 20-14 14 24 18-20z"/>
    <path fill="${INK}" d="M54 48c4-18 48-18 52 0 2 22-10 40-26 40S52 70 54 48z"/>
    <path fill="${ICE}" d="M60 52l16 8-12 8zM100 52l-16 8 12 8z"/><path fill="${ICE}" d="M34 84L10 70l4 18-10 6 14 8 18-4zM126 84l24-14-4 18 10 6-14 8-18-4z"/>`,
  frost_troll: `
    <path fill="#6b4a34" d="M136 26l18-10 6 34-18 60-10-4z"/>
    <path fill="${LOW}" d="M44 108h32v42H36zM84 108h32l8 42H84z"/>
    <path fill="${MID}" d="M36 62c12-20 76-20 88 0l8 40-20 20H48L28 102z"/><path fill="#7da2da" d="M58 82c8-8 36-8 44 0v32H58z"/>
    <path fill="${MID}" d="M38 66L14 86l-4 40 16 2 6-28 14-14zM122 66l22 18-2 24-14 2-4-16-12-12z"/>
    <path fill="#7da2da" d="M52 28c10-16 46-16 56 0l2 30c-12 14-48 14-60 0z"/><path fill="#eaf6ff" d="M50 30L34 8l28 12zM110 30l16-22-28 12zM62 62l6-16 6 16zM86 62l6-16 6 16z"/>
    <path fill="${INK}" d="M56 32l20 6v8H58zM104 32l-20 6v8h18z"/>${eyes(68, 92, 41, 4, RED)}`,
  yeti: `
    <path fill="#8ba9d6" d="M42 112h32v38H32zM86 112h32l10 38H86z"/>
    <path fill="#c4d9f2" d="M34 58l16-20 60 0 16 20 8 50-14 6-4 12-14-6-10 10-12-10-12 10-10-10-14 6-4-12-14-6z"/>
    <path fill="#8ba9d6" d="M36 60L10 84 2 130l12-4 4 8 10-6 6-28 12-16zM124 60l26 24 8 46-12-4-4 8-10-6-6-28-12-16z"/>
    <path fill="#c4d9f2" d="M52 20l10 4 18-12 18 12 10-4 6 38-14 10H60L46 58z"/><path fill="${LOW}" d="M58 34h44l2 22-10 10H66L56 56z"/>
    ${eyes(70, 90, 43, 5, GLOW)}<path fill="#eaf6ff" d="M66 54h28v6l-5 6-4-6-5 6-5-6-4 6-5-6z"/>`,
  hoarfrost_warden: `
    <path fill="${LOW}" d="M52 112h24v38H46zM86 112h24l6 38H86z"/>
    <path fill="${MID}" d="M44 58h74l6 48-14 14H52l-12-14z"/><path fill="${LOW}" d="M82 58h36l6 48-14 14H82z"/>
    <path fill="#7da2da" d="M30 50l24-8 10 24-30 8zM132 50l-24-8-10 24 30 8z"/>
    <path fill="#c4d9f2" d="M56 26c4-20 48-20 52 0l2 32-14 8H68l-14-8z"/><path fill="${INK}" d="M60 36h44v10H88l-2 16h-8l-2-16H60z"/>${eyes(70, 94, 41, 4, RED)}
    <path fill="${ICE}" d="M54 22L42 0l22 12zM110 22l12-22-22 12zM76 8l6-14 6 14z"/>
    <path fill="#c4d9f2" d="M4 66l30-8 30 8v32c0 22-14 36-30 44C18 134 4 120 4 98z"/><path fill="${MID}" d="M12 72l22-6v66C22 124 12 114 12 98z"/><path fill="${ICE}" d="M34 78l8 16-8 18-8-18z"/>
    <path fill="#c4d9f2" d="M140 18l8 10v70h-14V28z"/><path fill="#6b4a34" d="M128 98h26v7h-26zM137 105h8v20h-8z"/>`,
  frozen_titan: `
    <path fill="${LOW}" d="M40 112l34 4-2 34H28zM88 116l34-4 10 38H88z"/>
    <path fill="${MID}" d="M30 58l46-14 56 14 8 34-18 30H42L20 94z"/><path fill="${LOW}" d="M84 46l48 12 8 34-18 30H84z"/>
    <path fill="#7da2da" d="M2 70l26-18 14 20-8 26-4 34-24 2zM158 70l-26-18-14 20 8 26 4 34 24 2z"/>
    <path fill="#c4d9f2" d="M52 14h56l6 44-14 14H60L46 58z"/><path fill="#8ba9d6" d="M80 14h28l6 44-14 14H80z"/>
    <path fill="${INK}" d="M54 30h22v10H56zM84 30h22l-2 10H84zM74 42h12v14H74zM62 62h36v4H62z"/>${eyes(66, 95, 35, 4, ICE)}
    <path fill="${ICE}" d="M24 56l4-30 12 22zM136 56l-4-30-12 22zM80 82l14 14-14 18-14-18z"/>`,
  blizzard_serpent: `
    <path fill="none" stroke="${LOW}" stroke-width="30" stroke-linecap="round" d="M136 136C96 150 34 146 36 116s72-14 78-46"/>
    <path fill="none" stroke="${MID}" stroke-width="22" stroke-linecap="round" d="M136 134C96 146 36 142 38 116s72-12 78-46"/>
    <path fill="none" stroke="${ICE}" stroke-width="6" stroke-dasharray="4 12" stroke-linecap="round" d="M136 134C96 146 36 142 38 116s72-12 78-46"/>
    <path fill="${ICE}" d="M126 40l26-14-10 24 14 6-18 10zM112 26l6-26 12 24z"/>
    <path fill="#7da2da" d="M132 46c0 24-22 32-44 30L46 64l-8-12 30-20c26-14 64-14 64 14z"/><path fill="${MID}" d="M46 64l42 12c22 2 44-6 44-30-14 16-50 20-94 6z"/>
    <circle cx="90" cy="40" r="7" fill="${GLOW}"/><path fill="${INK}" d="M89 34h3v13h-3z"/><path fill="#eaf6ff" d="M48 64h9l-3 16zM64 69h9l-3 16z"/>`,
};

/* the Warden without its shield, for its second phase */
FIG.hoarfrost_warden_rage = FIG.hoarfrost_warden.split('\n').map(l => l.indexOf('M4 66l30-8') < 0 ? l
  : `<path fill="${MID}" d="M36 62L14 82l-4 36 14 6 10-26 14-12z"/><circle cx="18" cy="124" r="11" fill="#c4d9f2"/>`).join('\n');

/* ---------- things on the surface (same 160×160 box) ---------- */
Object.assign(FIG, {
  mine: `<path fill="#6d7f9b" d="M0 150L22 70 60 30l44-14 36 40 20 94z"/><path fill="#e6eefa" d="M22 70l38-40 44-14 36 40-18 4-16-14-14 14-18-12-14 18-16-6z"/>
    <path fill="#0d0906" d="M42 150V84h76v66z"/><path fill="#4a2a10" d="M50 150v-52h60v52z"/><path fill="#0d0906" d="M62 150v-36h36v36z"/>
    <path fill="#8a5a33" d="M34 76h14v74H34zM112 76h14v74h-14z"/><path fill="#a87242" d="M26 66h108v16H26z"/><path fill="#c9d6ea" d="M58 124h4v26h-4zM98 124h4v26h-4z"/><path fill="#6e4726" d="M52 132h56v5H52zM50 144h60v5H50z"/>
    <circle cx="80" cy="92" r="7" fill="#ffd569"/><path fill="#c9d6ea" d="M78 80h4v7h-4z"/>`,
  shop: `<path fill="#5a3a20" d="M112 20h16v40h-16z"/><path fill="#e6eefa" d="M109 14h22v9h-22z"/><path fill="#7c5027" d="M20 74h120v76H20z"/><path fill="#5f3c1c" d="M20 90h120v4H20zM20 108h120v4H20zM20 126h120v4H20zM20 144h120v6H20z"/>
    <path fill="#4a2c14" d="M4 80L80 22l76 58z"/><path fill="#e6eefa" d="M4 80L80 22l76 58-14 2-12-12-14 8-16-14-20 10-18-10-16 14-14-8-14 12z"/>
    <path fill="#3a2210" d="M90 98h28v52H90z"/><circle cx="112" cy="126" r="3" fill="#ffd569"/><path fill="#ffd569" d="M36 96h38v28H36z"/><path fill="#3a2210" d="M53 96h4v28h-4zM36 108h38v4H36z"/>`,
  fire: `<path fill="#5a3a20" d="M20 136l112-22 4 14-112 22zM28 114l112 22-4 14-112-22z"/><path fill="#ff8a2b" d="M82 18c6 32 40 42 36 76-3 22-20 32-38 32s-34-10-38-32c-3-22 14-30 20-50 10 8 12 14 12 22 8-14 10-30 8-48z"/><path fill="#ffd569" d="M80 66c6 18 20 22 18 38-1 12-9 18-18 18s-17-6-18-18c-1-14 12-20 18-38z"/>`,
  trader: `<path fill="#6e4726" d="M104 44h34v96h-34z"/><path fill="#a87242" d="M100 38h42v16h-42zM100 84h42v8h-42z"/><path fill="#c0392b" d="M106 58h12v20h-12z"/><path fill="#6fc3f7" d="M122 62h10v16h-10z"/>
    <path fill="#3d5a3a" d="M70 28c26 0 36 26 38 60l8 62H26l8-62c2-34 10-60 36-60z"/><path fill="#2c4229" d="M72 28c24 0 34 26 36 60l8 62H78c8-40 6-90-6-122z"/>
    <path fill="#1a120b" d="M48 52c4-20 42-20 46 0 2 20-8 30-23 30S46 72 48 52z"/><circle cx="63" cy="58" r="4" fill="#ffd569"/><circle cx="80" cy="58" r="4" fill="#ffd569"/><path fill="#b9a98c" d="M56 70h31c0 16-6 26-16 34-10-8-15-18-15-34z"/>
    <path fill="#4b6e47" d="M34 92l-10 28 20 8 10-22z"/><circle cx="34" cy="126" r="8" fill="#e9c39b"/><circle cx="26" cy="118" r="7" fill="#ffd35a"/>`,
  d_lantern: `<path fill="#4a3018" d="M74 50h10v100H74z"/><path fill="none" stroke="#4a3018" stroke-width="8" d="M79 54c0-22 34-22 34 0"/><path fill="#33261a" d="M98 56h30v8H98zM98 104h30v8H98z"/><path fill="#ffd569" d="M101 64h24v40h-24z"/><path fill="#fff3c4" d="M108 72h10v24h-10z"/>`,
  d_torch: `<path fill="#6e4726" d="M70 74h20l-6 76h-8z"/><path fill="#33261a" d="M64 70h32v14H64z"/><path fill="#ff8a2b" d="M80 6c4 22 26 28 22 50-2 14-12 18-22 18s-20-4-22-18c-2-14 10-20 12-32 6 4 8 8 8 14 4-10 4-20 2-32z"/><path fill="#ffd569" d="M80 38c4 12 12 14 10 24-1 7-5 10-10 10s-9-3-10-10c-1-9 7-12 10-24z"/>`,
  d_crate: `<path fill="#a87242" d="M26 46h108v104H26z"/><path fill="#6e4726" d="M26 46h108v14H26zM26 136h108v14H26zM26 46h14v104H26zM120 46h14v104h-14zM40 126l70-66h10v10l-70 66H40z"/><path fill="#e6eefa" d="M22 40h116v10l-16 4-20-4-24 5-26-5-20 5-10-5z"/>`,
  d_tree: `<path fill="#5a3a20" d="M70 124h20v26H70z"/><path fill="#1f4a3c" d="M80 72l50 58H30zM80 40l42 52H38zM80 6l34 48H46z"/><path fill="#173a30" d="M80 72l50 58H80zM80 40l42 52H80zM80 6l34 48H80z"/><path fill="#e6eefa" d="M80 6l18 26-10-4-8 8-8-8-10 4zM62 62l-24 30 14-3 8 5 8-10zM98 62l24 30-14-3-8 5-8-10zM56 98l-26 32 16-3 8 5 8-10zM104 98l26 32-16-3-8 5-8-10z"/>`,
  d_igloo: `<path fill="#dfe9f7" d="M8 150c0-60 32-94 72-94s72 34 72 94z"/><path fill="none" stroke="#9db3cf" stroke-width="4" d="M16 118h128M32 86h96M60 60v26M100 60v26M46 86v32M112 86v32M80 86v20M28 118v32M132 118v32"/><path fill="#b9cce4" d="M48 150v-18c0-34 64-34 64 0v18z"/><path fill="#1a130d" d="M58 150v-16c0-22 44-22 44 0v16z"/>`,
  d_snowman: `<circle cx="80" cy="118" r="34" fill="#dfe9f7"/><circle cx="80" cy="66" r="24" fill="#eef4fc"/><path fill="#b9cce4" d="M80 84c26 0 34 20 34 34s-12 34-34 34c18-8 24-20 24-34s-6-28-24-34z"/><path fill="#c0392b" d="M56 80h48v10H56zM90 88h10v26H90z"/><path fill="#33261a" d="M52 40h56v8H52zM62 12h36v30H62z"/><circle cx="72" cy="62" r="3"/><circle cx="88" cy="62" r="3"/><path fill="#ff9a46" d="M80 68l24 6-24 4z"/><circle cx="80" cy="112" r="3"/><circle cx="80" cy="126" r="3"/>`,
  d_rock: `<path fill="#6d7f9b" d="M18 150l10-50 38-32 48 8 30 38-4 36z"/><path fill="#526482" d="M114 76l30 38-4 36H92l6-40z"/><path fill="#e6eefa" d="M28 100l38-32 48 8 14 18-24-6-18 10-20-12-18 16z"/>`,
  d_flag: `<path fill="#6e4726" d="M46 14h9v136h-9z"/><path fill="#c0392b" d="M55 20c26-12 40 14 70 2v46c-30 12-44-14-70-2z"/><path fill="#8f2a20" d="M92 26c10 2 20 2 33-4v46c-13 6-23 6-33 4z"/>`,
  d_bush: `<path fill="#2c5a3e" d="M14 150c-8-26 10-44 26-40 4-28 46-34 58-8 26-8 46 16 42 48z"/><path fill="#e6eefa" d="M40 110c4-28 46-34 58-8 20-6 36 6 41 24-14-10-28-12-40-4-14-14-32-12-44 0-10-8-24-6-34 6 2-10 10-18 19-18z"/><g fill="#c0392b"><circle cx="50" cy="134" r="6"/><circle cx="82" cy="126" r="6"/><circle cx="112" cy="138" r="6"/></g>`,
  d_sign: `<path fill="#6e4726" d="M74 60h12v90H74z"/><path fill="#a87242" d="M20 36h104l20 22-20 22H20z"/><path fill="#6e4726" d="M34 48h64v5H34zM34 62h48v5H34z"/><path fill="#e6eefa" d="M18 30h108l4 8-24 3-22-3-26 4-24-4-16 3z"/>`,
});
function figure(key) {
  return `<svg class="figure" viewBox="0 -8 160 166" aria-hidden="true">${FIG[key] || FIG.frost_sprite}</svg>`;
}
