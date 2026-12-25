(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const V3 = THREE.Vector3;
const D2R = Math.PI / 180;
const KEY = 'kota-cad-v2', SKEY = 'kota-cad-settings', BKEY = 'kota-cad-blobs';
const fmt = (n, d = 2) => { const s = (Math.round(n * 10 ** d) / 10 ** d + 0).toString(); return s; };
const EN = () => !!(window.I18N && I18N.lang === 'en');
const fmtc = (n, d = 2) => (EN() ? fmt(n, d) : fmt(n, d).replace('.', ','));
const parseNum = s => parseFloat(String(s).trim().replace(',', '.'));
const clone = o => JSON.parse(JSON.stringify(o));
const v3 = a => new V3(a[0], a[1], a[2]);

/* ================= icons ================= */
const ICONS = {
  spring: '<path class="b" d="M6 3h12v2H6zM6 19h12v2H6z"/><path d="M6 3h12M6 21h12M7 5l10 2.5L7 10l10 2.5L7 15l10 2.5L7 19"/>',
  buckle: '<path class="b" d="M3 7h7l2 2v6l-2 2H3z"/><path d="M3 7h7l2 2v6l-2 2H3zM5 10h4v4H5"/><path class="b2" d="M21 8h-4l-5 2v4l5 2h4z"/><path d="M21 8h-4l-5 2v4l5 2h4zM12.5 11.2 15 12l-2.5.8"/>',
  articulate: '<path class="p" d="M2.5 14.5 7 11l4.5 3.5L16 11l5.5 3.5-2 3L16 15l-4.5 3.5L7 15l-2.5 2.5z" opacity=".6"/><circle cx="7" cy="13" r="2.4"/><circle cx="12" cy="16.2" r="2.4"/><circle cx="17" cy="13" r="2.4"/><path d="M3 15.5 4.8 14M9.2 14.3l.6 1M14.3 15.2l.6-1M19.2 14 21 15.5"/>',
  blob: '<circle class="p" cx="9" cy="14" r="5.5"/><circle class="p" cx="15.5" cy="8.5" r="4.5"/><path d="M4.4 17.2A5.5 5.5 0 0 1 8.2 8.6c.8-.1 1.6-.4 2.2-1A4.5 4.5 0 1 1 17 13c-.6.5-.9 1.3-1 2.1a5.5 5.5 0 0 1-11.6 2.1z"/>',
  skin: '<path class="p" d="M12 3.5a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2zM9.5 10h5l1 5h-2l-.5 5.5h-2L10.5 15h-2z" opacity=".8"/><path d="M12 8.7V15M12 11l-5 2.5M12 11l5 2.5M12 15l-3 5.5M12 15l3 5.5"/><circle cx="12" cy="6.1" r="2.6"/>',
  sweep: '<path class="p" d="M4 18c0-6 4-11 10-12" style="fill:none;stroke:var(--org);stroke-width:5;opacity:.45"/><path d="M4 18c0-6 4-11 10-12"/><ellipse cx="4" cy="18.5" rx="2.6" ry="1.4"/><ellipse cx="15.5" cy="6" rx="1.4" ry="2.6"/>',
  loft: '<path class="p" d="M5 19h14l-3-12H8z" opacity=".6"/><rect x="4" y="18" width="16" height="2.5" rx="1"/><ellipse cx="12" cy="6" rx="4" ry="1.6"/><path d="M4 19 8 6M20 19 16 6"/>',
  deform: '<path class="p" d="M8 3h8c0 4-4 5-4 9s4 5 4 9H8c0-4 4-5 4-9S8 7 8 3z" opacity=".55"/><path d="M8 3h8c0 4-4 5-4 9s4 5 4 9H8c0-4 4-5 4-9S8 7 8 3z"/>',
  lattice: '<path class="p" d="M6 7c3-2 9-2 12 0v10c-3 2-9 2-12 0z" opacity=".5"/><path d="M4 4h16v16H4zM12 4v16M4 12h16" stroke-dasharray="2 1.6"/><circle cx="4" cy="4" r="1.4"/><circle cx="20" cy="4" r="1.4"/><circle cx="4" cy="20" r="1.4"/><circle cx="20" cy="20" r="1.4"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>',
  softmove: '<path class="p" d="M3 19c4 0 5-9 9-9s5 9 9 9z" opacity=".55"/><path d="M3 19c4 0 5-9 9-9s5 9 9 9"/><path d="M12 9V3M9.5 5.5 12 3l2.5 2.5"/>',
  subdiv: '<rect x="3.5" y="3.5" width="17" height="17" rx="1" stroke-dasharray="2 1.6"/><path class="p" d="M12 4c5 0 8 3 8 8s-3 8-8 8-8-3-8-8 3-8 8-8z" opacity=".55"/><path d="M12 4c5 0 8 3 8 8s-3 8-8 8-8-3-8-8 3-8 8-8z"/>',
  sculpt: '<path class="p" d="M4 20c0-5 3-9 8-9s8 4 8 9z" opacity=".55"/><path d="M4 20c0-5 3-9 8-9s8 4 8 9z"/><path d="m14 3 5 5-6 6-3 1 1-3z"/>',
  remesh: '<path class="p" d="M4 12 12 4l8 8-8 8z" opacity=".5"/><path d="M4 12 12 4l8 8-8 8zM8 8l8 8M16 8l-8 8M4 12h16M12 4v16"/>',
  hollow: '<path class="p" d="M12 3c5 0 8 4 8 9s-3 9-8 9-8-4-8-9 3-9 8-9zM12 6.5c-3 0-5 2.5-5 5.5s2 5.5 5 5.5 5-2.5 5-5.5-2-5.5-5-5.5z" fill-rule="evenodd" opacity=".6"/><path d="M12 3c5 0 8 4 8 9s-3 9-8 9-8-4-8-9 3-9 8-9z"/><path d="M12 6.5c-3 0-5 2.5-5 5.5s2 5.5 5 5.5 5-2.5 5-5.5-2-5.5-5-5.5z" stroke-dasharray="2 1.6"/>',
  flatbase: '<path class="p" d="M7 17c-2-2-3-5-2-8 1-4 5-6 8-5s6 4 6 8-1 4-3 5z" opacity=".55"/><path d="M7 17c-2-2-3-5-2-8 1-4 5-6 8-5s6 4 6 8-1 4-3 5"/><path d="M3 17.5h18M4 21h16" style="stroke-width:2"/>',
  skvaz: '<path d="M4 18 18 4"/><path d="M8 20 20 8" style="stroke:var(--orange)"/><path d="M3 9h5M3 9v5" />',
  kh: '<path d="M4 12h16" style="stroke-width:2"/><path d="M4 9v6M20 9v6"/>', kv: '<path d="M12 4v16" style="stroke-width:2"/><path d="M9 4h6M9 20h6"/>',
  kpar: '<path d="M5 17 15 5M9 19 19 7" style="stroke-width:2"/>', kperp: '<path d="M5 19h14M8 19V5" style="stroke-width:2"/><path d="M8 15h4v4"/>',
  keq: '<path d="M4 8h16M4 16h16" style="stroke-width:2"/>', kconc: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" class="o"/>',
  kcoin: '<path d="M3 20 12 12 21 18"/><circle cx="12" cy="12" r="2.5" class="o"/>', ktan: '<circle cx="11" cy="13" r="6"/><path d="M3 7h18" style="stroke-width:2"/>',
  kfix: '<path d="M12 3v14M7 8h10M5 14a7 7 0 0 0 14 0"/>', kdel: '<path d="M5 17 15 5" style="stroke-width:2"/><path d="M14 14l6 6M20 14l-6 6" style="stroke:var(--danger)"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5v.6"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>',
  motion: '<path class="p" d="M4 14h7v6H4z" opacity=".55"/><path d="M4 14h7v6H4zM11 17h3"/><path d="M14 17l6-9" style="stroke:var(--orange);stroke-width:2"/><path d="M17 4a8 8 0 0 1 4 6" stroke-dasharray="2 1.6"/>',
  print: '<path class="p" d="M5 9h14v6H5z" opacity=".55"/><path d="M7 9V4h10v5M5 9h14v6H5zM8 15v5h8v-5"/>',
  slicer: '<path class="p" d="M4 6h16v3H4zM4 11h16v3H4zM4 16h16v3H4z" opacity=".55"/><path d="M4 6h16M4 11h16M4 16h16"/><path d="M17 2l4 4-4 4" style="stroke:var(--orange);stroke-width:2"/>',
  orient: '<path class="p" d="M3 19h18v2H3z"/><path d="M7 17 12 7l5 10zM12 7V3M9.5 4.5 12 2l2.5 2.5"/>',
  puzzle: '<path class="p" d="M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z" opacity=".55"/><path d="M3 3h18v18H3zM12 3v18M3 12h18"/><path d="M10 6.5h4l-.8 2h-2.4zM6.5 10v4l2-.8v-2.4z" style="fill:var(--orange)"/>',
  pegsplit: '<path class="p" d="M5 3h14v7H5zM5 14h14v7H5z" opacity=".55"/><path d="M5 3h14v7H5zM5 14h14v7H5z"/><path d="M10.5 10v4M13.5 10v4" style="stroke:var(--orange);stroke-width:2"/>',
  printcheck: '<path class="p" d="M4 20 9 9h6l5 11z" opacity=".45"/><path d="M4 20 9 9h6l5 11zM9 9V4h6v5"/><path d="M15 9l5 11" style="stroke:var(--danger);stroke-width:2.2"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  undo: '<path d="M9 6 4 11l5 5M4 11h10a5 5 0 0 1 0 10h-3"/>',
  redo: '<path d="M15 6l5 5-5 5M20 11H10a5 5 0 0 0 0 10h3"/>',
  chev: '<path d="m7 10 5 5 5-5"/>',
  chevr: '<path d="m10 7 5 5-5 5"/>',
  home: '<path d="M4 11 12 4l8 7M6.5 9.5V20h11V9.5"/>',
  fit: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/><rect x="8.5" y="8.5" width="7" height="7" rx="1"/>',
  persp: '<path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>',
  style: '<path class="b" d="M12 3 20 7.5v9L12 21l-8-4.5v-9z"/><path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>',
  grid: '<path d="M4 4v16M10 4v16M16 4v16M4 4h16M4 10h16M4 16h16M20 4v16M4 20h16"/>',
  snap: '<path d="M4 4v16M12 4v16M20 4v16M4 4h16M4 12h16M4 20h16" opacity=".5"/><circle class="b2" cx="12" cy="12" r="3"/>',
  esnap: '<path d="M4 20 4 6M4 20h14" /><path d="M9 15l9-9" opacity=".5"/><circle class="b2" cx="4" cy="20" r="2.6"/><circle class="b2" cx="13.5" cy="10.5" r="2.2"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  eyeoff: '<path d="M2.5 12S6 5.5 12 5.5c1.5 0 2.9.4 4.1 1M21.5 12S18 18.5 12 18.5c-1.5 0-2.9-.4-4.1-1M4 4l16 16"/>',
  doc: '<path class="b" d="M6 3h8l4 4v14H6z"/><path d="M6 3h8l4 4v14H6zM14 3v4h4"/>',
  folder: '<path d="M3 6.5h6l2 2h10V19H3z"/>',
  origin: '<path d="M12 12V3M12 12l8 5M12 12l-8 5"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>',
  bodyi: '<path class="b" d="M12 4 19 8v8l-7 4-7-4V8z"/><path d="M12 4 19 8v8l-7 4-7-4V8zM5 8l7 4 7-4M12 12v8"/>',
  sketchi: '<rect class="o" x="4" y="6" width="16" height="12" rx="1" opacity=".55"/><rect x="4" y="6" width="16" height="12" rx="1"/>',
  sketch: '<rect class="o" x="3" y="9" width="12" height="11" rx="1" opacity=".5"/><rect x="3" y="9" width="12" height="11" rx="1"/><path class="o" d="m11 14 8.6-8.6a1.7 1.7 0 0 1 2.4 2.4L13.4 16.4 10.5 17z"/>',
  extrude: '<path class="o" d="M3.5 18.5 9 15h11.5L15 18.5z"/><path class="b" d="M9 6.5h11.5v8.5H9zM3.5 10 9 6.5v8.5L3.5 18.5z"/><path d="M3.5 10 9 6.5h11.5L15 10zM3.5 10v8.5H15V10M15 18.5 20.5 15V6.5"/><path d="M12 9V2.5M9.8 4.7 12 2.5l2.2 2.2"/>',
  box: '<path class="b" d="M12 3 20 7.5v9L12 21l-8-4.5v-9z"/><path class="b2" d="M12 12 20 7.5v9L12 21z"/><path d="M12 3 20 7.5v9L12 21l-8-4.5v-9zM4 7.5 12 12l8-4.5M12 12v9"/>',
  cylinder: '<path class="b" d="M5 6v12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6z"/><ellipse class="b2" cx="12" cy="6" rx="7" ry="2.8"/><ellipse cx="12" cy="6" rx="7" ry="2.8"/><path d="M5 6v12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6"/>',
  sphere: '<circle class="b" cx="12" cy="12" r="8.5"/><path class="b2" d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5c-2.5 1.6-5.4 2.2-8.5 2.2" opacity=".7"/><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12c0 1.8 3.8 3.2 8.5 3.2s8.5-1.4 8.5-3.2"/>',
  cone: '<path class="b" d="M12 3 5 17.5c0 1.7 3.1 3 7 3s7-1.3 7-3z"/><path d="M12 3 5 17.5M12 3l7 14.5"/><ellipse cx="12" cy="17.5" rx="7" ry="3"/>',
  torus: '<ellipse class="b" cx="12" cy="12" rx="9.5" ry="6"/><ellipse cx="12" cy="12" rx="9.5" ry="6"/><path class="b2" d="M7.5 11.8c1.2-1.2 2.8-1.8 4.5-1.8s3.3.6 4.5 1.8c-1.2 1-2.8 1.5-4.5 1.5s-3.3-.5-4.5-1.5z" style="fill:var(--panel)"/><path d="M7.5 11.8c1.2-1.2 2.8-1.8 4.5-1.8s3.3.6 4.5 1.8c-1.2 1-2.8 1.5-4.5 1.5s-3.3-.5-4.5-1.5z"/>',
  fillet: '<path class="b" d="M4 20V9h6a5 5 0 0 0 5 5h5v6z"/><path d="M4 20V9h6a5 5 0 0 0 5 5h5v6z"/><path class="o" d="M10 9a5 5 0 0 0 5 5" style="fill:none;stroke:var(--orange);stroke-width:2.4"/><path d="M10 9V4h10v10" stroke-dasharray="2 2" opacity=".6"/>',
  chamfer: '<path class="b" d="M4 20V9h6l5 5h5v6z"/><path d="M4 20V9h6l5 5h5v6z"/><path d="M10 9l5 5" style="stroke:var(--orange);stroke-width:2.4"/><path d="M10 9V4h10v10" stroke-dasharray="2 2" opacity=".6"/>',
  splitbody: '<path class="b" d="M4 8 12 4l8 4v8l-8 4-8-4z" opacity=".55"/><path d="M4 8 12 4l8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8"/><path d="M2 13.5 12 9l10 4.5" stroke-dasharray="2.2 1.6"/>',
  curvecut: '<path class="b" d="M4 8 12 4l8 4v8l-8 4-8-4z" opacity=".55"/><path d="M4 8 12 4l8 4v8l-8 4-8-4z"/><path d="M2 14l3-3 3 3 4-5 3 3 3-3 4 2" stroke-dasharray="2.2 1.6"/><circle cx="5" cy="11" r="1.1"/><circle cx="12" cy="9" r="1.1"/><circle cx="18" cy="11" r="1.1"/>',
  ribs: '<rect class="b" x="5" y="3" width="14" height="18" rx="2" opacity=".35"/><path d="M5 3h14v18H5z"/><path d="M8 3v18M12 3v18M16 3v18" style="stroke:var(--orange)"/>',
  bendface: '<path class="b" d="M3 5h9a8 8 0 0 1 8 8v8h-5v-8a3 3 0 0 0-3-3H3z" opacity=".55"/><path d="M3 5h9a8 8 0 0 1 8 8v8h-5v-8a3 3 0 0 0-3-3H3z"/>',
  combine: '<rect class="b" x="3" y="7" width="11" height="11" rx="1"/><circle class="b2" cx="15" cy="10" r="6" opacity=".85"/><rect x="3" y="7" width="11" height="11" rx="1"/><circle cx="15" cy="10" r="6"/>',
  move: '<path d="M12 3v18M3 12h18M12 3 9.5 5.5M12 3l2.5 2.5M12 21l-2.5-2.5M12 21l2.5-2.5M3 12l2.5-2.5M3 12l2.5 2.5M21 12l-2.5-2.5M21 12l-2.5 2.5"/><rect class="b" x="9" y="9" width="6" height="6" rx="1"/>',
  del: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/><path class="r" d="M10 11v6M14 11v6" style="stroke:var(--danger)"/>',
  line: '<path d="M4 19 10 7l10 4"/><rect x="2.5" y="17.5" width="3" height="3" style="fill:var(--panel)"/><rect x="8.5" y="5.5" width="3" height="3" style="fill:var(--panel)"/><rect x="18.5" y="9.5" width="3" height="3" style="fill:var(--panel)"/>',
  rect: '<rect class="o" x="4" y="6" width="16" height="12" opacity=".35"/><rect x="4" y="6" width="16" height="12"/><rect x="2.5" y="4.5" width="3" height="3" style="fill:var(--panel)"/><rect x="18.5" y="16.5" width="3" height="3" style="fill:var(--panel)"/>',
  circle: '<circle class="o" cx="12" cy="12" r="8" opacity=".35"/><circle cx="12" cy="12" r="8"/><path d="M12 12l5.6-5.6"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/>',
  skdel: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
  finish: '<circle class="g" cx="12" cy="12" r="9" opacity=".2"/><circle cx="12" cy="12" r="9" style="stroke:var(--ok)"/><path d="m7.5 12.5 3 3 6-6.5" style="stroke:var(--ok);stroke-width:2.2"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  sktrim: '<circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6"/><path class="o" d="M12 7.2a6 6 0 0 1 0 9.6" style="stroke:var(--orange)"/>',
  sktext: '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
  text3d: '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
  skoffset: '<rect x="7" y="7" width="10" height="10" rx="1"/><rect x="3" y="3" width="18" height="18" rx="3" style="stroke:var(--orange)" stroke-dasharray="3 2"/>',
  sksegtrim: '<circle cx="10" cy="13" r="6"/><path d="M12 4h9v9h-5"/><path class="o" d="M13.5 7.5 16 10" stroke-dasharray="2 2" style="stroke:var(--orange)"/><path d="M3 21 8 16M8 21 3 16" style="stroke:var(--orange)"/>',
  skmirror: '<path d="M12 2v20" stroke-dasharray="2 2" style="stroke:var(--orange)"/><path d="M9 7 3 17h6z"/><path d="M15 7l6 10h-6z" stroke-dasharray="2 1.5"/>',
  skjoin: '<path d="M4 6c3-2 6 2 9 0"/><path d="M4 18c3 2 6-2 9 0"/><path d="M13 6 18 12 13 18M4 6v12" stroke-dasharray="2 2" style="stroke:var(--orange)"/>',
  skcons: '<path d="M3 20 21 4" stroke-dasharray="3 2.5"/><circle cx="3.5" cy="19.5" r="1.6"/><circle cx="20.5" cy="4.5" r="1.6"/>',
  skdup: '<rect x="8" y="8" width="12" height="12" rx="1.5"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',
  bolt: '<path class="b" d="M7 3h10l2 3.5-2 3.5H7L5 6.5z"/><path d="M9.5 10v11h5V10"/><path d="M9.5 13l5 1.5M9.5 16l5 1.5M9.5 19l5 1.5"/>',
  nut: '<path class="b" d="M7.5 4h9l4.5 8-4.5 8h-9L3 12z"/><circle cx="12" cy="12" r="3.6"/>',
  latch: '<path class="b" d="M3 3h18v8H3z"/><path d="M3 3h18v8H3zM3 13h18v8H3z"/><path class="o" d="M14 7h3v9.5l-2 1.5" style="stroke:var(--orange)"/><path d="M13 16.5h5"/>',
  hinge: '<path class="b" d="M2 6h7.5v12H2z"/><path d="M2 6h7.5v12H2zM14.5 6H22v12h-7.5z"/><rect x="9.5" y="4" width="5" height="5" rx="1.2"/><rect x="9.5" y="15" width="5" height="5" rx="1.2"/><rect class="o" x="9.5" y="9.5" width="5" height="5" rx="1.2" style="stroke:var(--orange)"/><path d="M12 3v18" stroke-dasharray="1.6 1.6"/>',
  thauto: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" style="fill:currentColor;stroke:none"/>',
  thlight: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
  thskin: '<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.6-.8 1.3-1.7-.4-1 .2-2.3 1.6-2.3H17a4 4 0 0 0 4-4c0-5.5-4-10-9-10z"/><circle cx="7.5" cy="11" r="1.3" class="o"/><circle cx="10.5" cy="7" r="1.3" class="b2"/><circle cx="15.5" cy="7.5" r="1.3" class="g"/>',
  thdark: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.1 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.1-3.6-8.5s1.2-6.2 3.6-8.5z"/>',
  tfirst: '<path d="M6 5v14M18 5l-9 7 9 7z"/>',
  tprev: '<path d="M16 5l-9 7 9 7z"/>',
  tnext: '<path d="M8 5l9 7-9 7z"/>',
  tlast: '<path d="M18 5v14M6 5l9 7-9 7z"/>',
  facemode: '<path class="b" d="M4 9 12 5l8 4-8 4z"/><path d="M4 9 12 5l8 4-8 4zM4 9v7l8 4 8-4V9M12 13v7"/>',
  faceedit: '<path class="b" d="M4 12 12 8l8 4-8 4z"/><path d="M4 12 12 8l8 4-8 4zM4 12v5l8 4 8-4v-5M12 8V2.5M9.8 4.7 12 2.5l2.2 2.2"/>',
  mergefaces: '<path class="b" d="M4 9 12 5l8 4-8 4z"/><path d="M4 9 12 5l8 4-8 4zM4 9v7l8 4 8-4V9"/><path d="M9 9h6M13 7.5 15 9l-2 1.5"/>',
  splitface: '<path class="b" d="M4 9 12 5l8 4-8 4z"/><path d="M4 9 12 5l8 4-8 4zM4 9v7l8 4 8-4V9"/><path d="M8 7l8 4" stroke-dasharray="2 1.6"/>',
  shell: '<path d="M4 8 12 4l8 4v9l-8 4-8-4z"/><path class="o" d="M7 9.5 12 7l5 2.5v6L12 18l-5-2.5z" style="stroke:var(--orange)"/>',
  hole: '<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v10c0 1.7 3.1 3 7 3s7-1.3 7-3V7"/><ellipse class="o" cx="12" cy="7" rx="3" ry="1.3" style="stroke:var(--orange)"/><path d="M9 7.5v8M15 7.5v8" stroke-dasharray="2 2" style="stroke:var(--orange)"/>',
  pressface: '<path d="M4 14 12 10l8 4-8 4z"/><path class="b" d="M4 14 12 10l8 4-8 4z" opacity=".7"/><path d="M4 14v4l8 4 8-4v-4"/><path d="M12 9V2M9.5 4.5 12 2l2.5 2.5"/>',
  center: '<path d="M12 2v5M12 17v5M2 12h5M17 12h5"/><rect class="b" x="7" y="7" width="10" height="10" rx="1"/><rect x="7" y="7" width="10" height="10" rx="1"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>',
  selall: '<rect x="3" y="3" width="18" height="18" rx="2" stroke-dasharray="3 2"/><rect class="b" x="7" y="7" width="5" height="5"/><rect class="b2" x="13" y="12" width="5" height="5"/><rect x="7" y="7" width="5" height="5"/><rect x="13" y="12" width="5" height="5"/>',
  scale: '<rect class="b" x="3" y="11" width="10" height="10" rx="1"/><rect x="3" y="11" width="10" height="10" rx="1"/><path d="M8 11V4h12v12h-7" stroke-dasharray="2 2"/><path d="M13 11l6-6M14.5 5H19v4.5"/>',
  rpaint: '<path class="b" d="M5 11 11 5l7 7-6 6z"/><path d="M5 11 11 5l7 7-6 6zM9 3l3 3M18 12c1.5 2 2.5 3.4 2.5 4.5a2.5 2.5 0 0 1-5 0c0-1.1 1-2.5 2.5-4.5z"/><path class="o" d="M3 21h18v1.5H3z"/>',
  rface: '<path class="b" d="M3 9l9-5 9 5-9 5z"/><path d="M3 9l9-5 9 5-9 5zM3 9v7l9 5 9-5V9M12 14v7"/><path class="o" d="M12 14 3 9v7l9 5z" opacity=".7"/>',
  rscene: '<circle class="o" cx="12" cy="9" r="3.5"/><path d="M12 2v2M12 14v2M5 9H3M21 9h-2M7 4l1.4 1.4M17 4l-1.4 1.4M7 14l1.4-1.4M17 14l-1.4-1.4M3 20h18M6 22h12"/>',
  rturn: '<path class="b" d="M8 9h8v7H8z"/><path d="M8 9h8v7H8zM4 12a8 4 0 0 0 14 3M20 12a8 4 0 0 0-14-3M18 15l.5 2.5M18 15l2.4-.6"/>',
  rturnslow: '<circle class="b" cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/><path d="M12 12 8 8"/><path class="o" d="M12 12h.01" stroke-width="3"/>',
  rturnmid: '<circle class="b" cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/><path d="M12 12V5"/><path class="o" d="M12 12h.01" stroke-width="3"/>',
  rturnfast: '<circle class="b" cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/><path d="M12 12l4-5"/><path class="o" d="M12 12h.01" stroke-width="3"/>',
  rturnset: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle class="o" cx="16" cy="7" r="2"/><circle class="o" cx="10" cy="17" r="2"/>',
  rturnrev: '<path d="M20 12a8 8 0 1 1-3-6.2M17 2v4h-4"/>',
  rvideo: '<path class="b" d="M3 6h13v12H3z"/><path d="M3 6h13v12H3zM16 10l5-3v10l-5-3"/><path class="o" d="M8 9.5v5l4-2.5z"/>',
  rshot: '<path class="b" d="M3 7h4l2-3h6l2 3h4v13H3z"/><path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle class="o" cx="12" cy="13" r="3.8"/><circle cx="12" cy="13" r="3.8"/>',
  texture: '<path class="b" d="M6 5h12v14H6z"/><path d="M6 5h12v14H6z"/><circle cx="9" cy="8.5" r="1.3"/><circle cx="14.5" cy="8" r="1.6"/><circle cx="11.5" cy="12.5" r="1.5"/><circle cx="8.5" cy="16" r="1.2"/><circle cx="15" cy="15.5" r="1.4"/>',
  closure: '<path class="b" d="M6 11h12v9H6z"/><path d="M6 11h12v9H6z"/><path d="M5 6h14v4H5z"/><path d="M8 13.5h8" stroke-dasharray="2 2"/>',
  thread: '<path class="b" d="M8 4h8v16H8z"/><path d="M8 4h8v16H8z"/><path d="M8 7.5 16 6M8 11 16 9.5M8 14.5 16 13M8 18 16 16.5"/><path d="M5 4v16" stroke-dasharray="2 2" opacity=".6"/>',
  rotate: '<path class="b" d="M9 8.5 14 6l5 2.5v6L14 17l-5-2.5z"/><path d="M9 8.5 14 6l5 2.5v6L14 17l-5-2.5zM9 8.5l5 2.5 5-2.5M14 11v6"/><path d="M6.5 18.5A8.5 8.5 0 0 1 5 7"/><path d="M3 9l2-2.4 2.4 1.6"/>',
  revolve: '<path class="o" d="M13 4h4v15h-4z" opacity=".7"/><path d="M13 4h4v15h-4z"/><path d="M9 2v20" stroke-dasharray="2 2"/><path class="b" d="M5.5 8.5c-2 .8-2 6.2 0 7l1.2-1.8c-.9-1-.9-2.4 0-3.4z" opacity=".9"/><path d="M5.5 8.5c-2 .8-2 6.2 0 7M5.5 15.5l-.2-2.3 2.1.9"/>',
  mirror: '<path d="M12 2v20" stroke-dasharray="2 2"/><path class="b" d="M3 7h6v10H3z"/><path d="M3 7h6v10H3z"/><path class="b2" d="M15 7h6v10h-6z" opacity=".55"/><path d="M15 7h6v10h-6z" stroke-dasharray="2 1.5"/>',
  pattern: '<circle cx="12" cy="12" r="1.2" fill="currentColor"/><rect class="b" x="9.5" y="2.5" width="5" height="5" rx="1"/><rect class="b2" x="16.5" y="9.5" width="5" height="5" rx="1"/><rect class="b2" x="9.5" y="16.5" width="5" height="5" rx="1"/><rect class="b2" x="2.5" y="9.5" width="5" height="5" rx="1"/><rect x="9.5" y="2.5" width="5" height="5" rx="1"/><rect x="16.5" y="9.5" width="5" height="5" rx="1"/><rect x="9.5" y="16.5" width="5" height="5" rx="1"/><rect x="2.5" y="9.5" width="5" height="5" rx="1"/>',
  simulate: '<path class="b" d="M3 14h18v7H3z"/><path d="M3 14h18v7H3z"/><path class="o" d="M4 12 17 4.5" style="stroke:var(--orange)"/><path d="M20 3.5a8 8 0 0 1 1 7" stroke-dasharray="2 2"/><path d="m21.6 8.3-.6 2.4-2.2-1"/>',
  measure: '<path class="o" d="M3 15 15 3l6 6L9 21z" opacity=".55"/><path d="M3 15 15 3l6 6L9 21zM7 11l2 2M10 8l3 3M13 5l2 2M16 12l-2-2M10 14l-1-1"/>',
  import: '<path d="M12 3v11M8 10l4 4 4-4"/><path class="b" d="M4 15v5h16v-5" opacity=".6"/><path d="M4 15v5h16v-5"/>',
  ngon: '<path class="o" d="M12 3.5 19.4 7.8v8.4L12 20.5l-7.4-4.3V7.8z" opacity=".35"/><path d="M12 3.5 19.4 7.8v8.4L12 20.5l-7.4-4.3V7.8z"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
  spline: '<path d="M3 18c3-9 6-12 9-6s6 3 9-6"/><rect x="1.5" y="16.5" width="3" height="3" style="fill:var(--panel)"/><rect x="10.5" y="10.5" width="3" height="3" style="fill:var(--panel)"/><rect x="19.5" y="4.5" width="3" height="3" style="fill:var(--panel)"/>',
  ellipse: '<ellipse class="o" cx="12" cy="12" rx="9" ry="5.5" transform="rotate(-25 12 12)" opacity=".35"/><ellipse cx="12" cy="12" rx="9" ry="5.5" transform="rotate(-25 12 12)"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
  slot: '<path class="o" d="M7.5 8h9a4 4 0 0 1 0 8h-9a4 4 0 0 1 0-8z" opacity=".35"/><path d="M7.5 8h9a4 4 0 0 1 0 8h-9a4 4 0 0 1 0-8z"/><circle cx="7.5" cy="12" r="1" fill="currentColor"/><circle cx="16.5" cy="12" r="1" fill="currentColor"/>',
  skfillet: '<path d="M4 20V11a7 7 0 0 1 7-7h9"/><path d="M4 11V4h7" stroke-dasharray="2 2" opacity=".6"/><path d="M4 11a7 7 0 0 1 7-7" style="stroke:var(--orange);stroke-width:2.4"/>',
  skimport: '<rect class="o" x="3" y="11" width="10" height="9" rx="1" opacity=".4"/><rect x="3" y="11" width="10" height="9" rx="1"/><path d="M17 3v10M13.5 9.5 17 13l3.5-3.5"/>'
};
const svg = (name, size) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
const paintIcons = root => $$('[data-ic]', root).forEach(el => { el.innerHTML = svg(el.dataset.ic, +(el.dataset.s || 22)); });
paintIcons(document);

/* ================= renderer, cameras, controls ================= */
const vp = $('#vp');
let renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
catch (e) { const p = $('#prompt'); p.hidden = false; p.textContent = 'Tento prohlížeč nepodporuje WebGL, 3D pohled nelze zobrazit.'; return; }
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setClearColor(0x000000, 0);
renderer.domElement.className = 'scene';
renderer.domElement.tabIndex = 0;
vp.insertBefore(renderer.domElement, vp.firstChild);
const dom = renderer.domElement;
dom.addEventListener('contextmenu', e => e.preventDefault());
/* the app has its own right-click menus: keep the browser's menu away everywhere except in text fields
   (the app's menu opens under the pointer, so the browser's 'contextmenu' event lands on that menu, not on the canvas) */
document.addEventListener('contextmenu', e => { if (!(e.target.closest && e.target.closest('input, textarea, [contenteditable="true"]'))) e.preventDefault(); });

const scene = new THREE.Scene();
const persp = new THREE.PerspectiveCamera(30, 1, 0.5, 20000); persp.up.set(0, 0, 1);
const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, -20000, 20000); ortho.up.set(0, 0, 1);
let isOrtho = false, orthoH = 100;
const cam = () => (isOrtho ? ortho : persp);
persp.position.set(160, -200, 150);

const hemi = new THREE.HemisphereLight(0xffffff, 0x6f7987, 0.75); hemi.position.set(0, 0, 1); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 0.8); scene.add(sun, sun.target);

const controls = new THREE.OrbitControls(persp, dom);
controls.screenSpacePanning = true;
/* mouse: left drag rotates, middle or right drag pans, the wheel zooms; Shift + left drag selects with a rubber band */
controls.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.PAN, RIGHT: THREE.MOUSE.PAN };
controls.minDistance = 0.05; controls.maxDistance = 6000; controls.minZoom = 0.02; controls.maxZoom = 80;
controls.rotateSpeed = 0.8; controls.zoomSpeed = 1.1;
controls.target.set(0, 0, 10);
controls.update();

const transform = new THREE.TransformControls(persp, dom);
transform.addEventListener('dragging-changed', e => { if (!e.value && typeof cmdTick === 'function' && cmd) cmdTick(); });
transform.setSize(0.9);
transform.freeXY = true; /* the centre handle moves bodies in X and Y only (patched TransformControls) */
scene.add(transform);

const G = {
  grid: new THREE.Group(), origin: new THREE.Group(), bodies: new THREE.Group(), sketches: new THREE.Group(),
  planes: new THREE.Group(), overlay: new THREE.Group(), preview: new THREE.Group(), skwork: new THREE.Group()
};
Object.values(G).forEach(g => scene.add(g));
G.planes.visible = false;

/* theme tokens -> three colours */
const tok = {};
function readTokens() {
  const cs = getComputedStyle(document.documentElement);
  ['--accent', '--accent-hover', '--orange', '--danger', '--org', '--body', '--edge', '--sketch', '--grid', '--grid-major', '--cube', '--cube-ink', '--panel', '--line', '--muted', '--ok', '--ink']
    .forEach(n => { try { tok[n.slice(2)] = new THREE.Color(cs.getPropertyValue(n).trim() || '#888'); } catch (e) { tok[n.slice(2)] = new THREE.Color('#888'); } });
}
readTokens();
const css = c => '#' + c.getHexString();

function lineGeo(arr) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); return g; }
const noRay = o => { o.raycast = () => {}; return o; };

/* grid + origin */
/* the grid is drawn first and writes no depth, so bodies always cover it: seen from below, the bottom faces lying on
   the bed (z = 0) would otherwise show the grid lines through them */
const gridMinor = new THREE.LineBasicMaterial({ color: 0xcccccc, depthWrite: false });
const gridMajor = new THREE.LineBasicMaterial({ color: 0x999999, depthWrite: false });
(() => {
  const ext = 300, mi = [], ma = [];
  for (let i = -ext; i <= ext; i += 10) (i % 50 === 0 ? ma : mi).push(i, -ext, 0, i, ext, 0, -ext, i, 0, ext, i, 0);
  G.grid.add(noRay(new THREE.LineSegments(lineGeo(mi), gridMinor)), noRay(new THREE.LineSegments(lineGeo(ma), gridMajor)));
  G.grid.renderOrder = -2; G.grid.children.forEach(o => { o.renderOrder = -2; });
  /* X and Y axes across the whole grid (no Z axis line); the origin is a small circle */
  const ax = (a, b, c) => G.origin.add(noRay(new THREE.Line(lineGeo([...a, ...b]), new THREE.LineBasicMaterial({ color: c, depthWrite: false }))));
  ax([-ext, 0, 0.02], [ext, 0, 0.02], 0xe5484d); ax([0, -ext, 0.02], [0, ext, 0.02], 0x2f9e6a);
  const ring = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2; ring.push(Math.cos(a) * 2.5, Math.sin(a) * 2.5, 0.03); }
  G.origin.add(noRay(new THREE.Line(lineGeo(ring), new THREE.LineBasicMaterial({ color: 0xe2862c, depthWrite: false }))));
  G.origin.children.forEach(o => { o.renderOrder = -1; }); /* over the grid, under the bodies */
})();

/* origin planes for sketch placement */
const PLANE_DEFS = [['XY', 0x4f7ae0], ['XZ', 0x2f9e6a], ['YZ', 0xe5484d]];
const planeMeshes = PLANE_DEFS.map(([name, col]) => {
  const P = Engine.PLANES[name], s = 70;
  const g = new THREE.PlaneGeometry(s, s);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }));
  m.matrixAutoUpdate = false; m.matrix.copy(planeMatrix(P)).multiply(new THREE.Matrix4().makeTranslation(s / 2 + 4, s / 2 + 4, 0));
  const edge = noRay(new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({ color: col })));
  m.add(edge);
  m.userData = { plane: P, name, col };
  G.planes.add(m);
  return m;
});
function planeMatrix(P) { const m = new THREE.Matrix4(); m.makeBasis(v3(P.u), v3(P.v), v3(P.n)); m.setPosition(v3(P.o)); return m; }
const P3 = (P, x, y, z = 0) => new V3(P.o[0] + P.u[0] * x + P.v[0] * y + P.n[0] * z, P.o[1] + P.u[1] * x + P.v[1] * y + P.n[1] * z, P.o[2] + P.u[2] * x + P.v[2] * y + P.n[2] * z);
const P2 = (P, p) => { const d = [p.x - P.o[0], p.y - P.o[1], p.z - P.o[2]]; return [d[0] * P.u[0] + d[1] * P.u[1] + d[2] * P.u[2], d[0] * P.v[0] + d[1] * P.v[1] + d[2] * P.v[2]]; };
/* sketch plane on a body face: origin in the middle of the face (centre of its bounding box in the plane), so the grid
   and the sketch coordinates start at the face centre and not where the world origin projects onto the plane */
function facePlane(n, w, regionPolys) {
  const B = Engine.basisFromPlane(n, w), r = a => a.map(x => Math.round(x * 1e6) / 1e6);
  if (!regionPolys || !regionPolys.length) return { o: r(B.o), u: r(B.u), v: r(B.v), n: r(B.n) };
  let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
  for (const q of regionPolys) for (const p of q.v) { const d = K.vsub(p, B.o), a = K.vdot(d, B.u), b = K.vdot(d, B.v); u0 = Math.min(u0, a); u1 = Math.max(u1, a); v0 = Math.min(v0, b); v1 = Math.max(v1, b); }
  const r4 = x => Math.round(x * 1e4) / 1e4, cu = r4((u0 + u1) / 2), cv = r4((v0 + v1) / 2);
  const o = K.vadd(B.o, K.vadd(K.vmul(B.u, cu), K.vmul(B.v, cv)));
  return { o: o.map(x => Math.round(x * 1e4) / 1e4), u: r(B.u), v: r(B.v), n: r(B.n) };
}
function planeFromPoly(p) {
  const n = p.n, o = [n[0] * p.w, n[1] * p.w, n[2] * p.w];
  let u, v;
  if (Math.abs(n[2]) > 0.9) { u = K.vnorm(K.vsub([1, 0, 0], K.vmul(n, n[0]))); v = K.cross(n, u); }
  else { v = K.vnorm(K.vsub([0, 0, 1], K.vmul(n, n[2]))); u = K.cross(v, n); }
  const r = a => a.map(x => Math.round(x * 1e6) / 1e6);
  return { o: r(o), u: r(u), v: r(v), n: r(n) };
}

/* ================= settings, document, history ================= */
const settings = { snap: 1, gridSnap: true, edgeSnap: true, style: 'se', grid: true };
try { Object.assign(settings, JSON.parse(localStorage.getItem(SKEY)) || {}); } catch (e) {}
const saveSettings = () => { try { localStorage.setItem(SKEY, JSON.stringify(settings)); if (!syncQuiet) localStorage.setItem('skicacad-settings-t', String(Date.now())); } catch (e) {} syncNote(); };
/* the account sync (js/sync.js, only outside the claude.ai preview) is told about every change of the library or settings */
var syncHook = null, syncQuiet = false, syncState = { user: null, text: '', err: false }, syncFns = null;
function syncNote() { if (syncHook && !syncQuiet) { try { syncHook(); } catch (e) { /* ignore */ } } }

const XY = Engine.PLANES.XY;
function exampleDoc() {
  const edges = [[-40, -25], [40, -25], [40, 25], [-40, 25]].map(([x, y]) => ({ k: 'line', a: [x, y, 0], b: [x, y, 12] }));
  return {
    uid: newUid(), name: 'Držák s nábojem', seq: 8, vis: { f1: false, f3: false }, names: {},
    features: [
      { id: 'f1', type: 'sketch', name: 'Skica 1', plane: XY, ents: [{ t: 'rect', x: -40, y: -25, w: 80, h: 50 }, { t: 'circle', x: -25, y: 0, r: 5 }, { t: 'circle', x: 25, y: 0, r: 5 }] },
      { id: 'f2', type: 'extrude', sketch: 'f1', regions: [0], dist: 12, sym: false, op: 'new' },
      { id: 'f3', type: 'sketch', name: 'Skica 2', plane: { o: [0, 0, 12], u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] }, ents: [{ t: 'circle', x: 0, y: 0, r: 12 }, { t: 'circle', x: 0, y: 0, r: 6 }] },
      { id: 'f4', type: 'extrude', sketch: 'f3', regions: [0], dist: 18, sym: false, op: 'join' },
      { id: 'f5', type: 'extrude', sketch: 'f3', regions: [1], dist: -12, sym: false, op: 'cut' },
      { id: 'f6', type: 'fillet', body: 'f2', r: 8, edges },
      { id: 'f7', type: 'chamfer', body: 'f2', r: 1.5, edges: [{ k: 'circle', c: [0, 0, 30], r: 12, ax: [0, 0, 1] }] },
      { id: 'f8', type: 'fillet', body: 'f2', r: 2, edges: [{ k: 'circle', c: [0, 0, 12], r: 12, ax: [0, 0, 1] }] }
    ],
    marker: 8
  };
}
const newUid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const emptyDoc = () => ({ uid: newUid(), name: EN() ? 'Untitled' : 'Bez názvu', seq: 0, vis: {}, names: {}, features: [], marker: 0 });
function validDoc(d) {
  if (!d || !Array.isArray(d.features)) return null;
  const out = { uid: typeof d.uid === 'string' && /^[a-z0-9]{4,24}$/.test(d.uid) ? d.uid : newUid(), name: String(d.name || 'Bez názvu').slice(0, 60), seq: Number(d.seq) || 0, vis: (d.vis && typeof d.vis === 'object') ? d.vis : {},
    names: (d.names && typeof d.names === 'object') ? d.names : {}, features: d.features.filter(f => f && typeof f.id === 'string' && Engine.FEATURE_LABEL[f.type]).slice(0, 400) };
  out.marker = Math.max(0, Math.min(out.features.length, Number.isFinite(+d.marker) ? +d.marker : out.features.length));
  out.features.forEach(f => { const n = parseInt(f.id.replace(/\D/g, ''), 10); if (n > out.seq) out.seq = n; });
  return out;
}
/* local library of designs: index under LKEY, every design under its own key. Empty designs are never stored. */
const LKEY = 'skicacad-library', DKEY = uid => 'skicacad-doc-' + uid, TKEY = uid => 'skicacad-thumb-' + uid, LIB_MAX = 60;
const libThumb = uid => { try { return localStorage.getItem(TKEY(uid)); } catch (e) { return null; } };
function libList() { try { const l = JSON.parse(localStorage.getItem(LKEY)); return Array.isArray(l) ? l.filter(x => x && typeof x.uid === 'string') : []; } catch (e) { return []; } }
function libWrite(list) { try { localStorage.setItem(LKEY, JSON.stringify(list)); } catch (e) { /* ignore */ } }
function libGet(uid) { try { return validDoc(JSON.parse(localStorage.getItem(DKEY(uid)))); } catch (e) { return null; } }
function libDelete(uid) {
  libWrite(libList().filter(x => x.uid !== uid)); try { localStorage.removeItem(DKEY(uid)); localStorage.removeItem(TKEY(uid)); } catch (e) { /* ignore */ }
  /* remembered for the account sync, so the design is deleted on the other devices too */
  if (!syncQuiet) { try { const k = 'skicacad-deleted', a = JSON.parse(localStorage.getItem(k) || '[]'); if (!a.includes(uid)) a.push(uid); localStorage.setItem(k, JSON.stringify(a.slice(-300))); } catch (e) { /* ignore */ } }
  syncNote();
}
function libStore(d) {
  localStorage.setItem(DKEY(d.uid), JSON.stringify(d));
  const l = libList().filter(x => x.uid !== d.uid);
  l.unshift({ uid: d.uid, name: d.name, t: Date.now(), n: d.features.length });
  for (const x of l.splice(LIB_MAX)) { try { localStorage.removeItem(DKEY(x.uid)); localStorage.removeItem(TKEY(x.uid)); } catch (e) { /* ignore */ } }
  libWrite(l); syncNote();
}
/* one-time move of the old single autosaved design into the library */
try {
  const old = validDoc(JSON.parse(localStorage.getItem(KEY)));
  if (old && old.features.length && !libList().some(x => x.uid === old.uid)) libStore(old);
  localStorage.removeItem(KEY);
} catch (e) { /* ignore */ }

/* design names are unique in the library: a clash gets " (2)", " (3)", … */
function uniqueName(name, uid) {
  const key = x => String(x || '').trim().toLocaleLowerCase();
  const taken = new Set(libList().filter(x => x.uid !== uid).map(x => key(x.name)));
  const nm = String(name || '').trim() || (EN() ? 'Untitled' : 'Bez názvu');
  if (!taken.has(key(nm))) return nm;
  const base = nm.replace(/\s*\(\d+\)$/, '');
  for (let i = 2; i < 1000; i++) { const c = `${base} (${i})`; if (!taken.has(key(c))) return c; }
  return nm;
}
/* rename the open design if its name is taken; quiet while the name is being typed */
function ensureUniqueName(announce) {
  const nm = uniqueName(doc.name, doc.uid);
  if (nm === doc.name) return false;
  doc.name = nm; const el = $('#docname'); if (el) el.value = nm;
  if (announce) toast(`Návrh s tímto názvem už existuje, název změněn na „${nm}“.`);
  return true;
}
let doc = emptyDoc();
let hist = [], hi = -1, quotaWarned = false;
const saveDoc = () => {
  if (!doc.uid) doc.uid = newUid();
  if (!doc.features.length) return;
  if (document.activeElement !== $('#docname') && ensureUniqueName(false) && typeof renderBrowser === 'function') renderBrowser();
  scheduleThumb();
  try { libStore(doc); checkStorage(); } catch (e) { if (!quotaWarned) { quotaWarned = true; toast('Úložiště prohlížeče je plné. Zálohujte knihovnu (Soubor › Zálohovat knihovnu) a smažte staré návrhy (Soubor › Moje návrhy).'); } }
};
/* how full the browser storage for designs is: localStorage holds about 5 million characters per site */
const LS_QUOTA = 5e6;
function storageUsed() {
  let n = 0;
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^(skicacad|kota-cad)/.test(k)) n += k.length + (localStorage.getItem(k) || '').length; } } catch (e) { /* ignore */ }
  return n;
}
let storageWarnLevel = 0;
function checkStorage() {
  const r = storageUsed() / LS_QUOTA, lvl = r >= 0.95 ? 2 : r >= 0.8 ? 1 : 0;
  if (lvl > storageWarnLevel) toast(`Úložiště návrhů je zaplněné z ${Math.round(r * 100)} %. Zálohujte knihovnu (Soubor › Zálohovat knihovnu) a smažte staré návrhy (Soubor › Moje návrhy).`);
  storageWarnLevel = Math.max(storageWarnLevel, lvl);
}
const fmtMB = n => (n < 1e5 ? fmtc(Math.max(1, n / 1e3), 0) + ' kB' : fmtc(n / 1e6, 1) + ' MB');
function pushHist() {
  const s = JSON.stringify(doc);
  if (hist[hi] === s) return;
  hist = hist.slice(0, hi + 1); hist.push(s); if (hist.length > 120) hist.shift(); hi = hist.length - 1;
  updateUndo();
}
function updateUndo() {
  if (sk) { $('#undo').disabled = !(sk.hist && sk.hist.length) && !sk.draft; $('#redo').disabled = !(sk.fut && sk.fut.length); return; }
  if (cmd) { $('#undo').disabled = !(cmd._hist && cmd._hist.length); $('#redo').disabled = !(cmd._fut && cmd._fut.length); return; }
  $('#undo').disabled = hi <= 0; $('#redo').disabled = hi >= hist.length - 1;
}
function commit() { pushHist(); saveDoc(); refreshBusy(); }
function undo() { if (sk) { skUndo(); return; } if (cmd) { cmdUndo(); return; } if (hi > 0) { hi--; doc = JSON.parse(hist[hi]); afterDocSwap(); } }
function redo() { if (sk) { skRedo(); return; } if (cmd) { cmdRedo(); return; } if (hi < hist.length - 1) { hi++; doc = JSON.parse(hist[hi]); afterDocSwap(); } }
/* undo inside an open command (dialog): every finished change (a field, a choice, a click in the view, a manipulator drag)
   is a step. A step is the command's own plain settings plus the dialog values; heavy or live things (meshes, results,
   timers, the faces' polygons) are left out and recomputed after a step back. */
/* left out of the steps: results and other things the command works out by itself (often a moment later), which would
   otherwise count as a change of their own */
const CMD_SKIP = new Set(['tool', 'tools', 'result', 'timer', 'hideBody', 'hideBodies', 'info', 'highlight', 'scan', 'anim', 'clash', 'hgrp', 'handles', 'drag', 'hover', 'gizmoDrag', 'gdrag', 'err', 'editIndex',
  'prog', 'moved', 'clashIds', 'openMeshes', 'scanTok', 'ub', 'ok_', 'lastEv', 'downEv', 'startEv', 'dragging', 's0', 'settle', 'gapHinge', 'noted', 'done', 'isOpen', 'solve', 'valid']);
function cmdSnap(c) {
  const o = {};
  for (const k of Object.keys(c)) {
    if (k[0] === '_' || CMD_SKIP.has(k) || /^hover/.test(k)) continue; /* what is under the pointer is not a step */
    const v = c[k];
    if (typeof v === 'function' || v === undefined) continue;
    if (v instanceof Set) { const arr = [...v]; if (arr.every(x => x === null || ['string', 'number', 'boolean'].includes(typeof x))) o[k] = JSON.stringify({ __set: arr }); continue; }
    if (v && typeof v === 'object' && !Array.isArray(v) && Object.getPrototypeOf(v) !== Object.prototype) continue;
    /* only plain data: an object holding scene objects or vectors (an arrow, a manipulator) is the command's own drawing */
    let j; try { j = JSON.stringify(v, (key, x) => { if (x && typeof x === 'object' && !Array.isArray(x)) { const pr = Object.getPrototypeOf(x); if (pr !== Object.prototype && pr !== null) throw 0; } return x; }); } catch (e) { continue; }
    if (j === undefined || j.length > 60000) continue;
    o[k] = j;
  }
  const fv = {};
  if (dlg) for (const f of dlg.spec.fields) if (['num', 'xyz', 'opt', 'chk', 'seg', 'area', 'font', 'swatch'].includes(f.k)) { try { fv[f.id] = dlg.get(f.id); } catch (e) { /* skip */ } }
  return JSON.stringify({ o, fv });
}
function cmdCheckpoint() {
  const c = cmd; if (!c || sk || c._last === undefined) return;
  const s0 = cmdSnap(c);
  if (s0 !== c._last) { c._hist.push(c._last); if (c._hist.length > 100) c._hist.shift(); c._fut = []; c._last = s0; }
  updateUndo();
}
function cmdApply(c, snap) {
  const { o, fv } = JSON.parse(snap);
  for (const k in o) {
    const v = JSON.parse(o[k]), old = c[k];
    if (v && typeof v === 'object' && Array.isArray(v.__set)) { c[k] = new Set(v.__set); if (c.highlight === old) c.highlight = c[k]; }
    else c[k] = v;
  }
  if (dlg) for (const id in fv) { const f = dlg.spec.fields.find(x => x.id === id); if (!f) continue; const v = fv[id]; if (f.k === 'num' && !isFinite(v)) continue; dlg.set(id, v); }
  c._last = snap;
  /* let the command redraw from its restored settings: commands that keep a selection and a manipulator rebuild with recenter
     (Přesunout, Otočit, Měřítko), the others with their usual refresh */
  if (typeof c.restored === 'function') try { c.restored(); } catch (e) { /* skip */ }
  const fns = typeof c.recenter === 'function' ? ['recenter'] : ['layout', 'showLen', 'update', 'schedule'];
  for (const fn of fns) if (typeof c[fn] === 'function') { try { c[fn](); } catch (e) { /* the next step shows it */ } }
  if (typeof c.pose === 'function') try { c.pose(); } catch (e) { /* skip */ }
  requestRender(); updateUndo();
}
function cmdUndo() { const c = cmd; if (!c || !c._hist || !c._hist.length) return; cmdCheckpoint(); if (!c._hist.length) return; c._fut.push(c._last); cmdApply(c, c._hist.pop()); }
function cmdRedo() { const c = cmd; if (!c || !c._fut || !c._fut.length) return; c._hist.push(c._last); cmdApply(c, c._fut.pop()); }
const cmdTick = () => setTimeout(cmdCheckpoint, 0);
/* sketch history: its own undo stack while the sketch is open (whole sketch closes as one step in the model history).
   A snapshot is taken whenever the palette refreshes after a change; undo first takes back the point or shape being drawn. */
/* elements drawn while helper drawing is on become construction elements (same undo step as the drawing) */
function markCons(n0) {
  if (!sk || !sk.consMode || sk.f.ents.length <= n0) return;
  for (let i = n0; i < sk.f.ents.length; i++) sk.f.ents[i].cons = true;
  sk.lastJSON = skJSON(); renderPalette(); redrawSketch();
}
function toggleCons() {
  if (!sk) return;
  const e = sk.f.ents[sk.selEnt], si = skSel();
  if (!sk.tool && e) {
    const on = !e.cons; for (const i of si) { const x = sk.f.ents[i]; if (on) x.cons = true; else delete x.cons; }
    toast(on ? (si.length > 1 ? 'Vybrané prvky jsou pomocné: kreslí se čárkovaně a netvoří profil.' : 'Prvek je pomocný: kreslí se čárkovaně a netvoří profil.') : (si.length > 1 ? 'Vybrané prvky už nejsou pomocné.' : 'Prvek už není pomocný.'));
    renderPalette(); redrawSketch(); return;
  }
  sk.consMode = !sk.consMode;
  toast(sk.consMode ? 'Pomocné kreslení zapnuto: nové prvky budou pomocné (čárkovaně, netvoří profil).' : 'Pomocné kreslení vypnuto');
  renderRibbon(); redrawSketch();
}
function skCheckpoint() {
  if (!sk || !sk.hist) return;
  symLive();
  const j = skJSON();
  if (j !== sk.lastJSON) { sk.hist.push(sk.lastJSON); if (sk.hist.length > 200) sk.hist.shift(); sk.fut = []; sk.lastJSON = j; }
  updateUndo();
}
/* a sketch snapshot: its elements, and its constraints when it has some */
const skJSON = () => JSON.stringify(sk.f.cons && sk.f.cons.length ? { ents: sk.f.ents, cons: sk.f.cons } : sk.f.ents);
function skSwap(j) { const o = JSON.parse(j); sk.f.ents = Array.isArray(o) ? o : o.ents; sk.f.cons = Array.isArray(o) ? [] : o.cons; sk.lastJSON = j; sk.selEnt = -1; sk.joinA = null; sk.drag = null; $('#dim').hidden = true; renderPalette(); redrawSketch(); updateUndo(); }
function skUndo() {
  if (sk.draft) {
    if (sk.draft.pts && sk.draft.pts.length > 1 && isPolyTool(sk.tool) && !isFreehand()) sk.draft.pts.pop(); else sk.draft = null;
    redrawSketch(); updateDimLabel(); updateUndo(); return;
  }
  if (!sk.hist.length) return;
  sk.fut.push(sk.lastJSON); skSwap(sk.hist.pop());
}
function skRedo() { if (!sk.fut.length) return; sk.hist.push(sk.lastJSON); skSwap(sk.fut.pop()); }
function afterDocSwap() { $('#docname').value = doc.name; tlSel = null; saveDoc(); updateUndo(); refreshBusy(); }
const newId = () => 'f' + (++doc.seq);

/* ================= model state & display ================= */
const rebuilder = Engine.makeRebuilder();
let cur = { bodies: [], sketches: new Map(), status: [] };
let viewMarker = null;
let sel = new Set(), hoverBody = null, tlSel = null;
const meshes = new Map(); /* bodyId -> {mesh, edges, polys, name} */
const sketchObjs = new Map(); /* sketchId -> {f, obj} */
const chainCache = new WeakMap(), smoothCache = new WeakMap();

const isVis = id => doc.vis[id] !== false;
const bodiesVisible = () => doc.vis.__bodies !== false;
const sketchesVisible = () => doc.vis.__sketches !== false;
const bodyName = b => doc.names[b.id] || b.name;
const bodyById = id => cur.bodies.find(b => b.id === id);

let busyTimer = null;
function refreshBusy(after) {
  const b = $('#busy');
  clearTimeout(busyTimer);
  busyTimer = setTimeout(() => { b.hidden = false; }, 120);
  requestAnimationFrame(() => setTimeout(() => {
    try { refresh(); } finally { clearTimeout(busyTimer); b.hidden = true; }
    if (after) after();
  }, 0));
}
/* Move / Rotate preview bodies with mesh matrices. After OK the preview stays in place until the rebuild has replaced the meshes,
   otherwise the bodies would jump back for a moment and then to the new place. */
let xformResetPending = false;
function resetBodyMatrices(defer) {
  if (defer) { xformResetPending = true; return; }
  xformResetPending = false;
  for (const e of meshes.values()) { e.mesh.matrixAutoUpdate = true; e.mesh.matrix.identity(); e.mesh.position.set(0, 0, 0); e.mesh.rotation.set(0, 0, 0); e.mesh.updateMatrix(); }
}
function refresh() {
  const m = viewMarker === null ? doc.marker : viewMarker;
  cur = rebuilder(doc.features, m);
  if (typeof selFace !== 'undefined') {
    const stale = fc => fc && (!cur.bodies.some(b => b.polys === fc.polys && b.id === fc.bodyId));
    selFaces = selFaces.filter(fc => !stale(fc));
    if (stale(selFace)) { selFace = selFaces[selFaces.length - 1] || null; hoverFace = null; }
    if (stale(hoverFace)) hoverFace = null;
  }
  syncBodies(); if (xformResetPending) resetBodyMatrices(false); syncSketches(); renderBrowser(); renderTimeline(); updateInfo(); updateUndo(); requestRender();
  if (typeof drawFaces === 'function' && typeof faceGroup !== 'undefined') drawFaces();
}
function bodyMaterial() {
  return new THREE.MeshStandardMaterial({ color: tok.body.clone(), roughness: 0.42, metalness: 0.16, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
}
function meshFromPolys(polys, mat) {
  const rm = K.renderMesh(polys), g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(rm.pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(rm.nor, 3));
  g.computeBoundingSphere();
  const m = new THREE.Mesh(g, mat);
  m.userData.triPoly = rm.triPoly;
  return m;
}
function makeBodyEntry(b) {
  const mesh = meshFromPolys(b.polys, bodyMaterial());
  mesh.userData.bodyId = b.id; mesh.userData.polys = b.polys;
  /* sharp edges plus the dividing lines of split faces */
  let segs = K.edgeSegments(b.polys);
  if (b.seams && b.seams.length) { const sa = Engine.seamSegments(b.polys, b.seams); if (sa.length) { const all = new Float32Array(segs.length + sa.length); all.set(segs); all.set(sa, segs.length); segs = all; } }
  const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(segs, 3));
  const edges = noRay(new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ color: tok.edge.clone() })));
  mesh.add(edges);
  G.bodies.add(mesh);
  return { mesh, edges, polys: b.polys, seams: b.seams, cadMat: mesh.material };
}
function disposeEntry(e) {
  e.mesh.geometry.dispose(); e.cadMat.dispose(); if (e.rmat) e.rmat.dispose(); e.edges.geometry.dispose(); e.edges.material.dispose();
  if (e.facets) { e.facets.geometry.dispose(); e.facets.material.dispose(); }
  G.bodies.remove(e.mesh);
}
function syncBodies() {
  const seen = new Set();
  for (const b of cur.bodies) {
    seen.add(b.id);
    let e = meshes.get(b.id);
    if (!e || e.polys !== b.polys || e.seams !== b.seams) { if (e) disposeEntry(e); e = makeBodyEntry(b); meshes.set(b.id, e); }
    e.name = bodyName(b);
  }
  for (const [id, e] of meshes) if (!seen.has(id)) { disposeEntry(e); meshes.delete(id); }
  sel = new Set([...sel].filter(id => meshes.has(id)));
  styleBodies();
}
const bodyTint = new Map(); /* id -> 'target' | 'tool' (combine) */
let renderOn = false, rTurn = false, rTurnT = 0;
const R_TURN_SEC = { rturnslow: 30, rturnmid: 15, rturnfast: 6 };
const rTurnSec = () => Math.max(2, Math.min(300, Number(settings.rTurnSec) || 15)); /* the RENDER tab: bodies in their colours and materials, lit, with a shadow */
function styleBodies() {
  const hideForPreview = cmd && cmd.hideBody;
  for (const [id, e] of meshes) {
    const visible = bodiesVisible() && isVis(id) && id !== hideForPreview && !(cmd && cmd.hideBodies && cmd.hideBodies.has(id));
    e.mesh.visible = visible;
    if (renderOn) { styleRenderBody(id, e); continue; }
    if (e.mesh.material !== e.cadMat) { e.mesh.material = e.cadMat; e.mesh.castShadow = e.mesh.receiveShadow = false; }
    const m = e.mesh.material, isSel = sel.has(id) || (cmd && cmd.highlight && cmd.highlight.has(id));
    const tint = bodyTint.get(id), own = cadColor(id), painting = cmd && cmd.rtool;
    m.color.copy(own || tok.body);
    if (tint === 'tool') m.color.lerp(tok.orange, 0.5);
    else if ((isSel && !painting) || tint === 'target') m.color.lerp(tok.accent, 0.45);
    /* wireframe: the edges of the facets the body is made of (every edge where the surface turns, however little, so curved
       faces show their shape), no triangle diagonals inside flat faces; sharp edges are drawn stronger over them */
    const wire = settings.style === 'w';
    m.wireframe = false; m.transparent = false; m.opacity = 1; m.depthWrite = true;
    if (sk && sk.ghost) { m.transparent = true; m.opacity = 0.3; m.depthWrite = false; }
    m.visible = !wire;
    if (wire && !e.facets) {
      const arr = [];
      for (const ed of K.edgeMapOf(e.polys).values()) { if (ed.ps.length === 2 && K.vdot(e.polys[ed.ps[0]].n, e.polys[ed.ps[1]].n) > 0.99999) continue; arr.push(...ed.a, ...ed.b); }
      e.facets = noRay(new THREE.LineSegments(lineGeo(arr), new THREE.LineBasicMaterial({ color: tok.edge.clone(), transparent: true, opacity: 0.45 })));
      e.mesh.add(e.facets);
    }
    if (e.facets) { e.facets.visible = wire; e.facets.material.color.copy(tok.muted); e.facets.material.opacity = 0.5; }
    e.edges.visible = settings.style !== 's';
    /* sharp edges are drawn softly (a shade darker than the body); selection and hover keep strong colours */
    const strong = isSel || tint || hoverBody === id;
    e.edges.material.color.copy(isSel || tint ? (tint === 'tool' ? tok.orange : tok.accent) : (hoverBody === id ? tok['accent-hover'] : own ? own.clone().lerp(tok.edge, 0.6) : softEdge()));
    e.edges.material.transparent = !strong; e.edges.material.opacity = strong ? 1 : 0.55; e.edges.material.depthWrite = strong;
    if (wire && !strong) { e.edges.material.color.copy(tok.muted); e.edges.material.transparent = false; e.edges.material.opacity = 1; }
  }
  if (renderOn) renderSceneSync();
  requestRender();
}
function softEdge() { return tok.body.clone().lerp(tok.edge, 0.6); }
/* the colour given in Barva tělesa, shown while modelling too (unless switched off) */
function cadColor(id) { const c = settings.cadColors !== false && doc.looks && doc.looks.b && doc.looks.b[id] && doc.looks.b[id].c; return c ? new THREE.Color(c) : null; }
function visibleMeshes() { return Array.from(meshes.values()).filter(e => e.mesh.visible).map(e => e.mesh); }

/* sketches (finished) */
/* outlines of sketch elements; each carries ei, the index of its element (a text gives one outline per letter contour) */
function entityPolylines(ents) {
  const out = [];
  ents.forEach((e, ei) => {
    if (e.t === 'spline') { out.push({ ei, pts: K.splinePoints(e.pts, !!e.closed && e.pts.length >= 3, 16, e.lin), closed: !!e.closed && e.pts.length >= 3 }); return; }
    if (e.t === 'text') { for (const pts of skicaTextLoops(e)) out.push({ ei, pts, closed: true }); return; }
    if (e.t === 'circle') { const p = []; for (let i = 0; i < 72; i++) { const a = 2 * Math.PI * i / 72; p.push([e.x + e.r * Math.cos(a), e.y + e.r * Math.sin(a)]); } out.push({ ei, pts: p, closed: true }); }
    else if (e.t === 'poly' && !(e.closed && e.fr > 0)) out.push({ ei, pts: e.pts, closed: !!e.closed });
    else if (e.t === 'rect' || e.t === 'ngon' || e.t === 'slot' || e.t === 'ellipse' || e.t === 'poly') { try { out.push({ ei, pts: K.profilePoints(e), closed: true }); } catch (er) { /* skip degenerate */ } }
  });
  return out;
}
/* construction (helper) elements – e.cons – are drawn dashed and never form a profile */
function sketchLines(P, ents, color, lift = 0.03) {
  const seg = list => {
    const arr = [];
    for (const pl of entityPolylines(list)) {
      const n = pl.pts.length, m = pl.closed ? n : n - 1;
      for (let i = 0; i < m; i++) { const a = pl.pts[i], b = pl.pts[(i + 1) % n]; const A = P3(P, a[0], a[1], lift), B = P3(P, b[0], b[1], lift); arr.push(A.x, A.y, A.z, B.x, B.y, B.z); }
    }
    return arr;
  };
  const norm = ents.filter(e => !e.cons), cons = ents.filter(e => e.cons);
  const solid = noRay(new THREE.LineSegments(lineGeo(seg(norm)), new THREE.LineBasicMaterial({ color })));
  if (!cons.length) return solid;
  const g = noRay(new THREE.Group()); g.add(solid);
  /* one dash pattern per element outline, measured along the outline (computeLineDistances on segment pairs would restart every segment) */
  for (const pl of entityPolylines(cons)) {
    const arr = [], n = pl.pts.length; for (let i = 0; i < (pl.closed ? n + 1 : n); i++) { const q = pl.pts[i % n], v = P3(P, q[0], q[1], lift); arr.push(v.x, v.y, v.z); }
    const l = new THREE.Line(lineGeo(arr), new THREE.LineDashedMaterial({ color, dashSize: 1.6, gapSize: 1.2 })); l.computeLineDistances(); g.add(noRay(l));
  }
  return g;
}
function keyPoints(ents) {
  const pts = [[0, 0]];
  for (const e of ents) {
    if (e.t === 'rect') pts.push([e.x, e.y], [e.x + e.w, e.y], [e.x + e.w, e.y + e.h], [e.x, e.y + e.h], [e.x + e.w / 2, e.y + e.h / 2]);
    else if (e.t === 'circle') pts.push([e.x, e.y]);
    else if (e.t === 'poly' || e.t === 'spline') pts.push(...e.pts.filter((q, j) => !isSmoothPt(e, j)));
    else if (e.t === 'ngon') { pts.push([e.x, e.y]); for (let i = 0; i < e.n; i++) { const a = (e.a || 0) * D2R + 2 * Math.PI * i / e.n; pts.push([e.x + e.r * Math.cos(a), e.y + e.r * Math.sin(a)]); } }
    else if (e.t === 'slot') pts.push([e.x1, e.y1], [e.x2, e.y2]);
    else if (e.t === 'text') pts.push([e.x, e.y]);
    else if (e.t === 'ellipse') { const a = (e.a || 0) * D2R, c = Math.cos(a), s = Math.sin(a); pts.push([e.x, e.y], [e.x + e.rx * c, e.y + e.rx * s], [e.x - e.rx * c, e.y - e.rx * s], [e.x - e.ry * s, e.y + e.ry * c], [e.x + e.ry * s, e.y - e.ry * c]); }
  }
  return pts;
}
function pointsObj(P, pts2, color, size = 5) {
  const arr = []; for (const p of pts2) { const q = P3(P, p[0], p[1], 0.05); arr.push(q.x, q.y, q.z); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
  return noRay(new THREE.Points(g, new THREE.PointsMaterial({ color, size, sizeAttenuation: false })));
}
function disposeObj(o) { o.traverse(c => { if (c.geometry && !(c.userData && c.userData.sharedGeo)) c.geometry.dispose(); if (c.material) (Array.isArray(c.material) ? c.material : [c.material]).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); }); }
function syncSketches() {
  const want = new Map();
  if (sketchesVisible()) for (const [id, f] of cur.sketches) if (isVis(id) && !(sk && sk.f.id === id)) want.set(id, f);
  for (const [id, o] of sketchObjs) if (!want.has(id) || want.get(id) !== o.f) { G.sketches.remove(o.obj); disposeObj(o.obj); sketchObjs.delete(id); }
  for (const [id, f] of want) {
    if (sketchObjs.has(id)) continue;
    const grp = new THREE.Group();
    grp.add(sketchLines(f.plane, f.ents || [], tok.sketch));
    G.sketches.add(grp); sketchObjs.set(id, { f, obj: grp });
  }
  G.origin.visible = doc.vis.__origin !== false;
}

/* ================= camera ================= */
function applyOrtho() {
  const a = persp.aspect || 1;
  ortho.top = orthoH; ortho.bottom = -orthoH; ortho.left = -orthoH * a; ortho.right = orthoH * a; ortho.updateProjectionMatrix();
}
function setProjection(o) {
  if (o === isOrtho) return;
  const t = controls.target, k = Math.tan(persp.fov * D2R / 2);
  if (o) { orthoH = persp.position.distanceTo(t) * k; ortho.zoom = 1; ortho.position.copy(persp.position); ortho.quaternion.copy(persp.quaternion); applyOrtho(); }
  else { const dir = ortho.position.clone().sub(t).normalize(); persp.position.copy(t).addScaledVector(dir, orthoH / ortho.zoom / k); persp.lookAt(t); }
  isOrtho = o; controls.object = cam(); transform.camera = cam(); controls.update();
  $('#nav-proj').setAttribute('aria-pressed', String(o)); requestRender();
}
function sceneBox(onlySel) {
  const box = new THREE.Box3();
  for (const [id, e] of meshes) { if (!e.mesh.visible) continue; if (onlySel && !sel.has(id)) continue; e.mesh.geometry.computeBoundingBox(); box.union(e.mesh.geometry.boundingBox); }
  return box;
}
let anim = null;
function viewTo(dir, center, radius, instant) {
  const c = cam(), t0 = controls.target.clone(), d0 = c.position.clone().sub(t0), dist0 = d0.length();
  let d1 = dir ? dir.clone().normalize() : d0.clone().normalize();
  if (Math.abs(d1.z) > 0.9995) d1 = new V3(0, -0.001, Math.sign(d1.z)).normalize();
  const t1 = center ? center.clone() : t0.clone();
  const a = persp.aspect || 1, vf = persp.fov * D2R, hf = 2 * Math.atan(Math.tan(vf / 2) * a);
  const r = radius || null;
  const dist1 = r ? Math.max(r / Math.sin(Math.min(vf, hf) / 2) * 1.08, 10) : dist0;
  const oh0 = orthoH / ortho.zoom, oh1 = r ? r * 1.1 * Math.max(1, 1 / a) : oh0;
  const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion().setFromUnitVectors(d0.clone().normalize(), d1);
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dur = instant || reduce ? 0 : 320, start = performance.now();
  const step = now => {
    const s = dur ? Math.min(1, (now - start) / dur) : 1, e = s < 0.5 ? 2 * s * s : 1 - Math.pow(-2 * s + 2, 2) / 2;
    const q = q0.clone().slerp(q1, e), dir2 = d0.clone().normalize().applyQuaternion(q);
    const t = t0.clone().lerp(t1, e), dist = dist0 + (dist1 - dist0) * e;
    controls.target.copy(t);
    c.position.copy(t).addScaledVector(dir2, isOrtho ? Math.max(dist, 2000) : dist);
    if (isOrtho) { ortho.zoom = 1; orthoH = oh0 + (oh1 - oh0) * e; applyOrtho(); }
    c.lookAt(t); controls.update(); render();
    if (s < 1) anim = requestAnimationFrame(step); else anim = null;
  };
  if (anim) cancelAnimationFrame(anim);
  anim = requestAnimationFrame(step);
}
function fitView(dir, instant) {
  let box = sceneBox(false);
  if (box.isEmpty()) box = new THREE.Box3(new V3(-60, -60, 0), new V3(60, 60, 30));
  const sp = box.getBoundingSphere(new THREE.Sphere());
  viewTo(dir, sp.center, Math.max(sp.radius, 10), instant);
}
const VIEW_ISO = new V3(1, -1.25, 0.95);
controls.addEventListener('change', () => requestRender());

/* ---------- navigation that keeps its pace up close ----------
   The orbit controls rotate and pan about their target and zoom towards it, at a speed set by the distance to it. After a
   while of working the target is often far from the detail looked at (or the camera almost on it): panning crawls and the
   wheel hardly moves. So:
   – a press on a body puts the target at the depth of the point pressed, straight ahead (the view does not move): panning
     then follows that surface and rotating turns about a point at its depth;
   – the wheel zooms towards the point under the pointer (on a body: that point; elsewhere: at the target's depth), in steps
     of the same share of the distance to it, and the target moves along to that depth. */
function navAnchor(ev) {
  if (anim) return;
  const h = hitBodies(ev); if (!h) return;
  const c = cam(), dir = controls.target.clone().sub(c.position).normalize(), depth = h.point.clone().sub(c.position).dot(dir);
  if (!(depth > 0.2)) return;
  controls.target.copy(c.position).addScaledVector(dir, depth);
  controls.update();
}
dom.addEventListener('pointerdown', e => { if (e.button === 0 && e.shiftKey) return; if (controls.enabled) navAnchor(e); }, true);
dom.addEventListener('wheel', e => {
  if (!controls.enabled || !controls.enableZoom || anim) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const dy = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1);
  if (!dy) return;
  const s = Math.pow(0.95, -controls.zoomSpeed * Math.max(-4, Math.min(4, dy / 100))); /* > 1: away */
  const c = cam(), ndc = evNdc(e), dir = controls.target.clone().sub(c.position).normalize();
  const h = hitBodies(e); ray.setFromCamera(ndc, c);
  if (!isOrtho) {
    let P = h ? h.point.clone() : null;
    if (!P) { const d0 = controls.target.clone().sub(c.position).dot(dir), rd = ray.ray.direction; P = c.position.clone().addScaledVector(rd, d0 / Math.max(1e-6, rd.dot(dir))); }
    const off = c.position.clone().sub(P), L0 = off.length();
    /* close to a surface the step stops at 1 mm from it (the near clipping plane lies at 0.5 mm) */
    let L = Math.min(controls.maxDistance, L0 * s); if (s < 1) L = Math.max(L, Math.min(L0, 1));
    c.position.copy(P).addScaledVector(off.normalize(), L);
    const depth = P.clone().sub(c.position).dot(dir);
    controls.target.copy(c.position).addScaledVector(dir, Math.max(depth, 0.2));
  } else {
    /* flat projection: the scale changes and the point under the pointer stays where it is */
    const W0 = new V3(ndc.x, ndc.y, 0).unproject(c);
    c.zoom = Math.max(controls.minZoom, Math.min(controls.maxZoom, c.zoom / s)); c.updateProjectionMatrix();
    const W1 = new V3(ndc.x, ndc.y, 0).unproject(c), sh = W0.sub(W1);
    c.position.add(sh); controls.target.add(sh);
    if (h) { const depth = h.point.clone().sub(c.position).dot(dir); if (depth > 0.2) controls.target.copy(c.position).addScaledVector(dir, depth); }
  }
  controls.update(); controls.dispatchEvent({ type: 'change' });
}, { capture: true, passive: false });

/* ================= view cube ================= */
const cubeCanvas = $('#viewcube');
let cubeR = null, cubeScene, cubeCam, cubeMesh;
try {
  cubeR = new THREE.WebGLRenderer({ canvas: cubeCanvas, antialias: true, alpha: true });
  cubeR.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  cubeScene = new THREE.Scene();
  cubeCam = new THREE.OrthographicCamera(-2.05, 2.05, 2.05, -2.05, 0.1, 20);
  cubeMesh = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 1.6), []);
  cubeMesh.rotation.x = Math.PI / 2;
  cubeScene.add(cubeMesh);
  const ce = noRay(new THREE.LineSegments(new THREE.EdgesGeometry(cubeMesh.geometry), new THREE.LineBasicMaterial({ color: 0x777777 })));
  cubeMesh.add(ce); cubeMesh.userData.edges = ce;
  /* axes run from the cube's corner out past the opposite faces; letters sit at the outer ends */
  const AL = 2.15, axes = [[[AL, 0, 0], 0xe5484d], [[0, AL, 0], 0x2f9e6a], [[0, 0, AL], 0x4f7ae0]];
  axes.forEach(([to, c], k) => {
    cubeScene.add(noRay(new THREE.Line(lineGeo([-0.8, -0.8, -0.8, to[0] - 0.8, to[1] - 0.8, to[2] - 0.8]), new THREE.LineBasicMaterial({ color: c }))));
    /* axis letter at the end of each axis */
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d');
    g.font = 'bold 44px IBM Plex Sans, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#' + new THREE.Color(c).getHexString(); g.fillText('XYZ'[k], 32, 34);
    const tex = new THREE.CanvasTexture(cv), sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: true, depthWrite: false, transparent: true }));
    sp.scale.set(0.5, 0.5, 1); const lp = (AL + 0.22) / AL; sp.position.set(to[0] * lp - 0.8, to[1] * lp - 0.8, to[2] * lp - 0.8); sp.renderOrder = 5;
    cubeScene.add(noRay(sp));
  });
} catch (e) { cubeR = null; $('#cubewrap').hidden = true; }
const CUBE_FACES = ['PRAVÝ', 'LEVÝ', 'HORNÍ', 'DOLNÍ', 'PŘEDNÍ', 'ZADNÍ']; /* local +X -X +Y -Y +Z -Z (cube rotated so local +Y = world +Z) */
function buildCubeMaterials() {
  if (!cubeR) return;
  cubeMesh.material.forEach && cubeMesh.material.forEach(m => { if (m.map) m.map.dispose(); m.dispose(); });
  cubeMesh.material = CUBE_FACES.map(t0 => { const txt = window.I18N ? I18N.t(t0) : t0;
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = css(tok.cube); g.fillRect(0, 0, 128, 128);
    g.strokeStyle = css(tok.line); g.lineWidth = 4; g.strokeRect(2, 2, 124, 124);
    g.fillStyle = css(tok['cube-ink']); g.font = '600 21px "IBM Plex Sans", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(txt, 64, 66);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4;
    return new THREE.MeshBasicMaterial({ map: t });
  });
  cubeMesh.userData.edges.material.color.copy(tok.muted);
}
buildCubeMaterials();
function renderCube() {
  if (!cubeR) return;
  const w = cubeCanvas.clientWidth, h = cubeCanvas.clientHeight;
  if (!w || !h) return;
  if (cubeCanvas.width !== Math.round(w * cubeR.getPixelRatio())) cubeR.setSize(w, h, false);
  const c = cam(), d = c.position.clone().sub(controls.target).normalize();
  cubeCam.position.copy(d.multiplyScalar(6)); cubeCam.quaternion.copy(c.quaternion);
  cubeR.render(cubeScene, cubeCam);
}
const cubeRay = new THREE.Raycaster();
function cubeHit(ev) {
  const r = cubeCanvas.getBoundingClientRect();
  cubeRay.setFromCamera(new THREE.Vector2(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1), cubeCam);
  return cubeRay.intersectObject(cubeMesh, false)[0] || null;
}
if (cubeR) {
  let cdown = null;
  cubeCanvas.addEventListener('pointerdown', e => { cdown = { x: e.clientX, y: e.clientY }; });
  cubeCanvas.addEventListener('pointerup', e => {
    if (!cdown || Math.hypot(e.clientX - cdown.x, e.clientY - cdown.y) > 4) { cdown = null; return; }
    cdown = null;
    const h = cubeHit(e); if (!h) return;
    const p = h.point, lim = 0.8 * 0.45;
    const dir = new V3(Math.abs(p.x) > lim ? Math.sign(p.x) : 0, Math.abs(p.y) > lim ? Math.sign(p.y) : 0, Math.abs(p.z) > lim ? Math.sign(p.z) : 0);
    if (dir.lengthSq() === 0) return;
    viewTo(dir, null, null);
  });
}
$('#home').addEventListener('click', () => fitView(VIEW_ISO));

/* ================= render loop ================= */
let queued = false;
function requestRender() { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; render(); }); } }
function render() {
  const c = cam();
  const dist = c.position.distanceTo(controls.target);
  sun.position.copy(c.position).add(new V3(0.3, 0.2, 0.5).multiplyScalar(dist));
  sun.target.position.copy(controls.target);
  if (renderOn) renderFrame();
  if (cmd && cmd.onFrame) cmd.onFrame();
  if (typeof syncFaceBar === 'function') syncFaceBar();
  if (sk) { const fg = G.skwork.getObjectByName('fine'); if (fg) fg.visible = 10 / worldPerPx(controls.target) > 90; }
  renderer.render(scene, c);
  if (renderOn) rOutlinePass(c, renderer.getPixelRatio());
  renderCube();
  if (sk) { updateDimLabel(); updateSegLabels(); } else if (segLabelsOn) updateSegLabels();
  updateSketchDims();
}
/* ---------- sketch dimensions (kóty): drawn in screen space in an SVG overlay, recomputed every frame ---------- */
let skDimsOn = false, dimMeta = [];
const showSkDims = () => settings.skDims !== false;
/* turning angle of a polyline at point j (180 at open ends); a trimmed outline (tr) keeps arcs as short chords with small turns */
function polyTurn(e, j) {
  const n = e.pts.length; if (!e.closed && (j <= 0 || j >= n - 1)) return 180;
  const p0 = e.pts[(j - 1 + n) % n], p1 = e.pts[j % n], p2 = e.pts[(j + 1) % n];
  let d = Math.abs(Math.atan2(p2[1] - p1[1], p2[0] - p1[0]) - Math.atan2(p1[1] - p0[1], p1[0] - p0[0])) / D2R; return d > 180 ? 360 - d : d;
}
/* chords of arcs (small turn at an end) and slivers shorter than 1 % of the outline left over at intersections */
const polyLen = e => { const n = e.pts.length, m = e.closed ? n : n - 1; let L = 0; for (let k = 0; k < m; k++) L += Math.hypot(e.pts[(k + 1) % n][0] - e.pts[k][0], e.pts[(k + 1) % n][1] - e.pts[k][1]); return L; };
const isChord = (e, k) => { if (!e.tr) return false; if (polyTurn(e, k) < 12 || polyTurn(e, k + 1) < 12) return true; const n = e.pts.length, a = e.pts[k % n], b = e.pts[(k + 1) % n]; return Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.01 * polyLen(e); };
const isSmoothPt = (e, j) => !!e.tr && polyTurn(e, j) < 12;
function updateSketchDims() {
  const box = $('#skdims'); if (!box) return;
  const hasCons = !!(sk && sk.f.cons && sk.f.cons.length);
  if (!sk || (!showSkDims() && !sk.f.orig && !hasCons)) { if (skDimsOn) { box.innerHTML = ''; skDimsOn = false; } return; }
  const P = sk.f.plane, W = dom.clientWidth, H = dom.clientHeight, out = []; dimMeta = [];
  const px = (x, y) => toPx(P3(P, x, y));
  if (hasCons) out.push(consGlyphs(px));
  if (!showSkDims() && !sk.f.orig) { box.innerHTML = out.join(''); skDimsOn = true; return; }
  const f1 = v => fmtc(v, 2);
  const hse = !sk.tool ? sk.f.ents[sk.selEnt] : null, hpx = hse && hse.t !== 'poly' && hse.t !== 'spline' ? shapeHandles(hse).map(h => px(h.p[0], h.p[1])) : [];
  const arrow = (t, d) => { const n = [-d[1], d[0]]; return `<path class="ah" d="M${t[0]},${t[1]}L${t[0] - d[0] * 6 + n[0] * 1.8},${t[1] - d[1] * 6 + n[1] * 1.8}L${t[0] - d[0] * 6 - n[0] * 1.8},${t[1] - d[1] * 6 - n[1] * 1.8}Z"/>`; };
  const text = (x, y, s, ang = 0, anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}"${ang ? ` transform="rotate(${ang} ${x} ${y})"` : ''}>${s}</text>`;
  /* an editable label gets an invisible, finger-sized hit area; tapping it opens a number field (openDimEdit) */
  const hit = (ed, x, y, label, ang = 0, anchor = 'middle') => {
    if (!ed || ed.i < 0) return '';
    const w = Math.max(40, label.length * 6.5 + 16), x0 = anchor === 'start' ? x - 6 : anchor === 'end' ? x - w + 6 : x - w / 2;
    /* a label lying over a size handle gets no hit area, so the handle stays draggable */
    const ca = Math.cos(-ang * D2R), sa = Math.sin(-ang * D2R);
    if (hpx.some(q => { const qx = x + (q[0] - x) * ca - (q[1] - y) * sa, qy = y + (q[0] - x) * sa + (q[1] - y) * ca; return qx > x0 - 8 && qx < x0 + w + 8 && qy > y - 20 && qy < y + 20; })) return '';
    const di = dimMeta.push({ ...ed, x: anchor === 'middle' ? x : anchor === 'start' ? x + w / 2 - 6 : x - w / 2 + 6, y }) - 1;
    return `<rect class="dhit" data-di="${di}" x="${x0}" y="${y - 12}" width="${w}" height="24" rx="4"${ang ? ` transform="rotate(${ang} ${x} ${y})"` : ''}/>`;
  };
  const labBoxes = [];
  const ok = (...q) => q.every(v => v[2] < 1 && v[0] > -W && v[0] < 2 * W && v[1] > -H && v[1] < 2 * H);
  /* aligned linear dimension between plane points a and b, pushed away from plane point c */
  const lin = (a, b, c, label, ed) => {
    const A = px(a[0], a[1]), B = px(b[0], b[1]), C = px(c[0], c[1]); if (!ok(A, B)) return;
    const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy); if (L < 18) return;
    const u = [dx / L, dy / L]; let n = [-u[1], u[0]];
    const side = (A[0] + B[0]) / 2 - C[0], sideY = (A[1] + B[1]) / 2 - C[1], dot = n[0] * side + n[1] * sideY;
    if (Math.abs(dot) < 1e-3 ? n[1] > 0 : dot < 0) n = [-n[0], -n[1]];
    const o = 16, a1 = [A[0] + n[0] * o, A[1] + n[1] * o], b1 = [B[0] + n[0] * o, B[1] + n[1] * o];
    out.push(`<path d="M${A[0] + n[0] * 4},${A[1] + n[1] * 4}L${A[0] + n[0] * (o + 3)},${A[1] + n[1] * (o + 3)}M${B[0] + n[0] * 4},${B[1] + n[1] * 4}L${B[0] + n[0] * (o + 3)},${B[1] + n[1] * (o + 3)}M${a1[0]},${a1[1]}L${b1[0]},${b1[1]}"/>`);
    out.push(arrow(a1, [-u[0], -u[1]]), arrow(b1, u));
    let ang = Math.atan2(u[1], u[0]) / D2R; if (ang > 90) ang -= 180; if (ang <= -90) ang += 180;
    const lb = label || f1(Math.hypot(b[0] - a[0], b[1] - a[1])), tx = (a1[0] + b1[0]) / 2, ty = (a1[1] + b1[1]) / 2, ra = Math.round(ang * 10) / 10;
    out.push(hit(ed, tx, ty, lb, ra), text(tx, ty, lb, ra));
    const lw = lb.length * 3.4 + 2, cr = Math.abs(Math.cos(ra * D2R)), sr = Math.abs(Math.sin(ra * D2R)), ex = lw * cr + 7 * sr, ey = lw * sr + 7 * cr;
    labBoxes.push([tx - ex, ty - ey - 4, tx + ex, ty + ey - 4]);
  };
  /* line through or from a centre with arrows at the ends that touch the curve; the label sits past the end */
  const across = (p1, p2, label, both, ed) => {
    const A = px(p1[0], p1[1]), B = px(p2[0], p2[1]); if (!ok(A, B)) return;
    const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy); if (L < 10) return;
    const u = [dx / L, dy / L], E = [B[0] + u[0] * 8, B[1] + u[1] * 8], hz = E[0] + (u[0] >= 0 ? 9 : -9);
    out.push(`<path d="M${A[0]},${A[1]}L${E[0]},${E[1]}L${hz},${E[1]}"/>`, arrow(B, u));
    if (both) out.push(arrow(A, [-u[0], -u[1]]));
    const tx = hz + (u[0] >= 0 ? 3 : -3), an = u[0] >= 0 ? 'start' : 'end';
    out.push(hit(ed, tx, E[1], label, 0, an), text(tx, E[1], label, 0, an));
    const lw = label.length * 6.8 + 4; labBoxes.push(an === 'start' ? [tx, E[1] - 12, tx + lw, E[1] + 4] : [tx - lw, E[1] - 12, tx, E[1] + 4]);
  };
  const rot = (cx, cy, a, x, y) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
  /* angle of segment a→b against the sketch X axis: dashed reference line, arc and the value */
  const angleDim = (a, b) => {
    const A = px(a[0], a[1]), B = px(b[0], b[1]), X = px(a[0] + 1, a[1]); if (!ok(A, B, X)) return;
    const sl = Math.hypot(B[0] - A[0], B[1] - A[1]); if (sl < 24) return;
    const r = [X[0] - A[0], X[1] - A[1]], rl = Math.hypot(r[0], r[1]); if (rl < 1e-6) return;
    const a0 = Math.atan2(r[1], r[0]), a1 = Math.atan2(B[1] - A[1], B[0] - A[0]);
    let da = a1 - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    const R = Math.min(30, sl * 0.6), L = R + 10, n = Math.max(2, Math.ceil(Math.abs(da) / 0.15));
    let path = `M${A[0]},${A[1]}L${A[0] + Math.cos(a0) * L},${A[1] + Math.sin(a0) * L}`;
    out.push(`<path d="${path}" stroke-dasharray="3 2"/>`);
    let arc = ''; for (let j = 0; j <= n; j++) { const t = a0 + da * j / n; arc += (j ? 'L' : 'M') + (A[0] + Math.cos(t) * R) + ',' + (A[1] + Math.sin(t) * R); }
    out.push(`<path d="${arc}"/>`);
    const deg = dirAngle(a, b), shown = deg > 180 ? deg - 360 : deg, tm = a0 + da / 2;
    out.push(text(A[0] + Math.cos(tm) * (R + 12), A[1] + Math.sin(tm) * (R + 12), fmtc(shown, 1) + '°'));
  };
  /* angle between the two sides meeting at corner p (from a, to b): an arc on the inner side (a closed outline: inside
     it) with the value, a right angle as a small square */
  const cornerDim = (p, a, b, poly2) => {
    const Pp = px(p[0], p[1]), Ax = px(a[0], a[1]), Bx = px(b[0], b[1]), U = px(p[0] + 1, p[1]); if (!ok(Pp, Ax, Bx, U)) return;
    const la = Math.hypot(Ax[0] - Pp[0], Ax[1] - Pp[1]), lb = Math.hypot(Bx[0] - Pp[0], Bx[1] - Pp[1]); if (Math.min(la, lb) < 16) return;
    const k = Math.hypot(U[0] - Pp[0], U[1] - Pp[1]); if (k < 1e-6) return; /* px per mm */
    const v1 = [a[0] - p[0], a[1] - p[1]], v2 = [b[0] - p[0], b[1] - p[1]], t1 = Math.atan2(v1[1], v1[0]); let sw = Math.atan2(v2[1], v2[0]) - t1;
    while (sw <= 0) sw += 2 * Math.PI; while (sw > 2 * Math.PI) sw -= 2 * Math.PI; /* ccw from side a to side b */
    const R = Math.min(26, 0.45 * Math.min(la, lb)) / k;
    const mid = sw2 => [p[0] + Math.cos(t1 + sw2 / 2) * R * 0.5, p[1] + Math.sin(t1 + sw2 / 2) * R * 0.5];
    let use = sw;
    if (poly2) { if (!inPoly2(mid(sw), poly2)) use = sw - 2 * Math.PI; } else if (sw > Math.PI) use = sw - 2 * Math.PI;
    const deg = Math.abs(use) / D2R;
    if (Math.abs(deg - 90) < 0.05) {
      const s0 = R * 0.6, u1 = [Math.cos(t1), Math.sin(t1)], t2 = t1 + use, u2 = [Math.cos(t2), Math.sin(t2)];
      const q1 = px(p[0] + u1[0] * s0, p[1] + u1[1] * s0), q2 = px(p[0] + (u1[0] + u2[0]) * s0, p[1] + (u1[1] + u2[1]) * s0), q3 = px(p[0] + u2[0] * s0, p[1] + u2[1] * s0);
      out.push(`<path d="M${q1[0]},${q1[1]}L${q2[0]},${q2[1]}L${q3[0]},${q3[1]}"/>`); return;
    }
    const n = Math.max(3, Math.ceil(Math.abs(use) / 0.15)); let arc = '';
    for (let j = 0; j <= n; j++) { const t = t1 + use * j / n, q = px(p[0] + Math.cos(t) * R, p[1] + Math.sin(t) * R); arc += (j ? 'L' : 'M') + q[0] + ',' + q[1]; }
    out.push(`<path d="${arc}"/>`);
    /* the value goes in the corner when there is room for it, otherwise just outside the corner; a value that would
       cover another one is left out (the arc stays) */
    const lab = fmtc(deg, 1) + '°', hw = lab.length * 3.3 + 2, tm = t1 + use / 2;
    /* first on the middle of the arc (the text has a halo), else just outside the corner */
    const place = (dir, d0, onArc) => {
      const q = px(p[0] + Math.cos(dir), p[1] + Math.sin(dir)), u = [(q[0] - Pp[0]) / k, (q[1] - Pp[1]) / k], ext = onArc ? 0 : hw * Math.abs(u[0]) + 7 * Math.abs(u[1]);
      const L = [Pp[0] + u[0] * (d0 + ext), Pp[1] + u[1] * (d0 + ext)], bx = [L[0] - hw, L[1] - 7, L[0] + hw, L[1] + 7];
      if (segBox(Pp, Ax, bx) || segBox(Pp, Bx, bx) || labBoxes.some(o => bx[0] < o[2] && bx[2] > o[0] && bx[1] < o[3] && bx[3] > o[1])) return false;
      labBoxes.push(bx); out.push(text(L[0], L[1] + 4, lab)); return true;
    };
    if (!place(tm, R * k, true)) { let done = false; for (let d = R * k + 4; !done && d < Math.min(R * k + 2 * hw, 0.9 * Math.min(la, lb)); d += 5) done = place(tm, d); if (!done) place(tm + Math.PI, 4); }
  };
  /* does segment a-b touch the box [x0, y0, x1, y1] */
  const segBox = (a, b, bx) => {
    let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
    for (const [pp, qq] of [[-dx, a[0] - bx[0]], [dx, bx[2] - a[0]], [-dy, a[1] - bx[1]], [dy, bx[3] - a[1]]]) {
      if (Math.abs(pp) < 1e-12) { if (qq < 0) return false; continue; }
      const r = qq / pp; if (pp < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; }
    }
    return true;
  };
  const inPoly2 = (q, P2) => { let c = false; for (let i = 0, j = P2.length - 1; i < P2.length; j = i++) { const a = P2[i], b = P2[j]; if ((a[1] > q[1]) !== (b[1] > q[1]) && q[0] < (b[0] - a[0]) * (q[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  /* rotation of a shape: its axis against the sketch X axis, only when it is turned */
  const turnDim = (cx, cy, deg, r) => { if (Math.abs(((deg % 360) + 360) % 360) < 0.05 || r <= 0) return; const a = deg * D2R; angleDim([cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]); };
  /* sketch made from a face: how far each outline has moved from where it was on the face */
  if (sk.f.orig) {
    const cen = e => { const pl = entityPolylines([e])[0]; if (!pl || !pl.pts.length) return null; let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const q of pl.pts) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); } return [(x0 + x1) / 2, (y0 + y1) / 2]; };
    sk.f.orig.forEach((o, i) => {
      const e = sk.f.ents[i]; if (!e || e.t !== o.t) return;
      const a = cen(o), b = cen(e); if (!a || !b) return;
      const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (L < 1e-4) return;
      const A = px(a[0], a[1]), B = px(b[0], b[1]); if (!ok(A, B)) return;
      const sl = Math.hypot(B[0] - A[0], B[1] - A[1]); if (sl < 4) return;
      const u = [(B[0] - A[0]) / sl, (B[1] - A[1]) / sl];
      out.push(`<g class="moved"><circle cx="${A[0]}" cy="${A[1]}" r="2.5"/><path d="M${A[0]},${A[1]}L${B[0]},${B[1]}"/>${arrow(B, u)}</g>`);
      out.push(`<text class="moved" x="${A[0] - u[0] * 8}" y="${A[1] - u[1] * 8 + (u[1] > 0 ? -8 : 12)}" text-anchor="${u[0] > 0 ? 'end' : 'start'}">${EN() ? 'Moved' : 'Posun'} ${f1(L)} mm (X ${f1(dx)} · Y ${f1(dy)})</text>`);
    });
  }
  const ents = showSkDims() ? sk.f.ents.map((e, i) => [e, i]) : [];
  const d = showSkDims() ? draftEntity() : null; if (d) ents.push([d, -1]);
  if (ents.length > 80) { box.innerHTML = out.join(''); skDimsOn = true; return; }
  for (const [e, i] of ents) {
    const ed = (k, v, map) => ({ i, k, v, map });
    if (e.t === 'rect') {
      const x0 = Math.min(e.x, e.x + e.w), x1 = Math.max(e.x, e.x + e.w), y0 = Math.min(e.y, e.y + e.h), y1 = Math.max(e.y, e.y + e.h), c = [(x0 + x1) / 2, (y0 + y1) / 2];
      lin([x0, y0], [x1, y0], c, null, ed('w', x1 - x0, v => (e.w < 0 ? -v : v))); lin([x1, y0], [x1, y1], c, null, ed('h', y1 - y0, v => (e.h < 0 ? -v : v)));
    } else if (e.t === 'circle') {
      const a = Math.PI / 4; across([e.x - e.r * Math.cos(a), e.y - e.r * Math.sin(a)], [e.x + e.r * Math.cos(a), e.y + e.r * Math.sin(a)], 'Ø ' + f1(e.r * 2), true, ed('d', e.r * 2));
    } else if (e.t === 'ngon') {
      const a = (e.a || 0) * D2R; across([e.x, e.y], [e.x + e.r * Math.cos(a), e.y + e.r * Math.sin(a)], 'R ' + f1(e.r), false, ed('r', e.r));
      turnDim(e.x, e.y, e.a || 0, e.r);
      /* side length on the side opposite the radius line so the two labels don't collide */
      const s1 = a + Math.floor(e.n / 2) * 2 * Math.PI / e.n, s2 = s1 + 2 * Math.PI / e.n; lin([e.x + e.r * Math.cos(s1), e.y + e.r * Math.sin(s1)], [e.x + e.r * Math.cos(s2), e.y + e.r * Math.sin(s2)], [e.x, e.y], null, ed('r', 2 * e.r * Math.sin(Math.PI / e.n), v => v / (2 * Math.sin(Math.PI / e.n))));
    } else if (e.t === 'ellipse') {
      const a = (e.a || 0) * D2R, c = [e.x, e.y];
      lin(rot(e.x, e.y, a, -e.rx, -e.ry), rot(e.x, e.y, a, e.rx, -e.ry), c, f1(e.rx * 2), ed('rx', e.rx * 2, v => v / 2));
      lin(rot(e.x, e.y, a, e.rx, -e.ry), rot(e.x, e.y, a, e.rx, e.ry), c, f1(e.ry * 2), ed('ry', e.ry * 2, v => v / 2));
      turnDim(e.x, e.y, e.a || 0, e.rx);
    } else if (e.t === 'slot') {
      const g = slotGeom(e), a = g.ang * D2R, h = e.w / 2, c = [g.cx, g.cy];
      lin(rot(g.cx, g.cy, a, -g.len / 2, -h), rot(g.cx, g.cy, a, g.len / 2, -h), c, f1(g.len), ed('slen', g.len));
      lin(rot(g.cx, g.cy, a, g.len / 2 - h, -h), rot(g.cx, g.cy, a, g.len / 2 - h, h), rot(g.cx, g.cy, a, 0, 0), f1(e.w), ed('w', e.w));
      if (Math.abs(g.ang % 180) > 0.05) turnDim(g.cx, g.cy, g.ang, g.len / 2 + h);
    } else if (e.t === 'poly') {
      const n = e.pts.length, segs = e.closed ? n : n - 1; if ((segs > 40 && !e.tr) || n < 2) continue;
      const c = e.pts.reduce((s, q) => [s[0] + q[0] / n, s[1] + q[1] / n], [0, 0]);
      /* a trimmed outline keeps arcs as short chords: those get no length, only the straight sides do */
      for (let k = 0; k < segs; k++) { if (isChord(e, k)) continue; const a = e.pts[k], b = e.pts[(k + 1) % n]; lin(a, b, c, null, ed('L' + k, Math.hypot(b[0] - a[0], b[1] - a[1]))); }
      /* the angle at every corner (a closed outline: the inner angle) */
      if (segs <= 24) for (let j = 0; j < n; j++) {
        if ((!e.closed && (j === 0 || j === n - 1)) || isSmoothPt(e, j) || isChord(e, (j - 1 + n) % n) || isChord(e, j)) continue;
        const pa = e.pts[(j - 1 + n) % n], pb = e.pts[(j + 1) % n], pj = e.pts[j];
        if (Math.hypot(pa[0] - pj[0], pa[1] - pj[1]) < 1e-9 || Math.hypot(pb[0] - pj[0], pb[1] - pj[1]) < 1e-9) continue;
        cornerDim(pj, pa, pb, e.closed ? e.pts : null);
      }
      if (i < 0 && n >= 2) angleDim(e.pts[n - 2], e.pts[n - 1]); /* the segment being drawn: its angle too */
      else if (i === sk.selEnt && !sk.tool && !e.closed && segs <= 6) for (let k = 0; k < segs; k++) if (!isChord(e, k)) angleDim(e.pts[k], e.pts[k + 1]); /* a selected open line: angles of its segments */
    } else if (e.t === 'spline' && i < 0 && e.pts.length >= 2) {
      const a = e.pts[e.pts.length - 2], b = e.pts[e.pts.length - 1];
      lin(a, b, [a[0] + (a[1] - b[1]), a[1] + (b[0] - a[0])], null, null); angleDim(a, b);
    }
  }
  box.innerHTML = out.join(''); skDimsOn = true;
}
/* editing a dimension in place: a number field over the label, Enter or leaving the field applies, Esc cancels */
function openDimEdit(m) {
  closeDimEdit(false);
  const box = $('#skdims').parentNode, inp = document.createElement('input');
  inp.className = 'dimedit'; inp.id = 'dimedit'; inp.inputMode = 'decimal'; inp.autocomplete = 'off'; inp.value = fmtc(m.v, 3);
  inp.setAttribute('aria-label', EN() ? 'Dimension' : 'Kóta');
  inp.style.left = m.x + 'px'; inp.style.top = m.y + 'px';
  inp._m = m; box.appendChild(inp); inp.focus(); inp.select();
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); closeDimEdit(true); } else if (e.key === 'Escape') { e.preventDefault(); closeDimEdit(false); } e.stopPropagation(); });
  inp.addEventListener('blur', () => closeDimEdit(true));
}
function closeDimEdit(apply) {
  const inp = $('#dimedit'); if (!inp || inp._closing) return; inp._closing = true;
  const m = inp._m, v = parseNum(inp.value); inp.remove();
  if (!apply || !sk || !sk.f.ents[m.i] || !(v > 0) || Math.abs(v - m.v) < 1e-9) { requestRender(); return; }
  onPaletteChange({ dataset: { ent: String(m.i), k: m.k }, value: String(m.map ? m.map(v) : v) });
  requestRender();
}
$('#skdims').addEventListener('pointerdown', e => {
  const h = e.target.closest && e.target.closest('.dhit'); if (!h || !sk) return;
  e.preventDefault(); e.stopPropagation();
  const m = dimMeta[+h.dataset.di]; if (m) openDimEdit(m);
});
let segLabelsOn = false;
/* length and angle labels for the selected polyline */
function updateSegLabels() {
  const box = $('#seglabels');
  const e = sk && sk.f.ents[sk.selEnt];
  /* lengths and angles are shown only as dimensions (Zobrazit kóty): the label boxes are kept off */
  if (true || !e || e.t !== 'poly' || sk.tool || showSkDims()) { if (segLabelsOn) { box.innerHTML = ''; segLabelsOn = false; } return; }
  const P = sk.f.plane, n = e.pts.length, segs = e.closed ? n : n - 1, html = [];
  if (segs > 40 && !e.tr) { box.innerHTML = ''; return; }
  const scr = e.pts.map(q => toPx(P3(P, q[0], q[1])));
  for (let k = 0; k < segs; k++) {
    if (isChord(e, k)) continue;
    const a = e.pts[k], b = e.pts[(k + 1) % n], sa = scr[k], sb = scr[(k + 1) % n];
    html.push(`<span class="seg" style="left:${(sa[0] + sb[0]) / 2}px;top:${(sa[1] + sb[1]) / 2}px">${fmtc(Math.hypot(b[0] - a[0], b[1] - a[1]), 2)} mm · ${fmtc(dirAngle(a, b), 1)}°</span>`);
  }
  for (let k = 0; k < n; k++) {
    if ((!e.closed && (k === 0 || k === n - 1)) || isSmoothPt(e, k)) continue;
    const p = e.pts[k], a = e.pts[(k - 1 + n) % n], b = e.pts[(k + 1) % n];
    const v1 = [a[0] - p[0], a[1] - p[1]], v2 = [b[0] - p[0], b[1] - p[1]], l1 = Math.hypot(...v1), l2 = Math.hypot(...v2);
    if (l1 < 1e-9 || l2 < 1e-9) continue;
    const ang = Math.acos(Math.max(-1, Math.min(1, (v1[0] * v2[0] + v1[1] * v2[1]) / (l1 * l2)))) / D2R;
    html.push(`<span class="vtx" style="left:${scr[k][0]}px;top:${scr[k][1]}px">∠ ${fmtc(ang, 1)}°</span>`);
  }
  box.innerHTML = html.join(''); segLabelsOn = true;
}
function resize() {
  const w = vp.clientWidth, h = vp.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h); persp.aspect = w / h; persp.updateProjectionMatrix(); applyOrtho(); requestRender();
}
new ResizeObserver(resize).observe(vp);

/* ================= picking helpers ================= */
const ray = new THREE.Raycaster();
ray.params.Line = { threshold: 1 };
ray.params.Points = { threshold: 1 };
function evNdc(ev) { const r = dom.getBoundingClientRect(); return new THREE.Vector2(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1); }
function evPx(ev) { const r = dom.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; }
/* world size of the drag arrows so that they stay about the same on screen (a bit larger on touch screens) */
const TOUCH = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
function worldPerPx(p) {
  const h = dom.clientHeight || 600;
  return isOrtho ? (2 * orthoH / ortho.zoom) / h : 2 * cam().position.distanceTo(p) * Math.tan(persp.fov * D2R / 2) / h;
}
function arrowSize(tip) { return worldPerPx(tip) * (TOUCH ? 26 : 20) / 2.6; }
/* parameter along the line a + t*dir closest to the pointer ray, or null when the line points at the viewer */
function lineParam(ev, a, dir) {
  ray.setFromCamera(evNdc(ev), cam());
  const o = ray.ray.origin, r = ray.ray.direction, w0 = a.clone().sub(o), b = dir.dot(r), dd = dir.dot(w0), e = r.dot(w0), den = 1 - b * b;
  return Math.abs(den) < 1e-6 ? null : (b * e - dd) / den;
}
function toPx(p) { const v = p.clone().project(cam()); return [(v.x + 1) / 2 * dom.clientWidth, (1 - v.y) / 2 * dom.clientHeight, v.z]; }
function pickableMeshes() { const hb = cmd && cmd.hideBody; return Array.from(meshes.entries()).filter(([id, e]) => e.mesh.visible || (id === hb && bodiesVisible() && isVis(id))).map(([, e]) => e.mesh); }
function hitBodies(ev) { ray.setFromCamera(evNdc(ev), cam()); return ray.intersectObjects(visibleMeshes(), false)[0] || null; }
function polyOfHit(hit) { const pi = hit.object.userData.triPoly[hit.faceIndex]; return { pi, poly: hit.object.userData.polys[pi] }; }
function chainsFor(polys) { let c = chainCache.get(polys); if (!c) { c = K.chainsOf(polys); chainCache.set(polys, c); } return c; }
function smoothFor(polys) {
  let s = smoothCache.get(polys);
  if (!s) {
    s = new Uint8Array(polys.length);
    const lim = Math.cos(20 * D2R);
    for (const e of K.edgeMapOf(polys).values()) if (e.ps.length === 2) { const d = K.vdot(polys[e.ps[0]].n, polys[e.ps[1]].n); if (d > lim && d < 0.99999) { s[e.ps[0]] = 1; s[e.ps[1]] = 1; } }
    smoothCache.set(polys, s);
  }
  return s;
}
const planeKey = p => [Math.round(p.n[0] * 1e3), Math.round(p.n[1] * 1e3), Math.round(p.n[2] * 1e3), Math.round(p.w * 1e2)].join();
function occluded(p) {
  const v = p.clone().project(cam());
  ray.setFromCamera(new THREE.Vector2(v.x, v.y), cam());
  const h = ray.intersectObjects(pickableMeshes(), false)[0];
  if (!h) return false;
  const d = ray.ray.origin.distanceTo(p);
  return h.distance < d - Math.max(0.15, d * 0.003);
}
function segDist(px, py, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy;
  let t = L2 ? ((px - a[0]) * dx + (py - a[1]) * dy) / L2 : 0; t = Math.max(0, Math.min(1, t));
  return [Math.hypot(px - (a[0] + dx * t), py - (a[1] + dy * t)), t];
}
function pickEdge(ev, onlyBody) {
  const [mx, my] = evPx(ev), cands = [];
  const pm = new Set(pickableMeshes());
  for (const [id, e] of meshes) {
    if (!pm.has(e.mesh) || (onlyBody && onlyBody !== id)) continue;
    chainsFor(e.polys).forEach((s, si) => {
      let best = Infinity, bp = null, prev = null, prevP = null;
      for (const p of s.pts) {
        const q = toPx(v3(p));
        if (prev && prev[2] < 1 && q[2] < 1) { const [d, t] = segDist(mx, my, prev, q); if (d < best) { best = d; bp = v3(prevP).lerp(v3(p), t); } }
        prev = q; prevP = p;
      }
      if (best < 10) cands.push({ id, si, seg: s, d: best, p: bp });
    });
  }
  cands.sort((a, b) => a.d - b.d);
  for (const c of cands.slice(0, 8)) if (!occluded(c.p)) return c;
  return null;
}
function segLine(pts, color, lift) {
  const arr = [];
  for (let i = 0; i < pts.length - 1; i++) arr.push(...pts[i], ...pts[i + 1]);
  const l = noRay(new THREE.LineSegments(lineGeo(arr), new THREE.LineBasicMaterial({ color, depthTest: false, transparent: true })));
  l.renderOrder = 10; return l;
}
function faceOverlay(polys, keyStr, color, opacity) {
  const sub = polys.filter(p => planeKey(p) === keyStr);
  const m = meshFromPolys(sub, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  noRay(m); m.renderOrder = 5; return m;
}
function clearGroup(g) { while (g.children.length) { const c = g.children.pop(); disposeObj(c); } }

/* ================= UI: prompt, toast, info ================= */
const NARROW = () => window.matchMedia('(max-width: 760px)').matches;
function setPrompt(t) { const p = $('#prompt'); if (p.textContent !== (t || '')) p.classList.remove('min', 'full'); p.textContent = t || ''; p.hidden = !t; }
/* phone: the hint stays out of the way – touching the work area shrinks it to "?", tapping it shows the whole text */
$('#prompt').addEventListener('click', () => { const p = $('#prompt'); if (!NARROW()) return; if (p.classList.contains('min')) { p.classList.remove('min'); p.classList.add('full'); } else p.classList.toggle('full'); });
let toastT;
function toast(t) { const el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 3200); }
function updateInfo() {
  const el = $('#info');
  if (faceMode && selFace) { const l = faceList(); el.textContent = l.length > 1 ? multiFaceText(l) : faceText(selFace); el.hidden = false; return; }
  if (sel.size === 1) {
    const b = bodyById([...sel][0]); if (!b) { el.hidden = true; return; }
    const bb = K.bbox(b.polys), vol = K.signedVolume(b.polys) / 1000;
    el.innerHTML = `<b></b> · objem ${fmtc(vol, 2)} cm³ · povrch ${fmtc(K.surfaceArea(b.polys) / 100, 2)} cm² · ${fmtc(bb.max[0] - bb.min[0], 1)} × ${fmtc(bb.max[1] - bb.min[1], 1)} × ${fmtc(bb.max[2] - bb.min[2], 1)} mm`;
    $('b', el).textContent = bodyName(b); el.hidden = false;
  } else if (sel.size > 1) { el.textContent = `Vybráno těles: ${sel.size}`; el.hidden = false; }
  else el.hidden = true;
}

/* ================= browser panel ================= */
const open = { doc: true, bodies: true, sketches: true };
let renaming = null;
function renderBrowser() {
  const tree = $('#tree'); tree.innerHTML = '';
  const li = (cls, html) => { const n = document.createElement('li'); n.className = 'node ' + cls; n.innerHTML = html; tree.appendChild(n); return n; };
  const tw = (k, has) => `<button class="tw${has ? '' : ' none'}" data-tw="${k}" aria-label="Rozbalit">${svg(open[k] ? 'chev' : 'chevr', 14)}</button>`;
  const eye = (k, on) => `<button class="eye" data-eye="${k}" aria-label="${on ? 'Skrýt' : 'Zobrazit'}" title="${on ? 'Skrýt' : 'Zobrazit'}">${svg(on ? 'eye' : 'eyeoff', 15)}</button>`;
  const d = li('lv1', `${tw('doc', true)}<span class="ico">${svg('doc', 16)}</span><span class="lbl"></span>`);
  $('.lbl', d).textContent = doc.name || 'Bez názvu';
  if (!open.doc) return;
  li('lv2' + (doc.vis.__origin === false ? ' off' : ''), `${tw('', false)}${eye('__origin', doc.vis.__origin !== false)}<span class="ico">${svg('origin', 16)}</span><span class="lbl">Počátek</span>`);
  const bodies = cur.bodies;
  li('lv2' + (bodiesVisible() ? '' : ' off'), `${tw('bodies', bodies.length)}${eye('__bodies', bodiesVisible())}<span class="ico">${svg('folder', 16)}</span><button class="lbl" data-selall="1" title="Klepnutím vyberete všechna tělesa">Tělesa</button><span class="cnt">${bodies.length}</span>`);
  if (open.bodies) for (const b of bodies) {
    const n = li('lv3' + (sel.has(b.id) ? ' sel' : '') + (isVis(b.id) ? '' : ' off'), `${eye(b.id, isVis(b.id))}<span class="ico">${svg('bodyi', 16)}</span>`);
    if (renaming === b.id) {
      const inp = document.createElement('input'); inp.className = 'ren'; inp.value = bodyName(b); inp.maxLength = 40; inp.id = 'ren-' + b.id; n.appendChild(inp);
      setTimeout(() => { inp.focus(); inp.select(); }, 0);
      const done = ok => { if (renaming !== b.id) return; renaming = null; if (ok && inp.value.trim()) { doc.names[b.id] = inp.value.trim(); pushHist(); saveDoc(); } refresh(); };
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') done(true); else if (e.key === 'Escape') done(false); e.stopPropagation(); });
      inp.addEventListener('blur', () => done(true));
    } else {
      const lb = document.createElement('button'); lb.className = 'lbl'; lb.textContent = bodyName(b); lb.dataset.body = b.id; lb.title = 'Dvojklikem přejmenujete'; n.appendChild(lb);
    }
  }
  const sks = Array.from(cur.sketches.values());
  li('lv2' + (sketchesVisible() ? '' : ' off'), `${tw('sketches', sks.length)}${eye('__sketches', sketchesVisible())}<span class="ico">${svg('folder', 16)}</span><span class="lbl">Skici</span><span class="cnt">${sks.length}</span>`);
  if (open.sketches) for (const f of sks) {
    const selSk = (cmd && cmd.sketch === f.id) || (tlSel !== null && doc.features[tlSel] && doc.features[tlSel].id === f.id);
    const n = li('lv3' + (selSk ? ' sel' : '') + (isVis(f.id) ? '' : ' off'), `${eye(f.id, isVis(f.id))}<span class="ico">${svg('sketchi', 16)}</span>`);
    const lb = document.createElement('button'); lb.className = 'lbl'; lb.textContent = f.name || 'Skica'; lb.dataset.sketch = f.id; lb.title = 'Klepnutím vyberete (např. pro Vysunutí), dvojklikem upravíte skicu'; n.appendChild(lb);
  }
}
$('#tree').addEventListener('click', e => {
  const t = e.target.closest('[data-tw]'); if (t && t.dataset.tw) { open[t.dataset.tw] = !open[t.dataset.tw]; renderBrowser(); return; }
  const ey = e.target.closest('[data-eye]');
  if (ey) { const k = ey.dataset.eye; doc.vis[k] = doc.vis[k] === false; if (doc.vis[k] === true) delete doc.vis[k]; saveDoc(); syncSketches(); styleBodies(); renderBrowser(); return; }
  const b = e.target.closest('[data-body]');
  if (b) {
    /* a click re-renders the tree, so the browser's own dblclick never reaches the label: a second click on the same
       body within 450 ms renames it */
    const id = b.dataset.body, now = performance.now(), dbl = lastTreeClick.id === id && now - lastTreeClick.t < 450 && !e.ctrlKey && !e.metaKey && !e.shiftKey;
    lastTreeClick = dbl ? { id: null, t: 0 } : { id, t: now };
    if (dbl && !cmd && !sk) { renaming = id; renderBrowser(); return; }
    bodyClick(id, e.ctrlKey || e.metaKey || e.shiftKey); return;
  }
  if (e.target.closest('[data-selall]')) { selectAll(); return; }
  const sk1 = e.target.closest('[data-sketch]');
  if (sk1) {
    if (cmd && cmd.onSketch) { cmd.onSketch(sk1.dataset.sketch); return; }
    if (cmd || sk) return;
    const i = doc.features.findIndex(x => x.id === sk1.dataset.sketch);
    if (i >= 0) { sel = new Set(); tlSel = i; styleBodies(); renderBrowser(); renderTimeline(); updateInfo(); }
  }
});
let lastTreeClick = { id: null, t: 0 };
/* right click (long press on a phone) in the browser: the same menu as on the body in the view */
$('#tree').addEventListener('contextmenu', e => {
  if (e.target.closest('input')) return;
  e.preventDefault();
  if (cmd || sk) return;
  const b = e.target.closest('[data-body]'); if (b) { bodyContext(e, b.dataset.body); return; }
  const s = e.target.closest('[data-sketch]');
  if (s) {
    const id = s.dataset.sketch, i = doc.features.findIndex(f => f.id === id);
    showCtx(e.clientX, e.clientY + 4, [
      ['Upravit skicu', () => editFeature(i), i < 0],
      [isVis(id) ? 'Skrýt' : 'Zobrazit', () => { doc.vis[id] = !isVis(id); if (doc.vis[id]) delete doc.vis[id]; saveDoc(); syncSketches(); renderBrowser(); }]
    ]);
  }
});
$('#tree').addEventListener('dblclick', e => {
  const b = e.target.closest('[data-body]'); if (b && !cmd && !sk) { renaming = b.dataset.body; renderBrowser(); return; }
  const s = e.target.closest('[data-sketch]');
  if (s && !cmd && !sk) { const i = doc.features.findIndex(f => f.id === s.dataset.sketch); if (i >= 0) editFeature(i); }
});
$('#bw-toggle').addEventListener('click', () => {
  const bw = $('#browser'), narrow = window.matchMedia('(max-width: 760px)').matches;
  if (narrow) bw.classList.toggle('open-m'); else bw.classList.toggle('collapsed');
  const c = narrow ? !bw.classList.contains('open-m') : bw.classList.contains('collapsed');
  $('#bw-toggle').innerHTML = svg(c ? 'chevr' : 'chev', 14);
});

function bodyClick(id, multi) {
  if (cmd && cmd.onBody) { cmd.onBody(id); return; }
  if (cmd || sk) return;
  if (multi) { if (sel.has(id)) sel.delete(id); else sel.add(id); } else sel = new Set([id]);
  tlSel = null; styleBodies(); renderBrowser(); renderTimeline(); updateInfo();
}

/* ================= timeline ================= */
function featureTitle(i) {
  const f = doc.features[i];
  if (f.type === 'sketch') return f.name || 'Skica';
  if (f.type === 'boxpose') return f.state === 'open' ? 'Otevřená krabička' : 'Zavřená krabička';
  const cl = g => g.type === 'thread' && !!g.kind && g.kind !== 'm'; /* closures share the thread feature */
  let n = 0; for (let j = 0; j <= i; j++) { const g = doc.features[j]; if (g.type === f.type && cl(g) === cl(f)) n++; }
  return (cl(f) ? 'Uzávěr víčka' : Engine.FEATURE_LABEL[f.type]) + ' ' + n;
}
const TL_ICON = { spring: 'spring', buckle: 'buckle', libpart: 'articulate', jointpart: 'articulate', articulate: 'articulate', blob: 'blob', skin: 'skin', sweep: 'sweep', loft: 'loft', deform: 'deform', lattice: 'lattice', softmove: 'softmove', subdiv: 'subdiv', sculpt: 'sculpt', remesh: 'remesh', hollow: 'hollow', flatbase: 'flatbase', pegsplit: 'pegsplit', puzzle: 'puzzle', text3d: 'sktext', movefaces: 'pressface', shell: 'shell', hole: 'hole', offsetface: 'pressface', faceedit: 'faceedit', splitface: 'splitface', mergefaces: 'mergefaces', bendface: 'bendface', ribs: 'ribs', splitbody: 'splitbody', curvecut: 'curvecut', center: 'center', scale: 'scale', thread: 'thread', rotate: 'rotate', revolve: 'revolve', mirror: 'mirror', pattern: 'pattern', import: 'import', sketch: 'sketchi', extrude: 'extrude', box: 'box', cylinder: 'cylinder', sphere: 'sphere', cone: 'cone', torus: 'torus', bolt: 'bolt', nut: 'nut', hinge: 'hinge', latch: 'latch', boxpose: 'simulate', fillet: 'fillet', chamfer: 'chamfer', combine: 'combine', move: 'move', del: 'del' };
function renderTimeline() {
  const tr = $('#tltrack'); tr.innerHTML = '';
  const m = viewMarker === null ? doc.marker : viewMarker;
  if (!doc.features.length) { tr.innerHTML = '<span class="tlempty">Časová osa je prázdná. Začněte příkazem Vytvořit skicu.</span>'; $('#tlname').textContent = ''; return; }
  const mark = () => { const s = document.createElement('span'); s.className = 'tlmark'; s.title = 'Značka historie'; tr.appendChild(s); };
  doc.features.forEach((f, i) => {
    if (i === m) mark();
    const b = document.createElement('button');
    const err = i < m ? cur.status[i] : null;
    b.className = 'tli' + (i >= m ? ' rolled' : '') + (f.off ? ' off' : '') + (err ? ' err' : '') + (tlSel === i ? ' sel' : '');
    b.dataset.i = i;
    b.title = featureTitle(i) + (f.off ? ' (potlačeno)' : '') + (err ? ' – chyba: ' + err : '') + '\nDvojklikem upravíte, pravým tlačítkem další volby';
    b.innerHTML = `<span class="ico">${svg(f.type === 'thread' && f.kind && f.kind !== 'm' ? 'closure' : TL_ICON[f.type] || 'box', 19)}</span>`;
    tr.appendChild(b);
  });
  if (m >= doc.features.length) mark();
  $('#tlname').textContent = tlSel !== null && doc.features[tlSel] ? featureTitle(tlSel) : '';
  const btns = { first: m > 0, prev: m > 0, next: m < doc.features.length, last: m < doc.features.length };
  for (const k in btns) $('#tl-' + k).disabled = !btns[k] || !!cmd || !!sk;
}
$('#tltrack').addEventListener('click', e => {
  const b = e.target.closest('.tli'); if (!b || cmd || sk) return;
  const i = +b.dataset.i, f = doc.features[i];
  tlSel = i;
  const body = f.type === 'fillet' || f.type === 'chamfer' ? f.body : f.type === 'combine' ? f.target : (meshes.has(f.id) ? f.id : null);
  sel = body && meshes.has(body) ? new Set([body]) : new Set();
  styleBodies(); renderBrowser(); renderTimeline(); updateInfo();
});
$('#tltrack').addEventListener('dblclick', e => { const b = e.target.closest('.tli'); if (b && !cmd && !sk) editFeature(+b.dataset.i); });
$('#tltrack').addEventListener('contextmenu', e => {
  e.preventDefault();
  const b = e.target.closest('.tli'); if (!b || cmd || sk) return;
  const i = +b.dataset.i, f = doc.features[i];
  tlSel = i; renderTimeline();
  showCtx(e.clientX, e.clientY, [
    ['Upravit prvek', () => editFeature(i), f.type === 'del'],
    [f.off ? 'Obnovit prvek' : 'Potlačit prvek', () => { f.off = !f.off; if (!f.off) delete f.off; commit(); }],
    ['Přesunout značku sem', () => { doc.marker = i + 1; commit(); }],
    null,
    ['Odstranit prvek', () => deleteFeature(i)]
  ]);
});
function deleteFeature(i) {
  doc.features.splice(i, 1);
  if (i < doc.marker) doc.marker--;
  tlSel = null; commit();
}
function moveMarker(m) { doc.marker = Math.max(0, Math.min(doc.features.length, m)); tlSel = null; commit(); }
$('#tl-first').addEventListener('click', () => moveMarker(0));
$('#tl-prev').addEventListener('click', () => moveMarker(doc.marker - 1));
$('#tl-next').addEventListener('click', () => moveMarker(doc.marker + 1));
$('#tl-last').addEventListener('click', () => moveMarker(doc.features.length));

function showCtx(x, y, items) {
  const m = $('#ctxmenu'); m.innerHTML = '';
  for (const it of items) {
    if (!it) { m.appendChild(document.createElement('hr')); continue; }
    const b = document.createElement('button'); b.textContent = it[0]; b.disabled = !!it[2];
    b.addEventListener('click', () => { m.hidden = true; it[1](); });
    m.appendChild(b);
  }
  m.hidden = false;
  const w = m.offsetWidth, h = m.offsetHeight;
  m.style.left = Math.max(8, Math.min(x, window.innerWidth - w - 8)) + 'px';
  m.style.top = Math.max(8, Math.min(y - h, window.innerHeight - h - 8)) + 'px';
}
document.addEventListener('pointerdown', e => { const m = $('#ctxmenu'); if (!m.hidden && !m.contains(e.target)) m.hidden = true; });
/* kruhové menu: items [label, icon, fn] round the point (a long press on a touch screen, Q on a keyboard) */
function showPie(x, y, items) {
  let m = $('#pie'); if (!m) { m = document.createElement('div'); m.id = 'pie'; m.className = 'pie'; document.body.appendChild(m); }
  const R = items.length > 6 ? 92 : 80, cx = Math.max(R + 60, Math.min(x, window.innerWidth - R - 60)), cy = Math.max(R + 40, Math.min(y, window.innerHeight - R - 40));
  m.innerHTML = `<button class="pie-x" aria-label="Zavřít" style="left:${cx}px;top:${cy}px">${svg('close', 16)}</button>` + items.map(([l, ic], i) => {
    const a = -Math.PI / 2 + i / items.length * Math.PI * 2;
    return `<button class="pie-b" data-i="${i}" style="left:${cx + Math.cos(a) * R}px;top:${cy + Math.sin(a) * R}px"><span class="ico">${svg(ic, 18)}</span><span>${l}</span></button>`;
  }).join('');
  m.hidden = false;
  $$('.pie-b', m).forEach(b => b.addEventListener('click', ev => { ev.stopPropagation(); m.hidden = true; items[+b.dataset.i][2](); }));
  $('.pie-x', m).addEventListener('click', () => { m.hidden = true; });
}
document.addEventListener('pointerdown', e => { const m = $('#pie'); if (m && !m.hidden && !e.target.closest('.pie-b, .pie-x')) m.hidden = true; }, true);
document.addEventListener('keydown', e => { const m = $('#pie'); if (e.key === 'Escape' && m && !m.hidden) { m.hidden = true; e.stopPropagation(); } }, true);
/* the pie for selected flat faces in Plochy */
function facePie(x, y) {
  const list = faceList(); if (!list.length || !list.every(f => f.kind === 'plane' && f.bodyId === list[0].bodyId)) return false;
  const go = t => () => { setFaceMode(false, true); startFaceEdit(undefined, undefined, list.slice(), t); };
  showPie(x, y, [['Vytáhnout', 'extrude', go('ext')], ['Vsadit', 'shell', go('inset')], ['Posunout', 'move', go('move')], ['Otočit', 'rotate', go('rot')],
    ['Velikost', 'scale', go('scale')], ['Řez smyčkou', 'splitbody', go('loop')], ['Duplikovat', 'skdup', go('dup')], ['Rozdělit', 'splitface', () => startSplitFace(undefined, undefined, list[0])], ['Další…', 'menu', () => faceContext({ clientX: x, clientY: y, button: 2 })]]);
  return true;
}

/* short help for every tool: shown as the button's tooltip (with its name and key) */
const TOOL_TIPS = {
  rpaint: 'Barva a materiál tělesa (matný či lesklý plast, kov, pryž, průhledný) pro vzhled a obrázek modelu', rface: 'Obarví jednotlivé plochy, třeba části pro vícebarevný tisk', rscene: 'Pozadí, osvětlení, jas a stín pod modelem', rturn: 'Model se pomalu otáčí dokola', rshot: 'Uloží obrázek PNG z aktuálního pohledu ve zvoleném rozlišení', rvideo: 'Uloží video MP4 nebo GIF s otáčejícím se modelem', rturnslow: 'Pomalé otáčení modelu', rturnmid: 'Střední rychlost otáčení', rturnfast: 'Rychlé otáčení modelu', rturnset: 'Nastavit, za kolik sekund se model otočí dokola', rturnrev: 'Otáčet opačným směrem',
  sketch: 'Nakreslí 2D profil na rovinu nebo rovnou plochu tělesa; z něj pak vznikne těleso', extrude: 'Vysune uzavřený profil skici do tělesa, nebo ho vyřízne z tělesa',
  revolve: 'Otočí profil skici kolem osy (čára skici nebo osa X / Y / Z)', thread: 'Vnější nebo vnitřní závit na válcové ploše, s vůlí pro tisk',
  texture: 'Vzor na povrchu válce nebo rovné plochy (kamínky, šestiúhelníky, žebra…), nebo motiv ze skici', box: 'Kvádr zadaných rozměrů', cylinder: 'Válec', sphere: 'Koule', cone: 'Kužel nebo komolý kužel', torus: 'Prstenec (torus)',
  text3d: 'Vystouplý nebo vyrytý text zvoleným písmem', bolt: 'Šroub podle normy (M3–M12) s modelovaným závitem', nut: 'Matice podle normy (normální nebo nízká)',
  hinge: 'Pant: samostatný, na šroub, pro krabičku tištěnou vcelku nebo ohebný', latch: 'Západka krabičky: jazýček s háčkem a lištou', buckle: 'Spona pro řemínek nebo popruh (samec a samice)', spring: 'Pružina tlačná, plochá nebo spirálová – tisknutelná bez podpěr', jointpart: 'Hotové kloubové díly (kulový kloub, čep…) k vložení do modelu',
  fillet: 'Zaoblí vybrané hrany (vnější i vnitřní)', chamfer: 'Zkosí vybrané hrany', hole: 'Díra: prostá, pro šroub, se zahloubením nebo pro matici, s vůlí pro tisk', shell: 'Vydlabe těleso na zadanou tloušťku stěny, s otevřenými plochami',
  move: 'Posune nebo otočí tělesa, i jako kopii', scale: 'Změní velikost v procentech nebo na přesný rozměr', rotate: 'Otočí tělesa kolem osy', facemode: 'Režim výběru ploch: klepnutím vyberete plochu a upravíte ji',
  faceedit: 'Modelování ploch jako v Blenderu: vytáhnout, vsadit, posunout, otočit, změnit velikost', combine: 'Spojí, odečte nebo protne tělesa', splitbody: 'Rozřízne těleso rovinou nebo plochou na dva díly', curvecut: 'Rozřízne těleso podél křivky klepnuté na modelu',
  center: 'Zarovná tělesa k počátku, k jinému tělesu nebo plochu na plochu', mirror: 'Zrcadlí tělesa podle roviny', pattern: 'Pole kopií: v řadě, v mřížce nebo dokola', del: 'Odstraní vybraná tělesa',
  selall: 'Vybere všechna tělesa', measure: 'Změří vzdálenost, úhel, průměr nebo délku hrany', simulate: 'Víko krabičky s pantem, nebo otáčení a posun libovolných těles, s kontrolou kolizí', motion: 'Otáčení nebo posun těles v rozsahu s kontrolou kolizí',
  orient: 'Navrhne natočení na podložce s nejmenšími podpěrami', puzzle: 'Rozdělí velký model na díly, které se vejdou na tiskárnu, se zámky nebo kolíky', slicer: 'Připraví 3MF pro Bambu Studio, PrusaSlicer, OrcaSlicer nebo Curu', import: 'Vloží STL, OBJ, 3MF, DXF, SVG nebo návrh SkicaCAD',
  blob: 'Měkce slité tvary (koule, kapsle…) pro postavičky', skin: 'Těleso z kostry bodů s tloušťkou v každém bodě', sweep: 'Profil tažený po křivce', loft: 'Plynulý přechod mezi profily v několika skicách',
  deform: 'Ohnout, zkroutit, zúžit nebo zploštit těleso', lattice: 'Deformace mřížkou: táhnete body mřížky kolem tělesa', softmove: 'Táhne místo na tělese a okolí se plynule přizpůsobí', subdiv: 'Vyhladí těleso dělením (z krychle oblý kámen)',
  sculpt: 'Sochání štětcem: nafouknout, stáhnout, vyhladit, uchopit', remesh: 'Převede těleso na rovnoměrnou síť (před sochaním nebo deformací)', articulate: 'Rozdělí těleso na články spojené klouby tištěnými vcelku', flatbase: 'Zarovná spodek tělesa, aby stálo a dobře se tisklo',
  pegsplit: 'Rozřízne těleso a díly spojí kolíkem, snap-fitem, rybinou nebo kloubem', hollow: 'Vydutí tělesa s otvorem (pryskyřice, odlehčení)', printcheck: 'Ukáže převisy a příliš tenké stěny',
  line: 'Úsečky a lomená čára; klepnutím na první bod obrys uzavřete', spline: 'Hladká křivka přes body, nebo kreslená od ruky', rect: 'Obdélník z rohu nebo ze středu', circle: 'Kružnice ze středu nebo ze dvou rohů', ellipse: 'Elipsa',
  ngon: 'Pravidelný mnohoúhelník', slot: 'Drážka (dvě půlkružnice spojené rovně)', sksegtrim: 'Odstraní úsek čáry mezi průsečíky', skcons: 'Přepne kreslení pomocných čar (netvoří profil)', skdel: 'Smaže vybrané prvky skici',
  skfillet: 'Zaoblí rohy obdélníku nebo obrysu', skoffset: 'Odsazená kopie obrysu', sktrim: 'Sjednotí, odečte nebo protne obrysy', skjoin: 'Spojí otevřené čáry do uzavřeného obrysu', skmirror: 'Zrcadlí prvek podle osy, nebo kreslí zrcadlově',
  skimport: 'Vloží DXF nebo SVG do skici', finish: 'Ukončí skicu a vrátí se k tělesům',
  kh: 'Úsečka bude vodorovná', kv: 'Úsečka bude svislá', kpar: 'Dvě úsečky budou rovnoběžné', kperp: 'Dvě úsečky budou kolmé', keq: 'Stejná délka úseček nebo stejný poloměr kružnic', kconc: 'Dvě kružnice se stejným středem',
  kcoin: 'Dva body (konce čar, středy kružnic) splynou', ktan: 'Úsečka a kružnice (nebo dvě kružnice) se dotýkají', kfix: 'Prvek se při řešení vazeb nehýbe', kdel: 'Odebere vazby prvku'
};
const tipTitle = (id, label, key) => label + (key ? ' (' + key + ')' : '') + (TOOL_TIPS[id] ? ' – ' + TOOL_TIPS[id] : '');
/* sketch constraint tools (see solveSketchCons) */
const CONS_TOOLS = { kh: 'Vodorovně', kv: 'Svisle', kpar: 'Rovnoběžně', kperp: 'Kolmo', keq: 'Stejná délka', kconc: 'Soustředně', kcoin: 'Shodný bod', ktan: 'Tečně', kfix: 'Pevně', kdel: 'Odebrat vazbu' };
/* ================= ribbon ================= */
/* compact ribbon: a plain item is [id, label, key]; a menu is { menu, label, items } and opens a drop-down list of items
   (rarely used or related tools); its button shows the tool used last */
const RIBBON = {
  solid: [
    ['Vytvořit', [['sketch', 'Vytvořit skicu', 'D'], ['extrude', 'Vysunutí', 'E'], ['revolve', 'Rotace'], ['thread', 'Závit', 'T'], ['texture', 'Textura'],
      { menu: 'prim', label: 'Základní tělesa', items: [['box', 'Krychle'], ['cylinder', 'Válec'], ['sphere', 'Koule'], ['cone', 'Kužel'], ['torus', 'Torus'], ['text3d', 'Text']] },
      { menu: 'parts', label: 'Součásti', items: [['bolt', 'Šroub'], ['nut', 'Matice'], ['hinge', 'Pant'], ['latch', 'Západka'], ['buckle', 'Spona'], ['spring', 'Pružina'], ['jointpart', 'Kloubové díly'], ['closure', 'Uzávěr víčka']] }]],
    ['Upravit', [{ menu: 'edge', label: 'Hrany', items: [['fillet', 'Zaoblení', 'F'], ['chamfer', 'Zkosení']] }, ['hole', 'Díra', 'H'], ['shell', 'Skořepina'], ['move', 'Přesunout', 'M'], ['scale', 'Měřítko', 'S'], ['rotate', 'Otočit', 'R'], ['facemode', 'Plochy', 'G'], ['faceedit', 'Modelovat'],
      { menu: 'shape', label: 'Tvar', items: [['combine', 'Kombinovat'], ['splitbody', 'Rozříznout'], ['curvecut', 'Rozříznout křivkou']] },
      { menu: 'xform', label: 'Uspořádat', items: [['center', 'Zarovnat'], ['mirror', 'Zrcadlit'], ['pattern', 'Pole']] },
      ['del', 'Odstranit', 'Del']]],
    ['Nástroje', [['selall', 'Vybrat vše', 'Ctrl+A'], ['measure', 'Měřit', 'I'], ['rpaint', 'Barva'], ['simulate', 'Simulace'],
      { menu: 'print', label: 'Pro tisk', items: [['orient', 'Orientace pro tisk'], ['puzzle', 'Rozdělit na díly'], ['slicer', 'Otevřít ve sliceru']] }, ['import', 'Importovat']]]
  ],
  organic: [
    ['Tvořit', [['blob', 'Měkké spojení'], ['skin', 'Kostra'], ['sweep', 'Tažení po křivce'], ['loft', 'Přechod profilů']]],
    ['Deformovat', [['deform', 'Deformace'], ['lattice', 'Mřížka'], ['softmove', 'Měkký posun'], ['subdiv', 'Vyhladit dělením']]],
    ['Sochat', [['sculpt', 'Sochat'], ['remesh', 'Přesíťovat']]],
    ['Pro tisk', [['articulate', 'Kloubový model'], ['flatbase', 'Plochá podstava'], ['pegsplit', 'Konektory'], ['puzzle', 'Rozdělit na díly'], ['orient', 'Orientace pro tisk'], ['hollow', 'Vydutit'], ['printcheck', 'Kontrola tisku']]]
  ],
  render: [
    ['Barvy', [['rpaint', 'Barva tělesa'], ['rface', 'Barva plochy']]],
    ['Scéna', [['rscene', 'Prostředí'], { menu: 'turn', label: 'Otáčet', items: [['rturn', 'Otáčet / zastavit'], ['rturnslow', 'Pomalu (otáčka za 30 s)'], ['rturnmid', 'Středně (otáčka za 15 s)'], ['rturnfast', 'Rychle (otáčka za 6 s)'], ['rturnset', 'Vlastní rychlost…'], ['rturnrev', 'Opačným směrem']] }]],
    ['Výstup', [['rshot', 'Uložit obrázek'], ['rvideo', 'Uložit video']]]
  ],
  sketch: [
    ['Vytvořit', [['line', 'Čára', 'L'], ['spline', 'Křivka', 'K'], ['rect', 'Obdélník', 'R'], ['circle', 'Kružnice', 'C'],
      { menu: 'skshape', label: 'Další tvary', items: [['ellipse', 'Elipsa', 'E'], ['ngon', 'Mnohoúhelník', 'P'], ['slot', 'Drážka', 'D']] }]],
    ['Upravit', [['sksegtrim', 'Oříznout', 'T'], ['skcons', 'Pomocná', 'Q'], ['skdel', 'Smazat', 'Del'],
      { menu: 'skedit', label: 'Úpravy skici', items: [['skfillet', 'Zaoblit rohy'], ['skoffset', 'Odsadit', 'O'], ['sktrim', 'Kombinovat', 'X'], ['skjoin', 'Spojit', 'J'], ['skmirror', 'Zrcadlit', 'M']] },
      { menu: 'skvaz', label: 'Vazby', items: Object.entries(CONS_TOOLS).map(([k, l]) => [k, l]) }]],
    ['Dokončit', [['skimport', 'DXF / SVG'], ['finish', 'Dokončit skicu', 'Enter']]]
  ]
};
const ribMem = {};
const itemPressed = id => sk ? (SK_TOOLS.includes(id) ? sk.tool === id : id === 'skcons' ? !!sk.consMode : null) : id === 'facemode' ? faceMode : id === 'rturn' ? rTurn : R_TURN_SEC[id] ? rTurn && rTurnSec() === R_TURN_SEC[id] : id === 'rturnrev' ? !!settings.rTurnRev : null;
let ribTab = 'solid'; /* TĚLESO, ORGANICKÉ or RENDER (the sketch tab replaces them while a sketch is open) */
function renderRibbon() {
  const mode = sk ? 'sketch' : ribTab, body = $('#rbody');
  closeRibMenu();
  $('#tab-sketch').hidden = !sk;
  $('#tab-solid').setAttribute('aria-selected', String(!sk && ribTab === 'solid'));
  $('#tab-org').setAttribute('aria-selected', String(!sk && ribTab === 'organic'));
  $('#tab-sketch').setAttribute('aria-selected', String(!!sk));
  $('#tab-render').setAttribute('aria-selected', String(!sk && ribTab === 'render'));
  $('#tab-solid').disabled = !!sk; $('#tab-org').disabled = !!sk; $('#tab-render').disabled = !!sk;
  $('.ribbon').classList.toggle('rnd', !sk && ribTab === 'render');
  setRenderMode(!sk && ribTab === 'render');
  $('.ribbon').classList.toggle('org', !sk && ribTab === 'organic');
  const btn = ([id, label, key]) => { const pr = itemPressed(id); return `<button class="tool${id === 'finish' ? ' finish' : ''}" data-cmd="${id}" title="${tipTitle(id, label, key)}"${pr === null ? '' : ` aria-pressed="${pr}"`}><span class="ico">${svg(id, 24)}</span><span>${label}</span></button>`; };
  body.innerHTML = RIBBON[mode].map(([g, items]) => `<div class="rgroup"><div class="rtools">${items.map(it => {
    if (!it.menu) return btn(it);
    const on = it.items.find(x => itemPressed(x[0])), shown = on || it.items.find(x => x[0] === ribMem[it.menu]) || it.items[0];
    return `<button class="tool tmenu" data-menu="${it.menu}" aria-haspopup="true" aria-expanded="false" title="${it.label}"${on ? ' aria-pressed="true"' : ''}><span class="ico">${svg(shown[0], 24)}</span><span>${it.label}<i class="caret" aria-hidden="true"></i></span></button>`;
  }).join('')}</div><div class="rlabel">${g}</div></div>`).join('');
}
$('#tab-solid').addEventListener('click', () => { if (sk) return; if (cmd && cmd.rtool) endCmd(false); ribTab = 'solid'; renderRibbon(); });
$('#tab-org').addEventListener('click', () => { if (sk) return; if (cmd && cmd.rtool) endCmd(false); ribTab = 'organic'; renderRibbon(); });
$('#tab-render').addEventListener('click', () => { if (sk) return; if (cmd) endCmd(false); ribTab = 'render'; renderRibbon(); });
function closeRibMenu() { const m = document.getElementById('ribmenu'); if (m) m.remove(); document.querySelectorAll('#rbody [data-menu][aria-expanded="true"]').forEach(b => b.setAttribute('aria-expanded', 'false')); }
function openRibMenu(btn) {
  const was = btn.getAttribute('aria-expanded') === 'true';
  closeRibMenu(); if (was) return;
  const def = RIBBON[sk ? 'sketch' : ribTab].flatMap(g => g[1]).find(x => x.menu === btn.dataset.menu); if (!def) return;
  const m = document.createElement('div'); m.id = 'ribmenu'; m.className = 'ribmenu'; m.setAttribute('role', 'menu');
  m.innerHTML = def.items.map(([id, label, key]) => { const pr = itemPressed(id); return `<button role="menuitem" data-cmd="${id}" title="${TOOL_TIPS[id] || ''}"${pr ? ' aria-pressed="true"' : ''}><span class="ico">${svg(id, 22)}</span><span class="lbl">${label}</span>${key ? `<kbd>${key}</kbd>` : ''}</button>`; }).join('');
  m.addEventListener('click', e => { const b = e.target.closest('[data-cmd]'); if (!b) return; ribMem[def.menu] = b.dataset.cmd; closeRibMenu(); runCommand(b.dataset.cmd); renderRibbon(); });
  document.body.append(m);
  const r = btn.getBoundingClientRect();
  m.style.left = Math.max(8, Math.min(r.left, window.innerWidth - m.offsetWidth - 8)) + 'px';
  m.style.top = r.bottom + 2 + 'px';
  btn.setAttribute('aria-expanded', 'true');
}
document.addEventListener('pointerdown', e => { if (!e.target.closest || e.target.closest('#ribmenu, [data-menu]')) return; closeRibMenu(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeRibMenu(); });
$('#rbody').addEventListener('click', e => { const mb = e.target.closest('[data-menu]'); if (mb) { openRibMenu(mb); return; } });
$('#rbody').addEventListener('click', e => { const b = e.target.closest('[data-cmd]'); if (b) runCommand(b.dataset.cmd); });
const SK_TOOLS = ['line', 'spline', 'rect', 'circle', 'ellipse', 'ngon', 'slot', 'skfillet', 'skoffset', 'sktext', 'sktrim', 'sksegtrim', 'skjoin', 'skmirror', 'kh', 'kv', 'kpar', 'kperp', 'keq', 'kconc', 'kcoin', 'ktan', 'kfix', 'kdel'];
function runCommand(id) {
  $('#ctxmenu').hidden = true;
  if (sk) {
    if (id === 'finish') finishSketch(true);
    else if (id === 'skdel') deleteSketchEntity();
    else if (id === 'skcons') toggleCons();
    else if (SK_TOOLS.includes(id)) setSketchTool(sk.tool === id ? null : id);
    else if (id === 'skimport') pickImportFile('.dxf,.svg');
    return;
  }
  if (cmd) endCmd(false);
  /* a modelling command leaves the render view: the model is shown as for modelling again */
  if (ribTab === 'render' && !R_CMDS.includes(id) && !['selall', 'del', 'undo', 'redo'].includes(id)) { ribTab = 'solid'; renderRibbon(); }
  switch (id) {
    case 'rpaint': startPaintBody(); break;
    case 'rface': startPaintFace(); break;
    case 'rscene': startRenderScene(); break;
    case 'rturn': rTurn = !rTurn; rTurnT = 0; controls.autoRotate = false; renderRibbon(); requestRender(); break;
    case 'rturnslow': case 'rturnmid': case 'rturnfast': settings.rTurnSec = R_TURN_SEC[id]; saveSettings(); rTurn = true; rTurnT = 0; renderRibbon(); requestRender(); break;
    case 'rturnrev': settings.rTurnRev = !settings.rTurnRev; saveSettings(); renderRibbon(); break;
    case 'rturnset': startTurnSpeed(); break;
    case 'rshot': startRenderShot(); break;
    case 'rvideo': startRenderVideo(); break;
    case 'sketch': startSketchCmd(); break;
    case 'extrude': startExtrude(); break;
    case 'box': case 'cylinder': case 'sphere': case 'cone': case 'torus': startPrimitive(id); break;
    case 'text3d': startText(); break;
    case 'bolt': case 'nut': startFastener(id); break;
    case 'hinge': startHinge(); break;
    case 'latch': startLatch(); break;
    case 'fillet': case 'chamfer': startEdgeMod(id); break;
    case 'combine': startCombine(); break;
    case 'hole': startHole(); break;
    case 'shell': startShell(); break;
    case 'splitbody': startSplitBody(); break;
    case 'move': startMove(); break;
    case 'rotate': startRotate(); break;
    case 'thread': startThread(); break;
    case 'closure': { let k = 'bay'; try { k = localStorage.getItem('skicacad.closure') || 'bay'; } catch (e) { /* no storage */ } startThread(undefined, null, k); break; }
    case 'texture': startTexture(); break;
    case 'scale': startScale(); break;
    case 'center': startCenter(); break;
    case 'orient': startOrient(); break;
    case 'motion': startMotion(); break;
    case 'slicer': startSlicer(); break;
    case 'selall': if (faceMode) setFaceMode(false); selectAll(); break;
    case 'facemode': setFaceMode(!faceMode); break;
    case 'faceedit': { const l = faceMode && selFace ? faceList().filter(x => x.kind === 'plane') : []; if (faceMode) setFaceMode(false, true); startFaceEdit(undefined, undefined, l.length ? l : null); break; }
    case 'pressface': startPressFace(); break;
    case 'buckle': startBuckle(); break;
    case 'spring': startSpring(); break;
    case 'libpart': startLibPart(); break;
    case 'jointpart': startJointPart(); break;
    case 'blob': case 'skin': case 'sweep': case 'loft': case 'deform': case 'lattice': case 'softmove': case 'subdiv': case 'sculpt': case 'remesh':
    case 'hollow': case 'flatbase': case 'pegsplit': case 'puzzle': case 'articulate': case 'printcheck': case 'curvecut': startOrganic(id); break;
    case 'revolve': startRevolve(); break;
    case 'mirror': startMirror(); break;
    case 'pattern': startPattern(); break;
    case 'measure': startMeasure(); break;
    case 'simulate': {
      /* a model with a hinged or latched lid opens the lid simulation, anything else free motion */
      const lid = cur.bodies.some(b => b.swing || cur.bodies.some(r => r.rides === b.id) || doc.features.some(f => (f.type === 'latch' || f.type === 'hinge') && f.lid === b.id));
      if (lid) startSimulate(); else startMotion(); break;
    }
    case 'import': pickImportFile('.stl,.obj,.dxf,.svg,.zip'); break;
    case 'del': deleteSelected(); break;
  }
}

/* ================= font picker: every font's name drawn in the font itself (from its own glyph outlines) ================= */
const fontSvgCache = new Map();
function fontSampleSVG(key, bold) {
  const ck = key + (bold ? 'B' : ''); if (fontSvgCache.has(ck)) return fontSvgCache.get(ck);
  const row = SKICA_FONT_LIST.find(r => r[0] === key) || SKICA_FONT_LIST[0];
  const loops = skicaTextLoops({ t: 'text', s: row[1], x: 0, y: 0, h: 10, font: row[0], bold: !!bold, kern: true });
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const l of loops) for (const [x, y] of l) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  /* the same frame for every font (capital height 10 at the same place, room for descenders), so the names line up */
  void y0; void y1;
  const r1 = v => Math.round(v * 100) / 100, d = loops.map(l => 'M' + l.map(([x, y]) => r1(x - x0) + ' ' + r1(13 - y)).join('L') + 'Z').join('');
  const w = r1(x1 - x0 + 0.5), out = `<svg class="fsample" viewBox="0 0 ${w} 17" width="${r1(w * 20 / 17)}" height="20" preserveAspectRatio="xMinYMid meet" aria-label="${row[1]}" role="img"><path fill-rule="evenodd" d="${d}"/></svg>`;
  fontSvgCache.set(ck, out); return out;
}
function fontPickerHTML(attrs, value) {
  const v = SKICA_FONT_LIST.some(r => r[0] === value) ? value : 'sans';
  return `<div class="fpick" ${attrs} data-value="${v}"><button type="button" class="fpick-cur" data-fpick-toggle title="Písmo">${fontSampleSVG(v)}<i class="caret" aria-hidden="true"></i></button>`
    + `<div class="fpick-list" hidden role="listbox">${SKICA_FONT_LIST.map(r => `<button type="button" role="option" data-fv="${r[0]}" aria-pressed="${r[0] === v}" title="${r[1]}">${fontSampleSVG(r[0])}</button>`).join('')}</div></div>`;
}
function fontPickerSet(el, v) {
  if (!el) return; el.dataset.value = v;
  $('.fpick-cur', el).innerHTML = fontSampleSVG(v) + '<i class="caret" aria-hidden="true"></i>';
  $$('[data-fv]', el).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.fv === v)));
}
/* ================= dialog framework ================= */
/* a choice row whose labels do not fit beside the field label gets the whole width (label above it); segmented buttons
   that still do not fit wrap their text onto two lines. Measured from the shown (possibly translated) text. */
let fitCanvas = null;
function fitDialogRows(el) {
  if (!el || el.hidden) return;
  const body = $('.dbody', el); if (!body) return;
  const cs = getComputedStyle(body), full = body.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  if (!(full > 0)) return;
  const ctx = (fitCanvas = fitCanvas || document.createElement('canvas')).getContext('2d');
  const tw = (node, txt) => { const st = getComputedStyle(node); ctx.font = `${st.fontWeight} ${st.fontSize} ${st.fontFamily}`; return ctx.measureText(txt).width; };
  for (const row of $$('.frow', body)) {
    const seg = $('.seg', row) || $('.btnrow', row), sel = $('.fsel', row); if (!seg && !sel) continue;
    if (!$('.fl, label', row)) { if (seg && seg.classList.contains('seg')) { const bs = $$('button', seg); seg.classList.toggle('wrap', bs.length * Math.max(...bs.map(b => tw(b, b.textContent) + 10)) > full); } continue; }
    row.classList.remove('wide'); if (seg) seg.classList.remove('wrap');
    const side = full - 100 - 8;
    let need;
    if (seg) { const bs = $$('button', seg), gap = seg.classList.contains('btnrow') ? 4 : 1; need = bs.length * Math.max(...bs.map(b => tw(b, b.textContent) + 18)) + bs.length * gap; }
    else need = Math.max(...[...sel.options].map(o => tw(sel, o.textContent))) + 34;
    if (need <= side) continue;
    row.classList.add('wide');
    if (seg && need > full) seg.classList.add('wrap');
  }
}
window.addEventListener('resize', () => fitDialogRows($('#dialog')));
if (window.I18N) I18N.onChange(() => requestAnimationFrame(() => fitDialogRows($('#dialog'))));
let dlg = null;
function openDialog(spec) {
  const el = $('#dialog'); el.hidden = false;
  const rows = spec.fields.map(f => {
    const id = 'dlg-' + f.id;
    switch (f.k) {
      case 'sel': return `<div class="frow" data-row="${f.id}"><span class="fl">${f.label}</span><button class="selbtn" id="${id}" data-sel="${f.id}"><span class="dot"></span><span class="tx"></span></button></div>`;
      case 'num': return `<div class="frow" data-row="${f.id}"><label for="${id}">${f.label}</label><span class="fnum"><input id="${id}" data-f="${f.id}" inputmode="decimal" autocomplete="off"><span class="u">${f.unit ?? 'mm'}</span></span></div>`
        + (f.range ? `<div class="frow frange-row" data-row="${f.id}-r"><input type="range" class="frange" id="${id}-r" data-f="${f.id}" data-range="1" min="${f.range[0]}" max="${f.range[1]}" step="${f.range[2] || 1}" aria-label="${f.label}"></div>` : '');
      case 'xyz': return `<div class="frow wide" data-row="${f.id}"><span class="fl">${f.label}</span><div class="xyz">${['x', 'y', 'z'].map((a, j) => `<span class="fnum"><span class="ax ax-${a}">${a.toUpperCase()}</span><input id="${id}-${j}" data-f="${f.id}" data-j="${j}" inputmode="decimal" autocomplete="off" aria-label="${f.label} ${a.toUpperCase()}"></span>`).join('')}</div></div>`;
      case 'opt': return `<div class="frow" data-row="${f.id}"><label for="${id}">${f.label}</label><select class="fsel" id="${id}" data-f="${f.id}">${f.options.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></div>`;
      case 'seg': return `<div class="frow" data-row="${f.id}"><span class="fl">${f.label}</span><div class="seg" id="${id}" data-seg="${f.id}">${f.options.map(([v, l]) => `<button data-v="${v}" aria-pressed="false">${l}</button>`).join('')}</div></div>`;
      case 'btns': return `<div class="frow" data-row="${f.id}"><span class="fl">${f.label}</span><div class="btnrow${f.options.length === 1 ? ' one' : ''}">${f.options.map(([v, l]) => `<button class="btn sm" data-btn="${f.id}" data-v="${v}" aria-pressed="false">${l}</button>`).join('')}</div></div>`;
      case 'font': return `<div class="frow wide" data-row="${f.id}"><span class="fl">${f.label}</span>${fontPickerHTML(`id="${id}" data-fpick="${f.id}"`, f.value)}</div>`;
      case 'area': return `<div class="frow wide" data-row="${f.id}">${f.label ? `<label for="${id}">${f.label}</label>` : ''}<textarea class="ftextarea" id="${id}" data-f="${f.id}" rows="${f.rows || 2}"></textarea></div>`;
      case 'chk': return `<label class="chk" data-row="${f.id}"><input type="checkbox" id="${id}" data-f="${f.id}"><span>${f.label}</span></label>`;
      case 'note': return `<div class="note" id="${id}"></div>`;
      case 'swatch': return `<div class="frow wide" data-row="${f.id}"><span class="fl">${f.label}</span><div class="swatches" id="${id}" data-sw="${f.id}">${R_SWATCH.map(([c, n]) => `<button class="sw" data-c="${c}" style="background:${c}" title="${n}" aria-label="${n}" aria-pressed="false"></button>`).join('')}<label class="sw custom" title="Vlastní barva"><input type="color" aria-label="Vlastní barva"></label></div></div>`;
    }
    return '';
  }).join('');
  el.innerHTML = `<div class="phead"><span class="ico">${svg(spec.icon, 18)}</span><span class="t"></span><button class="ibtn" data-act="help" aria-label="Nápověda" title="Nápověda k tomuto nástroji">${svg('help', 15)}</button><button class="ibtn" data-act="cancel" aria-label="Zavřít">${svg('close', 14)}</button></div>
    <div class="dbody">${rows}</div>
    <div class="dfoot"><button class="btn" data-act="cancel">Zrušit</button><button class="btn primary" data-act="ok">OK</button></div>`;
  $('.phead .t', el).textContent = spec.title;
  requestAnimationFrame(() => fitDialogRows(el));
  dlg = {
    spec,
    get(id) {
      const f = spec.fields.find(x => x.id === id); if (!f) return undefined;
      if (f.k === 'num') return parseNum($('#dlg-' + id).value);
      if (f.k === 'xyz') return [0, 1, 2].map(j => parseNum($(`#dlg-${id}-${j}`).value) || 0);
      if (f.k === 'opt') return $('#dlg-' + id).value;
      if (f.k === 'chk') return $('#dlg-' + id).checked;
      if (f.k === 'area') return $('#dlg-' + id).value;
      if (f.k === 'font') return $('#dlg-' + id).dataset.value;
      if (f.k === 'seg') { const b = $(`#dlg-${id} [aria-pressed="true"]`); return b ? b.dataset.v : null; }
      if (f.k === 'swatch') return $('#dlg-' + id).dataset.value;
      return undefined;
    },
    set(id, v) {
      const f = spec.fields.find(x => x.id === id); if (!f) return;
      if (f.k === 'num') { const el2 = $('#dlg-' + id); if (document.activeElement !== el2) el2.value = fmtc(v, 3); const r = $('#dlg-' + id + '-r'); if (r && document.activeElement !== r && isFinite(v)) r.value = String(v); }
      else if (f.k === 'xyz') v.forEach((x, j) => { const el2 = $(`#dlg-${id}-${j}`); if (document.activeElement !== el2) el2.value = fmtc(x, 3); });
      else if (f.k === 'opt') $('#dlg-' + id).value = v;
      else if (f.k === 'chk') $('#dlg-' + id).checked = !!v;
      else if (f.k === 'area') { const el2 = $('#dlg-' + id); if (document.activeElement !== el2) el2.value = v; }
      else if (f.k === 'font') fontPickerSet($('#dlg-' + id), v);
      else if (f.k === 'seg') $$(`#dlg-${id} button`).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
      else if (f.k === 'note') { const n = $('#dlg-' + id); n.textContent = v || ''; n.classList.toggle('err', !!(v && v.startsWith('!'))); if (v && v.startsWith('!')) n.textContent = v.slice(1); }
      else if (f.k === 'swatch') { const w = $('#dlg-' + id), c = String(v || '').toLowerCase(); w.dataset.value = c; let hit = false; $$('[data-c]', w).forEach(b => { const on = b.dataset.c.toLowerCase() === c; hit = hit || on; b.setAttribute('aria-pressed', String(on)); }); const cu = $('.custom', w); cu.classList.toggle('on', !hit); if (!hit) cu.style.background = c; else cu.style.background = ''; $('input', cu).value = /^#[0-9a-f]{6}$/.test(c) ? c : '#888888'; }
      else if (f.k === 'sel') { const b = $('#dlg-' + id); $('.tx', b).textContent = v.text; b.classList.toggle('has', !!v.has); b.classList.toggle('active', !!v.active); }
    },
    okEnabled(on) { $('[data-act="ok"]', el).disabled = !on; },
    setOptions(id, options, value) { const sel = $('#dlg-' + id); sel.innerHTML = options.map(([v, l]) => `<option value="${v}">${l}</option>`).join(''); if (value !== undefined) sel.value = String(value); },
    show(id, on) { const r = $(`#dialog [data-row="${id}"]`); if (r) r.hidden = !on; const r2 = $(`#dialog [data-row="${id}-r"]`); if (r2) r2.hidden = !on; },
    label(id, t) { const l = $(`#dialog [data-row="${id}"] label, #dialog [data-row="${id}"] .fl`); if (l && t) l.textContent = t; },
    okLabel(t) { $('[data-act="ok"]', el).textContent = t; }
  };
  spec.fields.forEach(f => { if (f.value !== undefined) dlg.set(f.id, f.value); });
  return dlg;
}
function closeDialog() { const el = $('#dialog'); el.hidden = true; el.innerHTML = ''; dlg = null; }
$('#dialog').addEventListener('click', e => {
  if (cmd && !sk && !e.target.closest('input, textarea, select')) cmdTick(); /* fields make their step on 'change' */
  const ft = e.target.closest('[data-fpick-toggle]');
  if (ft) { const L = $('.fpick-list', ft.parentElement); L.hidden = !L.hidden; return; }
  const fv = e.target.closest('[data-fv]');
  if (fv) {
    const pk = fv.closest('.fpick'), v = fv.dataset.fv; $('.fpick-list', pk).hidden = true; fontPickerSet(pk, v);
    if (pk.dataset.fpick && dlg && dlg.spec.onChange) dlg.spec.onChange(pk.dataset.fpick);
    else if (pk.dataset.fent !== undefined && sk) { const t = sk.f.ents[+pk.dataset.fent]; if (t && t.t === 'text') { if (v === 'sans') delete t.font; else t.font = v; renderPalette(); redrawSketch(); } }
    return;
  }
  const a = e.target.closest('[data-act]');
  if (a && a.dataset.act === 'help') { openManual(sk && !dlg ? '4. Skicování' : dlg ? dlg.spec.title : ''); return; }
  if (a) { if (a.dataset.act === 'ok') { if (sk) finishSketch(true); else okCmd(); } else { if (sk) finishSketch(false); else endCmd(false); } return; }
  const sb = e.target.closest('[data-sel]'); if (sb && dlg && dlg.spec.onSel) { dlg.spec.onSel(sb.dataset.sel); return; }
  const bt = e.target.closest('[data-btn]'); if (bt && dlg && dlg.spec.onBtn) { dlg.spec.onBtn(bt.dataset.btn, bt.dataset.v); return; }
  const sw = e.target.closest('[data-c]'); if (sw && dlg) { const id = sw.parentElement.dataset.sw; dlg.set(id, sw.dataset.c); dlg.spec.onChange && dlg.spec.onChange(id); return; }
  const sg = e.target.closest('[data-seg] button');
  if (sg && dlg) { const id = sg.parentElement.dataset.seg; dlg.set(id, sg.dataset.v); dlg.spec.onChange && dlg.spec.onChange(id); }
});
/* the colour picker of a swatch row: the picked colour becomes the row's value */
$('#dialog').addEventListener('input', e => { if (e.target.type !== 'color' || !dlg) return; const w = e.target.closest('[data-sw]'); if (!w) return; dlg.set(w.dataset.sw, e.target.value); dlg.spec.onChange && dlg.spec.onChange(w.dataset.sw, true); }, true);
/* a slider under a number field writes its value into the field (the field stays the source of the value) */
const syncRange = t => { if (t && t.dataset && t.dataset.range) { const n = $('#dlg-' + t.dataset.f); if (n) n.value = fmtc(parseFloat(t.value), 3); } };
$('#dialog').addEventListener('input', e => { syncRange(e.target); const f = e.target.dataset && e.target.dataset.f; if (f && dlg && dlg.spec.onChange && e.target.type !== 'checkbox' && e.target.tagName !== 'SELECT') dlg.spec.onChange(f, true); });
$('#dialog').addEventListener('change', e => {
  if (cmd && !sk) cmdTick();
  syncRange(e.target);
  const f = e.target.dataset && e.target.dataset.f; if (f && dlg && dlg.spec.onChange) dlg.spec.onChange(f);
  if (sk && e.target.dataset.ent) onPaletteChange(e.target);
  if (sk && e.target.id === 'pal-ngon') { const v = Math.round(parseNum(e.target.value)); if (v >= 3 && v <= 64) sk.ngonN = v; e.target.value = sk.ngonN; redrawSketch(); }
  if (sk && e.target.id === 'pal-ghost') { sk.ghost = e.target.checked; styleBodies(); skGridGhost(); redrawSketch(); }
  if (sk && e.target.id === 'pal-dims') { settings.skDims = e.target.checked; saveSettings(); requestRender(); }
  if (sk && e.target.id === 'pal-symc') { const v = parseNum(e.target.value); if (isFinite(v)) symState().c = v; e.target.value = fmtc(symState().c, 3); redrawSketch(); }
  if (sk && e.target.id === 'pal-symlive') { symState().live = e.target.checked; sk.symN = sk.f.ents.length; redrawSketch(); }
  if (sk && e.target.id === 'pal-offd') { const v = parseNum(e.target.value); if (v > 0) sk.offD = v; e.target.value = fmtc(sk.offD, 3); }
  if (sk && e.target.id === 'pal-txt') { const t = e.target.value.trim(); if (t) sk.txt.s = t.slice(0, 200); e.target.value = sk.txt.s; redrawSketch(); }
  if (sk && e.target.id === 'pal-txth') { const v = parseNum(e.target.value); if (v > 0) sk.txt.h = Math.min(1000, v); e.target.value = fmtc(sk.txt.h, 3); redrawSketch(); }
  if (sk && e.target.id === 'pal-txtb') { sk.txt.bold = e.target.checked; redrawSketch(); }
  if (sk && sk.imp && /^pal-imp[whs]$/.test(e.target.id)) {
    const m = sk.imp, v = parseNum(e.target.value), k = e.target.id.slice(-1), bw = m.r.bbox[2] - m.r.bbox[0], bh = m.r.bbox[3] - m.r.bbox[1];
    const sc = !(v > 0) ? m.scale : k === 's' ? v : k === 'w' ? (bw > 0 ? v / bw : m.scale) : (bh > 0 ? v / bh : m.scale);
    skImpApply(Math.min(1e5, Math.max(1e-6, sc)), m.center);
  }
  if (sk && sk.imp && e.target.id === 'pal-impc') skImpApply(sk.imp.scale, e.target.checked);
  if (sk && sk.imp && /^pal-imp[xy]$/.test(e.target.id)) { const v = parseNum(e.target.value); if (isFinite(v)) sk.imp['d' + e.target.id.slice(-1)] = v; skImpApply(sk.imp.scale, sk.imp.center); }
  if (sk && e.target.id === 'pal-fr') { const v = parseNum(e.target.value); if (v > 0) sk.frR = v; e.target.value = fmtc(sk.frR, 3); }
});
$('#dialog').addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); e.target.blur(); if (sk) return; setTimeout(() => { if (cmd && cmd.onEnter && cmd.onEnter()) return; okCmd(); }, 0); }
  else if (e.key === 'Escape') { e.preventDefault(); e.target.blur(); if (cmd && !sk && cmd.onEsc) cmd.onEsc(); }
});

/* ================= command lifecycle ================= */
let cmd = null;
function beginCmd(c) {
  cmd = c; tlSel = null;
  c._hist = []; c._fut = [];
  /* the first step is the state right after the command opened its dialog (init runs straight after beginCmd) */
  queueMicrotask(() => { if (cmd === c) { c._last = cmdSnap(c); updateUndo(); } });
  if (c.editIndex !== undefined && c.editIndex !== null) {
    viewMarker = c.editIndex; refresh();
    /* editing an earlier step shows the model as it was at that step; say so, otherwise later moves look undone
       (the text shows itself where the later steps put it, so it needs no note) */
    if (c.editIndex < doc.marker - 1) setTimeout(() => { if (cmd === c && !c.finalPose) toast('Upravujete dřívější krok: model je zobrazený ve stavu tohoto kroku. Pozdější kroky (posun, měřítko…) se po potvrzení znovu použijí.'); }, 50);
  }
  renderTimeline(); updateUndo();
}
function endCmd(applied) {
  if (!cmd) return;
  const c = cmd; cmd = null;
  if (c.cleanup) c.cleanup(applied);
  closeDialog(); clearGroup(G.overlay); clearGroup(G.preview); setPrompt(''); bodyTint.clear();
  transform.detach();
  G.planes.visible = false;
  if (!applied && viewMarker !== null) { viewMarker = null; refresh(); }
  else { styleBodies(); renderTimeline(); updateUndo(); }
  dom.style.cursor = '';
}
function okCmd() {
  if (!cmd || !cmd.ok) return;
  const f = cmd.ok();
  if (!f) return;
  const c = cmd;
  /* bodies hidden in the browser are left alone: a cut, join or intersect only works on the visible ones it touches.
     The hidden ones are remembered in the feature (skip), so later rebuilds give the same result; editing the feature
     takes the visibility at that moment again (show the body and edit the feature to include it). */
  const hid = cur.bodies.filter(b => !bodiesVisible() || !isVis(b.id)).map(b => b.id);
  for (const g of Array.isArray(f) ? f : [f]) {
    if (!g || (g.op || 'new') === 'new' || (g.targets && g.targets.length)) continue;
    if (hid.length) g.skip = hid; else delete g.skip;
  }
  if (c.editIndex !== undefined && c.editIndex !== null) doc.features[c.editIndex] = f;
  else if (Array.isArray(f)) { doc.features.splice(doc.marker, 0, ...f); doc.marker += f.length; }
  else { doc.features.splice(doc.marker, 0, f); doc.marker++; }
  if (c.after) c.after(f);
  viewMarker = null;
  endCmd(true);
  commit();
}
function editFeature(i) {
  const f = doc.features[i]; if (!f) return;
  if (cmd) endCmd(false);
  const ef = clone(f);
  switch (f.type) {
    case 'sketch': viewMarker = i; refresh(); enterSketch(ef, i); break;
    case 'extrude': startExtrude(i, ef); break;
    case 'box': case 'cylinder': case 'sphere': case 'cone': case 'torus': startPrimitive(f.type, i, ef); break;
    case 'text3d': startText(i, ef); break;
    case 'bolt': case 'nut': startFastener(f.type, i, ef); break;
    case 'hinge': startHinge(i, ef); break;
    case 'latch': startLatch(i, ef); break;
    case 'boxpose': startSimulate(i, ef); break;
    case 'fillet': case 'chamfer': startEdgeMod(f.type, i, ef); break;
    case 'blob': case 'skin': case 'sweep': case 'loft': case 'deform': case 'lattice': case 'softmove': case 'subdiv': case 'sculpt': case 'remesh':
    case 'hollow': case 'flatbase': case 'pegsplit': case 'puzzle': case 'articulate': case 'curvecut': startOrganic(f.type, i, ef); break;
    case 'buckle': startBuckle(i, ef); break;
    case 'spring': startSpring(i, ef); break;
    case 'libpart': startLibPart(i, ef); break;
    case 'jointpart': startJointPart(i, ef); break;
    case 'combine': startCombine(i, ef); break;
    case 'move': startMove(i, ef); break;
    case 'rotate': startRotate(i, ef); break;
    case 'thread': startThread(i, ef); break;
    case 'texture': startTexture(i, ef); break;
    case 'scale': startScale(i, ef); break;
    case 'center': startCenter(i, ef); break;
    case 'offsetface': case 'movefaces': startPressFace(i, ef); break;
    case 'hole': startHole(i, ef); break;
    case 'shell': startShell(i, ef); break;
    case 'splitface': startSplitFace(i, ef); break;
    case 'faceedit': startFaceEdit(i, ef); break;
    case 'bendface': startBendFace(i, ef); break;
    case 'ribs': startRibs(i, ef); break;
    case 'splitbody': startSplitBody(i, ef); break;
    case 'revolve': startRevolve(i, ef); break;
    case 'mirror': startMirror(i, ef); break;
    case 'pattern': startPattern(i, ef); break;
    case 'import': startImportMesh(null, i, ef); break;
    default: toast('Tento prvek nemá parametry k úpravě.');
  }
}
const OPS = [['new', 'Nové těleso'], ['join', 'Spojit'], ['cut', 'Vyříznout'], ['intersect', 'Průnik']];
const OP_COLOR = op => (op === 'cut' ? tok.danger : op === 'intersect' ? tok.orange : tok.accent);
function previewMesh(polys, op) {
  const m = meshFromPolys(polys, new THREE.MeshStandardMaterial({ color: OP_COLOR(op).clone(), transparent: true, opacity: 0.5, roughness: 0.5, metalness: 0.05, depthWrite: false, side: THREE.DoubleSide }));
  noRay(m);
  const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(K.edgeSegments(polys), 3));
  m.add(noRay(new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ color: OP_COLOR(op).clone() }))));
  m.renderOrder = 3; return m;
}
const anyOverlap = tool => cur.bodies.some(b => isVis(b.id) && Engine.overlaps(b.polys, tool));
const snapV = v => (settings.gridSnap ? Math.round(v / settings.snap) * settings.snap : Math.round(v * 1000) / 1000);

/* ================= sketch: plane pick ================= */
let sketchOffset = 0; /* the last offset used, so several sketches one above another are quick to make */
function startSketchCmd() {
  const c = {
    hover: null, off: sketchOffset,
    init() {
      G.planes.visible = true;
      setPrompt('Vyberte rovinu počátku nebo rovinnou plochu tělesa');
      openDialog({ title: 'Vytvořit skicu', icon: 'sketch', fields: [{ k: 'note', id: 'n', value: 'Klepněte na jednu z rovin XY, XZ, YZ nebo na rovinnou plochu modelu.' },
        { k: 'num', id: 'off', label: 'Odsazení roviny', value: this.off }, { k: 'note', id: 'n2', value: 'Skica se posune o zadanou vzdálenost kolmo od vybrané roviny (např. pro Přechod profilů).' }],
        onChange: id => { const v = dlg.get('off'); if (isFinite(v)) this.off = v; } }).okEnabled(false);
      requestRender();
    },
    pick(ev) {
      ray.setFromCamera(evNdc(ev), cam());
      const hb = hitBodies(ev);
      ray.setFromCamera(evNdc(ev), cam());
      const hp = ray.intersectObjects(planeMeshes, false)[0];
      if (hb && (!hp || hb.distance <= hp.distance + 1e-6)) {
        const { pi, poly } = polyOfHit(hb), polys = hb.object.userData.polys;
        if (smoothFor(polys)[pi]) return { bad: true };
        const cen = poly.v.reduce((a, v) => K.vadd(a, K.vmul(v, 1 / poly.v.length)), [0, 0, 0]), g = K.planarFace(polys, poly.n, poly.w, cen);
        return { face: true, plane: facePlane(poly.n, poly.w, g ? g.map(i => polys[i]) : [poly]), polys, key: planeKey(poly) };
      }
      if (hp) return { plane: hp.object.userData.plane, mesh: hp.object };
      return null;
    },
    onMove(ev) {
      const p = this.pick(ev);
      clearGroup(G.overlay);
      planeMeshes.forEach(m => { m.material.opacity = 0.16; });
      dom.style.cursor = p && !p.bad ? 'pointer' : '';
      if (!p || p.bad) return requestRender();
      if (p.face) G.overlay.add(faceOverlay(p.polys, p.key, tok.accent, 0.35));
      else p.mesh.material.opacity = 0.38;
      requestRender();
    },
    onClick(ev) {
      const p = this.pick(ev);
      if (!p) return;
      if (p.bad) { toast('Skicu lze umístit jen na rovinnou plochu.'); return; }
      const off = this.off || 0; sketchOffset = off;
      endCmd(true);
      planeMeshes.forEach(m => { m.material.opacity = 0.16; });
      const n = doc.features.filter(f => f.type === 'sketch').length + 1;
      const plane = off ? { ...p.plane, o: p.plane.o.map((x, i) => Math.round((x + p.plane.n[i] * off) * 1e4) / 1e4) } : p.plane;
      enterSketch({ id: newId(), type: 'sketch', name: 'Skica ' + n, plane, ents: [] }, null);
    },
    cleanup() { planeMeshes.forEach(m => { m.material.opacity = 0.16; }); }
  };
  beginCmd(c); c.init();
}

/* ================= sketch mode ================= */
let sk = null; /* {f, editIndex, tool, draft, selEnt, hoverPt} */
const skGridMat = { minor: null, major: null };
function cutsBody(P) {
  for (const b of cur.bodies) {
    if (!(bodiesVisible() && isVis(b.id))) continue;
    const bb = K.bbox(b.polys); let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < 8; i++) { const p = [i & 1 ? bb.max[0] : bb.min[0], i & 2 ? bb.max[1] : bb.min[1], i & 4 ? bb.max[2] : bb.min[2]]; const d = (p[0] - P.o[0]) * P.n[0] + (p[1] - P.o[1]) * P.n[1] + (p[2] - P.o[2]) * P.n[2]; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    if (lo < -0.05 && hi > 0.05) return true;
  }
  return false;
}
function enterSketch(f, editIndex) {
  sk = { f, editIndex, tool: null, draft: null, selEnt: -1, cursor: null, snapPt: null, ngonN: 6, frR: 2, offD: 2, offIn: false, txt: { s: 'Text', h: 10, bold: true } };
  if (!f.ents) f.ents = [];
  sk.hist = []; sk.fut = []; sk.lastJSON = skJSON();
  /* a sketch taken from a face is resized uniformly by default (its outline keeps its shape) */
  if (f.orig) sk.uniform = true;
  /* a sketch plane that runs through a body (e.g. the XZ plane through a centred cylinder): the bodies are shown see-through,
     or the body would hide the sketch; the palette can switch it */
  sk.ghost = cutsBody(f.plane);
  sel = new Set(); styleBodies();
  G.grid.visible = false;
  buildSketchGrid();
  syncSketches();
  renderRibbon(); renderTimeline(); updateUndo(); updateInfo();
  openPalette();
  redrawSketch();
  setSketchTool(f.ents.length ? null : 'rect');
  const P = f.plane;
  let center = v3(P.o);
  const bb = new THREE.Box3();
  for (const e of f.ents) for (const p of keyPoints([e])) bb.expandByPoint(P3(P, p[0], p[1]));
  if (!bb.isEmpty()) center = bb.getCenter(new V3());
  const rad = bb.isEmpty() ? 70 : Math.max(bb.getSize(new V3()).length() / 2 + 15, 30);
  viewTo(v3(P.n), center, rad);
}
function buildSketchGrid() {
  clearGroup(G.skwork);
  const P = sk.f.plane, ext = 250, step = 10, mi = [], ma = [];
  for (let i = -ext; i <= ext; i += step) {
    const arr = i % 50 === 0 ? ma : mi;
    const a = P3(P, i, -ext, -0.01), b = P3(P, i, ext, -0.01), c = P3(P, -ext, i, -0.01), d = P3(P, ext, i, -0.01);
    arr.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, d.x, d.y, d.z);
  }
  /* the grid is drawn over everything (depthTest off): on a face of a body it would otherwise fight with the face and flicker or vanish when zooming */
  const g1 = noRay(new THREE.LineSegments(lineGeo(mi), new THREE.LineBasicMaterial({ color: tok.grid, transparent: true, opacity: 0.8, depthWrite: false, depthTest: false })));
  const g2 = noRay(new THREE.LineSegments(lineGeo(ma), new THREE.LineBasicMaterial({ color: tok['grid-major'], transparent: true, opacity: 0.9, depthWrite: false, depthTest: false })));
  g1.renderOrder = g2.renderOrder = -2;
  /* 1 mm lines, shown only when zoomed in far enough (see render) */
  const fl = [];
  for (let i = -ext; i <= ext; i += 1) { if (i % step === 0) continue; const a = P3(P, i, -ext, 0), b = P3(P, i, ext, 0), c = P3(P, -ext, i, 0), d = P3(P, ext, i, 0); fl.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, d.x, d.y, d.z); }
  const gf = noRay(new THREE.LineSegments(lineGeo(fl), new THREE.LineBasicMaterial({ color: tok.grid, transparent: true, opacity: 0.45, depthWrite: false, depthTest: false })));
  gf.name = 'fine'; gf.renderOrder = -3; gf.visible = false;
  const ax1 = P3(P, -ext, 0, -0.005), ax2 = P3(P, ext, 0, -0.005), ay1 = P3(P, 0, -ext, -0.005), ay2 = P3(P, 0, ext, -0.005);
  const axU = noRay(new THREE.Line(lineGeo([ax1.x, ax1.y, ax1.z, ax2.x, ax2.y, ax2.z]), new THREE.LineBasicMaterial({ color: 0xe5484d, transparent: true, opacity: 0.6, depthTest: false })));
  const axV = noRay(new THREE.Line(lineGeo([ay1.x, ay1.y, ay1.z, ay2.x, ay2.y, ay2.z]), new THREE.LineBasicMaterial({ color: 0x2f9e6a, transparent: true, opacity: 0.6, depthTest: false })));
  const work = new THREE.Group(); work.name = 'grid'; work.add(gf, g1, g2, axU, axV);
  for (const o of work.children) o.userData.ro = o.renderOrder;
  G.skwork.add(work); skGridGhost();
  const live = new THREE.Group(); live.name = 'live'; G.skwork.add(live);
}
/* with see-through bodies the grid is drawn after them (over them) and a little stronger, so it reads across a body */
function skGridGhost() {
  const w = sk && G.skwork.getObjectByName('grid'); if (!w) return;
  for (const o of w.children) {
    o.renderOrder = sk.ghost ? o.userData.ro + 5 : o.userData.ro;
    if (o.userData.op === undefined) { o.userData.op = o.material.opacity; o.userData.col = o.material.color.clone(); }
    /* the grid's own light colour vanishes on a pale body: across bodies it takes the ink colour, faint */
    const ax = o.isLine && !o.isLineSegments, maj = o.material === w.children[2].material;
    if (sk.ghost && !ax) { o.material.color.copy(tok.ink); o.material.opacity = o.name === 'fine' ? 0.15 : maj ? 0.5 : 0.3; }
    else { o.material.color.copy(o.userData.col); o.material.opacity = sk.ghost ? Math.min(1, o.userData.op + 0.3) : o.userData.op; }
  }
  requestRender();
}
/* ---------- sketch constraints (vazby) ----------
   Stored in the sketch as f.cons: { k: kind, a: ref, b: ref } with ref = { e: element key, s: segment / point index }.
   An element gets a key (e.k) when it is first constrained, so the constraint survives elements being added or
   removed; when its element is gone the constraint is dropped. Kinds: h, v (one segment), par, perp, eq (segments, or
   circles: equal radius), conc (circles), coin (points: line ends, circle centres), tan (segment + circle, or two
   circles), fix (one element never moves). A segment is a side of a line / closed outline (s = its index) or of a
   rectangle (s 0..3: bottom, right, top, left); a point is a vertex of a line (s = index) or a circle's centre (s = -1).
   After every change the solver moves the elements round the one being edited until all constraints hold. */
const CONS_GLYPH = { h: 'H', v: 'V', par: '∥', perp: '⊥', eq: '=', conc: '◎', coin: '●', tan: 'T', fix: '⚓' };
const CONS_ONE = { kh: 1, kv: 1, kfix: 1, kdel: 1 };
const entKey = e => e.k || (e.k = Math.random().toString(36).slice(2, 8));
function consIndex(f) { const m = new Map(); f.ents.forEach((e, i) => { if (e.k) m.set(e.k, i); }); return m; }
/* geometry behind a ref: a segment { a, b, set(a, b) }, a circle { c, r, setC, setR } or a point { p, set } */
function consSeg(e, s) {
  if (e.t === 'poly' && e.pts.length >= 2) {
    const n = e.pts.length, i = s, j = (s + 1) % n; if (i < 0 || i >= (e.closed ? n : n - 1)) return null;
    return { a: e.pts[i].slice(), b: e.pts[j].slice(), set: (a, b) => { e.pts[i] = a; e.pts[j] = b; }, rot: true };
  }
  if (e.t === 'rect') {
    const x0 = Math.min(e.x, e.x + e.w), x1 = Math.max(e.x, e.x + e.w), y0 = Math.min(e.y, e.y + e.h), y1 = Math.max(e.y, e.y + e.h);
    const C = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], i = ((s % 4) + 4) % 4;
    /* a rectangle stays upright: a side only changes its length (the opposite side stays put) */
    return { a: C[i], b: C[(i + 1) % 4], rot: false, setLen: L => { L = Math.max(0.01, L); if (i % 2 === 0) { const cx = (x0 + x1) / 2; e.x = cx - L / 2; e.w = L; } else { const cy = (y0 + y1) / 2; e.y = cy - L / 2; e.h = L; } },
      shift: (dx, dy) => { e.x += dx; e.y += dy; } };
  }
  return null;
}
function consCircle(e) { return e.t === 'circle' ? { c: [e.x, e.y], r: e.r, setC: c => { e.x = c[0]; e.y = c[1]; }, setR: r => { e.r = Math.max(0.01, r); } } : null; }
function consPoint(e, s) {
  if (e.t === 'circle' && s === -1) return { p: [e.x, e.y], set: p => { e.x = p[0]; e.y = p[1]; } };
  if (e.t === 'poly' && s >= 0 && s < e.pts.length) return { p: e.pts[s].slice(), set: p => { e.pts[s] = p; } };
  return null;
}
const r6 = x => Math.round(x * 1e6) / 1e6;
/* turn a segment about its middle to the direction d (or the opposite one, whichever is nearer) */
function segTo(S, d) {
  const m = [(S.a[0] + S.b[0]) / 2, (S.a[1] + S.b[1]) / 2], L = Math.hypot(S.b[0] - S.a[0], S.b[1] - S.a[1]) / 2;
  let u = [d[0], d[1]]; const ul = Math.hypot(u[0], u[1]) || 1; u = [u[0] / ul, u[1] / ul];
  if ((S.b[0] - S.a[0]) * u[0] + (S.b[1] - S.a[1]) * u[1] < 0) u = [-u[0], -u[1]];
  S.set([r6(m[0] - u[0] * L), r6(m[1] - u[1] * L)], [r6(m[0] + u[0] * L), r6(m[1] + u[1] * L)]);
}
const segDir = S => { const dx = S.b[0] - S.a[0], dy = S.b[1] - S.a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
const segLen = S => Math.hypot(S.b[0] - S.a[0], S.b[1] - S.a[1]);
/* one constraint: its error, and (when fixing) the change to the element that may move */
function consApply(f, c, idx, moving, fix) {
  const E = r => { const i = idx.get(r.e); return i === undefined ? null : f.ents[i]; };
  const ea = E(c.a), eb = c.b ? E(c.b) : null;
  if (!ea || (c.b && !eb)) return -1;
  const fixed = e => (f.cons || []).some(x => x.k === 'fix' && x.a.e === e.k);
  /* which side moves: not the one being edited and not a fixed one; the second by default */
  let mv = 'b';
  if (c.b) { const ia = idx.get(c.a.e), ib = idx.get(c.b.e); if (ib === moving || fixed(eb)) mv = 'a'; if ((mv === 'a' && (ia === moving || fixed(ea)))) return 0; }
  else if (fixed(ea)) return 0;
  const [A, B, ra, rb] = mv === 'b' ? [ea, eb, c.a, c.b] : [eb, ea, c.b, c.a];   /* A stays, B moves */
  switch (c.k) {
    case 'h': case 'v': {
      const S = consSeg(ea, c.a.s); if (!S || !S.rot) return 0;
      const d = segDir(S), err = c.k === 'h' ? Math.abs(d[1]) : Math.abs(d[0]);
      if (fix && err > 1e-7) segTo(S, c.k === 'h' ? [1, 0] : [0, 1]);
      return err * segLen(S);
    }
    case 'par': case 'perp': {
      const SA = consSeg(A, ra.s), SB = consSeg(B, rb.s); if (!SA || !SB) return 0;
      let d = segDir(SA); if (c.k === 'perp') d = [-d[1], d[0]];
      const db = segDir(SB), err = Math.abs(db[0] * d[1] - db[1] * d[0]);
      if (fix && err > 1e-7) { if (SB.rot) segTo(SB, d); else if (SA.rot) segTo(SA, c.k === 'perp' ? [-segDir(SB)[1], segDir(SB)[0]] : segDir(SB)); }
      return err * segLen(SB);
    }
    case 'eq': {
      const CA = consCircle(A), CB = consCircle(B);
      if (CA && CB) { const err = Math.abs(CA.r - CB.r); if (fix && err > 1e-7) CB.setR(CA.r); return err; }
      const SA = consSeg(A, ra.s), SB = consSeg(B, rb.s); if (!SA || !SB) return 0;
      const L = segLen(SA), err = Math.abs(segLen(SB) - L);
      if (fix && err > 1e-7) {
        if (SB.setLen) SB.setLen(L);
        else { const m = [(SB.a[0] + SB.b[0]) / 2, (SB.a[1] + SB.b[1]) / 2], d = segDir(SB); SB.set([r6(m[0] - d[0] * L / 2), r6(m[1] - d[1] * L / 2)], [r6(m[0] + d[0] * L / 2), r6(m[1] + d[1] * L / 2)]); }
      }
      return err;
    }
    case 'conc': {
      const CA = consCircle(A), CB = consCircle(B); if (!CA || !CB) return 0;
      const err = Math.hypot(CA.c[0] - CB.c[0], CA.c[1] - CB.c[1]); if (fix && err > 1e-7) CB.setC(CA.c); return err;
    }
    case 'coin': {
      const PA = consPoint(A, ra.s), PB = consPoint(B, rb.s); if (!PA || !PB) return 0;
      const err = Math.hypot(PA.p[0] - PB.p[0], PA.p[1] - PB.p[1]); if (fix && err > 1e-7) PB.set(PA.p.slice()); return err;
    }
    case 'tan': {
      let CA = consCircle(A), CB = consCircle(B);
      if (CA && CB) {
        const dx = CB.c[0] - CA.c[0], dy = CB.c[1] - CA.c[1], d = Math.hypot(dx, dy) || 1e-9;
        const want = d >= Math.max(CA.r, CB.r) ? CA.r + CB.r : Math.abs(CA.r - CB.r), err = Math.abs(d - want);
        if (fix && err > 1e-7) CB.setC([r6(CA.c[0] + dx / d * want), r6(CA.c[1] + dy / d * want)]);
        return err;
      }
      /* a segment and a circle: the circle moves square to the line, or the line moves square to itself */
      const circ = CA ? A : B, seg = CA ? B : A, sref = CA ? rb : ra, C = consCircle(circ), S = consSeg(seg, sref.s); if (!C || !S) return 0;
      const d = segDir(S), n = [-d[1], d[0]], off = (C.c[0] - S.a[0]) * n[0] + (C.c[1] - S.a[1]) * n[1], want = off >= 0 ? C.r : -C.r, err = Math.abs(off - want);
      if (fix && err > 1e-7) {
        if (B === circ) C.setC([r6(C.c[0] + n[0] * (want - off)), r6(C.c[1] + n[1] * (want - off))]);
        else { const t = -(want - off); if (S.rot) S.set([r6(S.a[0] + n[0] * t), r6(S.a[1] + n[1] * t)], [r6(S.b[0] + n[0] * t), r6(S.b[1] + n[1] * t)]); else if (S.shift) S.shift(n[0] * t, n[1] * t); }
      }
      return err;
    }
  }
  return 0;
}
/* make all constraints hold: a few sweeps; the element being edited stays as the user put it */
function solveSketchCons(f, moving = -1) {
  if (!f.cons || !f.cons.length) return true;
  const idx = consIndex(f);
  f.cons = f.cons.filter(c => idx.has(c.a.e) && (!c.b || idx.has(c.b.e)));
  let err = 0;
  for (let it = 0; it < 30; it++) {
    err = 0;
    for (const c of f.cons) { const e = consApply(f, c, idx, moving, true); if (e > err) err = e; }
    if (err < 1e-6) break;
  }
  return err < 1e-3;
}
/* the item under the pointer for a constraint: a point (line end, circle centre), a segment or a circle */
function consPick(ev, wantPoint) {
  const P = sk.f.plane, [mx, my] = evPx(ev); let best = null, bd = 12;
  sk.f.ents.forEach((e, ei) => {
    if (wantPoint) {
      const pts = e.t === 'poly' ? e.pts.map((p, s) => [p, s]) : e.t === 'circle' ? [[[e.x, e.y], -1]] : [];
      for (const [p, s] of pts) { const q = toPx(P3(P, p[0], p[1])), d = Math.hypot(q[0] - mx, q[1] - my); if (d < bd) { bd = d; best = { ei, s, kind: 'pt' }; } }
      return;
    }
    if (e.t === 'circle') {
      const c = toPx(P3(P, e.x, e.y)), q = toPx(P3(P, e.x + e.r, e.y)), rp = Math.hypot(q[0] - c[0], q[1] - c[1]), d = Math.abs(Math.hypot(mx - c[0], my - c[1]) - rp);
      if (d < bd) { bd = d; best = { ei, s: -1, kind: 'circle' }; }
      return;
    }
    const n = e.t === 'rect' ? 4 : e.t === 'poly' ? (e.closed ? e.pts.length : e.pts.length - 1) : 0;
    for (let k = 0; k < n; k++) {
      const S = consSeg(e, k); if (!S) continue;
      const [d] = segDist(mx, my, toPx(P3(P, S.a[0], S.a[1])), toPx(P3(P, S.b[0], S.b[1])));
      if (d < bd) { bd = d; best = { ei, s: k, kind: 'seg' }; }
    }
  });
  return best;
}
function consClick(ev) {
  const t = sk.tool, k = t.slice(1), want = t === 'kcoin';
  const h = consPick(ev, want);
  if (!h) { toast(want ? 'Klepněte na konec čáry nebo na střed kružnice.' : 'Klepněte na úsečku, stranu obdélníku nebo kružnici.'); return; }
  const e = sk.f.ents[h.ei], ref = { e: entKey(e), s: h.s };
  if (!sk.f.cons) sk.f.cons = [];
  if (t === 'kdel') {
    const n0 = sk.f.cons.length;
    sk.f.cons = sk.f.cons.filter(c => !((c.a.e === ref.e && (c.a.s === ref.s || c.k === 'fix')) || (c.b && c.b.e === ref.e && c.b.s === ref.s)));
    toast(n0 > sk.f.cons.length ? 'Vazby prvku odebrány' : 'Tento prvek žádnou vazbu nemá'); renderPalette(); redrawSketch(); return;
  }
  const isSeg = h.kind === 'seg', isCirc = h.kind === 'circle';
  const bad = m => { toast(m); sk.consA = null; redrawSketch(); };
  if (CONS_ONE[t]) {
    if (t === 'kfix') { if (!sk.f.cons.some(c => c.k === 'fix' && c.a.e === ref.e)) sk.f.cons.push({ k: 'fix', a: { e: ref.e, s: 0 } }); }
    else { if (!isSeg) return bad('Vodorovně a svisle lze nastavit jen úsečce.'); if (e.t === 'rect') return bad('Strany obdélníku jsou vždy vodorovné a svislé.'); sk.f.cons.push({ k, a: ref }); }
    solveSketchCons(sk.f, -1); renderPalette(); redrawSketch(); return;
  }
  if ((t === 'kpar' || t === 'kperp') && !isSeg) return bad('Rovnoběžně a kolmo lze nastavit dvěma úsečkám.');
  if (t === 'kconc' && !isCirc) return bad('Soustředně lze nastavit dvěma kružnicím.');
  if (!sk.consA) { sk.consA = { ...ref, kind: h.kind }; setPrompt(CONS_TOOLS[t] + ': klepněte na druhý prvek'); redrawSketch(); return; }
  const a = sk.consA; sk.consA = null;
  if (a.e === ref.e && a.s === ref.s) return bad('Vyberte dva různé prvky.');
  if (t === 'keq' && a.kind !== h.kind) return bad('Stejná délka: dvě úsečky, nebo stejný poloměr: dvě kružnice.');
  if (t === 'ktan' && !(a.kind === 'circle' || isCirc)) return bad('Tečně: úsečka a kružnice, nebo dvě kružnice.');
  if ((t === 'kpar' || t === 'kperp') && sk.f.ents.find(x => x.k === a.e)?.t === 'rect' && e.t === 'rect') return bad('Strany obdélníků jsou vždy vodorovné a svislé.');
  sk.f.cons.push({ k, a: { e: a.e, s: a.s }, b: ref });
  if (!solveSketchCons(sk.f, -1)) toast('Vazby si odporují, nepodařilo se je splnit všechny.');
  setPrompt(CONS_PROMPT[t]); renderPalette(); redrawSketch();
}
const CONS_PROMPT = {
  kh: 'Vodorovně: klepněte na úsečku', kv: 'Svisle: klepněte na úsečku', kpar: 'Rovnoběžně: klepněte na první úsečku, pak na druhou (ta se otočí)',
  kperp: 'Kolmo: klepněte na první úsečku, pak na druhou (ta se otočí)', keq: 'Stejná délka: klepněte na první úsečku (nebo kružnici), pak na druhou, která se jí přizpůsobí',
  kconc: 'Soustředně: klepněte na první kružnici, pak na druhou (ta se posune)', kcoin: 'Shodný bod: klepněte na konec čáry nebo střed kružnice, pak na druhý bod (ten se k prvnímu přesune)',
  ktan: 'Tečně: klepněte na úsečku nebo kružnici, pak na kružnici (ta se posune, aby se dotýkala)', kfix: 'Pevně: klepněte na prvek, který se při řešení vazeb nemá hýbat',
  kdel: 'Odebrat vazbu: klepněte na prvek, jeho vazby se odeberou'
};
/* the constraint marks in the dimension overlay: a small letter by each constrained segment, circle or point */
function consGlyphs(px) {
  const f = sk.f; if (!f.cons || !f.cons.length) return '';
  const idx = consIndex(f), out = [], used = new Map();
  const spot = (r, kind) => {
    const e = f.ents[idx.get(r.e)]; if (!e) return null;
    if (kind === 'fix') { const q = e.t === 'circle' ? [e.x, e.y + e.r] : e.t === 'rect' ? [e.x, e.y] : e.pts ? e.pts[0] : null; return q && px(q[0], q[1]); }
    if (kind === 'coin') { const P = consPoint(e, r.s); return P && px(P.p[0], P.p[1]); }
    if (e.t === 'circle') return px(e.x + e.r * 0.71, e.y + e.r * 0.71);
    const S = consSeg(e, r.s); return S && px((S.a[0] + S.b[0]) / 2, (S.a[1] + S.b[1]) / 2);
  };
  for (const c of f.cons) for (const r of c.b ? [c.a, c.b] : [c.a]) {
    const q = spot(r, c.k); if (!q || q[2] >= 1) continue;
    const key = r.e + ':' + r.s, n = used.get(key) || 0; used.set(key, n + 1);
    const x = q[0] + 10 + n * 13, y = q[1] - 10;
    out.push(`<g class="cg"><rect x="${x - 6}" y="${y - 7}" width="12" height="14" rx="3"/><text x="${x}" y="${y}">${CONS_GLYPH[c.k]}</text></g>`);
  }
  return out.join('');
}
function redrawSketch() {
  if (!sk) return;
  if (sk.f.cons && sk.f.cons.length) solveSketchCons(sk.f, sk.drag ? (sk.drag.ei !== undefined ? sk.drag.ei : sk.selEnt) : sk.selEnt);
  const live = G.skwork.getObjectByName('live'); clearGroup(live);
  const P = sk.f.plane, ents = sk.f.ents;
  /* profile fills */
  for (const r of Engine.regions(sk.f)) live.add(regionMesh(P, r, tok.orange, 0.2, 0.01));
  if (sk.f.orig) { const g = sketchLines(P, sk.f.orig.map(e => ({ ...e, cons: true })), new THREE.Color(0x8a94a0), 0.02); live.add(g); }
  live.add(sketchLines(P, ents, tok.sketch, 0.04));
  { const si = skSel(); if (si.length) live.add(sketchLines(P, si.map(i => ents[i]), tok.orange, 0.06)); }
  live.add(pointsObj(P, keyPoints(ents).slice(1), tok.sketch, 5));
  const d = draftEntity();
  if (d) { if (sk.consMode) d.cons = true; live.add(sketchLines(P, [d], tok.orange, 0.07)); }
  if (sk.offHover && (sk.tool === 'skoffset' || sk.tool === 'skmirror')) live.add(sketchLines(P, [{ ...sk.offHover, cons: true }], tok.accent, 0.08));
  { const ax = symAxis(); if (ax && (sk.tool === 'skmirror' || (sk.sym && sk.sym.live))) { const L = 2000; live.add(sketchLines(P, [{ t: 'poly', pts: [[ax.p[0] - ax.d[0] * L, ax.p[1] - ax.d[1] * L], [ax.p[0] + ax.d[0] * L, ax.p[1] + ax.d[1] * L]], closed: false, cons: true }], tok.orange, 0.06)); } }
  if (sk.consA && CONS_TOOLS[sk.tool]) { const i = sk.f.ents.findIndex(x => x.k === sk.consA.e), e = sk.f.ents[i]; if (e) { const S = sk.consA.kind === 'seg' ? consSeg(e, sk.consA.s) : null; live.add(sketchLines(P, [S ? { t: 'poly', pts: [S.a, S.b], closed: false } : e], tok.orange, 0.08)); } }
  if (sk.segHover && sk.tool === 'sksegtrim') { const g = sketchLines(P, [{ t: 'poly', pts: sk.segHover, closed: false, cons: true }], tok.danger, 0.08); live.add(g); }
  if (sk.draft && isPolyTool(sk.tool)) live.add(pointsObj(P, sk.draft.pts, tok.orange, 6));
  const se = ents[sk.selEnt];
  if (se && (se.t === 'spline' || se.t === 'poly') && !sk.tool && skSel().length < 2) live.add(pointsObj(P, se.pts.filter((q, j) => !isSmoothPt(se, j)), tok.orange, 9));
  const multi = skSel().length > 1;
  if (!sk.tool) ents.forEach((e, i) => { if (e.t !== 'poly' && e.t !== 'spline' && ((i === sk.selEnt && !multi) || (e.t === 'circle' && sk.f.orig))) live.add(pointsObj(P, shapeHandles(e).map(h => h.p), tok.orange, 9)); });
  for (const e of ents) if (e.t === 'spline' && e !== se) live.add(pointsObj(P, e.pts, tok.sketch, 7));
  updateUndo();
  if (sk.snapPt) live.add(sk.snapMid ? midMarker(P, sk.snapPt, tok.accent) : pointsObj(P, [sk.snapPt], tok.accent, 10));
  if (sk.hoverMid && !sk.tool) live.add(midMarker(P, sk.hoverMid, tok.accent));
  if (sk.gridHot && !sk.snapPt) live.add(crossMarker(P, sk.gridHot));
  /* the sketch grid is drawn without depth test in the transparent pass (so a body face cannot hide it);
     sketch lines and points must therefore come after it in that pass, or the grid would paint over them */
  live.traverse(o => { if (o.isLine || o.isPoints) { o.material.transparent = true; o.material.depthTest = !sk.ghost; o.renderOrder = Math.max(o.renderOrder, 6); } });
  requestRender();
}
function regionMesh(P, r, color, opacity, lift) {
  const shape = new THREE.Shape(r.pts.map(p => new THREE.Vector2(p[0], p[1])));
  for (const h of r.holes) shape.holes.push(new THREE.Path(h.pts.map(p => new THREE.Vector2(p[0], p[1]))));
  const g = new THREE.ShapeGeometry(shape);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }));
  m.matrixAutoUpdate = false; m.matrix.copy(planeMatrix(P)).multiply(new THREE.Matrix4().makeTranslation(0, 0, lift || 0));
  m.renderOrder = 4;
  return m;
}
function draftEntity() {
  if (sk && sk.tool === 'sktext' && sk.cursor && sk.txt) return { t: 'text', s: sk.txt.s, x: sk.cursor[0], y: sk.cursor[1], h: sk.txt.h, bold: sk.txt.bold, a: 0, kern: true };
  if (!sk || !sk.draft || !sk.cursor) return null;
  const c = sk.cursor, d = sk.draft;
  /* line and curve drafts keep a point list (pts) instead of a first point (p) */
  if (!d.p) return sk.tool === 'line' ? { t: 'poly', pts: d.pts.concat([c]), closed: false } : sk.tool === 'spline' ? { t: 'spline', pts: d.pts.concat([c]), closed: false } : null;
  const dx = c[0] - d.p[0], dy = c[1] - d.p[1], corner = drawMode(sk.tool) === 'corner';
  /* "from corner": the shape fills the box between the two clicks (circle and polygon use a square anchored at the first click) */
  /* with grid snapping on, radii and widths measured from a centre snap to the step too (unless the cursor sits on an existing point) */
  const sr = r => (settings.gridSnap && !sk.snapPt ? Math.max(settings.snap, Math.round(r / settings.snap) * settings.snap) : r);
  const sq = () => { const sd = Math.max(Math.abs(dx), Math.abs(dy)); return { cx: d.p[0] + Math.sign(dx || 1) * sd / 2, cy: d.p[1] + Math.sign(dy || 1) * sd / 2, r: sd / 2 }; };
  if (sk.tool === 'rect') return corner ? { t: 'rect', x: d.p[0], y: d.p[1], w: dx, h: dy } : { t: 'rect', x: d.p[0] - dx, y: d.p[1] - dy, w: 2 * dx, h: 2 * dy };
  if (sk.tool === 'circle') { if (corner) { const q = sq(); return { t: 'circle', x: q.cx, y: q.cy, r: q.r }; } return { t: 'circle', x: d.p[0], y: d.p[1], r: sr(Math.hypot(dx, dy)) }; }
  if (corner && sk.tool === 'ngon') { const q = sq(); return { t: 'ngon', x: q.cx, y: q.cy, r: q.r, n: sk.ngonN, a: 90 }; }
  /* ellipse: two clicks, the box it fits in (from a corner or from the centre); a flat box gets half the other axis */
  const eFix = (rx, ry) => (rx < 1e-3 && ry < 1e-3 ? [rx, ry] : rx < 1e-3 ? [ry / 2, ry] : ry < 1e-3 ? [rx, rx / 2] : [rx, ry]);
  if (corner && sk.tool === 'ellipse') { const [rx, ry] = eFix(Math.abs(dx) / 2, Math.abs(dy) / 2); return { t: 'ellipse', x: d.p[0] + dx / 2, y: d.p[1] + dy / 2, rx, ry, a: 0 }; }
  if (corner && sk.tool === 'slot') {
    const W = Math.abs(dx), H = Math.abs(dy), cx = d.p[0] + dx / 2, cy = d.p[1] + dy / 2;
    if (W >= H) { const w = Math.max(0.01, H), hl = Math.max(0.005, (W - w) / 2); return { t: 'slot', x1: cx - hl, y1: cy, x2: cx + hl, y2: cy, w }; }
    const w = Math.max(0.01, W), hl = Math.max(0.005, (H - w) / 2); return { t: 'slot', x1: cx, y1: cy - hl, x2: cx, y2: cy + hl, w };
  }
  if (sk.tool === 'line') return { t: 'poly', pts: d.pts.concat([c]), closed: false };
  if (sk.tool === 'spline') return { t: 'spline', pts: d.pts.concat([c]), closed: false };
  if (sk.tool === 'ngon') return { t: 'ngon', x: d.p[0], y: d.p[1], r: sr(Math.hypot(c[0] - d.p[0], c[1] - d.p[1])), n: sk.ngonN, a: Math.atan2(c[1] - d.p[1], c[0] - d.p[0]) / D2R };
  if (sk.tool === 'ellipse') { const [rx, ry] = eFix(Math.abs(dx), Math.abs(dy)); return { t: 'ellipse', x: d.p[0], y: d.p[1], rx, ry, a: 0 }; }
  if (sk.tool === 'slot') {
    if (!d.p2) return { t: 'poly', pts: [d.p, c], closed: false };
    /* the two clicks are the outer ends of the slot (overall length); the arc centres sit half the width inside */
    const w = Math.max(0.01, 2 * slotHalfWidth(d.p, d.p2, c)), ex = d.p2[0] - d.p[0], ey = d.p2[1] - d.p[1], L = Math.hypot(ex, ey) || 1e-9;
    const ux = ex / L, uy = ey / L, mx = (d.p[0] + d.p2[0]) / 2, my = (d.p[1] + d.p2[1]) / 2, hl = Math.max(0.005, (L - w) / 2);
    return { t: 'slot', x1: mx - ux * hl, y1: my - uy * hl, x2: mx + ux * hl, y2: my + uy * hl, w };
  }
  return null;
}
/* drawing mode of a shape tool: from the corner (box) or from the centre; remembered in the settings */
const DRAW_DEFAULT = { rect: 'corner', circle: 'center', ellipse: 'center', ngon: 'center', slot: 'center', spline: 'points' };
const isDrawTool = t => ['rect', 'circle', 'ellipse', 'ngon', 'slot', 'line', 'spline'].includes(t);
const isFreehand = () => sk && sk.tool === 'spline' && drawMode('spline') === 'free';
const drawMode = t => ((settings.drawModes || {})[t] || DRAW_DEFAULT[t]);
function slotHalfWidth(a, b, c) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
  if (L < 1e-9) return Math.hypot(c[0] - a[0], c[1] - a[1]);
  return Math.abs((c[0] - a[0]) * dy - (c[1] - a[1]) * dx) / L;
}
function setSketchTool(t) {
  if (!sk) return;
  sk.tool = t; sk.draft = null; sk.cut = null; sk.joinA = null; sk.segHover = null; sk.offHover = null;
  const PROMPTS = {
    rect: drawMode('rect') === 'center' ? 'Obdélník ze středu: klepněte na střed, pak na roh' : 'Obdélník: klepněte na první roh, pak na protější roh',
    circle: drawMode('circle') === 'corner' ? 'Kružnice z rohu: klepněte na roh čtverce, do kterého se kružnice vepíše, pak na protější roh' : 'Kružnice: klepněte na střed, pak určete poloměr',
    line: 'Čára: klepejte na body nebo táhněte úseky; klepnutím na první bod obrys uzavřete, dvojím klepnutím nebo Enter ukončíte',
    spline: drawMode('spline') === 'free' ? 'Křivka od ruky: táhněte prstem nebo myší, po puštění se tah převede na hladkou křivku. Když skončíte u začátku, křivka se uzavře.' : 'Křivka: klepejte nebo táhněte na body, kterými má křivka projít; klepnutím na první bod ji uzavřete, dvojím klepnutím nebo Enter ukončíte. Body pak jde přetáhnout.',
    ngon: drawMode('ngon') === 'corner' ? 'Mnohoúhelník z rohu: klepněte na roh čtverce, do kterého se vepíše, pak na protější roh. Počet stran nastavíte v paletě.' : 'Mnohoúhelník: klepněte na střed, pak na vrchol. Počet stran nastavíte v paletě.',
    slot: drawMode('slot') === 'corner' ? 'Drážka z rohu: klepněte na roh, pak na protější roh obdélníku, do kterého se drážka vejde' : 'Drážka: klepněte na jeden konec, pak na druhý konec drážky (celková délka), třetím klepnutím určíte šířku',
    ellipse: drawMode('ellipse') === 'corner' ? 'Elipsa z rohu: klepněte na roh, pak na protější roh obdélníku, do kterého se elipsa vepíše' : 'Elipsa ze středu: klepněte na střed, pak na roh obdélníku, do kterého se elipsa vepíše. Natočení nastavíte v paletě.',
    skfillet: 'Zaoblení rohů: nastavte poloměr v paletě a klepněte na obdélník, mnohoúhelník nebo uzavřený obrys',
    sktrim: COMB_PROMPT1[combOp()],
    skjoin: JOIN_PROMPT1,
    skmirror: 'Zrcadlit: zvolte osu v paletě a klepněte na prvek, vznikne jeho zrcadlový obraz; zapnete-li Kreslit zrcadlově, zrcadlí se i vše nově nakreslené',
    skoffset: 'Odsadit: nastavte vzdálenost a směr v paletě a klepněte na obrys, vedle vznikne odsazená kopie',
    sktext: 'Text: napište text a výšku písma v paletě, pak klepněte na místo, kde má text začínat (levý konec účaří)',
    sksegtrim: 'Oříznout: klepněte na úsek čáry mezi průsečíky, úsek se odstraní a navazující čáry se spojí do jednoho obrysu',
    ...CONS_PROMPT
  };
  setPrompt(PROMPTS[t] || 'Klepnutím vyberte prvek skici, tažením ho přesunete. Víc prvků: Ctrl + klepnutí nebo Shift + tažení rámečku, všechny Ctrl+A.');
  dom.style.cursor = t && t !== 'skfillet' && t !== 'skoffset' && t !== 'sktrim' && t !== 'sksegtrim' && t !== 'skjoin' && t !== 'skmirror' && !CONS_TOOLS[t] ? 'crosshair' : '';
  if (sk) sk.consA = null;
  renderRibbon(); redrawSketch(); renderPalette(); $('#dim').hidden = true;
}
/* freehand curve: the sampled stroke is thinned (Douglas–Peucker) to a few through-points of a smooth spline */
function finishFreehand() { const n0 = sk ? sk.f.ents.length : 0; finishFreehand0(); markCons(n0); }
function finishFreehand0() {
  if (!sk || !sk.draft) return;
  const raw = sk.draft.pts; sk.draft = null; sk.cursor = null;
  if (raw.length >= 2) {
    const P = sk.f.plane, wpp = worldPerPx(P3(P, raw[0][0], raw[0][1]));
    const dp = (pts, tol) => {
      if (pts.length < 3) return pts.slice();
      const a = pts[0], b = pts[pts.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
      let im = -1, dm = 0;
      for (let i = 1; i < pts.length - 1; i++) { const q = pts[i]; const d = L < 1e-9 ? Math.hypot(q[0] - a[0], q[1] - a[1]) : Math.abs((q[0] - a[0]) * dy - (q[1] - a[1]) * dx) / L; if (d > dm) { dm = d; im = i; } }
      if (dm <= tol) return [a, b];
      const l = dp(pts.slice(0, im + 1), tol), r = dp(pts.slice(im), tol); return l.slice(0, -1).concat(r);
    };
    const len = raw.reduce((s, q, i) => i ? s + Math.hypot(q[0] - raw[i - 1][0], q[1] - raw[i - 1][1]) : 0, 0);
    if (len > wpp * 10) {
      const closed = raw.length > 6 && Math.hypot(raw[0][0] - raw[raw.length - 1][0], raw[0][1] - raw[raw.length - 1][1]) < wpp * 18;
      let tol = wpp * 3, pts = dp(raw, tol);
      while (pts.length > 40) { tol *= 1.5; pts = dp(raw, tol); }
      if (closed && pts.length > 3) pts.pop();
      pts = pts.map(q => [Math.round(q[0] * 100) / 100, Math.round(q[1] * 100) / 100]);
      if (pts.length >= 2) { sk.f.ents.push({ t: 'spline', pts, closed: closed && pts.length >= 3 }); sk.selEnt = sk.f.ents.length - 1; }
    }
  }
  renderPalette(); redrawSketch(); $('#dim').hidden = true;
}
/* the model's corners, edge midpoints and circle centres (then its edges) in the sketch plane nearest the pointer, as a
   sketch point; only bodies shown, only what lies in the plane */
function modelSnap2D(P, mx, my, lim) {
  const n = P.n, w = K.vdot(P.n, P.o), onPl = p => Math.abs(K.vdot(n, p) - w) < 1e-3;
  let best = null, bd = lim;
  for (const b of cur.bodies) {
    const e = meshes.get(b.id); if (e && e.mesh && !e.mesh.visible) continue;
    const t = measureTargets(b.polys);
    for (const q of t.pts) { const a = q.p.toArray(); if (!onPl(a)) continue; const s = toPx(q.p), d = Math.hypot(s[0] - mx, s[1] - my) - (q.kind === 'v' ? 3 : 0); if (d < bd) { bd = d; best = a; } }
  }
  if (!best) {
    bd = lim * 0.75;
    for (const b of cur.bodies) {
      const e = meshes.get(b.id); if (e && e.mesh && !e.mesh.visible) continue;
      for (const ch of measureTargets(b.polys).chains) {
        if (!ch.pts.every(onPl)) continue;
        let prev = null, prevP = null;
        for (const p of ch.pts) { const q = toPx(v3(p)); if (prev) { const [d, tt] = segDist(mx, my, prev, q); if (d < bd) { bd = d; best = v3(prevP).lerp(v3(p), tt).toArray(); } } prev = q; prevP = p; }
      }
    }
  }
  return best ? P2(P, v3(best)).map(v => Math.round(v * 1e4) / 1e4) : null;
}
function sketchPoint(ev) {
  const P = sk.f.plane;
  ray.setFromCamera(evNdc(ev), cam());
  const pl = new THREE.Plane().setFromNormalAndCoplanarPoint(v3(P.n), v3(P.o));
  const hit = ray.ray.intersectPlane(pl, new V3());
  if (!hit) return null;
  let p = P2(P, hit);
  const [mx, my] = evPx(ev);
  /* snap to existing points */
  let best = null, bd = TOUCH ? 16 : 10;
  const pts = keyPoints(sk.f.ents).concat(sk.draft && isPolyTool(sk.tool) ? sk.draft.pts : []).concat(sk.draft && sk.draft.p ? [sk.draft.p] : []).concat(sk.draft && sk.draft.p2 ? [sk.draft.p2] : []);
  for (const q of pts) { const s = toPx(P3(P, q[0], q[1])); const d = Math.hypot(s[0] - mx, s[1] - my); if (d < bd) { bd = d; best = q; } }
  sk.snapMid = false;
  if (!best) { const m = nearMidpoint(ev, bd); if (m) { best = m; sk.snapMid = true; } }
  /* corners, edge midpoints, circle centres and edges of the model lying in the sketch's plane (a model off the grid) */
  if (!best && settings.edgeSnap !== false) { const m = modelSnap2D(P, mx, my, bd); if (m) { best = m; sk.snapMid = false; } }
  sk.snapPt = best;
  if (best) { sk.gridHot = null; return best.slice(); }
  const c = settings.gridSnap ? crossNear(p) : null; if (c) { sk.gridHot = c; return c; }
  const q = [snapV(p[0]), snapV(p[1])]; sk.gridHot = onCross(q) ? q : null;
  return q;
}
/* size handles of the closed shapes (shown on the selected shape): key k → point in the sketch */
function shapeHandles(e) {
  const H = [];
  if (e.t === 'circle') H.push({ k: 'r', p: [e.x + e.r, e.y] });
  else if (e.t === 'rect') {
    const x0 = e.x, y0 = e.y, x1 = e.x + e.w, y1 = e.y + e.h, xm = e.x + e.w / 2, ym = e.y + e.h / 2;
    H.push({ k: 'c00', p: [x0, y0] }, { k: 'c10', p: [x1, y0] }, { k: 'c11', p: [x1, y1] }, { k: 'c01', p: [x0, y1] },
      { k: 'e0', p: [xm, y0] }, { k: 'e1', p: [x1, ym] }, { k: 'e2', p: [xm, y1] }, { k: 'e3', p: [x0, ym] });
  }
  else if (e.t === 'ngon') { const a = (e.a || 0) * D2R; H.push({ k: 'r', p: [e.x + e.r * Math.cos(a), e.y + e.r * Math.sin(a)] }); }
  else if (e.t === 'ellipse') { const a = (e.a || 0) * D2R, c = Math.cos(a), s = Math.sin(a); H.push({ k: 'rx', p: [e.x + e.rx * c, e.y + e.rx * s] }, { k: 'ry', p: [e.x - e.ry * s, e.y + e.ry * c] }); }
  else if (e.t === 'slot') {
    const dx = e.x2 - e.x1, dy = e.y2 - e.y1, L = Math.hypot(dx, dy) || 1e-9, ux = dx / L, uy = dy / L, h = e.w / 2;
    H.push({ k: 's1', p: [e.x1 - ux * h, e.y1 - uy * h] }, { k: 's2', p: [e.x2 + ux * h, e.y2 + uy * h] }, { k: 'w', p: [(e.x1 + e.x2) / 2 - uy * h, (e.y1 + e.y2) / 2 + ux * h] });
  }
  return H;
}
/* drag of a size handle: o = the shape before the drag, p = pointer in the sketch; returns the new shape and a label */
function applyShapeHandle(o, k, p, keep) {
  const r4 = v => Math.round(v * 1e4) / 1e4;
  /* lengths measured from a centre: whole grid steps (diameters / widths in steps), otherwise 0.001 mm */
  const len = (v, two) => settings.gridSnap ? Math.max(settings.snap, Math.round((two ? 2 : 1) * v / settings.snap) * settings.snap) / (two ? 2 : 1) : Math.max(0.01, Math.round(v * 1000) / 1000);
  const e = clone(o);
  if (o.t === 'circle') { e.r = len(Math.hypot(p[0] - o.x, p[1] - o.y), true); return [e, `Ø ${fmtc(2 * e.r, 2)} mm`]; }
  if (o.t === 'ngon') { const a = (o.a || 0) * D2R, d = (p[0] - o.x) * Math.cos(a) + (p[1] - o.y) * Math.sin(a); e.r = len(Math.max(0.01, d)); return [e, `R ${fmtc(e.r, 2)} mm · ${EN() ? 'across flats' : 'otvor klíče'} ${fmtc(2 * e.r * Math.cos(Math.PI / o.n), 2)} mm`]; }
  if (o.t === 'ellipse') {
    const a = (o.a || 0) * D2R, c = Math.cos(a), s = Math.sin(a), qx = p[0] - o.x, qy = p[1] - o.y;
    if (k === 'rx') e.rx = len(Math.abs(qx * c + qy * s), true); else e.ry = len(Math.abs(-qx * s + qy * c), true);
    if (keep && o.rx > 1e-9 && o.ry > 1e-9) { if (k === 'rx') e.ry = r4(o.ry * e.rx / o.rx); else e.rx = r4(o.rx * e.ry / o.ry); } /* Ctrl: keep the proportions */
    return [e, `${fmtc(2 * e.rx, 2)} × ${fmtc(2 * e.ry, 2)} mm`];
  }
  if (o.t === 'rect') {
    const q = crossNear(p) || [snapV(p[0]), snapV(p[1])];
    let x0 = o.x, y0 = o.y, x1 = o.x + o.w, y1 = o.y + o.h;
    if (k[0] === 'c') { if (k[1] === '0') x0 = q[0]; else x1 = q[0]; if (k[2] === '0') y0 = q[1]; else y1 = q[1]; }
    else if (k === 'e0') y0 = q[1]; else if (k === 'e2') y1 = q[1]; else if (k === 'e1') x1 = q[0]; else if (k === 'e3') x0 = q[0];
    /* Ctrl on a corner: keep the proportions (the opposite corner stays) */
    if (keep && k[0] === 'c' && Math.abs(o.w) > 1e-9 && Math.abs(o.h) > 1e-9) {
      const ax = k[1] === '0' ? o.x + o.w : o.x, ay = k[2] === '0' ? o.y + o.h : o.y, mx = k[1] === '0' ? o.x : o.x + o.w, my = k[2] === '0' ? o.y : o.y + o.h;
      const fx = ((k[1] === '0' ? x0 : x1) - ax) / (mx - ax), fy = ((k[2] === '0' ? y0 : y1) - ay) / (my - ay), f = Math.abs(fx) > Math.abs(fy) ? fx : fy;
      const nx = ax + (mx - ax) * f, ny = ay + (my - ay) * f;
      if (k[1] === '0') x0 = nx; else x1 = nx; if (k[2] === '0') y0 = ny; else y1 = ny;
    }
    if (Math.abs(x1 - x0) < 0.01) x1 = x0 + (x1 >= x0 ? 0.01 : -0.01);
    if (Math.abs(y1 - y0) < 0.01) y1 = y0 + (y1 >= y0 ? 0.01 : -0.01);
    Object.assign(e, { x: r4(x0), y: r4(y0), w: r4(x1 - x0), h: r4(y1 - y0) });
    return [e, `${fmtc(Math.abs(e.w), 2)} × ${fmtc(Math.abs(e.h), 2)} mm`];
  }
  if (o.t === 'slot') {
    const dx = o.x2 - o.x1, dy = o.y2 - o.y1, L = Math.hypot(dx, dy) || 1e-9, ux = dx / L, uy = dy / L, h = o.w / 2;
    if (k === 'w') {
      const mx = (o.x1 + o.x2) / 2, my = (o.y1 + o.y2) / 2;
      e.w = len(2 * Math.abs(-(p[0] - mx) * uy + (p[1] - my) * ux));
    } else {
      /* one outer end follows the pointer along the slot axis, the other end stays */
      const fx = k === 's1' ? o.x2 + ux * h : o.x1 - ux * h, fy = k === 's1' ? o.y2 + uy * h : o.y1 - uy * h, sg = k === 's1' ? -1 : 1;
      const Lt = Math.max(o.w + 0.01, len(sg * ((p[0] - fx) * ux + (p[1] - fy) * uy)));
      const ex = fx + sg * ux * Lt, ey = fy + sg * uy * Lt, a1 = [ex - sg * ux * h, ey - sg * uy * h], a2 = [fx + sg * ux * h, fy + sg * uy * h];
      if (k === 's1') { e.x1 = r4(a1[0]); e.y1 = r4(a1[1]); e.x2 = r4(a2[0]); e.y2 = r4(a2[1]); } else { e.x2 = r4(a1[0]); e.y2 = r4(a1[1]); e.x1 = r4(a2[0]); e.y1 = r4(a2[1]); }
    }
    const Lo = Math.hypot(e.x2 - e.x1, e.y2 - e.y1) + e.w;
    return [e, `${fmtc(Lo, 2)} × ${fmtc(e.w, 2)} mm`];
  }
  return [e, ''];
}
/* draggable points: vertices of polylines and curves, size handles of the selected shape */
function sketchHandleAt(ev) {
  if (skSel().length > 1) return null; /* a multiple selection moves as a whole, no handles */
  const [mx, my] = evPx(ev), P = sk.f.plane;
  let best = null, bd = 10;
  sk.f.ents.forEach((e, ei) => {
    /* a circle has a radius handle on its right-hand side (in a face sketch always, otherwise when selected) */
    if (e.t !== 'spline' && e.t !== 'poly') {
      if (ei !== sk.selEnt && !(e.t === 'circle' && sk.f.orig)) return;
      shapeHandles(e).forEach(h => { const s = toPx(P3(P, h.p[0], h.p[1])); const d = Math.hypot(s[0] - mx, s[1] - my); if (d < bd) { bd = d; best = { ei, shape: h.k }; } });
      return;
    }
    if (e.t === 'poly' && ei !== sk.selEnt) return;
    e.pts.forEach((q, pi) => { if (isSmoothPt(e, pi)) return; const s = toPx(P3(P, q[0], q[1])); const d = Math.hypot(s[0] - mx, s[1] - my); if (d < bd) { bd = d; best = { ei, pi }; } });
  });
  return best;
}
function sketchDrag(ev) {
  if (sk.drag.move) {
    if (!down || !down.moved) return;
    const d = sk.drag, p = sketchRawPoint(ev); if (!p) return;
    let dx = snapV(p[0] - d.p0[0]), dy = snapV(p[1] - d.p0[1]);
    if (ev.shiftKey) { if (Math.abs(dx) >= Math.abs(dy)) dy = 0; else dx = 0; } /* Shift: move along one axis only */
    /* the element's first key point (corner, centre or first point) is pulled onto a nearby grid crossing */
    const k0 = keyPoints([d.orig])[1];
    if (k0 && !ev.shiftKey) { const kp = [k0[0] + dx, k0[1] + dy], c = crossNear(kp); if (c) { dx += c[0] - kp[0]; dy += c[1] - kp[1]; sk.gridHot = c; } else sk.gridHot = onCross(kp) ? kp : null; }
    for (const [i, o] of d.group || [[d.ei, d.orig]]) {
      sk.f.ents[i] = translateEnt(o, dx, dy);
      if (sk.f.ents[i].pts) sk.f.ents[i].pts = sk.f.ents[i].pts.map(q => [Math.round(q[0] * 1e4) / 1e4, Math.round(q[1] * 1e4) / 1e4]);
    }
    const el = $('#dim'), px = evPx(ev); el.textContent = `${EN() ? 'Move' : 'Posun'} X ${fmtc(dx, 2)} · Y ${fmtc(dy, 2)} mm`; el.hidden = false; el.style.left = px[0] + 'px'; el.style.top = px[1] + 'px';
    redrawSketch(); return;
  }
  const P = sk.f.plane, e = sk.f.ents[sk.drag.ei]; if (!e) return;
  if (sk.drag.shape) {
    const p = sketchRawPoint(ev); if (!p) return;
    if (!sk.drag.orig) sk.drag.orig = clone(e);
    const [ne, label] = applyShapeHandle(sk.drag.orig, sk.drag.shape, p, ev.ctrlKey || ev.metaKey);
    sk.f.ents[sk.drag.ei] = ne;
    if (ne.t !== 'rect') sk.gridHot = null;
    const el = $('#dim'), px = evPx(ev); el.textContent = label; el.hidden = !label || showSkDims(); /* with dimensions shown the new size is in them */ el.style.left = px[0] + 'px'; el.style.top = px[1] + 'px';
    redrawSketch(); return;
  }
  ray.setFromCamera(evNdc(ev), cam());
  const hit = ray.ray.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(v3(P.n), v3(P.o)), new V3());
  if (!hit) return;
  const p = P2(P, hit);
  if ((sk.uniform || ev.ctrlKey || ev.metaKey) && e.pts.length >= 2) {
    const d = sk.drag;
    if (!d.orig) { d.orig = e.pts.map(q => q.slice()); d.c = [0, 1].map(k => d.orig.reduce((t, q) => t + q[k], 0) / d.orig.length); }
    const c = d.c, o = d.orig[d.pi], ov = [o[0] - c[0], o[1] - c[1]], l2 = ov[0] * ov[0] + ov[1] * ov[1];
    if (l2 < 1e-12) return;
    let fct = Math.max(0.01, Math.round(((p[0] - c[0]) * ov[0] + (p[1] - c[1]) * ov[1]) / l2 * 100) / 100);
    const r4 = x => Math.round(x * 1e4) / 1e4, bw = q => { const xs = q.map(t => t[0]), ys = q.map(t => t[1]); return [Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)]; };
    /* with grid snapping the larger side of the outline grows in whole steps */
    const [w0, h0] = bw(d.orig), big = Math.max(w0, h0);
    if (settings.gridSnap && big > 1e-6) { const st = settings.snap; fct = Math.max(st, Math.round(big * fct / st) * st) / big; }
    e.pts = d.orig.map(q => [r4(c[0] + (q[0] - c[0]) * fct), r4(c[1] + (q[1] - c[1]) * fct)]);
    const el = $('#dim'), px = evPx(ev); el.textContent = `Velikost ${fmtc(fct * 100, 0)} % · ${fmtc(w0 * fct, 2)} × ${fmtc(h0 * fct, 2)} mm`; el.hidden = false; el.style.left = px[0] + 'px'; el.style.top = px[1] + 'px';
  } else {
    const d = sk.drag; if (!d.p0pt) d.p0pt = e.pts[d.pi].slice();
    const c = ev.shiftKey ? null : crossNear(p); let q = c || [snapV(p[0]), snapV(p[1])];
    /* Shift: the point moves only horizontally or vertically from where it started */
    if (ev.shiftKey) { if (Math.abs(q[0] - d.p0pt[0]) >= Math.abs(q[1] - d.p0pt[1])) q = [q[0], d.p0pt[1]]; else q = [d.p0pt[0], q[1]]; }
    sk.gridHot = c || (onCross(q) ? q : null); e.pts[d.pi] = q;
  }
  redrawSketch();
}
function sketchMove(ev) {
  if (!sk.tool) { dom.style.cursor = sketchHandleAt(ev) ? 'move' : ''; }
  if (sk.tool === 'sksegtrim') { const r = segTrimAt(ev); sk.segHover = r ? r.cut : null; sk.snapPt = null; sk.cursor = null; sk.gridHot = null; redrawSketch(); return; }
  if (sk.tool === 'skmirror') { const ax = symAxis(), i = hitSketchEntity(ev), e = sk.f.ents[i]; sk.offHover = ax && e ? mirrorEnt(e, ax) : null; sk.snapPt = null; sk.cursor = null; sk.gridHot = null; redrawSketch(); return; }
  if (sk.tool === 'skoffset') { const i = hitSketchEntity(ev), e = sk.f.ents[i]; sk.segHover = null; let o = null; try { o = e ? offsetEnt(e, offsetDist()) : null; } catch (er) { o = null; } sk.offHover = o; sk.snapPt = null; sk.cursor = null; sk.gridHot = null; redrawSketch(); return; }
  if (!sk.tool || sk.tool === 'skfillet' || sk.tool === 'sktrim' || sk.tool === 'skjoin' || CONS_TOOLS[sk.tool]) { sk.snapPt = null; sk.cursor = null; sk.gridHot = null; sk.hoverMid = !sk.tool ? nearMidpoint(ev) : null; redrawSketch(); return; }
  sk.cursor = sketchPoint(ev);
  if (isFreehand()) sk.gridHot = null;
  redrawSketch();
  updateDimLabel(ev);
}
let lastPointer = null;
function updateDimLabel(ev) {
  const el = $('#dim');
  if (ev) lastPointer = evPx(ev);
  const d = draftEntity();
  if (!sk || !d || !lastPointer) { el.hidden = true; return; }
  /* with dimensions shown the sizes and the angle are in the dimensions themselves, no extra box at the pointer */
  if (showSkDims() || d.t === 'text') { el.hidden = true; return; }
  let t = '';
  if (d.t === 'rect') t = `${fmtc(Math.abs(d.w), 2)} × ${fmtc(Math.abs(d.h), 2)} mm`;
  else if (d.t === 'circle') t = `Ø ${fmtc(d.r * 2, 2)} mm`;
  else if (d.t === 'ngon') t = `${d.n}× · R ${fmtc(d.r, 2)} mm`;
  else if (d.t === 'ellipse') t = `${fmtc(d.rx * 2, 2)} × ${fmtc(d.ry * 2, 2)} mm · ${fmtc(d.a, 1)}°`;
  else if (d.t === 'slot') t = `${fmtc(Math.hypot(d.x2 - d.x1, d.y2 - d.y1), 2)} mm · šířka ${fmtc(d.w, 2)} mm`;
  else { const a = d.pts[d.pts.length - 2], b = d.pts[d.pts.length - 1]; t = `${fmtc(Math.hypot(b[0] - a[0], b[1] - a[1]), 2)} mm · ${fmtc(dirAngle(a, b), 1)}°` + (d.t === 'spline' ? ` · ${d.pts.length} bodů` : ''); }
  el.textContent = t; el.hidden = false;
  el.style.left = lastPointer[0] + 'px'; el.style.top = lastPointer[1] + 'px';
}
function sketchClick(ev) { const n0 = sk.f.ents.length; sketchClick0(ev); markCons(n0); if (sk && ev.pointerType === 'touch' && sk.gridHot) { sk.gridHot = null; redrawSketch(); } }
function sketchClick0(ev) {
  if (!sk.tool) { pickSketchEntity(ev); return; }
  if (sk.tool === 'sktrim') { trimClick(ev); return; }
  if (sk.tool === 'skjoin') { joinClick(ev); return; }
  if (sk.tool === 'sksegtrim') { segTrimClick(ev); return; }
  if (CONS_TOOLS[sk.tool]) { consClick(ev); return; }
  if (sk.tool === 'skoffset') { offsetClick(ev); return; }
  if (sk.tool === 'skmirror') { mirrorClick(ev); return; }
  if (sk.tool === 'sktext') { const p = sketchPoint(ev); if (!p) return; sk.f.ents.push({ t: 'text', s: sk.txt.s, x: p[0], y: p[1], h: sk.txt.h, bold: sk.txt.bold, a: 0, kern: true }); sk.selEnt = sk.f.ents.length - 1; renderPalette(); redrawSketch(); return; }
  if (sk.tool === 'skfillet') {
    pickSketchEntity(ev);
    const e = sk.f.ents[sk.selEnt];
    if (!e) return;
    if (e.t === 'rect' || e.t === 'ngon' || (e.t === 'poly' && e.closed)) { e.fr = sk.frR; renderPalette(); redrawSketch(); }
    else toast('Zaoblit lze rohy obdélníku, mnohoúhelníku nebo uzavřeného obrysu.');
    return;
  }
  const p = sketchPoint(ev); if (!p) return;
  sk.cursor = p;
  const f = sk.f;
  if (sk.tool === 'rect') {
    if (!sk.draft) sk.draft = { p };
    else { sk.cursor = p; const d = draftEntity(); if (d && Math.abs(d.w) > 1e-6 && Math.abs(d.h) > 1e-6) { for (const k of ['x', 'y', 'w', 'h']) d[k] = Math.round(d[k] * 1e4) / 1e4; f.ents.push(d); sk.selEnt = f.ents.length - 1; } sk.draft = null; renderPalette(); }
  } else if (sk.tool === 'circle') {
    if (!sk.draft) sk.draft = { p };
    else { sk.cursor = p; const d = draftEntity(); if (d && d.r > 1e-6) { f.ents.push({ ...d, r: Math.round(d.r * 1000) / 1000 }); sk.selEnt = f.ents.length - 1; } sk.draft = null; renderPalette(); }
  } else if (sk.tool === 'ngon') {
    if (!sk.draft) sk.draft = { p };
    else { sk.cursor = p; const d = draftEntity(); if (d && d.r > 1e-6) { f.ents.push({ t: 'ngon', x: d.x, y: d.y, r: Math.round(d.r * 1000) / 1000, n: d.n, a: Math.round(d.a * 100) / 100 }); sk.selEnt = f.ents.length - 1; } sk.draft = null; renderPalette(); }
  } else if (sk.tool === 'ellipse' || (sk.tool === 'slot' && drawMode(sk.tool) === 'corner')) {
    if (!sk.draft) sk.draft = { p };
    else {
      sk.cursor = p; const d = draftEntity(), r3 = v => Math.round(v * 1000) / 1000;
      if (d && (d.t === 'slot' ? d.w > 1e-6 : d.rx > 1e-6 && d.ry > 1e-6)) { for (const k of ['x', 'y', 'rx', 'ry', 'x1', 'y1', 'x2', 'y2', 'w']) if (d[k] !== undefined) d[k] = r3(d[k]); f.ents.push(d); sk.selEnt = f.ents.length - 1; }
      sk.draft = null; renderPalette();
    }
  } else if (sk.tool === 'slot') {
    if (!sk.draft) sk.draft = { p };
    else if (!sk.draft.p2) { if (Math.hypot(p[0] - sk.draft.p[0], p[1] - sk.draft.p[1]) > 1e-6) sk.draft.p2 = p; }
    else { const d = draftEntity(); if (d && d.t === 'slot') { for (const k of ['x1', 'y1', 'x2', 'y2', 'w']) d[k] = Math.round(d[k] * 1000) / 1000; f.ents.push(d); sk.selEnt = f.ents.length - 1; } sk.draft = null; renderPalette(); }
  } else if (isPolyTool(sk.tool)) {
    if (!sk.draft) sk.draft = { pts: [p] };
    else {
      const first = sk.draft.pts[0], last = sk.draft.pts[sk.draft.pts.length - 1];
      if (sk.draft.pts.length >= 3 && Math.abs(p[0] - first[0]) < 1e-9 && Math.abs(p[1] - first[1]) < 1e-9) { finishPolyline(true); return; }
      if (Math.abs(p[0] - last[0]) > 1e-9 || Math.abs(p[1] - last[1]) > 1e-9) sk.draft.pts.push(p);
    }
  }
  redrawSketch(); updateDimLabel(ev);
}
const isPolyTool = t => t === 'line' || t === 'spline';
const dirAngle = (a, b) => { let d = Math.atan2(b[1] - a[1], b[0] - a[0]) / D2R; if (d < 0) d += 360; return Math.round(d * 100) / 100 % 360; };
function finishPolyline(closed) { const n0 = sk ? sk.f.ents.length : 0; finishPolyline0(closed); markCons(n0); }
function finishPolyline0(closed) {
  if (!sk || !isPolyTool(sk.tool) || !sk.draft) return;
  const pts = sk.draft.pts;
  if (pts.length >= 2) { sk.f.ents.push({ t: sk.tool === 'spline' ? 'spline' : 'poly', pts: pts.map(p => p.slice()), closed: !!closed && pts.length >= 3 }); sk.selEnt = sk.f.ents.length - 1; }
  sk.draft = null; renderPalette(); redrawSketch(); $('#dim').hidden = true;
}
/* several sketch elements selected (Ctrl / Cmd + click, Shift + drag frame, Ctrl+A): sk.multi holds them, valid while it
   still contains sk.selEnt (anything that selects one element some other way leaves the set stale) */
function skSel() {
  if (!sk) return [];
  if (sk.multi && sk.multi.size > 1 && sk.multi.has(sk.selEnt)) return [...sk.multi].filter(i => sk.f.ents[i]).sort((a, b) => a - b);
  return sk.selEnt >= 0 && sk.f.ents[sk.selEnt] ? [sk.selEnt] : [];
}
function skSetSel(list) {
  const a = [...new Set(list)].filter(i => sk.f.ents[i]);
  sk.multi = a.length > 1 ? new Set(a) : null; sk.selEnt = a.length ? a[a.length - 1] : -1;
}
function pickSketchEntity(ev) {
  const best = hitSketchEntity(ev);
  if (ev && (ev.ctrlKey || ev.metaKey) && best >= 0) {
    const cur0 = skSel(), has = cur0.includes(best);
    skSetSel(has ? cur0.filter(i => i !== best) : [...cur0, best]);
    renderPalette(); redrawSketch(); return;
  }
  sk.multi = null; sk.selEnt = best; renderPalette(); redrawSketch();
  if (best >= 0) { const row = $(`#dialog [data-ent-row="${best}"]`); if (row) row.scrollIntoView({ block: 'nearest' }); }
}
function hitSketchEntity(ev) {
  const [mx, my] = evPx(ev), P = sk.f.plane;
  let best = -1, bd = 9;
  entityPolylines(sk.f.ents).forEach(pl => {
    const i = pl.ei, n = pl.pts.length, m = pl.closed ? n : n - 1;
    for (let k = 0; k < m; k++) {
      const a = toPx(P3(P, pl.pts[k][0], pl.pts[k][1])), b = toPx(P3(P, pl.pts[(k + 1) % n][0], pl.pts[(k + 1) % n][1]));
      const [d] = segDist(mx, my, a, b); if (d < bd || (i === sk.selEnt && d <= bd + 0.5)) { bd = d; best = i; }
    }
  });
  return best;
}
/* ---------- joining open lines and curves into a closed outline ---------- */
const JOIN_PROMPT1 = 'Spojit: klepněte na první otevřenou čáru nebo křivku, pak na druhou. Konce se propojí úsečkami a vznikne uzavřený obrys.';
const JOIN_PROMPT2 = 'Spojit: klepněte na druhou čáru nebo křivku. Klepnutím na stejnou ji uzavřete úsečkou.';
const isOpenEnt = e => !!e && (e.t === 'poly' || e.t === 'spline') && !e.closed && e.pts.length >= 2;
function joinClick(ev) {
  const i = hitSketchEntity(ev), e = sk.f.ents[i];
  if (!isOpenEnt(e)) { toast('Klepněte na otevřenou čáru nebo křivku.'); return; }
  if (sk.joinA == null || !isOpenEnt(sk.f.ents[sk.joinA])) { sk.joinA = i; sk.selEnt = i; setPrompt(JOIN_PROMPT2); renderPalette(); redrawSketch(); return; }
  const r = joinEnts(sk.joinA, i); sk.joinA = null; setPrompt(JOIN_PROMPT1);
  if (r >= 0) { sk.selEnt = r; toast('Spojeno do uzavřeného obrysu'); }
  renderPalette(); redrawSketch();
}
/* A and B (or A alone) become one closed outline; straight connectors are added where the ends do not meet.
   Lines stay straight and curves stay curved: a mixed result is a closed spline with the straight segments listed in lin. */
function joinEnts(ia, ib) {
  const ents = sk.f.ents, A = ents[ia], B = ents[ib], eq = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6, dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const kinds = (e, rev) => { const n = e.pts.length, out = []; for (let k = 0; k < n - 1; k++) { const kk = rev ? n - 2 - k : k; out.push(e.t === 'poly' || (e.lin && e.lin.includes(kk)) ? 'l' : 'c'); } return out; };
  const pts = A.pts.map(q => q.slice()), types = kinds(A, false);
  if (ib !== ia) {
    const a0 = A.pts[0], a1 = A.pts[A.pts.length - 1], b0 = B.pts[0], b1 = B.pts[B.pts.length - 1];
    const rev = dist(a1, b1) + dist(b0, a0) < dist(a1, b0) + dist(b1, a0);
    const bp = (rev ? B.pts.slice().reverse() : B.pts).map(q => q.slice()), bt = kinds(B, rev);
    if (eq(pts[pts.length - 1], bp[0])) { pts.push(...bp.slice(1)); types.push(...bt); }
    else { types.push('l'); pts.push(...bp); types.push(...bt); }
  }
  if (eq(pts[pts.length - 1], pts[0])) pts.pop(); else types.push('l');
  if (pts.length < 3) { toast('Z takových prvků uzavřený obrys nevznikne.'); return -1; }
  const lin = types.map((t, k) => (t === 'l' ? k : -1)).filter(k => k >= 0);
  const res = lin.length === types.length ? { t: 'poly', pts, closed: true } : { t: 'spline', pts, closed: true, ...(lin.length ? { lin } : {}) };
  ents[ia] = res;
  if (ib !== ia) { ents.splice(ib, 1); if (ib < ia) return ia - 1; }
  return ia;
}
/* midpoints of straight segments: lines, rectangle sides and the line being drawn */
function midPoints() {
  const out = [], seg = (a, b) => out.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
  for (const e of sk.f.ents) {
    if (e.t === 'poly') { const n = e.pts.length; for (let k = 0; k < (e.closed ? n : n - 1); k++) seg(e.pts[k], e.pts[(k + 1) % n]); }
    else if (e.t === 'spline' && e.lin) { const n = e.pts.length; for (const k of e.lin) if (k < n) seg(e.pts[k], e.pts[(k + 1) % n]); }
    else if (e.t === 'rect') { const c = [[e.x, e.y], [e.x + e.w, e.y], [e.x + e.w, e.y + e.h], [e.x, e.y + e.h]]; for (let k = 0; k < 4; k++) seg(c[k], c[(k + 1) % 4]); }
  }
  if (sk.draft && sk.draft.pts && sk.tool === 'line') for (let k = 0; k < sk.draft.pts.length - 1; k++) seg(sk.draft.pts[k], sk.draft.pts[k + 1]);
  return out;
}
function nearMidpoint(ev, maxPx) {
  const [mx, my] = evPx(ev), P = sk.f.plane; let best = null, bd = maxPx || (TOUCH ? 16 : 10);
  for (const q of midPoints()) { const s = toPx(P3(P, q[0], q[1])); const d = Math.hypot(s[0] - mx, s[1] - my); if (d < bd) { bd = d; best = q; } }
  return best;
}
/* grid crossing near the pointer (10 mm grid, or 1 mm when the fine grid is shown), only while drawing or dragging */
/* grid crossings: the visible grid (10 mm, or 1 mm while the fine grid is shown). A point that comes within a few
   pixels of a crossing is pulled exactly onto it, and only then is the crossing highlighted */
const gridSpacing = () => { const fg = G.skwork.getObjectByName('fine'); return fg && fg.visible ? 1 : 10; };
function crossNear(q, maxPx) {
  if (!q) return null;
  const sp = gridSpacing(), c = [Math.round(q[0] / sp) * sp, Math.round(q[1] / sp) * sp], P = sk.f.plane;
  const a = toPx(P3(P, c[0], c[1])), b = toPx(P3(P, q[0], q[1]));
  return Math.hypot(a[0] - b[0], a[1] - b[1]) <= (maxPx == null ? (TOUCH ? 8 : 5) : maxPx) ? c : null;
}
const onCross = q => { const sp = gridSpacing(), e = 1e-6; return !!q && Math.abs(q[0] / sp - Math.round(q[0] / sp)) < e && Math.abs(q[1] / sp - Math.round(q[1] / sp)) < e; };
function crossMarker(P, q) {
  const s = worldPerPx(P3(P, q[0], q[1])) * 3.5, arr = [];
  for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, v = P3(P, q[0] + Math.cos(a) * s, q[1] + Math.sin(a) * s, 0.02); arr.push(v.x, v.y, v.z); }
  const g = noRay(new THREE.Group());
  g.add(noRay(new THREE.Line(lineGeo(arr), new THREE.LineBasicMaterial({ color: tok['accent-hover'], transparent: true, opacity: 0.9, depthTest: false }))));
  const d = P3(P, q[0], q[1], 0.02);
  g.add(noRay(new THREE.Points(lineGeo([d.x, d.y, d.z]), new THREE.PointsMaterial({ color: tok['accent-hover'], size: 3, sizeAttenuation: false, transparent: true, opacity: 0.8, depthTest: false }))));
  return g;
}
/* small triangle marking a midpoint (constant size on screen) */
function midMarker(P, q, color) {
  const s = worldPerPx(P3(P, q[0], q[1])) * 7, arr = [];
  for (const [x, y] of [[0, 1], [-0.87, -0.5], [0.87, -0.5], [0, 1]]) { const v = P3(P, q[0] + x * s, q[1] + y * s, 0.08); arr.push(v.x, v.y, v.z); }
  const l = noRay(new THREE.Line(lineGeo(arr), new THREE.LineBasicMaterial({ color, depthTest: false })));
  l.renderOrder = 12; return l;
}
/* ---------- Kombinovat tvary: union, subtraction or intersection of two closed shapes, or splitting a shape along a line ---------- */
const COMB_OPS = [['subtract', 'Odečíst'], ['union', 'Sjednotit'], ['intersect', 'Průnik'], ['split', 'Rozdělit']];
const combOp = () => (sk && sk.combOp) || 'subtract';
const COMB_PROMPT1 = {
  subtract: 'Odečíst: klepněte na uzavřený tvar, od kterého se má odečítat',
  union: 'Sjednotit: klepněte na první uzavřený tvar',
  intersect: 'Průnik: klepněte na první uzavřený tvar',
  split: 'Rozdělit: klepněte na uzavřený tvar, který se má rozdělit'
};
const COMB_PROMPT2 = {
  subtract: 'Teď klepněte na tvar, který se odečte (nebo na čáru, podél které se tvar rozdělí)',
  union: 'Teď klepněte na druhý tvar, oba se spojí do jednoho obrysu',
  intersect: 'Teď klepněte na druhý tvar, zůstane jen jejich společná část',
  split: 'Teď klepněte na čáru nebo křivku, podél které se tvar rozdělí'
};
const XY_B = { o: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] };
const isClosedEnt = e => e && (['rect', 'circle', 'ngon', 'slot', 'ellipse'].includes(e.t) || ((e.t === 'poly' || e.t === 'spline') && e.closed));
/* 2D boolean of a closed sketch entity with a closed point loop, done with the solid kernel on thin prisms; returns outline loops */
function clip2D(ent, cutPts, op) {
  /* for a union both tops lie at z = 1 so the merged top face is the outline; otherwise the cutter pokes through */
  const A = K.extrudeProfiles([ent], XY_B, 0, 1), B = K.extrudeProfiles([{ t: 'poly', pts: cutPts, closed: true }], XY_B, -1, op === 'union' ? 1 : 2);
  const R = K.boolean(A, B, op), idx = [];
  R.forEach((p, i) => { if (p.n[2] > 0.999 && p.v.every(v => Math.abs(v[2] - 1) < 1e-6)) idx.push(i); });
  const r4 = x => Math.round(x * 1e4) / 1e4;
  return K.faceLoops(R, idx).map(loop => {
    let pts = loop.map(v => [r4(v[0]), r4(v[1])]);
    pts = pts.filter((p, i) => { const a = pts[(i - 1 + pts.length) % pts.length], b = pts[(i + 1) % pts.length]; return Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) > 1e-7; });
    return pts;
  }).filter(pts => pts.length >= 3 && Math.abs(K.area2D(pts)) > 1e-6);
}
/* half-plane on the left of an open polyline, closed far away */
function sidePolygon(pts) {
  const L = 1e4, n = pts.length, u = (a, b) => { const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(d[0], d[1]) || 1; return [d[0] / l, d[1] / l]; };
  const d0 = u(pts[1], pts[0]), d1 = u(pts[n - 2], pts[n - 1]);
  const s = [pts[0][0] + d0[0] * L, pts[0][1] + d0[1] * L], e = [pts[n - 1][0] + d1[0] * L, pts[n - 1][1] + d1[1] * L];
  const ch = u(s, e), nl = [-ch[1], ch[0]];
  return [s, ...pts, e, [e[0] + nl[0] * L, e[1] + nl[1] * L], [s[0] + nl[0] * L, s[1] + nl[1] * L]];
}
function sketchRawPoint(ev) {
  const P = sk.f.plane; ray.setFromCamera(evNdc(ev), cam());
  const hit = ray.ray.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(v3(P.n), v3(P.o)), new V3());
  return hit ? P2(P, hit) : null;
}
function trimClick(ev) {
  const f = sk.f, c = sk.cut || (sk.cut = {}), op = combOp(), done = () => setPrompt(COMB_PROMPT1[op]);
  if (c.parts) {
    const p = sketchRawPoint(ev); if (!p) return;
    const hitPart = [c.parts.a, c.parts.b].find(list => list.some(i => f.ents[i] && K.inPoly2D(p, K.profilePoints(f.ents[i]))));
    if (!hitPart) { toast('Klepněte dovnitř jedné z částí.'); return; }
    [...hitPart].sort((x, y) => y - x).forEach(i => f.ents.splice(i, 1));
    sk.cut = null; sk.selEnt = -1; toast('Část odstraněna.'); done(); renderPalette(); redrawSketch(); return;
  }
  pickSketchEntity(ev);
  const i = sk.selEnt; if (i < 0) return;
  if (c.target === undefined || c.target === null || !f.ents[c.target]) {
    if (!isClosedEnt(f.ents[i])) { toast('Nejprve klepněte na uzavřený tvar.'); return; }
    c.target = i; setPrompt(COMB_PROMPT2[op]); return;
  }
  if (i === c.target) return;
  const tgt = f.ents[c.target], cut = f.ents[i];
  /* results keep arcs as short chords: tr marks them so only the straight sides get dimensions and handles */
  const put = pts => f.ents.push({ t: 'poly', pts, closed: true, tr: true }) - 1;
  try {
    if (isClosedEnt(cut) && op !== 'split') {
      const loops = clip2D(tgt, K.profilePoints(cut), op);
      if (op === 'union' && loops.length > 1) { toast('Tvary se nepřekrývají, nic se nespojilo.'); sk.cut = null; sk.selEnt = -1; done(); renderPalette(); redrawSketch(); return; }
      const rm = [c.target, i].sort((x, y) => y - x); rm.forEach(k => f.ents.splice(k, 1));
      loops.forEach(put);
      sk.cut = null; sk.selEnt = loops.length ? f.ents.length - 1 : -1;
      toast(op === 'union' ? 'Spojeno do jednoho tvaru.' : op === 'intersect' ? (loops.length ? 'Zůstala společná část.' : 'Tvary se nepřekrývají, nic nezůstalo.') : (loops.length ? 'Odečteno.' : 'Tvar byl odečten celý.'));
      done();
    } else if (isClosedEnt(cut)) { toast('Pro rozdělení klepněte na čáru nebo křivku.'); return; }
    else {
      const line = entityPolylines([cut])[0].pts;
      if (line.length < 2) return;
      const side = sidePolygon(line), a = clip2D(tgt, side, 'intersect'), b = clip2D(tgt, side, 'subtract');
      if (!a.length || !b.length) { toast('Čára tvar neprotíná, nic se nerozdělilo.'); sk.cut = null; done(); return; }
      const rm = [c.target, i].sort((x, y) => y - x); rm.forEach(k => f.ents.splice(k, 1));
      const ia = a.map(put), ib = b.map(put);
      sk.cut = { parts: { a: ia, b: ib } }; sk.selEnt = -1;
      setPrompt('Tvar je rozdělený. Klepněte do části, kterou chcete odstranit (Esc nechá obě části)');
    }
  } catch (e) { toast('Kombinace tvarů se nepodařila: ' + e.message); sk.cut = null; }
  renderPalette(); redrawSketch();
}
/* ---------- trimming a segment: the part of an element between its two nearest intersections with other elements ---------- */
function segTrimAt(ev) {
  const ents = sk.f.ents, ei = hitSketchEntity(ev); if (ei < 0) return null;
  const p = sketchRawPoint(ev); if (!p) return null;
  if (ents[ei].t === 'text') return null;
  const pls = entityPolylines(ents), A = pls.find(q => q.ei === ei); if (!A || A.pts.length < 2) return null;
  const pts = A.pts, n = pts.length, closed = A.closed, m = closed ? n : n - 1, cum = [0];
  for (let k = 0; k < m; k++) cum.push(cum[k] + Math.hypot(pts[(k + 1) % n][0] - pts[k][0], pts[(k + 1) % n][1] - pts[k][1]));
  const L = cum[m]; if (L < 1e-9) return null;
  /* where the pointer lies along the outline */
  let tp = 0, bd = Infinity;
  for (let k = 0; k < m; k++) {
    const a = pts[k], b = pts[(k + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
    const u = l2 > 0 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)) : 0, d = Math.hypot(a[0] + dx * u - p[0], a[1] + dy * u - p[1]);
    if (d < bd) { bd = d; tp = cum[k] + u * (cum[k + 1] - cum[k]); }
  }
  /* intersections with all other elements, as distances along this outline */
  const ts = [], eps = L * 1e-7 + 1e-9;
  pls.forEach(B => {
    if (B.ei === ei) return;
    const q = B.pts, nb = q.length, mb = B.closed ? nb : nb - 1;
    for (let k = 0; k < m; k++) {
      const a = pts[k], b = pts[(k + 1) % n], rx = b[0] - a[0], ry = b[1] - a[1];
      const x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]), y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]);
      for (let h = 0; h < mb; h++) {
        const c = q[h], d = q[(h + 1) % nb];
        if (Math.max(c[0], d[0]) < x0 - 1e-9 || Math.min(c[0], d[0]) > x1 + 1e-9 || Math.max(c[1], d[1]) < y0 - 1e-9 || Math.min(c[1], d[1]) > y1 + 1e-9) continue;
        const sx = d[0] - c[0], sy = d[1] - c[1], den = rx * sy - ry * sx; if (Math.abs(den) < 1e-14) continue;
        const wx = c[0] - a[0], wy = c[1] - a[1], u = (wx * sy - wy * sx) / den, v = (wx * ry - wy * rx) / den;
        if (u < -1e-9 || u > 1 + 1e-9 || v < -1e-9 || v > 1 + 1e-9) continue;
        ts.push(cum[k] + Math.max(0, Math.min(1, u)) * (cum[k + 1] - cum[k]));
      }
    }
  });
  ts.sort((x, y) => x - y);
  const cuts = []; for (const t of ts) if (!cuts.length || t - cuts[cuts.length - 1] > eps * 10) cuts.push(t);
  if (closed && cuts.length > 1 && cuts[0] + L - cuts[cuts.length - 1] <= eps * 10) cuts.pop();
  const inner = closed ? cuts : cuts.filter(t => t > eps * 10 && t < L - eps * 10);
  /* the outline from distance a to b (b may run past the end of a closed outline) */
  const at = t => { t = closed ? ((t % L) + L) % L : Math.max(0, Math.min(L, t)); let k = 0; while (k < m - 1 && cum[k + 1] < t) k++; const a = pts[k], b = pts[(k + 1) % n], l = cum[k + 1] - cum[k], u = l > 0 ? (t - cum[k]) / l : 0; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; };
  const sub = (a, b) => {
    const out = [at(a)];
    for (let lap = 0; lap < 2; lap++) for (let k = 1; k <= m; k++) { const t = cum[k] + lap * L; if (t > a + eps && t < b - eps) out.push(pts[k % n].slice()); }
    out.push(at(b)); return out;
  };
  if (!inner.length || (closed && inner.length < 2)) return { ei, keep: [], cut: closed ? pts.concat([pts[0]]) : pts.slice(), all: true };
  let lo, hi;
  if (closed) { lo = inner.filter(t => t < tp).pop(); hi = inner.find(t => t > tp); if (lo === undefined) lo = inner[inner.length - 1] - L; if (hi === undefined) hi = inner[0] + L; }
  else { lo = inner.filter(t => t < tp).pop(); hi = inner.find(t => t > tp); if (lo === undefined) lo = 0; if (hi === undefined) hi = L; }
  const cut = sub(lo, hi), keep = [];
  if (closed) keep.push(sub(hi, lo + L));
  else { if (lo > eps * 10) keep.push(sub(0, lo)); if (hi < L - eps * 10) keep.push(sub(hi, L)); }
  return { ei, keep, cut };
}
function segTrimClick(ev) {
  const r = segTrimAt(ev); if (!r) { toast('Klepněte na čáru, kterou chcete oříznout.'); return; }
  const f = sk.f, o = f.ents[r.ei], r4 = q => [Math.round(q[0] * 1e4) / 1e4, Math.round(q[1] * 1e4) / 1e4];
  f.ents.splice(r.ei, 1);
  r.keep.forEach(pts => { const e = { t: 'poly', pts: pts.map(r4), closed: false, tr: true }; if (o.cons) e.cons = true; f.ents.push(e); });
  /* trimmed pieces whose ends meet are joined into one line, closed when the chain comes back to its start */
  const same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-3, isT = e => e && e.t === 'poly' && e.tr && !e.closed;
  let changed = true;
  while (changed) {
    changed = false;
    for (let i = 0; i < f.ents.length && !changed; i++) {
      const A = f.ents[i]; if (!isT(A)) continue;
      if (A.pts.length > 2 && same(A.pts[0], A.pts[A.pts.length - 1])) { A.pts.pop(); A.closed = true; changed = true; break; }
      for (let j = 0; j < f.ents.length; j++) {
        const B = f.ents[j]; if (j === i || !isT(B) || !!A.cons !== !!B.cons) continue;
        const a0 = A.pts[0], a1 = A.pts[A.pts.length - 1], b0 = B.pts[0], b1 = B.pts[B.pts.length - 1];
        let pts = null;
        if (same(a1, b0)) pts = A.pts.concat(B.pts.slice(1));
        else if (same(a1, b1)) pts = A.pts.concat(B.pts.slice(0, -1).reverse());
        else if (same(a0, b1)) pts = B.pts.concat(A.pts.slice(1));
        else if (same(a0, b0)) pts = B.pts.slice().reverse().concat(A.pts.slice(1));
        if (pts) { A.pts = pts; f.ents.splice(j, 1); changed = true; break; }
      }
    }
  }
  sk.segHover = null; sk.selEnt = -1;
  toast(r.all ? 'Prvek nemá průsečík, odstraněn celý.' : 'Úsek odstraněn.');
  renderPalette(); redrawSketch();
}
/* ---------- offset (odsazení) of an outline: + outward, − inward ---------- */
const offsetDist = () => (sk.offIn ? -1 : 1) * sk.offD;
/* miter offset of a point loop or an open line; d > 0 pushes a counter-clockwise loop outward, an open line to its right */
function offsetPts(pts, closed, d) {
  const n = pts.length, ccw = closed ? K.area2D(pts) > 0 : true, sg = ccw ? 1 : -1, out = [];
  const nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [sg * dy / L, -sg * dx / L]; };
  for (let i = 0; i < n; i++) {
    const p = pts[i], prev = closed ? pts[(i - 1 + n) % n] : pts[i - 1], next = closed ? pts[(i + 1) % n] : pts[i + 1];
    const n1 = prev ? nrm(prev, p) : null, n2 = next ? nrm(p, next) : null;
    if (!n1 || !n2) { const m = n1 || n2; out.push([p[0] + m[0] * d, p[1] + m[1] * d]); continue; }
    const c = 1 + n1[0] * n2[0] + n1[1] * n2[1];
    if (c < 0.5) { out.push([p[0] + n1[0] * d, p[1] + n1[1] * d], [p[0] + n2[0] * d, p[1] + n2[1] * d]); continue; } /* very sharp corner: bevel */
    out.push([p[0] + (n1[0] + n2[0]) / c * d, p[1] + (n1[1] + n2[1]) / c * d]);
  }
  return out.map(q => [Math.round(q[0] * 1e4) / 1e4, Math.round(q[1] * 1e4) / 1e4]);
}
function offsetEnt(e, d) {
  const r4 = v => Math.round(v * 1e4) / 1e4, bad = () => { throw new Error('Odsazení je větší než tvar.'); };
  if (e.t === 'text') throw new Error('Text nejde odsadit.');
  if (e.t === 'circle') { const r = e.r + d; if (r <= 1e-3) bad(); return { t: 'circle', x: e.x, y: e.y, r: r4(r) }; }
  if (e.t === 'rect') {
    const x0 = Math.min(e.x, e.x + e.w), y0 = Math.min(e.y, e.y + e.h), w = Math.abs(e.w) + 2 * d, h = Math.abs(e.h) + 2 * d; if (w <= 1e-3 || h <= 1e-3) bad();
    const o = { t: 'rect', x: r4(x0 - d), y: r4(y0 - d), w: r4(w), h: r4(h) }; if (e.fr > 0 && e.fr + d > 1e-3) o.fr = r4(e.fr + d); return o;
  }
  if (e.t === 'ngon') { const r = e.r + d / Math.cos(Math.PI / e.n); if (r <= 1e-3) bad(); const o = { t: 'ngon', x: e.x, y: e.y, r: r4(r), n: e.n, a: e.a || 0 }; if (e.fr > 0 && e.fr + d > 1e-3) o.fr = r4(e.fr + d); return o; }
  if (e.t === 'slot') { const w = e.w + 2 * d; if (w <= 1e-3) bad(); return { t: 'slot', x1: e.x1, y1: e.y1, x2: e.x2, y2: e.y2, w: r4(w) }; }
  const pl = entityPolylines([e])[0]; if (!pl || pl.pts.length < 2) bad();
  const curved = e.t === 'spline' || e.t === 'ellipse' || !!e.tr || (e.t === 'poly' && e.fr > 0);
  if (!pl.closed) return { t: 'poly', pts: offsetPts(pl.pts, false, d), closed: false, ...(curved ? { tr: true } : {}) };
  const pts = offsetPts(pl.pts, true, d), a0 = K.area2D(pl.pts), a1 = K.area2D(pts);
  if (Math.sign(a0) !== Math.sign(a1) || Math.abs(a1) < 1e-6) bad();
  return { t: 'poly', pts, closed: true, ...(curved ? { tr: true } : {}) };
}
/* mirroring in a sketch (Zrcadlit): the axis is upright or level through a given coordinate, or a straight line of the sketch */
function symState() { if (!sk.sym) sk.sym = { mode: 'v', c: 0, line: null, live: false }; return sk.sym; }
function symAxis() {
  if (!sk) return null;
  const y = symState();
  if (y.mode === 'v') return { p: [y.c, 0], d: [0, 1] };
  if (y.mode === 'h') return { p: [0, y.c], d: [1, 0] };
  return y.line;
}
function mirrorEnt(e, ax) {
  const r4 = v => Math.round(v * 1e4) / 1e4, M = q => { const vx = q[0] - ax.p[0], vy = q[1] - ax.p[1], t = vx * ax.d[0] + vy * ax.d[1]; return [r4(ax.p[0] + 2 * t * ax.d[0] - vx), r4(ax.p[1] + 2 * t * ax.d[1] - vy)]; };
  const th = Math.atan2(ax.d[1], ax.d[0]) / D2R, ang = a => { let x = Math.round((2 * th - (a || 0)) * 100) / 100; x = ((x % 360) + 540) % 360 - 180; return Object.is(x, -0) ? 0 : x; };
  const level = Math.abs(ax.d[0]) < 1e-9 || Math.abs(ax.d[1]) < 1e-9, o = { ...e };
  if (e.t === 'rect') {
    const C = [[e.x, e.y], [e.x + e.w, e.y], [e.x + e.w, e.y + e.h], [e.x, e.y + e.h]].map(M);
    if (level) { const xs = C.map(q => q[0]), ys = C.map(q => q[1]); Object.assign(o, { x: Math.min(...xs), y: Math.min(...ys), w: r4(Math.abs(e.w)), h: r4(Math.abs(e.h)) }); return o; }
    return { t: 'poly', pts: C, closed: true, ...(e.fr ? { fr: e.fr } : {}), ...(e.cons ? { cons: true } : {}) };
  }
  if (e.t === 'circle') { const c = M([e.x, e.y]); o.x = c[0]; o.y = c[1]; return o; }
  if (e.t === 'ngon' || e.t === 'ellipse') { const c = M([e.x, e.y]); o.x = c[0]; o.y = c[1]; o.a = ang(e.a); return o; }
  if (e.t === 'slot') { const a = M([e.x1, e.y1]), b = M([e.x2, e.y2]); Object.assign(o, { x1: a[0], y1: a[1], x2: b[0], y2: b[1] }); return o; }
  if (e.t === 'poly' || e.t === 'spline') { o.pts = e.pts.map(M); return o; }
  if (e.t === 'text') { const c = M([e.x, e.y]); o.x = c[0]; o.y = c[1]; return o; } /* text stays readable: only its place is mirrored */
  return null;
}
const sameEnt = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function mirrorClick(ev) {
  const y = symState(), i = hitSketchEntity(ev), e = sk.f.ents[i];
  if (y.mode === 'line' && !y.line) {
    if (!e) { toast('Klepněte na rovnou čáru, která bude osou.'); return; }
    const pl = entityPolylines([e])[0]; if (!pl || pl.pts.length < 2) { toast('Osou může být jen rovná čára.'); return; }
    const P = sk.f.plane; ray.setFromCamera(evNdc(ev), cam());
    const hit = ray.ray.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(v3(P.n), v3(P.o)), new V3()); if (!hit) return;
    const q = P2(P, hit), n = pl.pts.length; let best = null, bd = Infinity;
    for (let k = 0; k < (pl.closed ? n : n - 1); k++) { const a = pl.pts[k], b = pl.pts[(k + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy; if (L2 < 1e-12) continue; const t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / L2)), d = Math.hypot(a[0] + dx * t - q[0], a[1] + dy * t - q[1]); if (d < bd) { bd = d; best = { p: a.slice(), d: [dx / Math.sqrt(L2), dy / Math.sqrt(L2)] }; } }
    if (!best) return;
    y.line = best; sk.offHover = null; renderPalette(); redrawSketch(); toast('Osa je vybraná. Klepněte na prvek, který chcete zrcadlit.'); return;
  }
  if (!e) { toast('Klepněte na prvek, který chcete zrcadlit.'); return; }
  const m = mirrorEnt(e, symAxis()); if (!m) return;
  if (sameEnt(m, e)) { toast('Prvek je podle osy souměrný, zrcadlový obraz splývá s ním.'); return; }
  sk.f.ents.push(m); sk.symN = sk.f.ents.length; sk.selEnt = sk.f.ents.length - 1; sk.offHover = null; renderPalette(); redrawSketch();
}
/* Kreslit zrcadlově: each shape newly drawn gets its mirror image at once */
const SYM_DRAW = new Set(['line', 'spline', 'rect', 'circle', 'ellipse', 'ngon', 'slot', 'sktext']);
function symLive() {
  const y = sk.sym, n = sk.f.ents.length;
  if (y && y.live && symAxis() && sk.symN != null && n > sk.symN && SYM_DRAW.has(sk.tool)) {
    const ax = symAxis();
    for (let i = sk.symN; i < n; i++) { const m = mirrorEnt(sk.f.ents[i], ax); if (m && !sameEnt(m, sk.f.ents[i])) sk.f.ents.push(m); }
  }
  sk.symN = sk.f.ents.length;
}
function offsetClick(ev) {
  const i = hitSketchEntity(ev), e = sk.f.ents[i]; if (!e) { toast('Klepněte na obrys, který chcete odsadit.'); return; }
  let o; try { o = offsetEnt(e, offsetDist()); } catch (er) { toast(er.message); return; }
  if (e.cons) o.cons = true;
  sk.f.ents.push(o); sk.selEnt = sk.f.ents.length - 1; sk.offHover = null; renderPalette(); redrawSketch();
}
function deleteSketchEntity() {
  if (!sk) return;
  const si = skSel(); if (!si.length) { toast('Nejprve vyberte prvek skici.'); return; }
  for (const i of si.slice().reverse()) sk.f.ents.splice(i, 1);
  sk.selEnt = -1; sk.multi = null; renderPalette(); redrawSketch();
}
const ENT_LABEL = { text: 'Text', spline: 'Křivka', rect: 'Obdélník', circle: 'Kružnice', poly: 'Čára', ngon: 'Mnohoúhelník', slot: 'Drážka', ellipse: 'Elipsa' };
function openPalette() {
  const el = $('#dialog'); el.hidden = false; dlg = null;
  el.innerHTML = `<div class="phead"><span class="ico">${svg('sketch', 18)}</span><span class="t">PALETA SKICI</span><button class="ibtn" data-act="help" aria-label="Nápověda" title="Nápověda ke skicování">${svg('help', 15)}</button><button class="ibtn" data-act="cancel" aria-label="Zrušit skicu" title="Zrušit změny">${svg('close', 14)}</button></div>
    <div class="dbody palette"><div id="pal-imp" class="palimp" hidden></div><div id="pal-tool" hidden></div><div class="note" id="pal-note"></div><label class="chk"><input type="checkbox" id="pal-dims"${showSkDims() ? ' checked' : ''}><span>Zobrazit kóty</span></label><label class="chk"><input type="checkbox" id="pal-ghost"${sk.ghost ? ' checked' : ''}><span>Průhledná tělesa</span></label><div class="ents" id="pal-ents"></div></div>
    <div class="dfoot"><button class="btn" data-act="cancel">Zrušit</button><button class="btn primary" data-act="ok">Dokončit skicu</button></div>`;
  renderPalette();
}
function renderPalette() {
  if (!sk) return;
  skCheckpoint();
  const box = $('#pal-ents'); if (!box) return;
  const ents = sk.f.ents;
  const nr = Engine.regions(sk.f).length;
  const tb = $('#pal-tool');
  if (tb) {
    const hasMode = !!DRAW_DEFAULT[sk.tool], want = (hasMode ? 'm-' + sk.tool + '-' + drawMode(sk.tool) : '') + (sk.tool === 'ngon' ? '+ngon' : '') + (sk.tool === 'skfillet' ? 'fr' : '') + (sk.tool === 'sktrim' ? 'comb-' + combOp() : '') + (sk.tool === 'skoffset' ? 'off-' + sk.offIn : '') + (sk.tool === 'sktext' ? 'txt' : '') + (sk.tool === 'skmirror' ? 'mir-' + symState().mode + (symState().live ? 'L' : '') + (symState().line ? 'l' : '') : '');
    if (tb.dataset.kind !== want) {
      tb.dataset.kind = want;
      const opts = sk.tool === 'spline' ? [['points', 'Bod po bodu'], ['free', 'Od ruky']] : [['corner', 'Z rohu'], ['center', sk.tool === 'slot' ? 'Od konce ke konci' : 'Ze středu']];
      const modeRow = hasMode ? `<div class="frow"><span class="fl">Kreslit</span><div class="seg">${opts.map(([v, l]) => `<button data-rmode="${v}" aria-pressed="${drawMode(sk.tool) === v}">${l}</button>`).join('')}</div></div>` : '';
      const combRow = sk.tool === 'sktrim' ? `<div class="frow wide"><div class="seg">${COMB_OPS.map(([v, l]) => `<button data-cmode="${v}" aria-pressed="${combOp() === v}">${l}</button>`).join('')}</div></div>` : '';
      const offRow = sk.tool === 'skoffset' ? `<div class="frow"><label for="pal-offd">Vzdálenost</label><span class="fnum"><input id="pal-offd" value="${fmtc(sk.offD, 3)}" inputmode="decimal" autocomplete="off"><span class="u">mm</span></span></div><div class="frow wide"><div class="seg"><button data-offdir="out" aria-pressed="${!sk.offIn}">Ven</button><button data-offdir="in" aria-pressed="${sk.offIn}">Dovnitř</button></div></div>` : '';
      const esc = t => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
      const txtRow = sk.tool === 'sktext' ? `<div class="frow"><label for="pal-txt">Text</label><span class="fnum ftext"><input id="pal-txt" value="${esc(sk.txt.s)}" autocomplete="off"></span></div><div class="frow"><label for="pal-txth">Výška písmen</label><span class="fnum"><input id="pal-txth" value="${fmtc(sk.txt.h, 3)}" inputmode="decimal" autocomplete="off"><span class="u">mm</span></span></div><label class="chk"><input type="checkbox" id="pal-txtb"${sk.txt.bold ? ' checked' : ''}><span>Tučné písmo</span></label>` : '';
      const sy = symState(), mirRow = sk.tool === 'skmirror' ? `<div class="frow"><span class="fl">Osa</span><div class="seg"><button data-symmode="v" aria-pressed="${sy.mode === 'v'}">Svislá</button><button data-symmode="h" aria-pressed="${sy.mode === 'h'}">Vodorovná</button><button data-symmode="line" aria-pressed="${sy.mode === 'line'}">Čára ze skici</button></div></div>`
        + (sy.mode === 'line' ? `<div class="note">${sy.line ? 'Osou je vybraná čára. Jinou zvolíte znovu tlačítkem Čára ze skici.' : 'Klepněte na rovnou čáru skici (i pomocnou), podle které se bude zrcadlit.'}</div>` : `<div class="frow"><label for="pal-symc">${sy.mode === 'v' ? 'Poloha osy X' : 'Poloha osy Y'}</label><span class="fnum"><input id="pal-symc" value="${fmtc(sy.c, 3)}" inputmode="decimal" autocomplete="off"><span class="u">mm</span></span></div><div class="frow wide"><button class="btn" data-symcenter="1">Osa na střed skici</button></div>`)
        + `<label class="chk"><input type="checkbox" id="pal-symlive"${sy.live ? ' checked' : ''}><span>Kreslit zrcadlově (i dalšími nástroji)</span></label>` : '';
      tb.innerHTML = mirRow + modeRow + combRow + offRow + txtRow + (sk.tool === 'ngon' ? `<div class="frow"><label for="pal-ngon">Počet stran</label><span class="fnum"><input id="pal-ngon" value="${sk.ngonN}" inputmode="numeric" autocomplete="off"><span class="u">ks</span></span></div>`
        : want === 'fr' ? `<div class="frow"><label for="pal-fr">Poloměr rohů</label><span class="fnum"><input id="pal-fr" value="${fmtc(sk.frR, 3)}" inputmode="decimal" autocomplete="off"><span class="u">mm</span></span></div>`
        : '');
      tb.hidden = !want; fitDialogRows($('#dialog'));
    }
    tb.hidden = !want;
  }
  const ib = $('#pal-imp');
  if (ib) { const html = skImpHTML(), key = html ? [sk.imp.scale, sk.imp.center, sk.imp.dx, sk.imp.dy, sk.imp.i0].join('|') : ''; if (ib.dataset.key !== key) { ib.dataset.key = key; ib.innerHTML = html; ib.hidden = !html; fitDialogRows($('#dialog')); } }
  $('#pal-note').textContent = ents.length ? `${sk.f.name} · ${nr} ${nr === 1 ? 'uzavřený profil' : nr >= 2 && nr <= 4 ? 'uzavřené profily' : 'uzavřených profilů'}` : 'Skica je prázdná. Nakreslete obdélník, kružnici nebo čáru.';
  const num = (i, k, label, val) => `<label class="fnum" title="${label}"><span class="ax">${label}</span><input id="ent-${i}-${k}" data-ent="${i}" data-k="${k}" value="${fmtc(val, 3)}" inputmode="decimal" autocomplete="off" aria-label="${label}"></label>`;
  const uniChk = i => `<label class="chk"><input type="checkbox" id="ent-${i}-uni" data-ent="${i}" data-k="uni"${sk.uniform ? ' checked' : ''}><span>Zachovat poměr stran</span></label>`;
  const skSelSet = new Set(skSel());
  box.innerHTML = ents.map((e, i) => {
    let body = '';
    if (e.t === 'rect') body = `<div class="grid2">${num(i, 'x', 'X', e.x)}${num(i, 'y', 'Y', e.y)}${num(i, 'w', 'Š', e.w)}${num(i, 'h', 'V', e.h)}${num(i, 'fr', 'R', e.fr || 0)}</div>`;
    else if (e.t === 'circle') body = `<div class="grid2">${num(i, 'x', 'X', e.x)}${num(i, 'y', 'Y', e.y)}${num(i, 'd', 'Ø', e.r * 2)}</div>`;
    else if (e.t === 'ngon') body = `<div class="grid2">${num(i, 'x', 'X', e.x)}${num(i, 'y', 'Y', e.y)}${num(i, 'r', 'R', e.r)}${num(i, 'n', 'n', e.n)}${num(i, 'a', '∠', e.a || 0)}${num(i, 'fr', 'Rz', e.fr || 0)}</div>`;
    else if (e.t === 'ellipse') body = `<div class="grid2">${num(i, 'x', 'X', e.x)}${num(i, 'y', 'Y', e.y)}${num(i, 'rx', 'a', e.rx)}${num(i, 'ry', 'b', e.ry)}${num(i, 'a', '∠', e.a || 0)}</div>`;
    else if (e.t === 'slot') { const g = slotGeom(e); body = `<div class="grid2">${num(i, 'scx', 'X', g.cx)}${num(i, 'scy', 'Y', g.cy)}${num(i, 'slen', 'L', g.len)}${num(i, 'sd', 'R', g.d)}${num(i, 'w', 'Š', e.w)}${num(i, 'sang', '∠', g.ang)}</div><div class="note">X, Y střed · L celková délka · R rozteč středů zaoblení · Š šířka · ∠ natočení</div>`; }
    else if (e.t === 'text') {
      /* text editor: every setting with its own label, numbers stored as entered */
      const fld = (k, label, unit, val, hint) => `<div class="frow"><label for="ent-${i}-${k}"${hint ? ` title="${hint}"` : ''}>${label}</label><span class="fnum"><input id="ent-${i}-${k}" data-ent="${i}" data-k="${k}" value="${fmtc(val, 3)}" inputmode="decimal" autocomplete="off"><span class="u">${unit}</span></span></div>`;
      const al = e.al === 'c' || e.al === 'r' ? e.al : 'l';
      body = `<textarea class="ftextarea" id="ent-${i}-s" data-ent="${i}" data-k="s" rows="${Math.min(4, String(e.s).split('\n').length + 1)}" aria-label="Text">${String(e.s).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</textarea>`
        + `<div class="grid2">${num(i, 'x', 'X', e.x)}${num(i, 'y', 'Y', e.y)}</div>`
        + `<div class="frow wide"><div class="seg">${[['l', 'Vlevo'], ['c', 'Na střed'], ['r', 'Vpravo']].map(([v, l]) => `<button data-tal="${v}" data-ent="${i}" aria-pressed="${al === v}">${l}</button>`).join('')}</div></div>`
        + `<div class="frow wide"><span class="fl">Písmo</span>${fontPickerHTML(`data-fent="${i}"`, e.font || 'sans')}</div>`
        + fld('h', 'Výška písmen', 'mm', e.h, 'Výška velkých písmen')
        + fld('sp', 'Rozestup písmen', 'mm', e.sp || 0, 'Mezera mezi písmeny navíc (záporná je stáhne k sobě)')
        + fld('ws', 'Šířka písmen', '%', Number(e.ws) > 0 ? e.ws : 100, 'Méně než 100 % = užší písmo')
        + fld('a', 'Natočení', '°', e.a || 0, 'Otočení textu kolem bodu ukotvení')
        + fld('sl', 'Sklon (kurzíva)', '°', e.sl || 0, 'Šikmé písmo, −45° až 45°')
        + fld('lh', 'Řádkování', '×', Number(e.lh) > 0 ? e.lh : 1.5, 'Vzdálenost řádků jako násobek výšky písmen')
        + fld('arc', 'Oblouk (poloměr)', 'mm', e.arc || 0, '0 = rovně; kladný ohne text přes horní stranu kružnice, záporný přes spodní')
        + `<label class="chk"><input type="checkbox" id="ent-${i}-bold" data-ent="${i}" data-k="bold"${e.bold !== false ? ' checked' : ''}><span>Tučné písmo</span></label>`
        + `<label class="chk"><input type="checkbox" id="ent-${i}-kern" data-ent="${i}" data-k="kern"${e.kern ? ' checked' : ''}><span>Vyrovnat mezery mezi písmeny (AV, To, L.)</span></label>`
        + `<label class="chk"><input type="checkbox" id="ent-${i}-mir" data-ent="${i}" data-k="mir"${e.mir ? ' checked' : ''}><span>Zrcadlově (čitelné z druhé strany)</span></label>`
        + `<div class="note">X, Y je bod ukotvení na účaří prvního řádku. Nový řádek: Enter v poli textu.</div>`;
    }
    else if (e.t === 'spline') body = `<div class="note">${e.pts.length} bodů · body přesunete tažením ve skice</div><label class="chk"><input type="checkbox" id="ent-${i}-closed" data-ent="${i}" data-k="closed"${e.closed ? ' checked' : ''}${e.pts.length < 3 ? ' disabled' : ''}><span>Uzavřená křivka</span></label>${uniChk(i)}`;
    else {
      const n = e.pts.length, segs = e.closed ? n : n - 1, rows = [];
      for (let k = 0, shown = 0; k < segs && shown < 40; k++) {
        if (isChord(e, k)) continue; shown++;
        const a = e.pts[k], b = e.pts[(k + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        rows.push(`<div class="seglbl">Úsečka ${k + 1}${e.closed && k === n - 1 ? ' (uzavírací)' : ''}</div><div class="grid2">${num(i, 'L' + k, 'L', L)}${num(i, 'A' + k, '∠', dirAngle(a, b))}</div>`);
      }
      body = `<div class="note">${n} bodů · ${e.closed ? 'uzavřený obrys' : 'otevřená čára (lze použít jako osu rotace)'}</div>${rows.join('')}${e.closed ? `<div class="grid2">${num(i, 'fr', 'R', e.fr || 0)}</div>${uniChk(i)}` : ''}`;
    }
    body += `<label class="chk"><input type="checkbox" id="ent-${i}-cons" data-ent="${i}" data-k="cons"${e.cons ? ' checked' : ''}><span>Pomocný prvek</span></label>`;
    return `<div class="ent${skSelSet.has(i) ? ' sel' : ''}${e.cons ? ' cons' : ''}" data-ent-row="${i}"><div class="eh"><span class="ico">${svg(e.t === 'poly' ? 'line' : e.t, 16)}</span>${ENT_LABEL[e.t]} ${i + 1}<button class="ibtn" data-entdup="${i}" aria-label="Duplikovat prvek" title="Duplikovat (Ctrl+D)">${svg('skdup', 14)}</button><button class="ibtn" data-entdel="${i}" aria-label="Smazat prvek" title="Smazat">${svg('skdel', 14)}</button></div>${body}</div>`;
  }).join('');
}
$('#dialog').addEventListener('click', e => {
  if (!sk) return;
  const ta = e.target.closest('[data-tal]'); if (ta) { const t = sk.f.ents[+ta.dataset.ent]; if (t && t.t === 'text') { if (ta.dataset.tal === 'l') delete t.al; else t.al = ta.dataset.tal; renderPalette(); redrawSketch(); } return; }
  if (e.target.closest('[data-impdone]')) { sk.imp = null; renderPalette(); return; }
  const od = e.target.closest('[data-offdir]'); if (od && sk && sk.tool === 'skoffset') { sk.offIn = od.dataset.offdir === 'in'; renderPalette(); return; }
  const sc = e.target.closest('[data-symcenter]'); if (sc && sk.tool === 'skmirror') {
    const pts = []; for (const pl of entityPolylines(sk.f.ents)) pts.push(...pl.pts);
    if (!pts.length) { toast('Skica je prázdná, osa zůstává v počátku.'); return; }
    const y = symState(), k = y.mode === 'v' ? 0 : 1, lo = Math.min(...pts.map(q => q[k])), hi = Math.max(...pts.map(q => q[k]));
    y.c = Math.round((lo + hi) / 2 * 1e4) / 1e4; renderPalette(); redrawSketch(); const inp = $('#pal-symc'); if (inp) inp.value = fmtc(y.c, 3); return;
  }
  const sm = e.target.closest('[data-symmode]'); if (sm && sk.tool === 'skmirror') { const y = symState(); y.mode = sm.dataset.symmode; if (y.mode === 'line') y.line = null; renderPalette(); redrawSketch(); return; }
  const cm = e.target.closest('[data-cmode]'); if (cm && sk.tool === 'sktrim') { sk.combOp = cm.dataset.cmode; sk.cut = null; setSketchTool('sktrim'); return; }
  const rm = e.target.closest('[data-rmode]'); if (rm && DRAW_DEFAULT[sk.tool]) { settings.drawModes = { ...(settings.drawModes || {}), [sk.tool]: rm.dataset.rmode }; saveSettings(); sk.draft = null; setSketchTool(sk.tool); return; }
  const du = e.target.closest('[data-entdup]'); if (du) { sk.selEnt = +du.dataset.entdup; duplicateSel(); return; }
  const d = e.target.closest('[data-entdel]'); if (d) { sk.f.ents.splice(+d.dataset.entdel, 1); sk.selEnt = -1; renderPalette(); redrawSketch(); return; }
  const r = e.target.closest('[data-ent-row]'); if (r && !e.target.closest('input, textarea')) { sk.selEnt = +r.dataset.entRow; renderPalette(); redrawSketch(); }
});
/* slot shown as centre, overall length, width and angle; stored as the two arc centres and the width */
function slotGeom(e) {
  const dx = e.x2 - e.x1, dy = e.y2 - e.y1, d = Math.hypot(dx, dy);
  let ang = Math.round(Math.atan2(dy, dx) / D2R * 100) / 100; if (Object.is(ang, -0)) ang = 0;
  return { cx: (e.x1 + e.x2) / 2, cy: (e.y1 + e.y2) / 2, d, len: d + e.w, ang };
}
function setSlotGeom(e, g) {
  const r4 = x => Math.round(x * 1e4) / 1e4, a = g.ang * D2R, h = Math.max(0.005, g.d) / 2;
  e.x1 = r4(g.cx - Math.cos(a) * h); e.y1 = r4(g.cy - Math.sin(a) * h); e.x2 = r4(g.cx + Math.cos(a) * h); e.y2 = r4(g.cy + Math.sin(a) * h);
}
function onPaletteChange(inp) {
  const i = +inp.dataset.ent, k = inp.dataset.k, e = sk.f.ents[i];
  if (k === 'uni') { sk.uniform = inp.checked; renderPalette(); return; }
  if (e && k === 'cons') { if (inp.checked) e.cons = true; else delete e.cons; renderPalette(); redrawSketch(); return; }
  if (e && e.t === 'text' && k === 's') { const t = inp.value.replace(/\r/g, '').replace(/^\n+|\s+$/g, ''); if (t.trim()) e.s = t.slice(0, 400); renderPalette(); redrawSketch(); return; }
  if (e && e.t === 'text' && k === 'font') { if (inp.value === 'sans') delete e.font; else e.font = inp.value; renderPalette(); redrawSketch(); return; }
  if (e && e.t === 'text' && (k === 'mir' || k === 'kern')) { if (inp.checked) e[k] = true; else delete e[k]; renderPalette(); redrawSketch(); return; }
  if (e && e.t === 'text' && ['sp', 'ws', 'sl', 'lh', 'arc'].includes(k)) {
    const v = parseNum(inp.value);
    if (isFinite(v)) {
      if (k === 'sp') e.sp = Math.max(-e.h, Math.min(100, v));
      else if (k === 'ws') { if (v > 0) e.ws = Math.max(10, Math.min(400, v)); if (e.ws === 100) delete e.ws; }
      else if (k === 'sl') { e.sl = Math.max(-45, Math.min(45, v)); if (!e.sl) delete e.sl; }
      else if (k === 'lh') { if (v > 0) e.lh = Math.max(0.5, Math.min(10, v)); if (e.lh === 1.5) delete e.lh; }
      else if (k === 'arc') { if (Math.abs(v) < 1e-6) delete e.arc; else e.arc = Math.sign(v) * Math.max(Math.abs(v), e.h); }
    }
    renderPalette(); redrawSketch(); return;
  }
  if (e && e.t === 'text' && k === 'bold') { e.bold = inp.checked; renderPalette(); redrawSketch(); return; }
  if (e && e.t === 'text' && k === 'h') { const v = parseNum(inp.value); if (v > 0) e.h = Math.min(1000, v); renderPalette(); redrawSketch(); return; }
  if (e && k === 'closed') { e.closed = inp.checked && e.pts.length >= 3; renderPalette(); redrawSketch(); return; }
  const v = parseNum(inp.value);
  if (e && e.t === 'slot' && ['scx', 'scy', 'slen', 'sd', 'sang', 'w'].includes(k)) {
    if (!isFinite(v)) { renderPalette(); return; }
    const g = slotGeom(e);
    if (k === 'scx') g.cx = v; else if (k === 'scy') g.cy = v; else if (k === 'sang') g.ang = v;
    else if (k === 'slen') { if (v > 0) g.d = Math.max(0.01, v - e.w); }
    else if (k === 'sd') { if (v >= 0) g.d = Math.max(0.01, v); }
    else if (k === 'w') { if (v > 0) { const L = g.len; e.w = v; g.d = Math.max(0.01, L - v); } }
    setSlotGeom(e, g); renderPalette(); redrawSketch(); return;
  }
  if (e && e.t === 'poly' && /^[LA]\d+$/.test(k) && isFinite(v)) {
    const j = +k.slice(1), n = e.pts.length, a = e.pts[j], b = e.pts[(j + 1) % n];
    let L = Math.hypot(b[0] - a[0], b[1] - a[1]), A = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const r4 = x => Math.round(x * 1e4) / 1e4;
    if (e.closed && k[0] === 'L') {
      /* stretch: move every vertex lying beyond the middle of the edited side, so parallel sides stay parallel */
      if (!(v > 0) || L < 1e-9) { renderPalette(); return; }
      const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], d = v - L, m = ((a[0] + b[0]) * u[0] + (a[1] + b[1]) * u[1]) / 2;
      e.pts = e.pts.map(q => (q[0] * u[0] + q[1] * u[1] > m + 1e-7 ? [r4(q[0] + u[0] * d), r4(q[1] + u[1] * d)] : q));
      renderPalette(); redrawSketch(); return;
    }
    if (e.closed && k[0] === 'A' && j === n - 1) {
      /* closing side: keep the first point, turn the side around it */
      const A2 = v * D2R; e.pts[j] = [r4(b[0] - L * Math.cos(A2)), r4(b[1] - L * Math.sin(A2))];
      renderPalette(); redrawSketch(); return;
    }
    if (k[0] === 'L') { if (v > 0) L = v; } else A = v * D2R;
    const nb = [a[0] + L * Math.cos(A), a[1] + L * Math.sin(A)], dx = nb[0] - b[0], dy = nb[1] - b[1];
    for (let q = j + 1; q < n; q++) e.pts[q] = [r4(e.pts[q][0] + dx), r4(e.pts[q][1] + dy)];
    renderPalette(); redrawSketch(); return;
  }
  if (!e || !isFinite(v)) { renderPalette(); return; }
  if (k === 'd') { if (v > 0) e.r = v / 2; }
  else if ((k === 'w' || k === 'h') && Math.abs(v) < 1e-6) { /* keep */ }
  else if (k === 'n') e.n = Math.max(3, Math.min(64, Math.round(v)));
  else if (k === 'rx' || k === 'ry') { if (v > 0) e[k] = v; }
  else if (k === 'r' || k === 'fr') { if (v >= 0 && (k === 'fr' || v > 0)) e[k] = v; if (k === 'fr' && v === 0) delete e.fr; }
  else e[k] = v;
  renderPalette(); redrawSketch();
}
function finishSketch(apply) {
  if (!sk) return;
  if (isPolyTool(sk.tool) && sk.draft) finishPolyline(false);
  const s = sk;
  sk = null; styleBodies();
  clearGroup(G.skwork); closeDialog(); setPrompt(''); $('#dim').hidden = true; dom.style.cursor = '';
  G.grid.visible = settings.grid;
  renderRibbon();
  viewMarker = null;
  if (apply && (s.f.ents.length || s.editIndex !== null)) {
    if (s.editIndex !== null) doc.features[s.editIndex] = s.f;
    else { doc.features.splice(doc.marker, 0, s.f); doc.marker++; }
    commit();
  } else refreshBusy();
}

/* ================= extrude ================= */
/* profiles (sketch regions) already consumed by an extrude or revolve; a feature being edited does not count */
function usedRegions(exceptId) {
  const m = new Map();
  for (const x of doc.features) {
    if (x.id === exceptId || !x.sketch || !Array.isArray(x.regions)) continue;
    let st = m.get(x.sketch); if (!st) m.set(x.sketch, st = new Set());
    x.regions.forEach(r => st.add(r));
  }
  return m;
}
function freeRegions(s, used) { const u = used.get(s.id); return Engine.regions(s).filter(r => !u || !u.has(r.ei)); }
function startExtrude(editIndex, f, opts) {
  opts = opts || {};
  const used = usedRegions(f && f.id);
  const c = {
    editIndex, sketch: f ? f.sketch : null, regions: new Set(f ? f.regions : []), dist: f ? f.dist : 0, sym: f ? !!f.sym : false,
    op: f ? f.op : 'new', autoOp: !f, regionMeshes: [], tool: null, arrow: null, drag: null,
    init() {
      /* only sketches with a profile that has not been extruded yet (plus the one of the feature being edited) */
      const sketches = Array.from(cur.sketches.values()).filter(s => freeRegions(s, used).length || s.id === this.sketch);
      /* a sketch already partly extruded (e.g. only the rim of an offset outline) does not offer its leftover profiles any more,
         unless it is picked in the timeline or in the dialog */
      this.fresh = new Set(sketches.filter(s => !used.has(s.id) || s.id === this.sketch || s.id === this.preSketch).map(s => s.id));
      if (!this.fresh.size && sketches.length) {
        endCmd(false);
        toast('Všechny skici už jsou vysunuté. Zbylý profil dřív vysunuté skici vysunete, když skicu nejdřív vyberete na časové ose.');
        return;
      }
      if (!sketches.length) {
        endCmd(false);
        toast(cur.sketches.size ? 'Všechny skici už jsou vysunuté. Nakreslete novou skicu (D), nebo v režimu Plochy (G) vyberte stěnu a zvolte Vysunout.' : 'Nejprve vytvořte skicu s uzavřeným profilem (D), nebo v režimu Plochy (G) vyberte stěnu a zvolte Vysunout.');
        return;
      }
      if (!this.sketch) {
        /* start with the sketch selected in the timeline or browser, otherwise the newest one with a free profile */
        const pre = this.preSketch && sketches.find(s => s.id === this.preSketch);
        const pick = pre || sketches.filter(s => this.fresh.has(s.id)).pop();
        this.chooseSketch(pick.id, false, !!opts.fromFace);
      }
      this.buildOverlay();
      openDialog({
        title: 'Vysunutí', icon: 'extrude',
        fields: [{ k: 'opt', id: 'sk', label: 'Skica', options: [['', '– vyberte –'], ...sketches.map(s => [s.id, s.name || 'Skica'])], value: this.sketch || '' },
          { k: 'sel', id: 'prof', label: 'Profil' }, { k: 'btns', id: 'pick', label: '', options: [['all', 'Vybrat vše'], ['none', 'Zrušit výběr']] },
          { k: 'seg', id: 'dir', label: 'Směr', options: [['one', 'Jedna strana'], ['sym', 'Symetricky']], value: this.sym ? 'sym' : 'one' },
          { k: 'num', id: 'dist', label: 'Vzdálenost', value: this.dist }, { k: 'opt', id: 'op', label: 'Operace', options: OPS, value: this.op }, { k: 'note', id: 'n' }],
        onChange: (id, live) => {
          if (id === 'sk') { const v = dlg.get('sk'); if (v) { this.chooseSketch(v, true); this.buildOverlay(); } }
          if (id === 'dist') { const v = dlg.get('dist'); if (isFinite(v)) this.dist = v; }
          if (id === 'dir') this.sym = dlg.get('dir') === 'sym';
          if (id === 'op') { this.op = dlg.get('op'); this.autoOp = false; }
          this.update();
        },
        onBtn: (id, v) => { if (id === 'pick') { if (v === 'all') this.selectAll(); else { this.regions = new Set(); this.update(); } } }
      });
      this.update();
    },
    /* Shift + drag: a frame adds profiles – dragging right those fully inside, dragging left every one it touches */
    onMarquee(x0, x1, y0, y1, cross) {
      const bySk = new Map();
      for (const m of this.regionMeshes) {
        const s = cur.sketches.get(m.userData.sid); if (!s) continue;
        const r = Engine.regions(s).find(q => q.ei === m.userData.ei); if (!r) continue;
        const c = r.pts.map(p => toPx(P3(s.plane, p[0], p[1])));
        const bx0 = Math.min(...c.map(p => p[0])), bx1 = Math.max(...c.map(p => p[0])), by0 = Math.min(...c.map(p => p[1])), by1 = Math.max(...c.map(p => p[1]));
        if (cross ? (bx1 >= x0 && bx0 <= x1 && by1 >= y0 && by0 <= y1) : (bx0 >= x0 && bx1 <= x1 && by0 >= y0 && by1 <= y1)) {
          if (!bySk.has(s.id)) bySk.set(s.id, []); bySk.get(s.id).push(r.ei);
        }
      }
      if (!bySk.size) return;
      /* profiles of one sketch only: the chosen one if the frame took any of it, else the first */
      const sid = bySk.has(this.sketch) ? this.sketch : [...bySk.keys()][0];
      if (sid !== this.sketch) { this.sketch = sid; this.regions = new Set(); this.buildOverlay(); }
      for (const ei of bySk.get(sid)) this.regions.add(ei);
      this.update();
    },
    /* all free profiles of the chosen sketch (e.g. every cell of an imported Voronoi pattern); Ctrl+A too */
    selectAll() {
      const s = cur.sketches.get(this.sketch) || [...cur.sketches.values()].find(x => this.regionMeshes.some(m => m.userData.sid === x.id));
      if (!s) return;
      this.sketch = s.id;
      const regs = f ? Engine.regions(s).filter(r => !(used.get(s.id) || new Set()).has(r.ei) || this.regions.has(r.ei)) : freeRegions(s, used);
      this.regions = new Set(regs.map(r => r.ei)); this.buildOverlay(); this.update();
    },
    preSketch: opts.sketch || (() => { if (f || tlSel === null) return null; const t = doc.features[tlSel]; return t && t.type === 'sketch' ? t.id : null; })(),
    applied: false,
    /* select a sketch; a single closed profile is selected straight away */
    chooseSketch(id, fromUser, all) {
      const s = cur.sketches.get(id); if (!s) return;
      const regs = freeRegions(s, used);
      if (!regs.length && id !== this.sketch) { toast('Tato skica už je vysunutá.'); return; }
      this.sketch = id;
      this.regions = new Set(new Set(regs.map(r => r.ei)).size === 1 || all ? regs.map(r => r.ei) : []);
      if (fromUser && dlg) dlg.set('sk', id);
    },
    /* show profiles of visible sketches, of sketches not used yet, and of the chosen one */
    buildOverlay() {
      clearGroup(G.overlay); this.regionMeshes = [];
      for (const s of cur.sketches.values()) {
        if (this.fresh && !this.fresh.has(s.id) && s.id !== this.sketch) continue;
        const regs = s.id === this.sketch && f ? Engine.regions(s).filter(r => !(used.get(s.id) || new Set()).has(r.ei) || this.regions.has(r.ei)) : freeRegions(s, used);
        if (!regs.length) continue;
        for (const r of regs) { const m = regionMesh(s.plane, r, tok.orange, 0.22, 0.02); m.userData = { sid: s.id, ei: r.ei }; this.regionMeshes.push(m); G.overlay.add(m); }
        G.overlay.add(sketchLines(s.plane, s.ents, s.id === this.sketch ? tok.accent : tok.sketch, 0.05));
      }
    },
    update() {
      this.regionMeshes.forEach(m => { const on = m.userData.sid === this.sketch && this.regions.has(m.userData.ei); m.material.color.copy(on ? tok.accent : tok.orange); m.material.opacity = on ? 0.4 : 0.22; });
      if (dlg) dlg.set('sk', this.sketch || '');
      clearGroup(G.preview); this.tool = null; this.arrow = null;
      const n = this.regions.size;
      dlg.set('prof', { text: n ? `${n} ${n === 1 ? 'profil' : n < 5 ? 'profily' : 'profilů'}` : 'Vyberte profil', has: n > 0, active: true });
      setPrompt(n ? 'Táhněte šipkou nebo zadejte vzdálenost. Klepnutím na profil výběr změníte.' : 'Vyberte uzavřený profil skici');
      if (!n) { dlg.set('n', ''); dlg.okEnabled(false); return requestRender(); }
      /* a new extrusion starts at 0: nothing to preview until a distance is entered or the arrow is dragged */
      if (!this.dist) { dlg.set('n', 'Zadejte vzdálenost nebo táhněte šipkou.'); dlg.okEnabled(false); this.makeArrow(); return requestRender(); }
      try {
        this.tool = Engine.toolForExtrude(this.feature(), cur.sketches);
        if (this.autoOp) { const o = anyOverlap(this.tool) ? (this.dist < 0 && !this.sym ? 'cut' : 'join') : 'new'; if (o !== this.op) { this.op = o; dlg.set('op', o); } }
        G.preview.add(previewMesh(this.tool, this.op));
        dlg.set('n', ''); dlg.okEnabled(true);
      } catch (e) { dlg.set('n', '!' + e.message); dlg.okEnabled(false); }
      this.makeArrow();
      requestRender();
    },
    axis() {
      const s = cur.sketches.get(this.sketch); if (!s) return null;
      const regs = Engine.regions(s).filter(r => this.regions.has(r.ei)); if (!regs.length) return null;
      let cx = 0, cy = 0, k = 0; for (const r of regs) for (const p of r.pts) { cx += p[0]; cy += p[1]; k++; }
      return { o: P3(s.plane, cx / k, cy / k), n: v3(s.plane.n) };
    },
    makeArrow() {
      const ax = this.axis(); if (!ax) return;
      const end = this.sym ? Math.abs(this.dist) / 2 : this.dist;
      const grp = new THREE.Group();
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1, 2.6, 18), new THREE.MeshBasicMaterial({ color: tok.accent, depthTest: false, transparent: true }));
      cone.renderOrder = 12; cone.userData.arrow = true;
      const q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), ax.n.clone().multiplyScalar(end >= 0 ? 1 : -1));
      cone.quaternion.copy(q);
      grp.add(cone);
      const shaft = noRay(new THREE.Line(lineGeo([0, 0, 0, 0, 0, 0]), new THREE.LineBasicMaterial({ color: tok.accent, depthTest: false, transparent: true })));
      shaft.frustumCulled = false;
      shaft.renderOrder = 12; grp.add(shaft);
      G.preview.add(grp);
      this.arrow = { grp, cone, shaft, ax, end };
    },
    onFrame() {
      if (!this.arrow) return;
      const { cone, shaft, ax, end } = this.arrow;
      const tip = ax.o.clone().addScaledVector(ax.n, end);
      const s = arrowSize(tip);
      const dirn = ax.n.clone().multiplyScalar(end >= 0 ? 1 : -1);
      cone.scale.setScalar(s); cone.position.copy(tip).addScaledVector(dirn, s * 2.2);
      const a = tip, b = tip.clone().addScaledVector(dirn, s * 1.2);
      const pa = shaft.geometry.attributes.position; pa.setXYZ(0, a.x, a.y, a.z); pa.setXYZ(1, b.x, b.y, b.z); pa.needsUpdate = true;
    },
    feature() { return { id: f ? f.id : 'tmp', type: 'extrude', sketch: this.sketch, regions: Array.from(this.regions), dist: this.dist, sym: this.sym, op: this.op }; },
    onDown(ev) {
      if (!this.arrow) return false;
      ray.setFromCamera(evNdc(ev), cam());
      this.arrow.cone.updateMatrixWorld(true);
      if (ray.intersectObject(this.arrow.cone, false).length) { this.drag = true; controls.enabled = false; return true; }
      return false;
    },
    onDrag(ev) {
      const ax = this.arrow && this.arrow.ax; if (!ax) return;
      ray.setFromCamera(evNdc(ev), cam());
      const o = ray.ray.origin, d = ray.ray.direction, w0 = ax.o.clone().sub(o), b = ax.n.dot(d), dd = ax.n.dot(w0), e = d.dot(w0), den = 1 - b * b;
      if (Math.abs(den) < 1e-6) return;
      let s = (b * e - dd) / den;
      const st = settings.gridSnap ? settings.snap : 0.01; s = Math.round(s / st) * st;
      const v = this.sym ? Math.abs(s) * 2 : s;
      if (Math.abs(v) < 1e-9 || v === this.dist) return;
      this.dist = v; dlg.set('dist', v); this.update();
    },
    onUp() { this.drag = false; controls.enabled = true; },
    onMove(ev) {
      ray.setFromCamera(evNdc(ev), cam());
      const h = ray.intersectObjects(this.regionMeshes, false)[0];
      let overArrow = false;
      if (this.arrow) { this.arrow.cone.updateMatrixWorld(true); overArrow = ray.intersectObject(this.arrow.cone, false).length > 0; }
      dom.style.cursor = overArrow ? 'grab' : h ? 'pointer' : '';
    },
    onClick(ev) {
      ray.setFromCamera(evNdc(ev), cam());
      this.regionMeshes.forEach(m => m.updateMatrixWorld(true));
      const h = ray.intersectObjects(this.regionMeshes, false)[0]; if (!h) return;
      const { sid, ei } = h.object.userData;
      if (sid !== this.sketch) { this.sketch = sid; this.regions = new Set([ei]); this.buildOverlay(); }
      else if (this.regions.has(ei)) this.regions.delete(ei); else this.regions.add(ei);
      this.update();
    },
    onSketch(id) { this.chooseSketch(id, true); this.buildOverlay(); this.update(); },
    ok() {
      if (!this.tool) return null;
      const out = this.feature(); out.id = f ? f.id : newId();
      this.applied = true;
      return out;
    },
    after(out) { doc.vis[out.sketch] = false; },
    /* a sketch made only for this extrude (Vysunout on a face) is removed again when the command is cancelled */
    cleanup() {
      if (!opts.tempSketch || this.applied) return;
      const i = doc.features.findIndex(x => x.id === opts.tempSketch);
      if (i >= 0) { doc.features.splice(i, 1); if (doc.marker > i) doc.marker--; setTimeout(commit, 0); }
    }
  };
  beginCmd(c); c.init();
}

/* ================= primitives ================= */
const PRIM_FIELDS = {
  box: [['w', 'Šířka (X)', 30], ['d', 'Hloubka (Y)', 30], ['h', 'Výška (Z)', 30]],
  cylinder: [['D', 'Průměr', 30], ['h', 'Výška', 30]],
  sphere: [['D', 'Průměr', 30]],
  cone: [['D', 'Průměr', 30], ['Dt', 'Horní průměr', 0], ['h', 'Výška', 30]],
  torus: [['R', 'Poloměr', 25], ['t', 'Poloměr trubice', 6]]
};
function primParams(type, vals) {
  if (type === 'box') return { w: vals.w, d: vals.d, h: vals.h };
  if (type === 'cone') return { r: vals.D / 2, h: vals.h, rt: Math.max(0, vals.Dt || 0) / 2 };
  if (type === 'cylinder') return { r: vals.D / 2, h: vals.h };
  if (type === 'sphere') return { r: vals.D / 2 };
  return { R: vals.R, t: vals.t };
}
function primVals(type, p) {
  if (type === 'box') return { w: p.w, d: p.d, h: p.h };
  if (type === 'cone') return { D: p.r * 2, Dt: (p.rt || 0) * 2, h: p.h };
  if (type === 'cylinder') return { D: p.r * 2, h: p.h };
  if (type === 'sphere') return { D: p.r * 2 };
  return { R: p.R, t: p.t };
}
/* drag handles for primitive dimensions: anchor (relative to base point), direction, distance and setter */
const DIAG = [Math.SQRT1_2, -Math.SQRT1_2, 0];
function primHandles(type, v) {
  const q = (k, label, a, dir, dist, set) => ({ k, label, a, dir, dist, set });
  if (type === 'box') return [
    q('w', 'Šířka', [0, 0, v.h / 2], [1, 0, 0], v.w / 2, s => ({ w: 2 * s })),
    q('d', 'Hloubka', [0, 0, v.h / 2], [0, 1, 0], v.d / 2, s => ({ d: 2 * s })),
    q('h', 'Výška', [0, 0, 0], [0, 0, 1], v.h, s => ({ h: s }))];
  if (type === 'cone') return [
    q('D', 'Průměr', [0, 0, 0], DIAG, v.D / 2, s => ({ D: 2 * s })),
    q('Dt', 'Horní průměr', [0, 0, v.h], [-DIAG[0], -DIAG[1], 0], (v.Dt || 0) / 2, s => ({ Dt: Math.max(0, 2 * s) })),
    q('h', 'Výška', [0, 0, 0], [0, 0, 1], v.h, s => ({ h: s }))];
  if (type === 'cylinder') return [
    q('D', 'Průměr', [0, 0, v.h / 2], DIAG, v.D / 2, s => ({ D: 2 * s })),
    q('h', 'Výška', [0, 0, 0], [0, 0, 1], v.h, s => ({ h: s }))];
  if (type === 'sphere') return [q('D', 'Průměr', [0, 0, v.D / 2], DIAG, v.D / 2, s => ({ D: 2 * s }))];
  return [
    q('R', 'Poloměr', [0, 0, v.t], DIAG, v.R + v.t, s => ({ R: s - v.t })),
    q('t', 'Poloměr trubice', [-DIAG[0] * v.R, -DIAG[1] * v.R, v.t], [0, 0, 1], v.t, s => ({ t: s }))];
}
function startPrimitive(type, editIndex, f) {
  const defs = PRIM_FIELDS[type], vals = f ? primVals(type, f.p) : Object.fromEntries(defs.map(d => [d[0], d[2]]));
  const pivot = new THREE.Object3D(); scene.add(pivot);
  const c = {
    editIndex, vals, pos: f ? f.pos.slice() : [0, 0, 0], op: f ? f.op : 'new', autoOp: false, /* inserted objects always start as a new body; the operation can still be changed in the dialog */ tool: null,
    hgrp: null, handles: [], drag: null, hover: null, gizmoDrag: false,
    /* a cube keeps its shape when dragged; any shape being edited keeps it if all its sides are equal */
    uniform: type === 'box' && (!f || (f.p.w === f.p.d && f.p.d === f.p.h)),
    init() {
      openDialog({
        title: Engine.FEATURE_LABEL[type], icon: type,
        fields: [...defs.map(([k, l]) => ({ k: 'num', id: k, label: l, value: this.vals[k] })), { k: 'xyz', id: 'pos', label: 'Poloha základny', value: this.pos },
          { k: 'chk', id: 'uni', label: 'Zachovat poměr stran', value: this.uniform },
          { k: 'opt', id: 'op', label: 'Operace', options: OPS, value: this.op }, { k: 'note', id: 'n' }],
        onChange: (id, live) => {
          if (!live && this.ub && this.ub.id === id) setTimeout(() => { this.ub = null; }, 0); /* the edit of this field is finished */
          if (id !== this.ub?.id) this.ub = null;
          if (id === 'uni') { this.uniform = dlg.get('uni'); return; }
          if (id === 'pos') this.pos = dlg.get('pos');
          else if (id === 'op') { this.op = dlg.get('op'); this.autoOp = false; }
          else {
            const v = dlg.get(id);
            if (isFinite(v) && (v > 0 || (id === 'Dt' && v >= 0))) {
              /* keep the proportions: a size typed into one field scales all the others by the same factor, always from
                 the sizes before this field was edited (so the keystrokes in between do not add up rounding errors) */
              if (this.uniform && v > 0) {
                if (!this.ub || this.ub.id !== id) this.ub = { id, v: { ...this.vals } };
                const b0 = this.ub.v[id];
                if (b0 > 0) for (const k in this.vals) if (k !== id) { this.vals[k] = Math.round(this.ub.v[k] * v / b0 * 1000) / 1000; dlg.set(k, this.vals[k]); }
              }
              this.vals[id] = v;
            }
          }
          this.update();
        }
      });
      this.hgrp = new THREE.Group(); G.overlay.add(this.hgrp);
      for (let i = 0; i < defs.length; i++) {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(1, 2.6, 18), new THREE.MeshBasicMaterial({ color: tok.orange, depthTest: false, transparent: true }));
        cone.renderOrder = 12;
        const ball = noRay(new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 8), new THREE.MeshBasicMaterial({ color: tok.orange, depthTest: false, transparent: true })));
        ball.renderOrder = 12;
        const shaft = noRay(new THREE.Line(lineGeo([0, 0, 0, 0, 0, 0]), new THREE.LineBasicMaterial({ color: tok.orange, depthTest: false, transparent: true })));
        shaft.frustumCulled = false; shaft.renderOrder = 12;
        this.hgrp.add(cone, ball, shaft); this.handles.push({ cone, ball, shaft });
      }
      transform.setMode('translate'); transform.setSpace('world');
      transform.addEventListener('objectChange', this.onGizmo);
      transform.addEventListener('dragging-changed', this.onDragChange);
      transform.attach(pivot);
      setPrompt('Táhněte oranžovými šipkami pro změnu rozměrů, manipulátorem pro posun, nebo klepněte do pohledu');
      this.update();
    },
    feature() { return { id: f ? f.id : 'tmp', type, p: primParams(type, this.vals), pos: this.pos.slice(), op: this.op }; },
    update() {
      clearGroup(G.preview); this.tool = null;
      if (!this.gizmoDrag) pivot.position.set(this.pos[0], this.pos[1], this.pos[2]);
      try {
        this.tool = Engine.toolForPrimitive(this.feature());
        if (this.autoOp) { const o = anyOverlap(this.tool) ? 'join' : 'new'; if (o !== this.op) { this.op = o; dlg.set('op', o); } }
        G.preview.add(previewMesh(this.tool, this.op)); dlg.set('n', ''); dlg.okEnabled(true);
      } catch (e) { dlg.set('n', '!' + e.message); dlg.okEnabled(false); }
      requestRender();
    },
    onFrame() {
      const hs = primHandles(type, this.vals), base = v3(this.pos);
      hs.forEach((h, i) => {
        const o = this.handles[i]; if (!o) return;
        const dir = v3(h.dir), a = base.clone().add(v3(h.a)), tip = a.clone().addScaledVector(dir, h.dist);
        const s = arrowSize(tip);
        o.cone.scale.setScalar(s); o.cone.quaternion.setFromUnitVectors(new V3(0, 1, 0), dir);
        o.cone.position.copy(tip).addScaledVector(dir, s * 2.2);
        o.ball.scale.setScalar(s); o.ball.position.copy(tip);
        const b = tip.clone().addScaledVector(dir, s * 1.2), pa = o.shaft.geometry.attributes.position;
        pa.setXYZ(0, tip.x, tip.y, tip.z); pa.setXYZ(1, b.x, b.y, b.z); pa.needsUpdate = true;
        const on = this.drag ? this.drag.i === i : this.hover === i, col = on ? tok.accent : tok.orange;
        o.cone.material.color.copy(col); o.ball.material.color.copy(col); o.shaft.material.color.copy(col);
      });
    },
    handleAt(ev) {
      ray.setFromCamera(evNdc(ev), cam());
      for (let i = 0; i < this.handles.length; i++) { const cn = this.handles[i].cone; cn.updateMatrixWorld(true); if (ray.intersectObject(cn, false).length) return i; }
      return -1;
    },
    onDown(ev) {
      const i = this.handleAt(ev); if (i < 0) return false;
      const h = primHandles(type, this.vals)[i];
      this.drag = { i, a: v3(this.pos).add(v3(h.a)), dir: v3(h.dir) };
      controls.enabled = false; transform.enabled = false;
      return true;
    },
    onDrag(ev) {
      const d = this.drag; if (!d) return;
      ray.setFromCamera(evNdc(ev), cam());
      const o = ray.ray.origin, r = ray.ray.direction, w0 = d.a.clone().sub(o), b = d.dir.dot(r), dd = d.dir.dot(w0), e = r.dot(w0), den = 1 - b * b;
      if (Math.abs(den) < 1e-6) return;
      const s = (b * e - dd) / den, h = primHandles(type, this.vals)[d.i];
      const st = settings.gridSnap ? settings.snap : 0.01;
      const nv = h.set(s);
      if (this.uniform) {
        const k0 = Object.keys(nv)[0], fct = nv[k0] / this.vals[k0];
        if (!(fct > 0)) return;
        let v0 = Math.max(st, Math.round(nv[k0] / st) * st); const f2 = v0 / this.vals[k0];
        if (Math.abs(f2 - 1) < 1e-9) return;
        for (const k in this.vals) { this.vals[k] = Math.round(this.vals[k] * f2 * 1000) / 1000; dlg.set(k, this.vals[k]); }
        this.update();
      } else for (const k in nv) {
        let v = Math.round(nv[k] / st) * st; v = Math.max(k === 'Dt' ? 0 : st, Math.round(v * 1000) / 1000); /* a cone may end in a point */
        if (type === 'torus' && k === 'R') v = Math.max(v, this.vals.t + st);
        if (type === 'torus' && k === 't') v = Math.min(v, this.vals.R - st);
        if ((v > 0 || k === 'Dt') && v !== this.vals[k]) { this.vals[k] = v; dlg.set(k, v); this.update(); }
      }
      const el = $('#dim'), px = evPx(ev), label = defs.find(x => x[0] === h.k)[1];
      el.textContent = `${label}: ${fmtc(this.vals[h.k], 2)} mm`; el.hidden = false;
      el.style.left = px[0] + 'px'; el.style.top = px[1] + 'px';
    },
    onUp() { this.drag = null; controls.enabled = true; transform.enabled = true; $('#dim').hidden = true; requestRender(); },
    onMove(ev) {
      const i = this.handleAt(ev), hv = i >= 0 ? i : null;
      if (hv !== this.hover) { this.hover = hv; requestRender(); }
      dom.style.cursor = hv !== null ? 'grab' : 'crosshair';
    },
    onClick(ev) {
      if (this.handleAt(ev) >= 0) return;
      const h = hitBodies(ev);
      let p;
      if (h) p = h.point;
      else { ray.setFromCamera(evNdc(ev), cam()); p = ray.ray.intersectPlane(new THREE.Plane(new V3(0, 0, 1), 0), new V3()); }
      if (!p) return;
      this.pos = [snapV(p.x), snapV(p.y), Math.round(p.z * 1000) / 1000];
      dlg.set('pos', this.pos); this.update();
    },
    onGizmo: null, onDragChange: null,
    ok() { if (!this.tool) return null; const out = this.feature(); out.id = f ? f.id : newId(); return out; },
    cleanup() {
      transform.removeEventListener('objectChange', this.onGizmo);
      transform.removeEventListener('dragging-changed', this.onDragChange);
      transform.detach(); transform.enabled = true; scene.remove(pivot);
      controls.enabled = true; $('#dim').hidden = true;
    }
  };
  c.onGizmo = () => {
    const p = pivot.position;
    c.pos = [snapV(p.x), snapV(p.y), snapV(p.z)];
    dlg.set('pos', c.pos); c.update();
  };
  c.onDragChange = e => { controls.enabled = !e.value; c.gizmoDrag = e.value; if (!e.value) { pivot.position.set(c.pos[0], c.pos[1], c.pos[2]); requestRender(); } };
  beginCmd(c); c.init();
}

/* ================= text as a solid ================= */
/* the planes a text can lie on (normal), or a planar face of a body clicked in the view */
const TEXT_PLANES = { xy: [0, 0, 1], xz: [0, -1, 0], yz: [1, 0, 0] };
function startText(editIndex, f) {
  const pivot = new THREE.Object3D(); scene.add(pivot);
  const r4 = x => Math.round(x * 1e4) / 1e4, r6 = x => Math.round(x * 1e6) / 1e6;
  /* new texts: kerning on and the Beta 2.84 layout (tv 2); texts made before keep how they were laid out */
  const D0 = { s: 'SkicaCAD', font: 'sans', cf: false, h: 8, depth: 2, bold: true, sp: 0, ws: 100, a: 0, sl: 0, lh: 1.5, arc: 0, al: 'l', mir: false, place: 'xy', n: [0, 0, 1], p: [0, 0, 0], op: 'new', onFace: false, kern: true, tv: 2, into: false, ud: null, cyl: null };
  const v0 = f ? { ...D0, kern: false, tv: 0, ...f, place: f.place || 'xy', ws: f.ws || 100, lh: f.lh || 1.5, al: f.al || 'l', into: !!f.into, ud: f.ud || null, cyl: f.cyl || null } : { ...D0 };
  const c = {
    editIndex, v: v0, tool: null, gizmoDrag: false, timer: null, later: [], M: null, finalPose: false, face: null, autoA: false,
    init() {
      openDialog({
        title: 'Text', icon: 'text3d',
        fields: [{ k: 'area', id: 's', label: 'Text (nový řádek Enterem)', value: this.v.s },
          { k: 'font', id: 'font', label: 'Písmo', value: this.v.font || 'sans' },
          { k: 'opt', id: 'place', label: 'Umístění', options: [['xy', 'Vodorovně (rovina XY)'], ['xz', 'Svisle zepředu (rovina XZ)'], ['yz', 'Svisle zboku (rovina YZ)'], ['face', 'Na plochu tělesa (rovnou i válec)']], value: this.v.place },
          { k: 'seg', id: 'into', label: 'Provedení', options: [['raise', 'Vystouplý'], ['into', 'Do hloubky']], value: this.v.into ? 'into' : 'raise' },
          { k: 'num', id: 'h', label: 'Výška písmen', value: this.v.h },
          { k: 'btns', id: 'fit', label: '', options: [['fit', 'Přizpůsobit velikost ploše']] },
          { k: 'num', id: 'depth', label: 'Výška textu (vysunutí)', value: this.v.depth },
          { k: 'seg', id: 'al', label: 'Zarovnání', options: [['l', 'Vlevo'], ['c', 'Na střed'], ['r', 'Vpravo']], value: this.v.al },
          { k: 'num', id: 'sp', label: 'Rozestup písmen', value: this.v.sp },
          { k: 'num', id: 'ws', label: 'Šířka písmen', unit: '%', value: this.v.ws },
          { k: 'num', id: 'a', label: 'Natočení', unit: '°', value: this.v.a, range: [-180, 180, 1] },
          { k: 'num', id: 'sl', label: 'Sklon (kurzíva)', unit: '°', value: this.v.sl },
          { k: 'num', id: 'lh', label: 'Řádkování', unit: '×', value: this.v.lh },
          { k: 'num', id: 'arc', label: 'Oblouk (poloměr, 0 = rovně)', value: this.v.arc },
          { k: 'chk', id: 'bold', label: 'Tučné písmo', value: this.v.bold },
          { k: 'chk', id: 'kern', label: 'Vyrovnat mezery mezi písmeny (AV, To, L.)', value: !!this.v.kern },
          { k: 'chk', id: 'mir', label: 'Zrcadlově (čitelné z druhé strany)', value: this.v.mir },
          { k: 'chk', id: 'cf', label: 'Střed textu v bodě ukotvení (na ploše: ve středu plochy)', value: !!this.v.cf },
          { k: 'xyz', id: 'p', label: 'Poloha (bod ukotvení)', value: this.v.p },
          { k: 'note', id: 'n' }, { k: 'note', id: 'n2' }],
        onChange: (id, live) => {
          const v = this.v;
          if (id === 's') { const t = dlg.get('s').replace(/\r/g, ''); if (t.trim()) v.s = t.slice(0, 400); }
          else if (id === 'place') { v.place = dlg.get('place'); if (v.place !== 'face') { v.n = TEXT_PLANES[v.place]; v.onFace = false; v.cyl = null; v.ud = null; this.face = null; } this.layout(); }
          else if (id === 'al') v.al = dlg.get('al');
          else if (id === 'into') { v.into = dlg.get('into') === 'into'; this.layout(); }
          else if (id === 'font') v.font = dlg.get('font');
          else if (id === 'bold' || id === 'mir' || id === 'cf' || id === 'kern') { v[id] = !!dlg.get(id); if (id === 'cf' && v.cf && v.onFace) v.tv = 2; }
          else if (id === 'p') { const q = dlg.get('p'); if (q.every(isFinite)) v.p = q; }
          else {
            const x = dlg.get(id); if (!isFinite(x)) return;
            if (id === 'h' || id === 'depth') { if (x > 0) v[id] = Math.min(1000, x); }
            else if (id === 'ws') { if (x > 0) v.ws = Math.max(10, Math.min(400, x)); }
            else if (id === 'sl') v.sl = Math.max(-45, Math.min(45, x));
            else if (id === 'lh') { if (x > 0) v.lh = Math.max(0.5, Math.min(10, x)); }
            else if (id === 'arc') v.arc = Math.abs(x) < 1e-6 ? 0 : Math.sign(x) * Math.max(Math.abs(x), v.h);
            else { v[id] = x; if (id === 'a') this.autoA = false; }
          }
          if (live && id === 's') { this.schedule(); return; }
          this.schedule();
        },
        onBtn: id => { if (id === 'fit') this.fit(); }
      });
      transform.setMode('translate'); transform.setSpace('world');
      transform.addEventListener('objectChange', this.onGizmo);
      transform.addEventListener('dragging-changed', this.onDragChange);
      transform.attach(pivot);
      /* editing: later Přesunout / Otočit / Měřítko steps of this text are applied to the preview, so the text is edited where
         it is now (the rest of the model is shown as it is now too, the text body itself is hidden behind the preview) */
      if (f && editIndex !== undefined && editIndex !== null && (f.op || 'new') === 'new') {
        this.later = doc.features.slice(editIndex + 1, doc.marker).filter(g => ['move', 'rotate', 'scale'].includes(g.type) && !(g.type === 'move' && g.copy) && (g.all || (g.bodies || []).includes(f.id)));
        if (this.later.length) { this.finalPose = true; viewMarker = null; refresh(); this.hideBody = f.id; styleBodies(); }
      }
      this.layout(); this.update();
    },
    /* the text as the later steps have placed it, and the matrix that takes it there */
    placed(polys) {
      let M = new THREE.Matrix4();
      for (const g of this.later) { const m = Engine.xformMatrix(g, polys); if (!m) continue; polys = K.transform(polys, m); M = new THREE.Matrix4().fromArray(m).multiply(M); }
      return { polys, M };
    },
    worldP() { const q = v3(this.v.p); return this.M ? q.applyMatrix4(this.M) : q; },
    layout() {
      const v = this.v, on = v.onFace || !!v.cyl;
      const l = $('#dialog [data-row="depth"] label'); if (l) l.textContent = v.op === 'cut' || (on && v.into) ? 'Hloubka vyrytí' : 'Výška textu (vysunutí)';
      dlg.show('into', on && (v.op || 'new') === 'new'); dlg.show('fit', on && !!this.face);
      setPrompt(v.place === 'face' && !on ? 'Klepněte na rovnou nebo válcovou plochu tělesa, kam má text přijít' : 'Klepnutím na rovnou nebo válcovou plochu tělesa text na ni položíte, manipulátorem ho posunete; ostatní nastavení jsou v dialogu');
    },
    feature() {
      const v = this.v, out = { id: f ? f.id : 'tmp', type: 'text3d', s: v.s, h: v.h, depth: v.depth, bold: !!v.bold, al: v.al, place: v.place, n: v.n.slice(), p: v.p.slice(), op: v.op, onFace: !!v.onFace };
      if (v.font && v.font !== 'sans') out.font = v.font;
      if (v.cf) out.cf = true;
      if (v.sp) out.sp = v.sp; if (v.ws !== 100) out.ws = v.ws; if (v.a) out.a = v.a; if (v.sl) out.sl = v.sl; if (v.lh !== 1.5) out.lh = v.lh; if (v.arc) out.arc = v.arc; if (v.mir) out.mir = true;
      if (v.kern) out.kern = true; if (v.tv) out.tv = v.tv;
      if (v.into && (v.onFace || v.cyl)) out.into = true;
      if (v.cyl) out.cyl = { ...v.cyl }; else if (v.ud) out.ud = v.ud.slice();
      return out;
    },
    schedule() { if (cmd !== this) return; clearTimeout(this.timer); dlg.set('n', 'Počítám…'); this.timer = setTimeout(() => this.update(), 120); },
    update() {
      if (cmd !== this) return; /* a late change (the text field losing focus as the dialog closes) */
      clearGroup(G.preview); this.tool = null; dlg.set('n2', '');
      try {
        if (this.v.place === 'face' && !this.v.onFace && !this.v.cyl) throw new Error('Klepněte na rovnou nebo válcovou plochu tělesa');
        const ft = this.feature();
        this.tool = Engine.toolForText(ft);
        let shown = this.tool;
        if (this.later.length) { const pl = this.placed(this.tool); shown = pl.polys; this.M = pl.M; } else this.M = null;
        if (!this.gizmoDrag) pivot.position.copy(this.worldP());
        G.preview.add(previewMesh(shown, this.v.op === 'cut' || (this.v.into && (this.v.onFace || this.v.cyl)) ? 'cut' : this.v.op));
        const bb = K.bbox(shown);
        dlg.set('n', `Text ${fmtc(bb.max[0] - bb.min[0], 1)} × ${fmtc(bb.max[1] - bb.min[1], 1)} × ${fmtc(bb.max[2] - bb.min[2], 1)} mm`);
        const o = this.overhang(ft); if (o) dlg.set('n2', '!' + o);
        dlg.okEnabled(true);
      } catch (e) { dlg.set('n', '!' + e.message); dlg.okEnabled(false); }
      requestRender();
    },
    /* the part of the text that does not fit on the face it was put on (a note), or '' */
    overhang(ft) {
      const F = this.face; if (!F || this.M) return '';
      const L = Engine.textLoops2D(ft); let y0 = Infinity, y1 = -Infinity, out = 0, all = 0;
      if (F.kind === 'cyl') {
        if (!ft.cyl) return '';
        const Y = Engine.textCylFrame(ft), a = Math.PI / 180 * (Number(ft.a) || 0);
        for (const g of L) for (const l of g) for (const q of l) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
        return Y.t0 + y0 < -1e-3 || Y.t0 + y1 > Y.len + 1e-3 ? 'Text přesahuje okraj válcové plochy' + (a ? '' : ' – zmenšete písmo nebo ho posuňte') : '';
      }
      const B = Engine.textFrame(ft), inside = q => F.polys2.some(P => { for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) < -1e-6) return false; } return true; });
      const o3 = B.o, to2 = (x, y) => { const w = [0, 1, 2].map(i => o3[i] + B.u[i] * x + B.v[i] * y); return [K.vdot(w, F.u), K.vdot(w, F.v)]; };
      for (const g of L) for (const l of g) for (let i = 0; i < l.length; i += 2) { all++; if (!inside(to2(l[i][0], l[i][1]))) out++; }
      return out ? 'Část textu přečnívá přes okraj plochy' : '';
    },
    /* Přizpůsobit velikost ploše: the largest letter height (0.1 mm steps) at which the text, with a margin, stays on the face */
    fit() {
      const F = this.face; if (!F) return;
      const v = this.v, base = this.feature(), test = h => {
        const ft = { ...base, h, sp: base.sp, arc: base.arc ? Math.sign(base.arc) * Math.max(Math.abs(base.arc), h) : 0 };
        const L = Engine.textLoops2D(ft); let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
        for (const g of L) for (const l of g) for (const q of l) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
        if (F.kind === 'cyl') {
          const Y = Engine.textCylFrame(ft), room = 2 * Math.min(Y.t0, Y.len - Y.t0);
          return (y1 - y0) <= 0.85 * room && (x1 - x0) <= Math.PI * Y.R * (F.internal ? 0.6 : 0.9);
        }
        /* the text grown by 8 % round its middle must stay on the face */
        const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, g = 1.08;
        const L2 = L.map(gl => gl.map(l => l.map(q => [mx + (q[0] - mx) * g, my + (q[1] - my) * g])));
        const B = Engine.textFrame(ft), o3 = B.o;
        const inside = q => F.polys2.some(P => { for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) < -1e-6) return false; } return true; });
        for (const gl of L2) for (const l of gl) for (let i = 0; i < l.length; i += 2) { const w = [0, 1, 2].map(k => o3[k] + B.u[k] * l[i][0] + B.v[k] * l[i][1]); if (!inside([K.vdot(w, F.u), K.vdot(w, F.v)])) return false; }
        return true;
      };
      let lo = 0.5, hi = Math.max(1, F.size);
      if (!test(lo)) { toast('Text se na plochu nevejde ani malým písmem – zkraťte ho nebo ho rozdělte na řádky.'); return; }
      for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; if (test(m)) lo = m; else hi = m; }
      v.h = Math.max(0.5, Math.floor(lo * 10) / 10); dlg.set('h', v.h);
      if (v.arc) { v.arc = Math.sign(v.arc) * Math.max(Math.abs(v.arc), v.h); dlg.set('arc', v.arc); }
      this.schedule();
    },
    onMove(ev) { const h = hitBodies(ev); dom.style.cursor = h ? 'crosshair' : ''; },
    onClick(ev) {
      const h = hitBodies(ev);
      if (!h) {
        if (this.v.onFace || this.v.cyl || this.M) return;
        /* on a plane: the click moves the anchor there */
        ray.setFromCamera(evNdc(ev), cam());
        const n = this.v.n, pl = new THREE.Plane(new V3(n[0], n[1], n[2]), -(n[0] * this.v.p[0] + n[1] * this.v.p[1] + n[2] * this.v.p[2]));
        const q = ray.ray.intersectPlane(pl, new V3()); if (!q) return;
        this.v.p = [snapV(q.x), snapV(q.y), snapV(q.z)]; dlg.set('p', this.v.p); this.update(); return;
      }
      const fc = faceAtHit(h);
      if (fc && fc.kind === 'cyl' && !fc.cyl.partial && !this.M) { this.onCylinder(fc, h.point.toArray()); return; }
      if (!fc || fc.kind !== 'plane') { toast('Text položte na rovnou plochu nebo na celou válcovou plochu.'); return; }
      let pw = h.point.clone(), nw = v3(fc.n);
      if (this.M) { const inv = this.M.clone().invert(); pw.applyMatrix4(inv); nw.applyMatrix3(new THREE.Matrix3().getNormalMatrix(inv)).normalize(); }
      /* the text goes into the middle of the face (area centre of the face's polygons) */
      const fp = facePolys(fc); let A = 0; const cen = [0, 0, 0];
      for (const q of fp) for (let k = 1; k < q.v.length - 1; k++) { const a = K.surfaceArea([{ v: [q.v[0], q.v[k], q.v[k + 1]], n: q.n }]); A += a; for (let t = 0; t < 3; t++) cen[t] += a * (q.v[0][t] + q.v[k][t] + q.v[k + 1][t]) / 3; }
      if (A > 0) { pw = new V3(cen[0] / A, cen[1] / A, cen[2] / A); if (this.M) pw.applyMatrix4(this.M.clone().invert()); }
      const v = this.v, n = nw.toArray().map(r6);
      v.cf = true; dlg.set('cf', true); v.tv = 2; v.cyl = null;
      v.n = n; v.p = pw.toArray().map(r4); v.onFace = true; v.place = 'face';
      /* on a level face the text runs along the face's longest edges (a box turned on the table gets its text turned with it) */
      v.ud = null;
      if (!this.M && Math.abs(n[2]) > 0.9) {
        const B0 = Engine.textFrame({ n, p: v.p }), keys = new Set(), bins = new Map(); let per = 0;
        for (const q of fp) for (let i = 0; i < q.v.length; i++) keys.add(K.qk(q.v[i]) + '>' + K.qk(q.v[(i + 1) % q.v.length]));
        for (const q of fp) for (let i = 0; i < q.v.length; i++) {
          const a = q.v[i], b = q.v[(i + 1) % q.v.length]; if (keys.has(K.qk(b) + '>' + K.qk(a))) continue;
          const d = K.vsub(b, a), L = K.vlen(d); if (L < 1e-6) continue; per += L;
          let ang = Math.atan2(K.vdot(d, B0.v), K.vdot(d, B0.u)) * 180 / Math.PI; ang = ((ang % 180) + 180) % 180; if (ang >= 179.5) ang -= 180;
          const k = Math.round(ang); bins.set(k, (bins.get(k) || 0) + L);
        }
        let best = 0, bk = 0; for (const [k, L] of bins) if (L > best + 1e-9 || (Math.abs(L - best) < 1e-9 && Math.abs(k) < Math.abs(bk))) { best = L; bk = k; }
        if (best >= 0.2 * per && bk !== 0) {
          let ang = bk > 90 ? bk - 180 : bk; /* reading left to right as near the usual direction as the edge allows */
          const t = ang * Math.PI / 180, u = [0, 1, 2].map(i => B0.u[i] * Math.cos(t) + B0.v[i] * Math.sin(t));
          if (Math.abs(ang) < 89.5) v.ud = u.map(r6);
        }
      }
      if (this.autoA) { v.a = 0; dlg.set('a', 0); this.autoA = false; }
      if (!this.M) {
        const B = Engine.textFrame(this.feature()), u = B.u, vv = B.v;
        const polys2 = fp.map(q => q.v.map(w => [K.vdot(w, u), K.vdot(w, vv)]));
        let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const P of polys2) for (const q of P) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
        /* the face's own polygons are convex, CCW seen from outside = CCW in the text frame */
        this.face = { kind: 'plane', polys2: polys2.map(P => (K.area2D(P) < 0 ? P.slice().reverse() : P)), u, v: vv, size: Math.max(x1 - x0, y1 - y0) };
      } else this.face = null;
      dlg.set('place', 'face'); dlg.set('p', v.p); this.layout(); this.update();
    },
    /* a text wrapped round a whole cylinder (the outside of a round body, or the inside of a hole) */
    onCylinder(fc, hp) {
      const y = fc.cyl, v = this.v;
      let ax = K.vnorm(y.ax), c0 = y.c.slice();
      /* the letters stand up along the axis: the axis points up (or, lying, towards +X / +Y) */
      const flip = Math.abs(ax[2]) > 1e-6 ? ax[2] < 0 : Math.abs(ax[0]) > 1e-6 ? ax[0] < 0 : ax[1] < 0;
      if (flip) { c0 = K.vadd(c0, K.vmul(ax, y.len)); ax = K.vmul(ax, -1); }
      const rel = K.vsub(hp, c0), rad = K.vsub(rel, K.vmul(ax, K.vdot(rel, ax)));
      if (K.vlen(rad) < 1e-9) return;
      const d = K.vnorm(rad), mid = K.vadd(c0, K.vmul(ax, y.len / 2));
      /* how far the facets lie inside the true circle, how many facets go round, and one facet edge */
      const P = facePolys(fc); let dmin = Infinity, e0l = 0; const nset = new Set(); let e0 = null; /* e0: the corner farthest out lies on a facet edge */
      for (const q of P) {
        const cv = K.vsub(q.v[0], c0), dist = Math.abs(K.vdot(q.n, cv) - K.vdot(q.n, ax) * K.vdot(cv, ax)); dmin = Math.min(dmin, dist);
        nset.add(Math.round(Math.atan2(K.vdot(q.n, K.cross(ax, d)), K.vdot(q.n, d)) * 180 / Math.PI * 2));
        for (const w of q.v) { const cw = K.vsub(w, c0), r0 = K.vsub(cw, K.vmul(ax, K.vdot(cw, ax))), l = K.vlen(r0); if (l > e0l) { e0l = l; e0 = K.vmul(r0, 1 / l); } }
      }
      const sag = Math.max(0, y.r - dmin), nf = nset.size;
      v.cyl = { c: c0.map(r6), ax: ax.map(r6), r: r6(y.r), len: r6(y.len), sag: r6(Math.min(sag, y.r * 0.05)), ...(y.internal ? { internal: true } : {}), ...(nf >= 6 && nf <= 720 && e0 ? { nf, e0: e0.map(r6) } : {}) };
      v.p = K.vadd(mid, K.vmul(d, y.r)).map(r4); v.n = (y.internal ? K.vmul(d, -1) : d).map(r6);
      v.onFace = true; v.place = 'face'; v.cf = true; v.tv = 2; v.ud = null; dlg.set('cf', true);
      /* a lying cylinder (a handle, a pen): the text runs along it */
      if (Math.abs(ax[2]) < 0.5) { if (!v.a || this.autoA) { v.a = 90; this.autoA = true; dlg.set('a', 90); } }
      else if (this.autoA) { v.a = 0; this.autoA = false; dlg.set('a', 0); }
      this.face = { kind: 'cyl', internal: !!y.internal, size: Math.max(y.len, Math.PI * y.r) };
      dlg.set('place', 'face'); dlg.set('p', v.p); this.layout(); this.update();
    },
    onGizmo: null, onDragChange: null,
    ok() { if (!this.tool) return null; const out = this.feature(); out.id = f ? f.id : newId(); return out; },
    cleanup() {
      clearTimeout(this.timer);
      transform.removeEventListener('objectChange', this.onGizmo);
      transform.removeEventListener('dragging-changed', this.onDragChange);
      transform.detach(); transform.enabled = true; scene.remove(pivot);
      controls.enabled = true;
    }
  };
  c.onGizmo = () => { const p = pivot.position.clone(); if (c.M) p.applyMatrix4(c.M.clone().invert()); c.v.p = [snapV(p.x), snapV(p.y), snapV(p.z)]; dlg.set('p', c.v.p); c.update(); };
  c.onDragChange = e => { controls.enabled = !e.value; c.gizmoDrag = e.value; if (!e.value) { pivot.position.copy(c.worldP()); requestRender(); } };
  beginCmd(c); c.init();
}

/* ================= bolts and nuts (ISO metric) ================= */
const FAST_SIZES = [2, 2.5, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24];
function startFastener(type, editIndex, f) {
  const bolt = type === 'bolt', pivot = new THREE.Object3D(); scene.add(pivot);
  const c = {
    editIndex, tool: null, gizmoDrag: false, timer: null,
    v: f ? { size: f.size, len: f.len, head: f.head || 'hex', thread: f.thread !== false, chamfer: f.chamfer !== false, undercut: !!f.undercut, tlen: f.tlen || 0, tol: f.tol != null ? f.tol : (bolt ? TOL_BOLT : TOL_NUT), low: !!f.low } : { size: 6, len: 20, head: 'hex', thread: true, chamfer: true, undercut: false, tlen: 0, tol: bolt ? TOL_BOLT : TOL_NUT, low: false },
    pos: f ? f.pos.slice() : [0, 0, 0], op: f ? f.op : 'new', autoOp: false,
    init() {
      const sizes = FAST_SIZES.map(d => [String(d), 'M' + fmtc(d, 1)]);
      openDialog({
        title: Engine.FEATURE_LABEL[type], icon: type,
        fields: [{ k: 'opt', id: 'size', label: 'Velikost závitu', options: sizes, value: String(this.v.size) },
          ...(bolt ? [{ k: 'num', id: 'len', label: 'Délka dříku', value: this.v.len },
            { k: 'opt', id: 'head', label: 'Hlava', options: [['hex', 'Šestihranná (ISO 4017)'], ['socket', 'Válcová s imbusem (ISO 4762)'], ['plain', 'Válcová plná (bez drážky)'], ['slotted', 'Válcová s drážkou (ISO 1207)'], ['phillips', 'Půlkulatá s křížem (ISO 7045)'], ['hexslot', 'Šestihranná s drážkou'], ['hexcross', 'Šestihranná s křížem']], value: this.v.head }] : []),
          ...(bolt ? [] : [{ k: 'seg', id: 'low', label: 'Výška', options: [['n', 'Normální (ISO 4032)'], ['l', 'Nízká (ISO 4035)']], value: this.v.low ? 'l' : 'n' }]),
          { k: 'chk', id: 'thread', label: 'Modelovat závit', value: this.v.thread },
          { k: 'chk', id: 'chamfer', label: bolt ? 'Zkosená špička (snazší našroubování)' : 'Zkosený náběh díry z obou stran', value: this.v.chamfer },
          ...(bolt ? [{ k: 'chk', id: 'undercut', label: 'Zápich pod hlavou (hladký krček bez závitu)', value: this.v.undercut }, { k: 'num', id: 'tlen', label: 'Délka závitu (0 = celý dřík)', value: this.v.tlen }] : []),
          { k: 'num', id: 'tol', label: bolt ? 'Vůle pro 3D tisk (zmenší průměr)' : 'Vůle pro 3D tisk (zvětší díru)', value: this.v.tol },
          { k: 'xyz', id: 'pos', label: 'Poloha', value: this.pos },
          { k: 'opt', id: 'op', label: 'Operace', options: OPS, value: this.op }, { k: 'note', id: 'n' }],
        onChange: id => {
          if (id === 'pos') this.pos = dlg.get('pos');
          else if (id === 'op') { this.op = dlg.get('op'); this.autoOp = false; }
          else if (id === 'size') this.v.size = parseFloat(dlg.get('size'));
          else if (id === 'head') this.v.head = dlg.get('head');
          else if (id === 'thread') this.v.thread = dlg.get('thread');
          else if (id === 'chamfer') this.v.chamfer = dlg.get('chamfer');
          else if (id === 'undercut') this.v.undercut = dlg.get('undercut');
          else if (id === 'low') this.v.low = dlg.get('low') === 'l';
          else { const x = dlg.get(id); if (isFinite(x) && x >= 0) this.v[id] = x; }
          this.schedule();
        }
      });
      transform.setMode('translate'); transform.setSpace('world');
      transform.addEventListener('objectChange', this.onGizmo);
      transform.addEventListener('dragging-changed', this.onDragChange);
      transform.attach(pivot);
      setPrompt(bolt ? 'Šroub stojí na hlavě. Klepnutím do pohledu ho umístíte, manipulátorem posunete.' : 'Klepnutím do pohledu matici umístíte, manipulátorem posunete.');
      this.update();
    },
    feature() { return { id: f ? f.id : 'tmp', type, size: this.v.size, ...(bolt ? { len: this.v.len, head: this.v.head, tlen: this.v.tlen, undercut: this.v.undercut } : { low: this.v.low }), thread: this.v.thread, chamfer: this.v.chamfer, tol: this.v.tol, pos: this.pos.slice(), op: this.op }; },
    schedule() { clearTimeout(this.timer); dlg.set('n', 'Počítám…'); this.timer = setTimeout(() => this.update(), 120); },
    update() {
      clearGroup(G.preview); this.tool = null;
      if (!this.gizmoDrag) pivot.position.set(this.pos[0], this.pos[1], this.pos[2]);
      try {
        this.tool = Engine.toolForFastener(this.feature());
        if (this.autoOp) { const o = anyOverlap(this.tool) ? 'join' : 'new'; if (o !== this.op) { this.op = o; dlg.set('op', o); } }
        G.preview.add(previewMesh(this.tool, this.op));
        const M = Engine.FASTENERS[this.v.size];
        dlg.set('n', `M${fmtc(this.v.size, 1)} × ${fmtc(M[0], 2)} · ` + (bolt ? (this.v.head === 'socket' ? `hlava Ø ${fmtc(M[4], 1)} × ${fmtc(this.v.size, 1)} mm, imbus ${fmtc(M[5], 1)}` : this.v.head === 'plain' ? `hlava Ø ${fmtc(M[4], 1)} × ${fmtc(this.v.size, 1)} mm` : this.v.head === 'slotted' || this.v.head === 'phillips' ? (h => `hlava Ø ${fmtc(h[0], 1)} × ${fmtc(h[1], 1)} mm`)(Engine.SCREW_HEADS[this.v.head][this.v.size]) : `klíč ${fmtc(M[1], 1)}, hlava ${fmtc(M[2], 1)} mm`) : `klíč ${fmtc(M[1], 1)}, výška ${fmtc(this.v.low ? (Engine.THIN_NUT[this.v.size] || M[3] * 0.6) : M[3], 1)} mm`));
        dlg.okEnabled(true);
      } catch (e) { dlg.set('n', '!' + e.message); dlg.okEnabled(false); }
      requestRender();
    },
    onClick(ev) {
      const h = hitBodies(ev); let p;
      if (h) p = h.point; else { ray.setFromCamera(evNdc(ev), cam()); p = ray.ray.intersectPlane(new THREE.Plane(new V3(0, 0, 1), 0), new V3()); }
      if (!p) return;
      this.pos = [snapV(p.x), snapV(p.y), Math.round(p.z * 1000) / 1000]; dlg.set('pos', this.pos); this.schedule();
    },
    onGizmo: null, onDragChange: null,
    ok() { if (!this.tool) return null; const out = this.feature(); out.id = f ? f.id : newId(); return out; },
    cleanup() {
      clearTimeout(this.timer);
      transform.removeEventListener('objectChange', this.onGizmo);
      transform.removeEventListener('dragging-changed', this.onDragChange);
      transform.detach(); transform.enabled = true; scene.remove(pivot); controls.enabled = true;
    }
  };
  c.onGizmo = () => { const p = pivot.position; c.pos = [snapV(p.x), snapV(p.y), snapV(p.z)]; dlg.set('pos', c.pos); };
  c.onDragChange = e => { controls.enabled = !e.value; c.gizmoDrag = e.value; if (!e.value) { pivot.position.set(c.pos[0], c.pos[1], c.pos[2]); c.schedule(); } };
  beginCmd(c); c.init();
}

/* ================= hinge ================= */
/* screw length for a hinge with a recessed head and nut: from the counterbore floor (d + 0.3 deep) through the nut */
function screwLen(L, d) { const F = Engine.FASTENERS[d]; return F ? Math.floor(L - (d + 0.3) - 0.3) : Math.floor(L); }
/* default closing allowance (axis above the rim) of a box hinge printed in one piece, per placement, from test prints:
   without it the lid stayed slightly open at the hinge */
const HINGE_LIFT = { out: 0.15, flush: 0.15 };
function startHinge(editIndex, f) {
  const pivot = new THREE.Object3D(); scene.add(pivot);
  const D0 = { kind: 'print', style: 'flush', len: 40, w: 15, t: 2.5, n: 3, pin: 3, tol: TOL_HINGE, holes: 2, hd: 3, part: 'both', rot: 0, count: 1, side: '+y', join: 'print', pinKind: 'fil', pinTight: false, recess: true, gap: 1, shift: 0, out: 'join', lift: HINGE_LIFT.flush, ft: 0.4, lip: true, liph: 2, shut: false };
  const c = {
    editIndex, tool: null, tools: null, gizmoDrag: false, timer: null, liftSet: !!f, tolSet: !!f,
    v: f ? { ...D0, style: 'out', pinTight: false, recess: false, ...f } : { ...D0 }, /* an older hinge keeps its free axle hole */
    pos: f && f.pos ? f.pos.slice() : [0, 0, 0], op: f && f.op ? f.op : 'new',
    box: f ? f.box || null : null, lid: f ? f.lid || null : null, pick: 'box', highlight: new Set(),
    init() {
      if (!f && sel.size === 2) { [this.box, this.lid] = [...sel]; }
      openDialog({
        title: 'Pant', icon: 'hinge',
        fields: [{ k: 'opt', id: 'kind', label: 'Typ', options: [['print', 'Samostatný, tištěný vcelku'], ['screw', 'Samostatný, na šroub'], ['closed', 'Krabička navržená zavřená'], ['box', 'Krabička a víko vedle sebe'], ['flex', 'Ohebný půlkruh (krabička a víko vedle sebe)']], value: this.v.kind },
          { k: 'seg', id: 'join', label: 'Spojení', options: [['print', 'Tisk vcelku'], ['pin', 'Kolík / šroub']], value: this.v.join },
          { k: 'seg', id: 'pinKind', label: 'Kolík', options: [['fil', 'Filament 1,75'], ['m2', 'Šroub M2'], ['m3', 'Šroub M3']], value: this.v.pinKind },
          { k: 'chk', id: 'recess', label: 'Zapustit hlavu šroubu a matici', value: this.v.recess },
          { k: 'chk', id: 'pinTight', label: 'Filament natlačit do krajních kloubů (nevypadne)', value: this.v.pinTight },
          { k: 'opt', id: 'side', label: 'Strana pantu', options: [['+y', 'Zadní (+Y)'], ['-y', 'Přední (−Y)'], ['+x', 'Pravá (+X)'], ['-x', 'Levá (−X)']], value: this.v.side },
          { k: 'seg', id: 'style', label: 'Umístění', options: [['flush', 'Zapuštěný'], ['hidden', 'Skrytý'], ['out', 'Na stěně']], value: this.v.style },
          { k: 'num', id: 'gap', label: 'Mezera mezi díly po rozložení', value: this.v.gap },
          { k: 'sel', id: 'box', label: 'Krabička' }, { k: 'sel', id: 'lid', label: 'Víko' },
          { k: 'num', id: 'len', label: 'Délka pantu', value: this.v.len },
          { k: 'num', id: 'ft', label: 'Tloušťka pásku', value: this.v.ft },
          { k: 'chk', id: 'lip', label: 'Třecí lem na krabičce (víko drží zavřené)', value: this.v.lip },
          { k: 'num', id: 'liph', label: 'Výška lemu', value: this.v.liph },
          { k: 'chk', id: 'shut', label: 'Ukázat zavřenou', value: this.v.shut },
          { k: 'opt', id: 'count', label: 'Počet pantů', options: [['1', '1'], ['2', '2'], ['3', '3']], value: String(this.v.count) },
          { k: 'num', id: 'shift', label: 'Posun podél hrany', value: this.v.shift, range: [-50, 50, 0.5] },
          { k: 'seg', id: 'out', label: 'Výsledek', options: [['join', 'Přidat k tělesům'], ['new', 'Nová tělesa']], value: this.v.out },
          { k: 'num', id: 'w', label: 'Šířka křídla', value: this.v.w },
          { k: 'num', id: 't', label: 'Tloušťka křídla', value: this.v.t },
          { k: 'seg', id: 'cnt', label: 'Počet kloubů', options: [['2', '2'], ['3', '3'], ['5', '5'], ['7', '7']], value: String(this.v.n) },
          { k: 'num', id: 'pin', label: this.v.kind === 'screw' ? 'Průměr šroubu v ose' : 'Průměr čepu', value: this.v.pin },
          { k: 'num', id: 'tol', label: 'Vůle pro 3D tisk', value: this.v.tol },
          { k: 'num', id: 'lift', label: 'Rezerva při zavření (osa nad okrajem)', value: this.v.lift },
          { k: 'opt', id: 'holes', label: 'Otvory v křídle', options: [['0', 'Žádné'], ['1', '1'], ['2', '2'], ['3', '3']], value: String(this.v.holes) },
          { k: 'opt', id: 'hd', label: 'Zápustné šrouby', options: [['2', 'M2'], ['2.5', 'M2,5'], ['3', 'M3'], ['4', 'M4']], value: String(this.v.hd) },
          { k: 'seg', id: 'part', label: 'Vytvořit', options: [['both', 'Celý pant'], ['a', 'Křídlo A'], ['b', 'Křídlo B']], value: this.v.part },
          { k: 'seg', id: 'rot', label: 'Osa pantu', options: [['0', 'Podél X'], ['90', 'Podél Y']], value: String(this.v.rot) },
          { k: 'xyz', id: 'pos', label: 'Poloha (střed osy)', value: this.pos },
          { k: 'opt', id: 'op', label: 'Operace', options: OPS, value: this.op }, { k: 'note', id: 'n' }, { k: 'note', id: 'n2' }, { k: 'note', id: 'n3' }],
        onSel: id => { this.pick = id; this.update(); },
        onChange: id => {
          if (id === 'pos') this.pos = dlg.get('pos');
          else if (id === 'op') this.op = dlg.get('op');
          else if (['kind', 'part', 'style', 'join', 'pinKind', 'side', 'out'].includes(id)) this.v[id] = dlg.get(id);
          else if (id === 'pinTight') this.v.pinTight = !!dlg.get('pinTight');
          else if (id === 'recess') this.v.recess = !!dlg.get('recess');
          else if (id === 'lip') { this.v.lip = !!dlg.get('lip'); this.layout(); }
          else if (id === 'shut') this.v.shut = !!dlg.get('shut');
          else if (id === 'cnt') this.v.n = parseFloat(dlg.get('cnt'));
          else if (id === 'lift') { const x = dlg.get('lift'); if (isFinite(x) && x >= 0) { this.v.lift = x; this.liftSet = true; } }
          else if (id === 'holes' || id === 'rot' || id === 'hd' || id === 'count') this.v[id] = parseFloat(dlg.get(id));
          else { const x = dlg.get(id); if (isFinite(x) && (x >= 0 || id === 'shift')) { this.v[id] = x; if (id === 'tol') this.tolSet = true; } }
          /* a new hinge takes the allowance of its placement until the user sets one */
          if (id === 'style' && !this.liftSet && HINGE_LIFT[this.v.style] !== undefined) { this.v.lift = HINGE_LIFT[this.v.style]; dlg.set('lift', this.v.lift); }
          if (id === 'join' || id === 'style' || id === 'pinKind' || id === 'kind') this.layout();
          if (id === 'kind') {
            const l = $('#dialog [data-row="pin"] label'); if (l) l.textContent = this.v.kind === 'screw' ? 'Průměr šroubu v ose' : 'Průměr čepu';
            if (this.isFlex()) { this.v.len = 0; dlg.set('len', 0); if (!this.tolSet) { this.v.tol = TOL_FLEX_LIP; dlg.set('tol', this.v.tol); } }
            else if (this.isBox() && this.v.len > 25) { this.v.len = 20; dlg.set('len', 20); }
            if (!this.isFlex() && !(this.v.len > 0)) { this.v.len = this.isBox() ? 20 : 40; dlg.set('len', this.v.len); }
            if (!this.isFlex() && !this.tolSet && this.v.tol === TOL_FLEX_LIP) { this.v.tol = TOL_HINGE; dlg.set('tol', this.v.tol); }
            this.layout();
          }
          this.schedule();
        }
      });
      transform.setMode('translate'); transform.setSpace('world');
      transform.addEventListener('objectChange', this.onGizmo);
      transform.addEventListener('dragging-changed', this.onDragChange);
      this.layout();
      this.update();
    },
    isBox() { return this.v.kind === 'box' || this.v.kind === 'closed' || this.v.kind === 'flex'; },
    isFlex() { return this.v.kind === 'flex'; },
    isClosed() { return this.v.kind === 'closed'; },
    layout() {
      const bx = this.isBox(), cl = this.isClosed(), hid = cl && this.v.style === 'hidden', pin = cl && (this.v.join === 'pin' || hid);
      for (const id of ['style', 'box', 'lid', 'count', 'shift', 'out']) dlg.show(id, bx);
      /* hidden: always a filament axle (the lid opens only about 100°, so it cannot be printed in one piece) */
      dlg.show('join', cl && !hid); dlg.show('side', cl); dlg.show('lift', bx && !pin); dlg.show('pinKind', pin && !hid); dlg.show('pinTight', pin && (hid || this.v.pinKind === 'fil')); dlg.show('recess', (pin && !hid && this.v.pinKind !== 'fil') || (!bx && this.v.kind === 'screw')); dlg.show('pin', !pin); dlg.show('gap', cl && !pin && this.v.style === 'flush');
      for (const id of ['w', 't', 'holes', 'hd', 'part', 'rot', 'pos', 'op']) dlg.show(id, !bx);
      if (bx) transform.detach(); else transform.attach(pivot);
      /* living hinge: just the strip (length, count, shift, thickness) and the friction lip */
      const fx = this.isFlex();
      dlg.show('ft', fx); dlg.show('lip', fx); dlg.show('shut', fx); dlg.show('liph', fx && this.v.lip); dlg.show('tol', !fx || this.v.lip);
      if (fx) for (const id of ['style', 'out', 'cnt', 'pin', 'lift']) dlg.show(id, false);
      const lt = $('#dialog [data-row="tol"] label'); if (lt) lt.textContent = fx ? 'Vůle lemu' : 'Vůle pro 3D tisk';
      const ll = $('#dialog [data-row="len"] label'); if (ll) ll.textContent = fx ? 'Délka pásku (0 = celá hrana)' : 'Délka pantu';
      if (bx && !this.box) this.pick = 'box'; else if (bx && !this.lid) this.pick = 'lid';
    },
    feature() {
      const v = this.v;
      if (this.isFlex()) return { id: f ? f.id : 'tmp', type: 'hinge', kind: 'flex', box: this.box, lid: this.lid, len: v.len, count: v.count, shift: v.shift, ft: v.ft, lip: !!v.lip, liph: v.liph, tol: v.tol };
      if (this.isClosed()) return { id: f ? f.id : 'tmp', type: 'hinge', kind: 'closed', style: v.style, side: v.side, join: v.join, pinKind: v.pinKind, pinTight: !!v.pinTight, recess: !!v.recess, gap: v.gap, box: this.box, lid: this.lid, len: v.len, n: v.n, pin: v.pin, tol: v.tol, count: v.count, shift: v.shift, out: v.out, lift: v.lift };
      if (this.isBox()) return { id: f ? f.id : 'tmp', type: 'hinge', kind: 'box', style: v.style, box: this.box, lid: this.lid, len: v.len, n: v.n, pin: v.pin, tol: v.tol, count: v.count, shift: v.shift, out: v.out, lift: v.lift };
      return { id: f ? f.id : 'tmp', type: 'hinge', kind: v.kind, len: v.len, w: v.w, t: v.t, n: v.n, pin: v.pin, tol: v.tol, holes: v.holes, hd: v.hd, part: v.part, rot: v.rot, recess: !!v.recess, pos: this.pos.slice(), op: this.op };
    },
    schedule() { clearTimeout(this.timer); dlg.set('n', 'Počítám…'); this.timer = setTimeout(() => this.update(), 150); },
    update() {
      clearGroup(G.preview); this.tool = null;
      const bx = this.isBox();
      this.highlight = new Set([this.box, this.lid].filter(Boolean)); styleBodies();
      if (bx) {
        const bb = this.box && bodyById(this.box), lb = this.lid && bodyById(this.lid);
        dlg.set('box', { text: bb ? bodyName(bb) : 'Klepněte na krabičku', has: !!bb, active: this.pick === 'box' });
        dlg.set('lid', { text: lb ? bodyName(lb) : 'Klepněte na víko', has: !!lb, active: this.pick === 'lid' });
        if (this.isFlex()) setPrompt(this.pick === 'box' ? 'Klepněte na krabičku. Krabička a víko mají stát vedle sebe otevřené nahoru, horní hrany ve stejné výšce, mezera asi 12 mm (čím větší, tím víc ohybů pant vydrží).' : 'Klepněte na víko, které stojí vedle krabičky.');
        else if (this.isClosed()) setPrompt(this.pick === 'box' ? 'Klepněte na zadní stěnu krabičky, kde má být pant. Víko má ležet na krabičce (zavřená krabička).' : 'Klepněte na víko, které leží na krabičce.');
        else setPrompt(this.pick === 'box' ? 'Klepněte na krabičku. Krabička a víko mají stát vedle sebe otevřené nahoru, horní hrany ve stejné výšce.' : 'Klepněte na víko, které stojí vedle krabičky.');
        if (!bb || !lb) { dlg.set('n', ''); dlg.set('n2', ''); dlg.set('n3', ''); dlg.okEnabled(false); requestRender(); return; }
      } else if (!this.gizmoDrag) pivot.position.set(this.pos[0], this.pos[1], this.pos[2]);
      try {
        const F = this.feature();
        this.hideBodies = null;
        if (this.isFlex()) {
          if (this.box === this.lid) throw new Error('Krabička a víko musí být dvě různá tělesa');
          const T = Engine.flexHingeTools(F, bodyById(this.box).polys, bodyById(this.lid).polys);
          this.tool = T.strip.concat(T.lip || []);
          G.preview.add(previewMesh(this.tool, 'join'));
          /* how it looks shut: the lid folded over and the strip bent into a half circle */
          if (this.v.shut) { G.preview.add(previewMesh(K.transform(bodyById(this.lid).polys, T.fold), 'new')); G.preview.add(previewMesh(T.arc, 'join')); }
          const pct = Math.round(T.strain * 1000) / 10;
          dlg.set('n', `Pásek ${T.cnt > 1 ? T.cnt + ' × ' : ''}${fmtc(T.L, 1)} mm, tloušťka ${fmtc(T.t, 2)} mm, mezera ${fmtc(T.G, 1)} mm; po zavření půlkruh o poloměru ${fmtc(T.r, 1)} mm, protažení ${fmtc(pct, 1)} %${T.lip ? `; lem ${fmtc(T.lipH, 1)} mm, vůle ${fmtc(T.lipC, 2)} mm` : ''}.`);
          dlg.set('n2', 'Krabička, pásek a víko budou jedno těleso. Tiskne se vcelku bez podpěr, výška vrstvy ' + (Math.abs(T.t - 0.4) < 1e-6 ? '0,2 mm (pásek = 2 vrstvy)' : 'tak, aby pásek měl aspoň 2 vrstvy') + '. Po tisku víko překlopte o 180° na krabičku.');
          dlg.set('n3', (pct > 6 ? 'Protažení je velké, pásek může prasknout: zvětšete mezeru nebo ztenčete pásek (PLA snese asi 4 %, PETG asi 6 %). ' : pct > 4 ? 'Pro PLA je protažení na hraně, lepší je PETG nebo větší mezera. ' : '') + 'Nejvíc ohybů vydrží PP, dobře PETG. Pant ohněte několikrát hned po sejmutí z podložky, dokud je teplý.' + (T.lip ? ' Lem potřebuje stěnu krabičky silnější než stěnu víka (např. 2,4 a 1,2 mm).' : ''));
        } else if (this.isClosed()) {
          if (this.box === this.lid) throw new Error('Krabička a víko musí být dvě různá tělesa');
          const Rz = Engine.closedHingeResult(F, bodyById(this.box).polys, bodyById(this.lid).polys), H = Rz.T.H;
          this.tool = Rz.box.concat(Rz.lid, Rz.partA || [], Rz.partB || []); this.hideBodies = new Set([this.box, this.lid]); styleBodies();
          G.preview.add(previewMesh(this.tool, 'new'));
          dlg.set('n', `Kloub Ø ${fmtc(2 * H.R, 1)} mm, ${H.N} × ${fmtc(H.k, 1)} mm, vůle ${fmtc(H.c, 2)} mm`);
          if (Rz.hidden) {
            dlg.set('n2', `Do kloubů patří kus filamentu 1,75 mm dlouhý ${Rz.filLen} mm, zasune se bočním otvorem a projde celou zadní hranou${this.v.pinTight ? (H.N % 2 ? '; v krajních kloubech krabičky drží napevno' : '; v prvním kloubu drží napevno') : '; konce zatavte nebo zaklepněte'}.`);
            dlg.set('n3', `Nic nevyčnívá: osa je uvnitř zadní stěny a zadní hrany krabičky i víka jsou zkosené. Víko se otevře o ${Rz.maxAngle}° a opře se. Krabička a víko se tisknou zvlášť (víko otočte otevřenou stranou nahoru).`);
          } else {
          dlg.set('n2', Rz.pinMode ? `Do kloubů patří ${this.v.pinKind === 'fil' ? 'kus filamentu 1,75 mm' : 'klasický (strojní) šroub ' + this.v.pinKind.toUpperCase()} dlouhý ${this.v.pinKind !== 'fil' && this.v.recess && H.k ? screwLen(H.L, this.v.pinKind === 'm2' ? 2 : 3) : Math.floor(H.L)} mm${this.v.pinKind === 'fil' ? (this.v.pinTight ? (H.N % 2 ? '; natlačte ho, v krajních kloubech drží napevno' : '; natlačte ho, v prvním kloubu drží napevno') : '; konce zatavte nebo zaklepněte') : (this.v.recess ? ' s válcovou nebo půlkulatou hlavou a maticí, obě se zapustí do krajních kloubů' : ' s maticí')}.` : `Víko je odklopené o 180° vedle krabičky, mezera ${fmtc(Rz.T.G, 1)} mm.`);
          dlg.set('n3', Rz.pinMode ? 'Krabička a víko se tisknou zvlášť (víko otočte otevřenou stranou nahoru). Pant je navržený pro zavřenou polohu, víko proto vždy dosedne.' : 'Tiskne se vcelku bez podpěr. Pant je navržený pro zavřenou polohu, víko proto po překlopení přesně dosedne.');
          }
        } else if (bx) {
          if (this.box === this.lid) throw new Error('Krabička a víko musí být dvě různá tělesa');
          const T = Engine.boxHingeTools(F, bodyById(this.box).polys, bodyById(this.lid).polys), H = T.H;
          this.tool = T.A.concat(T.B);
          G.preview.add(previewMesh(this.tool, 'join'));
          dlg.set('n', `Kloub Ø ${fmtc(2 * H.R, 1)} mm, ${H.N} × ${fmtc(H.k, 1)} mm, mezera ${fmtc(H.c, 2)} mm`);
          dlg.set('n2', T.flush ? `Mezera mezi krabičkou a víkem ${fmtc(T.G, 1)} mm (nejvýš ${fmtc(Math.floor(2 * (H.R - 0.6) * 10) / 10, 1)} mm).` : `Mezera mezi krabičkou a víkem ${fmtc(T.G, 1)} mm (nejméně ${fmtc(2 * (H.R + H.c), 1)} mm).`);
          dlg.set('n3', T.flush ? 'Klouby jsou zapuštěné do horní hrany obou stěn, zevnitř je podél pantu žebro. Tiskne se vcelku bez podpěr; víko se po tisku překlopí o 180°.' : 'Tiskne se vcelku bez podpěr; víko se po tisku překlopí o 180° na krabičku.');
        } else {
          setPrompt('Pant leží naplocho v poloze pro tisk. Klepnutím do pohledu ho umístíte, manipulátorem posunete.');
          const H = Engine.hingeDims(F);
          this.tool = Engine.toolForHinge(F);
          G.preview.add(previewMesh(this.tool, this.op));
          dlg.set('n', `Kloub Ø ${fmtc(2 * H.R, 1)} mm, ${H.N} × ${fmtc(H.k, 1)} mm, mezera ${fmtc(H.c, 2)} mm`);
          dlg.set('n2', H.screw ? `Do osy klasický (strojní) šroub M${fmtc(H.pd, 1)} × ${this.v.recess && Engine.FASTENERS[H.pd] ? screwLen(H.L, H.pd) + ' mm s válcovou nebo půlkulatou hlavou a maticí, obě se zapustí do krajních kloubů' : Math.ceil(H.L + 2) + ' mm s maticí'}.` : 'Tiskne se vcelku bez podpěr; po tisku pant několikrát protočte, aby se uvolnil.');
          dlg.set('n3', this.op === 'new' ? '' : this.v.part === 'both' ? 'Pro připojení ke dvěma tělesům vytvořte zvlášť křídlo A a křídlo B ve stejné poloze.' : `Osu dejte alespoň ${fmtc(H.R + H.c + 0.1, 1)} mm za hranu tělesa, jinak se ho dotknou i klouby druhého křídla.`);
        }
        dlg.okEnabled(true);
      } catch (e) { this.hideBodies = null; styleBodies(); dlg.set('n', '!' + e.message); dlg.set('n2', ''); dlg.set('n3', ''); dlg.okEnabled(false); }
      requestRender();
    },
    onMove(ev) { if (this.isBox()) { const h = hitBodies(ev); dom.style.cursor = h ? 'pointer' : ''; } },
    onClick(ev) {
      const h = hitBodies(ev);
      if (this.isBox()) {
        if (!h) return;
        const id = h.object.userData.bodyId;
        /* closed box: the wall clicked on the box picks the hinge side */
        if (this.isClosed() && this.pick === 'box' && h.face) {
          const nn = h.face.normal.clone().transformDirection(h.object.matrixWorld);
          if (Math.abs(nn.z) < 0.3) { const sd = Math.abs(nn.x) > Math.abs(nn.y) ? (nn.x > 0 ? '+x' : '-x') : (nn.y > 0 ? '+y' : '-y'); this.v.side = sd; dlg.set('side', sd); }
        }
        if (this.pick === 'box') { this.box = id; if (this.lid === id) this.lid = null; this.pick = this.lid ? 'box' : 'lid'; }
        else { this.lid = id; if (this.box === id) this.box = null; this.pick = this.box ? 'lid' : 'box'; }
        this.schedule(); this.update(); return;
      }
      let p;
      if (h) p = h.point; else { ray.setFromCamera(evNdc(ev), cam()); p = ray.ray.intersectPlane(new THREE.Plane(new V3(0, 0, 1), 0), new V3()); }
      if (!p) return;
      this.pos = [snapV(p.x), snapV(p.y), Math.round(p.z * 1000) / 1000]; dlg.set('pos', this.pos); this.schedule();
    },
    onGizmo: null, onDragChange: null,
    ok() { if (!this.tool) return null; const out = this.feature(); out.id = f ? f.id : newId(); return out; },
    cleanup() {
      clearTimeout(this.timer);
      transform.removeEventListener('objectChange', this.onGizmo);
      transform.removeEventListener('dragging-changed', this.onDragChange);
      transform.detach(); transform.enabled = true; scene.remove(pivot); controls.enabled = true;
      this.highlight = null; this.hideBodies = null; styleBodies();
    }
  };
  c.onGizmo = () => { const p = pivot.position; c.pos = [snapV(p.x), snapV(p.y), snapV(p.z)]; dlg.set('pos', c.pos); };
  c.onDragChange = e => { controls.enabled = !e.value; c.gizmoDrag = e.value; if (!e.value) { pivot.position.set(c.pos[0], c.pos[1], c.pos[2]); c.schedule(); } };
  beginCmd(c); c.init();
}

/* ================= latch (box designed closed) ================= */
function startLatch(editIndex, f) {
  const D0 = { style: 'out', side: '-y', width: 12, count: 1, shift: 0, tol: TOL_LATCH, wall: 2, out: 'join', lever: 16, axle: 'screw', snug: true };
  const c = {
    editIndex, tool: null, timer: null, v: f ? { ...D0, snug: false, ...f } : { ...D0 }, /* an older latch keeps its play */
    box: f ? f.box : null, lid: f ? f.lid : null, pick: 'box', highlight: new Set(),
    init() {
      if (!f && sel.size === 2) [this.box, this.lid] = [...sel];
      openDialog({
        title: 'Západka', icon: 'latch',
        /* the swivel-lever latches were withdrawn; they stay only for editing an older document that uses them */
        fields: [{ k: 'opt', id: 'style', label: 'Provedení', options: [['out', 'Pružná na stěně'], ['flush', 'Pružná zasunutá'], ['flip', 'Sklopná na ose na stěně'], ['flipflush', 'Sklopná na ose zapuštěná']].concat(f && (f.style === 'rot' || f.style === 'rotflush') ? [['rot', 'Otočná páčka na stěně'], ['rotflush', 'Otočná páčka zapuštěná']] : []), value: this.v.style },
          { k: 'sel', id: 'box', label: 'Krabička' }, { k: 'sel', id: 'lid', label: 'Víko' },
          { k: 'opt', id: 'side', label: 'Strana', options: [['-y', 'Přední (−Y)'], ['+y', 'Zadní (+Y)'], ['+x', 'Pravá (+X)'], ['-x', 'Levá (−X)']], value: this.v.side },
          { k: 'num', id: 'width', label: 'Šířka západky', value: this.v.width },
          { k: 'num', id: 'lever', label: 'Délka páčky', value: this.v.lever },
          { k: 'num', id: 'len', label: 'Délka západky (pod okrajem)', value: '' },
          { k: 'seg', id: 'axle', label: 'Osa', options: [['screw', 'Samořezný M3'], ['fil', 'Filament 1,75']], value: this.v.axle === 'print' ? 'screw' : this.v.axle },
          { k: 'seg', id: 'axleF', label: 'Osa', options: [['screw', 'Samořezný M3'], ['fil', 'Filament 1,75'], ['print', 'Tisk vcelku']], value: this.v.axle },
          { k: 'opt', id: 'count', label: 'Počet', options: [['1', '1'], ['2', '2'], ['3', '3']], value: String(this.v.count) },
          { k: 'num', id: 'shift', label: 'Posun podél hrany', value: this.v.shift, range: [-50, 50, 0.5] },
          { k: 'num', id: 'wall', label: 'Tloušťka stěny krabičky', value: this.v.wall },
          { k: 'num', id: 'tol', label: 'Vůle pro 3D tisk', value: this.v.tol },
          { k: 'chk', id: 'snug', label: 'Víko bez vůle (háček víko přitáhne)', value: this.v.snug },
          { k: 'seg', id: 'out', label: 'Výsledek', options: [['join', 'Přidat k tělesům'], ['new', 'Nová tělesa']], value: this.v.out },
          { k: 'note', id: 'n' }, { k: 'note', id: 'n2' }, { k: 'note', id: 'n3' }],
        onSel: id => { this.pick = id; this.update(); },
        onChange: id => {
          if (['style', 'side', 'out', 'axle'].includes(id)) this.v[id] = dlg.get(id);
          else if (id === 'axleF') this.v.axle = dlg.get('axleF');
          else if (id === 'snug') this.v.snug = !!dlg.get('snug');
          else if (id === 'count') this.v.count = parseFloat(dlg.get('count'));
          else if (id === 'len') { const x = dlg.get('len'); this.v.len = isFinite(x) && x > 0 ? x : null; }
          else { const x = dlg.get(id); if (isFinite(x) && (x >= 0 || id === 'shift')) this.v[id] = x; }
          if (id === 'style') { const cat = this.isFlip() ? 'flip' : this.isRot() ? 'rot' : 'spring'; if (cat !== this.cat) { const w = { flip: 16, rot: 7, spring: 12 }[cat]; this.v.width = w; dlg.set('width', w); } this.cat = cat; this.layout(); }
          if (id === 'style') this.v.len = null; /* each type has its own default length */
          if (id !== 'len') this.showLen();
          this.schedule();
        }
      });
      this.cat = this.isFlip() ? 'flip' : this.isRot() ? 'rot' : 'spring';
      this.layout(); this.showLen();
      this.update();
    },
    /* the length field: the value set, or the type's default (shown, but not stored until changed) */
    showLen() {
      let L = null; try { L = Engine.latchLen(this.feature()); } catch (e) { L = null; }
      dlg.show('len', !!L);
      if (L) dlg.set('len', Math.round(L.len * 10) / 10);
    },
    isRot() { return this.v.style === 'rot' || this.v.style === 'rotflush'; },
    isFlip() { return this.v.style === 'flip' || this.v.style === 'flipflush'; },
    layout() {
      const rot = this.isRot(), flip = this.isFlip();
      dlg.show('wall', this.v.style !== 'out' && this.v.style !== 'flip'); dlg.show('snug', !rot); dlg.show('lever', rot); dlg.show('axle', rot); dlg.show('axleF', this.v.style === 'flip');
      if (rot && this.v.axle === 'print') { this.v.axle = 'screw'; dlg.set('axle', 'screw'); }
      dlg.set(rot ? 'axle' : 'axleF', this.v.axle); dlg.show('out', !rot && !flip);
      const l = $('#dialog [data-row="width"] label'); if (l) l.textContent = rot ? 'Šířka páčky' : 'Šířka západky';
    },
    feature() { const v = this.v; return { id: f ? f.id : 'tmp', type: 'latch', style: v.style, side: v.side, width: v.width, count: v.count, shift: v.shift, tol: v.tol, snug: !!v.snug, wall: v.wall, out: v.out, lever: v.lever, axle: v.axle, len: v.len || null, box: this.box, lid: this.lid }; },
    schedule() { clearTimeout(this.timer); dlg.set('n', 'Počítám…'); this.timer = setTimeout(() => this.update(), 150); },
    update() {
      clearGroup(G.preview); this.tool = null;
      this.highlight = new Set([this.box, this.lid].filter(Boolean)); styleBodies();
      const bb = this.box && bodyById(this.box), lb = this.lid && bodyById(this.lid);
      dlg.set('box', { text: bb ? bodyName(bb) : 'Klepněte na krabičku', has: !!bb, active: this.pick === 'box' });
      dlg.set('lid', { text: lb ? bodyName(lb) : 'Klepněte na víko', has: !!lb, active: this.pick === 'lid' });
      setPrompt(this.pick === 'box' ? 'Klepněte na stěnu krabičky, kde má být západka. Víko leží na krabičce, nebo je připojené pantem krabičky.' : 'Klepněte na víko.');
      if (!bb || !lb) { dlg.set('n', ''); dlg.set('n2', ''); dlg.set('n3', ''); dlg.okEnabled(false); requestRender(); return; }
      try {
        if (this.box === this.lid) throw new Error('Krabička a víko musí být dvě různá tělesa');
        const Rz = Engine.latchApply(this.feature(), bb, lb);
        this.tool = Rz.preview.concat(Rz.previewCut);
        if (Rz.preview.length) G.preview.add(previewMesh(Rz.preview, 'join'));
        if (Rz.previewCut.length) G.preview.add(previewMesh(Rz.previewCut, 'cut'));
        const st = this.v.style;
        dlg.set('n', st === 'flush' ? 'Z víka do krabičky zajede pružný jazýček, jeho výstupek zaskočí do drážky ve stěně krabičky. Zvenku není vidět.'
          : st === 'out' ? 'Z víka visí přes stěnu krabičky pružný jazýček, jeho zobáček zaskočí pod lištu na krabičce. Otevře se zatažením za jazýček.'
          : st === 'flip' || st === 'flipflush' ? 'Jazýček visí na ose v očkách víka, sklopí se shora dolů a jeho háček zajede pod lištu na krabičce. Spodní strana lišty je podříznutá, takže tah víka háček přitlačí ke stěně. Otevře se zatažením za spodní okraj jazýčku.' + (st === 'flipflush' ? ' Jazýček leží v kapse zarovnaný se stěnou.' : '')
          : 'Páčka se otáčí na ose ve stěně víka a visí dolů přes krabičku; výřezem na konci zachytí kolík na krabičce. Odklopením páčky stranou (o 90°) se víko uvolní.' + (st === 'rotflush' ? ' Páčka leží v kapse zarovnaná se stěnou.' : ''));
        const W = this.v.width;
        dlg.set('n2', (st === 'flip' && this.v.axle === 'print' ? 'Jazýček se tiskne vcelku s víkem: je přiklopený nahoru ke stěně víka a stojí na podložce, osu tvoří tištěné kuželové čepy v očkách. Po tisku ho sklopte dolů. '
          : st === 'flip' ? `Jazýček je samostatné těleso, tiskněte ho naležato na vnější ploše; osa: ${this.v.axle === 'fil' ? `kus filamentu 1,75 mm dlouhý ${W} mm (natlačit do oček)` : `samořezný šroub M3 × ${Math.round(W)} mm (vyřízne si závit v obou očkách, matice není potřeba)`}. `
          : st === 'flipflush' ? `Jazýček je samostatné těleso, tiskněte ho naležato na vnější ploše; do jeho očka vlepte kus filamentu 1,75 mm dlouhý ${W} mm a jazýček zacvakněte zvenku do zářezů na koncích kapsy. ` : '')
          + (st === 'rot' || st === 'rotflush' ? `Páčka je samostatné těleso, tiskněte ji naležato; osa: ${this.v.axle === 'fil' ? 'kus filamentu 1,75 mm (natlačit do díry ve víku)' : 'samořezný šroub M3 do díry ve víku (vyřízne si závit, matice není potřeba)'}. ` : st.startsWith('flip') ? '' : 'Všechny převisy jsou 45°, tiskne se bez podpěr. ') + (Rz.fold ? 'Víko je připojené pantem; západka se spočítala na zavřené krabičce a víko zůstalo odklopené.' : '')
);
        { const L = Engine.latchLen(this.feature()); dlg.set('n3', L ? `Západka sahá ${fmtc(L.len, 1)} mm pod horní hranu krabičky (${L.set ? 'nastaveno' : 'výchozí'}; nejméně ${fmtc(L.lenMin, 1)} mm).` : ''); }
        dlg.okEnabled(true);
      } catch (e) { dlg.set('n', '!' + e.message); dlg.set('n2', ''); dlg.set('n3', ''); dlg.okEnabled(false); }
      requestRender();
    },
    onMove(ev) { const h = hitBodies(ev); dom.style.cursor = h ? 'pointer' : ''; },
    onClick(ev) {
      const h = hitBodies(ev); if (!h) return;
      const id = h.object.userData.bodyId;
      if (this.pick === 'box' && h.face) {
        const nn = h.face.normal.clone().transformDirection(h.object.matrixWorld);
        if (Math.abs(nn.z) < 0.3) { const sd = Math.abs(nn.x) > Math.abs(nn.y) ? (nn.x > 0 ? '+x' : '-x') : (nn.y > 0 ? '+y' : '-y'); this.v.side = sd; dlg.set('side', sd); }
      }
      if (this.pick === 'box') { this.box = id; if (this.lid === id) this.lid = null; this.pick = this.lid ? 'box' : 'lid'; }
      else { this.lid = id; if (this.box === id) this.box = null; this.pick = this.box ? 'lid' : 'box'; }
      this.schedule(); this.update();
    },
    ok() { if (!this.tool) return null; const out = this.feature(); out.id = f ? f.id : newId(); return out; },
    cleanup() { clearTimeout(this.timer); this.highlight = null; styleBodies(); }
  };
  beginCmd(c); c.init();
}

/* ================= simulation: opening and closing a box =================
   The lid turns about its hinge axis (swing, stored by the box hinge); levers and flaps of latches (pivot) turn first
   and then ride on the lid. Without a hinge the lid lifts straight up. Clashes are checked on sampled positions. */
function startSimulate(editIndex, ef) {
  const LIFT = 20;
  const c = {
    editIndex,
    lid: null, prog: 0, anim: null, scan: null, clash: [], moved: new Set(), clashIds: new Set(), info: null,
    init() {
      const cands = cur.bodies.filter(b => b.swing || cur.bodies.some(r => r.rides === b.id) || doc.features.some(f => (f.type === 'latch' || f.type === 'hinge') && f.lid === b.id));
      const picked = [...sel].find(id => cands.some(b => b.id === id));
      this.lid = (ef && ef.lid) || picked || (cands[0] && cands[0].id) || null;
      openDialog({ title: 'Simulace', icon: 'simulate', fields: [{ k: 'seg', id: 'kind', label: 'Simulovat', options: [['box', 'Víko krabičky'], ['free', 'Pohyb a kolize']], value: 'box' }, { k: 'sel', id: 'lid', label: 'Víko' },
        { k: 'num', id: 'prog', label: 'Průběh', unit: '%', value: 0, range: [0, 100, 1] },
        { k: 'btns', id: 'go', label: 'Přehrát', options: [['open', 'Otevřít'], ['close', 'Zavřít'], ['loop', 'Dokola']] },
        { k: 'note', id: 'n' }, { k: 'note', id: 'n2' },
        { k: 'chk', id: 'keep', label: 'Po zavření dialogu nechat krabičku zavřenou', value: !!ef && ef.state !== 'open' },
        { k: 'chk', id: 'keepO', label: 'Po zavření dialogu nechat krabičku otevřenou', value: !!ef && ef.state === 'open' }],
        onSel: () => {},
        onBtn: (id, v) => this.play(v),
        onChange: id => {
          /* Simulace has two modes: the box lid, and free motion with collision checks (startMotion) */
          if (id === 'kind' && dlg.get('kind') === 'free') { endCmd(false); startMotion(); return; }
          if (id === 'prog') { const x = dlg.get('prog'); if (isFinite(x)) { this.stop(); this.prog = Math.max(0, Math.min(100, x)); this.pose(); } }
        }
      });
      dlg.okLabel('Zavřít');
      this.setup();
    },
    setup() {
      this.stop(); this.reset(); this.settle = 0; this.gapHinge = 0; this.smax = 0; this.noted = false;
      const lb = this.lid && bodyById(this.lid);
      dlg.set('lid', { text: lb ? bodyName(lb) : 'Klepněte na víko', has: !!lb, active: true });
      if (!lb) { dlg.set('n', '!Klepněte na víko. Simulace potřebuje víko připojené pantem krabičky nebo víko se západkou na ose.'); dlg.set('n2', ''); this.info = null; requestRender(); return; }
      const riders = cur.bodies.filter(b => b.rides === lb.id), levers = riders.filter(b => b.pivot);
      const I = new THREE.Matrix4();
      let O = I, U = I, axis = null, pt = null, sg = 1, Phi = 0;
      if (lb.swing) {
        const e = lb.swing.M; U = new THREE.Matrix4().fromArray(e);
        if (!lb.swing.open) O = U;
        const i = [0, 5, 10].findIndex(k => e[k] > 0.5);
        axis = new THREE.Vector3(i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0);
        pt = new THREE.Vector3(e[12] / 2, e[13] / 2, e[14] / 2 + (lb.swing.lift || 0));
        /* the lid as printed (open, lying beside the box) and the way it swings up */
        const bb = K.bbox(lb.polys), cs = [];
        const OB = O.clone(); if (lb.unpose) OB.multiply(new THREE.Matrix4().fromArray(lb.unpose));
        for (const x of [bb.min[0], bb.max[0]]) for (const y of [bb.min[1], bb.max[1]]) for (const z of [bb.min[2], bb.max[2]]) cs.push(new THREE.Vector3(x, y, z).applyMatrix4(OB));
        const ctr = cs.reduce((acc, v) => acc.add(v), new THREE.Vector3()).multiplyScalar(1 / 8);
        const up = a => ctr.clone().sub(pt).applyAxisAngle(axis, a).z;
        sg = up(Math.PI / 2) >= up(-Math.PI / 2) ? 1 : -1;
        /* with the axis above the rim the lid turns a little past 180° until its front edge reaches the rim */
        const ob = new THREE.Box3().setFromPoints(cs), rim = [];
        for (const x of [ob.min.x, ob.max.x]) for (const y of [ob.min.y, ob.max.y]) rim.push(new THREE.Vector3(x, y, lb.swing.zp));
        /* closed, the lid settles down in the play of the knuckles by s (found by the scan: as far as it goes without
           running into the box, at most until it lies level on the rim), then tips a little past 180° until its front
           edge reaches the rim; the gap left at the hinge is reported */
        const lift = lb.swing.lift || 0, zp = lb.swing.zp;
        this.solve = s => {
          const at = (v, d) => v.clone().sub(pt).applyAxisAngle(axis, sg * (180 + d) * Math.PI / 180).z + pt.z - s;
          const low = d => Math.min(...rim.map(v => at(v, d))) - zp;
          let P = 180;
          if (lift > 1e-6 && low(0) > 1e-6 && low(10) < 0) { let d0 = 0, d1 = 10; for (let k = 0; k < 40; k++) { const m = (d0 + d1) / 2; if (low(m) > 0) d0 = m; else d1 = m; } P = 180 + d0; }
          return { Phi: P, gap: Math.max(0, Math.max(...rim.map(v => at(v, P - 180))) - zp) };
        };
        this.smax = lift > 1e-6 ? Math.min(lb.swing.play || 0, 2 * lift) : 0;
        const r0 = this.solve(0); Phi = r0.Phi; this.gapHinge = r0.gap;
      }
      const other = cur.bodies.filter(b => b.id !== lb.id && b.rides !== lb.id && isVis(b.id));
      const spring = doc.features.some(f => f.type === 'latch' && f.lid === lb.id && (f.style === 'out' || f.style === 'flush'));
      this.info = { lb, riders, levers, O, U, axis, pt, sg, Phi, amax: (lb.swing && lb.swing.max) || 180, other, spring, tA: levers.length ? 30 : 0 };
      /* how far the lid turns: to 180° (lying open beside the box), or a hidden hinge's stop */
      this.info.span = () => this.info.Phi - (180 - this.info.amax);
      for (const b of [lb, ...riders]) this.moved.add(b.id);
      this.note(false);
      /* the lid stands open (as printed, or opened by an earlier step) or closed: offer the other state */
      const isOpen = lb.posed ? lb.posed === 'open' : !!(lb.swing && lb.swing.open);
      this.isOpen = isOpen;
      dlg.show('keep', !!lb.swing && isOpen); dlg.show('keepO', !!lb.swing && !isOpen);
      this.pose(); this.startScan();
    },
    note(done) {
      const S = this.info, lb = S.lb;
      dlg.set('n', (lb.swing ? 'Víko se otáčí na ose pantu' : 'Víko nemá pant krabičky, simulace ho jen zvedne') + (S.levers.length ? '; nejdřív se odklopí ' + (S.levers.length === 1 ? 'západka' : 'západky') + '.' : '.')
        + (lb.swing && (lb.swing.lift || 0) > 1e-6 && done ? ` Zavřené víko si ve vůli kloubů sedne o ${fmtc(this.settle, 2)} mm; ` + (this.gapHinge > 0.02 ? `u pantu zůstane mezera ${fmtc(this.gapHinge, 2)} mm (osa pantu je ${fmtc(lb.swing.lift, 2)} mm nad okrajem).` : 'dosedne celé.') : ''));
    },
    /* the pose at progress t (0–100): matrices for the lid, its riders and the levers */
    mats(t) {
      const S = this.info, I = new THREE.Matrix4();
      const fa = S.tA ? Math.min(1, t / S.tA) : 1, fb = Math.max(0, (t - S.tA) / (100 - S.tA));
      let L, Uc = S.U;
      if (S.axis) {
        const a = S.sg * (S.Phi - fb * S.span()) * Math.PI / 180;
        L = new THREE.Matrix4().makeTranslation(S.pt.x, S.pt.y, S.pt.z - (this.settle || 0) * (1 - fb)).multiply(new THREE.Matrix4().makeRotationAxis(S.axis, a)).multiply(new THREE.Matrix4().makeTranslation(-S.pt.x, -S.pt.y, -S.pt.z));
      } else L = new THREE.Matrix4().makeTranslation(0, 0, fb * LIFT);
      const out = new Map(), base = b => (b.unpose ? new THREE.Matrix4().fromArray(b.unpose) : new THREE.Matrix4());
      out.set(S.lb.id, L.clone().multiply(S.O).multiply(base(S.lb)));
      for (const r of S.riders) {
        if (r.pivot) {
          const p = r.pivot, d = new THREE.Vector3(...p.d).normalize();
          const P = new THREE.Matrix4().makeTranslation(p.p[0], p.p[1], p.p[2]).multiply(new THREE.Matrix4().makeRotationAxis(d, (fa * (p.rest || p.a) - (p.rest || 0)) * Math.PI / 180)).multiply(new THREE.Matrix4().makeTranslation(-p.p[0], -p.p[1], -p.p[2]));
          out.set(r.id, L.clone().multiply(Uc).multiply(P).multiply(r.openPose ? Uc : new THREE.Matrix4()).multiply(base(r)));
        } else out.set(r.id, (r.openPose ? L.clone().multiply(S.O) : L.clone().multiply(Uc)).multiply(base(r)));
      }
      return { out, angle: S.axis ? fb * S.span() : fb * LIFT, fa, fb };
    },
    pose() {
      const S = this.info; if (!S) return;
      const { out, angle, fa } = this.mats(this.prog);
      for (const [id, M] of out) { const e = meshes.get(id); if (!e) continue; e.mesh.matrixAutoUpdate = false; e.mesh.matrix.copy(M); e.mesh.matrixWorldNeedsUpdate = true; }
      dlg.set('prog', Math.round(this.prog));
      const lv = S.levers.length ? `západka ${Math.round(fa * 100)} % · ` : '';
      dlg.set('n2', this.scan ? `${lv}víko ${S.axis ? Math.round(angle) + '°' : fmtc(angle, 1) + ' mm'} · ${/%$/.test(this.scan) ? 'kontroluji kolize… ' + this.scan : 'počítám usazení víka…'}` : this.clashText(lv, angle));
      /* clashing bodies near this position turn red */
      const k = this.clash.find(q => Math.abs(q.t - this.prog) <= q.step / 2 + 0.01);
      this.clashIds = new Set(k ? k.ids : []);
      styleBodies();
      for (const id of this.clashIds) { const e = meshes.get(id); if (e) { e.mesh.material.color.copy(tok.body).lerp(tok.danger, 0.6); e.edges.material.color.copy(tok.danger); } }
      requestRender();
    },
    clashText(lv, angle) {
      const S = this.info, pos = `${lv}víko ${S.axis ? Math.round(angle) + '°' : fmtc(angle, 1) + ' mm'}`;
      if (!this.done) return pos;
      const bad = this.clash.filter(q => q.ids.length), snap = this.clash.some(q => q.snap) ? ' Pružná západka těsně před zavřením zaskočí (tam se díly krátce překrývají, to je v pořádku).' : '';
      if (!bad.length) return pos + ' · bez kolizí v celém rozsahu.' + snap;
      const desc = bad.map(q => q.label).filter((x, i, a) => a.indexOf(x) === i);
      return '!' + pos + ' · kolize: ' + desc.slice(0, 6).join(', ') + (desc.length > 6 ? '…' : '') + '.' + snap;
    },
    startScan() {
      const S = this.info; this.clash = []; this.done = false;
      const steps = [];
      if (S.tA) for (let i = 1; i <= 8; i++) steps.push({ t: S.tA * i / 8, step: S.tA / 8 });
      /* the lid: finely near the closed position (snapping latches, the hinge), then every 5° */
      const fbs = S.axis ? [0, 1, 2, 3, 4, 6, 8, 10].map(a => a / S.span()) : [0, 0.05, 0.1, 0.25, 0.5, 0.75, 1];
      if (S.axis) for (let a = 15; a < S.span(); a += 5) fbs.push(a / S.span());
      if (S.axis) fbs.push(1);
      fbs.forEach((fb, i) => { const t = S.tA + (100 - S.tA) * fb, nb = fbs[i + 1] !== undefined ? fbs[i + 1] : fb, pb = i ? fbs[i - 1] : fb; steps.push({ t, step: Math.max(0.5, (100 - S.tA) * (nb - pb)) }); });
      const moving = [S.lb, ...S.riders], token = {}; this.scanTok = token;
      /* a clash is a real overlap: some volume and thicker than a rounding sliver in every direction */
      const vol = (a, b) => { if (!Engine.overlaps(a, b)) return 0; const i = K.boolean(a, b, 'intersect'); if (!i.length) return 0; const bb = K.bbox(i); return Math.min(bb.max[0] - bb.min[0], bb.max[1] - bb.min[1], bb.max[2] - bb.min[2]) < 0.03 ? 0 : K.signedVolume(i); };
      let i = 0, lo = 0, hi = this.smax || 0, it = S.axis && hi > 0 ? 7 : 0;
      const closedClash = s => { const r = this.solve(s); S.Phi = r.Phi; this.settle = s; const M = this.mats(S.tA).out.get(S.lb.id); const P = K.transform(S.lb.polys, M.elements); return S.other.some(o => vol(P, o.polys) > 0.05); };
      if (it && !closedClash(hi)) { lo = hi; it = 0; }
      const next = () => {
        if (this.scanTok !== token || cmd !== this) return;
        if (it > 0) { const m = (lo + hi) / 2; if (closedClash(m)) hi = m; else lo = m; it--; this.scan = 'usazení víka'; dlg && this.pose(); setTimeout(next, 0); return; }
        if (!this.noted) { if (S.axis) { const r = this.solve(lo); S.Phi = r.Phi; this.settle = lo; this.gapHinge = r.gap; } this.note(true); this.noted = true; }
        if (i >= steps.length) { this.scan = null; this.done = true; this.pose(); return; }
        const st = steps[i++], { out, angle, fa } = this.mats(st.t), ids = new Set();
        const P = new Map(moving.map(b => [b.id, K.transform(b.polys, out.get(b.id).elements)]));
        for (const m of moving) {
          for (const o of S.other) if (vol(P.get(m.id), o.polys) > 0.05) { ids.add(m.id); ids.add(o.id); }
          /* levers turn against the lid while they swing open */
          if (m.pivot && st.t <= S.tA + 1e-9 && vol(P.get(m.id), P.get(S.lb.id)) > 0.05) { ids.add(m.id); ids.add(S.lb.id); }
        }
        const lbl = st.t <= S.tA + 1e-9 && S.tA ? `západka ${Math.round(fa * 100)} %` : (S.axis ? Math.round(angle) + '°' : fmtc(angle, 1) + ' mm');
        const snap = S.spring && st.t > S.tA && angle < (S.axis ? 8 : 6);
        this.clash.push({ t: st.t, step: st.step, ids: snap ? [] : [...ids], snap: snap && ids.size > 0, label: lbl });
        this.scan = Math.round(i / steps.length * 100) + ' %';
        dlg && this.pose();
        setTimeout(next, 0);
      };
      this.scan = '0 %'; setTimeout(next, 30);
    },
    play(mode) {
      this.stop();
      let dir = mode === 'close' ? -1 : 1, last = performance.now();
      const run = now => {
        if (cmd !== this) return;
        const dt = Math.min(0.1, (now - last) / 1000); last = now;
        this.prog += dir * dt * 25;
        if (this.prog >= 100) { this.prog = 100; if (mode === 'loop') dir = -1; else { this.pose(); this.anim = null; return; } }
        if (this.prog <= 0) { this.prog = 0; if (mode === 'loop') dir = 1; else { this.pose(); this.anim = null; return; } }
        this.pose(); this.anim = requestAnimationFrame(run);
      };
      this.anim = requestAnimationFrame(run);
    },
    stop() { if (this.anim) cancelAnimationFrame(this.anim); this.anim = null; },
    reset() {
      for (const id of this.moved) { const e = meshes.get(id); if (e) { e.mesh.matrixAutoUpdate = true; e.mesh.matrix.identity(); e.mesh.position.set(0, 0, 0); e.mesh.rotation.set(0, 0, 0); e.mesh.updateMatrix(); } }
      this.moved = new Set(); this.clashIds = new Set(); styleBodies();
    },
    onMove(ev) { const h = hitBodies(ev); dom.style.cursor = h ? 'pointer' : ''; },
    onClick(ev) { const h = hitBodies(ev); if (!h) return; const id = h.object.userData.bodyId, b = bodyById(id); this.lid = b && b.rides ? b.rides : id; this.prog = 0; this.setup(); },
    /* keep closed: a feature that turns the lid (and its levers and parts) shut, as the simulation shows it */
    ok() {
      const S = this.info;
      const want = !S || !S.lb.swing ? null : this.isOpen ? (dlg.get('keep') ? 'closed' : null) : (dlg.get('keepO') ? 'open' : null);
      if (!want) { endCmd(false); return null; }
      if (this.solve && !this.noted) { const r = this.solve(this.settle || 0); S.Phi = r.Phi; }
      const { out } = this.mats(want === 'closed' ? 0 : 100), mats = {};
      for (const [id, M] of out) mats[id] = Array.from(M.elements).map(x => Math.round(x * 1e9) / 1e9);
      return { id: ef ? ef.id : newId(), type: 'boxpose', state: want, lid: S.lb.id, mats };
    },
    cleanup() { this.stop(); this.scanTok = null; this.reset(); requestRender(); }
  };
  beginCmd(c); c.init();
}

/* ================= fillet / chamfer ================= */
function startEdgeMod(mode, editIndex, f) {
  const c = {
    editIndex, body: f ? f.body : null, segs: [], r: f ? f.r : (mode === 'fillet' ? 2 : 1), chain: true, timer: null, hoverSeg: null, result: null,
    hideBody: null, err: null,
    init() {
      if (!cur.bodies.length) { endCmd(false); toast('Model zatím neobsahuje žádné těleso.'); return; }
      if (f) {
        const b = bodyById(f.body);
        if (b) { const ch = chainsFor(b.polys); for (const d of f.edges) { const s = Engine.matchEdge(ch, d); if (s && !this.segs.includes(s)) this.segs.push(s); } }
      }
      openDialog({
        title: mode === 'fillet' ? 'Zaoblení' : 'Zkosení', icon: mode,
        fields: [{ k: 'sel', id: 'edges', label: 'Hrany' }, { k: 'num', id: 'r', label: mode === 'fillet' ? 'Poloměr' : 'Vzdálenost', value: this.r },
          { k: 'chk', id: 'chain', label: 'Tangentní řetěz', value: true }, { k: 'note', id: 'n' }],
        onChange: id => {
          if (id === 'r') { const v = dlg.get('r'); if (isFinite(v) && v > 0) { this.r = v; this.schedule(); } }
          if (id === 'chain') this.chain = dlg.get('chain');
        }
      });
      this.update(); this.schedule();
    },
    update() {
      clearGroup(G.overlay);
      for (const s of this.segs) G.overlay.add(segLine(s.pts, tok.accent));
      if (this.hoverSeg) for (const s of this.hoverSeg) if (!this.segs.includes(s)) G.overlay.add(segLine(s.pts, tok['accent-hover']));
      const n = this.segs.length;
      dlg.set('edges', { text: n ? `${n} ${n === 1 ? 'hrana' : n < 5 ? 'hrany' : 'hran'}` : 'Vyberte hrany', has: n > 0, active: true });
      setPrompt(n ? 'Klepnutím přidáte nebo odeberete hranu' : 'Vyberte hrany tělesa');
      requestRender();
    },
    schedule() {
      clearTimeout(this.timer);
      if (!this.segs.length) { this.hideBody = null; clearGroup(G.preview); styleBodies(); }
      if (!this.segs.length) { dlg.set('n', ''); dlg.okEnabled(false); return; }
      dlg.set('n', 'Počítám náhled…'); dlg.okEnabled(false);
      this.timer = setTimeout(() => this.compute(), 220);
    },
    compute() {
      if (cmd !== this) return;
      const b = bodyById(this.body); if (!b) return;
      const res = Engine.edgeModify(b.polys, this.segs, mode, this.r);
      clearGroup(G.preview);
      if (res.err) { this.err = res.err; dlg.set('n', '!' + res.err); dlg.okEnabled(false); this.hideBody = null; styleBodies(); return; }
      this.err = null;
      const m = meshFromPolys(res.polys, bodyMaterial()); noRay(m);
      m.material.color.copy(tok.body).lerp(tok.accent, 0.25);
      const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(K.edgeSegments(res.polys), 3));
      m.add(noRay(new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ color: tok.edge }))));
      G.preview.add(m);
      this.hideBody = this.body; styleBodies();
      dlg.set('n', ''); dlg.okEnabled(true); requestRender();
    },
    /* after Zpět / Znovu the edges are plain copies: find them again among the body's edges, so clicks keep toggling them */
    restored() {
      const b = bodyById(this.body); if (!b) { this.segs = []; return; }
      const ch = chainsFor(b.polys), out = [];
      for (const s of this.segs) { const m = Engine.matchEdge(ch, Engine.describe(s)); if (m && !out.includes(m)) out.push(m); }
      this.segs = out;
    },
    segsFor(hit) {
      const all = chainsFor(meshes.get(hit.id).polys);
      return this.chain ? all.filter(s => s.group === hit.seg.group) : [hit.seg];
    },
    onMove(ev) {
      const h = pickEdge(ev, null);
      const hs = h ? this.segsFor(h) : null;
      const same = (hs && this.hoverSeg && hs.length === this.hoverSeg.length && hs.every((s, i) => s === this.hoverSeg[i])) || (!hs && !this.hoverSeg);
      dom.style.cursor = h ? 'pointer' : '';
      if (same) return;
      this.hoverSeg = hs; this.update();
    },
    onClick(ev) {
      const h = pickEdge(ev, null);
      if (!h) return;
      if (h.id !== this.body) { this.body = h.id; this.segs = []; }
      const group = this.segsFor(h), allIn = group.every(s => this.segs.includes(s));
      if (allIn) this.segs = this.segs.filter(s => !group.includes(s)); else for (const s of group) if (!this.segs.includes(s)) this.segs.push(s);
      this.update(); this.schedule();
    },
    ok() {
      if (!this.segs.length || this.err) return null;
      return { id: f ? f.id : newId(), type: mode, body: this.body, edges: this.segs.map(Engine.describe).filter(Boolean), r: this.r };
    },
    cleanup() { clearTimeout(this.timer); this.hideBody = null; }
  };
  beginCmd(c); c.init();
}

/* ================= combine ================= */
function startCombine(editIndex, f) {
  const c = {
    editIndex, target: f ? f.target : null, tools: new Set(f ? f.tools : []), op: f ? f.op : 'join', keep: f ? !!f.keep : false, asNew: f ? !!f.asNew : false, separate: f ? !!f.separate : false, active: 'target',
    init() {
      if (cur.bodies.length < 2) { endCmd(false); toast('Kombinace potřebuje alespoň dvě tělesa.'); return; }
      if (!f && sel.size) { const ids = [...sel]; this.target = ids[0]; ids.slice(1).forEach(i => this.tools.add(i)); }
      if (this.target) this.active = 'tools';
      openDialog({
        title: 'Kombinovat', icon: 'combine',
        fields: [{ k: 'sel', id: 'target', label: 'Cílové těleso' }, { k: 'sel', id: 'tools', label: 'Nástroje' },
          { k: 'opt', id: 'op', label: 'Operace', options: [['join', 'Spojit'], ['cut', 'Vyříznout'], ['intersect', 'Průnik']], value: this.op },
          { k: 'chk', id: 'asNew', label: 'Výsledek jako nové těleso (původní tělesa zůstanou)', value: this.asNew },
          { k: 'chk', id: 'separate', label: 'Rozdělit výsledek na samostatné díly', value: this.separate },
          { k: 'chk', id: 'keep', label: 'Ponechat nástrojová tělesa', value: this.keep }],
        onSel: id => { this.active = id; this.update(); },
        onChange: id => { if (id === 'op') this.op = dlg.get('op'); if (id === 'keep') this.keep = dlg.get('keep'); if (id === 'asNew') { this.asNew = dlg.get('asNew'); this.update(); } if (id === 'separate') this.separate = dlg.get('separate'); }
      });
      this.update();
    },
    update() {
      bodyTint.clear();
      if (this.target) bodyTint.set(this.target, 'target');
      for (const t of this.tools) bodyTint.set(t, 'tool');
      const tb = this.target && bodyById(this.target);
      dlg.set('target', { text: tb ? bodyName(tb) : 'Vyberte těleso', has: !!tb, active: this.active === 'target' });
      const n = this.tools.size;
      dlg.set('tools', { text: n ? `${n} ${n === 1 ? 'těleso' : n < 5 ? 'tělesa' : 'těles'}` : 'Vyberte tělesa', has: n > 0, active: this.active === 'tools' });
      dlg.okEnabled(!!tb && n > 0); dlg.show('keep', !this.asNew);
      setPrompt(this.active === 'target' ? 'Vyberte cílové těleso' : 'Vyberte nástrojová tělesa');
      styleBodies();
    },
    onBody(id) {
      if (this.active === 'target') { this.target = id; this.tools.delete(id); this.active = 'tools'; }
      else if (id !== this.target) { if (this.tools.has(id)) this.tools.delete(id); else this.tools.add(id); }
      this.update();
    },
    onMove(ev) { const h = hitBodies(ev); dom.style.cursor = h ? 'pointer' : ''; },
    onClick(ev) { const h = hitBodies(ev); if (h) this.onBody(h.object.userData.bodyId); },
    ok() { if (!this.target || !this.tools.size) return null; return { id: f ? f.id : newId(), type: 'combine', target: this.target, tools: Array.from(this.tools), op: this.op, keep: this.keep, ...(this.asNew ? { asNew: true } : {}), ...(this.separate ? { separate: true } : {}) }; }
  };
  beginCmd(c); c.init();
}

/* ================= move ================= */
function startMove(editIndex, f, preset) {
  const pivot = new THREE.Object3D(); scene.add(pivot);
  const src = f || preset || null;
  const c = {
    editIndex, bodies: new Set(src ? src.bodies : [...sel]), t: src ? src.t.slice() : [0, 0, 0], r: src ? src.r.slice() : [0, 0, 0], copy: src ? !!src.copy : false,
    count: src && src.count ? src.count : 1, dir: src && src.dir ? src.dir : 'free', spacing: src && src.spacing ? src.spacing : 0,
    center: new V3(), size: new V3(), highlight: null,
    init() {
      if (!cur.bodies.length) { endCmd(false); toast('Model zatím neobsahuje žádné těleso.'); return; }
      this.highlight = this.bodies;
      openDialog({
        title: preset && preset.paste ? 'Vložit kopii' : 'Přesunout', icon: 'move',
        fields: [{ k: 'sel', id: 'bodies', label: 'Tělesa' }, { k: 'seg', id: 'mode', label: 'Manipulátor', options: [['translate', 'Posun'], ['rotate', 'Otočení']], value: 'translate' },
          { k: 'xyz', id: 't', label: 'Posun (mm)', value: this.t }, { k: 'xyz', id: 'r', label: 'Otočení (°)', value: this.r },
          { k: 'chk', id: 'copy', label: 'Vytvořit kopie (originál zůstane)', value: this.copy },
          { k: 'num', id: 'count', label: 'Počet kopií', unit: 'ks', value: this.count },
          { k: 'opt', id: 'dir', label: 'Směr', options: [['free', 'Podle posunu výše'], ['x', 'Podél osy X'], ['y', 'Podél osy Y'], ['z', 'Podél osy Z']], value: this.dir },
          { k: 'num', id: 'spacing', label: 'Rozestup', value: this.spacing }, { k: 'note', id: 'n' }],
        onChange: id => {
          if (id === 'mode') transform.setMode(dlg.get('mode'));
          if (id === 't') { this.t = dlg.get('t'); if (this.dir !== 'free') { this.dir = 'free'; dlg.set('dir', 'free'); } }
          if (id === 'r') this.r = dlg.get('r');
          if (id === 'copy') this.copy = dlg.get('copy');
          if (id === 'count') { const v = Math.round(dlg.get('count')); if (v >= 1) this.count = Math.min(100, v); }
          if (id === 'dir') { this.dir = dlg.get('dir'); if (this.dir !== 'free' && !(this.spacing > 0)) this.spacing = this.defaultSpacing(); this.axisToT(); }
          if (id === 'spacing') { const v = dlg.get('spacing'); if (isFinite(v)) { this.spacing = v; this.axisToT(); } }
          this.fields(); this.apply(true);
        }
      });
      transform.setMode('translate'); transform.setSpace('world');
      transform.addEventListener('objectChange', this.onGizmo);
      transform.addEventListener('dragging-changed', this.onDragChange);
      this.recenter();
    },
    defaultSpacing() { const k = 'xyz'.indexOf(this.dir); const v = k >= 0 ? this.size.getComponent(k) : this.size.x; return Math.round((v + 5) * 10) / 10; },
    axisToT() { if (this.dir === 'free') return; const k = 'xyz'.indexOf(this.dir); this.t = [0, 0, 0]; this.t[k] = this.spacing; dlg.set('t', this.t); },
    /* arrow keys: shift by a step along X / Y (PageUp / PageDown along Z) */
    nudge(v) {
      this.t = this.t.map((x, k) => Math.round((x + v[k]) * 1e4) / 1e4); dlg.set('t', this.t);
      if (this.dir !== 'free') { this.dir = 'free'; dlg.set('dir', 'free'); }
      this.fields(); this.apply(true);
    },
    fields() {
      dlg.show('count', this.copy); dlg.show('dir', this.copy); dlg.show('spacing', this.copy && this.dir !== 'free');
      const n = this.copy ? this.count * this.bodies.size : 0;
      dlg.set('n', this.copy ? (n === 1 ? 'Vznikne 1 kopie.' : n <= 4 ? `Vzniknou ${n} kopie.` : `Vznikne ${n} kopií.`) + (this.count > 1 ? ' Každá další kopie se posune o stejný krok.' : '') : '');
    },
    onGizmo: null, onDragChange: null,
    recenter() {
      const box = new THREE.Box3();
      for (const id of this.bodies) { const e = meshes.get(id); if (!e) continue; e.mesh.geometry.computeBoundingBox(); box.union(e.mesh.geometry.boundingBox); }
      if (box.isEmpty()) { transform.detach(); } else { box.getCenter(this.center); box.getSize(this.size); transform.attach(pivot); }
      const n = this.bodies.size;
      dlg.set('bodies', { text: n ? `${n} ${n === 1 ? 'těleso' : n < 5 ? 'tělesa' : 'těles'}` : 'Vyberte tělesa', has: n > 0, active: true });
      setPrompt(n ? 'Táhněte manipulátorem nebo zadejte hodnoty. Klepnutím na těleso výběr změníte.' : 'Vyberte tělesa k přesunu');
      dlg.okEnabled(n > 0);
      this.fields(); this.apply(true);
    },
    apply(fromFields) {
      if (fromFields) { pivot.position.copy(this.center).add(v3(this.t)); pivot.rotation.set(this.r[0] * D2R, this.r[1] * D2R, this.r[2] * D2R); }
      const M = new THREE.Matrix4().fromArray(Engine.eulerMatrix(this.center.toArray(), this.t, this.r));
      for (const [id, e] of meshes) {
        if (this.bodies.has(id) && !this.copy) { e.mesh.matrixAutoUpdate = false; e.mesh.matrix.copy(M); e.mesh.matrixWorldNeedsUpdate = true; }
        else { e.mesh.matrixAutoUpdate = true; e.mesh.matrix.identity(); e.mesh.updateMatrix(); }
      }
      clearGroup(G.preview);
      if (this.copy) {
        const mat = new THREE.MeshStandardMaterial({ color: tok.accent.clone(), transparent: true, opacity: 0.45, roughness: 0.5, depthWrite: false, side: THREE.DoubleSide });
        const Mk = new THREE.Matrix4();
        for (let k = 1; k <= this.count; k++) {
          Mk.premultiply(M); if (k === 1) Mk.copy(M);
          for (const id of this.bodies) {
            const e = meshes.get(id); if (!e) continue;
            const m = noRay(new THREE.Mesh(e.mesh.geometry, k === 1 ? mat : mat.clone()));
            m.userData.sharedGeo = true; m.matrixAutoUpdate = false; m.matrix.copy(Mk); m.renderOrder = 3;
            G.preview.add(m);
          }
        }
      }
      styleBodies();
    },
    onBody(id) { if (this.bodies.has(id)) this.bodies.delete(id); else this.bodies.add(id); this.recenter(); },
    onMove(ev) { const h = hitBodies(ev); dom.style.cursor = h ? 'pointer' : ''; },
    onClick(ev) { const h = hitBodies(ev); if (h) this.onBody(h.object.userData.bodyId); },
    ok() {
      if (!this.bodies.size) return null;
      const r3 = v => Math.round(v * 1000) / 1000, out = { id: f ? f.id : newId(), type: 'move', bodies: Array.from(this.bodies), t: this.t.map(r3), r: this.r.map(r3), copy: this.copy, pc: this.center.toArray().map(r3) };
      if (this.copy) { out.count = this.count; out.dir = this.dir; if (this.dir !== 'free') out.spacing = this.spacing; }
      return out;
    },
    after(out) { if (out.copy) setTimeout(() => { sel = new Set(cur.bodies.filter(b => b.from === out.id).map(b => b.id)); styleBodies(); renderBrowser(); updateInfo(); }, 600); },
    cleanup(applied) {
      transform.removeEventListener('objectChange', this.onGizmo);
      transform.removeEventListener('dragging-changed', this.onDragChange);
      transform.detach(); scene.remove(pivot);
      resetBodyMatrices(applied);
      this.highlight = null;
    }
  };
  c.onGizmo = () => {
    c.t = pivot.position.clone().sub(c.center).toArray().map(v => Math.round(v * 1000) / 1000);
    c.r = [pivot.rotation.x, pivot.rotation.y, pivot.rotation.z].map(v => Math.round(v / D2R * 100) / 100);
    if (c.dir !== 'free') { c.dir = 'free'; dlg.set('dir', 'free'); c.fields(); }
    dlg.set('t', c.t); dlg.set('r', c.r); c.apply(false);
  };
  c.onDragChange = e => { controls.enabled = !e.value; };
  beginCmd(c); c.init();
}


/* ================= face selection and direct face editing ================= */
let faceMode = false, selFace = null, hoverFace = null, selFaces = [];
/* the selected faces: several with Ctrl (Cmd) + click, selFace is the last one picked */
const faceList = () => (selFaces.length ? selFaces : selFace ? [selFace] : []);
/* describe the face under a hit: whole cylinder (hole or boss) or a connected planar patch */
function faceAtHit(h, seamsOv) {
  const { pi } = polyOfHit(h);
  return faceAtPoly(h.object.userData.bodyId, h.object.userData.polys, pi, h.point.toArray(), seamsOv);
}
function faceAtPoly(bodyId, polys, pi, at, seamsOv) {
  const poly = polys[pi];
  const smooth = !!smoothFor(polys)[pi];
  if (smooth) {
    const cyl = cylinderAt(polys, pi);
    if (cyl) return { bodyId, polys, kind: 'cyl', group: [...cyl.group], cyl };
    /* a flat side running on into a rounded corner is marked smooth too: take it as a flat face */
  }
  const cen = [0, 0, 0]; for (const v of poly.v) { cen[0] += v[0] / poly.v.length; cen[1] += v[1] / poly.v.length; cen[2] += v[2] / poly.v.length; }
  const group = K.planarFace(polys, poly.n, poly.w, cen);
  if (!group) return null;
  /* a face split by dividing lines (Rozdělit plochu): only the part under the pointer */
  const body = cur.bodies.find(b => b.id === bodyId);
  const seams = seamsOv !== undefined ? seamsOv : body && body.seams;
  const clip = seams && seams.length ? Engine.faceClip(polys, seams, poly.n, poly.w, group, at) : [];
  const cpolys = clip.length ? Engine.clipRegion(polys, group, clip) : null;
  const area = cpolys ? K.surfaceArea(cpolys) : group.reduce((s, i) => s + K.surfaceArea([polys[i]]), 0);
  const r6 = x => Math.round(x * 1e6) / 1e6;
  return { bodyId, polys, kind: 'plane', group, n: poly.n.slice(), w: poly.w, p: cen, area, ...(smooth ? { smooth: true } : {}),
    ...(cpolys ? { clip: clip.map(q => (q.poly ? { poly: q.poly.map(p => p.map(r6)), n: q.n.map(r6), ...(q.out ? { out: true } : {}) } : { m: q.m.map(r6), d: r6(q.d) })), cpolys,
      ck: clip.map(q => (q.poly ? (q.out ? 'o' : 'i') + q.poly.length + ':' + q.poly[0].map(v => v.toFixed(3)).join() : (q.d > 0 ? '+' : '-') + q.m.map(v => v.toFixed(3)).join())).join('|') } : {}) };
}
/* polygons of a selected face (only its part when the face is split) */
const facePolys = face => face.cpolys || face.group.map(i => face.polys[i]);
const faceKey = face => (face ? face.bodyId + ':' + face.kind + ':' + face.group[0] + ':' + face.group.length + ':' + (face.ck || '') : '');
function faceMesh(face, color, opacity) {
  const m = meshFromPolys(facePolys(face), new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  noRay(m); m.renderOrder = 6; return m;
}
const faceGroup = new THREE.Group(); scene.add(faceGroup);
function drawFaces() {
  clearGroup(faceGroup);
  const list = faceList(), keys = new Set(list.map(faceKey));
  if (hoverFace && !keys.has(faceKey(hoverFace))) faceGroup.add(faceMesh(hoverFace, tok['accent-hover'], 0.3));
  for (const fc of list) faceGroup.add(faceMesh(fc, tok.accent, 0.5));
  requestRender();
}
/* action bar for the selected face (works on touch screens, where there is no right click) */
let faceBarKey = '';
function syncFaceBar() {
  const bar = $('#facebar'); if (!bar) return;
  const show = faceMode && selFace && !cmd && !sk, list = faceList();
  const key = show ? list.map(faceKey).join('|') : '';
  if (key === faceBarKey) return;
  faceBarKey = key; bar.hidden = !show; document.body.classList.toggle('has-facebar', !!show); if (!show) { bar.innerHTML = ''; return; }
  const pl = selFace.kind === 'plane', acts = list.length > 1 ? multiFaceActs(list) : !pl && selFace.cyl.partial ? [['pressm', 'Posunout plochu', 'pressface']] : pl
    ? [['model', 'Modelovat', 'faceedit'], ['ext', 'Vysunout', 'extrude'], ['press', 'Posunout plochu', 'pressface'], ['split', 'Rozdělit plochu', 'splitface'], ['mergeone', 'Sloučit s…', 'mergefaces'], ['bend', 'Ohnout', 'bendface'], ['ribs', 'Žebra', 'ribs'], ['al', 'Zarovnat k…', 'center'], ['sk', 'Skica z plochy', 'sketchi'], ['esk', 'Prázdná skica', 'sketch']]
    : [['press', selFace.cyl.internal ? 'Průměr otvoru' : 'Změnit průměr', 'pressface'], ['ribs', 'Žebra', 'ribs'], ['al', 'Zarovnat k…', 'center'], ['thr', 'Závit', 'thread']];
  bar.innerHTML = `<span class="fb-t"></span><div class="fb-a">${acts.map(([k, l, ic]) => `<button class="fb-b" data-fb="${k}"><span class="ico">${svg(ic, 18)}</span>${l}</button>`).join('')}<button class="ibtn" data-fb="x" aria-label="Zrušit výběr plochy" title="Zrušit výběr plochy">${svg('close', 16)}</button></div>`;
  $('.fb-t', bar).textContent = list.length > 1 ? multiFaceText(list) : faceText(selFace);
}
/* actions for several selected faces: move them all by the same distance, or open them in a shell (one body, flat faces) */
function multiFaceActs(list) {
  const flat = list.every(f => f.kind === 'plane' && !f.smooth), one = list.every(f => f.bodyId === list[0].bodyId);
  return !one ? [] : flat ? [...(mergeable(list) ? [['merge', 'Sloučit plochy', 'mergefaces']] : []), ['model', 'Modelovat', 'faceedit'], ['pressm', 'Posunout plochy', 'pressface'], ['shellm', 'Skořepina s otevřenými plochami', 'shell']] : [['pressm', 'Posunout plochy', 'pressface']];
}
/* flat faces that can become one: pieces parted by Rozdělit plochu, or separate faces in one plane that touch */
function mergeable(list) {
  if (list.length < 2 || !list.every(f => f.kind === 'plane' && f.bodyId === list[0].bodyId)) return false;
  /* any flat faces of one body lying in (nearly) one plane: the engine checks they touch */
  const a = list[0]; return list.every(f => K.vdot(f.n, a.n) > Math.cos(2 * Math.PI / 180)) && new Set(list.map(faceKey)).size === list.length;
}
/* Sloučit plochy: a point inside each picked piece goes into the feature; the engine drops the lines that part them */
let mergePick = null;
function mergeFaces(list) {
  if (cmd || !mergeable(list)) { toast('Sloučit jde jen rovinné plochy jednoho tělesa ležící v jedné rovině – vyberte je s Ctrl (Cmd).'); return; }
  const r6 = x => Math.round(x * 1e6) / 1e6, inside = fc => { const v = facePolys(fc)[0].v; return v.reduce((s, p) => K.vadd(s, K.vmul(p, 1 / v.length)), [0, 0, 0]).map(r6); };
  const f = { id: newId(), type: 'mergefaces', body: list[0].bodyId, faces: list.map(fc => ({ p: inside(fc), n: fc.n.map(r6), w: r6(fc.w) })) };
  doc.features.splice(doc.marker, 0, f); doc.marker++;
  selFace = null; selFaces = [];
  pushHist(); saveDoc();
  refreshBusy(() => { drawFaces(); syncFaceBar(); updateInfo(); const i = doc.features.indexOf(f), e = cur.status && cur.status[i];
    toast(e ? 'Sloučit nešlo: ' + String(e.message || e) : 'Plochy jsou sloučené.'); });
}
function multiFaceText(list) {
  const n = list.length, word = n < 5 ? 'plochy' : 'ploch', area = list.reduce((t, f) => t + (f.kind === 'plane' ? f.area : 0), 0);
  const flat = list.every(f => f.kind === 'plane'), one = list.every(f => f.bodyId === list[0].bodyId);
  return `Vybrány ${n} ${word}` + (flat ? ` · celkem ${fmtc(area, 2)} mm²` : '') + (one ? '' : ' · společné úpravy jen pro plochy jednoho tělesa');
}
function startShellWith(list) {
  const r6 = x => Math.round(x * 1e6) / 1e6, r4 = x => Math.round(x * 1e4) / 1e4;
  setFaceMode(false, true); startShell();
  if (!cmd || !cmd.faces) return;
  cmd.body = list[0].bodyId; cmd.faces = list.map(f => ({ n: f.n.map(r6), w: r6(f.w), p: f.p.map(r4) }));
  cmd.update(); cmd.schedule();
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-fb]'); if (!b || !selFace) return;
  const k = b.dataset.fb, s = selFace, list = faceList();
  if (k === 'model') { setFaceMode(false, true); startFaceEdit(undefined, undefined, list.slice()); return; }
  if (k === 'merge') { mergeFaces(list.slice()); return; }
  if (k === 'mergeone') { mergePick = s; toast('Klepněte na část plochy, se kterou ji chcete sloučit.'); return; }
  if (k === 'pressm') startPressFace(undefined, undefined, list.slice());
  else if (k === 'shellm') startShellWith(list.slice());
  else if (k === 'ext') extrudeFace();
  else if (k === 'press') startPressFace();
  else if (k === 'split') startSplitFace(undefined, undefined, s);
  else if (k === 'bend') startBendFace(undefined, undefined, s);
  else if (k === 'ribs') startRibs(undefined, undefined, s);
  else if (k === 'sk') faceToSketch();
  else if (k === 'esk') enterSketch({ id: newId(), type: 'sketch', name: 'Skica ' + (doc.features.filter(x => x.type === 'sketch').length + 1), plane: facePlane(s.n, s.w, facePolys(s)), ents: [] }, null);
  else if (k === 'thr') { startThread(); if (cmd && cmd.setFace) cmd.setFace(s.bodyId, s.cyl); }
  else if (k === 'al') { setFaceMode(false, true); startCenter(undefined, undefined, { face: s }); }
  else if (k === 'x') { selFace = null; selFaces = []; drawFaces(); updateInfo(); }
  syncFaceBar();
});
function faceText(f) {
  if (f.kind === 'cyl' && f.cyl.partial) return `Zaoblená plocha (část válce) · R ${fmtc(f.cyl.r, 2)} mm · délka ${fmtc(f.cyl.len, 2)} mm`;
  if (f.kind === 'cyl') return `${f.cyl.internal ? 'Vnitřní válcová plocha (otvor)' : 'Vnější válcová plocha'} · Ø ${fmtc(f.cyl.r * 2, 2)} mm · délka ${fmtc(f.cyl.len, 2)} mm`;
  return `Rovinná plocha · ${fmtc(f.area, 2)} mm² · normála ${f.n.map(v => fmtc(v, 2)).join('; ')}`;
}
function setFaceMode(on, quiet) {
  faceMode = on; hoverFace = null;
  if (!on) selFace = null; selFaces = [];
  if (on) { sel = new Set(); styleBodies(); renderBrowser(); }
  drawFaces(); renderRibbon(); updateInfo();
  if (!quiet) toast(on ? 'Výběr ploch: klepněte na stěnu tělesa (s Ctrl přidáte další), možnosti se ukážou v liště dole.' : 'Výběr těles');
}
function faceHover(e) {
  const h = hitBodies(e), f = h ? faceAtHit(h) : null;
  const same = (a, b) => faceKey(a) === faceKey(b);
  if (!same(f, hoverFace)) { hoverFace = f; drawFaces(); }
  dom.style.cursor = f ? 'pointer' : '';
}
function faceClick(e) {
  const h = hitBodies(e), f = h ? faceAtHit(h) : null;
  /* Sloučit s…: the next piece tapped joins the selected one (touch screens have no Ctrl) */
  if (mergePick) { const a = mergePick; mergePick = null; if (f && faceKey(f) !== faceKey(a)) { mergeFaces([a, f]); return; } toast('Sloučení zrušeno.'); }
  if (e.ctrlKey || e.metaKey) {
    /* Ctrl (Cmd) + click adds the face to the selection, or takes it out again */
    if (f) { const k = faceKey(f), cur0 = faceList().slice(), i = cur0.findIndex(q => faceKey(q) === k); if (i >= 0) cur0.splice(i, 1); else cur0.push(f); selFaces = cur0; selFace = cur0[cur0.length - 1] || null; }
  } else { selFace = f; selFaces = f ? [f] : []; }
  drawFaces(); updateInfo();
  if (h && !f) toast('Tuto plochu nelze vybrat samostatně (zakřivená plocha, která není válcem).');
}
function faceContext(e) {
  const h = hitBodies(e), f = h ? faceAtHit(h) : null;
  if (f && !faceList().some(q => faceKey(q) === faceKey(f))) { selFace = f; selFaces = [f]; drawFaces(); updateInfo(); }
  if (!selFace) return;
  const list = faceList();
  if (list.length > 1) {
    showCtx(e.clientX, e.clientY + 4, multiFaceActs(list).map(([k, l]) => [l + '…', () => (k === 'pressm' ? startPressFace(undefined, undefined, list.slice()) : startShellWith(list.slice()))])
      .concat([null, ['Zrušit výběr ploch', () => { selFace = null; selFaces = []; drawFaces(); updateInfo(); }]]));
    return;
  }
  if (selFace.kind === 'cyl' && selFace.cyl.partial) {
    const one = selFace;
    showCtx(e.clientX, e.clientY + 4, [['Posunout plochu…', () => startPressFace(undefined, undefined, [one])], null, ['Zrušit výběr plochy', () => { selFace = null; selFaces = []; drawFaces(); updateInfo(); }]]);
    return;
  }
  showCtx(e.clientX, e.clientY + 4, [
    ['Modelovat plochy (E, I, G, R, S)…', () => { const l = faceList(); setFaceMode(false, true); startFaceEdit(undefined, undefined, l); }, selFace.kind !== 'plane'],
    ['Kruhové menu (Q)…', () => facePie(e.clientX, e.clientY), selFace.kind !== 'plane'],
    ['Vysunout (nové těleso, přidat nebo vyříznout)…', () => extrudeFace(), selFace.kind !== 'plane'],
    [selFace.kind === 'cyl' ? (selFace.cyl.internal ? 'Změnit průměr otvoru…' : 'Změnit průměr…') : 'Posunout plochu (vysunout / zapustit)…', () => startPressFace()],
    ['Rozdělit plochu čarou…', () => startSplitFace(undefined, undefined, selFace), selFace.kind !== 'plane'],
    ['Sloučit plochy', () => mergeFaces(faceList().slice()), !mergeable(faceList())],
    ['Ohnout plochu kolem hrany…', () => startBendFace(undefined, undefined, selFace), selFace.kind !== 'plane'],
    ['Žebra nebo drážky na ploše…', () => startRibs(undefined, undefined, selFace)],
    ['Skica z plochy (Ctrl+D)', () => faceToSketch(), selFace.kind !== 'plane'],
    ['Nová prázdná skica na ploše', () => { const s = selFace; enterSketch({ id: newId(), type: 'sketch', name: 'Skica ' + (doc.features.filter(x => x.type === 'sketch').length + 1), plane: facePlane(s.n, s.w, facePolys(s)), ents: [] }, null); }, selFace.kind !== 'plane'],
    ['Závit na této ploše…', () => { const s = selFace; startThread(); if (cmd && cmd.setFace) cmd.setFace(s.bodyId, s.cyl); }, selFace.kind !== 'cyl'],
    ['Zarovnat k jiné ploše…', () => { const s = selFace; setFaceMode(false, true); startCenter(undefined, undefined, { face: s }); }],
    null,
    ['Zrušit výběr plochy', () => { selFace = null; selFaces = []; drawFaces(); updateInfo(); }]
  ]);
}
/* Vysunout on a selected face: its outline becomes a sketch and the Extrude command opens with it */
function extrudeFace() {
  const s = selFace;
  if (!s || s.kind !== 'plane') { toast('Vysunout lze rovinnou plochu.'); return; }
  const fs = faceSketch(s);
  if (!fs) { toast('Obrys plochy se nepodařilo převést na skicu.'); return; }
  setFaceMode(false, true);
  doc.features.splice(doc.marker, 0, fs); doc.marker++; doc.vis[fs.id] = false;
  pushHist(); saveDoc();
  refreshBusy(() => startExtrude(undefined, undefined, { sketch: fs.id, tempSketch: fs.id, fromFace: true }));
}
/* copy a planar face outline into a new sketch on the same plane (circles stay circles, so their size is editable) */
function faceSketch(s) {
  const fp = facePolys(s), B = facePlane(s.n, s.w, fp), r4 = x => Math.round(x * 1e4) / 1e4;
  const ents = [];
  for (const loop of K.faceLoops(fp, fp.map((_, i) => i))) {
    let pts = loop.map(q => { const d = K.vsub(q, B.o); return [K.vdot(d, B.u), K.vdot(d, B.v)]; });
    /* drop collinear points */
    pts = pts.filter((p, i) => { const a = pts[(i - 1 + pts.length) % pts.length], b = pts[(i + 1) % pts.length]; return Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) > 1e-6; });
    if (pts.length < 3) continue;
    let cx = 0, cy = 0; pts.forEach(p => { cx += p[0] / pts.length; cy += p[1] / pts.length; });
    const rs = pts.map(p => Math.hypot(p[0] - cx, p[1] - cy)), rm = rs.reduce((a, b) => a + b, 0) / rs.length;
    if (pts.length >= 12 && rs.every(r => Math.abs(r - rm) < 0.01 * rm + 1e-3)) ents.push({ t: 'circle', x: r4(cx), y: r4(cy), r: r4(Math.max(...rs)) });
    else ents.push({ t: 'poly', pts: pts.map(p => [r4(p[0]), r4(p[1])]), closed: true });
  }
  if (!ents.length) return null;
  const n = doc.features.filter(x => x.type === 'sketch').length + 1;
  return { id: newId(), type: 'sketch', name: `Skica ${n} (z plochy)`, plane: { o: B.o.map(r4), u: B.u.map(r4), v: B.v.map(r4), n: B.n.map(r4) }, ents, orig: clone(ents) };
}
function faceToSketch() {
  const s = selFace;
  if (!s || s.kind !== 'plane') { toast('Vyberte rovinnou plochu (třeba horní stěnu válce).'); return; }
  const fs = faceSketch(s);
  if (!fs) { toast('Obrys plochy se nepodařilo převést na skicu.'); return; }
  setFaceMode(false, true);
  enterSketch(fs, null);
  sk.selEnt = 0; setSketchTool(null); renderPalette(); redrawSketch();
  toast('Obrys plochy je ve skice. Upravte rozměr v paletě, dokončete skicu a vysuňte ji (E), záporná vzdálenost vytvoří otvor.');
}
function startPressFace(editIndex, f, faces) {
  const c = {
    editIndex, face: null, body: f ? f.body : null, d: f && (f.kind === 'plane' || f.type === 'movefaces') ? f.d : 0, dia: f && f.kind === 'cyl' ? f.newR * 2 : null,
    timer: null, hideBody: null, result: null, desc: f && f.type !== 'movefaces' ? clone(f) : null, multi: null, move: false,
    init() {
      if (!cur.bodies.length) { endCmd(false); toast('Model zatím neobsahuje žádné těleso.'); return; }
      openDialog({ title: 'Upravit plochu', icon: 'pressface', fields: [{ k: 'sel', id: 'face', label: 'Plocha' }, { k: 'note', id: 'kind' },
        { k: 'num', id: 'dia', label: 'Nový průměr' }, { k: 'num', id: 'd', label: 'Posunutí', value: this.d }, { k: 'note', id: 'n' }],
        onChange: id => { if (id === 'dia') { const v = dlg.get('dia'); if (v > 0) this.dia = v; } if (id === 'd') { const v = dlg.get('d'); if (isFinite(v)) this.d = v; } this.schedule(); } });
      if (f && f.type === 'movefaces') { this.multi = clone(f.faces); this.move = true; this.desc = this.multi[0]; this.update(); this.schedule(); }
      else if (!f && faces && (faces.length > 1 || faces.some(fc => fc.kind === 'cyl' || fc.smooth))) this.useFaces(faces);
      else if (!f && selFace) this.useFace(selFace); else this.update();
    },
    /* several faces of one body: all move by the same distance. Only flat faces: one feature each, applied in turn (any
       distance); with rounded faces (cylinders or rounded corners) one 'movefaces' feature that moves them together (small
       distances such as a clearance) */
    useFaces(list) {
      const r6 = v => Math.round(v * 1e6) / 1e6, r4 = v => Math.round(v * 1e4) / 1e4;
      this.face = null; this.body = list[0].bodyId; this.move = list.some(fc => fc.kind === 'cyl' || fc.smooth);
      if (this.move && Math.abs(this.d) > 1) { this.d = -0.2; dlg.set('d', this.d); }
      this.multi = list.map(fc => (fc.kind === 'cyl' ? { kind: 'cyl', c: fc.cyl.c, ax: fc.cyl.ax, r: fc.cyl.r, len: fc.cyl.len } : { kind: 'plane', n: fc.n.map(r6), w: Math.round(fc.w * 1e5) / 1e5, p: fc.p.map(r4), ...(fc.clip ? { clip: fc.clip } : {}) }));
      this.desc = this.multi[0];
      this.update(); this.schedule();
    },
    useFace(face) {
      if ((face.kind === 'cyl' && face.cyl.partial) || face.smooth) { this.useFaces([face]); return; }
      this.multi = null; this.move = false;
      this.face = face; this.body = face.bodyId;
      if (face.kind === 'cyl') { const y = face.cyl; this.desc = { kind: 'cyl', c: y.c, ax: y.ax, r: y.r, len: y.len, internal: y.internal }; if (!(this.dia > 0)) this.dia = Math.round(y.r * 2 * 100) / 100; dlg.set('dia', this.dia); }
      else this.desc = { kind: 'plane', n: face.n.map(v => Math.round(v * 1e6) / 1e6), w: Math.round(face.w * 1e5) / 1e5, p: face.p.map(v => Math.round(v * 1e4) / 1e4), ...(face.clip ? { clip: face.clip } : {}) };
      this.update(); this.schedule();
    },
    feature() { const o = { id: f ? f.id : 'tmp', type: 'offsetface', body: this.body, ...this.desc }; if (o.kind === 'cyl') o.newR = this.dia / 2; else o.d = this.d; return o; },
    update() {
      const d = this.desc;
      dlg.set('face', { text: this.multi ? (this.move ? `${this.multi.length} ${this.multi.length === 1 ? 'plocha' : this.multi.length < 5 ? 'plochy' : 'ploch'} s navazujícími zaobleními` : `${this.multi.length} ${this.multi.length < 5 ? 'rovinné plochy' : 'rovinných ploch'}`) : d ? (d.kind === 'cyl' ? `Válcová plocha Ø${fmtc(d.r * 2, 2)}` : 'Rovinná plocha') : 'Klepněte na stěnu tělesa', has: !!d, active: true });
      dlg.set('kind', !d ? 'Vyberte vnitřní stěnu otvoru, válec nebo rovnou stěnu.' : this.move ? 'Rovné i zaoblené plochy se posunou spolu o stejnou vzdálenost (zaoblení si nechá střed). Kladné posunutí přidá materiál, záporné ubere; hodí se pro malé posunutí, např. vůli.' : d.kind === 'cyl' ? (d.internal ? 'Otvor: zadejte nový průměr, otvor se zvětší nebo zmenší.' : 'Válec: zadejte nový průměr.') : 'Kladné posunutí přidá materiál ve směru plochy, záporné ho odebere (zapustí plochu).');
      dlg.show('dia', !!d && !this.move && d.kind === 'cyl'); dlg.show('d', !!d && (this.move || d.kind === 'plane'));
      setPrompt(d ? 'Klepnutím na jinou stěnu výběr změníte' : 'Klepněte na stěnu tělesa');
      if (!d) dlg.okEnabled(false);
    },
    schedule() {
      clearTimeout(this.timer); if (!this.desc) return;
      dlg.set('n', 'Počítám náhled…'); dlg.okEnabled(false);
      this.timer = setTimeout(() => {
        if (cmd !== this) return;
        clearGroup(G.preview); this.hideBody = null; this.result = null;
        const b = bodyById(this.body);
        if (!this.d && (this.move || this.multi || this.desc.kind === 'plane')) { dlg.set('n', 'Zadejte posunutí.'); styleBodies(); requestRender(); return; }
        try {
          if (!b) throw new Error('Těleso neexistuje');
          if (this.move) this.result = Engine.moveFaces(b.polys, { faces: this.multi, d: this.d });
          else if (this.multi) { let acc = b.polys; for (const q of this.multi) acc = Engine.offsetFace(acc, { type: 'offsetface', body: this.body, ...q, d: this.d }); this.result = acc; }
          else this.result = Engine.offsetFace(b.polys, this.feature());
          const m = meshFromPolys(this.result, bodyMaterial()); noRay(m); m.material.color.copy(tok.body).lerp(tok.accent, 0.25);
          const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(K.edgeSegments(this.result), 3));
          m.add(noRay(new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ color: tok.edge }))));
          G.preview.add(m); this.hideBody = this.body;
          const dv = (K.signedVolume(this.result) - K.signedVolume(b.polys)) / 1000;
          dlg.set('n', `Objem ${dv >= 0 ? '+' : ''}${fmtc(dv, 3)} cm³`); dlg.okEnabled(true);
        } catch (e) { dlg.set('n', '!' + e.message); }
        styleBodies(); requestRender();
      }, 200);
    },
    onMove(ev) { const h = hitBodies(ev); dom.style.cursor = h ? 'pointer' : ''; },
    onClick(ev) { const h = hitBodies(ev); if (!h) return; const fc = faceAtHit(h); if (!fc) { toast('Vyberte rovnou stěnu nebo válcovou plochu.'); return; } this.dia = null; this.useFace(fc); },
    ok() {
      if (!this.result) return null;
      if (this.move) return { id: f ? f.id : newId(), type: 'movefaces', body: this.body, faces: this.multi, d: this.d };
      if (this.multi) return this.multi.map(q => ({ id: newId(), type: 'offsetface', body: this.body, ...q, d: this.d }));
      const o = this.feature(); o.id = f ? f.id : newId(); return o;
    },
    after() { selFace = null; selFaces = []; drawFaces(); },
    cleanup() { clearTimeout(this.timer); this.hideBody = null; }
  };
  beginCmd(c); c.init();
}


/* ================= Modelovat plochy: Blender-like editing of the faces of one body ================= */
/* Tools: Vytáhnout (E), Vsadit (I), Posunout (G), Otočit (R), Velikost (S). Faces are picked on the model; a handle drags
   the value (or type it). A finished step is kept as soon as the next one starts (another tool, another face, Enter); OK
   keeps them all as one step of the timeline ('faceedit' with its list of steps). */
const FE_TOOLS = { ext: ['Vytáhnout', 'Vzdálenost', 'mm'], inset: ['Vsadit', 'Šířka okraje', 'mm'], move: ['Posunout', 'Posunutí', 'mm'], rot: ['Otočit', 'Úhel', '°'], scale: ['Velikost', 'Měřítko', '×'], loop: ['Řez smyčkou', 'Počet řezů', '×'] };
const FE_KEYS = { e: 'ext', i: 'inset', g: 'move', r: 'rot', s: 'scale', l: 'loop' };
function startFaceEdit(editIndex, f, faces, tool) {
  const r6 = x => Math.round(x * 1e6) / 1e6, r4 = x => Math.round(x * 1e4) / 1e4;
  const neutral = t => (t === 'scale' || t === 'loop' ? 1 : 0);
  const c = {
    editIndex, body: f ? f.body : faces && faces.length ? faces[0].bodyId : null, ops: f ? clone(f.ops || []) : [], sel: [],
    mode: 'face', tool: tool || 'ext', ax: 'n',
    pickBody(ev) { const h = hitBodies(ev); if (!h) return false; this.body = h.object.userData.bodyId; this.hideBody = this.body; this.rebuild(); this.update(); return true; }, val: neutral(tool === 'dup' ? 'move' : tool || 'ext'), add: false, err: null, drag: null, timer: null, hideBody: null,
    init() {
      if (!cur.bodies.length) { endCmd(false); toast('Model zatím neobsahuje žádné těleso.'); return; }
      openDialog({
        title: 'Modelovat', icon: 'faceedit',
        fields: [{ k: 'seg', id: 'mode', label: 'Vybírat', options: [['face', 'Plochy'], ['edge', 'Hrany'], ['vert', 'Vrcholy']], value: 'face' },
          { k: 'sel', id: 'face', label: 'Výběr' },
          { k: 'seg', id: 'tool', label: 'Nástroj', options: Object.entries(FE_TOOLS).map(([k, v]) => [k, v[0]]), value: this.tool },
          { k: 'seg', id: 'ax', label: 'Směr', options: [['all', 'Vše'], ['n', 'Normála'], ['x', 'X'], ['y', 'Y'], ['z', 'Z']], value: this.ax },
          { k: 'num', id: 'val', label: 'Vzdálenost', value: this.val },
          { k: 'chk', id: 'add', label: 'Klepnutím přidávat do výběru', value: false },
          { k: 'btns', id: 'act', label: '', options: [['apply', 'Použít krok'], ['undo', 'Vrátit krok'], ['dup', 'Duplikovat plochu'], ['grow', 'Rozšířit výběr']] },
          { k: 'note', id: 'n' }],
        onChange: id => {
          if (id === 'mode') this.setMode(dlg.get('mode'));
          else if (id === 'tool') this.setTool(dlg.get('tool'));
          else if (id === 'ax') { this.ax = dlg.get('ax'); this.preview(); }
          else if (id === 'add') this.add = dlg.get('add');
          else if (id === 'val') { let v = dlg.get('val'); if (isFinite(v)) { if (this.tool === 'loop') { v = Math.max(1, Math.min(32, Math.round(v))); } this.val = v; this.preview(); } }
        },
        onBtn: (id, v) => {
          if (v === 'apply') { if (this.tool === 'inset' && this.sel.length && !this.pending()) this.dupFaces(); else if (!this.commit()) toast('Nejdřív nastavte hodnotu kroku (tažením za úchyt nebo číslem).'); }
          else if (v === 'dup') this.dupFaces();
          else if (v === 'undo') this.undoStep();
          else if (v === 'grow') this.grow();
          this.update();
        }
      });
      if (f) viewMarker = editIndex;
      if (!this.body && sel.size === 1) this.body = [...sel][0];
      this.hideBody = this.body;
      this.rebuild();
      if (faces && faces.length) this.sel = faces.map(fc => this.descOf(fc));
      if (this.tool === 'dup') { this.tool = 'move'; this.setTool('move', true); this.dupFaces(); }
      else this.setTool(this.tool, true);
    },
    /* the body before this step, and after the kept steps */
    base() { const b = bodyById(this.body); return b ? { polys: b.polys, seams: b.seams || [] } : null; },
    rebuild() {
      const b = this.base(); this._st = null; this.err = null;
      if (!b) return;
      try { this._st = Engine.faceEditRun(b.polys, b.seams, this.ops); }
      catch (e) { this.err = e.message; this._st = { polys: b.polys, seams: b.seams, sel: [] }; }
      this._pv = null;
    },
    restored() { this.rebuild(); },
    descOf(fc) {
      const d = { n: fc.n.map(r6), w: r6(fc.w), p: fc.p.map(r4) };
      if (fc.clip) { d.clip = fc.clip; const ip = Engine.feInner(fc.cpolys || []); if (ip) d.ip = ip.map(r4); }
      return d;
    },
    pending() { return this.tool !== 'loop' && this.sel.length && Math.abs(this.val - neutral(this.tool)) > 1e-6; },
    /* centre and direction for the handle and for turning / scaling */
    frame(st) {
      st = st || this._st; if (!st || !this.sel.length) return null;
      const pieces = [], pts = []; let n = [0, 0, 0];
      for (const d of this.sel) {
        if (d.kind === 'edge' || d.kind === 'vert') {
          /* edges and corners: their points; the normal is the mean of the faces meeting there */
          const P = d.kind === 'vert' ? [d.p] : d.pts, near = v => P.some(x => Math.hypot(v[0] - x[0], v[1] - x[1], v[2] - x[2]) < 1e-5);
          pts.push(...P); for (const q of st.polys) if (q.v.some(near)) n = K.vadd(n, K.vmul(q.n, K.surfaceArea([q]) > 0 ? 1 : 0));
          continue;
        }
        try { const R = Engine.feRegion(st.polys, d); pieces.push(...R); let a = 0; for (const q of R) a += K.surfaceArea([q]); n = K.vadd(n, K.vmul(d.n, a)); } catch (e) { /* skip */ }
      }
      if (!pieces.length && !pts.length) return null;
      const L = Math.hypot(n[0], n[1], n[2]); n = L > 1e-9 ? K.vmul(n, 1 / L) : [0, 0, 1];
      let c;
      if (pieces.length) c = Engine.feCentre(pieces);
      else { c = [0, 0, 0]; for (const x of pts) for (let k = 0; k < 3; k++) c[k] += x[k] / pts.length; }
      return { c, n, pieces, pts };
    },
    axisVec(fr) { return this.ax === 'x' ? [1, 0, 0] : this.ax === 'y' ? [0, 1, 0] : this.ax === 'z' ? [0, 0, 1] : fr.n; },
    op() {
      if (!this.pending()) return null;
      const faces = clone(this.sel), t = this.tool, v = this.val, fr = this.frame();
      if (t === 'ext') return { op: 'ext', faces, d: r4(v) };
      if (t === 'inset') return { op: 'inset', faces, t: r4(v) };
      if (!fr) return null;
      const a = this.axisVec(fr).map(r6);
      if (t === 'move') return { op: 'move', faces, v: a.map(x => r4(x * v)) };
      if (t === 'rot') return { op: 'rot', faces, ax: a, ang: r4(v), c: fr.c.map(r4) };
      return { op: 'scale', faces, s: r4(v), c: fr.c.map(r4), ...(this.ax === 'all' ? {} : { ax: a }) };
    },
    preview() {
      this._pv = null; this.err = null;
      const op = this.op();
      if (op && this._st) { try { this._pv = Engine.feStep(this._st.polys, this._st.seams, op); } catch (e) { this.err = e.message; } }
      this.update();
    },
    /* keep the step being set up; the faces it made are selected next */
    commit() {
      if (!this.pending()) return false;
      if (!this._pv) { this.preview(); if (!this._pv) { toast(this.err || 'Krok nelze použít'); return false; } }
      const op = this.op(); if (!op) return false;
      this.ops.push(op); this._st = this._pv; this._pv = null;
      this.sel = (this._st.sel || []).map(d => d.kind === 'vert' ? { kind: 'vert', p: d.p.map(r4) } : d.kind === 'edge' ? { kind: 'edge', pts: d.pts.map(p => p.map(r4)) } : ({ n: d.n.map(r6), w: r6(d.w), p: d.p.map(r4), ...(d.clip ? { clip: d.clip, ip: d.p.map(r4) } : {}), ...(d.dup ? { dup: true } : {}) }));
      this.val = neutral(this.tool); dlg.set('val', this.val);
      this.update(); return true;
    },
    /* what a tap picks: faces, edges or corners (like Blender's face / edge / vertex select) */
    setMode(m) {
      if (this.pending()) this.commit();
      this.mode = m; this.sel = []; this._pv = null; dlg.set('mode', m);
      if (m !== 'face' && ['ext', 'inset'].includes(this.tool)) this.setTool('move', true);
      this.update();
    },
    /* the edge or corner nearest the pointer, not hidden behind the body */
    pickEl(ev) {
      if (!this._shown) return null;
      const t = measureTargets(this._shown.polys), [mx, my] = evPx(ev), lim = TOUCH ? 26 : 14, cands = [];
      if (this.mode === 'vert') for (const q of t.pts) { if (q.kind !== 'v') continue; const P = toPx(q.p); if (P[2] >= 1) continue; const d = Math.hypot(P[0] - mx, P[1] - my); if (d < lim) cands.push({ d, at: q.p, el: { kind: 'vert', p: q.p.toArray().map(r4) } }); }
      else for (const ch of t.chains) {
        let best = Infinity, at = null;
        for (let i = 0; i + 1 < ch.pts.length; i++) { const A = toPx(v3(ch.pts[i])), B = toPx(v3(ch.pts[i + 1])), [d, tt] = segDist(mx, my, A, B); if (d < best) { best = d; at = v3(ch.pts[i]).lerp(v3(ch.pts[i + 1]), tt); } }
        if (ch.kind === 'circle' && ch.pts.length > 2) { const A = toPx(v3(ch.pts[ch.pts.length - 1])), B = toPx(v3(ch.pts[0])), [d, tt] = segDist(mx, my, A, B); if (d < best) { best = d; at = v3(ch.pts[ch.pts.length - 1]).lerp(v3(ch.pts[0]), tt); } }
        if (best < lim) cands.push({ d: best, at, el: { kind: 'edge', pts: (ch.kind === 'circle' && ch.pts.length > 2 ? [...ch.pts, ch.pts[0]] : ch.pts).map(p => p.map(r4)) } });
      }
      cands.sort((a, b) => a.d - b.d);
      for (const c of cands) {
        /* hidden: the body is hit before the point */
        const camPos = cam().position, dir = c.at.clone().sub(camPos), L = dir.length(); ray.set(camPos, dir.normalize());
        const h = this._mesh ? ray.intersectObject(this._mesh, false)[0] : null;
        if (!h || h.distance > L - worldPerPx(c.at) * 4) return c.el;
      }
      return null;
    },
    drawHover(el) {
      if (this._hg) { G.overlay.remove(this._hg); this._hg = null; }
      if (el) { this._hg = this.elObj(el, tok['accent-hover'] || tok.accent); G.overlay.add(this._hg); }
      requestRender();
    },
    elObj(el, color) {
      if (el.kind === 'vert') return mpts([v3(el.p)], color, 12);
      const g = new THREE.Group(), seg = []; for (let i = 0; i + 1 < el.pts.length; i++) seg.push(...el.pts[i], ...el.pts[i + 1]);
      const l = noRay(new THREE.LineSegments(lineGeo(seg), new THREE.LineBasicMaterial({ color, depthTest: false, transparent: true }))); l.renderOrder = 13; g.add(l);
      g.add(mpts([v3(el.pts[0]), v3(el.pts[el.pts.length - 1])], color, 8)); return g;
    },
    /* Duplikovat plochu (Vsadit o 0): the selected faces get their own copy; Posunout, Otočit and Velikost then move the copy
       and new walls join it to where it was, the faces around stay as they are */
    dupFaces() {
      if (this.mode !== 'face') { toast('Duplikovat jde jen plochu.'); return; }
      if (!this.sel.length) { toast('Vyberte plochu'); return; }
      if (this.pending()) this.commit();
      if (this.sel.every(d => d.dup)) { toast('Plocha už je zduplikovaná, teď ji posuňte, otočte nebo změňte velikost.'); return; }
      const op = { op: 'dup', faces: clone(this.sel) };
      try { this._st = Engine.feStep(this._st.polys, this._st.seams, op); } catch (e) { toast(e.message); return; }
      this.ops.push(op); this.sel = this._st.sel.map(d => ({ ...d, dup: true })); this._pv = null;
      if (this.tool === 'inset' || this.tool === 'loop' || this.tool === 'ext') this.setTool('move', true);
      this.update();
    },
    undoStep() {
      if (this.pending()) { this.val = neutral(this.tool); dlg.set('val', this.val); this._pv = null; return; }
      if (!this.ops.length) return;
      const op = this.ops.pop(); this.rebuild(); this.sel = clone(op.faces);
    },
    setTool(t, quiet) {
      if (t !== this.tool && this.pending()) this.commit();
      this.tool = t; this.val = neutral(t); this._pv = null;
      if (this.mode !== 'face' && (t === 'ext' || t === 'inset')) { toast('Vytáhnout a Vsadit pracují jen s plochami.'); t = 'move'; }
      if (t === 'scale' && (t !== this.tool || this.ax === 'n' || quiet)) this.ax = 'all';
      if (t !== 'scale' && this.ax === 'all') this.ax = 'n';
      dlg.set('tool', t); dlg.set('ax', this.ax); dlg.set('val', this.val);
      this._lk = ''; if (this._lg) { G.overlay.remove(this._lg); this._lg = null; }
      const [, lab, unit] = FE_TOOLS[t]; dlg.label('val', lab); const u = $('#dlg-val') && $('#dlg-val').parentElement.querySelector('.u'); if (u) u.textContent = unit;
      if (!quiet) this.update(); else this.update();
    },
    /* the flat faces next to the selected ones (sharing a side) join the selection */
    grow() {
      const st = this._st; if (!st || !this.sel.length) return;
      if (this.pending()) this.commit();
      const P = this._st.polys, keys = new Set(), have = new Set();
      for (const d of this.sel) { try { const g = K.planarFace(P, d.n, d.w, d.p) || []; g.forEach(i => have.add(i)); for (const q of Engine.feRegion(P, d)) for (const v of q.v) keys.add(K.qk(v)); } catch (e) { /* skip */ } }
      const add = [];
      P.forEach((q, i) => {
        if (have.has(i) || add.some(a => a.g.has(i))) return;
        if (q.v.filter(v => keys.has(K.qk(v))).length < 2) return;
        const cen = q.v.reduce((s, v) => K.vadd(s, K.vmul(v, 1 / q.v.length)), [0, 0, 0]), g = K.planarFace(P, q.n, q.w, cen);
        if (!g) return; add.push({ g: new Set(g), d: { n: q.n.map(r6), w: r6(q.w), p: cen.map(r4) } });
      });
      this.sel.push(...add.map(a => a.d));
    },
    /* the shown model is a mesh of its own: faces are picked on it */
    pickFace(ev) {
      if (!this._mesh) return null;
      ray.setFromCamera(evNdc(ev), cam());
      const h = ray.intersectObject(this._mesh, false)[0]; if (!h) return null;
      const fc = faceAtHit(h, this._shown.seams || []);
      return fc && fc.kind === 'plane' ? fc : null;
    },
    update() {
      clearGroup(G.preview); clearGroup(G.overlay); this._mesh = null; this._hd = null; this._lg = null; this._lk = ''; this._hg = null; this._hk = '';
      const st = this._pv || this._st; this._shown = st;
      if (st) {
        const m = meshFromPolys(st.polys, bodyMaterial()); m.material.color.copy(tok.body).lerp(tok.accent, 0.12);
        m.userData.bodyId = this.body; m.userData.polys = st.polys; this._mesh = m;
        const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(K.edgeSegments(st.polys), 3));
        m.add(noRay(new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ color: tok.edge }))));
        if (st.seams && st.seams.length) { const sa = Engine.seamSegments(st.polys, st.seams); if (sa.length) m.add(noRay(new THREE.LineSegments(lineGeo(sa), new THREE.LineBasicMaterial({ color: tok.edge })))); }
        G.preview.add(m);
        const shownSel = this._pv ? this._pv.sel : this.sel;
        for (const d of shownSel || []) { if (d.kind === 'edge' || d.kind === 'vert') { G.overlay.add(this.elObj(d, tok.orange)); continue; } try { const R = Engine.feRegion(st.polys, d); G.overlay.add(faceMesh({ polys: R, group: R.map((_, i) => i), cpolys: R }, tok.accent, 0.45)); } catch (e) { /* skip */ } }
        this.makeHandle();
      }
      const n = this.sel.length;
      const word = this.mode === 'edge' ? (n === 1 ? 'hrana' : n < 5 ? 'hrany' : 'hran') : this.mode === 'vert' ? (n === 1 ? 'vrchol' : n < 5 ? 'vrcholy' : 'vrcholů') : (n === 1 ? 'plocha' : n < 5 ? 'plochy' : 'ploch');
      dlg.set('face', { text: !this.body ? 'Klepněte na těleso' : n ? `${n} ${word}` : this.mode === 'edge' ? 'Klepněte na hranu' : this.mode === 'vert' ? 'Klepněte na vrchol' : 'Klepněte na rovinnou plochu', has: n > 0, active: true });
      for (const b of $$('#dlg-tool button')) b.disabled = this.mode !== 'face' && ['ext', 'inset'].includes(b.dataset.v);
      const axOn = ['move', 'rot', 'scale'].includes(this.tool); dlg.show('ax', axOn);
      const ab = $('#dlg-ax [data-v="all"]'); if (ab) ab.hidden = this.tool !== 'scale';
      const ns = this.ops.length + (this.pending() ? 1 : 0);
      if (this.tool === 'loop') dlg.set('n', this.err ? '!' + this.err : 'Najeďte na plochu poblíž hrany, kterou má řez křížit, a klepněte. Řez obejde těleso dokola; pak klepnutím vyberte jeho část a upravte ji.' + (this.ops.length ? ` Hotové kroky: ${this.ops.length}.` : ''));
      else dlg.set('n', this.err ? '!' + this.err : !this.body ? 'Klepněte na těleso, které chcete modelovat.' : !n ? (this.mode === 'edge' ? 'Vyberte hranu klepnutím (víc hran: Shift nebo volba níže). Hrany jde posunout, otočit nebo změnit jejich délku.' : this.mode === 'vert' ? 'Vyberte vrchol klepnutím (víc vrcholů: Shift nebo volba níže). Vrcholy jde posunout, otočit nebo přiblížit k sobě.' : 'Vyberte plochu klepnutím (víc ploch: Shift nebo volba níže).') : (this.pending() ? `Krok ${ns}: ${FE_TOOLS[this.tool][0].toLowerCase()} – další krok ho potvrdí (jiný nástroj, jiná plocha, Enter). ` : `Táhněte za úchyt nebo napište hodnotu (Enter). `) + (this.ops.length ? `Hotové kroky: ${this.ops.length}. OK je všechny použije.` : 'OK použije všechny kroky.') + (this.sel.some(d => d.dup) ? ' Zduplikovaná plocha: posunutí, otočení i velikost nechají okolní stěny beze změny.' : this.tool === 'inset' && !this.pending() && n ? ' Šířka 0 a Použít krok (Enter) plochu jen zduplikuje.' : ''));
      setPrompt(this.tool === 'loop' ? 'Klepněte na plochu poblíž hrany, kterou má řez křížit' : n ? 'Táhněte za úchyt; klávesy E, I, G, R, S, L mění nástroj, X, Y, Z směr' : 'Klepněte na plochu tělesa');
      dlg.okEnabled(this.ops.length > 0 || (this.pending() && !!this._pv));
      styleBodies(); requestRender();
    },
    /* the handle: an arrow along the direction (Vytáhnout, Posunout), a ball moving inwards (Vsadit) or outwards (Velikost),
       a ball on a ring (Otočit) */
    makeHandle() {
      if (this.tool === 'loop') return;
      const fr = this.frame(this._st); if (!fr) return;
      const c = v3(fr.c), wp = worldPerPx(c), L = wp * 70, t = this.tool, col = tok.orange;
      const mk = g => { const o = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: col, depthTest: false, transparent: true })); o.renderOrder = 14; return noRay(o); };
      const line = pts => { const l = noRay(new THREE.Line(lineGeo(pts.flatMap(p => [p.x, p.y, p.z])), new THREE.LineBasicMaterial({ color: col, depthTest: false, transparent: true }))); l.renderOrder = 13; G.overlay.add(l); };
      const s = arrowSize(c), B = Engine.basisFromPlane(fr.n, K.vdot(fr.n, fr.c));
      let tip, dir = null, kind = 'ball';
      if (t === 'ext' || t === 'move') {
        const a = v3(t === 'ext' ? fr.n : this.axisVec(fr)); dir = a; kind = 'arrow';
        tip = c.clone().addScaledVector(a, L + this.val); line([c, tip]);
        const cone = mk(new THREE.ConeGeometry(1, 2.6, 18)); cone.scale.setScalar(s); cone.quaternion.setFromUnitVectors(new V3(0, 1, 0), a); cone.position.copy(tip).addScaledVector(a, s * 1.3); G.overlay.add(cone);
        this._hd = { kind, o: c, a, base: L };
      } else if (t === 'inset' || t === 'scale') {
        const u = v3(this.ax === 'all' || t === 'inset' || this.ax === 'n' ? B.u : this.axisVec(fr));
        let r0 = 0; for (const q of fr.pieces) for (const v of q.v) r0 = Math.max(r0, K.vdot(K.vsub(v, fr.c), u.toArray()));
        for (const v of fr.pts) r0 = Math.max(r0, K.vdot(K.vsub(v, fr.c), u.toArray()));
        if (!(r0 > wp * 20)) r0 = L;
        const along = t === 'inset' ? r0 - this.val : r0 * this.val;
        tip = c.clone().addScaledVector(u, along); line([c, c.clone().addScaledVector(u, Math.max(r0, along) + wp * 20)]);
        const b = mk(new THREE.SphereGeometry(1, 16, 10)); b.scale.setScalar(s * 0.9); b.position.copy(tip); G.overlay.add(b);
        this._hd = { kind: t, o: c, a: u, r0 };
      } else {
        const a = v3(this.axisVec(fr)), tt = Math.abs(a.x) < 0.9 ? new V3(1, 0, 0) : new V3(0, 1, 0), u = new V3().crossVectors(a, tt).normalize(), w = new V3().crossVectors(a, u);
        const R = L * 1.1, ring = []; for (let k = 0; k <= 64; k++) { const q = k / 64 * Math.PI * 2; ring.push(c.clone().addScaledVector(u, Math.cos(q) * R).addScaledVector(w, Math.sin(q) * R)); }
        line(ring);
        const q = this.val * D2R; tip = c.clone().addScaledVector(u, Math.cos(q) * R).addScaledVector(w, Math.sin(q) * R);
        const b = mk(new THREE.SphereGeometry(1, 16, 10)); b.scale.setScalar(s * 0.9); b.position.copy(tip); G.overlay.add(b);
        this._hd = { kind: 'rot', o: c, a, u, w };
      }
      this._hd.tip = tip;
    },
    onDown(ev) {
      const hd = this._hd; if (!hd) return false;
      const P = toPx(hd.tip), [mx, my] = evPx(ev);
      if (Math.hypot(P[0] - mx, P[1] - my) > (TOUCH ? 30 : 18)) return false;
      controls.enabled = false;
      this.drag = { v0: this.val, t0: this.param(ev), ang0: this.angle(ev) };
      return true;
    },
    param(ev) { const hd = this._hd; return hd ? lineParam(ev, hd.o, hd.a) : null; },
    angle(ev) {
      const hd = this._hd; if (!hd || hd.kind !== 'rot') return null;
      ray.setFromCamera(evNdc(ev), cam()); const pl = new THREE.Plane().setFromNormalAndCoplanarPoint(hd.a, hd.o), x = new V3();
      if (!ray.ray.intersectPlane(pl, x)) return null; const d = x.sub(hd.o);
      return Math.atan2(d.dot(hd.w), d.dot(hd.u)) / D2R;
    },
    onDrag(ev) {
      const dr = this.drag, hd = this._hd; if (!dr || !hd) return;
      const fine = ev.shiftKey; let v = dr.v0;
      if (hd.kind === 'rot') { const a = this.angle(ev); if (a === null || dr.ang0 === null) return; let da = a - dr.ang0; while (da > 180) da -= 360; while (da < -180) da += 360; v = dr.v0 + da; if (!fine) v = Math.round(v / 5) * 5; }
      else {
        const t = this.param(ev); if (t === null || dr.t0 === null) return;
        const st = settings.gridSnap && !fine ? settings.snap : 0.01;
        if (hd.kind === 'arrow') v = Math.round((dr.v0 + t - dr.t0) / st) * st;
        else if (hd.kind === 'inset') v = Math.max(0, Math.round((dr.v0 - (t - dr.t0)) / st) * st);
        else { v = Math.max(0.05, dr.v0 + (t - dr.t0) / hd.r0); if (!fine) v = Math.round(v * 20) / 20; }
      }
      if (Math.abs(v - this.val) < 1e-9) return;
      this.val = v; dlg.set('val', v);
      const u = FE_TOOLS[this.tool][2]; showDimAt(ev, (this.tool === 'scale' ? '× ' + fmtc(v, 2) : fmtc(v, this.tool === 'rot' ? 1 : 2) + (u === 'mm' ? ' mm' : '°')));
      clearTimeout(this.timer); this.timer = setTimeout(() => { if (cmd === this) this.preview(); }, 40);
    },
    onUp() { this.drag = null; controls.enabled = true; clearTimeout(this.timer); $('#dim').hidden = true; this.preview(); },
    /* Řez smyčkou: the side of the face nearest the pointer gives the direction; the cut crosses it at the pointer
       (near its middle: in the middle; otherwise in grid steps), several cuts share it evenly */
    loopAt(ev) {
      if (!this._mesh) return null;
      ray.setFromCamera(evNdc(ev), cam());
      const h = ray.intersectObject(this._mesh, false)[0]; if (!h) return null;
      const P = this._shown.polys, { poly } = polyOfHit(h), at = h.point.toArray(), g = K.planarFace(P, poly.n, poly.w, at) || [P.indexOf(poly)];
      const [mx, my] = evPx(ev); let best = null, bd = Infinity;
      for (const loop of K.faceLoops(P, g)) for (let k = 0; k < loop.length; k++) {
        const a = loop[k], b = loop[(k + 1) % loop.length], A = toPx(v3(a)), B = toPx(v3(b)), [d] = segDist(mx, my, A, B);
        if (d < bd && Math.hypot(...K.vsub(b, a)) > 1e-4) { bd = d; best = [a, b]; }
      }
      if (!best) return null;
      const [a, b] = best, L = Math.hypot(...K.vsub(b, a)), n = K.vmul(K.vsub(b, a), 1 / L);
      const cnt = Math.max(1, Math.min(32, Math.round(this.val) || 1)); let ts;
      if (cnt > 1) ts = [...Array(cnt)].map((_, k) => (k + 1) / (cnt + 1));
      else {
        let t = Math.max(0, Math.min(1, K.vdot(K.vsub(at, a), n) / L));
        if (Math.abs(t - 0.5) * L < worldPerPx(h.point) * 12) t = 0.5;
        else if (settings.gridSnap) { const st = settings.snap; t = Math.round(t * L / st) * st / L; }
        if (t <= 1e-6 || t >= 1 - 1e-6) return null;
        ts = [t];
      }
      const ds = ts.map(t => K.vdot(n, K.vadd(a, K.vmul(K.vsub(b, a), t))));
      return { n, ds, p: at, f: { n: poly.n.slice(), w: poly.w, p: at } };
    },
    drawLoop(lp) {
      if (this._lg) { G.overlay.remove(this._lg); this._lg = null; }
      if (!lp) { requestRender(); return; }
      const P = this._shown.polys, seg = [];
      for (const d of lp.ds) {
        const ring = Engine.feLoopRing(P, lp.n, d, K.vadd(lp.p, K.vmul(lp.n, d - K.vdot(lp.n, lp.p)))); if (!ring) continue;
        for (const i of ring) {
          const v = P[i].v, cr = [];
          for (let k = 0; k < v.length; k++) { const a = v[k], b = v[(k + 1) % v.length], sa = K.vdot(lp.n, a) - d, sb = K.vdot(lp.n, b) - d; if (sa * sb < 0) { const t = sa / (sa - sb); cr.push(K.vadd(a, K.vmul(K.vsub(b, a), t))); } }
          for (let k = 0; k + 1 < cr.length; k += 2) seg.push(...cr[k], ...cr[k + 1]);
        }
      }
      const l = noRay(new THREE.LineSegments(lineGeo(seg), new THREE.LineBasicMaterial({ color: tok.orange, depthTest: false, transparent: true }))); l.renderOrder = 14;
      this._lg = l; G.overlay.add(l); requestRender();
    },
    onMove(ev) {
      if (this.tool === 'loop') { const lp = this.loopAt(ev), key = lp ? lp.n.map(x => x.toFixed(4)).join() + lp.ds.map(x => x.toFixed(4)).join() : ''; if (key !== this._lk) { this._lk = key; this.drawLoop(lp); } dom.style.cursor = lp ? 'crosshair' : ''; return; }
      const hd = this._hd; let over = false;
      if (hd) { const P = toPx(hd.tip), [mx, my] = evPx(ev); over = Math.hypot(P[0] - mx, P[1] - my) < 18; }
      if (this.mode !== 'face' && !over) { const el = this.pickEl(ev), key = el ? JSON.stringify(el) : ''; if (key !== this._hk) { this._hk = key; this.drawHover(el); } dom.style.cursor = el ? 'pointer' : ''; return; }
      if (hd) { const P = toPx(hd.tip), [mx, my] = evPx(ev); over = Math.hypot(P[0] - mx, P[1] - my) < 18; }
      dom.style.cursor = over ? 'grab' : this.pickFace(ev) ? 'pointer' : '';
    },
    onClick(ev) {
      if (!this.body || !this._st) { this.pickBody(ev); return; }
      if (this.tool === 'loop') {
        const lp = this.loopAt(ev); if (!lp || !this._st) return;
        const op = { op: 'loop', n: lp.n.map(r6), p: lp.p.map(r4), ds: lp.ds.map(r4), f: { n: lp.f.n.map(r6), w: r6(lp.f.w), p: lp.f.p.map(r4) } };
        try { this._st = Engine.feStep(this._st.polys, this._st.seams, op); this.ops.push(op); this.sel = []; this.err = null; }
        catch (e) { toast(e.message); }
        this._lk = ''; this.update(); return;
      }
      if (this.mode !== 'face') {
        if (this.pending()) this.commit();
        const el = this.pickEl(ev); if (!el) return;
        const addM = this.add || ev.shiftKey || ev.ctrlKey || ev.metaKey, key = JSON.stringify(el), i = this.sel.findIndex(x => JSON.stringify(x) === key);
        if (addM) { if (i >= 0) this.sel.splice(i, 1); else this.sel.push(el); } else this.sel = [el];
        this._pv = null; this._hk = ''; this.update(); return;
      }
      const fc = this.pickFace(ev); if (!fc) return;
      const addMode = this.add || ev.shiftKey || ev.ctrlKey || ev.metaKey;
      if (this.pending()) { this.commit(); }
      const fc2 = this.pickFace(ev); if (!fc2) { this.update(); return; }
      const d = this.descOf(fc2), gk = x => (K.planarFace(this._st.polys, x.n, x.w, x.p) || [-1])[0] + '|' + (x.clip ? JSON.stringify(x.clip) : '');
      const same = this.sel.findIndex(x => gk(x) === gk(d));
      if (addMode) { if (same >= 0) this.sel.splice(same, 1); else this.sel.push(d); }
      else this.sel = [d];
      this._pv = null; this.update();
    },
    /* the round menu inside the command: tools, keep the step, undo a step */
    onLongPress(ev) {
      const T = t => [FE_TOOLS[t][0], { ext: 'extrude', inset: 'shell', move: 'move', rot: 'rotate', scale: 'scale', loop: 'splitbody' }[t], () => { this.setTool(t); }];
      showPie(ev.clientX, ev.clientY, [T('ext'), T('inset'), T('move'), T('rot'), T('scale'), T('loop'),
        ['Použít krok', 'finish', () => { if (!this.commit()) toast('Nejdřív nastavte hodnotu kroku (tažením za úchyt nebo číslem).'); this.update(); }],
        ['Duplikovat', 'skdup', () => this.dupFaces()], ['Vrátit krok', 'undo', () => { this.undoStep(); this.update(); }]]);
    },
    /* Shift+R: the last step again on the faces selected now (same distance, angle or scale) */
    repeat() {
      const last = this.ops[this.ops.length - 1];
      if (!last || last.op === 'loop' || !this.sel.length) { toast('Není co zopakovat: nejdřív udělejte krok a vyberte plochy.'); return; }
      if (this.pending()) this.commit();
      const t = last.op;
      this.setTool(t, true);
      if (t === 'move') { const L = Math.hypot(...last.v); this.val = L; const u = last.v.map(x => x / (L || 1)); this.ax = Math.abs(u[0]) > 0.9999 ? 'x' : Math.abs(u[1]) > 0.9999 ? 'y' : Math.abs(u[2]) > 0.9999 ? 'z' : 'n'; if (this.ax !== 'n' && u[{ x: 0, y: 1, z: 2 }[this.ax]] < 0) this.val = -L; }
      else this.val = t === 'ext' ? last.d : t === 'inset' ? last.t : t === 'rot' ? last.ang : last.s;
      dlg.set('ax', this.ax); dlg.set('val', this.val); this.preview();
    },
    onKey(e) {
      const k = (e.key || '').toLowerCase();
      if (k === 'r' && e.shiftKey) { this.repeat(); return true; }
      if (k === 'd') { this.dupFaces(); return true; }
      if (k === 'q') { const lp = lastMoveEv || { clientX: innerWidth / 2, clientY: innerHeight / 2 }; this.onLongPress(lp); return true; }
      if (FE_KEYS[k]) { this.setTool(FE_KEYS[k]); return true; }
      if (['x', 'y', 'z', 'n'].includes(k) && ['move', 'rot', 'scale'].includes(this.tool)) { this.ax = this.ax === k && this.tool === 'scale' ? 'all' : k; dlg.set('ax', this.ax); this.preview(); return true; }
      if (/^[0-9.,-]$/.test(e.key) && (this.sel.length || this.tool === 'loop')) { const inp = $('#dlg-val'); if (inp) { inp.dataset.nosel = '1'; inp.focus(); inp.value = e.key; setTimeout(() => { delete inp.dataset.nosel; }, 300); inp.dispatchEvent(new Event('input', { bubbles: true })); } return true; }
      return false;
    },
    onEnter() { if (this.pending()) { this.commit(); return true; } if (this.tool === 'inset' && this.sel.length && Math.abs(this.val) < 1e-9 && !this.sel.every(d => d.dup)) { this.dupFaces(); return true; } return this.tool === 'loop' && !this.ops.length; },
    onEsc() { if (this.pending()) { this.val = neutral(this.tool); dlg.set('val', this.val); this._pv = null; this.update(); return true; } return false; },
    ok() {
      if (this.pending()) this.commit();
      if (!this.ops.length) return null;
      return { id: f ? f.id : newId(), type: 'faceedit', body: this.body, ops: this.ops };
    },
    after() { selFace = null; selFaces = []; drawFaces(); },
    cleanup() { clearTimeout(this.timer); this.hideBody = null; controls.enabled = true; }
  };
  beginCmd(c); c.init();
}

/* ================= shell (skořepina) ================= */
function startShell(editIndex, f) {
  const r6 = x => Math.round(x * 1e6) / 1e6, r4 = x => Math.round(x * 1e4) / 1e4;
  const c = {
    editIndex, body: f ? f.body : null, t: f ? f.t : 2, faces: f ? clone(f.faces || []) : [], timer: null, hideBody: null, result: null, openMeshes: [],
    init() {
      if (!cur.bodies.length) { endCmd(false); toast('Model zatím neobsahuje žádné těleso.'); return; }
      openDialog({ title: 'Skořepina', icon: 'shell', fields: [{ k: 'sel', id: 'body', label: 'Těleso' }, { k: 'num', id: 't', label: 'Tloušťka stěny', value: this.t },
        { k: 'sel', id: 'faces', label: 'Otevřené plochy' }, { k: 'btns', id: 'clear', label: '', options: [['x', 'Zrušit otevřené plochy']] }, { k: 'note', id: 'n' }],
        onChange: id => { if (id === 't') { const v = dlg.get('t'); if (v >= 0.1) this.t = v; } this.schedule(); },
        onBtn: id => { if (id === 'clear') { this.faces = []; this.update(); this.schedule(); } } });
      if (!f && sel.size === 1) this.body = [...sel][0];
      this.update(); this.schedule();
    },
    update() {
      dlg.set('body', { text: this.body ? bodyName(bodyById(this.body) || { name: '?' }) : 'Klepněte na těleso', has: !!this.body, active: !this.body });
      dlg.set('faces', { text: this.faces.length ? `${this.faces.length} ${this.faces.length === 1 ? 'plocha' : this.faces.length < 5 ? 'plochy' : 'ploch'}` : 'Žádná (uzavřená dutina)', has: this.faces.length > 0, active: !!this.body });
      setPrompt(this.body ? 'Klepnutím na rovnou stěnu ji otevřete (znovu klepnutím zavřete). Tloušťku stěny zadejte v dialogu.' : 'Klepněte na těleso, ze kterého se má udělat skořepina');
      clearGroup(G.overlay); const b = bodyById(this.body);
      if (b) for (const fd of this.faces) { const g = K.planarFace(b.polys, fd.n, fd.w, fd.p); if (g) G.overlay.add(faceMesh({ polys: b.polys, group: g }, tok.accent, 0.45)); }
      if (!this.body) dlg.okEnabled(false);
      requestRender();
    },
    feature() { return { id: f ? f.id : 'tmp', type: 'shell', body: this.body, t: this.t, faces: this.faces }; },
    schedule() {
      clearTimeout(this.timer); if (!this.body) return;
      dlg.set('n', 'Počítám náhled…'); dlg.okEnabled(false);
      this.timer = setTimeout(() => {
        if (cmd !== this) return;
        clearGroup(G.preview); this.hideBody = null; this.result = null;
        const b = bodyById(this.body);
        try {
          if (!b) throw new Error('Těleso neexistuje');
          this.result = Engine.shellBody(b.polys, this.feature());
          const m = meshFromPolys(this.result, bodyMaterial()); noRay(m); m.material.color.copy(tok.body).lerp(tok.accent, 0.25);
          m.material.transparent = true; m.material.opacity = 0.75; m.material.side = THREE.DoubleSide;
          const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(K.edgeSegments(this.result), 3));
          m.add(noRay(new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ color: tok.edge }))));
          G.preview.add(m); this.hideBody = this.body;
          const v0 = K.signedVolume(b.polys) / 1000, v1 = K.signedVolume(this.result) / 1000;
          dlg.set('n', `Objem ${fmtc(v0, 2)} → ${fmtc(v1, 2)} cm³ (${fmtc(v1 / v0 * 100, 0)} %)`); dlg.okEnabled(true);
        } catch (e) { dlg.set('n', '!' + e.message); }
        styleBodies(); requestRender();
      }, 250);
    },
    onMove(ev) { const h = hitBodies(ev); dom.style.cursor = h ? 'pointer' : ''; },
    onClick(ev) {
      ray.setFromCamera(evNdc(ev), cam());
      const h = ray.intersectObjects(pickableMeshes(), false)[0]; if (!h) return;
      const id = h.object.userData.bodyId;
      if (id !== this.body) { this.body = id; this.faces = []; this.update(); this.schedule(); return; }
      const fc = faceAtHit(h); if (!fc || fc.kind !== 'plane') { toast('Otevřít lze jen rovnou stěnu.'); return; }
      const i = this.faces.findIndex(q => K.vdot(q.n, fc.n) > 0.9999 && Math.abs(q.w - fc.w) < 1e-4 && (K.planarFace(fc.polys, q.n, q.w, q.p) || []).includes(fc.group[0]));
      if (i >= 0) this.faces.splice(i, 1); else this.faces.push({ n: fc.n.map(r6), w: r6(fc.w), p: fc.p.map(r4) });
      this.update(); this.schedule();
    },
    ok() { if (!this.result) return null; const o = this.feature(); o.id = f ? f.id : newId(); return o; },
    cleanup() { clearTimeout(this.timer); this.hideBody = null; clearGroup(G.overlay); }
  };
  beginCmd(c); c.init();
}
/* ================= hole for a bolt (díra) with an optional nut pocket ================= */
function startHole(editIndex, f) {
  const r6 = x => Math.round(x * 1e6) / 1e6, r4 = x => Math.round(x * 1e4) / 1e4;
  const sizes = Object.keys(Engine.FASTENERS).map(Number).sort((a, b) => a - b).map(d => [String(d), 'M' + fmtc(d, 1)]);
  const c = {
    editIndex, body: f ? f.body : null, n: f ? f.n : null, p: f ? f.p.slice() : null, faceCen: null,
    v: f ? { size: f.size, kind: f.kind || 'clear', through: f.through !== false, depth: f.depth || 10, cbDepth: f.cbDepth || 0, tol: f.tol || 0, nut: f.nut || 'none', nutLow: !!f.nutLow, nutTol: f.nutTol != null ? f.nutTol : 0.3, nutDepth: f.nutDepth || 5, nutDir: f.nutDir || 0 }
      : { size: 3, kind: 'clear', through: true, depth: 10, cbDepth: 0, tol: 0, nut: 'none', nutLow: false, nutTol: 0.3, nutDepth: 5, nutDir: 0 },
    tolSet: !!f, timer: null, tool: null,
    init() {
      if (!cur.bodies.length) { endCmd(false); toast('Model zatím neobsahuje žádné těleso.'); return; }
      openDialog({ title: 'Díra', icon: 'hole', fields: [{ k: 'sel', id: 'face', label: 'Místo' },
        { k: 'btns', id: 'center', label: '', options: [['c', 'Do středu plochy']] },
        { k: 'xyz', id: 'p', label: 'Střed díry', value: this.p || [0, 0, 0] },
        { k: 'opt', id: 'size', label: 'Šroub', options: sizes, value: String(this.v.size) },
        { k: 'opt', id: 'kind', label: 'Typ', options: [['clear', 'Průchozí pro šroub (ISO 273)'], ['socket', 'Zahloubení pro imbus (DIN 974)'], ['csk', 'Zápustná 90° (ISO 15065)'], ['thread', 'Se závitem']], value: this.v.kind },
        { k: 'chk', id: 'through', label: 'Skrz celé těleso', value: this.v.through },
        { k: 'num', id: 'depth', label: 'Hloubka', value: this.v.depth },
        { k: 'num', id: 'cbDepth', label: 'Hloubka zahloubení (0 = výška hlavy)', value: this.v.cbDepth },
        { k: 'num', id: 'tol', label: 'Vůle pro 3D tisk (zvětší díru)', value: this.v.tol },
        { k: 'opt', id: 'nut', label: 'Kapsa pro matici', options: [['none', 'Bez kapsy'], ['top', 'Na straně šroubu'], ['bottom', 'Na druhé straně'], ['side', 'Boční vsuvka']], value: this.v.nut },
        { k: 'chk', id: 'nutLow', label: 'Nízká matice (ISO 4035)', value: this.v.nutLow },
        { k: 'num', id: 'nutTol', label: 'Vůle kapsy', value: this.v.nutTol },
        { k: 'num', id: 'nutDepth', label: 'Hloubka matice (střed)', value: this.v.nutDepth },
        { k: 'num', id: 'nutDir', label: 'Směr vsuvky', unit: '°', value: this.v.nutDir, range: [0, 360, 15] },
        { k: 'note', id: 'n' }],
        onChange: id => {
          if (id === 'p') { const q = dlg.get('p'); if (q.every(isFinite)) this.p = q; }
          else if (id === 'size') this.v.size = parseFloat(dlg.get('size'));
          else if (id === 'kind') { this.v.kind = dlg.get('kind'); if (!this.tolSet) { this.v.tol = this.v.kind === 'thread' ? TOL_NUT : 0; dlg.set('tol', this.v.tol); } }
          else if (id === 'through' || id === 'nutLow') this.v[id] = dlg.get(id);
          else if (id === 'nut') this.v.nut = dlg.get('nut');
          else { const x = dlg.get(id); if (isFinite(x) && x >= 0) { this.v[id] = x; if (id === 'tol') this.tolSet = true; } }
          this.update(); this.schedule();
        },
        onBtn: id => { if (id === 'center' && this.faceCen) { this.p = this.faceCen.slice(); dlg.set('p', this.p); this.update(); this.schedule(); } } });
      if (!f && selFace && selFace.kind === 'plane') this.useFace(selFace, null);
      this.update(); this.schedule();
    },
    useFace(fc, at) {
      this.body = fc.bodyId; this.n = fc.n.map(r6);
      const ps = facePolys(fc); let A = 0; const cen = [0, 0, 0];
      for (const q of ps) for (let i = 1; i < q.v.length - 1; i++) { const a = K.surfaceArea([{ v: [q.v[0], q.v[i], q.v[i + 1]], n: q.n }]); A += a; for (let k = 0; k < 3; k++) cen[k] += a * (q.v[0][k] + q.v[i][k] + q.v[i + 1][k]) / 3; }
      this.faceCen = A > 0 ? cen.map(x => r4(x / A)) : fc.p.map(r4);
      this.p = (at || this.faceCen).map(r4); dlg.set('p', this.p);
    },
    update() {
      const has = !!this.n;
      dlg.set('face', { text: has ? 'Rovná stěna' : 'Klepněte na místo na rovné stěně', has, active: true });
      dlg.show('depth', !this.v.through); dlg.show('cbDepth', this.v.kind === 'socket'); dlg.show('center', !!this.faceCen);
      const nut = this.v.nut !== 'none'; dlg.show('nutLow', nut); dlg.show('nutTol', nut); dlg.show('nutDepth', this.v.nut === 'side'); dlg.show('nutDir', this.v.nut === 'side');
      setPrompt(has ? 'Klepnutím na jiné místo díru přesunete. Přesnou polohu zadáte v dialogu.' : 'Klepněte na rovnou stěnu tělesa, kde má být díra');
      if (!has) dlg.okEnabled(false);
    },
    feature() { return { id: f ? f.id : 'tmp', type: 'hole', body: this.body, n: this.n, p: this.p, ...this.v }; },
    schedule() {
      clearTimeout(this.timer); if (!this.n) return;
      dlg.set('n', 'Počítám…'); dlg.okEnabled(false);
      this.timer = setTimeout(() => {
        if (cmd !== this) return;
        clearGroup(G.preview); this.tool = null;
        try {
          this.tool = Engine.toolForHole(this.feature(), cur.bodies);
          G.preview.add(previewMesh(this.tool, 'cut'));
          const d = this.v.size, M = Engine.FASTENERS[d], k = this.v.kind;
          const dia = k === 'thread' ? `závit M${fmtc(d, 1)} × ${fmtc(M[0], 2)}` : `díra Ø ${fmtc(Engine.HOLE_CLEAR[d] + this.v.tol, 2)}` + (k === 'socket' ? `, zahloubení Ø ${fmtc(Engine.HOLE_CBORE[d] + this.v.tol, 1)}` : k === 'csk' ? `, kužel Ø ${fmtc(Engine.HOLE_CSINK[d] + this.v.tol, 1)}` : '');
          const nut = this.v.nut !== 'none' ? ` · kapsa klíč ${fmtc(M[1] + this.v.nutTol, 2)} mm` : '';
          dlg.set('n', dia + ' mm' + nut); dlg.okEnabled(true);
        } catch (e) { dlg.set('n', '!' + e.message); }
        requestRender();
      }, 200);
    },
    onMove(ev) { const h = hitBodies(ev); dom.style.cursor = h ? 'crosshair' : ''; },
    onClick(ev) {
      const h = hitBodies(ev); if (!h) return;
      const fc = faceAtHit(h); if (!fc || fc.kind !== 'plane') { toast('Díru umístěte na rovnou stěnu.'); return; }
      /* the clicked point, pulled onto the grid of the face when snapping is on */
      let at = h.point.toArray();
      if (settings.gridSnap) { const B = Engine.basisFromPlane(fc.n, fc.w), q = K.vsub(at, B.o), st = settings.snap, uu = Math.round(K.vdot(q, B.u) / st) * st, vv = Math.round(K.vdot(q, B.v) / st) * st; at = K.vadd(B.o, K.vadd(K.vmul(B.u, uu), K.vmul(B.v, vv))); }
      this.useFace(fc, at); this.update(); this.schedule();
    },
    ok() { if (!this.tool) return null; const o = this.feature(); o.id = f ? f.id : newId(); return o; },
    cleanup() { clearTimeout(this.timer); }
  };
  beginCmd(c); c.init();
}
/* axis colours of the move / rotate / scale manipulator */
const HANDLE_AXIS_COL = [0xff0000, 0x00ff00, 0x0000ff];
/* ================= bend a face about one of its edges ================= */
/* straight pieces of the outline of a (part of a) planar face, as [a, b] world points */
function faceEdgesOf(regionPolys) {
  const out = [];
  for (const loop of K.faceLoops(regionPolys, regionPolys.map((_, i) => i))) {
    const n = loop.length; if (n < 3) continue;
    const dir = (a, b) => K.vnorm(K.vsub(b, a));
    const corner = []; for (let i = 0; i < n; i++) { const a = loop[(i - 1 + n) % n], b = loop[i], c = loop[(i + 1) % n]; if (K.vdot(dir(a, b), dir(b, c)) < 1 - 1e-6) corner.push(i); }
    for (let k = 0; k < corner.length; k++) { const a = loop[corner[k]], b = loop[corner[(k + 1) % corner.length]]; if (K.vdot(K.vsub(b, a), K.vsub(b, a)) > 1e-6) out.push([a, b]); }
  }
  return out;
}
/* Žebra: ribs or grooves on a selected face (cylinder: along the axis, also twisted into a spiral, or rings; flat face:
   parallel bars at an angle) */
function startRibs(editIndex, f, face) {
  const r6 = x => Math.round(x * 1e6) / 1e6, r4 = x => Math.round(x * 1e4) / 1e4;
  const c = {
    editIndex, body: f ? f.body : null, desc: null, timer: 0, tool: null,
    v: f ? { op: f.op || 'join', dir: f.dir || 'axial', profile: f.profile || 'rect', count: f.count, width: f.width, height: f.height, twist: f.twist || 0, angle: f.angle || 0, from: f.from || 0, to: f.to === undefined ? 100 : f.to,
        grid: !!f.grid, count2: f.count2 || f.count, angle2: f.angle2 === undefined ? (f.angle || 0) + 90 : f.angle2 }
      : { op: 'join', dir: 'axial', profile: 'rect', count: 12, width: 2, height: 1.5, twist: 0, angle: 0, from: 0, to: 100, grid: false, count2: 12, angle2: 90 },
    init() {
      if (f) this.desc = f.kind === 'cyl' ? { kind: 'cyl', c: f.c, ax: f.ax, r: f.r, len: f.len, ...(f.internal ? { internal: true } : {}) } : { kind: 'plane', n: f.n, w: f.w, p: f.p, ...(f.clip ? { clip: f.clip } : {}) };
      openDialog({
        title: 'Žebra', icon: 'ribs',
        fields: [{ k: 'sel', id: 'face', label: 'Plocha' },
          { k: 'seg', id: 'op', label: 'Vytvořit', options: [['join', 'Žebra'], ['cut', 'Drážky'], ['new', 'Nové těleso']], value: this.v.op },
          { k: 'seg', id: 'dir', label: 'Směr', options: [['axial', 'Podél osy'], ['ring', 'Prstence']], value: this.v.dir },
          { k: 'seg', id: 'profile', label: 'Průřez', options: [['rect', 'Hranatý'], ['round', 'Oblý'], ['tri', 'Klínový']], value: this.v.profile },
          { k: 'num', id: 'count', label: 'Počet', unit: 'ks', value: this.v.count, range: [1, 120, 1] },
          { k: 'num', id: 'width', label: 'Šířka', value: this.v.width }, { k: 'num', id: 'height', label: 'Výška', value: this.v.height },
          { k: 'num', id: 'twist', label: 'Zkroucení (spirála)', unit: '°', value: this.v.twist, range: [-720, 720, 15] },
          { k: 'num', id: 'angle', label: 'Natočení žeber', unit: '°', value: this.v.angle, range: [-90, 90, 5] },
          { k: 'chk', id: 'grid', label: 'Mřížka (druhá řada žeber)', value: this.v.grid },
          { k: 'num', id: 'count2', label: 'Počet ve 2. směru', unit: 'ks', value: this.v.count2, range: [1, 120, 1] },
          { k: 'num', id: 'angle2', label: 'Natočení 2. směru', unit: '°', value: this.v.angle2, range: [-180, 180, 5] },
          { k: 'num', id: 'from', label: 'Od (% délky)', unit: '%', value: this.v.from, range: [0, 100, 1] }, { k: 'num', id: 'to', label: 'Do (% délky)', unit: '%', value: this.v.to, range: [0, 100, 1] },
          { k: 'note', id: 'n' }],
        onChange: id => {
          if (id === 'op' || id === 'dir' || id === 'profile') this.v[id] = dlg.get(id);
          else if (id === 'grid') this.v.grid = dlg.get('grid');
          else { const x = dlg.get(id); if (isFinite(x) && (id === 'twist' || id === 'angle' || id === 'angle2' || id === 'from' || id === 'to' || x > 0)) this.v[id] = id === 'count' || id === 'count2' ? Math.max(1, Math.round(x)) : x; }
          this.update();
        }
      });
      if (!f && face) this.useFace(face);
      this.update();
    },
    useFace(face) {
      if (face.kind === 'cyl') { if (face.cyl.partial) { toast('Žebra jdou na celou válcovou plochu nebo na rovnou plochu.'); return; } const y = face.cyl; this.desc = { kind: 'cyl', c: y.c.map(r6), ax: y.ax.map(r6), r: r6(y.r), len: r6(y.len), ...(y.internal ? { internal: true } : {}) }; }
      else this.desc = { kind: 'plane', n: face.n.map(r6), w: Math.round(face.w * 1e5) / 1e5, p: face.p.map(r4), ...(face.clip ? { clip: face.clip } : {}) };
      this.body = face.bodyId;
      if (!f && this.desc.kind === 'cyl') { const circ = 2 * Math.PI * this.desc.r; this.v.count = Math.max(3, Math.min(60, Math.round(circ / (this.v.width * 3)))); dlg.set('count', this.v.count); }
    },
    feature() { return { id: f ? f.id : 'tmp', type: 'ribs', body: this.body, ...this.desc, ...this.v }; },
    update() {
      const d = this.desc, cy = d && d.kind === 'cyl';
      dlg.set('face', { text: !d ? 'Klepněte na válcovou nebo rovnou plochu' : cy ? (d.internal ? 'Otvor' : 'Válcová plocha') + ` Ø${fmtc(d.r * 2, 2)}` : 'Rovinná plocha', has: !!d, active: !d });
      const gr = !!this.v.grid;
      dlg.show('dir', !!cy && !gr); dlg.show('twist', !!cy && (this.v.dir === 'axial' || gr)); dlg.show('angle', !!d && !cy);
      dlg.show('grid', !!d); dlg.show('count2', !!d && gr); dlg.show('angle2', !!d && gr && !cy);
      dlg.label('count', cy && gr ? 'Počet podél osy' : 'Počet'); dlg.label('count2', cy ? 'Počet prstenců' : 'Počet ve 2. směru');
      for (const id of ['from', 'to', 'from-r', 'to-r']) dlg.show(id, !!cy);
      dlg.label('height', this.v.op === 'cut' ? 'Hloubka' : 'Výška');
      setPrompt(d ? 'Upravte žebra v okně; OK je přidá' : 'Klepněte na válcovou nebo rovnou plochu tělesa');
      clearTimeout(this.timer); clearGroup(G.preview); this.tool = null; dlg.okEnabled(false);
      if (!d) { dlg.set('n', 'Vyberte plochu: na válci vzniknou žebra podél osy nebo prstence, na rovné ploše rovnoběžná žebra.'); requestRender(); return; }
      dlg.set('n', 'Počítám…');
      this.timer = setTimeout(() => {
        if (cmd !== this) return;
        const b = cur.bodies.find(x => x.id === this.body); if (!b) return;
        try {
          this.tool = Engine.ribsTool(b.polys, this.feature());
          G.preview.add(previewMesh(this.tool, this.v.op === 'cut' ? 'cut' : this.v.op === 'new' ? 'new' : 'join'));
          dlg.set('n', this.v.op === 'new' ? 'Žebra vzniknou jako samostatné těleso: můžete je deformovat (např. zkroutit) a pak spojit s tělesem přes Kombinovat › Sjednotit.' : cy && this.v.dir === 'axial' && Math.abs(this.v.twist) > 0 ? 'Žebra se kolem osy stočí do spirály.' : ''); dlg.okEnabled(true);
        } catch (e) { dlg.set('n', '!' + e.message); }
        requestRender();
      }, 150);
    },
    onMove(ev) { if (!this.desc) dom.style.cursor = hitBodies(ev) ? 'pointer' : ''; },
    onClick(ev) {
      if (this.desc && !f) return;
      const h = hitBodies(ev), fc = h ? faceAtHit(h) : null;
      if (!fc || (fc.kind !== 'plane' && fc.kind !== 'cyl')) { if (h) toast('Vyberte válcovou nebo rovnou plochu.'); return; }
      this.useFace(fc); this.update();
    },
    ok() { if (!this.tool) return null; clearTimeout(this.timer); const o = this.feature(); o.id = f ? f.id : newId(); return o; },
    after() { selFace = null; selFaces = []; hoverFace = null; }
  };
  beginCmd(c); c.init();
}
function startBendFace(editIndex, f, face) {
  const R = TOUCH ? 24 : 14, r6 = x => Math.round(x * 1e6) / 1e6, r4 = x => Math.round(x * 1e4) / 1e4;
  const c = {
    editIndex, body: f ? f.body : null, desc: f ? { n: f.n, w: f.w, p: f.p, ...(f.clip ? { clip: f.clip } : {}) } : null,
    axis: f ? { a: f.axis.a.slice(), b: f.axis.b.slice() } : null, angle: f ? f.angle : 90, radius: f ? (f.radius || 0) : 2,
    phi: f && isFinite(f.phi) ? f.phi : null, outline: [], edges: [], hoverEdge: -1, timer: null, tool: null, piv: null, gdrag: null, hmode: 'rot', onGizmo: null, onDragChange: null, onPtr: null, lastEv: null,
    init() {
      if (!cur.bodies.length) { endCmd(false); toast('Model zatím neobsahuje žádné těleso.'); return; }
      openDialog({
        title: 'Ohnout plochu', icon: 'bendface',
        fields: [{ k: 'sel', id: 'face', label: 'Plocha' }, { k: 'seg', id: 'hmode', label: 'Táhla', options: [['rot', 'Natočení'], ['move', 'Poloměr']], value: this.hmode },
          { k: 'seg', id: 'dir', label: 'Směr ohybu', options: [['0', '+X'], ['90', '+Y'], ['180', '−X'], ['270', '−Y']] },
          { k: 'num', id: 'phi', label: 'Natočení směru', unit: '°', value: 0, range: [0, 360, 1] },
          { k: 'num', id: 'angle', label: 'Úhel', unit: '°', value: this.angle, range: [1, 180, 1] },
          { k: 'num', id: 'radius', label: 'Poloměr ohybu', value: this.radius, range: [0, 20, 0.5] }, { k: 'note', id: 'n' }],
        onChange: id => {
          if (id === 'hmode') { this.hmode = dlg.get('hmode'); this.syncPiv(); return; }
          if (id === 'angle') { const v = dlg.get('angle'); if (isFinite(v) && v > 0) this.angle = Math.min(180, v); }
          if (id === 'radius') { const v = dlg.get('radius'); if (v >= 0) this.radius = v; }
          if (id === 'phi') { const v = dlg.get('phi'); if (isFinite(v)) { this.phi = ((v % 360) + 360) % 360; this.makeAxis(); } }
          if (id === 'dir') { this.phi = parseFloat(dlg.get('dir')); dlg.set('phi', this.phi); this.makeAxis(); }
          this.update();
        }
      });
      /* the same manipulator as Otočit / Přesunout, sitting on the bend axis: local X = bend axis, local Z = face normal */
      this.piv = new THREE.Object3D(); scene.add(this.piv);
      transform.addEventListener('objectChange', this.onGizmo);
      transform.addEventListener('dragging-changed', this.onDragChange);
      this.onPtr = ev => { this.lastEv = ev; }; dom.addEventListener('pointermove', this.onPtr);
      if (!f && face && face.kind === 'plane') this.useFace(face); else { this.loadOutline(); if (this.desc) { if (this.phi === null) this.phi = this.phiOfAxis(); this.labels(); } }
      this.update();
    },
    regionPolys() {
      const b = cur.bodies.find(x => x.id === this.body); if (!b || !this.desc) return null;
      const g = K.planarFace(b.polys, this.desc.n, this.desc.w, this.desc.p); if (!g) return null;
      return this.desc.clip ? Engine.clipRegion(b.polys, g, this.desc.clip) : g.map(i => b.polys[i]);
    },
    loadOutline() { const rp = this.regionPolys(); this.edges = rp ? faceEdgesOf(rp) : []; this.outline = rp ? K.faceLoops(rp, rp.map((_, i) => i)).flat() : []; },
    /* in-plane directions aligned with the world axes: U follows X (or Y on faces facing X), V = n x U */
    frame() {
      const n = this.desc.n, pick = Math.abs(n[0]) > 0.9 ? [0, 1, 0] : [1, 0, 0];
      const U = K.vnorm(K.vsub(pick, K.vmul(n, K.vdot(pick, n)))), V = K.cross(n, U);
      return { U, V };
    },
    dirOf(phi) { const { U, V } = this.frame(), a = phi * D2R; return K.vadd(K.vmul(U, Math.cos(a)), K.vmul(V, Math.sin(a))); },
    axisName(v) { const k = [0, 1, 2].reduce((m, i) => (Math.abs(v[i]) > Math.abs(v[m]) ? i : m), 0); return (v[k] >= 0 ? '+' : '−') + 'XYZ'[k]; },
    /* the four quick directions get the names of the world axes they point along */
    labels() { if (!this.desc) return; $$('#dlg-dir button').forEach(btn => { btn.textContent = this.axisName(this.dirOf(parseFloat(btn.dataset.v))); }); dlg.set('dir', String(this.phi)); dlg.set('phi', this.phi); },
    phiOfAxis() {
      if (!this.axis || !this.outline.length) return 0;
      const { U, V } = this.frame(), cen = this.outline.reduce((s2, q) => K.vadd(s2, K.vmul(q, 1 / this.outline.length)), [0, 0, 0]);
      const mid = K.vmul(K.vadd(this.axis.a, this.axis.b), 0.5), t = K.vnorm(K.vsub(this.axis.b, this.axis.a));
      let d = K.vsub(mid, cen); d = K.vsub(d, K.vmul(t, K.vdot(d, t)));
      return Math.round(((Math.atan2(K.vdot(d, V), K.vdot(d, U)) / D2R) % 360 + 360) % 360 * 100) / 100;
    },
    /* bend axis = the line across the face at its outermost point in the bend direction (a straight edge when there is one) */
    makeAxis() {
      if (!this.desc || !this.outline.length) { this.axis = null; return; }
      const dir = this.dirOf(this.phi), t = K.cross(this.desc.n, dir);
      let sMax = -Infinity; for (const q of this.outline) sMax = Math.max(sMax, K.vdot(q, dir));
      const on = this.outline.filter(q => K.vdot(q, dir) > sMax - 1e-4);
      let tMin = Infinity, tMax = -Infinity; for (const q of this.outline) { const v = K.vdot(q, t); tMin = Math.min(tMin, v); tMax = Math.max(tMax, v); }
      const P = on[0], tp = K.vdot(P, t);
      const A = K.vadd(P, K.vmul(t, tMin - tp)), B = K.vadd(P, K.vmul(t, tMax - tp));
      this.axis = K.vdot(K.vsub(B, A), K.vsub(B, A)) > 1e-8 ? { a: A.map(r4), b: B.map(r4) } : null;
    },
    useFace(fc) {
      this.body = fc.bodyId; this.desc = { n: fc.n.map(r6), w: r6(fc.w), p: fc.p.map(r4), ...(fc.clip ? { clip: fc.clip } : {}) };
      this.loadOutline();
      /* default: bend downwards on upright faces, towards +X (or +Y) on flat ones */
      const { U, V } = this.frame(), down = K.vsub([0, 0, -1], K.vmul(this.desc.n, -this.desc.n[2]));
      this.phi = K.vdot(down, down) > 0.01 ? Math.round(((Math.atan2(K.vdot(down, V), K.vdot(down, U)) / D2R) % 360 + 360) % 360) : 0;
      this.makeAxis(); this.labels();
    },
    /* bend geometry for the handles: axis point O, axis k, r0 from the axis towards the face, face normal n, radius of the face centre */
    geo() {
      if (!this.desc || !this.axis || !this.outline.length) return null;
      const dir = v3(this.dirOf(this.phi)), r0 = dir.clone().negate(), n = v3(this.desc.n).normalize();
      const a = v3(this.axis.a), b = v3(this.axis.b), k = b.clone().sub(a).normalize(), mid = a.clone().add(b).multiplyScalar(0.5);
      const O = mid.clone().addScaledVector(dir, this.radius);
      const cen = this.outline.reduce((s2, q) => s2.add(v3(q)), new V3()).multiplyScalar(1 / this.outline.length);
      const rho = Math.max(1, cen.clone().sub(O).dot(r0));
      return { dir, r0, n, k, mid, O, rho };
    },
    faceCen() { return this.outline.reduce((s2, q) => s2.add(v3(q)), new V3()).multiplyScalar(1 / Math.max(1, this.outline.length)); },
    /* Natočení: ring about the bend axis = angle, ring about the face normal = direction; Poloměr: arrow away from the face */
    syncPiv() {
      const g = this.geo();
      if (!g) { transform.detach(); requestRender(); return; }
      if (this.gdrag) return;
      /* right-handed frame with local Y = the direction in which the radius grows (so the arrow points the right way) */
      const X = g.dir.clone().cross(g.n).normalize();
      this.piv.position.copy(g.O);
      this.piv.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, g.dir.clone(), g.n));
      this.piv.scale.set(1, 1, 1);
      transform.setMode(this.hmode === 'rot' ? 'rotate' : 'translate'); transform.setSpace('local');
      if (this.hmode === 'rot') { transform.showX = true; transform.showY = false; transform.showZ = true; }
      else { transform.showX = false; transform.showY = true; transform.showZ = false; }
      if (transform.object !== this.piv) transform.attach(this.piv);
      requestRender();
    },
    fromGizmo() {
      const d = this.gdrag; if (!d) return;
      if (d.mode === 'rot') {
        /* rotation since the drag started, in the manipulator's own axes */
        const q = d.q0.clone().invert().multiply(this.piv.quaternion), w = Math.max(-1, Math.min(1, q.w)), th = 2 * Math.acos(w), sn = Math.sqrt(1 - w * w);
        const ax = sn > 1e-6 ? new V3(q.x / sn, q.y / sn, q.z / sn) : new V3(), deg = th / D2R;
        if (Math.abs(ax.x) >= Math.abs(ax.z)) {
          const a = Math.max(1, Math.min(180, Math.round(d.angle + deg * Math.sign(ax.x) * d.sx)));
          if (a !== this.angle) { this.angle = a; dlg.set('angle', a); }
          showDimAt(this.lastEv, `Úhel ${fmtc(this.angle, 0)}°`);
        } else {
          const p = ((Math.round(d.phi + deg * Math.sign(ax.z)) % 360) + 360) % 360;
          if (p !== this.phi) { this.phi = p; dlg.set('phi', p); dlg.set('dir', String(p)); this.makeAxis(); }
          showDimAt(this.lastEv, `Směr ${this.axisName(this.dirOf(this.phi))} · ${fmtc(this.phi, 0)}°`);
        }
      } else {
        const g = this.geo(); if (!g) return;
        const st = settings.gridSnap ? 0.5 : 0.1, r = Math.max(0, Math.round(this.piv.position.clone().sub(g.mid).dot(g.dir) / st) * st);
        if (Math.abs(r - this.radius) > 1e-9) { this.radius = Math.round(r * 1000) / 1000; dlg.set('radius', this.radius); }
        showDimAt(this.lastEv, `Poloměr ohybu ${fmtc(this.radius, 2)} mm`);
      }
      this.update();
    },
    feature() { return { id: f ? f.id : 'tmp', type: 'bendface', body: this.body, ...this.desc, axis: this.axis, phi: this.phi, angle: this.angle, radius: this.radius }; },
    curved() {
      if (!this.axis) return false;
      const L = Math.hypot(...[0, 1, 2].map(k => this.axis.b[k] - this.axis.a[k]));
      const on = this.edges.some(([a, b2]) => { const l = Math.hypot(...[0, 1, 2].map(k => b2[k] - a[k])); return l > 0.6 * L && [a, b2].every(q => { const d = K.vsub(q, this.axis.a), t = K.vnorm(K.vsub(this.axis.b, this.axis.a)), pp = K.vsub(d, K.vmul(t, K.vdot(d, t))); return K.vdot(pp, pp) < 1e-6; }); });
      return !on;
    },
    update() {
      clearGroup(G.overlay);
      const has = !!this.desc;
      dlg.set('face', { text: has ? 'Rovinná plocha' : 'Klepněte na rovinnou plochu', has, active: !has });
      ['dir', 'phi'].forEach(id => dlg.show(id, has));
      setPrompt(!has ? 'Klepněte na rovinnou plochu, kterou chcete ohnout' : 'Táhly natočíte úhel a směr ohybu (přepínač Táhla: Poloměr), směr jde zvolit i tlačítky nebo klepnutím na hranu');
      if (has) {
        const rp = this.regionPolys(); if (rp && rp.length) G.overlay.add(faceOverlay(rp, planeKey(rp[0]), tok.accent, 0.2));
        if (this.hoverEdge >= 0 && this.edges[this.hoverEdge]) { const [a, b2] = this.edges[this.hoverEdge]; const l = noRay(new THREE.LineSegments(lineGeo([...a, ...b2]), new THREE.LineBasicMaterial({ color: tok.accent, depthTest: false, transparent: true }))); l.renderOrder = 12; G.overlay.add(l); }
        if (this.axis) {
          const l = noRay(new THREE.LineSegments(lineGeo([...this.axis.a, ...this.axis.b]), new THREE.LineBasicMaterial({ color: tok.orange, depthTest: false, transparent: true }))); l.renderOrder = 13; G.overlay.add(l);
          G.overlay.add(mpts([v3(this.axis.a), v3(this.axis.b)], tok.orange, 8));
        }
      }
      this.schedule();
      this.syncPiv();
    },
    schedule() {
      clearTimeout(this.timer); clearGroup(G.preview); this.tool = null;
      if (!this.desc || !this.axis) { dlg.set('n', this.desc ? 'Směr ohybu se nepodařilo určit.' : 'Vyberte rovinnou stěnu tělesa, třeba čelo hranolu nebo podstavu válce.'); dlg.okEnabled(false); requestRender(); return; }
      dlg.set('n', 'Počítám náhled…'); dlg.okEnabled(false);
      this.timer = setTimeout(() => {
        if (cmd !== this) return;
        try {
          const b = cur.bodies.find(x => x.id === this.body);
          this.tool = Engine.bendFaceTool(b.polys, this.feature());
          G.preview.add(previewMesh(this.tool, 'join'));
          dlg.set('n', this.curved() && this.radius < 1 ? 'Malý poloměr ohybu: u zaoblené plochy se ohyb na vnitřní straně zúží až do jednoho bodu (vypadá jako spoj). Pro plynulý ohyb zadejte alespoň 1 až 2 mm.' : 'Plocha se ohne kolem oranžové osy směrem, který jste zvolili. Koncovou plochu pak vysunete pod úhlem (režim Plochy › Vysunout).'); dlg.okEnabled(true);
        } catch (e) { dlg.set('n', '!' + e.message); }
        requestRender();
      }, this.dragging ? 60 : 150);
    },
    edgeAt(ev) {
      const [mx, my] = evPx(ev); let best = -1, bd = R;
      this.edges.forEach(([a, b2], i) => { const pa = toPx(v3(a)), pb = toPx(v3(b2)); if (pa[2] >= 1 || pb[2] >= 1) return; const [d] = segDist(mx, my, pa, pb); if (d < bd) { bd = d; best = i; } });
      return best;
    },
    onMove(ev) {
      if (transform.axis) { dom.style.cursor = 'grab'; return; }
      if (!this.desc) { dom.style.cursor = hitBodies(ev) ? 'pointer' : ''; return; }
      const i = this.edgeAt(ev); dom.style.cursor = i >= 0 || hitBodies(ev) ? 'pointer' : '';
      if (i !== this.hoverEdge) { this.hoverEdge = i; this.update(); }
    },
    onClick(ev) {
      if (transform.axis) return;
      if (this.desc) {
        const i = this.edgeAt(ev);
        if (i >= 0) {
          /* a tapped edge sets the direction perpendicular to it, away from the face */
          const [a, b2] = this.edges[i], t = K.vnorm(K.vsub(b2, a)), { U, V } = this.frame();
          let d = K.cross(t, this.desc.n);
          const cen = this.outline.reduce((s2, q) => K.vadd(s2, K.vmul(q, 1 / this.outline.length)), [0, 0, 0]);
          if (K.vdot(d, K.vsub(K.vmul(K.vadd(a, b2), 0.5), cen)) < 0) d = K.vmul(d, -1);
          this.phi = Math.round(((Math.atan2(K.vdot(d, V), K.vdot(d, U)) / D2R) % 360 + 360) % 360 * 100) / 100;
          dlg.set('phi', this.phi); dlg.set('dir', String(this.phi)); this.makeAxis(); this.update(); return;
        }
      }
      const h = hitBodies(ev), fc = h ? faceAtHit(h) : null;
      if (!fc) return;
      if (fc.kind !== 'plane') { toast('Ohnout lze jen rovinnou plochu.'); return; }
      this.useFace(fc); this.update();
    },
    ok() {
      /* Enter in a field confirms before the delayed preview has run: check the bend right away */
      if (!this.tool && this.desc && this.axis) { try { const b = cur.bodies.find(x => x.id === this.body); this.tool = Engine.bendFaceTool(b.polys, this.feature()); } catch (e) { dlg.set('n', '!' + e.message); return null; } }
      if (!this.tool) return null; const o = this.feature(); o.id = f ? f.id : newId(); return o;
    },
    after() { selFace = null; selFaces = []; hoverFace = null; setTimeout(() => toast('Ohyb je hotový. Koncovou plochu vysunete v režimu Plochy: klepněte na ni a zvolte Vysunout.'), 700); },
    cleanup() {
      clearTimeout(this.timer);
      transform.removeEventListener('objectChange', this.onGizmo); transform.removeEventListener('dragging-changed', this.onDragChange); dom.removeEventListener('pointermove', this.onPtr);
      transform.detach(); scene.remove(this.piv); transform.setMode('translate'); transform.setSpace('world'); transform.showX = transform.showY = transform.showZ = true;
      controls.enabled = true; $('#dim').hidden = true;
    }
  };
  c.onGizmo = () => { if (c.gdrag) c.fromGizmo(); };
  c.onDragChange = e => {
    controls.enabled = !e.value;
    if (e.value) {
      const g = c.geo(), Y = g ? g.dir.clone() : new V3();
      /* +rotation about local X turns local Y towards Z: that opens the bend when Y points from the axis to the face */
      c.gdrag = { mode: c.hmode, q0: c.piv.quaternion.clone(), angle: c.angle, phi: c.phi, sx: g && Y.dot(g.r0) >= 0 ? 1 : -1 };
    } else { c.gdrag = null; $('#dim').hidden = true; c.syncPiv(); c.update(); }
  };
  beginCmd(c); c.init();
}

/* ================= split bodies with a plane ================= */
const SPLIT_PLANES = { XY: [0, 0, 1], XZ: [0, 1, 0], YZ: [1, 0, 0] };
function startSplitBody(editIndex, f) {
  const r3 = x => Math.round(x * 1000) / 1000, r6 = x => Math.round(x * 1e6) / 1e6;
  const c = {
    editIndex, bodies: new Set(f ? (f.bodies || []) : [...sel]), mode: f ? (f.mode || 'XY') : 'XY', off: f ? (Number(f.offset) || 0) : null,
    faceN: f && f.mode === 'face' ? (f.fn || f.n).slice() : null, faceW: f && f.mode === 'face' ? (f.fw !== undefined ? Number(f.fw) : Number(f.w) - (Number(f.offset) || 0)) : 0,
    tilt: f && f.tilt ? f.tilt.slice() : [0, 0], shift: f && f.shift ? f.shift.slice() : [0, 0], size: f && f.size ? Number(f.size) : null,
    /* P: the cutting plane's pivot point (it lies on the plane; tilting turns the plane about it, the sliders move it along the
       plane's own normal and axes). Not stored in older documents: worked out from the offset and shift the first time. */
    P: f && f.pp ? f.pp.slice() : null,
    keep: f ? (f.keep || 'both') : 'both', pick: 'bodies', timer: null, ok_: false, hideBodies: new Set(), highlight: new Set(), piv: null, gdrag: null, hmode: 'move',
    ids() { return [...this.bodies].filter(id => meshes.has(id)); },
    /* bounding box of the selection, cached (the handles ask for it every frame) */
    bb() {
      const ids = this.ids(), key = ids.join();
      if (this._bbKey !== key || this._bbCur !== cur) { this._bbKey = key; this._bbCur = cur; this._bb = ids.length ? K.bbox(cur.bodies.filter(b => ids.includes(b.id)).flatMap(b => b.polys)) : null; }
      return this._bb;
    },
    /* size of a cutting face that covers the whole selection (and more); a bigger value cuts straight through everything */
    /* half size of the square drawn for the cutting face; a full cut is drawn only a little larger than the selection so its handles stay in view */
    visH() { const bb = this.bb(), d = bb ? Math.hypot(bb.max[0] - bb.min[0], bb.max[1] - bb.min[1], bb.max[2] - bb.min[2]) : 50; return Math.min(Math.min(this.size, this.fullSize()) / 2, d * 0.4 + 2); },
    fullSize() { const bb = this.bb(); return bb ? Math.ceil(Math.hypot(bb.max[0] - bb.min[0], bb.max[1] - bb.min[1], bb.max[2] - bb.min[2]) * 1.3 + 4) : 100; },
    init() {
      if (!cur.bodies.length) { endCmd(false); toast('Model zatím neobsahuje žádné těleso.'); return; }
      if (this.off === null) this.off = this.centerOff();
      if (this.size === null) this.size = this.fullSize();
      /* the same manipulator as Přesunout / Otočit / Měřítko, attached to the cutting face (its local Z = the face normal) */
      this.piv = new THREE.Object3D(); scene.add(this.piv);
      transform.setSpace('local');
      transform.addEventListener('objectChange', this.onGizmo);
      transform.addEventListener('dragging-changed', this.onDragChange);
      this.onPtr = ev => { this.lastEv = ev; }; dom.addEventListener('pointermove', this.onPtr);
      openDialog({
        title: 'Rozříznout', icon: 'splitbody',
        fields: [{ k: 'sel', id: 'bodies', label: 'Tělesa' },
          { k: 'opt', id: 'mode', label: 'Řezná rovina', options: [['XY', 'Rovina XY (vodorovně)'], ['XZ', 'Rovina XZ (zepředu)'], ['YZ', 'Rovina YZ (zboku)'], ['face', 'Rovina plochy tělesa']], value: this.mode },
          { k: 'sel', id: 'plane', label: 'Plocha' },
          { k: 'seg', id: 'hmode', label: 'Táhla', options: [['move', 'Posun'], ['rot', 'Natočení'], ['scale', 'Velikost']], value: this.hmode },
          { k: 'num', id: 'off', label: 'Posun roviny', value: this.off, range: [-100, 100, 0.5] },
          { k: 'num', id: 'ta', label: 'Natočení kolem X', unit: '°', value: this.tilt[0], range: [-90, 90, 1] },
          { k: 'num', id: 'tb', label: 'Natočení kolem Y', unit: '°', value: this.tilt[1], range: [-90, 90, 1] },
          { k: 'num', id: 'size', label: 'Velikost řezné plochy', value: this.size, range: [1, 100, 1] },
          { k: 'num', id: 'su', label: 'Posun plochy X', value: this.shift[0], range: [-50, 50, 0.5] },
          { k: 'num', id: 'sv', label: 'Posun plochy Y', value: this.shift[1], range: [-50, 50, 0.5] },
          { k: 'seg', id: 'keep', label: 'Ponechat', options: [['both', 'Obě části'], ['pos', 'Nad rovinou'], ['neg', 'Pod rovinou']], value: this.keep },
          { k: 'note', id: 'n' }],
        onSel: id => { this.pick = id; this.update(); },
        onChange: id => {
          const num = (k, fn) => { const v = dlg.get(k); if (isFinite(v)) fn(v); };
          if (id === 'mode') { this.mode = dlg.get('mode'); if (this.mode === 'face') { if (!this.faceN) this.pick = 'plane'; this.off = 0; } else this.off = this.centerOff(); dlg.set('off', this.off); this.P = null; this.ranges(); }
          /* the sliders work in the plane as it is now (also after turning it with the manipulator): the offset moves it along its
             own normal, the shifts along its own axes */
          if (id === 'off') num('off', v => { const pl = this.plane(); if (pl) this.P = K.vadd(pl.P, K.vmul(pl.n, v - this.offOf(pl))); this.off = v; });
          if (id === 'ta') num('ta', v => { this.pin(); this.tilt[0] = Math.max(-90, Math.min(90, v)); });
          if (id === 'tb') num('tb', v => { this.pin(); this.tilt[1] = Math.max(-90, Math.min(90, v)); });
          if (id === 'size') num('size', v => { if (v > 0) this.size = v; });
          if (id === 'su') num('su', v => { const pl = this.plane(); if (pl) this.P = K.vadd(pl.P, K.vmul(pl.U, v - this.shift[0])); this.shift[0] = v; });
          if (id === 'sv') num('sv', v => { const pl = this.plane(); if (pl) this.P = K.vadd(pl.P, K.vmul(pl.V, v - this.shift[1])); this.shift[1] = v; });
          if (id === 'ta' || id === 'tb') { const pl = this.plane(); if (pl) { this.off = Math.round(this.offOf(pl) * 1000) / 1000; dlg.set('off', this.off); } this.ranges(); }
          if (id === 'keep') this.keep = dlg.get('keep');
          if (id === 'hmode') { this.hmode = dlg.get('hmode'); this.syncPiv(); return; }
          this.update();
        }
      });
      this.ranges();
      this.update();
    },
    /* the base plane before tilting: principal plane, or the plane of the picked face */
    base() {
      if (this.mode === 'face') return this.faceN ? { n: this.faceN, w: this.faceW + this.off } : null;
      return { n: SPLIT_PLANES[this.mode], w: this.off };
    },
    axisName(v) { const k = [0, 1, 2].reduce((m, i) => (Math.abs(v[i]) > Math.abs(v[m]) ? i : m), 0); return 'XYZ'[k]; },
    /* slider ranges and labels follow the selection and the plane */
    ranges() {
      const bb = this.bb(), b0 = this.base(), set = (id, lo, hi) => { const r = $('#dlg-' + id + '-r'); if (r) { r.min = String(lo); r.max = String(hi); } };
      const lbl = (id, t) => { const l = $(`#dialog label[for="dlg-${id}"]`); if (l) l.textContent = t; };
      if (bb && b0) {
        let lo = Infinity, hi = -Infinity;
        const nn = (this.plane() || b0).n; for (const x of [bb.min[0], bb.max[0]]) for (const y of [bb.min[1], bb.max[1]]) for (const z of [bb.min[2], bb.max[2]]) { const t = K.vdot(nn, [x, y, z]) - (this.mode === 'face' ? this.faceW : 0); lo = Math.min(lo, t); hi = Math.max(hi, t); }
        set('off', Math.floor(lo - 1), Math.ceil(hi + 1));
        const F = this.fullSize(); set('size', 1, F); set('su', -Math.ceil(F / 2), Math.ceil(F / 2)); set('sv', -Math.ceil(F / 2), Math.ceil(F / 2));
        const B = Engine.basisFromPlane(b0.n, b0.w);
        lbl('ta', 'Natočení kolem ' + this.axisName(B.u)); lbl('tb', 'Natočení kolem ' + this.axisName(B.v));
        lbl('su', 'Posun plochy ' + this.axisName(B.u)); lbl('sv', 'Posun plochy ' + this.axisName(B.v));
      }
    },
    /* the pivot from the offset and the shift (how older documents stored the plane): the selection's centre dropped onto the
       base plane, then shifted along the base plane's axes */
    oldP() {
      const b0 = this.base(), bb = this.bb(); if (!b0) return [0, 0, 0];
      const B = Engine.basisFromPlane(b0.n, b0.w), cc = bb ? [0, 1, 2].map(k => (bb.min[k] + bb.max[k]) / 2) : B.o;
      return K.vadd(K.vsub(cc, K.vmul(b0.n, K.vdot(b0.n, cc) - b0.w)), K.vadd(K.vmul(B.u, this.shift[0]), K.vmul(B.v, this.shift[1])));
    },
    pin() { if (!this.P) this.P = this.oldP(); },
    /* the offset shown: the plane's distance along its own normal (from the picked face's plane in face mode) */
    offOf(pl) { return K.vdot(pl.n, pl.P) - (this.mode === 'face' ? this.faceW : 0); },
    centerOff() {
      const n = SPLIT_PLANES[this.mode] || [0, 0, 1], bb = this.bb(); if (!bb) return 0;
      const k = n.indexOf(1);
      return r3((bb.min[k] + bb.max[k]) / 2);
    },
    /* final cutting plane: base plane through the selection centre (+ shift in the plane), tilted about its two in-plane axes */
    plane() {
      const b0 = this.base(); if (!b0) return null;
      const B = Engine.basisFromPlane(b0.n, b0.w), P = this.P || this.oldP();
      const rot = (v, ax, a) => { const c2 = Math.cos(a), s2 = Math.sin(a); return K.vadd(K.vadd(K.vmul(v, c2), K.vmul(K.cross(ax, v), s2)), K.vmul(ax, K.vdot(ax, v) * (1 - c2))); };
      const ta = this.tilt[0] * D2R, tb = this.tilt[1] * D2R;
      let n = rot(b0.n, B.u, ta), U = B.u, V = rot(B.v, B.u, ta);
      n = rot(n, V, tb); U = rot(U, V, tb);
      n = K.vnorm(n); U = K.vnorm(U); V = K.vnorm(K.cross(n, U));
      const full = this.size >= this.fullSize() - 1e-6;
      return { n, w: K.vdot(n, P), P, U, V, rect: full ? null : { c: P.map(r6), u: U.map(r6), v: V.map(r6), size: this.size } };
    },
    update() {
      const ids = this.ids(), pl = this.plane();
      this.highlight = new Set(ids);
      dlg.set('bodies', { ...bodySelText(new Set(ids)), active: this.pick === 'bodies' });
      dlg.show('plane', this.mode === 'face');
      dlg.set('plane', { text: this.faceN ? 'Rovinná plocha' : 'Klepněte na rovinnou plochu', has: !!this.faceN, active: this.pick === 'plane' });
      const limited = pl && !!pl.rect; dlg.show('su', limited); dlg.show('sv', limited);
      setPrompt(this.pick === 'plane' ? 'Klepněte na rovinnou plochu, jejíž rovina těleso rozřízne' : ids.length ? 'Táhly posuňte, natočte nebo zmenšete řeznou plochu; klepnutím na tělesa změníte výběr' : 'Klepnutím na tělesa vyberte, co rozříznout');
      clearGroup(G.overlay);
      if (pl && ids.length) {
        /* the cutting face as a translucent square (its real size when it is limited) */
        const H = this.visH(), P = (x, y) => K.vadd(pl.P, K.vadd(K.vmul(pl.U, x), K.vmul(pl.V, y)));
        const q = [P(-H, -H), P(H, -H), P(H, H), P(-H, H)];
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]], 3));
        const m = noRay(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: tok.orange, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false })));
        m.renderOrder = 4; G.overlay.add(m);
        G.overlay.add(noRay(new THREE.LineLoop(lineGeo([...q[0], ...q[1], ...q[2], ...q[3]]), new THREE.LineBasicMaterial({ color: tok.orange }))));
        /* the normal: "above the plane" is where it points */
        const tip = K.vadd(pl.P, K.vmul(pl.n, Math.max(3, H * 0.35)));
        G.overlay.add(noRay(new THREE.Line(lineGeo([...pl.P, ...tip]), new THREE.LineBasicMaterial({ color: tok.orange }))));
        G.overlay.add(mpts([v3(tip)], tok.orange, 8));
      }
      this.schedule();
      styleBodies();
      this.syncPiv();
    },
    schedule() {
      clearTimeout(this.timer); this.ok_ = false;
      const ids = this.ids(), pl = this.plane();
      if (!ids.length || !pl) { clearGroup(G.preview); this.hideBodies = new Set(); dlg.set('n', !ids.length ? 'Vyberte tělesa, která chcete rozříznout.' : 'Vyberte plochu, podle které se má řezat.'); dlg.okEnabled(false); styleBodies(); requestRender(); return; }
      dlg.set('n', 'Počítám náhled…'); dlg.okEnabled(false);
      this.timer = setTimeout(() => { if (cmd === this) this.compute(); }, 120);
    },
    compute() {
      clearTimeout(this.timer); clearGroup(G.preview); this.hideBodies = new Set();
      const ids = this.ids(), pl = this.plane(); if (!ids.length || !pl) return false;
      let cut = 0;
      try {
        for (const b of cur.bodies.filter(x => ids.includes(x.id))) {
          const hs = Engine.cutTool({ rect: pl.rect }, pl.n, pl.w, K.bbox(b.polys)), pos = K.boolean(b.polys, hs, 'intersect'), neg = K.boolean(b.polys, hs, 'subtract');
          if (!pos.length || !neg.length || Math.abs(K.signedVolume(pos)) < 1e-6 || Math.abs(K.signedVolume(neg)) < 1e-6) continue;
          cut++; this.hideBodies.add(b.id);
          /* the part that stays is shown like the body, the part that goes away in red */
          G.preview.add(previewMesh(pos, this.keep === 'neg' ? 'cut' : 'join'));
          G.preview.add(previewMesh(neg, this.keep === 'pos' ? 'cut' : 'intersect'));
        }
      } catch (e) { dlg.set('n', '!' + e.message); dlg.okEnabled(false); styleBodies(); requestRender(); return false; }
      styleBodies();
      if (!cut) dlg.set('n', '!Řezná plocha žádné vybrané těleso neprotíná.');
      else { this.ok_ = true; dlg.set('n', (this.keep === 'both' ? `Rozřízne se ${plural(cut, 'těleso', 'tělesa', 'těles')}, z každého vzniknou dvě (modře a oranžově).` : 'Červeně je část, která se odstraní.') + (pl.rect ? ' Zmenšená plocha odřízne jen část před sebou (ve směru šipky).' : '')); }
      dlg.okEnabled(this.ok_); requestRender();
      return this.ok_;
    },
    /* manipulator on the cutting face: Posun = arrows (normal; in the plane only for a smaller face), Natočení = rings about the two
       in-plane axes, Velikost = the in-plane scale handles */
    syncPiv() {
      const pl = this.ids().length ? this.plane() : null;
      if (!pl || this.pick === 'plane') { transform.detach(); requestRender(); return; }
      if (this.gdrag) return;
      this.piv.position.copy(v3(pl.P));
      this.piv.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(v3(pl.U), v3(pl.V), v3(pl.n)));
      this.piv.scale.set(1, 1, 1);
      const m = this.hmode;
      transform.setMode(m === 'move' ? 'translate' : m === 'rot' ? 'rotate' : 'scale'); transform.setSpace('local');
      transform.showX = transform.showY = m !== 'move' || !!pl.rect; transform.showZ = m === 'move';
      if (transform.object !== this.piv) transform.attach(this.piv);
      requestRender();
    },
    /* read the manipulator back into the face parameters */
    fromGizmo() {
      const g = this.gdrag; if (!g) return;
      const b0 = this.base(), B = Engine.basisFromPlane(b0.n, b0.w), n0 = v3(b0.n), st = settings.gridSnap ? settings.snap : 0.01, snapL = v => Math.round(Math.round(v / st) * st * 1000) / 1000;
      if (g.mode === 'move') {
        /* the pivot goes where the manipulator is; offset and shifts are read back along the plane's own normal and axes */
        this.P = this.piv.position.toArray().map(x => Math.round(x * 1000) / 1000);
        const pl = this.plane(), bb = this.bb(), cc = bb ? [0, 1, 2].map(k => (bb.min[k] + bb.max[k]) / 2) : pl.P;
        if (!(this.tilt[0] || this.tilt[1])) { const o = snapL(this.offOf(pl)); this.P = K.vadd(this.P, K.vmul(pl.n, o - this.offOf(pl))); }
        const pl2 = this.plane(); this.off = Math.round(this.offOf(pl2) * 1000) / 1000; dlg.set('off', this.off);
        const d = K.vsub(pl2.P, cc); this.shift = [K.vdot(d, pl2.U), K.vdot(d, pl2.V)].map(x => Math.round(x * 1000) / 1000); dlg.set('su', this.shift[0]); dlg.set('sv', this.shift[1]);
        showDimAt(this.lastEv, `Posun roviny ${fmtc(this.off, 2)} mm`);
      } else if (g.mode === 'rot') {
        this.pin();
        const n = new V3(0, 0, 1).applyQuaternion(this.piv.quaternion), u = n.dot(v3(B.u)), v = n.dot(v3(B.v)), w = n.dot(n0);
        this.tilt = [Math.max(-90, Math.min(90, Math.round(Math.atan2(-v, w) / D2R))), Math.max(-90, Math.min(90, Math.round(Math.asin(Math.max(-1, Math.min(1, u))) / D2R)))];
        dlg.set('ta', this.tilt[0]); dlg.set('tb', this.tilt[1]);
        { const pl = this.plane(); if (pl) { this.off = Math.round(this.offOf(pl) * 1000) / 1000; dlg.set('off', this.off); } }
        showDimAt(this.lastEv, `Natočení ${fmtc(this.tilt[0], 0)}° · ${fmtc(this.tilt[1], 0)}°`);
      } else {
        const k = Math.max(Math.abs(this.piv.scale.x), Math.abs(this.piv.scale.y), 1e-3);
        this.size = Math.max(st, Math.min(this.fullSize(), snapL(g.size * k))); dlg.set('size', this.size);
        showDimAt(this.lastEv, `Velikost ${fmtc(this.size, 2)} mm`);
      }
      this.update();
    },
    onGizmo: null, onDragChange: null, onPtr: null, lastEv: null,
    onMove(ev) { this.lastEv = ev; dom.style.cursor = transform.axis ? 'grab' : hitBodies(ev) ? 'pointer' : ''; },
    onClick(ev) {
      if (transform.axis) return;
      const h = hitBodies(ev); if (!h) return;
      if (this.mode === 'face' && this.pick === 'plane') {
        const fc = faceAtHit(h);
        if (!fc || fc.kind !== 'plane') { toast('Vyberte rovinnou plochu.'); return; }
        this.faceN = fc.n.map(r6); this.faceW = Math.round(fc.w * 1e5) / 1e5;
        if (!this.ids().length) this.bodies.add(fc.bodyId);
        this.P = null; this.pick = 'bodies'; this.ranges(); this.update(); return;
      }
      const id = h.object.userData.bodyId, first = !this.ids().length;
      if (this.bodies.has(id)) this.bodies.delete(id); else this.bodies.add(id);
      if (first && this.ids().length) {
        if (this.mode !== 'face') { this.off = this.centerOff(); dlg.set('off', this.off); }
        this.P = null;
        this.size = this.fullSize(); dlg.set('size', this.size);
      }
      if (this.mode === 'face' && !this.faceN) this.pick = 'plane';
      this.ranges(); this.update();
    },
    ok() {
      if (!this.ok_ && !this.compute()) return null;
      const pl = this.plane();
      return { id: f ? f.id : newId(), type: 'splitbody', bodies: this.ids(), mode: this.mode, offset: this.off, n: pl.n.map(r6), w: r6(pl.w), keep: this.keep,
        tilt: this.tilt.slice(), shift: this.shift.slice(), pp: pl.P.map(r6), size: this.size, ...(pl.rect ? { rect: pl.rect } : {}), ...(this.mode === 'face' ? { fn: this.faceN, fw: this.faceW } : {}) };
    },
    cleanup() {
      clearTimeout(this.timer); this.hideBodies = new Set(); this.highlight = null;
      transform.removeEventListener('objectChange', this.onGizmo); transform.removeEventListener('dragging-changed', this.onDragChange); dom.removeEventListener('pointermove', this.onPtr);
      transform.detach(); scene.remove(this.piv); transform.setMode('translate'); transform.setSpace('world'); transform.showX = transform.showY = transform.showZ = true;
      controls.enabled = true; $('#dim').hidden = true;
    }
  };
  c.onGizmo = () => { if (c.gdrag) c.fromGizmo(); };
  c.onDragChange = e => {
    controls.enabled = !e.value;
    if (e.value) c.gdrag = { mode: c.hmode, size: Math.min(c.size, c.fullSize()) };
    else { c.gdrag = null; $('#dim').hidden = true; c.syncPiv(); c.update(); }
  };
  beginCmd(c); c.init();
}

/* ================= split a planar face with a line ================= */
/* the line is stored on the body (seam); the face then falls apart into parts that can be selected and edited one by one */
function startSplitFace(editIndex, f, face) {
  const R = TOUCH ? 24 : 14;
  const c = {
    editIndex, body: f ? f.body : face && face.kind === 'plane' ? face.bodyId : null,
    n: f ? f.n.slice() : face && face.kind === 'plane' ? face.n.slice() : null, w: f ? f.w : face && face.kind === 'plane' ? face.w : 0,
    seed: f ? f.a.slice() : face && face.kind === 'plane' ? face.p.slice() : null,
    mode: f ? f.mode || (f.pts ? 'curve' : 'line') : 'line',
    pts: f && !f.pts ? [v3(f.a), v3(f.b)] : [], cpts: f && f.mode !== 'edge' && f.cpts ? f.cpts.map(v3) : [], edge: null, dist: f && f.dist ? f.dist : 5,
    fixed: f && f.mode === 'edge' ? f : null, hover: null, valid: false, q: null,
    /* a new split keeps going: every finished dividing line is kept here and the next one can be drawn straight away;
       OK applies them all (editing an existing split stays one line) */
    done: [], multi: editIndex === undefined || editIndex === null,
    /* keep the finished line and start the next one on the same face */
    stash() { if (!this.multi || !this.valid) return false; this.done.push(this.build()); this.pts = []; this.cpts = []; this.edge = null; this.fixed = null; this.valid = false; return true; },
    polys() { const b = cur.bodies.find(x => x.id === this.body); return b ? b.polys : null; },
    init() {
      if (!cur.bodies.length) { endCmd(false); toast('Model zatím neobsahuje žádné těleso.'); return; }
      openDialog({
        title: 'Rozdělit plochu', icon: 'splitface',
        fields: [{ k: 'sel', id: 'face', label: 'Plocha' },
          { k: 'seg', id: 'mode', label: 'Dělit', options: [['line', 'Čarou'], ['curve', 'Křivkou'], ['edge', 'Odsazením hrany']], value: this.mode },
          { k: 'sel', id: 'p1', label: 'Bod 1' }, { k: 'sel', id: 'p2', label: 'Bod 2' },
          { k: 'btns', id: 'dir', label: 'Čára z bodu 1', options: [['u', 'Vodorovně'], ['v', 'Svisle']] },
          { k: 'sel', id: 'cp', label: 'Křivka' }, { k: 'btns', id: 'cb', label: '', options: [['undo', 'Zpět'], ['clear', 'Smazat vše']] },
          { k: 'sel', id: 'ed', label: 'Hrana' }, { k: 'num', id: 'dist', label: 'Odsazení', value: this.dist },
          { k: 'btns', id: 'more', label: '', options: [['next', 'Další dělení'], ['back', 'Vrátit poslední']] },
          { k: 'note', id: 'n' }],
        onChange: id => {
          if (id === 'mode') { this.mode = dlg.get('mode'); this.fixed = null; this.update(); }
          else if (id === 'dist') { const x = dlg.get('dist'); if (isFinite(x) && x > 0) { this.dist = x; this.fixed = null; this.update(); } }
        },
        onBtn: (id, v) => {
          if (id === 'cb') { if (v === 'undo') this.cpts.pop(); else this.cpts = []; this.update(); return; }
          if (id === 'more') {
            if (v === 'next') { if (!this.stash()) toast('Nejdřív dokončete dělicí čáru, která plochu protne.'); }
            else if (this.valid || this.pts.length || this.cpts.length || this.edge) { this.pts = []; this.cpts = []; this.edge = null; this.fixed = null; }
            else if (this.done.length) { const d = this.done.pop(); this.body = d.body; this.n = d.n.slice(); this.w = d.w; this.seed = d.a.slice(); }
            this.update(); return;
          }
          if (id !== 'dir' || !this.n || !this.pts.length) return;
          const B = Engine.basisFromPlane(this.n, this.w), d = v3(v === 'u' ? B.u : B.v);
          this.pts = [this.pts[0], this.pts[0].clone().addScaledVector(d, 10)]; this.update();
        }
      });
      this.update();
    },
    basis() { return Engine.basisFromPlane(this.n, this.w); },
    to2(p) { const B = this.basis(), d = K.vsub(p, B.o); return [K.vdot(d, B.u), K.vdot(d, B.v)]; },
    to3(q) { const B = this.basis(); return K.vadd(B.o, K.vadd(K.vmul(B.u, q[0]), K.vmul(B.v, q[1]))); },
    group() { const P = this.polys(); return P && this.n ? K.planarFace(P, this.n, this.w, this.seed) || [] : []; },
    onFace(p) { const P = this.polys(); return this.group().some(i => K.pointInConvex(p, P[i], 1e-5)); },
    /* point on the face plane under the pointer; snaps to corners, edge midpoints, circle centres and edges of that plane, then to the grid */
    pick(ev) {
      const P = this.polys(); if (!P) return null;
      ray.setFromCamera(evNdc(ev), cam());
      const pl = new THREE.Plane(v3(this.n), -this.w), x = new V3();
      if (!ray.ray.intersectPlane(pl, x)) return null;
      const [mx, my] = evPx(ev), onPl = p => Math.abs(K.vdot(this.n, p) - this.w) < 1e-3;
      const t = measureTargets(P), es = settings.edgeSnap !== false; let best = null, bd = R;
      if (es) for (const q of t.pts) { if (!onPl(q.p.toArray())) continue; const sp = toPx(q.p), d = Math.hypot(sp[0] - mx, sp[1] - my) - (q.kind === 'v' ? 3 : 0); if (d < bd) { bd = d; best = { p: q.p.clone(), kind: q.kind }; } }
      if (best) return best;
      best = es ? this.pickEdge(ev, R * 0.75) : null;
      /* on a straight edge the point moves in grid steps from the edge's start */
      if (best && best.ch.kind === 'line' && settings.gridSnap) {
        const a = v3(best.ch.line.p0), b = v3(best.ch.line.p1), L = a.distanceTo(b), st = settings.snap;
        const tt = Math.min(L, Math.max(0, Math.round(best.p.distanceTo(a) / st) * st));
        best.p = a.clone().lerp(b, L > 0 ? tt / L : 0);
      }
      if (best) return best;
      if (settings.gridSnap) {
        const B = this.basis(), o = v3(B.o), u = v3(B.u), v = v3(B.v), d = x.clone().sub(o), st = settings.snap;
        const gu = Math.round(d.dot(u) / st) * st, gv = Math.round(d.dot(v) / st) * st;
        return { p: o.clone().addScaledVector(u, gu).addScaledVector(v, gv), kind: 'g' };
      }
      return { p: x, kind: 'f' };
    },
    /* the edge (chain) of the face's plane nearest the pointer */
    pickEdge(ev, lim) {
      const P = this.polys(); if (!P) return null;
      const [mx, my] = evPx(ev), onPl = p => Math.abs(K.vdot(this.n, p) - this.w) < 1e-3;
      let best = null, bd = lim;
      for (const ch of measureTargets(P).chains) {
        if (!ch.pts.every(onPl)) continue;
        let prev = null, prevP = null;
        for (const p of ch.pts) { const q = toPx(v3(p)); if (prev) { const [d, tt] = segDist(mx, my, prev, q); if (d < bd) { bd = d; best = { p: v3(prevP).lerp(v3(p), tt), kind: 'e', ch }; } } prev = q; prevP = p; }
      }
      return best;
    },
    /* the dividing line as stored: {a, b} (straight) or {pts, closed} (curve) */
    seam() {
      if (this.mode === 'line') return this.pts.length === 2 && this.pts[0].distanceTo(this.pts[1]) > 1e-3 ? { n: this.n, w: this.w, a: this.pts[0].toArray(), b: this.pts[1].toArray() } : null;
      if (this.mode === 'curve') {
        const P = this.cpts.map(p => this.to2(p.toArray())); if (P.length < 2) return null;
        const L = (P.length > 2 ? K.splinePoints(P, false, 10) : P).map(q => this.to3(q));
        return { n: this.n, w: this.w, a: L[0], b: L[1], pts: L, closed: false };
      }
      if (this.fixed) return { n: this.n, w: this.w, a: this.fixed.a, b: this.fixed.b, ...(this.fixed.pts ? { pts: this.fixed.pts, closed: !!this.fixed.closed } : {}) };
      if (!this.edge) return null;
      /* the edge moved into the face by the offset: a straight edge gives a straight line, a round one a curve */
      const ch = this.edge; let P2 = ch.pts.map(p => this.to2(p));
      const closed = ch.kind === 'circle' || (P2.length > 3 && Math.hypot(P2[0][0] - P2[P2.length - 1][0], P2[0][1] - P2[P2.length - 1][1]) < 1e-4);
      if (closed && Math.hypot(P2[0][0] - P2[P2.length - 1][0], P2[0][1] - P2[P2.length - 1][1]) < 1e-4) P2 = P2.slice(0, -1);
      if (ch.kind === 'line') P2 = [this.to2(ch.line.p0), this.to2(ch.line.p1)];
      for (const sg of [1, -1]) {
        const O = offsetPts(P2, closed, sg * this.dist), mid = this.to3(O[Math.floor(O.length / 2)]);
        const mid2 = O.length === 2 ? this.to3([(O[0][0] + O[1][0]) / 2, (O[0][1] + O[1][1]) / 2]) : mid;
        if (!this.onFace(mid2)) continue;
        const L = O.map(q => this.to3(q));
        return ch.kind === 'line' ? { n: this.n, w: this.w, a: L[0], b: L[1] } : { n: this.n, w: this.w, a: L[0], b: L[1], pts: L, closed };
      }
      return null;
    },
    update() {
      clearGroup(G.overlay);
      const P = this.polys(), has = !!(P && this.n), m = this.mode;
      dlg.set('face', { text: has ? 'Rovinná plocha' : 'Klepněte na rovinnou plochu', has, active: !has });
      const f3 = p => `${fmtc(p.x, 2)}; ${fmtc(p.y, 2)}; ${fmtc(p.z, 2)}`;
      dlg.set('p1', { text: this.pts[0] ? f3(this.pts[0]) : 'Klepněte na plochu', has: !!this.pts[0], active: has && (this.pts.length === 0 || this.pts.length === 2) });
      dlg.set('p2', { text: this.pts[1] ? f3(this.pts[1]) : 'Klepněte na plochu', has: !!this.pts[1], active: has && this.pts.length === 1 });
      dlg.set('cp', { text: this.cpts.length ? this.cpts.length + ' bodů' : 'Klepejte body na plochu', has: this.cpts.length > 0, active: has });
      dlg.set('ed', { text: this.edge || this.fixed ? 'Vybraná hrana' : 'Klepněte na hranu plochy', has: !!(this.edge || this.fixed), active: has && !this.edge });
      for (const id of ['p1', 'p2']) dlg.show(id, m === 'line');
      dlg.show('dir', m === 'line' && this.pts.length >= 1);
      for (const id of ['cp', 'cb']) dlg.show(id, m === 'curve');
      for (const id of ['ed', 'dist']) dlg.show(id, m === 'edge');
      this.valid = false;
      if (has) {
        const g = this.group();
        if (g.length) G.overlay.add(faceOverlay(g.map(i => P[i]), planeKey(P[g[0]]), tok.accent, 0.18));
        for (const d of this.done) {
          const bp = (cur.bodies.find(x => x.id === d.body) || {}).polys; if (!bp) continue;
          const seg = Engine.seamSegments(bp, [{ n: d.n, w: d.w, a: d.a, b: d.b, ...(d.pts ? { pts: d.pts, closed: !!d.closed } : {}) }]);
          if (seg.length) { const l = noRay(new THREE.LineSegments(lineGeo(seg), new THREE.LineBasicMaterial({ color: tok.accent, depthTest: false, transparent: true }))); l.renderOrder = 12; G.overlay.add(l); }
        }
        let q = this.seam();
        if (!q && m === 'line' && this.pts.length === 1 && this.hover && this.pts[0].distanceTo(this.hover.p) > 1e-3) q = { n: this.n, w: this.w, a: this.pts[0].toArray(), b: this.hover.p.toArray() };
        if (q) {
          const seg = Engine.seamSegments(P, [q]);
          if (seg.length) { const l = noRay(new THREE.LineSegments(lineGeo(seg), new THREE.LineBasicMaterial({ color: tok.orange, depthTest: false, transparent: true }))); l.renderOrder = 12; G.overlay.add(l); }
          if (this.seam()) {
            let A = 0, Bb = 0;
            try {
              const h = q.pts ? { poly: Engine.curveRegion(q), n: q.n } : Engine.seamPlane(q), hb = q.pts ? { ...h, out: true } : { m: K.vmul(h.m, -1), d: -h.d };
              A = K.surfaceArea(Engine.clipRegion(P, g, [h])); Bb = K.surfaceArea(Engine.clipRegion(P, g, [hb]));
            } catch (e) { A = 0; }
            this.valid = A > 1e-4 && Bb > 1e-4;
            dlg.set('n', this.valid ? (this.multi ? `Plocha se rozdělí na části ${fmtc(A, 1)} mm² a ${fmtc(Bb, 1)} mm². Další dělení: ${m === 'line' ? 'klepněte na první bod další čáry' : m === 'edge' ? 'klepněte na další hranu' : 'tlačítko Další dělení'}; OK použije všechna.` : `Plocha se rozdělí na části ${fmtc(A, 1)} mm² a ${fmtc(Bb, 1)} mm². Každou pak vyberete a upravíte samostatně.`) : '!Čára plochu nerozdělí, musí plochou procházet.');
          }
        }
        if (!this.valid && !this.seam()) {
          if (m === 'line') dlg.set('n', this.pts.length ? 'Klepněte na druhý bod, nebo veďte čáru vodorovně či svisle.' : 'Body se přichytí k rohům, středům hran a hranám plochy, jinak k mřížce.');
          else if (m === 'curve') dlg.set('n', 'Klepejte body křivky přes plochu (od kraje ke kraji); křivka jimi projde hladce.');
          else dlg.set('n', this.edge ? '!Hranu nelze o tolik odsadit dovnitř plochy.' : 'Klepněte na hranu plochy; posune se dovnitř plochy o Odsazení a vznikne nová plocha.');
        }
        if (m === 'line' && this.pts.length) G.overlay.add(mpts(this.pts, tok.orange, 10));
        if (m === 'curve' && this.cpts.length) G.overlay.add(mpts(this.cpts, tok.orange, 10));
        if (m === 'edge' && this.edge) { const seg = []; const E = this.edge.pts; for (let k = 1; k < E.length; k++) seg.push(...E[k - 1], ...E[k]); const l = noRay(new THREE.LineSegments(lineGeo(new Float32Array(seg)), new THREE.LineBasicMaterial({ color: tok.accent, depthTest: false, transparent: true }))); l.renderOrder = 12; G.overlay.add(l); }
        if (this.hover) G.overlay.add(mpts([this.hover.p], tok.accent, 12));
      } else dlg.set('n', 'Vyberte rovinnou stěnu tělesa, kterou chcete rozdělit.');
      setPrompt(!has ? 'Klepněte na rovinnou plochu, kterou chcete rozdělit' : m === 'curve' ? 'Klepejte body dělicí křivky' : m === 'edge' ? 'Klepněte na hranu, která se odsadí dovnitř plochy' : this.pts.length === 1 ? 'Klepněte na druhý bod dělicí čáry' : 'Klepněte na první bod dělicí čáry');
      dlg.show('more', this.multi && has);
      if (this.multi && this.done.length && !this.valid && !(this.pts.length || this.cpts.length || this.edge)) dlg.set('n', `Hotová dělení: ${this.done.length}. Kreslete další, nebo potvrďte OK.`);
      dlg.okEnabled(this.valid || this.done.length > 0); requestRender();
    },
    onMove(ev) {
      if (!this.n) { dom.style.cursor = hitBodies(ev) ? 'pointer' : ''; return; }
      const q = this.mode === 'edge' ? this.pickEdge(ev, R) : this.pick(ev); dom.style.cursor = q ? 'crosshair' : '';
      const key = o => (o ? o.kind + o.p.toArray().map(v => v.toFixed(4)).join() : '');
      if (key(q) !== key(this.hover)) { this.hover = q; this.update(); }
    },
    onClick(ev) {
      if (!this.n) {
        const h = hitBodies(ev), fc = h ? faceAtHit(h) : null;
        if (!fc || fc.kind !== 'plane') { if (h) toast('Rozdělit lze jen rovinnou plochu.'); return; }
        this.body = fc.bodyId; this.n = fc.n.slice(); this.w = fc.w; this.seed = fc.p.slice(); this.update(); return;
      }
      /* another flat face tapped while nothing is half-drawn: carry on there */
      if (this.multi && (this.mode === 'edge' ? !this.edge || this.valid : this.mode === 'curve' ? !this.cpts.length : this.pts.length !== 1)) {
        const h = hitBodies(ev), fc = h ? faceAtHit(h) : null;
        if (fc && fc.kind === 'plane' && (fc.bodyId !== this.body || Math.abs(fc.w - this.w) > 1e-4 || K.vdot(fc.n, this.n) < 0.9999)
          && !(this.mode === 'edge' ? this.pickEdge(ev, R) : (q0 => q0 && q0.kind !== 'g' && q0.kind !== 'f')(this.pick(ev)))) {
          this.stash(); this.pts = []; this.cpts = []; this.edge = null; this.fixed = null;
          this.body = fc.bodyId; this.n = fc.n.slice(); this.w = fc.w; this.seed = fc.p.slice(); this.hover = null; this.update(); return;
        }
      }
      if (this.mode === 'edge') { const e = this.pickEdge(ev, R); if (!e) return; this.stash(); this.edge = e.ch; this.fixed = null; this.update(); return; }
      const q = this.pick(ev); if (!q) return;
      if (this.mode === 'curve') { this.cpts.push(q.p); this.hover = TOUCH ? null : q; this.update(); return; }
      if (this.pts.length >= 2) { this.stash(); this.pts = []; }
      this.pts.push(q.p); this.hover = TOUCH ? null : q; this.update();
    },
    ok() {
      if (!this.valid) return this.done.length ? this.done.slice() : null;
      return this.done.length ? [...this.done, this.build()] : this.build();
    },
    build() {
      const r4 = v => Math.round(v * 1e4) / 1e4, r6 = v => Math.round(v * 1e6) / 1e6, q = this.seam();
      const o = { id: f ? f.id : newId(), type: 'splitface', body: this.body, n: this.n.map(r6), w: r6(this.w), a: q.a.map(r4), b: q.b.map(r4) };
      if (this.mode !== 'line') o.mode = this.mode;
      if (q.pts) { o.pts = q.pts.map(p => p.map(r4)); if (q.closed) o.closed = true; }
      if (this.mode === 'curve') o.cpts = this.cpts.map(p => p.toArray().map(r4));
      if (this.mode === 'edge') o.dist = this.dist;
      return o;
    },
    after(r) { selFace = null; selFaces = []; hoverFace = null; const k = Array.isArray(r) ? r.length : 1; setTimeout(() => toast(k > 1 ? `Hotovo, ${k} dělení. V režimu Plochy klepněte na část plochy a upravte ji.` : 'Plocha je rozdělená. V režimu Plochy klepněte na její část a upravte ji.'), 700); },
    cleanup() { this.hover = null; }
  };
  beginCmd(c); c.init();
}

/* ================= centre bodies on the origin ================= */
/* face / axis descriptor used by Zarovnat (plane: outward normal and centre; cylinder: axis and its midpoint) */
function alignDesc(face) {
  if (!face) return null;
  const r6 = x => Math.round(x * 1e6) / 1e6;
  if (face.kind === 'cyl') { const cy = face.cyl; return { kind: 'cyl', a: cy.ax.map(r6), c: K.vadd(cy.c, K.vmul(cy.ax, cy.len / 2)).map(r6) }; }
  let A = 0; const c = [0, 0, 0];
  for (const p of facePolys(face)) { const a = K.surfaceArea([p]); let q = [0, 0, 0]; for (const v of p.v) q = K.vadd(q, v); q = K.vmul(q, 1 / p.v.length); A += a; for (let k = 0; k < 3; k++) c[k] += q[k] * a; }
  return { kind: 'plane', n: face.n.map(r6), c: c.map(v => r6(v / (A || 1))) };
}
const ALIGN_AX = [['keep', 'Neměnit'], ['min', 'Zarovnat začátky'], ['center', 'Na střed'], ['max', 'Zarovnat konce'], ['after', 'Přiložit za konec'], ['before', 'Přiložit před začátek']];
const ALIGN_AXZ = [['keep', 'Neměnit'], ['min', 'Zarovnat spodky'], ['center', 'Na střed'], ['max', 'Zarovnat vršky'], ['after', 'Položit navrch'], ['before', 'Dát pod']];
function startCenter(editIndex, f, preset) {
  const c = {
    editIndex, mode: f ? (f.target || 'origin') : (preset && preset.face ? 'face' : 'origin'),
    all: f ? !!f.all : !sel.size, bodies: new Set(f ? (f.bodies || []) : [...sel]),
    x: f ? f.x !== false : true, y: f ? f.y !== false : true, z: f ? (f.z || 'ground') : 'ground', each: f ? !!f.each : false,
    ref: f ? f.ref || null : null, ax: f && f.ax ? f.ax.slice() : ['center', 'center', 'keep'],
    body: f ? f.body || null : null, src: f ? f.src || null : null, dst: f ? f.dst || null : null, srcFace: null, dstFace: null,
    flip: f ? !!f.flip : false, centerOn: f ? f.centerOn !== false : true, gap: f ? Number(f.gap) || 0 : 0,
    rot: f ? f.rot !== false : true, epos: f ? f.pos || 'mid' : 'mid', srcEdge: null, dstEdge: null, hoverEdge: null,
    pick: 'bodies', highlight: new Set(), hoverFace: null,
    ids() { return this.all ? cur.bodies.map(b => b.id) : [...this.bodies].filter(id => meshes.has(id)); },
    init() {
      if (!cur.bodies.length) { endCmd(false); toast('Model zatím neobsahuje žádné těleso.'); return; }
      if (preset && preset.face) { this.srcFace = preset.face; this.src = alignDesc(preset.face); this.body = preset.face.bodyId; this.pick = 'dst'; }
      if ((this.mode === 'face' || this.mode === 'edge') && !this.src) this.pick = 'src';
      if (this.mode === 'body') this.pick = this.ref ? 'bodies' : (this.ids().length ? 'ref' : 'bodies');
      openDialog({
        title: 'Zarovnat', icon: 'center',
        fields: [{ k: 'seg', id: 'mode', label: 'Zarovnat k', options: [['origin', 'Počátku'], ['body', 'Tělesu'], ['face', 'Ploše'], ['edge', 'Hraně']], value: this.mode },
          { k: 'chk', id: 'all', label: 'Celý model', value: this.all }, { k: 'sel', id: 'bodies', label: 'Tělesa' },
          { k: 'sel', id: 'ref', label: 'Ke tělesu' },
          { k: 'chk', id: 'x', label: 'Vycentrovat v ose X', value: this.x }, { k: 'chk', id: 'y', label: 'Vycentrovat v ose Y', value: this.y },
          { k: 'opt', id: 'z', label: 'Osa Z', options: [['ground', 'Položit na podložku (Z = 0)'], ['center', 'Vycentrovat'], ['keep', 'Neměnit']], value: this.z },
          { k: 'opt', id: 'ax0', label: 'Osa X', options: ALIGN_AX, value: this.ax[0] }, { k: 'opt', id: 'ax1', label: 'Osa Y', options: ALIGN_AX, value: this.ax[1] },
          { k: 'opt', id: 'ax2', label: 'Osa Z', options: ALIGN_AXZ, value: this.ax[2] },
          { k: 'chk', id: 'each', label: 'Každé těleso zvlášť', value: this.each },
          { k: 'sel', id: 'src', label: 'Plocha, která se přesune' }, { k: 'sel', id: 'dst', label: 'Cílová plocha' },
          { k: 'sel', id: 'esrc', label: 'Hrana, která se přesune' }, { k: 'sel', id: 'edst', label: 'Cílová hrana' },
          { k: 'chk', id: 'centerOn', label: 'Vystředit na cílovou plochu', value: this.centerOn },
          { k: 'chk', id: 'rot', label: 'Natočit rovnoběžně s cílovou hranou', value: this.rot },
          { k: 'opt', id: 'epos', label: 'Podél hrany', options: [['mid', 'Středy hran k sobě'], ['start', 'Začátky k sobě'], ['end', 'Konce k sobě'], ['keep', 'Neposouvat podél hrany']], value: this.epos },
          { k: 'chk', id: 'flip', label: 'Otočit opačně', value: this.flip },
          { k: 'num', id: 'gap', label: 'Mezera', value: this.gap }, { k: 'note', id: 'n' }],
        onSel: id => { this.pick = id === 'bodies' && this.all ? this.pick : id === 'esrc' ? 'src' : id === 'edst' ? 'dst' : id; this.update(); },
        onChange: id => {
          if (id === 'mode') { const was = this.mode; this.mode = dlg.get('mode'); if ((was === 'edge') !== (this.mode === 'edge')) { this.src = this.dst = this.srcFace = this.dstFace = this.srcEdge = this.dstEdge = null; this.body = null; } this.pick = this.mode === 'face' || this.mode === 'edge' ? (this.src ? 'dst' : 'src') : this.mode === 'body' ? (this.ref ? 'bodies' : (this.ids().length ? 'ref' : 'bodies')) : 'bodies'; }
          if (id === 'all') this.all = dlg.get('all');
          if (id === 'x') this.x = dlg.get('x');
          if (id === 'y') this.y = dlg.get('y');
          if (id === 'z') this.z = dlg.get('z');
          if (/^ax\d$/.test(id)) this.ax[+id[2]] = dlg.get(id);
          if (id === 'each') this.each = dlg.get('each');
          if (id === 'centerOn') this.centerOn = dlg.get('centerOn');
          if (id === 'flip') this.flip = dlg.get('flip');
          if (id === 'rot') this.rot = dlg.get('rot');
          if (id === 'epos') this.epos = dlg.get('epos');
          if (id === 'gap') { const v = dlg.get('gap'); if (isFinite(v)) this.gap = v; }
          this.update();
        }
      });
      this.update();
    },
    feature() {
      const base = { id: f ? f.id : 'tmp', type: 'center', target: this.mode };
      if (this.mode === 'face') return { ...base, body: this.body, src: this.src, dst: this.dst, flip: this.flip, centerOn: this.centerOn, gap: this.gap };
      if (this.mode === 'edge') return { ...base, body: this.body, src: this.src, dst: this.dst, flip: this.flip, rot: this.rot, pos: this.epos, gap: this.gap };
      if (this.mode === 'body') return { ...base, all: this.all, bodies: this.all ? [] : this.ids(), ref: this.ref, ax: this.ax.slice(), each: this.each };
      return { ...base, all: this.all, bodies: this.all ? [] : this.ids(), x: this.x, y: this.y, z: this.z, each: this.each };
    },
    ready() {
      if (this.mode === 'face' || this.mode === 'edge') return !!(this.src && this.dst && this.body);
      if (this.mode === 'body') return !!(this.ref && this.ids().length && !this.ids().includes(this.ref));
      return this.ids().length > 0;
    },
    update() {
      const m = this.mode, ids = this.ids(), bodyName2 = id => { const b = bodyById(id); return b ? bodyName(b) : '?'; };
      const fe = m === 'face' || m === 'edge', line = m === 'edge' && (!this.src || this.src.kind === 'line');
      ['all', 'bodies', 'each'].forEach(k => dlg.show(k, !fe));
      dlg.show('bodies', !fe && !this.all);
      ['x', 'y', 'z'].forEach(k => dlg.show(k, m === 'origin'));
      ['ref', 'ax0', 'ax1', 'ax2'].forEach(k => dlg.show(k, m === 'body'));
      ['src', 'dst', 'centerOn'].forEach(k => dlg.show(k, m === 'face'));
      ['esrc', 'edst'].forEach(k => dlg.show(k, m === 'edge'));
      dlg.show('flip', fe); dlg.show('gap', m === 'face' || (m === 'edge' && !line)); dlg.show('rot', line); dlg.show('epos', line);
      const edesc = d => (!d ? null : d.kind === 'line' ? 'Přímá hrana, ' + fmtc(K.vlen(K.vsub(d.b, d.a)), 1) + ' mm' : 'Kruhová hrana');
      dlg.set('esrc', { text: edesc(this.src) || 'Klepněte na hranu', has: !!this.src, active: this.pick === 'src' });
      dlg.set('edst', { text: edesc(this.dst) || 'Klepněte na hranu', has: !!this.dst, active: this.pick === 'dst' });
      const bs = bodySelText(new Set(ids)); bs.active = this.pick === 'bodies';
      dlg.set('bodies', this.all ? { text: 'Celý model', has: true, active: false } : bs);
      dlg.set('ref', { text: this.ref ? bodyName2(this.ref) : 'Vyberte těleso', has: !!this.ref, active: this.pick === 'ref' });
      const fdesc = d => (!d ? null : d.kind === 'cyl' ? 'Osa válcové plochy' : 'Rovinná plocha');
      dlg.set('src', { text: fdesc(this.src) || 'Klepněte na plochu', has: !!this.src, active: this.pick === 'src' });
      dlg.set('dst', { text: fdesc(this.dst) || 'Klepněte na plochu', has: !!this.dst, active: this.pick === 'dst' });
      setPrompt(m === 'edge' ? (this.pick === 'src' ? 'Klepněte na hranu tělesa, které se má přesunout (přímou nebo kruhovou)' : 'Klepněte na cílovou hranu jiného tělesa (k přímé přímou, ke kruhové kruhovou)') : m === 'face' ? (this.pick === 'src' ? 'Klepněte na plochu tělesa, které se má přesunout (rovnou stěnu nebo válec)' : 'Klepněte na cílovou plochu (k rovné stěně rovnou, k válci válcovou)')
        : m === 'body' ? (this.pick === 'ref' ? 'Klepněte na těleso, ke kterému se zarovná' : 'Klepnutím na těleso výběr změníte')
          : this.all ? 'Model se posune tak, aby jeho střed ležel v počátku' : ids.length ? 'Klepnutím na těleso výběr změníte' : 'Vyberte tělesa k vycentrování');
      this.highlight = new Set(fe ? (this.body ? [this.body] : []) : ids);
      bodyTint.clear(); if (m === 'body' && this.ref) bodyTint.set(this.ref, 'target');
      clearGroup(G.preview); clearGroup(G.overlay);
      if (m === 'face') {
        if (this.srcFace) G.overlay.add(faceMesh(this.srcFace, tok.orange, 0.55));
        if (this.dstFace) G.overlay.add(faceMesh(this.dstFace, tok.accent, 0.55));
        if (this.hoverFace) G.overlay.add(faceMesh(this.hoverFace, tok['accent-hover'], 0.3));
      }
      if (m === 'edge') {
        if (this.srcEdge) G.overlay.add(segLine(this.srcEdge, tok.orange));
        if (this.dstEdge) G.overlay.add(segLine(this.dstEdge, tok.accent));
        if (this.hoverEdge) G.overlay.add(segLine(this.hoverEdge.seg.pts, tok['accent-hover']));
      }
      const ok = this.ready(); dlg.okEnabled(ok);
      const moved = new Map();
      if (ok) {
        try {
          const st = Engine.step({ bodies: cur.bodies, sketches: new Map(), n: 0 }, this.feature());
          for (const b of st.bodies) {
            const old = bodyById(b.id); if (!old || old.polys === b.polys) continue;
            if (fe) {
              G.preview.add(noRay(meshFromPolys(b.polys, new THREE.MeshStandardMaterial({ color: tok.accent.clone(), transparent: true, opacity: 0.55, roughness: 0.5, depthWrite: false, side: THREE.DoubleSide }))));
            } else { const a = K.bbox(old.polys).min, z = K.bbox(b.polys).min; moved.set(b.id, [z[0] - a[0], z[1] - a[1], z[2] - a[2]]); }
          }
          const any = [...moved.values()][0] || [0, 0, 0];
          dlg.set('n', fe ? 'Modře je nová poloha tělesa.' : this.each ? 'Každé těleso se posune samostatně.' : `Posun: X ${fmtc(any[0], 2)} · Y ${fmtc(any[1], 2)} · Z ${fmtc(any[2], 2)} mm`);
        } catch (e) { dlg.set('n', '!' + e.message); dlg.okEnabled(false); }
      } else dlg.set('n', m === 'body' && this.ref && ids.includes(this.ref) ? '!Vztažné těleso nemůže být mezi zarovnávanými' : '');
      for (const [id, e] of meshes) {
        const d = moved.get(id);
        if (d) { e.mesh.matrixAutoUpdate = false; e.mesh.matrix.makeTranslation(d[0], d[1], d[2]); e.mesh.matrixWorldNeedsUpdate = true; }
        else { e.mesh.matrixAutoUpdate = true; e.mesh.matrix.identity(); e.mesh.updateMatrix(); }
      }
      styleBodies();
    },
    onBody(id) {
      if (this.mode === 'face' || this.mode === 'edge') return;
      if (this.mode === 'body' && this.pick === 'ref') { this.ref = id; this.bodies.delete(id); this.pick = 'bodies'; this.update(); return; }
      if (this.all) return;
      if (this.bodies.has(id)) this.bodies.delete(id); else this.bodies.add(id);
      if (this.mode === 'body' && !this.ref && this.bodies.size) this.pick = 'ref';
      this.update();
    },
    faceUnder(ev) { const h = hitBodies(ev); return h ? faceAtHit(h) : null; },
    edgeDesc(c) {
      const s = c.seg, r6 = x => Math.round(x * 1e6) / 1e6;
      if (s.kind === 'line') return { kind: 'line', a: s.line.p0.map(r6), b: s.line.p1.map(r6) };
      if ((s.kind === 'arc' || s.kind === 'circle') && s.circle) return { kind: 'circ', c: s.circle.c.map(r6), ax: K.vnorm(s.circle.axis).map(r6) };
      return null;
    },
    onMove(ev) {
      if (this.mode === 'edge') {
        const e = pickEdge(ev), k = e ? e.id + ':' + e.si : '';
        if (k !== (this.hoverEdge ? this.hoverEdge.id + ':' + this.hoverEdge.si : '')) { this.hoverEdge = e; this.update(); }
        dom.style.cursor = e ? 'pointer' : ''; return;
      }
      if (this.mode !== 'face') { dom.style.cursor = hitBodies(ev) ? 'pointer' : ''; return; }
      const fc = this.faceUnder(ev), same = (a, b) => faceKey(a) === faceKey(b);
      if (!same(fc, this.hoverFace)) { this.hoverFace = fc; this.update(); }
      dom.style.cursor = fc ? 'pointer' : '';
    },
    onClick(ev) {
      if (this.mode === 'edge') {
        const e = pickEdge(ev); if (!e) return;
        const d = this.edgeDesc(e); if (!d) { toast('Tuto hranu nelze použít – vyberte přímou nebo kruhovou hranu.'); return; }
        if (this.pick === 'src') { this.src = d; this.srcEdge = e.seg.pts; this.body = e.id; this.pick = 'dst'; if (this.dst && this.dstBody === e.id) { this.dst = null; this.dstEdge = null; } }
        else {
          if (e.id === this.body) { toast('Cílová hrana musí patřit jinému tělesu.'); return; }
          if (this.src && this.src.kind !== d.kind) { toast(this.src.kind === 'line' ? 'K přímé hraně vyberte přímou hranu.' : 'Ke kruhové hraně vyberte kruhovou hranu.'); return; }
          this.dst = d; this.dstEdge = e.seg.pts; this.dstBody = e.id;
        }
        this.hoverEdge = null; this.update(); return;
      }
      if (this.mode !== 'face') { const h = hitBodies(ev); if (h) this.onBody(h.object.userData.bodyId); return; }
      const fc = this.faceUnder(ev);
      if (!fc) { if (hitBodies(ev)) toast('Tuto plochu nelze vybrat samostatně (zakřivená plocha, která není válcem).'); return; }
      if (this.pick === 'src') { this.srcFace = fc; this.src = alignDesc(fc); this.body = fc.bodyId; this.pick = 'dst'; if (this.dstFace && this.dstFace.bodyId === fc.bodyId) { this.dst = null; this.dstFace = null; } }
      else {
        if (fc.bodyId === this.body) { toast('Cílová plocha musí patřit jinému tělesu.'); return; }
        this.dstFace = fc; this.dst = alignDesc(fc);
      }
      this.hoverFace = null; this.update();
    },
    ok() { if (!this.ready()) return null; const out = this.feature(); out.id = f ? f.id : newId(); return out; },
    cleanup() {
      for (const e of meshes.values()) { e.mesh.matrixAutoUpdate = true; e.mesh.matrix.identity(); e.mesh.position.set(0, 0, 0); e.mesh.rotation.set(0, 0, 0); e.mesh.updateMatrix(); }
      this.highlight = null; bodyTint.clear();
    }
  };
  beginCmd(c); c.init();
}
/* Orientace pro tisk: the body is tried on each of its big flat faces and the six axis directions; the dialog lists
   the best ones (least support, then lowest), shows the chosen one with its overhangs in red and turns the body
   (a Přesunout step: rotation about its centre and a lift onto the bed). */
function startOrient() {
  const c = {
    body: sel.size === 1 ? [...sel][0] : null, list: [], pick: 0,
    init() {
      if (!cur.bodies.length) { endCmd(false); toast('Model zatím neobsahuje žádné těleso.'); return; }
      openDialog({ title: 'Orientace pro tisk', icon: 'orient',
        fields: [{ k: 'sel', id: 'body', label: 'Těleso' }, { k: 'opt', id: 'pick', label: 'Natočení', options: [['0', '–']], value: '0' }, { k: 'note', id: 'n' }, { k: 'note', id: 'tip' }],
        onChange: id => { if (id === 'pick') { this.pick = Number(dlg.get('pick')) || 0; this.update(); } } });
      dlg.set('tip', 'Červeně jsou převisy strmější než 45°, které potřebují podpěry. Podpěry jsou odhad: plocha převisů krát jejich výška nad podložkou.');
      this.analyse();
    },
    analyse() {
      const b = bodyById(this.body);
      this.list = b ? Engine.orientCandidates(b.polys).slice(0, 6) : []; this.pick = 0;
      const opts = this.list.map((o, i) => [String(i), `${i + 1}. podpěry ${fmtc(o.support / 1000, 1)} cm³, výška ${fmtc(o.height, 0)} mm, styk ${fmtc(o.contact / 100, 1)} cm²` + (i === 0 ? ' (nejlepší)' : '')]);
      dlg.setOptions('pick', opts.length ? opts : [['0', '–']], '0');
      this.update();
    },
    update() {
      clearGroup(G.preview); this.hideBody = null;
      const b = bodyById(this.body), o = this.list[this.pick];
      dlg.set('body', { text: b ? bodyName(b) : 'Klepněte na těleso', has: !!b, active: !b });
      setPrompt(b ? 'Vyberte natočení v dialogu; OK těleso otočí a položí na podložku' : 'Klepněte na těleso');
      dlg.okEnabled(!!(b && o));
      if (!b || !o) { dlg.set('n', b ? 'Nepodařilo se najít natočení' : ''); styleBodies(); requestRender(); return; }
      const bb = K.bbox(b.polys), ctr = [0, 1, 2].map(k => (bb.min[k] + bb.max[k]) / 2), m = Engine.eulerMatrix(ctr, o.t, o.r);
      const P = K.transform(b.polys, m);
      G.preview.add(orgPreview(P, 1));
      const red = P.filter(p => p.n[2] < -Math.cos(Math.PI / 4) && !(p.n[2] < -0.999 && Math.max(...p.v.map(q => q[2])) < 0.05));
      if (red.length) G.preview.add(previewMesh(red, 'cut'));
      this.hideBody = b.id;
      const cur0 = this.list.find(x => Math.abs(x.r[0]) + Math.abs(x.r[1]) + Math.abs(x.r[2]) < 1e-6);
      dlg.set('n', `Podpěry asi ${fmtc(o.support / 1000, 1)} cm³ (převisy ${fmtc(o.over / 100, 1)} cm²), výška ${fmtc(o.height, 1)} mm, plocha na podložce ${fmtc(o.contact / 100, 1)} cm²` + (cur0 && cur0 !== o ? `; teď podpěry ${fmtc(cur0.support / 1000, 1)} cm³.` : '.'));
      styleBodies(); requestRender();
    },
    onMove(ev) { dom.style.cursor = hitBodies(ev) ? 'pointer' : ''; },
    onClick(ev) { const h = hitBodies(ev); if (h) { this.body = h.object.userData.bodyId; this.analyse(); } },
    ok() { const o = this.list[this.pick]; if (!this.body || !o) return null; return { id: newId(), type: 'move', bodies: [this.body], t: o.t, r: o.r, copy: false, count: 1, dir: 'free' }; },
    cleanup() { this.hideBody = null; }
  };
  beginCmd(c); c.init();
}
/* Pohyb a kolize: chosen bodies turn about an axis (an edge or the round edge of a pin: its axis; or X / Y / Z through
   their centre) or slide along it over a range; every step is checked against the other visible bodies, the clashes
   are listed by angle (or distance) and the slider shows any position with the overlapping volume in red. Nothing in
   the model changes. */
function startMotion() {
  const pivot = new THREE.Object3D(); scene.add(pivot);
  const c = {
    moving: new Set(sel), mode: 'rot', axis: 'edge', edge: null, a0: 0, a1: 90, steps: 36, prog: 0, v: 0, pick: sel.size ? 'edge' : 'body', drag: false,
    hideBodies: new Set(), res: null, scanT: null, poseT: null, anim: null,
    init() {
      if (cur.bodies.length < 2) { endCmd(false); toast('Na kontrolu kolizí jsou potřeba aspoň dvě tělesa.'); return; }
      openDialog({ title: 'Simulace', icon: 'simulate',
        fields: [{ k: 'seg', id: 'kind', label: 'Simulovat', options: [['box', 'Víko krabičky'], ['free', 'Pohyb a kolize']], value: 'free' }, { k: 'sel', id: 'body', label: 'Pohyblivá tělesa' },
          { k: 'seg', id: 'mode', label: 'Pohyb', options: [['rot', 'Otáčení'], ['lin', 'Posun']], value: this.mode },
          { k: 'seg', id: 'axis', label: 'Osa', options: [['edge', 'Hrana'], ['x', 'X'], ['y', 'Y'], ['z', 'Z']], value: this.axis },
          { k: 'sel', id: 'edge', label: 'Osa – hrana' },
          { k: 'num', id: 'a0', label: 'Od', unit: '°', value: this.a0 }, { k: 'num', id: 'a1', label: 'Do', unit: '°', value: this.a1 },
          { k: 'num', id: 'steps', label: 'Kroků', unit: '', value: this.steps },
          { k: 'num', id: 'val', label: 'Poloha', unit: '°', value: 0 },
          { k: 'num', id: 'prog', label: 'V rozsahu Od–Do', unit: '%', value: 0, range: [0, 100, 1] },
          { k: 'btns', id: 'go', label: '', options: [['check', 'Zkontrolovat kolize'], ['play', 'Přehrát']] },
          { k: 'note', id: 'n' }, { k: 'note', id: 'tip' }],
        onSel: id => { this.pick = id === 'edge' ? 'edge' : 'body'; this.layout(); },
        onBtn: (id, v) => { if (v === 'check') this.scan(); else this.play(); },
        onChange: id => {
          if (id === 'kind' && dlg.get('kind') === 'box') { endCmd(false); startSimulate(); return; }
          if (id === 'mode') { this.mode = dlg.get('mode'); if (this.mode === 'lin' && this.a1 === 90 && this.a0 === 0) { this.a1 = 20; dlg.set('a1', 20); } else if (this.mode === 'rot' && this.a1 === 20 && this.a0 === 0) { this.a1 = 90; dlg.set('a1', 90); } this.res = null; }
          if (id === 'axis') { this.axis = dlg.get('axis'); this.pick = this.axis === 'edge' ? 'edge' : 'body'; this.res = null; }
          for (const k of ['a0', 'a1', 'steps']) if (id === k) { const x = dlg.get(k); if (isFinite(x)) this[k] = x; this.res = null; }
          if (id === 'prog') { const x = dlg.get('prog'); if (isFinite(x)) { this.stop(); this.prog = Math.max(0, Math.min(100, x)); this.v = this.valueAt(this.prog); dlg.set('val', this.v); } }
          if (id === 'val') { const x = dlg.get('val'); if (isFinite(x)) { this.stop(); this.setV(x, true); } }
          if (id === 'mode' || id === 'axis') { this.v = this.valueAt(this.prog); dlg.set('val', this.v); }
          this.layout(); this.pose();
        } });
      dlg.okLabel('Zavřít');
      dlg.set('tip', 'Osa – hrana: klepněte na rovnou hranu (osa vede po ní) nebo na kruhovou hranu čepu či otvoru (osa vede jeho středem). Tělesem pohnete i táhlem v pohledu (šipka při posunu, oblouk při otáčení), i mimo rozsah Od–Do. Model se nijak nezmění.');
      transform.addEventListener('objectChange', this.onGizmo);
      transform.addEventListener('dragging-changed', this.onDragChange);
      this.layout(); this.pose();
    },
    /* the axis line: a point and a unit direction */
    line() {
      const ids = [...this.moving].filter(id => bodyById(id));
      if (this.axis !== 'edge') {
        if (!ids.length) return null;
        const bb = K.bbox(ids.flatMap(id => bodyById(id).polys));
        return { p: [0, 1, 2].map(k => (bb.min[k] + bb.max[k]) / 2), d: { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }[this.axis] };
      }
      const e = this.edge; if (!e) return null;
      if (e.circle) return { p: e.circle.c, d: K.vnorm(e.circle.axis) };
      return { p: e.a, d: K.vnorm(K.vsub(e.b, e.a)) };
    },
    matrix(v) {
      const L = this.line(); if (!L) return null;
      const m = new THREE.Matrix4();
      if (this.mode === 'lin') m.makeTranslation(L.d[0] * v, L.d[1] * v, L.d[2] * v);
      else {
        const P = new V3(...L.p);
        m.makeTranslation(P.x, P.y, P.z).multiply(new THREE.Matrix4().makeRotationAxis(new V3(...L.d), v * D2R)).multiply(new THREE.Matrix4().makeTranslation(-P.x, -P.y, -P.z));
      }
      return m.elements.slice();
    },
    valueAt(pct) { return this.a0 + (this.a1 - this.a0) * pct / 100; },
    /* a position set by the handle or typed in: the slider follows as far as the range Od–Do goes */
    setV(x, typed) {
      this.v = x; if (!typed) dlg.set('val', Math.round(x * 100) / 100);
      const span = this.a1 - this.a0; this.prog = span ? Math.max(0, Math.min(100, 100 * (x - this.a0) / span)) : 0; dlg.set('prog', Math.round(this.prog));
    },
    /* the handle: an arrow along the axis (Posun) or a ring round it (Otáčení), on the moving bodies */
    gizmo() {
      const ids = [...this.moving].filter(id => bodyById(id)), L = this.line();
      if (!ids.length || !L) { transform.detach(); return; }
      const bb = K.bbox(ids.flatMap(id => bodyById(id).polys)), cen = [0, 1, 2].map(k => (bb.min[k] + bb.max[k]) / 2), d = new V3(...L.d);
      this.q0 = new THREE.Quaternion().setFromUnitVectors(new V3(1, 0, 0), d);
      if (this.mode === 'lin') { this.c0 = new V3(...cen); if (!this.drag) { pivot.position.copy(this.c0).addScaledVector(d, this.v); pivot.quaternion.copy(this.q0); } }
      else { const P = new V3(...L.p); pivot.position.copy(P).addScaledVector(d, new V3(...cen).sub(P).dot(d)); if (!this.drag) { pivot.quaternion.copy(this.q0).multiply(new THREE.Quaternion().setFromAxisAngle(new V3(1, 0, 0), this.v * D2R)); this.lastA = this.v; } }
      transform.setMode(this.mode === 'lin' ? 'translate' : 'rotate'); transform.setSpace('local');
      transform.showX = true; transform.showY = false; transform.showZ = false;
      if (transform.object !== pivot) transform.attach(pivot);
    },
    onGizmo: null, onDragChange: null,
    others() { return cur.bodies.filter(b => !this.moving.has(b.id) && isVis(b.id) && bodiesVisible()); },
    /* the overlap of the moved bodies with the others at one position: [{ id, vol, polys }] */
    clashAt(v) {
      const m = this.matrix(v); if (!m) return [];
      const mv = [...this.moving].map(id => bodyById(id)).filter(Boolean).map(b => K.transform(b.polys, m)), out = [];
      for (const o of this.others()) for (const P of mv) {
        if (!Engine.overlaps(P, o.polys)) continue;
        const X = K.boolean(P, o.polys, 'intersect'), vol = X.length ? K.signedVolume(X) : 0;
        if (vol > 1e-3) out.push({ id: o.id, vol, polys: X });
      }
      return out;
    },
    layout() {
      const ids = [...this.moving].filter(id => bodyById(id)), un = this.mode === 'lin' ? 'mm' : '°';
      dlg.set('body', { text: ids.length ? ids.map(id => bodyName(bodyById(id))).join(', ') : 'Klepněte na tělesa, která se pohybují', has: ids.length > 0, active: this.pick === 'body' });
      dlg.show('edge', this.axis === 'edge');
      const e = this.edge;
      dlg.set('edge', { text: e ? (e.circle ? 'Osa kruhové hrany (⌀ ' + fmtc(2 * e.circle.r, 2) + ' mm)' : 'Rovná hrana') : 'Klepněte na hranu', has: !!e, active: this.pick === 'edge' });
      for (const k of ['a0', 'a1', 'val']) { const u = $('#dlg-' + k)?.closest('.fnum')?.querySelector('.u'); if (u) u.textContent = un; }
      setPrompt(this.pick === 'edge' && this.axis === 'edge' ? 'Klepněte na hranu, kolem které (nebo podél které) se tělesa pohybují' : 'Klepnutím vyberete nebo zrušíte pohyblivá tělesa');
    },
    pose() {
      clearTimeout(this.poseT);
      const ids = [...this.moving].filter(id => bodyById(id));
      clearGroup(G.preview); this.hideBodies = new Set();
      const v = this.v, m = this.matrix(v);
      this.gizmo();
      if (!ids.length || !m) { styleBodies(); requestRender(); if (!this.res) dlg.set('n', !ids.length ? 'Vyberte pohyblivá tělesa.' : 'Vyberte osu.'); return; }
      for (const id of ids) { this.hideBodies.add(id); G.preview.add(orgPreview(K.transform(bodyById(id).polys, m), 1)); }
      const L = this.line();
      if (L) { const q = 200, l = segLine([K.vadd(L.p, K.vmul(L.d, -q)), K.vadd(L.p, K.vmul(L.d, q))], tok.orange); l.material.opacity = 0.6; G.preview.add(l); }
      styleBodies(); requestRender();
      /* the clash at this position, a moment after the slider stops */
      this.poseT = setTimeout(() => {
        if (cmd !== this) return;
        const cl = this.clashAt(v);
        for (const x of cl) G.preview.add(previewMesh(x.polys, 'cut'));
        const here = `Poloha ${fmtc(v, 1)}${this.mode === 'lin' ? ' mm' : '°'}: ` + (cl.length ? 'kolize: ' + cl.map(x => bodyName(bodyById(x.id)) + ' (' + fmtc(x.vol, 2) + ' mm³)').join(', ') : 'bez kolize');
        dlg.set('n', (this.res ? this.res + ' ' : '') + here);
        requestRender();
      }, this.anim ? 0 : 200);
    },
    scan() {
      this.stop();
      const n = Math.max(2, Math.min(360, Math.round(this.steps))), hits = []; let i = 0;
      if (!this.matrix(this.a0) || !this.moving.size) { dlg.set('n', '!Vyberte pohyblivá tělesa a osu.'); return; }
      const un = this.mode === 'lin' ? ' mm' : '°';
      const step = () => {
        if (cmd !== this) return;
        const t0 = performance.now();
        while (i <= n && performance.now() - t0 < 40) { const v = this.a0 + (this.a1 - this.a0) * i / n, cl = this.clashAt(v); hits.push({ v, cl }); i++; }
        if (i <= n) { dlg.set('n', `Kontroluji… ${Math.round(100 * i / (n + 1))} %`); this.scanT = setTimeout(step, 0); return; }
        /* runs of steps in a clash, per body */
        const runs = []; let run = null;
        for (const h of hits) {
          if (h.cl.length) { if (!run) runs.push(run = { from: h.v, to: h.v, ids: new Set(), vol: 0 }); run.to = h.v; h.cl.forEach(x => { run.ids.add(x.id); run.vol = Math.max(run.vol, x.vol); }); }
          else run = null;
        }
        this.res = runs.length ? 'Kolize: ' + runs.map(r => (r.from === r.to ? fmtc(r.from, 1) : fmtc(r.from, 1) + '–' + fmtc(r.to, 1)) + un + ' – ' + [...r.ids].map(id => bodyName(bodyById(id))).join(', ') + ' (nejvíc ' + fmtc(r.vol, 1) + ' mm³)').join('; ') + '.'
          : `Bez kolize v celém rozsahu ${fmtc(this.a0, 1)}–${fmtc(this.a1, 1)}${un} (${n + 1} poloh).`;
        if (runs.length) { const r0 = runs[0]; this.prog = Math.round(100 * (r0.from - this.a0) / ((this.a1 - this.a0) || 1)); dlg.set('prog', this.prog); this.v = r0.from; dlg.set('val', Math.round(this.v * 100) / 100); }
        this.pose();
      };
      step();
    },
    play() {
      this.stop(); let p = 0;
      this.anim = setInterval(() => { if (cmd !== this) return this.stop(); p += 2; this.prog = Math.min(100, p); dlg.set('prog', this.prog); this.v = this.valueAt(this.prog); dlg.set('val', Math.round(this.v * 100) / 100); this.pose(); if (p >= 100) this.stop(); }, 60);
    },
    stop() { if (this.anim) { clearInterval(this.anim); this.anim = null; } clearTimeout(this.scanT); },
    onMove(ev) { dom.style.cursor = (this.pick === 'edge' && this.axis === 'edge' ? pickEdge(ev) : hitBodies(ev)) ? 'pointer' : ''; },
    onClick(ev) {
      if (this.pick === 'edge' && this.axis === 'edge') {
        const h = pickEdge(ev); if (!h) return;
        const s = h.seg, pts = s.pts;
        if (s.kind === 'circle' || s.kind === 'arc') this.edge = { circle: s.circle };
        else this.edge = { a: pts[0], b: pts[pts.length - 1] };
        if (!this.moving.size) this.pick = 'body';
        this.res = null; this.layout(); this.pose(); return;
      }
      const h = hitBodies(ev); if (!h) return;
      const id = h.object.userData.bodyId;
      if (this.moving.has(id)) this.moving.delete(id); else this.moving.add(id);
      if (this.axis === 'edge' && !this.edge) this.pick = 'edge';
      this.res = null; this.layout(); this.pose();
    },
    ok() { endCmd(false); return null; },
    cleanup() {
      this.stop(); clearTimeout(this.poseT); this.hideBodies = new Set();
      transform.removeEventListener('objectChange', this.onGizmo); transform.removeEventListener('dragging-changed', this.onDragChange);
      transform.detach(); transform.showY = transform.showZ = true; transform.setSpace('world'); transform.setMode('translate'); transform.enabled = true; scene.remove(pivot); controls.enabled = true;
    }
  };
  c.onGizmo = () => {
    if (!c.drag) return;
    const L = c.line(); if (!L) return;
    const d = new V3(...L.d);
    if (c.mode === 'lin') { c.setV(Math.round(pivot.position.clone().sub(c.c0).dot(d) * 10) / 10); }
    else {
      /* the angle turned about the axis, carried on past ±180° so it can go round more than once */
      const q = c.q0.clone().invert().multiply(pivot.quaternion), a = 2 * Math.atan2(q.x, q.w) / D2R;
      let dA = a - (((c.lastA % 360) + 540) % 360 - 180); dA = ((dA + 540) % 360) - 180;
      c.lastA += dA; c.setV(Math.round(c.lastA));
    }
    c.res = null; c.pose();
  };
  c.onDragChange = e => { controls.enabled = !e.value; c.drag = e.value; if (!e.value) { c.gizmo(); requestRender(); } };
  
  beginCmd(c); c.init();
}
/* Otevřít ve sliceru: a 3MF ready for the chosen slicer: the bodies put on its bed (each laid on the bed and set out
   side by side, or the whole model as it is), centred on the bed, as separate objects or one object with parts. A page
   in the browser cannot start a program, so the file is saved (or on a phone shared straight to the slicer app). */
const SLICERS = { bambu: { name: 'Bambu Studio', bed: [256, 256] }, prusa: { name: 'PrusaSlicer', bed: [250, 210] }, orca: { name: 'OrcaSlicer', bed: [256, 256] }, cura: { name: 'Cura', bed: [220, 220] } };
function slicerLayout(bodies, mode, bed) {
  const gap = 5, out = [];
  if (mode === 'keep') {
    const bb = K.bbox(bodies.flatMap(b => b.polys)), sh = [bed[0] / 2 - (bb.min[0] + bb.max[0]) / 2, bed[1] / 2 - (bb.min[1] + bb.max[1]) / 2, -bb.min[2]];
    return { list: bodies.map(b => ({ id: b.id, name: bodyName(b), sh, polys: K.translate(b.polys, sh) })), size: [bb.max[0] - bb.min[0], bb.max[1] - bb.min[1]] };
  }
  /* each body on the bed, set out in rows (biggest first), the whole layout centred */
  const items = bodies.map(b => { const bb = K.bbox(b.polys); return { b, bb, w: bb.max[0] - bb.min[0], d: bb.max[1] - bb.min[1] }; }).sort((x, y) => y.d - x.d || y.w - x.w);
  let x = 0, y = 0, row = 0, W = 0;
  for (const it of items) {
    if (x > 0 && x + it.w > bed[0]) { x = 0; y += row + gap; row = 0; }
    it.x = x; it.y = y; x += it.w + gap; row = Math.max(row, it.d); W = Math.max(W, it.x + it.w);
  }
  const H = y + row, ox = bed[0] / 2 - W / 2, oy = bed[1] / 2 - H / 2;
  for (const it of items) { const sh = [ox + it.x - it.bb.min[0], oy + it.y - it.bb.min[1], -it.bb.min[2]]; out.push({ id: it.b.id, name: bodyName(it.b), sh, polys: K.translate(it.b.polys, sh) }); }
  return { list: out, size: [W, H] };
}
function startSlicer() {
  const st = settings.slicer || {};
  const c = {
    sl: st.sl || 'bambu', mode: st.mode || 'arrange', parts: !!st.parts, bx: st.bx || 256, by: st.by || 256, colors: st.colors !== false,
    init() {
      const vis = cur.bodies.filter(b => bodiesVisible() && isVis(b.id));
      if (!vis.length) { endCmd(false); toast('Není co odeslat, model neobsahuje viditelná tělesa.'); return; }
      const share = !!(navigator.canShare && navigator.share);
      openDialog({ title: 'Otevřít ve sliceru', icon: 'slicer',
        fields: [{ k: 'opt', id: 'sl', label: 'Slicer', options: Object.entries(SLICERS).map(([k, v]) => [k, v.name]), value: this.sl },
          { k: 'num', id: 'bx', label: 'Podložka X', value: this.bx }, { k: 'num', id: 'by', label: 'Podložka Y', value: this.by },
          { k: 'seg', id: 'mode', label: 'Rozmístění', options: [['arrange', 'Díly vedle sebe'], ['keep', 'Jak jsou v modelu']], value: this.mode },
          { k: 'chk', id: 'parts', label: 'Jeden objekt složený z dílů', value: this.parts },
          { k: 'chk', id: 'colors', label: 'Poslat barvy (vícebarevný tisk)', value: this.colors },
          { k: 'note', id: 'cols' },
          { k: 'btns', id: 'go', label: '', options: share ? [['save', 'Uložit 3MF'], ['share', 'Sdílet do aplikace']] : [['save', 'Uložit 3MF']] },
          { k: 'note', id: 'n' }, { k: 'note', id: 'tip' }],
        onBtn: (id, v) => this.send(v),
        onChange: id => {
          if (id === 'sl') { this.sl = dlg.get('sl'); const b = SLICERS[this.sl].bed; this.bx = b[0]; this.by = b[1]; dlg.set('bx', this.bx); dlg.set('by', this.by); }
          if (id === 'bx' || id === 'by') { const x = dlg.get(id); if (isFinite(x) && x > 10) this[id] = x; }
          if (id === 'mode') this.mode = dlg.get('mode');
          if (id === 'parts') this.parts = !!dlg.get('parts');
          if (id === 'colors') this.colors = !!dlg.get('colors');
          this.update();
        } });
      dlg.okLabel('Zavřít');
      this.update();
    },
    layout() { return slicerLayout(cur.bodies.filter(b => bodiesVisible() && isVis(b.id)), this.mode, [this.bx, this.by]); },
    update() {
      clearGroup(G.preview);
      const L = this.layout(), name = SLICERS[this.sl].name, big = L.size[0] > this.bx + 0.01 || L.size[1] > this.by + 0.01;
      /* the bed outline and the bodies as they will lie on it (the model's origin at the bed's corner) */
      const bx = this.bx, by = this.by, o = [0, 0, 0];
      G.preview.add(segLine([[0, 0, 0], [bx, 0, 0], [bx, by, 0], [0, by, 0], [0, 0, 0]].map(p => K.vadd(p, o)), big ? tok.danger : tok.orange));
      for (const it of L.list) G.preview.add(previewMesh(it.polys, 'new'));
      dlg.set('n', (big ? '!Díly se na podložku ' + fmtc(bx, 0) + ' × ' + fmtc(by, 0) + ' mm nevejdou (' + fmtc(L.size[0], 0) + ' × ' + fmtc(L.size[1], 0) + ' mm); zkuste Rozdělit na díly. ' : '') + `${L.list.length} ${L.list.length === 1 ? 'těleso' : L.list.length < 5 ? 'tělesa' : 'těles'} pro ${name}, rozmístění ${fmtc(L.size[0], 0)} × ${fmtc(L.size[1], 0)} mm.`);
      const hc = hasColors(); dlg.show('colors', hc); dlg.show('cols', hc && this.colors);
      if (hc && this.colors) { const sl = filamentSlots(L.list); dlg.set('cols', sl.length > 1 ? 'Filamenty: ' + sl.map((c, i) => `${i + 1} = ${rColorName(c)}`).join(', ') + '. Ve sliceru nastavte filamentům tyto barvy; plochy jsou obarvené jako vícebarevný tisk (PrusaSlicer, Bambu Studio, OrcaSlicer).' : 'Model má jednu barvu: ' + rColorName(sl[0] || R_DEF_BODY.c) + '.'); }
      dlg.set('tip', `Prohlížeč neumí slicer spustit sám: uložte 3MF a otevřete ho v aplikaci ${name} (dvojklikem na soubor, přetažením do okna nebo Soubor › Importovat). ` + (this.parts ? 'Jako jeden objekt z dílů: díly drží svá místa a každý může mít jiný filament. ' : 'Každé těleso je samostatný objekt. ') + 'Na telefonu můžete soubor Sdílet rovnou do aplikace sliceru.');
      requestRender();
    },
    async send(how) {
      settings.slicer = { sl: this.sl, mode: this.mode, parts: this.parts, bx: this.bx, by: this.by, colors: this.colors }; saveSettings();
      const L = this.layout(), z = threeMfBytes(this.parts, L.list, this.colors && hasColors()); if (!z) return;
      const fn = fileBase() + '.3mf';
      if (how === 'share') {
        try { const file = new File([z], fn, { type: 'model/3mf' }); if (navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: doc.name || 'model' }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
        toast('Sdílení souboru tady není dostupné, soubor se uloží.');
      }
      saveFile(fn, z, '3MF uloženo, otevřete ho v aplikaci ' + SLICERS[this.sl].name);
    },
    ok() { endCmd(false); return null; },
    cleanup() {}
  };
  beginCmd(c); c.init();
}
/* ================= Nápověda: the user manual inside the app (js/manual.js, built from the manual doc) =================
   A window with the chapters on the left, a search field and the text; openManual(term) opens it at the paragraph or
   heading that names the term (a tool's name from its dialog), highlighted. Works offline (the manual is part of the app). */
function mdInline(t) {
  const e = x => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return e(t).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\s][^*]*?)\*(?!\*)/g, '$1<i>$2</i>')
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>').replace(/\\([*_`[\]#-])/g, '$1');
}
function mdRender(md) {
  const L = md.split('\n'), out = [], toc = []; let i = 0, hid = 0;
  const cells = l => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
  while (i < L.length) {
    const l = L[i];
    if (!l.trim()) { i++; continue; }
    let m = l.match(/^(#{1,4}) (.*)$/);
    if (m) { const lv = m[1].length, id = 'mh' + (++hid); if (lv > 1) toc.push({ id, lv, t: m[2] }); out.push(`<h${lv} id="${id}">${mdInline(m[2])}</h${lv}>`); i++; continue; }
    if (/^\|/.test(l)) {
      const rows = []; while (i < L.length && /^\|/.test(L[i])) rows.push(L[i++]);
      const head = cells(rows[0]), body = rows.slice(/^\|[\s:|-]+\|?$/.test(rows[1] || '') ? 2 : 1).map(cells);
      out.push(`<div class="mtab"><table><thead><tr>${head.map(c => `<th>${mdInline(c)}</th>`).join('')}</tr></thead><tbody>${body.map(r => `<tr>${r.map(c => `<td>${mdInline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue;
    }
    if (/^\s*([-*]|\d+\.) /.test(l)) {
      const ord = /^\s*\d+\./.test(l), items = [];
      while (i < L.length && /^\s*([-*]|\d+\.) /.test(L[i])) { let t = L[i++].replace(/^\s*([-*]|\d+\.) /, ''); while (i < L.length && /^\s{2,}\S/.test(L[i]) && !/^\s*([-*]|\d+\.) /.test(L[i])) t += ' ' + L[i++].trim(); items.push(t); }
      out.push(`<${ord ? 'ol' : 'ul'}>${items.map(t => `<li>${mdInline(t)}</li>`).join('')}</${ord ? 'ol' : 'ul'}>`);
      continue;
    }
    let t = l; i++;
    while (i < L.length && L[i].trim() && !/^(#{1,4} |\||\s*([-*]|\d+\.) )/.test(L[i])) t += ' ' + L[i++].trim();
    out.push(`<p>${mdInline(t)}</p>`);
  }
  return { html: out.join(''), toc };
}
let manualDoc = null;
function openManual(term) {
  closeMenu && closeMenu();
  let box = $('#manual');
  if (!box) {
    if (!manualDoc) manualDoc = mdRender(self.SKICA_MANUAL || '# Příručka\n\nPříručka není k dispozici.');
    box = document.createElement('div'); box.id = 'manual'; box.className = 'manual'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Nápověda');
    box.innerHTML = `<div class="mn-box"><div class="mn-head"><span class="ico">${svg('help', 18)}</span><b>Nápověda</b><input type="search" id="mn-q" placeholder="Hledat v příručce" autocomplete="off"><button class="ibtn" id="mn-x" aria-label="Zavřít">${svg('close', 14)}</button></div>
      <div class="mn-main"><nav class="mn-toc" translate="no">${manualDoc.toc.map(h => `<a href="#" data-h="${h.id}" class="lv${h.lv}">${mdInline(h.t)}</a>`).join('')}</nav><div class="mn-text" translate="no">${manualDoc.html}</div></div>
      <div class="mn-foot" id="mn-st"></div></div>`;
    document.body.appendChild(box);
    const txt = $('.mn-text', box), st = $('#mn-st', box);
    $('#mn-x', box).onclick = () => { box.hidden = true; };
    box.addEventListener('pointerdown', e => { if (e.target === box) box.hidden = true; });
    box.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); box.hidden = true; } });
    $('.mn-toc', box).addEventListener('click', e => { const a = e.target.closest('[data-h]'); if (!a) return; e.preventDefault(); const h = document.getElementById(a.dataset.h); if (h) txt.scrollTop = h.offsetTop - txt.offsetTop - 6; });
    let hits = [], hi = 0, qT = null;
    const find = (q, jump) => {
      txt.querySelectorAll('mark').forEach(m => m.replaceWith(...m.childNodes)); txt.normalize();
      hits = []; hi = 0; q = (q || '').trim(); if (q.length < 2) { st.textContent = ''; return; }
      const w = document.createTreeWalker(txt, NodeFilter.SHOW_TEXT), ql = q.toLocaleLowerCase('cs'), nodes = []; let n;
      while ((n = w.nextNode())) if (n.nodeValue.toLocaleLowerCase('cs').includes(ql)) nodes.push(n);
      for (const node of nodes) {
        let cur = node;
        for (;;) { const k = cur.nodeValue.toLocaleLowerCase('cs').indexOf(ql); if (k < 0) break; const r = cur.splitText(k), rest = r.splitText(q.length), mk = document.createElement('mark'); r.replaceWith(mk); mk.appendChild(r); hits.push(mk); cur = rest; }
      }
      st.textContent = hits.length ? `Nalezeno ${hits.length}× – Enter skočí na další` : 'Nic nenalezeno';
      if (hits.length && jump !== false) show(0);
    };
    const show = k => { hits.forEach(m => m.classList.remove('on')); const m = hits[k]; if (!m) return; m.classList.add('on'); txt.scrollTop = m.offsetTop - txt.offsetTop - txt.clientHeight / 3; };
    const q = $('#mn-q', box);
    q.addEventListener('input', () => { clearTimeout(qT); qT = setTimeout(() => find(q.value), 200); });
    q.addEventListener('keydown', e => { if (e.key === 'Enter' && hits.length) { e.preventDefault(); hi = (hi + 1) % hits.length; show(hi); } });
    box.findTerm = find;
  }
  box.hidden = false;
  if (I18N && I18N.lang === 'en') $('#mn-st', box).textContent = 'The manual is in Czech only for now.';
  /* jump to the place that describes the tool: its heading, or the paragraph that starts with its name in bold */
  const txt = $('.mn-text', box);
  txt.querySelectorAll('.mn-on').forEach(x => x.classList.remove('mn-on'));
  if (term) {
    const els = [...txt.querySelectorAll('h2, h3, h4, p > b:first-child, td:first-child')], low = x => x.textContent.trim().toLocaleLowerCase('cs');
    /* the whole name first, then without its last words (Textura povrchu → Textura) */
    let el = null, words = String(term).replace(/[…:].*$/, '').trim().toLocaleLowerCase('cs').split(/\s+/);
    for (let first = true; !el && words.length; first = false) { const base = words.join(' '); el = els.find(x => low(x) === base) || (first && (els.find(x => low(x).startsWith(base)) || els.find(x => low(x).includes(base)))) || null; words.pop(); }
    const blk = el && (el.closest('p, tr, h2, h3, h4') || el);
    if (blk) { blk.classList.add('mn-on'); requestAnimationFrame(() => { txt.scrollTop = blk.offsetTop - txt.offsetTop - 10; }); $('#mn-q', box).value = ''; }
    else { $('#mn-q', box).value = term; box.findTerm(term); }
  } else txt.scrollTop = 0;
  setTimeout(() => $('#mn-q', box).focus({ preventScroll: true }), 50);
}
$('#helpbtn').addEventListener('click', () => openManual(''));
$('#m-help').addEventListener('click', () => { closeMenu(); openManual(''); });
window.addEventListener('keydown', e => {
  if (e.key === 'F1') { e.preventDefault(); openManual(dlg ? dlg.spec.title : sk ? '4. Skicování' : ''); }
});
function selectAll() {
  if (sk) { if (!sk.tool && sk.f.ents.length) { skSetSel(sk.f.ents.map((e, i) => i)); renderPalette(); redrawSketch(); toast(`Vybráno prvků skici: ${sk.f.ents.length}`); } return; }
  if (cmd && !sk && cmd.selectAll) { cmd.selectAll(); return; }
  if (sk || cmd) return;
  const ids = cur.bodies.filter(b => bodiesVisible() && isVis(b.id)).map(b => b.id);
  if (!ids.length) { toast('Model neobsahuje žádná viditelná tělesa.'); return; }
  sel = new Set(ids); tlSel = null; styleBodies(); renderBrowser(); renderTimeline(); updateInfo();
  toast(`Vybráno: ${plural(ids.length, 'těleso', 'tělesa', 'těles')}`);
}

/* ================= clipboard: copy, paste, duplicate ================= */
let clip = null;
function translateEnt(e, dx, dy) {
  const o = clone(e);
  if (o.t === 'slot') { o.x1 += dx; o.y1 += dy; o.x2 += dx; o.y2 += dy; }
  else if (o.pts) o.pts = o.pts.map(p => [p[0] + dx, p[1] + dy]);
  else { o.x += dx; o.y += dy; }
  return o;
}
function copySel() {
  if (sk) {
    const si = skSel(); if (!si.length) { toast('Vyberte prvek skici, který chcete kopírovat.'); return; }
    clip = { kind: 'ents', ents: si.map(i => clone(sk.f.ents[i])), n: 0 }; toast(si.length > 1 ? `Zkopírováno prvků skici: ${si.length}. Vložíte je Ctrl+V.` : 'Prvek skici zkopírován. Vložíte ho Ctrl+V.'); return;
  }
  if (cmd) return;
  if (!sel.size) { toast('Vyberte těleso, které chcete kopírovat.'); return; }
  clip = { kind: 'bodies', ids: [...sel] };
  toast(`Zkopírováno: ${plural(sel.size, 'těleso', 'tělesa', 'těles')}. Vložíte Ctrl+V.`);
}
function pasteClip() {
  if (sk) {
    if (!clip || clip.kind !== 'ents') { toast('Schránka neobsahuje prvek skici. Zkopírujte ho Ctrl+C.'); return; }
    clip.n++;
    /* the copy goes next to the original: along X in the top, front and back views, along Y in the side views
       (in plane coordinates: the plane direction closest to that world axis), shifted by its own width + 5 mm */
    const P = sk.f.plane, W = Math.abs(P.n[0]) > 0.9 ? [0, 1, 0] : [1, 0, 0];
    let du = W[0] * P.u[0] + W[1] * P.u[1] + W[2] * P.u[2], dv = W[0] * P.v[0] + W[1] * P.v[1] + W[2] * P.v[2]; const dl = Math.hypot(du, dv) || 1; du /= dl; dv /= dl;
    const proj = entityPolylines(clip.ents).flatMap(pl => pl.pts).map(q => q[0] * du + q[1] * dv);
    const width = proj.length ? Math.max(...proj) - Math.min(...proj) : 0, stepD = Math.ceil((width + 5) / settings.snap) * settings.snap, d = stepD * clip.n;
    const n0 = sk.f.ents.length;
    for (const e of clip.ents) { const c = translateEnt(e, d * du, d * dv); if (c.pts) c.pts = c.pts.map(q => [Math.round(q[0] * 1e4) / 1e4, Math.round(q[1] * 1e4) / 1e4]); sk.f.ents.push(c); }
    skSetSel(clip.ents.map((e, i) => n0 + i)); renderPalette(); redrawSketch(); toast('Vloženo'); return;
  }
  if (cmd) return;
  if (!clip || clip.kind !== 'bodies') { toast('Schránka je prázdná. Těleso zkopírujete Ctrl+C.'); return; }
  const ids = clip.ids.filter(id => meshes.has(id));
  if (!ids.length) { toast('Zkopírovaná tělesa už v modelu nejsou.'); return; }
  const bb = K.bbox(ids.flatMap(id => bodyById(id).polys));
  startMove(null, null, { bodies: ids, t: [Math.round((bb.max[0] - bb.min[0] + 5) * 10) / 10, 0, 0], r: [0, 0, 0], copy: true, count: 1, dir: 'free', paste: true });
}
function duplicateSel() {
  if (sk) {
    const si = skSel(); if (!si.length) { toast('Vyberte prvek skici, který chcete duplikovat.'); return; }
    const n0 = sk.f.ents.length; for (const i of si) sk.f.ents.push(translateEnt(sk.f.ents[i], 0, 0)); skSetSel(si.map((x, k) => n0 + k)); renderPalette(); redrawSketch(); toast('Duplikováno na stejné místo. Kopii přesunete tažením.'); return;
  }
  if (cmd) return;
  if (!sel.size) { toast('Vyberte těleso, které chcete duplikovat.'); return; }
  /* the copy stays exactly where the original is (like in the sketch); move it with Přesunout or by editing the feature */
  const ids = [...sel];
  const f = { id: newId(), type: 'move', bodies: ids, t: [0, 0, 0], r: [0, 0, 0], copy: true, count: 1, dir: 'free' };
  doc.features.splice(doc.marker, 0, f); doc.marker++;
  pushHist(); saveDoc();
  refreshBusy(() => { sel = new Set(cur.bodies.filter(b => b.from === f.id).map(b => b.id)); styleBodies(); renderBrowser(); updateInfo(); toast('Duplikováno na stejné místo. Kopie je vybraná, přesunete ji nástrojem Přesunout nebo dvojklikem na prvek v časové ose.'); });
}

/* ================= thread ================= */
const adjCache = new WeakMap();
function polyAdjacency(polys) {
  let a = adjCache.get(polys);
  if (!a) { a = polys.map(() => []); for (const e of K.edgeMapOf(polys).values()) if (e.ps.length === 2) { a[e.ps[0]].push(e.ps[1]); a[e.ps[1]].push(e.ps[0]); } adjCache.set(polys, a); }
  return a;
}
/* find the full cylindrical face that polygon pi belongs to */
function cylinderAt(polys, pi) {
  const adj = polyAdjacency(polys), p0 = polys[pi], lim = Math.cos(25 * D2R);
  let axis = null, nbA = -1;
  for (const nb of adj[pi]) {
    const d = K.vdot(p0.n, polys[nb].n);
    if (d < 0.99999 && d > lim) { const c = K.cross(p0.n, polys[nb].n); if (Math.hypot(c[0], c[1], c[2]) > 1e-6) { axis = K.vnorm(c); nbA = nb; break; } }
  }
  if (!axis) return null;
  /* grow over neighbours whose normal is perpendicular to the axis (breadth first, nearest first) */
  const grow = ok => {
    const g = new Set([pi]), order = [pi];
    for (let h = 0; h < order.length; h++) {
      const i = order[h];
      for (const nb of adj[i]) { if (g.has(nb)) continue; const q = polys[nb]; if (Math.abs(K.vdot(q.n, axis)) < 0.02 && K.vdot(q.n, polys[i].n) > lim && ok(nb)) { g.add(nb); order.push(nb); } }
    }
    return { g, order };
  };
  const tt = Math.abs(axis[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0], e1 = K.vnorm(K.cross(axis, tt)), e2 = K.cross(axis, e1);
  const fit = idx => {
    const p2 = []; for (const i of idx) for (const v of polys[i].v) p2.push([K.vdot(v, e1), K.vdot(v, e2)]);
    const A = p2[0]; let B = A, bd = 0, C = A, cd = 0;
    for (const q of p2) { const d = Math.hypot(q[0] - A[0], q[1] - A[1]); if (d > bd) { bd = d; B = q; } }
    for (const q of p2) { const d = Math.abs((B[0] - A[0]) * (q[1] - A[1]) - (B[1] - A[1]) * (q[0] - A[0])); if (d > cd) { cd = d; C = q; } }
    const D = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1]));
    if (Math.abs(D) < 1e-9) return null;
    const s = q => q[0] * q[0] + q[1] * q[1];
    const cx = (s(A) * (B[1] - C[1]) + s(B) * (C[1] - A[1]) + s(C) * (A[1] - B[1])) / D, cy = (s(A) * (C[0] - B[0]) + s(B) * (A[0] - C[0]) + s(C) * (B[0] - A[0])) / D;
    return { cx, cy, r: Math.hypot(A[0] - cx, A[1] - cy) };
  };
  /* a torus or other curved surface next to the cylinder has strips with the same kind of normals: fit the circle on the polygons
     nearest to the tapped one, keep only polygons lying on that cylinder and regrow from the tapped polygon through them */
  const first = grow(() => true);
  if (first.g.size < 6) return null;
  /* the axis lies where the normals of the tapped facet and its neighbour meet (seen along the axis): this finds the circle
     even when flat faces carry on from it (a rounded corner between flat sides), where fitting all the grown points would not */
  const f0 = (() => {
    const P2 = v => [K.vdot(v, e1), K.vdot(v, e2)], cen = q => { const c = [0, 0]; for (const v of q.v) { const t = P2(v); c[0] += t[0] / q.v.length; c[1] += t[1] / q.v.length; } return c; };
    const q1 = polys[nbA], c0 = cen(p0), c1 = cen(q1), n0 = [K.vdot(p0.n, e1), K.vdot(p0.n, e2)], n1 = [K.vdot(q1.n, e1), K.vdot(q1.n, e2)];
    const det = -n0[0] * n1[1] + n1[0] * n0[1]; if (Math.abs(det) < 1e-9) return fit(first.order.slice(0, Math.min(first.order.length, 40)));
    const bx = c1[0] - c0[0], by = c1[1] - c0[1], t = (-bx * n1[1] + n1[0] * by) / det;
    const cx = c0[0] + n0[0] * t, cy = c0[1] + n0[1] * t, v0 = P2(p0.v[0]);
    return { cx, cy, r: Math.hypot(v0[0] - cx, v0[1] - cy) };
  })();
  if (!f0) return null;
  const Q = K.vadd(K.vmul(e1, f0.cx), K.vmul(e2, f0.cy)), planeDist = P => Math.abs(K.vdot(P.n, Q) - P.w), d0 = planeDist(p0);
  const onCyl = i => {
    const P = polys[i];
    if (!P.v.every(v => Math.abs(Math.hypot(K.vdot(v, e1) - f0.cx, K.vdot(v, e2) - f0.cy) - f0.r) < 0.03 * f0.r + 0.01)) return false;
    /* all facets of one cylinder lie at the same distance from its axis (a neighbouring torus strip lies a little further out) */
    return Math.abs(planeDist(P) - d0) < Math.max(1e-3, 5e-4 * f0.r);
  };
  const group = grow(onCyl).g;
  if (group.size < 6) return null;
  const pts = []; for (const i of group) for (const v of polys[i].v) pts.push(v);
  const p2 = pts.map(v => [K.vdot(v, e1), K.vdot(v, e2)]);
  const ff = fit(group); if (!ff) return null;
  const { cx, cy, r } = ff;
  const angs = [];
  for (const q of p2) { const d = Math.hypot(q[0] - cx, q[1] - cy); if (Math.abs(d - r) > 0.03 * r + 0.01) return null; angs.push(Math.atan2(q[1] - cy, q[0] - cx)); }
  angs.sort((x, y) => x - y);
  let gap = angs[0] + 2 * Math.PI - angs[angs.length - 1];
  for (let i = 1; i < angs.length; i++) gap = Math.max(gap, angs[i] - angs[i - 1]);
  const partial = gap > 1.2; /* only part of a cylinder (a rounded corner) */
  let t0 = Infinity, t1 = -Infinity; for (const v of pts) { const t = K.vdot(v, axis); if (t < t0) t0 = t; if (t > t1) t1 = t; }
  const base = K.vadd(K.vadd(K.vmul(e1, cx), K.vmul(e2, cy)), K.vmul(axis, t0));
  const cen = (() => { const q = [0, 0, 0]; for (const v of p0.v) { q[0] += v[0] / p0.v.length; q[1] += v[1] / p0.v.length; q[2] += v[2] / p0.v.length; } return q; })();
  const onAxis = K.vadd(K.vadd(K.vmul(e1, cx), K.vmul(e2, cy)), K.vmul(axis, K.vdot(cen, axis)));
  const internal = K.vdot(p0.n, K.vsub(cen, onAxis)) < 0;
  const r6 = x => Math.round(x * 1e4) / 1e4;
  /* orient the axis so it points up (or along the dominant positive world axis): offsets are then measured from the bottom */
  const dom3 = [0, 1, 2].reduce((m, k) => (Math.abs(axis[k]) > Math.abs(axis[m]) ? k : m), 2);
  let cOut = base, aOut = axis;
  if (axis[dom3] < 0) { cOut = K.vadd(base, K.vmul(axis, t1 - t0)); aOut = K.vmul(axis, -1); }
  return { c: cOut.map(r6), ax: aOut.map(r6), r: r6(r), len: r6(t1 - t0), internal, group, partial };
}
/* default 3D-print clearances on the diameter, from print tests: bolt / pin 0.15 mm, nut / hole 0.35 mm */
const TOL_HINGE = 0.35, TOL_LATCH = 0.3, TOL_FLEX_LIP = 0.15; /* from the user's test prints: hinges 0.35 (0.3 held the lid ajar at the hinge), latches 0.3; flex-hinge lip 0.15 (best fit in the bolt test) */
/* default clearance of a print-in-place joint: the pin hinge (Pant) 0.5 mm, the others 0.4 mm */
const jointGap = style => (style === 'hinge' ? 0.5 : 0.4);
const TOL_BOLT = 0.15, TOL_NUT = 0.35, TOL_TO = 0.3; /* twist-off: radial clearance between the lid's lugs / skirt and the neck */
const threadLabel = (d, p) => `M${fmtc(d, 1)} × ${fmtc(p, 2)}`;
/* Textura povrchu: a pattern (pebbles, honeycomb, knurling…) or a motif of one's own (a sketch, an SVG / DXF) on a
   cylindrical face */
/* an SVG made into a texture motif: closed outlines only, in mm, centred; curves thinned to 0.1 % of the motif's size
   (at most 6000 corners in all, a big drawing is thinned more), specks and repeated outlines dropped. Whatever the
   drawing's own size, the motif is then scaled to Šířka motivu. */
function svgMotif(text) {
  const r = Importers.parseSVG(text), k = r.scale || 1, loops = [];
  for (const e of r.ents) {
    if (e.t === 'circle' && e.r > 0) { const n = 48, pts = []; for (let i = 0; i < n; i++) { const a = 2 * Math.PI * i / n; pts.push([(e.x + e.r * Math.cos(a)) * k, (e.y + e.r * Math.sin(a)) * k]); } loops.push(pts); }
    else if (e.t === 'poly' && e.closed && e.pts.length >= 3) loops.push(e.pts.map(q => [q[0] * k, q[1] * k]));
  }
  if (!loops.length) throw new Error('V SVG nejsou žádné uzavřené tvary (motiv potřebuje vyplněné obrysy, ne jen čáry).');
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const L of loops) for (const q of L) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
  const W = x1 - x0, H = y1 - y0, D = Math.max(W, H) || 1, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  /* specks (smaller than 1/2000 of the drawing's area) go */
  let L2 = loops.map(L => L.map(q => [q[0] - cx, q[1] - cy])).filter(L => Math.abs(K.area2D(L)) > W * H * 5e-7);
  const seen = new Set(); L2 = L2.filter(L => { const key = [Math.round(K.area2D(L) / (D * D) * 1e6), ...L[0].map(x => Math.round(x / D * 1e4))].join(','); if (seen.has(key)) return false; seen.add(key); return true; });
  const thin = (L, tol) => { /* Douglas–Peucker on a closed loop, split at its two farthest points */
    if (L.length <= 6) return L;
    let far = 0, fd = -1; for (let i = 1; i < L.length; i++) { const d = (L[i][0] - L[0][0]) ** 2 + (L[i][1] - L[0][1]) ** 2; if (d > fd) { fd = d; far = i; } }
    const dp = A => { const keep = new Uint8Array(A.length); keep[0] = keep[A.length - 1] = 1; const st = [[0, A.length - 1]];
      while (st.length) { const [a, b] = st.pop(); const P = A[a], Q = A[b], dx = Q[0] - P[0], dy = Q[1] - P[1], l = Math.hypot(dx, dy) || 1e-12; let bi = -1, bd = tol;
        for (let i = a + 1; i < b; i++) { const d = Math.abs((A[i][0] - P[0]) * dy - (A[i][1] - P[1]) * dx) / l; if (d > bd) { bd = d; bi = i; } }
        if (bi >= 0) { keep[bi] = 1; st.push([a, bi], [bi, b]); } }
      return A.filter((_, i) => keep[i]); };
    const A = dp(L.slice(0, far + 1)), B = dp(L.slice(far).concat([L[0]]));
    const out = A.concat(B.slice(1, -1));
    return out.length >= 3 && Math.abs(K.area2D(out)) > 0 ? out : L;
  };
  let tol = D * 0.001, out;
  for (let it = 0; it < 12; it++) { out = L2.map(L => thin(L, tol)); if (out.reduce((t, L) => t + L.length, 0) <= 6000) break; tol *= 1.6; }
  /* shapes lying over one another are united now, once (then every copy of the motif is built quickly) */
  const rd = x => Math.round(x * 1e4) / 1e4, U = Engine.unionOutlines(out.map(L => L.map(q => [rd(q[0]), rd(q[1])])));
  out = U.loops.map(L => L.map(q => [rd(q[0]), rd(q[1])])).filter(L => L.length >= 3 && Math.abs(K.area2D(L)) > 1e-9);
  return { ents: out.map(L => ({ t: 'poly', pts: L, closed: true })), w: W, h: H, n: out.length, merged: U.merged, pts: out.reduce((t, L) => t + L.length, 0) };
}
const TEX_PAT_LABELS = [['pebbles', 'Kamínky'], ['hex', 'Plástev'], ['diamond', 'Kosočtverce (vroubkování)'], ['triangles', 'Trojúhelníky'], ['bricks', 'Cihly'], ['squares', 'Čtverce'], ['dots', 'Puntíky'], ['ribs', 'Žebrování'], ['chevron', 'Cikcak (šipky)'], ['basket', 'Pletení (košík)'], ['octagons', 'Osmiúhelníky']];
function startTexture(editIndex, f) {
  const sks = () => Array.from(cur.sketches.values()).filter(x => Engine.regions(x).length);
  const v0 = f ? { ...f } : { mode: 'cells', pattern: 'pebbles', op: 'raise', size: 6, gap: 0.8, height: 1, round: 0, rand: 60, seed: 1, z0: 0, z1: '', width: 20, rep: 6, rows: 1, rowGap: 3, stagger: false, angle: 0, zc: '', rot: 0 };
  const c = {
    editIndex, v: v0, body: f ? f.body : null, face: f ? (f.kind === 'plane' ? { kind: 'plane', n: f.n, w: f.w, p: f.p } : { c: f.c, ax: f.ax, r: f.r, len: f.len }) : null, hover: null, timer: null, tool: null,
    init() {
      if (!cur.bodies.length) { endCmd(false); toast('Model zatím neobsahuje žádné těleso.'); return; }
      const v = this.v, skOpts = sks().map(x => [x.id, x.name || 'Skica']);
      if (v.mode === 'motif' && !v.ents && !v.sketch && skOpts.length) v.sketch = skOpts[0][0];
      openDialog({
        title: 'Textura povrchu', icon: 'texture',
        fields: [{ k: 'sel', id: 'face', label: 'Plocha' },
          { k: 'seg', id: 'mode', label: 'Vzor', options: [['cells', 'Hotový vzor'], ['motif', 'Vlastní motiv']], value: v.mode === 'motif' ? 'motif' : 'cells' },
          { k: 'opt', id: 'pattern', label: 'Druh', options: TEX_PAT_LABELS, value: v.pattern || 'pebbles' },
          { k: 'opt', id: 'sketch', label: 'Skica', options: skOpts.length ? skOpts : [['', '(žádná skica s profilem)']], value: v.sketch || (skOpts[0] ? skOpts[0][0] : '') },
          { k: 'btns', id: 'svg', label: '', options: [['load', 'Načíst motiv ze SVG…'], ['sketch', 'Použít skicu']] },
          { k: 'seg', id: 'op', label: 'Provedení', options: [['raise', 'Vystouplý'], ['cut', 'Vyrytý']], value: v.op === 'cut' ? 'cut' : 'raise' },
          { k: 'num', id: 'size', label: 'Velikost buňky', value: v.size }, { k: 'num', id: 'gap', label: 'Spára', value: v.gap },
          { k: 'num', id: 'rot', label: 'Natočení vzoru', unit: '°', value: v.rot || 0 },
          { k: 'chk', id: 'around', label: 'Dokola na navazující plochy', value: !!v.around },
          { k: 'seg', id: 'whole', label: 'U okraje', options: [['fit', 'Vyplnit k okraji'], ['whole', 'Jen celé buňky']], value: v.whole === true ? 'whole' : 'fit' }, { k: 'num', id: 'height', label: 'Výška / hloubka', value: v.height }, { k: 'num', id: 'margin', label: 'Odsazení od kraje', value: v.margin || 0 }, { k: 'num', id: 'round', label: 'Zaoblení', unit: '%', value: v.round },
          { k: 'num', id: 'rand', label: 'Nepravidelnost', unit: '%', value: v.rand }, { k: 'btns', id: 'seedb', label: '', options: [['next', 'Jiné rozložení']] },
          { k: 'num', id: 'z0', label: 'Od (mm od začátku plochy)', value: v.z0 }, { k: 'num', id: 'z1', label: 'Do (prázdné = konec plochy)', value: v.z1 },
          { k: 'num', id: 'width', label: 'Šířka motivu', value: v.width }, { k: 'btns', id: 'fitw', label: '', options: [['fit', 'Přizpůsobit šířku']] }, { k: 'num', id: 'rep', label: 'Počet dokola', unit: '×', value: v.rep },
          { k: 'num', id: 'rows', label: 'Počet řad', unit: '×', value: v.rows }, { k: 'num', id: 'rowGap', label: 'Mezera mezi řadami', value: v.rowGap },
          { k: 'chk', id: 'stagger', label: 'Každou druhou řadu posunout', value: !!v.stagger },
          { k: 'num', id: 'angle', label: 'Natočení', unit: '°', value: v.angle }, { k: 'num', id: 'zc', label: 'Výška středu (prázdné = uprostřed)', value: v.zc },
          { k: 'note', id: 'n' }],
        onChange: id => {
          const g = dlg.get(id);
          if (id === 'mode') { v.mode = g === 'motif' ? 'motif' : 'cells'; if (v.mode === 'motif' && !v.ents && !v.sketch && dlg.get('sketch')) v.sketch = dlg.get('sketch'); }
          else if (id === 'sketch') { v.sketch = g; delete v.ents; delete v.entsName; }
          else if (id === 'stagger') v.stagger = g;
          else if (id === 'around') v.around = g;
          else if (id === 'whole') v.whole = g === 'whole';
          else if (['pattern', 'op'].includes(id)) v[id] = g;
          else if (['z1', 'zc'].includes(id)) { const raw = $(`#dialog [data-row="${id}"] input`); v[id] = raw && raw.value.trim() === '' ? '' : g; }
          else if (typeof g === 'number' && isFinite(g)) v[id] = g;
          this.update();
        },
        onBtn: (id, bv) => {
          if (id === 'seedb') { v.seed = (v.seed || 1) + 1; this.update(); }
          else if (id === 'fitw') { this.fitWidth(true); this.update(); }
          else if (id === 'svg') {
            if (bv === 'sketch') { delete v.ents; delete v.entsName; if (!v.sketch && dlg.get('sketch')) v.sketch = dlg.get('sketch'); this.update(); return; }
            const inp = document.createElement('input'); inp.type = 'file'; setAccept(inp, '.svg,image/svg+xml');
            inp.addEventListener('change', async () => {
              const file = inp.files && inp.files[0]; if (!file) return;
              try { this.loadSvg(await file.text(), file.name); } catch (e) { toast(e.message); }
            });
            inp.click();
          }
        }
      });
      this.update();
    },
    /* a motif from an SVG file: thinned and centred (svgMotif), sized to fit the face, kept in the step itself */
    loadSvg(text, name) {
      const m = svgMotif(text), v = this.v;
      v.mode = 'motif'; dlg.set('mode', 'motif'); v.ents = m.ents; v.entsName = name; this.svgInfo = m;
      /* a drawing loaded from a file starts as one motif: one row, one column (one round a cylinder) */
      v.rep = 1; v.rows = 1; dlg.set('rep', 1); dlg.set('rows', 1);
      /* the drawing's own size is often far too big (a logo of hundreds of mm): the width starts at what fits */
      if (!(v.width > 0) || v.width > m.w) v.width = Math.round(m.w * 10) / 10;
      this.fitWidth(false); dlg.set('width', v.width);
      this.update();
    },
    /* the widest the motif can be: round a cylinder (with the repeats and a little room between them), or across a flat face */
    maxWidth() {
      const fc = this.face; if (!fc) return null;
      if (fc.kind === 'plane') { try { const P = Engine.texPlaneFace((cur.bodies.find(b => b.id === this.body) || {}).polys || [], { ...fc, margin: this.v.margin }); return (P.x1 - P.x0 - Math.max(0, (this.v.rep || 1) - 1) * (this.v.rowGap || 0)) / Math.max(1, this.v.rep || 1); } catch (e) { return null; } }
      return Math.PI * 2 * fc.r / Math.max(1, Math.round(this.v.rep || 1)) * 0.97;
    },
    fitWidth(always) {
      const m = this.maxWidth(); if (!(m > 0)) return false;
      if (!always && !(this.v.width > m)) return false;
      this.v.width = Math.floor(m * 10) / 10; dlg.set('width', this.v.width); return true;
    },
    feature() {
      const v = this.v, out = { id: f ? f.id : 'tmp', type: 'texture', body: this.body, ...this.face, mode: v.mode === 'motif' ? 'motif' : 'cells', op: v.op === 'cut' ? 'cut' : 'raise', height: v.height, ...(v.margin > 0 ? { margin: v.margin } : {}), ...(this.face && this.face.kind === 'plane' && v.around ? { around: true } : {}) };
      if (out.mode === 'motif') Object.assign(out, v.ents ? { ents: v.ents, entsName: v.entsName } : { sketch: v.sketch }, { width: v.width, rep: v.rep, rows: v.rows, rowGap: v.rowGap, stagger: !!v.stagger, angle: v.angle, zc: v.zc });
      else Object.assign(out, { pattern: v.pattern, whole: v.whole === true, size: v.size, gap: v.gap, round: v.round, rand: v.rand, seed: v.seed || 1, z0: v.z0, z1: v.z1, ...(Number(v.rot) ? { rot: v.rot } : {}) });
      return out;
    },
    update() {
      const v = this.v, fc = this.face, motif = v.mode === 'motif', plane = fc && fc.kind === 'plane';
      dlg.set('face', { text: fc ? (plane ? 'Rovná plocha' : `Válcová plocha Ø${fmtc(fc.r * 2, 2)} · délka ${fmtc(fc.len, 2)} mm`) : 'Klepněte na válcovou nebo rovnou plochu', has: !!fc, active: true });
      for (const k of ['pattern', 'size', 'gap', 'round']) dlg.show(k, !motif);
      dlg.show('rot', !motif && (plane || v.pattern !== 'pebbles')); /* random pebbles are not turned round a cylinder */
      for (const k of ['z0', 'z1']) dlg.show(k, !motif && !plane);
      dlg.show('around', !!plane);
      const rl = $('#dialog [data-row="rep"] label'), rt = plane ? 'Počet sloupců' : 'Počet dokola'; if (rl && rl.dataset.cz !== rt) { rl.dataset.cz = rt; rl.textContent = rt; }
      dlg.show('whole', !motif && v.pattern !== 'pebbles' && v.pattern !== 'ribs');
      dlg.show('rand', !motif && v.pattern === 'pebbles'); dlg.show('seedb', !motif && v.pattern === 'pebbles');
      dlg.show('round', !motif && v.op !== 'cut');
      for (const k of ['sketch', 'width', 'fitw', 'rep', 'rows', 'angle', 'zc']) dlg.show(k, motif);
      dlg.show('rowGap', motif && (v.rows > 1 || (plane && v.rep > 1))); dlg.show('stagger', motif && v.rows > 1); dlg.show('zc', motif && !plane);
      dlg.show('sketch', motif && !v.ents); dlg.show('svg', motif);
      $$('#dialog [data-btn="svg"]').forEach(b => { if (b.dataset.v === 'sketch') b.hidden = !v.ents || !sks().length; });
      setPrompt(fc ? 'Klepnutím na jinou plochu výběr změníte.' : 'Klepněte na vnější válcovou plochu (plášť válce, nádoby…) nebo na rovnou plochu tělesa');
      clearTimeout(this.timer); clearGroup(G.preview); this.tool = null;
      if (!fc) { dlg.set('n', 'Vyberte válcovou nebo rovnou plochu.'); dlg.okEnabled(false); requestRender(); return; }
      if (motif && !v.ents && !v.sketch) { dlg.set('n', '!Vyberte skicu s uzavřeným profilem.'); dlg.okEnabled(false); requestRender(); return; }
      const svgNote = motif && v.ents ? `Motiv ze souboru ${v.entsName || ''}` + (this.svgInfo ? ` (${this.svgInfo.n} ${this.svgInfo.n === 1 ? 'tvar' : this.svgInfo.n < 5 ? 'tvary' : 'tvarů'}, ${fmtc(this.svgInfo.w, 1)} × ${fmtc(this.svgInfo.h, 1)} mm v souboru)` : '') + '. ' : '';
      dlg.set('n', svgNote + 'Počítám náhled…'); dlg.okEnabled(false);
      this.timer = setTimeout(() => {
        if (cmd !== this) return;
        try {
          const bp = (cur.bodies.find(b => b.id === this.body) || {}).polys || [];
          this.tool = Engine.textureTool(this.feature(), cur.sketches, bp);
          clearGroup(G.preview); G.preview.add(previewMesh(this.tool, v.op === 'cut' ? 'cut' : 'new'));
          const C = Math.PI * 2 * (fc.r || 0);
          let ring = '';
          if (plane && v.around) { try { const R = Engine.texRingFaces(bp, this.feature()); ring = ` · Dokola: ${R.faces.length} ${R.faces.length < 5 ? 'plochy' : 'ploch'} kolem osy ${['X', 'Y', 'Z'][R.axis.reduce((m, x, k) => (Math.abs(x) > Math.abs(R.axis[m]) ? k : m), 0)]}; úzké plošky (zaoblené rohy) se vynechají.`; } catch (e) { ring = ''; } }
          dlg.set('n', svgNote + (plane ? (motif ? 'Motivy jsou rozmístěné kolem středu plochy a oříznuté jejím obrysem.' : 'Vzor pokryje celou plochu a ořízne se jejím obrysem.') + ring : `Obvod plochy ${fmtc(C, 1)} mm. ` + (motif ? 'Motiv se navine na plášť.' : (() => { const Lt = Number(v.rot) ? Engine.texCylLattice(this.feature(), C) : null; return (Lt ? (Lt.ring ? 'Žebra vedou dokola jako prstence. ' : `Skutečné natočení ${fmtc(Lt.deg, 1)}° (doladěno, aby vzor dokola navazoval). `) : '') + 'Vzor se navine na plášť bez švu; spáry stojí 0,06 mm nad plochou.'; })())));
          dlg.okEnabled(true);
        } catch (e) { dlg.set('n', '!' + e.message); }
        requestRender();
      }, 300);
    },
    pick(ev) {
      const h = hitBodies(ev); if (!h) return null;
      const { pi } = polyOfHit(h), polys = h.object.userData.polys, id = h.object.userData.bodyId;
      if (this.hover && this.hover.polys === polys && this.hover.cyl && this.hover.cyl.group.has(pi)) return this.hover;
      if (this.hover && this.hover.polys === polys && this.hover.plane && this.hover.plane.group.has(pi)) return this.hover;
      const cy = cylinderAt(polys, pi);
      if (cy && !cy.partial && !cy.internal) return { id, polys, cyl: cy };
      /* a flat face: the whole planar area round the hit */
      const poly = polys[pi], at = h.point.toArray(), g = K.planarFace(polys, poly.n, poly.w, at);
      if (cy || !g || !g.length) return { id, polys };
      return { id, polys, plane: { group: new Set(g), n: poly.n.slice(), w: poly.w, p: at } };
    },
    onMove(ev) {
      const p = this.pick(ev);
      if (p !== this.hover) {
        this.hover = p; clearGroup(G.overlay);
        const grp = p && (p.cyl ? p.cyl.group : p.plane ? p.plane.group : null);
        if (grp) G.overlay.add(meshFromPolys([...grp].map(i => p.polys[i]), new THREE.MeshBasicMaterial({ color: tok.accent, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })));
        requestRender();
      }
      dom.style.cursor = p && (p.cyl || p.plane) ? 'pointer' : '';
    },
    onClick(ev) {
      const p = this.pick(ev); if (!p) return;
      if (!p.cyl && !p.plane) { toast('Texturu lze vytvořit na celé vnější válcové ploše nebo na rovné ploše.'); return; }
      this.body = p.id;
      if (p.plane) { this.face = { kind: 'plane', n: p.plane.n, w: p.plane.w, p: p.plane.p }; this.update(); return; }
      this.face = { c: p.cyl.c, ax: p.cyl.ax, r: p.cyl.r, len: p.cyl.len };
      if (!f && !this.sized) { this.sized = true; this.v.size = Math.max(2, Math.round(p.cyl.r * 2 * Math.PI / 36)); dlg.set('size', this.v.size); }
      this.update();
    },
    ok() { if (!this.tool || !this.face) return null; const out = this.feature(); out.id = f ? f.id : newId(); return out; },
    cleanup() { clearTimeout(this.timer); clearGroup(G.overlay); }
  };
  beginCmd(c); c.init();
}
function startThread(editIndex, f, preset) {
  const c = {
    editIndex, body: f ? f.body : null, face: f ? { c: f.c, ax: f.ax, r: f.r, len: f.len, internal: f.internal } : null,
    size: f ? f.size : 10, pitch: f ? f.pitch : 1.5, left: f ? !!f.left : false, full: f ? f.full !== false : true, tol: f ? (Number(f.tol) || 0) : TOL_BOLT, tolSet: !!f,
    length: f ? (f.length || 10) : 10, start: f ? (f.start || 0) : 0, fromEnd: f ? !!f.fromEnd : false,
    kind: f ? (f.kind || 'm') : (preset || 'm'),
    cl: f && ['bay', 'snap', 'tabs', 'mag'].includes(f.kind) ? { n: f.cN, w: f.cW, z: f.cZ, h: f.cH, a: f.cA, d: f.cD, sl: f.cSl, hid: !!f.cHid } : Engine.closureDefaults(preset || 'bay', 20),
    closure: f ? !!f.kind && f.kind !== 'm' : !!preset,
    rot: f ? Number(f.rot) || 0 : 0, refOff: f ? Number(f.refOff) || 0 : 0, /* the Uzávěr víčka command (twist-off, bayonet, snap, tabs, magnets); Závit is the metric thread */
    to: f && f.kind === 'to' ? { size: f.toSize, n: f.toN, h: f.toH, w: f.toW, a: f.toA, drop: f.toDrop, d: f.toD } : { ...Engine.toDefaults(82), size: 82 },
    hover: null, timer: null, tool: null, handles: [], hgrp: null, drag: null, hoverH: null,
    init() {
      if (!cur.bodies.length) { endCmd(false); toast('Model zatím neobsahuje žádné těleso.'); return; }
      openDialog({
        title: this.closure ? 'Uzávěr víčka' : 'Závit', icon: this.closure ? 'closure' : 'thread',
        fields: [{ k: 'sel', id: 'face', label: 'Plocha' }, { k: 'note', id: 'kind' },
          { k: 'opt', id: 'type', label: 'Druh', options: [['bay', 'Bajonet (pootočit a cvaknout)'], ['snap', 'Zacvakávací lem'], ['tabs', 'Pružné jazýčky'], ['mag', 'Magnety'], ['to', 'Twist-off (TO) – zavařovací sklenice']], value: this.kind },
          { k: 'num', id: 'cn', label: 'Počet čepů', unit: 'ks', value: this.cl.n },
          { k: 'num', id: 'cw', label: 'Šířka čepu', value: this.cl.w },
          { k: 'num', id: 'cz', label: 'Výška čepu', value: this.cl.z },
          { k: 'num', id: 'ch', label: 'Přesah čepu', value: this.cl.h },
          { k: 'num', id: 'ca', label: 'Pootočení', unit: '°', value: this.cl.a },
          { k: 'num', id: 'cd', label: 'Od dna víčka', value: this.cl.d },
          { k: 'num', id: 'csl', label: 'Zářezy ve víčku', unit: 'ks', value: this.cl.sl },
          { k: 'chk', id: 'chid', label: 'Skryté magnety (vložit při pauze tisku)', value: !!this.cl.hid },
          { k: 'num', id: 'crot', label: 'Natočení', unit: '°', value: this.rot },
          { k: 'opt', id: 'tosize', label: 'Velikost', options: Engine.TO_SIZES.map(d => [String(d), 'TO ' + d]), value: String(this.to.size) },
          { k: 'num', id: 'ton', label: 'Počet výstupků', unit: 'ks', value: this.to.n },
          { k: 'num', id: 'toh', label: 'Hloubka výstupků', value: this.to.h },
          { k: 'num', id: 'tow', label: 'Šířka výstupku', unit: '°', value: this.to.w },
          { k: 'num', id: 'toa', label: 'Délka chodu', unit: '°', value: this.to.a },
          { k: 'num', id: 'todrop', label: 'Pokles chodu', value: this.to.drop },
          { k: 'num', id: 'tod', label: 'Od dna víčka', value: this.to.d },
          { k: 'opt', id: 'size', label: 'Velikost', options: Engine.THREADS.map(([d, p]) => [String(d), threadLabel(d, p)]), value: String(this.size) },
          { k: 'num', id: 'pitch', label: 'Stoupání', value: this.pitch },
          { k: 'seg', id: 'hand', label: 'Směr', options: [['r', 'Pravý'], ['l', 'Levý']], value: this.left ? 'l' : 'r' },
          { k: 'num', id: 'tol', label: 'Vůle pro 3D tisk', value: this.tol },
          { k: 'chk', id: 'full', label: 'Po celé délce plochy', value: this.full },
          { k: 'seg', id: 'from', label: 'Měřit od', options: [['a', 'Spodní konec'], ['b', 'Horní konec']], value: this.fromEnd ? 'b' : 'a' },
          { k: 'num', id: 'start', label: 'Odsazení', value: this.start }, { k: 'num', id: 'length', label: 'Délka závitu', value: this.length },
          { k: 'note', id: 'n' }],
        onChange: id => {
          if (id === 'type') { this.kind = dlg.get('type'); try { localStorage.setItem('skicacad.closure', this.kind); } catch (e) { /* no storage */ } if (this.face) { if (!this.tolSet) { this.tol = this.kind !== 'm' ? TOL_TO : this.face.internal ? TOL_NUT : TOL_BOLT; dlg.set('tol', this.tol); } if (this.kind === 'to') this.suggestTO(); else if (this.kind !== 'm') this.suggestCl(); this.refEnd(); } }
          else if (id === 'chid') this.cl.hid = dlg.get('chid');
          else if (id === 'crot') { const v = dlg.get('crot'); if (isFinite(v)) this.rot = v; }
          else if (/^c(n|w|z|h|a|d|sl)$/.test(id)) { const v = dlg.get(id), k = id.slice(1); if (v >= 0) this.cl[k] = k === 'n' || k === 'sl' ? Math.round(v) : v; }
          else if (id === 'tosize') { const D = parseFloat(dlg.get('tosize')); this.to = { ...Engine.toDefaults(D), size: D }; this.fillTO(); }
          else if (/^to[nhwad]|^todrop$/.test(id)) { const v = dlg.get(id), k = { ton: 'n', toh: 'h', tow: 'w', toa: 'a', todrop: 'drop', tod: 'd' }[id]; if (v >= 0) this.to[k] = k === 'n' ? Math.max(1, Math.round(v)) : v; }
          else if (id === 'size') { this.size = parseFloat(dlg.get('size')); const t = Engine.THREADS.find(x => x[0] === this.size); if (t) { this.pitch = t[1]; dlg.set('pitch', t[1]); } }
          else if (id === 'pitch') { const v = dlg.get('pitch'); if (v > 0) this.pitch = v; }
          else if (id === 'hand') this.left = dlg.get('hand') === 'l';
          else if (id === 'tol') { const v = dlg.get('tol'); if (v >= 0 && v <= 1) { this.tol = v; this.tolSet = true; } }
          else if (id === 'full') this.full = dlg.get('full');
          else if (id === 'from') { this.fromEnd = dlg.get('from') === 'b'; this.calcOff(); }
          else if (id === 'length') { const v = dlg.get('length'); if (v > 0) { this.length = v; this.full = false; dlg.set('full', false); } }
          else if (id === 'start') { const v = dlg.get('start'); if (v >= 0) this.start = v; }
          this.update();
        }
      });
      this.hgrp = new THREE.Group(); G.overlay.add(this.hgrp);
      for (let i = 0; i < 2; i++) {
        const mk = g => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: tok.orange, depthTest: false, transparent: true })); m.renderOrder = 12; return m; };
        const cone = mk(new THREE.ConeGeometry(1, 2.6, 18)), ball = noRay(mk(new THREE.SphereGeometry(0.55, 12, 8)));
        const shaft = noRay(new THREE.Line(lineGeo([0, 0, 0, 0, 0, 0]), new THREE.LineBasicMaterial({ color: tok.orange, depthTest: false, transparent: true })));
        shaft.frustumCulled = false; shaft.renderOrder = 12;
        this.hgrp.add(cone, ball, shaft); this.handles.push({ cone, ball, shaft });
      }
      this.update();
    },
    setFace(bodyId, cyl) {
      this.body = bodyId; this.face = { c: cyl.c, ax: cyl.ax, r: cyl.r, len: cyl.len, internal: cyl.internal };
      /* default clearance by kind: a hole (nut side) needs more than a pin (bolt side) */
      if (!this.tolSet) { this.tol = this.kind !== 'm' ? TOL_TO : cyl.internal ? TOL_NUT : TOL_BOLT; dlg.set('tol', this.tol); }
      /* how thick the material behind the face is (a tube's wall): the thinnest of 12 directions round, at three heights */
      const b = bodyById(bodyId); this.wall = null;
      if (b) {
        const ax = K.vnorm(cyl.ax), e0 = K.vnorm(Math.abs(ax[2]) < 0.9 ? K.cross([0, 0, 1], ax) : K.cross([1, 0, 0], ax)), e1 = K.cross(ax, e0);
        let w = Infinity;
        for (const t of [0.25, 0.5, 0.75]) for (let i = 0; i < 12; i++) {
          const a = 2 * Math.PI * i / 12, rd = K.vadd(K.vmul(e0, Math.cos(a)), K.vmul(e1, Math.sin(a))), dir = cyl.internal ? rd : K.vmul(rd, -1);
          const p = K.vadd(K.vadd(cyl.c, K.vmul(ax, cyl.len * t)), K.vmul(rd, cyl.r));
          const d = Engine.rayExit(b.polys, K.vadd(p, K.vmul(dir, 0.01)), dir); if (d > 0) w = Math.min(w, d + 0.01);
        }
        if (isFinite(w)) this.wall = w;
      }
      const s = Engine.suggestThread(cyl.r, cyl.internal, this.wall, this.tol); this.size = s.d; this.pitch = s.p;
      dlg.set('size', String(s.d)); dlg.set('pitch', s.p);
      if (this.start > cyl.len) { this.start = 0; dlg.set('start', 0); }
      if (this.kind === 'to') this.suggestTO(); else if (this.kind !== 'm') this.suggestCl();
      this.refEnd();
      this.update();
    },
    /* twist-off: the size whose lid (or neck) this face is */
    suggestTO() { const s = Engine.suggestTO(this.face.r, this.face.internal, this.tol); this.to = { size: s.size, n: s.n, h: s.h, w: s.w, a: s.a, drop: s.drop, d: s.d }; this.fillTO(); },
    /* the defaults go by the lid's inside (a box: its outside plus the clearance), so a lid and its box get the same numbers */
    suggestCl() { const fc = this.face; this.cl = { ...Engine.closureDefaults(this.kind, fc.internal ? fc.r : fc.r + this.tol, fc.internal ? 0 : this.wall), hid: this.cl.hid }; const c = this.cl; for (const k of ['n', 'w', 'z', 'h', 'a', 'd', 'sl']) dlg.set('c' + k, c[k]); },
    fillTO() { const t = this.to; dlg.set('tosize', String(t.size)); dlg.set('ton', t.n); dlg.set('toh', t.h); dlg.set('tow', t.w); dlg.set('toa', t.a); dlg.set('todrop', t.drop); dlg.set('tod', t.d); },
    /* twist-off is measured from the lid's inside top (the end of the skirt the body closes) or from the neck's rim (the open end) */
    refEnd() {
      if (this.kind === 'm' || !this.face) return;
      const b = bodyById(this.body); if (!b) return;
      const fc = this.face, ax = K.vnorm(fc.ax), e0 = K.vnorm(Math.abs(ax[2]) < 0.9 ? K.cross([0, 0, 1], ax) : K.cross([1, 0, 0], ax));
      const closed = z => [0, 1, 2, 3].filter(i => { const a = Math.PI / 2 * i + 0.3, e1 = K.cross(ax, e0), rd = K.vadd(K.vmul(e0, Math.cos(a)), K.vmul(e1, Math.sin(a)));
        return Engine.pointInside(b.polys, K.vadd(K.vadd(fc.c, K.vmul(ax, z)), K.vmul(rd, fc.r - 0.3))); }).length >= 2;
      const top = closed(fc.len + 0.3), bot = closed(-0.3);
      if (top !== bot) { this.fromEnd = fc.internal ? top : bot; dlg.set('from', this.fromEnd ? 'b' : 'a'); }
      this.calcOff();
    },
    /* heights to go with the other part. On a box / neck (outside face): the lid's hollow must hold what is cut or added in it
       (need, from its top) and stay clear of a ledge under the neck. On a lid (inside face): the neck / box must reach past the
       lid's skirt (and past its own thread: needBox). Measured from the rim / the lid's top, the chamfer included */
    heightNote(need, needBox) {
      const fc = this.face, b = bodyById(this.body); if (!fc || !b) return { text: '' };
      const span = fc.len + (this.refOff || 0), r1 = x => fmtc(Math.ceil(x * 100 - 1e-6) / 100, 2), f1 = x => fmtc(Math.floor(x * 100 + 1e-6) / 100, 2);
      if (fc.internal) {
        const box = Math.max(span + 0.5, needBox || 0);
        return { text: ` ${this.kind === 'to' ? 'Hrdlo' : 'Krabička'} musí od okraje k lemu pod ${this.kind === 'to' ? 'ním' : 'uzávěrem'} měřit aspoň ${r1(box)} mm (dutina víčka je ${f1(span)} mm).` };
      }
      /* a ledge under the neck: material just past the face's far end, outside the face */
      const ax = K.vnorm(fc.ax), zf = this.fromEnd ? -0.3 : fc.len + 0.3, e0 = K.vnorm(Math.abs(ax[2]) < 0.9 ? K.cross([0, 0, 1], ax) : K.cross([1, 0, 0], ax)), e1 = K.cross(ax, e0);
      const ledge = [0, 1, 2, 3].filter(i => { const a = Math.PI / 2 * i + 0.4; return Engine.pointInside(b.polys, K.vadd(K.vadd(fc.c, K.vmul(ax, zf)), K.vadd(K.vmul(e0, Math.cos(a) * (fc.r + 0.5)), K.vmul(e1, Math.sin(a) * (fc.r + 0.5))))); }).length >= 2;
      if (!ledge) return { text: ` Dutina víčka hluboká aspoň ${r1(need)} mm.` };
      const max = span - 0.5;
      if (need > max + 1e-6) return { text: ` Lem pod ${this.kind === 'to' ? 'hrdlem' : 'uzávěrem'} je ${f1(span)} mm od okraje.`, warn: `Víčko potřebuje dutinu hlubokou ${r1(need)} mm, ale lem je už ${f1(span)} mm od okraje – zvyšte ${this.kind === 'to' ? 'hrdlo' : 'krabičku nad lemem'} aspoň o ${r1(need - max)} mm nebo zmenšete vzdálenost od okraje. ` };
      return { text: ` Dutina víčka hluboká ${r1(need)}–${f1(max)} mm (víc už by víčko dosedlo na lem ${f1(span)} mm pod okrajem).` };
    },
    offNote() { return this.refOff > 0.02 ? (this.face.internal ? ` · dno víčka je ${fmtc(this.refOff, 2)} mm za koncem plochy (měří se od dna)` : ` · okraj je ${fmtc(this.refOff, 2)} mm nad koncem plochy (měří se od okraje)`) : ''; },
    /* the rim (a box's top, a lid's inside top) may lie past the face's end – a chamfer or a rounding between them;
       distances count from the rim, as on the other part. Measured along the axis in four places, the middle value kept */
    calcOff() {
      this.refOff = 0;
      const b = bodyById(this.body), fc = this.face; if (!b || !fc || this.kind === 'm') return;
      const ax = K.vnorm(fc.ax), out = this.fromEnd ? ax : K.vmul(ax, -1), e0 = K.vnorm(Math.abs(ax[2]) < 0.9 ? K.cross([0, 0, 1], ax) : K.cross([1, 0, 0], ax)), e1 = K.cross(ax, e0);
      const z0 = this.fromEnd ? fc.len - 0.05 : 0.05, rr = Math.max(0.2, fc.internal ? fc.r - 1.2 : fc.r - Math.max(0.4, Math.min(3, (this.wall || 0.8) / 2))), hits = []; /* a box: the middle of its wall, past any chamfer */
      for (let i = 0; i < 4; i++) { const a = Math.PI / 2 * i + 0.4, p = K.vadd(K.vadd(fc.c, K.vmul(ax, z0)), K.vadd(K.vmul(e0, Math.cos(a) * rr), K.vmul(e1, Math.sin(a) * rr)));
        const t = Engine.rayHit(b.polys, p, out); if (t > 0) hits.push(t - 0.05); }
      if (hits.length < 2) return;
      hits.sort((x, y) => x - y); const m = hits[hits.length >> 1];
      if (m > 0.02 && m < 20) this.refOff = Math.round(m * 100) / 100;
    },
    /* thread region on the face as [a, b] measured from c along ax */
    span() {
      const L = this.face.len, st = Math.max(0, Math.min(L, this.start)), len = this.full ? L - st : Math.max(0, Math.min(L - st, this.length));
      return this.fromEnd ? [L - st - len, L - st] : [st, st + len];
    },
    setSpan(a, b) {
      const L = this.face.len;
      this.full = false; dlg.set('full', false);
      this.length = Math.round((b - a) * 1000) / 1000; this.start = Math.round((this.fromEnd ? L - b : a) * 1000) / 1000;
      dlg.set('length', this.length); dlg.set('start', this.start);
    },
    feature() {
      const t = this.to, c = this.cl, cm = { rot: this.rot, refOff: this.refOff }, to = this.kind === 'to' ? { ...cm, kind: 'to', toSize: t.size, toN: t.n, toH: t.h, toW: t.w, toA: t.a, toDrop: t.drop, toD: t.d }
        : ['bay', 'snap', 'tabs', 'mag'].includes(this.kind) ? { ...cm, kind: this.kind, cN: c.n, cW: c.w, cZ: c.z, cH: c.h, cA: c.a, cD: c.d, cSl: c.sl, cHid: !!c.hid, wall: this.wall } : {};
      return { id: f ? f.id : 'tmp', type: 'thread', body: this.body, ...this.face, size: this.size, pitch: this.pitch, left: this.left, tol: this.tol, full: this.full,
        length: this.length, start: this.start, fromEnd: this.fromEnd, ...to };
    },
    update() {
      const fc = this.face;
      /* the size list names the pitch in use (a fine one marked), not only the coarse one of the table */
      const sel = $('#dlg-size');
      if (sel) for (const o of sel.options) { const d = parseFloat(o.value), t = Engine.THREADS.find(x => x[0] === d); if (!t) continue; const cur = d === this.size && Math.abs(this.pitch - t[1]) > 1e-9;
        const txt = threadLabel(d, cur ? this.pitch : t[1]) + (cur ? (this.pitch < t[1] ? ' (jemný)' : ' (nenormalizovaný)') : ''); if (o.textContent !== txt) o.textContent = txt; }
      dlg.set('face', { text: fc ? `Válcová plocha Ø${fmtc(fc.r * 2, 2)}` : 'Klepněte na válcovou plochu', has: !!fc, active: true });
      dlg.set('kind', fc ? `${fc.internal ? 'Vnitřní závit (díra)' : 'Vnější závit (čep)'} · délka plochy ${fmtc(fc.len, 2)} mm` + (this.wall != null ? ` · stěna ${fmtc(this.wall, 2)} mm` : '') + (this.tol > 0 ? ` · vůle ${fc.internal ? 'zvětší' : 'zmenší'} závit o ${fmtc(this.tol, 2)} mm` : '') : 'Vyberte vnější plochu čepu nebo vnitřní plochu díry.');
      const TO = this.kind === 'to', CL = ['bay', 'snap', 'tabs', 'mag'].includes(this.kind), BAY = this.kind === 'bay', TABS = this.kind === 'tabs', MAG = this.kind === 'mag', M = this.kind === 'm', lid = !fc || fc.internal;
      dlg.show('type', this.closure); dlg.show('crot', !M);
      for (const id of ['size', 'pitch', 'full', 'start']) dlg.show(id, M);
      dlg.show('length', M && !this.full);
      for (const id of ['tosize', 'ton', 'toh', 'tod']) dlg.show(id, TO);
      dlg.show('tow', TO && lid); dlg.show('toa', TO && !lid); dlg.show('todrop', TO && !lid); dlg.show('hand', M || TO && !lid || BAY && lid);
      dlg.show('cn', BAY || MAG || TABS && lid); dlg.show('cw', BAY || MAG || TABS && lid); dlg.show('cz', BAY || MAG); dlg.show('ca', BAY || MAG);
      dlg.show('ch', CL && !MAG); dlg.show('cd', CL && !MAG); dlg.show('csl', this.kind === 'snap' && lid); dlg.show('chid', MAG); dlg.show('tol', !MAG);
      dlg.label('ch', BAY ? 'Přesah čepu' : TABS ? 'Výška háčku' : 'Výška lemu'); dlg.label('cd', lid ? 'Od dna víčka' : 'Od okraje');
      dlg.label('cn', BAY ? 'Počet čepů' : MAG ? 'Počet magnetů' : 'Počet jazýčků'); dlg.label('cw', BAY ? 'Šířka čepu' : MAG ? 'Průměr magnetu' : 'Šířka jazýčku');
      dlg.label('cz', BAY ? 'Výška čepu' : 'Výška magnetu'); dlg.label('ca', BAY ? 'Pootočení' : 'Roztečný průměr');
      const ua = $('#dialog [data-row="ca"] .u'); if (ua) ua.textContent = BAY ? '°' : 'mm';
      if (CL) { this.hgrp.visible = false; return this.updateCl(); }
      dlg.label('ton', lid ? 'Počet výstupků' : 'Počet chodů'); dlg.label('toh', lid ? 'Hloubka výstupků' : 'Výška závitu'); dlg.label('tod', lid ? 'Od dna víčka' : 'Od okraje hrdla');
      this.hgrp.visible = !!fc && !TO;
      if (TO) return this.updateTO();
      if (fc) {
        const vert = Math.abs(fc.ax[2]) > 0.7, lb = vert ? ['Spodní konec', 'Horní konec'] : ['Začátek plochy', 'Konec plochy'];
        $$('#dlg-from button').forEach((b, i) => { b.textContent = lb[i]; });
      }
      setPrompt(fc ? 'Oranžovými šipkami nastavíte začátek a konec závitu. Klepnutím na jinou válcovou plochu výběr změníte.' : 'Klepněte na válcovou plochu tělesa');
      this.hgrp.visible = !!fc;
      clearTimeout(this.timer);
      if (!fc) { dlg.set('n', ''); dlg.okEnabled(false); requestRender(); return; }
      const ref = fc.internal ? this.size - 1.0825 * this.pitch : this.size, dia = fc.r * 2;
      let warn = Math.abs(ref - dia) > Math.max(0.15 * ref, 0.3) ? `Průměr plochy Ø${fmtc(dia, 2)} neodpovídá velikosti ${threadLabel(this.size, this.pitch)} (${fc.internal ? 'díra pro ni má mít' : 'čep má mít'} Ø${fmtc(ref, 2)}). ` : '';
      /* a thread deeper than the wall behind the face cuts through it (a thin tube) */
      if (this.wall != null) {
        const depth = fc.internal ? (this.size + this.tol) / 2 - fc.r : fc.r - ((this.size - this.tol) / 2 - 0.6134 * this.pitch), left = this.wall - depth;
        if (left < 0.6) {
          const sg = Engine.suggestThread(fc.r, fc.internal, this.wall, this.tol);
          warn += (left <= 0.05 ? `Závit by prořízl stěnu (stěna ${fmtc(this.wall, 2)} mm, závit jde ${fmtc(depth, 2)} mm hluboko). ` : `Ze stěny zůstane jen ${fmtc(left, 2)} mm. `)
            + (sg.fits && (sg.d !== this.size || sg.p !== this.pitch) ? `Na tuto stěnu se hodí ${threadLabel(sg.d, sg.p)}. ` : sg.fits ? '' : 'Stěna je na závit příliš tenká – zesilte ji. ');
        }
      }
      dlg.set('n', warn + 'Počítám náhled…'); dlg.okEnabled(false);
      requestRender();
      this.timer = setTimeout(() => {
        if (cmd !== this) return;
        clearGroup(G.preview); this.tool = null;
        try {
          this.tool = Engine.threadTool(this.feature());
          G.preview.add(previewMesh(this.tool, 'cut'));
          dlg.set('n', warn ? '!' + warn.trim() : 'Červeně je materiál, který závit odebere.'); dlg.okEnabled(true);
        } catch (e) { dlg.set('n', '!' + e.message); }
        requestRender();
      }, this.drag ? 250 : 150);
    },
    updateCl() {
      const fc = this.face, c = this.cl, BAY = this.kind === 'bay', K2 = this.kind;
      setPrompt(fc ? 'Klepnutím na jinou válcovou plochu výběr změníte.' : 'Klepněte na vnitřní plochu víčka nebo vnější plochu krabičky');
      clearTimeout(this.timer);
      if (!fc) { dlg.set('kind', 'Vyberte vnitřní plochu víčka nebo vnější plochu krabičky.'); dlg.set('n', ''); dlg.okEnabled(false); requestRender(); return; }
      dlg.set('kind', (fc.internal ? { bay: 'Víčko – drážky pro čepy', snap: 'Víčko – drážka pro lem', tabs: 'Víčko – pružné jazýčky s háčky', mag: 'Víčko – kapsy na magnety ve dnu' }[K2]
        : { bay: 'Krabička – čepy', snap: 'Krabička – lem', tabs: 'Krabička – lem pro háčky', mag: 'Krabička – kapsy na magnety v okraji' }[K2]) + ` · Ø${fmtc(fc.r * 2, 2)} · délka plochy ${fmtc(fc.len, 2)} mm` + (this.wall != null ? ` · stěna ${fmtc(this.wall, 2)} mm` : '') + this.offNote());
      const pair = K2 === 'mag' ? `Na protikusu použijte stejný počet a roztečný průměr Ø${fmtc(c.a, 2)} mm. Kapsa Ø${fmtc(c.w + 0.2, 2)} × ${fmtc(c.z + 0.2, 2)} mm${c.hid ? ', zakrytá 0,6 mm – ve sliceru nastavte pauzu před uzavřením kapes a vložte magnety' : ''}; magnety v krabičce a ve víčku otočte opačnými póly k sobě.`
        : K2 === 'tabs' ? (fc.internal ? `Krabička k tomuto víčku: vnější Ø${fmtc(2 * (fc.r - this.tol), 2)}, lem ${fmtc(c.h, 2)} mm, ${fmtc(c.d, 2)} mm od okraje.` : `Víčko k této krabičce: vnitřní Ø${fmtc(2 * (fc.r + this.tol), 2)}, háčky ${fmtc(c.h, 2)} mm, ${fmtc(c.d, 2)} mm od dna víčka.`)
        : BAY ? (fc.internal ? `Krabička k tomuto víčku: vnější Ø${fmtc(2 * (fc.r - this.tol), 2)}, ${c.n} čepy ${fmtc(c.w, 2)} × ${fmtc(c.z, 2)} mm s přesahem ${fmtc(c.h, 2)} mm, ${fmtc(c.d, 2)} mm od okraje.`
        : `Víčko k této krabičce: vnitřní Ø${fmtc(2 * (fc.r + this.tol), 2)}, stěna aspoň ${fmtc(c.h + 0.8, 2)} mm, stejné čepy, ${fmtc(c.d, 2)} mm od dna víčka.`)
        : (fc.internal ? `Krabička k tomuto víčku: vnější Ø${fmtc(2 * (fc.r - this.tol), 2)}, lem ${fmtc(c.h, 2)} mm, ${fmtc(c.d, 2)} mm od okraje.`
          : `Víčko k této krabičce: vnitřní Ø${fmtc(2 * (fc.r + this.tol), 2)}, lem ${fmtc(c.h, 2)} mm, ${fmtc(c.d, 2)} mm od dna víčka.`);
      let warn = '';
      /* how deep the lid's hollow is to be (a box) / how tall the box above a ledge (a lid) */
      let hgt = '';
      if (K2 !== 'mag') {
        const tl = this.tol, need = BAY ? c.d + c.z + tl + 0.5 : K2 === 'snap' ? c.d + 0.3 + tl + c.h + 0.1 + 0.3 + 0.5 : c.d + 0.9 + 3 * c.h + 0.2;
        const H = this.heightNote(need, null); hgt = H.text; if (H.warn) warn += H.warn;
      }
      if (K2 === 'mag') { if (!fc.internal && this.wall != null && this.wall < c.w + 1.2) warn = `Stěna krabičky (${fmtc(this.wall, 2)} mm) je na magnet Ø${fmtc(c.w, 2)} tenká – zesilte okraj nebo zvolte menší magnet. `; }
      else if (K2 !== 'tabs' && fc.internal && this.wall != null && this.wall < (BAY ? c.h : c.h + 0.1) + 0.8) warn = `Stěna víčka (${fmtc(this.wall, 2)} mm) je na drážku slabá. `;
      dlg.set('n', warn + 'Počítám náhled…'); dlg.okEnabled(false); requestRender();
      this.timer = setTimeout(() => {
        if (cmd !== this) return;
        clearGroup(G.preview); this.tool = null;
        try {
          const T = Engine.closureTool(this.feature());
          if (T.add) G.preview.add(previewMesh(T.add, 'join'));
          for (const q of T.cuts) G.preview.add(previewMesh(q, 'cut'));
          this.tool = T;
          dlg.set('n', (warn ? '!' + warn : '') + (T.add ? 'Modře je přidaný materiál. ' : 'Červeně je odebraný materiál. ') + pair + hgt); dlg.okEnabled(true);
        } catch (e) { dlg.set('n', '!' + e.message); }
        requestRender();
      }, 150);
    },
    updateTO() {
      const fc = this.face, t = this.to;
      setPrompt(fc ? 'Klepnutím na jinou válcovou plochu výběr změníte.' : 'Klepněte na vnitřní plochu víčka nebo vnější plochu hrdla');
      clearTimeout(this.timer);
      if (!fc) { dlg.set('n', ''); dlg.okEnabled(false); requestRender(); return; }
      dlg.set('kind', (fc.internal ? 'Víčko – výstupky dovnitř' : 'Hrdlo – chody závitu ven') + ` · Ø${fmtc(fc.r * 2, 2)} · délka plochy ${fmtc(fc.len, 2)} mm` + (this.wall != null ? ` · stěna ${fmtc(this.wall, 2)} mm` : '') + this.offNote());
      /* the other part to go with it */
      const pair = fc.internal ? `Hrdlo k tomuto víčku: jádro Ø${fmtc(2 * (fc.r - t.h - this.tol), 2)}, závit ${t.n}× výška ${fmtc(t.h, 2)} mm, od okraje ${fmtc(t.d, 2)} mm.`
        : `Víčko k tomuto hrdlu: vnitřní Ø${fmtc(2 * (fc.r + t.h + this.tol), 2)}, ${t.n} výstupků hloubky ${fmtc(t.h, 2)} mm, ${fmtc(t.d, 2)} mm od dna víčka.`;
      let warn = '';
      if (fc.internal && this.wall != null && this.wall < 1) warn = `Stěna víčka (${fmtc(this.wall, 2)} mm) je na výstupky slabá. `;
      const tip = Math.max(0.4, 0.2 * t.h), H = this.heightNote(t.d + 1.6 * t.h + tip + 0.1, t.d + this.tol + t.h + 0.3); if (H.warn) warn += H.warn;
      if (!fc.internal && t.w > 0 && 360 / t.n - t.a < 15) warn += 'Mezi chody zbývá málo místa – výstupky víčka mezi ně nemusí projít. ';
      dlg.set('n', warn + 'Počítám náhled…'); dlg.okEnabled(false); requestRender();
      this.timer = setTimeout(() => {
        if (cmd !== this) return;
        clearGroup(G.preview); this.tool = null;
        try {
          this.tool = Engine.twistTool(this.feature());
          G.preview.add(previewMesh(this.tool, 'join'));
          dlg.set('n', (warn ? '!' + warn : '') + 'Modře je přidaný materiál. ' + pair + H.text); dlg.okEnabled(true);
        } catch (e) { dlg.set('n', '!' + e.message); }
        requestRender();
      }, 150);
    },
    /* handle geometry: point on the side of the cylinder facing the camera */
    frame() {
      const fc = this.face, ax = v3(fc.ax), c0 = v3(fc.c);
      const mid = c0.clone().addScaledVector(ax, fc.len / 2);
      let side = cam().position.clone().sub(mid); side.addScaledVector(ax, -side.dot(ax));
      if (side.lengthSq() < 1e-9) side = new V3(1, 0, 0).addScaledVector(ax, -ax.x);
      side.normalize();
      return { ax, c0, side, rr: fc.internal ? fc.r * 0.5 : fc.r + Math.max(1.5, fc.r * 0.15) };
    },
    onFrame() {
      if (!this.face) return;
      const { ax, c0, side, rr } = this.frame(), sp = this.span();
      [0, 1].forEach(i => {
        const o = this.handles[i], dir = ax.clone().multiplyScalar(i ? 1 : -1);
        const tip = c0.clone().addScaledVector(ax, sp[i]).addScaledVector(side, rr);
        const s = arrowSize(tip);
        o.cone.scale.setScalar(s); o.cone.quaternion.setFromUnitVectors(new V3(0, 1, 0), dir); o.cone.position.copy(tip).addScaledVector(dir, s * 2.2);
        o.ball.scale.setScalar(s); o.ball.position.copy(tip);
        const b = tip.clone().addScaledVector(dir, s * 1.2), pa = o.shaft.geometry.attributes.position;
        pa.setXYZ(0, tip.x, tip.y, tip.z); pa.setXYZ(1, b.x, b.y, b.z); pa.needsUpdate = true;
        const col = (this.drag ? this.drag.i === i : this.hoverH === i) ? tok.accent : tok.orange;
        o.cone.material.color.copy(col); o.ball.material.color.copy(col); o.shaft.material.color.copy(col);
      });
    },
    handleAt(ev) {
      if (!this.face || this.kind !== 'm') return -1;
      ray.setFromCamera(evNdc(ev), cam());
      for (let i = 0; i < 2; i++) { const cn = this.handles[i].cone; cn.updateMatrixWorld(true); if (ray.intersectObject(cn, false).length) return i; }
      return -1;
    },
    onDown(ev) {
      if (this.kind !== 'm') return false;
      const i = this.handleAt(ev); if (i < 0) return false;
      const { ax, c0, side, rr } = this.frame();
      this.drag = { i, a: c0.clone().addScaledVector(side, rr), dir: ax };
      controls.enabled = false; return true;
    },
    onDrag(ev) {
      const d = this.drag; if (!d) return;
      ray.setFromCamera(evNdc(ev), cam());
      const o = ray.ray.origin, r = ray.ray.direction, w0 = d.a.clone().sub(o), b = d.dir.dot(r), dd = d.dir.dot(w0), e = r.dot(w0), den = 1 - b * b;
      if (Math.abs(den) < 1e-6) return;
      const L = this.face.len, st = settings.gridSnap ? settings.snap : 0.01, minL = Math.max(this.pitch, st);
      let t = Math.round(((b * e - dd) / den) / st) * st;
      const sp = this.span();
      if (d.i === 0) { t = Math.max(0, Math.min(t, sp[1] - minL)); if (Math.abs(t - sp[0]) < 1e-9) return; this.setSpan(t, sp[1]); }
      else { t = Math.min(L, Math.max(t, sp[0] + minL)); if (Math.abs(t - sp[1]) < 1e-9) return; this.setSpan(sp[0], t); }
      this.update();
      const el = $('#dim'), px = evPx(ev);
      el.textContent = `Odsazení ${fmtc(this.start, 2)} mm · délka ${fmtc(this.length, 2)} mm`; el.hidden = false;
      el.style.left = px[0] + 'px'; el.style.top = px[1] + 'px';
    },
    onUp() { this.drag = null; controls.enabled = true; $('#dim').hidden = true; this.update(); },
    pick(ev) {
      const h = hitBodies(ev); if (!h) return null;
      const { pi } = polyOfHit(h), polys = h.object.userData.polys, id = h.object.userData.bodyId;
      if (this.hover && this.hover.polys === polys && this.hover.cyl && this.hover.cyl.group.has(pi)) return this.hover;
      const cy = cylinderAt(polys, pi); return { id, polys, cyl: cy && !cy.partial ? cy : null }; /* a thread needs a whole cylinder */
    },
    onMove(ev) {
      const hi = this.handleAt(ev), hv = hi >= 0 ? hi : null;
      if (hv !== this.hoverH) { this.hoverH = hv; requestRender(); }
      if (hv !== null) { dom.style.cursor = 'grab'; return; }
      const p = this.pick(ev);
      if (p !== this.hover) {
        this.hover = p;
        this.hgrp.parent && G.overlay.remove(this.hgrp);
        clearGroup(G.overlay); G.overlay.add(this.hgrp);
        if (p && p.cyl) G.overlay.add(meshFromPolys([...p.cyl.group].map(i => p.polys[i]), new THREE.MeshBasicMaterial({ color: tok.accent, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })));
        requestRender();
      }
      dom.style.cursor = p && p.cyl ? 'pointer' : '';
    },
    onClick(ev) {
      if (this.handleAt(ev) >= 0) return;
      const p = this.pick(ev);
      if (!p) return;
      if (!p.cyl) { toast('Závit lze vytvořit jen na celé válcové ploše (čep nebo díra).'); return; }
      this.setFace(p.id, p.cyl);
    },
    ok() { if (!this.tool || !this.face) return null; const out = this.feature(); out.id = f ? f.id : newId(); return out; },
    cleanup() { clearTimeout(this.timer); controls.enabled = true; $('#dim').hidden = true; }
  };
  beginCmd(c); c.init();
}

/* ================= scale finished bodies ================= */
/* dimension label next to the pointer while dragging */
function showDimAt(ev, text) { if (!ev) return; const el = $('#dim'), px = evPx(ev); el.textContent = text; el.hidden = false; el.style.left = px[0] + 'px'; el.style.top = px[1] + 'px'; }

function startScale(editIndex, f) {
  const c = {
    editIndex, all: f ? !!f.all : !sel.size, bodies: new Set(f ? (f.bodies || []) : [...sel]),
    s: f ? f.s.slice() : [1, 1, 1], uniform: f ? (f.s[0] === f.s[1] && f.s[1] === f.s[2]) : true, pivot: f ? (f.pivot || 'base') : 'base',
    box: new THREE.Box3(), highlight: new Set(),
    ids() { return this.all ? cur.bodies.map(b => b.id) : [...this.bodies].filter(id => meshes.has(id)); },
    init() {
      if (!cur.bodies.length) { endCmd(false); toast('Model zatím neobsahuje žádné těleso.'); return; }
      openDialog({
        title: 'Měřítko', icon: 'scale',
        fields: [{ k: 'chk', id: 'all', label: 'Celý model', value: this.all }, { k: 'sel', id: 'bodies', label: 'Tělesa' },
          { k: 'chk', id: 'uniform', label: 'Zachovat poměr stran', value: this.uniform },
          { k: 'num', id: 'factor', label: 'Měřítko', unit: '×', value: this.s[0] }, { k: 'xyz', id: 'fxyz', label: 'Měřítko (×)', value: this.s },
          { k: 'xyz', id: 'size', label: 'Rozměry (mm)', value: [0, 0, 0] },
          { k: 'btns', id: 'quick', label: 'Rychle', options: [['0.5', '50 %'], ['2', '200 %'], ['25.4', 'palce → mm']] },
          { k: 'opt', id: 'pivot', label: 'Střed změny', options: [['base', 'Spodní plocha (zůstane na podložce)'], ['center', 'Střed výběru'], ['origin', 'Počátek']], value: this.pivot },
          { k: 'note', id: 'n' }],
        onChange: (id, live) => {
          if (id === 'all') { this.all = dlg.get('all'); this.recenter(); return; }
          if (id === 'uniform') { this.uniform = dlg.get('uniform'); if (this.uniform) this.s = [this.s[0], this.s[0], this.s[0]]; }
          else if (id === 'factor') { const v = dlg.get('factor'); if (v > 0) this.s = [v, v, v]; else return; }
          else if (id === 'fxyz') { const v = dlg.get('fxyz'); if (v.every(x => x > 0)) this.s = v; else return; }
          else if (id === 'size') {
            const v = dlg.get('size'), o = this.orig();
            const j = [0, 1, 2].find(k => Math.abs(v[k] - o[k] * this.s[k]) > 1e-6);
            if (j === undefined || !(v[j] > 0) || !(o[j] > 1e-9)) return;
            const fj = v[j] / o[j];
            if (this.uniform) this.s = [fj, fj, fj]; else this.s[j] = fj;
          } else if (id === 'pivot') this.pivot = dlg.get('pivot');
          this.refreshFields(); this.apply();
        },
        onBtn: (id, v) => { const k = parseFloat(v); this.s = this.s.map(x => x * k); this.refreshFields(); this.apply(); }
      });
      transform.setMode('scale'); transform.setSpace('local');
      transform.addEventListener('objectChange', this.onGizmo);
      transform.addEventListener('dragging-changed', this.onDragChange);
      dom.addEventListener('pointermove', this.onPtr);
      dom.addEventListener('pointerdown', this.onPtrDown, true);
      this.recenter();
    },
    pivotObj: null, onGizmo: null, onDragChange: null, onPtr: null, onPtrDown: null, lastEv: null, downEv: null, startEv: null, axis: null, dragging: false, s0: null,
    pivotPt() { const mid = this.box.getCenter(new V3()); return this.pivot === 'origin' ? [0, 0, 0] : this.pivot === 'base' ? [mid.x, mid.y, this.box.min.z] : [mid.x, mid.y, mid.z]; },
    /* place the manipulator at the scaling centre and mirror the current factors in it */
    syncGizmo() {
      if (this.box.isEmpty()) { transform.detach(); return; }
      const cc = this.pivotPt();
      this.pivotObj.position.set(cc[0], cc[1], cc[2]); this.pivotObj.rotation.set(0, 0, 0);
      this.pivotObj.scale.set(1, 1, 1);
      if (transform.object !== this.pivotObj) transform.attach(this.pivotObj);
      requestRender();
    },
    /* size follows the pointer 1:1 in millimetres (independent of the current scale), snapped to the grid step */
    dragTo(ev) {
      const d0 = this.startEv; if (!d0) return;
      const ax = this.axis || 'XYZ', o = this.orig(), S0 = o.map((v, k) => v * this.s0[k]);
      const ks = [0, 1, 2].filter(k => ax.includes('XYZ'[k]));
      if (!ks.length) return;
      let delta;
      if (ks.length === 1) {
        const k = ks[0], dir = new V3(k === 0 ? 1 : 0, k === 1 ? 1 : 0, k === 2 ? 1 : 0), p = this.pivotObj.position;
        const t1 = lineParam(ev, p, dir), t0 = lineParam(d0, p, dir); if (t1 === null || t0 === null) return;
        delta = t1 - t0;
      } else delta = ((ev.clientX - d0.clientX) - (ev.clientY - d0.clientY)) * worldPerPx(this.pivotObj.position);
      const st = settings.gridSnap ? settings.snap : 0.01, snapS = v => Math.max(st, Math.round(v / st) * st);
      let k = ks[0]; for (const j of ks) if (S0[j] > S0[k]) k = j;
      if (this.uniform) { if (!(S0[k] > 1e-9)) return; const f = snapS(S0[k] + delta) / S0[k]; this.s = this.s0.map(v => v * f); }
      else { this.s = this.s0.slice(); for (const j of ks) if (o[j] > 1e-9) this.s[j] = snapS(S0[j] + delta) / o[j]; }
      this.refreshFields(); this.apply();
      const sz = o.map((v, j) => v * this.s[j]);
      showDimAt(ev, this.uniform ? `${fmtc(this.s[0] * 100, 1)} % · ${sz.map(v => fmtc(v, 1)).join(' × ')} mm` : ks.map(j => `${'XYZ'[j]}: ${fmtc(sz[j], 2)} mm`).join(' · '));
    },
    orig() { const s = this.box.getSize(new V3()); return [s.x, s.y, s.z]; },
    recenter() {
      const ids = this.ids(); this.box = new THREE.Box3();
      for (const id of ids) { const e = meshes.get(id); if (!e) continue; e.mesh.geometry.computeBoundingBox(); this.box.union(e.mesh.geometry.boundingBox); }
      this.highlight = new Set(ids);
      dlg.show('bodies', !this.all);
      dlg.set('bodies', this.all ? { text: 'Celý model', has: true, active: false } : bodySelText(new Set(ids)));
      setPrompt(this.all ? 'Táhněte kostičkami manipulátoru (střed = všechny osy) nebo zadejte měřítko či rozměry' : ids.length ? 'Táhněte kostičkami manipulátoru (střed = všechny osy). Klepnutím na těleso výběr změníte.' : 'Vyberte tělesa, jejichž velikost chcete změnit');
      dlg.okEnabled(ids.length > 0);
      this.refreshFields(); this.apply();
    },
    refreshFields() {
      dlg.show('factor', this.uniform); dlg.show('fxyz', !this.uniform);
      const r = x => Math.round(x * 1e5) / 1e5;
      this.s = this.s.map(x => Math.round(x * 1e9) / 1e9);
      dlg.set('factor', r(this.s[0])); dlg.set('fxyz', this.s.map(r));
      const o = this.orig();
      if (!this.box.isEmpty()) {
        dlg.set('size', o.map((v, k) => r(v * this.s[k])));
        dlg.set('n', `Původní rozměry ${o.map(v => fmtc(v, 2)).join(' × ')} mm`);
      }
    },
    matrix() {
      if (this.box.isEmpty()) return new THREE.Matrix4();
      const mid = this.box.getCenter(new V3()), s = this.s;
      const cc = this.pivot === 'origin' ? [0, 0, 0] : this.pivot === 'base' ? [mid.x, mid.y, this.box.min.z] : [mid.x, mid.y, mid.z];
      return new THREE.Matrix4().fromArray([s[0], 0, 0, 0, 0, s[1], 0, 0, 0, 0, s[2], 0, cc[0] * (1 - s[0]), cc[1] * (1 - s[1]), cc[2] * (1 - s[2]), 1]);
    },
    apply() {
      const M = this.matrix(), ids = new Set(this.ids());
      for (const [id, e] of meshes) {
        if (ids.has(id)) { e.mesh.matrixAutoUpdate = false; e.mesh.matrix.copy(M); e.mesh.matrixWorldNeedsUpdate = true; }
        else { e.mesh.matrixAutoUpdate = true; e.mesh.matrix.identity(); e.mesh.updateMatrix(); }
      }
      if (!this.dragging) this.syncGizmo();
      styleBodies();
    },
    onBody(id) { if (this.all) return; if (this.bodies.has(id)) this.bodies.delete(id); else this.bodies.add(id); this.recenter(); },
    onMove(ev) { dom.style.cursor = transform.axis ? 'grab' : hitBodies(ev) ? 'pointer' : ''; },
    onClick(ev) { const h = hitBodies(ev); if (h) this.onBody(h.object.userData.bodyId); },
    ok() {
      const ids = this.ids(); if (!ids.length || !this.s.every(x => x > 0)) return null;
      return { id: f ? f.id : newId(), type: 'scale', all: this.all, bodies: this.all ? [] : ids, s: this.s.slice(), pivot: this.pivot, pc: this.pivotPt().map(v => Math.round(v * 1000) / 1000) };
    },
    cleanup() {
      transform.removeEventListener('objectChange', this.onGizmo);
      transform.removeEventListener('dragging-changed', this.onDragChange);
      dom.removeEventListener('pointermove', this.onPtr);
      dom.removeEventListener('pointerdown', this.onPtrDown, true);
      transform.detach(); scene.remove(this.pivotObj); transform.setMode('translate'); transform.setSpace('world');
      for (const e of meshes.values()) { e.mesh.matrixAutoUpdate = true; e.mesh.matrix.identity(); e.mesh.position.set(0, 0, 0); e.mesh.rotation.set(0, 0, 0); e.mesh.updateMatrix(); }
      this.highlight = null; controls.enabled = true; $('#dim').hidden = true;
    }
  };
  c.pivotObj = new THREE.Object3D(); scene.add(c.pivotObj);
  c.onGizmo = () => {};
  c.onDragChange = e => {
    controls.enabled = !e.value; c.dragging = !!e.value;
    if (e.value) { c.s0 = c.s.slice(); c.axis = transform.axis; c.startEv = c.downEv ? { clientX: c.downEv.clientX, clientY: c.downEv.clientY } : null; }
    else { c.s0 = null; c.startEv = null; $('#dim').hidden = true; c.syncGizmo(); }
  };
  c.onPtr = e => { c.lastEv = e; if (c.dragging) c.dragTo(e); };
  c.onPtrDown = e => { c.downEv = e; };
  beginCmd(c); c.init();
}

/* ================= rotate finished model ================= */
const QUICK = [['x-', 'X −90°'], ['y-', 'Y −90°'], ['z-', 'Z −90°'], ['x+', 'X +90°'], ['y+', 'Y +90°'], ['z+', 'Z +90°']];
const roundDeg = v => { let d = Math.round(v / D2R * 100) / 100; if (Object.is(d, -0) || Math.abs(d) < 0.005) d = 0; return d; };
function startRotate(editIndex, f) {
  const pivot = new THREE.Object3D(); scene.add(pivot);
  const c = {
    editIndex, all: f ? !!f.all : false, bodies: new Set(f ? (f.bodies || []) : [...sel]), r: f ? f.r.slice() : [0, 0, 0],
    pivotMode: f ? (f.pivot || 'center') : 'center', ground: f ? !!f.ground : true, dragging: false, faceMode: false, center: new V3(), highlight: new Set(),
    ids() { return this.all ? cur.bodies.map(b => b.id) : [...this.bodies].filter(id => meshes.has(id)); },
    init() {
      if (!cur.bodies.length) { endCmd(false); toast('Model zatím neobsahuje žádné těleso.'); return; }
      openDialog({
        title: 'Otočit', icon: 'rotate',
        fields: [{ k: 'chk', id: 'all', label: 'Otočit celý model', value: this.all }, { k: 'sel', id: 'bodies', label: 'Tělesa' },
          { k: 'btns', id: 'quick', label: 'Rychle', options: QUICK }, { k: 'xyz', id: 'r', label: 'Úhel (°)', value: this.r },
          { k: 'opt', id: 'pivot', label: 'Střed otáčení', options: [['center', 'Střed výběru'], ['origin', 'Počátek']], value: this.pivotMode },
          { k: 'chk', id: 'ground', label: 'Položit na podložku (Z = 0)', value: this.ground },
          { k: 'btns', id: 'face', label: 'Plochou dolů', options: [['pick', 'Vybrat plochu v modelu']] }, { k: 'note', id: 'n' }],
        onChange: id => {
          /* angles and grounding only change the transform: no need to recompute the selection box */
          if (id === 'r') { this.r = dlg.get('r'); this.apply(true); return; }
          if (id === 'ground') { this.ground = dlg.get('ground'); this.apply(true); return; }
          if (id === 'all') this.all = dlg.get('all');
          if (id === 'pivot') this.pivotMode = dlg.get('pivot');
          this.recenter();
        },
        onBtn: (id, v) => {
          if (id === 'face') { this.faceMode = !this.faceMode; this.recenter(); return; }
          const ax = v[0] === 'x' ? new V3(1, 0, 0) : v[0] === 'y' ? new V3(0, 1, 0) : new V3(0, 0, 1);
          const q = new THREE.Quaternion().setFromAxisAngle(ax, (v[1] === '+' ? 1 : -1) * Math.PI / 2).multiply(this.quat());
          this.setQuat(q); this.apply(true);
        }
      });
      transform.setMode('rotate'); transform.setSpace('world');
      transform.addEventListener('objectChange', this.onGizmo);
      transform.addEventListener('dragging-changed', this.onDragChange);
      this.recenter();
    },
    quat() { return new THREE.Quaternion().setFromEuler(new THREE.Euler(this.r[0] * D2R, this.r[1] * D2R, this.r[2] * D2R, 'XYZ')); },
    setQuat(q) { const e = new THREE.Euler().setFromQuaternion(q, 'XYZ'); this.r = [roundDeg(e.x), roundDeg(e.y), roundDeg(e.z)]; dlg.set('r', this.r); },
    onGizmo: null, onDragChange: null,
    recenter() {
      const ids = this.ids(), box = new THREE.Box3();
      for (const id of ids) { const e = meshes.get(id); if (!e) continue; e.mesh.geometry.computeBoundingBox(); box.union(e.mesh.geometry.boundingBox); }
      this.highlight = new Set(ids);
      if (box.isEmpty()) transform.detach(); else { if (this.pivotMode === 'origin') this.center.set(0, 0, 0); else box.getCenter(this.center); transform.attach(pivot); }
      dlg.show('bodies', !this.all);
      dlg.set('bodies', this.all ? { text: 'Celý model', has: true, active: false } : bodySelText(new Set(ids)));
      const btn = $('#dialog [data-btn="face"]'); if (btn) { btn.setAttribute('aria-pressed', String(this.faceMode)); btn.textContent = this.faceMode ? 'Klepněte na plochu…' : 'Vybrat plochu v modelu'; }
      setPrompt(this.faceMode ? 'Klepněte na plochu, která má ležet na podložce' : this.all ? 'Otáčejte manipulátorem, rychlými tlačítky nebo zadejte úhly' : (ids.length ? 'Klepnutím na těleso výběr změníte' : 'Vyberte tělesa k otočení'));
      dlg.set('n', this.all ? `Otočí se ${plural(ids.length, 'těleso', 'tělesa', 'těles')} najednou.` : '');
      dlg.okEnabled(ids.length > 0);
      this.apply(true);
    },
    matrix() {
      const M = new THREE.Matrix4().fromArray(Engine.eulerMatrix(this.center.toArray(), [0, 0, 0], this.r));
      if (!this.ground) return M;
      const m = M.elements; let mz = Infinity;
      for (const id of this.ids()) {
        const e = meshes.get(id); if (!e) continue;
        const a = e.mesh.geometry.attributes.position.array;
        for (let i = 0; i < a.length; i += 3) { const z = m[2] * a[i] + m[6] * a[i + 1] + m[10] * a[i + 2] + m[14]; if (z < mz) mz = z; }
      }
      if (isFinite(mz)) m[14] -= mz;
      return M;
    },
    apply(fromFields) {
      if (fromFields) { pivot.position.copy(this.center); pivot.rotation.set(this.r[0] * D2R, this.r[1] * D2R, this.r[2] * D2R); }
      const M = this.matrix(), ids = new Set(this.ids());
      for (const [id, e] of meshes) {
        if (ids.has(id)) { e.mesh.matrixAutoUpdate = false; e.mesh.matrix.copy(M); e.mesh.matrixWorldNeedsUpdate = true; }
        else { e.mesh.matrixAutoUpdate = true; e.mesh.matrix.identity(); e.mesh.updateMatrix(); }
      }
      /* the manipulator follows the rotated selection (incl. the shift onto the bed); while dragging it must stay put */
      if (!this.dragging && transform.object === pivot) pivot.position.copy(this.center).applyMatrix4(M);
      styleBodies();
    },
    onBody(id) { if (this.all) return; if (this.bodies.has(id)) this.bodies.delete(id); else this.bodies.add(id); this.recenter(); },
    /* ---- angle scale just inside the rotation rings (between the ring and the free-rotation ball, so it does not catch the
       manipulator): a tick every 5°, a longer one every 15°; tapping a tick turns to that angle ---- */
    ticks: null, tickList: [], hoverTick: null,
    /* direction of angle a (radians) on the ring about axis k; 0° at +Y for X, +Z for Y, +X for Z, growing anticlockwise about the axis */
    ringDir(k, a) { const c2 = Math.cos(a), s2 = Math.sin(a); return k === 0 ? new V3(0, c2, s2) : k === 1 ? new V3(s2, 0, c2) : new V3(c2, s2, 0); },
    gizmoRadius() {
      const c3 = cam(), p = pivot.position;
      const factor = c3.isOrthographicCamera ? (c3.top - c3.bottom) / c3.zoom : p.distanceTo(c3.position) * Math.min(1.9 * Math.tan(Math.PI * c3.fov / 360) / c3.zoom, 7);
      return factor * transform.size / 7;
    },
    onFrame() {
      if (!this.ticks) {
        this.ticks = new THREE.Group(); scene.add(this.ticks);
        for (let k = 0; k < 3; k++) {
          const l = noRay(new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: HANDLE_AXIS_COL[k], depthTest: false, transparent: true, opacity: 0.85 })));
          l.renderOrder = 15; l.frustumCulled = false; this.ticks.add(l);
        }
        const hl = noRay(new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffd000, depthTest: false, transparent: true })));
        hl.renderOrder = 16; hl.frustumCulled = false; this.ticks.add(hl);
        const cur3 = noRay(new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ size: 7, sizeAttenuation: false, depthTest: false, transparent: true, vertexColors: true })));
        cur3.renderOrder = 16; cur3.frustumCulled = false; this.ticks.add(cur3);
      }
      const on = transform.object === pivot && !this.faceMode;
      this.ticks.visible = on; if (!on) { this.tickList = []; return; }
      const C = pivot.position, R = this.gizmoRadius(), toCam = cam().position.clone().sub(C).normalize();
      this.tickList = [];
      for (let k = 0; k < 3; k++) {
        const arr = [];
        for (let d = 0; d < 360; d += 5) {
          const u = this.ringDir(k, d * D2R);
          if (u.dot(toCam) < -0.05) continue; /* only the half of the ring facing the viewer, like the ring itself */
          const big = d % 15 === 0, a2 = C.clone().addScaledVector(u, R * 0.88), b2 = C.clone().addScaledVector(u, R * (big ? 0.74 : 0.8));
          arr.push(a2.x, a2.y, a2.z, b2.x, b2.y, b2.z);
          this.tickList.push({ k, d: d > 180 ? d - 360 : d, a: a2, b: b2 });
        }
        this.ticks.children[k].geometry.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
      }
      const h = this.hoverTick, hl = [];
      if (h) { const u = this.ringDir(h.k, h.d * D2R), a2 = C.clone().addScaledVector(u, R * 0.89), b2 = C.clone().addScaledVector(u, R * 0.71); hl.push(a2.x, a2.y, a2.z, b2.x, b2.y, b2.z); }
      this.ticks.children[3].geometry.setAttribute('position', new THREE.Float32BufferAttribute(hl, 3));
      /* current angle of each axis as a dot on its scale */
      const pts = [], cols = [];
      for (let k = 0; k < 3; k++) { const u = this.ringDir(k, this.r[k] * D2R); if (u.dot(toCam) < -0.05) continue; const q = C.clone().addScaledVector(u, R * 0.84); pts.push(q.x, q.y, q.z); const cc = new THREE.Color(HANDLE_AXIS_COL[k]); cols.push(cc.r, cc.g, cc.b); }
      const g2 = this.ticks.children[4].geometry; g2.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g2.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    },
    tickAt(ev) {
      if (!this.tickList.length || this.dragging) return null;
      const [mx, my] = evPx(ev), lim = TOUCH ? 11 : 7, toCam = cam().position.clone().sub(pivot.position).normalize();
      /* where two scales cross (on the axes) prefer the ring that faces the viewer more */
      let best = null, bs = Infinity;
      for (const t of this.tickList) {
        const pa = toPx(t.a), pb = toPx(t.b); if (pa[2] >= 1) continue; const [dd] = segDist(mx, my, pa, pb); if (dd > lim) continue;
        const sc = dd - 3 * Math.abs(toCam.getComponent(t.k)); if (sc < bs) { bs = sc; best = t; }
      }
      return best;
    },
    onMove(ev) {
      const t = this.tickAt(ev);
      if ((t && t.k + ':' + t.d) !== (this.hoverTick && this.hoverTick.k + ':' + this.hoverTick.d)) { this.hoverTick = t; requestRender(); }
      /* over a tick the scale wins: the manipulator ignores the pointer, so a tap selects the angle instead of grabbing a ring */
      transform.enabled = !t; if (t) transform.axis = null;
      if (t) { dom.style.cursor = 'pointer'; showDimAt(ev, `${'XYZ'[t.k]}: ${fmtc(t.d, 0)}°`); return; }
      $('#dim').hidden = true;
      dom.style.cursor = hitBodies(ev) ? 'pointer' : '';
    },
    onClick(ev) {
      const t = this.tickAt(ev);
      if (t) { this.r[t.k] = t.d; dlg.set('r', this.r); this.apply(true); $('#dim').hidden = true; return; }
      const h = hitBodies(ev); if (!h) return;
      if (this.faceMode) {
        const { poly } = polyOfHit(h);
        const n = v3(poly.n).applyQuaternion(this.quat()).normalize();
        this.setQuat(new THREE.Quaternion().setFromUnitVectors(n, new V3(0, 0, -1)).multiply(this.quat()));
        this.faceMode = false; this.ground = true; dlg.set('ground', true);
        this.recenter(); return;
      }
      this.onBody(h.object.userData.bodyId);
    },
    ok() {
      const ids = this.ids(); if (!ids.length) return null;
      return { id: f ? f.id : newId(), type: 'rotate', all: this.all, bodies: this.all ? [] : ids, r: this.r.map(v => Math.round(v * 100) / 100), pivot: this.pivotMode, ground: this.ground, pc: this.center.toArray().map(v => Math.round(v * 1000) / 1000) };
    },
    cleanup(applied) {
      transform.removeEventListener('objectChange', this.onGizmo);
      transform.removeEventListener('dragging-changed', this.onDragChange);
      transform.detach(); scene.remove(pivot); transform.setMode('translate');
      resetBodyMatrices(applied);
      this.highlight = null;
      if (this.ticks) { scene.remove(this.ticks); disposeObj(this.ticks); this.ticks = null; }
      transform.enabled = true;
      $('#dim').hidden = true;
    }
  };
  c.onGizmo = () => { c.r = [roundDeg(pivot.rotation.x), roundDeg(pivot.rotation.y), roundDeg(pivot.rotation.z)]; dlg.set('r', c.r); c.apply(false); };
  c.onDragChange = e => { controls.enabled = !e.value; c.dragging = e.value; if (!e.value) c.apply(false); };
  beginCmd(c); c.init();
}
function applySnapToGizmo() {
  transform.setTranslationSnap(settings.gridSnap ? settings.snap : null);
  transform.setRotationSnap(settings.gridSnap ? 15 * D2R : null);
}

/* ================= shared: body selection for mirror / pattern ================= */
const plural = (n, a, b, c) => `${n} ${n === 1 ? a : n >= 2 && n <= 4 ? b : c}`;
function bodySelText(set) { const n = set.size; return { text: n ? plural(n, 'těleso', 'tělesa', 'těles') : 'Vyberte tělesa', has: n > 0, active: true }; }

/* ================= revolve ================= */
function axisOptions(sid) {
  const s = cur.sketches.get(sid), opts = [['u', 'Osa X skici'], ['v', 'Osa Y skici']];
  if (s) (s.ents || []).forEach((e, i) => { if (e.t === 'poly' && !e.closed && e.pts.length >= 2) opts.push([String(i), 'Čára ' + (i + 1)]); });
  return opts;
}
function startRevolve(editIndex, f) {
  const c = {
    editIndex, sketch: f ? f.sketch : null, regions: new Set(f ? f.regions : []), axis: f ? f.axis : null, angle: f ? f.angle : 360,
    op: f ? f.op : 'new', autoOp: !f, regionMeshes: [], tool: null,
    init() {
      const sketches = Array.from(cur.sketches.values());
      if (!sketches.length) { endCmd(false); toast('Nejprve vytvořte skicu s profilem a osou rotace (D).'); return; }
      if (!this.sketch) {
        const last = sketches[sketches.length - 1], regs = Engine.regions(last);
        if (regs.length === 1) { this.sketch = last.id; this.regions = new Set([regs[0].ei]); }
      }
      for (const s of sketches) {
        if (!isVis(s.id) && s.id !== this.sketch && s !== sketches[sketches.length - 1]) continue;
        for (const r of Engine.regions(s)) { const m = regionMesh(s.plane, r, tok.orange, 0.22, 0.02); m.userData = { sid: s.id, ei: r.ei }; this.regionMeshes.push(m); G.overlay.add(m); }
        G.overlay.add(sketchLines(s.plane, s.ents, tok.sketch, 0.05));
      }
      openDialog({
        title: 'Rotace', icon: 'revolve',
        fields: [{ k: 'sel', id: 'prof', label: 'Profil' }, { k: 'opt', id: 'axis', label: 'Osa', options: [['u', 'Osa X skici']] },
          { k: 'num', id: 'angle', label: 'Úhel', unit: '°', value: this.angle }, { k: 'opt', id: 'op', label: 'Operace', options: OPS, value: this.op }, { k: 'note', id: 'n' }],
        onChange: id => {
          if (id === 'angle') { const v = dlg.get('angle'); if (isFinite(v)) this.angle = v; }
          if (id === 'axis') { const v = dlg.get('axis'); this.axis = v === 'u' || v === 'v' ? v : parseInt(v, 10); }
          if (id === 'op') { this.op = dlg.get('op'); this.autoOp = false; }
          this.update();
        }
      });
      this.syncAxis();
      this.update();
    },
    syncAxis() {
      if (!this.sketch) return;
      const opts = axisOptions(this.sketch);
      const vals = opts.map(o => o[0]);
      if (this.axis === null || !vals.includes(String(this.axis))) this.axis = opts.length > 2 ? parseInt(opts[2][0], 10) : 'v';
      dlg.setOptions('axis', opts, String(this.axis));
    },
    feature() { return { id: f ? f.id : 'tmp', type: 'revolve', sketch: this.sketch, regions: Array.from(this.regions), axis: this.axis, angle: this.angle, op: this.op }; },
    update() {
      this.regionMeshes.forEach(m => { const on = m.userData.sid === this.sketch && this.regions.has(m.userData.ei); m.material.color.copy(on ? tok.accent : tok.orange); m.material.opacity = on ? 0.4 : 0.22; });
      clearGroup(G.preview); this.tool = null;
      const n = this.regions.size;
      dlg.set('prof', { text: n ? plural(n, 'profil', 'profily', 'profilů') : 'Vyberte profil', has: n > 0, active: true });
      setPrompt(n ? 'Zvolte osu a úhel rotace. Klepnutím na profil výběr změníte.' : 'Vyberte uzavřený profil skici');
      const s = cur.sketches.get(this.sketch);
      if (s) {
        try {
          const ax = Engine.revolveAxis({ axis: this.axis === null ? 'v' : this.axis }, s), P = s.plane, L = 400;
          const d = Math.hypot(ax.d[0], ax.d[1]), ux = ax.d[0] / d, uy = ax.d[1] / d;
          const a = P3(P, ax.p[0] - ux * L, ax.p[1] - uy * L, 0.1), b = P3(P, ax.p[0] + ux * L, ax.p[1] + uy * L, 0.1);
          const ln = noRay(new THREE.Line(lineGeo([a.x, a.y, a.z, b.x, b.y, b.z]), new THREE.LineBasicMaterial({ color: tok.accent, depthTest: false, transparent: true })));
          ln.renderOrder = 11; G.preview.add(ln);
        } catch (e) { /* axis drawn once valid */ }
      }
      if (!n) { dlg.set('n', ''); dlg.okEnabled(false); return requestRender(); }
      try {
        this.tool = Engine.toolForRevolve(this.feature(), cur.sketches);
        if (this.autoOp) { const o = anyOverlap(this.tool) ? 'join' : 'new'; if (o !== this.op) { this.op = o; dlg.set('op', o); } }
        G.preview.add(previewMesh(this.tool, this.op));
        dlg.set('n', ''); dlg.okEnabled(true);
      } catch (e) { dlg.set('n', '!' + e.message); dlg.okEnabled(false); }
      requestRender();
    },
    onMove(ev) { ray.setFromCamera(evNdc(ev), cam()); dom.style.cursor = ray.intersectObjects(this.regionMeshes, false)[0] ? 'pointer' : ''; },
    onClick(ev) {
      ray.setFromCamera(evNdc(ev), cam());
      this.regionMeshes.forEach(m => m.updateMatrixWorld(true));
      const h = ray.intersectObjects(this.regionMeshes, false)[0]; if (!h) return;
      const { sid, ei } = h.object.userData;
      if (sid !== this.sketch) { this.sketch = sid; this.regions = new Set([ei]); this.axis = null; this.syncAxis(); }
      else if (this.regions.has(ei)) this.regions.delete(ei); else this.regions.add(ei);
      this.update();
    },
    ok() { if (!this.tool) return null; const out = this.feature(); out.id = f ? f.id : newId(); return out; },
    after(out) { doc.vis[out.sketch] = false; }
  };
  beginCmd(c); c.init();
}

/* ================= mirror ================= */
function startMirror(editIndex, f) {
  const c = {
    editIndex, bodies: new Set(f ? f.bodies : [...sel]), plane: f ? f.plane : 'YZ', join: f ? !!f.join : false, highlight: null,
    init() {
      if (!cur.bodies.length) { endCmd(false); toast('Model zatím neobsahuje žádné těleso.'); return; }
      this.highlight = this.bodies;
      openDialog({
        title: 'Zrcadlit', icon: 'mirror',
        fields: [{ k: 'sel', id: 'bodies', label: 'Tělesa' }, { k: 'opt', id: 'plane', label: 'Rovina', options: [['YZ', 'Rovina YZ (osa X)'], ['XZ', 'Rovina XZ (osa Y)'], ['XY', 'Rovina XY (osa Z)']], value: this.plane },
          { k: 'chk', id: 'join', label: 'Spojit s originálem', value: this.join }],
        onChange: id => { if (id === 'plane') this.plane = dlg.get('plane'); if (id === 'join') this.join = dlg.get('join'); this.update(); }
      });
      this.update();
    },
    update() {
      clearGroup(G.preview);
      dlg.set('bodies', bodySelText(this.bodies));
      for (const id of this.bodies) { const b = bodyById(id); if (b) G.preview.add(previewMesh(K.mirror(b.polys, this.plane), 'new')); }
      setPrompt(this.bodies.size ? 'Klepnutím na těleso výběr změníte' : 'Vyberte tělesa, která chcete zrcadlit');
      dlg.okEnabled(this.bodies.size > 0); styleBodies();
    },
    onBody(id) { if (this.bodies.has(id)) this.bodies.delete(id); else this.bodies.add(id); this.update(); },
    onMove(ev) { const h = hitBodies(ev); dom.style.cursor = h ? 'pointer' : ''; },
    onClick(ev) { const h = hitBodies(ev); if (h) this.onBody(h.object.userData.bodyId); },
    ok() { if (!this.bodies.size) return null; return { id: f ? f.id : newId(), type: 'mirror', bodies: Array.from(this.bodies), plane: this.plane, join: this.join }; },
    cleanup() { this.highlight = null; }
  };
  beginCmd(c); c.init();
}

/* ================= pattern ================= */
function startPattern(editIndex, f) {
  const d = f || { kind: 'circ', axis: 'z', count: 6, angle: 360, nx: 3, dx: 20, ny: 1, dy: 20, join: false };
  const c = {
    editIndex, bodies: new Set(f ? f.bodies : [...sel]), p: { kind: d.kind, axis: d.axis || 'z', count: d.count || 6, angle: d.angle || 360, nx: d.nx || 3, dx: d.dx || 20, ny: d.ny || 1, dy: d.dy || 20, join: !!d.join }, highlight: null,
    init() {
      if (!cur.bodies.length) { endCmd(false); toast('Model zatím neobsahuje žádné těleso.'); return; }
      this.highlight = this.bodies;
      const p = this.p;
      openDialog({
        title: 'Pole', icon: 'pattern',
        fields: [{ k: 'sel', id: 'bodies', label: 'Tělesa' }, { k: 'seg', id: 'kind', label: 'Typ', options: [['circ', 'Kruhové'], ['rect', 'Obdélníkové']], value: p.kind },
          { k: 'opt', id: 'axis', label: 'Osa', options: [['z', 'Osa Z'], ['x', 'Osa X'], ['y', 'Osa Y']], value: p.axis },
          { k: 'num', id: 'count', label: 'Počet', unit: 'ks', value: p.count }, { k: 'num', id: 'angle', label: 'Celkový úhel', unit: '°', value: p.angle },
          { k: 'num', id: 'nx', label: 'Počet v X', unit: 'ks', value: p.nx }, { k: 'num', id: 'dx', label: 'Rozteč X', value: p.dx },
          { k: 'num', id: 'ny', label: 'Počet v Y', unit: 'ks', value: p.ny }, { k: 'num', id: 'dy', label: 'Rozteč Y', value: p.dy },
          { k: 'chk', id: 'join', label: 'Spojit s originálem', value: p.join }, { k: 'note', id: 'n' }],
        onChange: id => {
          if (id === 'kind') p.kind = dlg.get('kind');
          else if (id === 'axis') p.axis = dlg.get('axis');
          else if (id === 'join') p.join = dlg.get('join');
          else { const v = dlg.get(id); if (isFinite(v)) p[id] = (id === 'count' || id === 'nx' || id === 'ny') ? Math.max(1, Math.min(100, Math.round(v))) : v; }
          this.update();
        }
      });
      this.update();
    },
    feature() { return { id: f ? f.id : 'tmp', type: 'pattern', bodies: Array.from(this.bodies), ...this.p }; },
    update() {
      const p = this.p, circ = p.kind === 'circ';
      ['axis', 'count', 'angle'].forEach(k => dlg.show(k, circ)); ['nx', 'dx', 'ny', 'dy'].forEach(k => dlg.show(k, !circ));
      dlg.set('bodies', bodySelText(this.bodies));
      clearGroup(G.preview);
      let ok = this.bodies.size > 0, msg = '';
      if (ok) {
        try {
          const st = Engine.step({ bodies: cur.bodies.filter(b => this.bodies.has(b.id)), sketches: new Map(), n: 0 }, { ...this.feature(), join: false });
          const total = st.bodies.length - this.bodies.size;
          if (total > 300) throw new Error('Příliš mnoho kopií (víc než 300).');
          for (const b of st.bodies) if (!this.bodies.has(b.id)) G.preview.add(previewMesh(b.polys, 'new'));
          msg = total === 1 ? 'Vznikne 1 kopie.' : total <= 4 ? `Vzniknou ${total} kopie.` : `Vznikne ${total} kopií.`;
        } catch (e) { ok = false; msg = '!' + e.message; }
      }
      dlg.set('n', msg);
      setPrompt(this.bodies.size ? (circ ? 'Kruhové pole kolem osy procházející počátkem' : 'Obdélníkové pole ve směrech X a Y') : 'Vyberte tělesa pro pole');
      dlg.okEnabled(ok); styleBodies(); requestRender();
    },
    onBody(id) { if (this.bodies.has(id)) this.bodies.delete(id); else this.bodies.add(id); this.update(); },
    onMove(ev) { const h = hitBodies(ev); dom.style.cursor = h ? 'pointer' : ''; },
    onClick(ev) { const h = hitBodies(ev); if (h) this.onBody(h.object.userData.bodyId); },
    ok() { if (!this.bodies.size) return null; const out = this.feature(); out.id = f ? f.id : newId(); return out; },
    cleanup() { this.highlight = null; }
  };
  beginCmd(c); c.init();
}

/* ================= measure ================= */
/* snap targets of one body: corners, edge midpoints and circle/arc centres from the feature-edge chains (cached per mesh) */
const measureCache = new WeakMap();
function measureTargets(polys) {
  let t = measureCache.get(polys);
  if (t) return t;
  const pts = [], seen = new Set();
  const add = (p, kind, info) => { const k = kind + K.qk(p); if (seen.has(k)) return; seen.add(k); pts.push({ p: v3(p), kind, info }); };
  const chains = chainsFor(polys);
  for (const c of chains) {
    if (c.kind === 'line') {
      add(c.line.p0, 'v'); add(c.line.p1, 'v');
      add([(c.line.p0[0] + c.line.p1[0]) / 2, (c.line.p0[1] + c.line.p1[1]) / 2, (c.line.p0[2] + c.line.p1[2]) / 2], 'm', c);
    } else if (c.kind === 'arc') {
      add(c.pts[0], 'v'); add(c.pts[c.pts.length - 1], 'v'); add(c.circle.c, 'c', c);
    } else if (c.kind === 'circle') add(c.circle.c, 'c', c);
  }
  t = { pts, chains }; measureCache.set(polys, t); return t;
}
const MEASURE_KIND = { v: 'Vrchol', m: 'Střed hrany', c: 'Střed kružnice', e: 'Hrana', f: 'Plocha' };
function chainInfo(c) {
  if (!c) return '';
  if (c.kind === 'circle') return `Kružnice · Ø ${fmtc(2 * c.circle.r, 3)} mm`;
  if (c.kind === 'arc') return `Oblouk · R ${fmtc(c.circle.r, 3)} mm`;
  let L = 0; for (let i = 1; i < c.pts.length; i++) L += Math.hypot(c.pts[i][0] - c.pts[i - 1][0], c.pts[i][1] - c.pts[i - 1][1], c.pts[i][2] - c.pts[i - 1][2]);
  return `Hrana · délka ${fmtc(L, 3)} mm`;
}
function mpts(list, color, size) {
  const arr = []; for (const p of list) arr.push(p.x, p.y, p.z);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
  const o = noRay(new THREE.Points(g, new THREE.PointsMaterial({ color, size, sizeAttenuation: false, depthTest: false, transparent: true })));
  o.renderOrder = 13; return o;
}
/* what was picked, as geometry: a point, a straight edge (line) or a flat face (plane) */
function measureGeom(q) {
  if (q.kind === 'e' && q.chain && q.chain.kind === 'line') { const a = v3(q.chain.line.p0), b = v3(q.chain.line.p1); return { t: 'line', a, b, d: b.clone().sub(a).normalize() }; }
  if (q.kind === 'f' && q.flat) return { t: 'plane', o: q.p, n: q.n };
  return { t: 'point', p: q.p };
}
/* distance between two picks: perpendicular when an edge or a face is involved, plus the angle for non-parallel edges or faces */
function measureResult(qa, qb) {
  const A = measureGeom(qa), B = measureGeom(qb), D2R_ = 180 / Math.PI;
  const onLine = (p, L) => L.a.clone().add(L.d.clone().multiplyScalar(p.clone().sub(L.a).dot(L.d)));
  const onPlane = (p, P) => p.clone().sub(P.n.clone().multiplyScalar(p.clone().sub(P.o).dot(P.n)));
  const par = (u, v) => Math.abs(Math.abs(u.dot(v)) - 1) < 1e-4;
  const ang = (u, v) => Math.acos(Math.min(1, Math.abs(u.dot(v)))) * D2R_;
  const T = A.t + '-' + B.t;
  let pa = qa.p.clone(), pb = qb.p.clone(), label = 'Vzdálenost', angle = null, angOnly = false;
  if (T === 'point-point') { /* plain */ }
  else if (T === 'point-line') { pb = onLine(pa, B); label = 'Kolmá vzdálenost od hrany'; }
  else if (T === 'line-point') { pa = onLine(pb, A); label = 'Kolmá vzdálenost od hrany'; }
  else if (T === 'point-plane') { pb = onPlane(pa, B); label = 'Kolmá vzdálenost od plochy'; }
  else if (T === 'plane-point') { pa = onPlane(pb, A); label = 'Kolmá vzdálenost od plochy'; }
  else if (T === 'line-line') {
    if (par(A.d, B.d)) { pb = onLine(pa, B); label = 'Vzdálenost rovnoběžných hran'; }
    else {
      const w = A.a.clone().sub(B.a), b = A.d.dot(B.d), d = A.d.dot(w), e = B.d.dot(w), den = 1 - b * b;
      pa = A.a.clone().add(A.d.clone().multiplyScalar((b * e - d) / den)); pb = B.a.clone().add(B.d.clone().multiplyScalar((e - b * d) / den));
      label = 'Nejkratší vzdálenost přímek hran'; angle = ang(A.d, B.d);
    }
  } else if (T === 'plane-plane') {
    if (par(A.n, B.n)) { pb = onPlane(pa, B); label = 'Vzdálenost rovnoběžných ploch'; }
    else { angOnly = true; angle = 180 - Math.acos(Math.max(-1, Math.min(1, A.n.dot(B.n)))) * D2R_; }
  } else if (T === 'line-plane' || T === 'plane-line') {
    const L = A.t === 'line' ? A : B, P = A.t === 'line' ? B : A;
    if (Math.abs(L.d.dot(P.n)) < 1e-4) { const pl = L === A ? pa : pb, pp = onPlane(pl, P); if (L === A) pb = pp; else pa = pp; label = 'Vzdálenost hrany od plochy'; }
    else { angOnly = true; angle = 90 - Math.acos(Math.min(1, Math.abs(L.d.dot(P.n)))) * D2R_; }
  }
  return { pa, pb, d: pa.distanceTo(pb), label, angle, angOnly };
}
function startMeasure() {
  const R = TOUCH ? 24 : 14; /* snap radius in screen pixels */
  const c = {
    pts: [], hover: null,
    init() {
      openDialog({ title: 'Měřit', icon: 'measure', fields: [{ k: 'sel', id: 'p1', label: 'Bod 1' }, { k: 'sel', id: 'p2', label: 'Bod 2' }, { k: 'note', id: 'n' }] });
      dlg.okLabel('Zavřít');
      this.update();
    },
    /* snapping order: corner / edge midpoint / circle centre within R px, then the nearest point of an edge, then the face under the cursor */
    pick(ev) {
      const [mx, my] = evPx(ev), pm = new Set(pickableMeshes());
      const near = [], edges = [];
      for (const [, e] of meshes) {
        if (!pm.has(e.mesh)) continue;
        const t = measureTargets(e.polys);
        for (const q of t.pts) { const s = toPx(q.p); if (s[2] >= 1) continue; const d = Math.hypot(s[0] - mx, s[1] - my); if (d < R) near.push({ p: q.p, kind: q.kind, chain: q.info, d: d - (q.kind === 'v' ? 3 : 0) }); }
        for (const ch of t.chains) {
          let best = Infinity, bp = null, prev = null, prevP = null;
          for (const p of ch.pts) {
            const q = toPx(v3(p));
            if (prev && prev[2] < 1 && q[2] < 1) { const [d, tt] = segDist(mx, my, prev, q); if (d < best) { best = d; bp = v3(prevP).lerp(v3(p), tt); } }
            prev = q; prevP = p;
          }
          if (best < R * 0.75) edges.push({ p: bp, kind: 'e', chain: ch, d: best });
        }
      }
      near.sort((a, b) => a.d - b.d);
      for (const q of near.slice(0, 10)) if (!occluded(q.p)) return q;
      edges.sort((a, b) => a.d - b.d);
      for (const q of edges.slice(0, 8)) if (!occluded(q.p)) return q;
      const h = hitBodies(ev);
      if (!h) return null;
      const { poly } = polyOfHit(h), polys = h.object.userData.polys;
      return { p: h.point.clone(), kind: 'f', n: v3(poly.n).normalize(), flat: !smoothFor(polys)[polys.indexOf(poly)], polys, key: planeKey(poly), pi: polys.indexOf(poly) };
    },
    update() {
      const f3 = q => `${MEASURE_KIND[q.kind]}: ${fmtc(q.p.x, 2)}; ${fmtc(q.p.y, 2)}; ${fmtc(q.p.z, 2)}`;
      dlg.set('p1', { text: this.pts[0] ? f3(this.pts[0]) : 'Klepněte na model', has: !!this.pts[0], active: this.pts.length === 0 || this.pts.length === 2 });
      dlg.set('p2', { text: this.pts[1] ? f3(this.pts[1]) : 'Klepněte na model', has: !!this.pts[1], active: this.pts.length === 1 });
      clearGroup(G.overlay);
      const line = (a, b, dashed) => {
        const ln = noRay(new THREE.Line(lineGeo([a.x, a.y, a.z, b.x, b.y, b.z]), dashed
          ? new THREE.LineDashedMaterial({ color: tok.orange, depthTest: false, transparent: true, dashSize: worldPerPx(a) * 6, gapSize: worldPerPx(a) * 4 })
          : new THREE.LineBasicMaterial({ color: tok.orange, depthTest: false, transparent: true })));
        if (dashed) ln.computeLineDistances();
        ln.renderOrder = 12; G.overlay.add(ln);
      };
      const hv = this.hover;
      const mark = (q, col, op) => { if (q.chain) G.overlay.add(segLine(q.chain.pts, col)); else if (q.kind === 'f' && q.flat) G.overlay.add(faceOverlay(q.polys, q.key, col, op)); };
      this.pts.forEach(q => mark(q, tok.orange, 0.25));
      if (hv && !this.pts.some(q => (q.chain && q.chain === hv.chain) || (q.kind === 'f' && hv.kind === 'f' && q.polys === hv.polys && q.key === hv.key))) mark(hv, tok.accent, 0.18);
      if (this.pts.length) G.overlay.add(mpts(this.pts.map(q => q.p), tok.orange, 10));
      if (hv) G.overlay.add(mpts([hv.p], hv.kind === 'f' ? tok.muted : tok.accent, hv.kind === 'f' ? 7 : 12));
      const tip = (cls, text, w, dy) => {
        let el = document.querySelector('.mtip.' + cls);
        if (!text) { if (el) el.remove(); return; }
        if (!el) { el = document.createElement('div'); el.className = 'mtip ' + cls; $('#skdims').parentNode.appendChild(el); }
        el.textContent = text; el._w = w.clone(); el._dy = dy; this.onFrame();
      };
      /* a circular edge or a cylindrical face gives its diameter straight away */
      const dia = q => { if (!q) return null; if (q.chain && q.chain.circle) return q.chain.circle.r * 2; if (q.kind === 'f' && !q.flat && q.pi >= 0) { const cy = cylinderAt(q.polys, q.pi); return cy ? cy.r * 2 : null; } return null; };
      const dq = this.pts.length === 1 && !(hv && this.pts.length === 1 && hv !== this.pts[0] && hv.p.distanceTo(this.pts[0].p) > 1e-6) ? this.pts[0] : this.pts.length === 0 ? hv : null, dv = dia(dq);
      tip('kind', hv ? MEASURE_KIND[hv.kind] + (dia(hv) ? ` · Ø ${fmtc(dia(hv), 3)} mm` : '') : '', hv && hv.p, -18);
      const Q2 = this.pts.length === 2 ? this.pts[1] : this.pts.length === 1 && hv ? hv : null;
      const r = Q2 ? measureResult(this.pts[0], Q2) : null;
      const angTxt = r && r.angle !== null ? `Úhel ${fmtc(r.angle, 2)}°` : '';
      tip('len', r ? (r.angOnly ? angTxt : `${fmtc(r.d, 3)} mm`) : '', r && r.pa.clone().add(r.pb).multiplyScalar(0.5), 0);
      let note = 'Bod se přichytí k vrcholu, středu hrany, středu kružnice nebo k hraně. Klepnutím na hranu nebo rovnou plochu se měří kolmá vzdálenost.';
      if (r) {
        line(r.pa, r.pb, this.pts.length === 1);
        if (r.pa.distanceTo(this.pts[0].p) > 1e-6) line(this.pts[0].p, r.pa, true);
        if (r.pb.distanceTo(Q2.p) > 1e-6) line(Q2.p, r.pb, true);
        note = r.angOnly ? `${angTxt} · vzdálenost bodů ${fmtc(r.d, 3)} mm` : `${r.label} ${fmtc(r.d, 3)} mm · ΔX ${fmtc(r.pb.x - r.pa.x, 3)} · ΔY ${fmtc(r.pb.y - r.pa.y, 3)} · ΔZ ${fmtc(r.pb.z - r.pa.z, 3)} mm` + (angTxt ? ' · ' + angTxt : '');
      }
      else if (hv && hv.chain) note = chainInfo(hv.chain);
      else if (hv) note = f3(hv);
      if (!r && dv) note = `Průměr Ø ${fmtc(dv, 3)} mm (poloměr ${fmtc(dv / 2, 3)} mm) · ` + note;
      else if (!r && !this.pts.length) note = 'Průměr změříte klepnutím na válcovou plochu nebo kruhovou hranu. ' + note;
      dlg.set('n', note);
      setPrompt(this.pts.length === 1 ? (dv ? `Průměr Ø ${fmtc(dv, 3)} mm · klepněte na druhý bod pro vzdálenost` : 'Klepněte na druhý bod') : 'Klepněte na první bod (průměr: klepněte na válcovou plochu nebo kruhovou hranu)');
      dlg.okEnabled(true); requestRender();
    },
    onMove(ev) {
      const q = this.pick(ev); dom.style.cursor = q ? 'crosshair' : '';
      const k = q ? q.kind + q.p.x.toFixed(4) + q.p.y.toFixed(4) + q.p.z.toFixed(4) : '', ok = this.hover ? this.hover.kind + this.hover.p.x.toFixed(4) + this.hover.p.y.toFixed(4) + this.hover.p.z.toFixed(4) : '';
      if (k !== ok) { this.hover = q; this.update(); }
    },
    onClick(ev) { const q = this.pick(ev); if (!q) return; if (this.pts.length >= 2) this.pts = []; this.pts.push(q); this.hover = TOUCH ? null : q; this.update(); },
    ok() { endCmd(false); return null; },
    onFrame() { document.querySelectorAll('.mtip').forEach(el => { const q = toPx(el._w); el.style.left = q[0] + 'px'; el.style.top = (q[1] + el._dy) + 'px'; el.style.display = q[2] < 1 ? '' : 'none'; }); },
    cleanup() { this.hover = null; document.querySelectorAll('.mtip').forEach(e => e.remove()); }
  };
  beginCmd(c); c.init();
}

/* ================= import ================= */
/* imported meshes live outside the undo history; they are stored in IndexedDB (localStorage only as a fallback) */
let blobs = {};
try { blobs = JSON.parse(localStorage.getItem(BKEY)) || {}; } catch (e) { blobs = {}; }
Engine.setBlobResolver(id => blobs[id] || null);
const IDB = (() => {
  let dbp = null;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    try { const r = indexedDB.open('skicacad', 1); r.onupgradeneeded = () => r.result.createObjectStore('blobs'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }
    catch (e) { rej(e); }
  }));
  const tx = async (mode, fn) => {
    const db = await open();
    return new Promise((res, rej) => { const t = db.transaction('blobs', mode), out = fn(t.objectStore('blobs')); t.oncomplete = () => res(out); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); });
  };
  return {
    put: (k, v) => tx('readwrite', st => { st.put(v, k); }),
    del: k => tx('readwrite', st => { st.delete(k); }),
    all: () => tx('readonly', st => { const o = {}; const req = st.openCursor(); req.onsuccess = () => { const c = req.result; if (c) { o[c.key] = c.value; c.continue(); } }; return o; })
  };
})();
let idbOk = true;
const persisted = new Set();
function usedBlobs() { const out = {}; for (const f of doc.features) if (f.type === 'import' && blobs[f.blob]) out[f.blob] = blobs[f.blob]; return out; }
function saveBlobsLocal() {
  try { localStorage.setItem(BKEY, JSON.stringify(blobs)); return true; }
  catch (e) { toast('Importovaný model je na úložiště prohlížeče příliš velký. Návrh si uložte do souboru (Soubor › Uložit návrh).'); return false; }
}
async function saveBlobs() {
  if (!idbOk) return saveBlobsLocal();
  try { for (const id of Object.keys(blobs)) if (!persisted.has(id)) { await IDB.put(id, blobs[id]); persisted.add(id); } }
  catch (e) { idbOk = false; saveBlobsLocal(); }
}
function pruneBlobs() {
  const keep = new Set(); for (const h of hist) { try { for (const f of JSON.parse(h).features) if (f.type === 'import') keep.add(f.blob); } catch (e) { /* ignore */ } }
  for (const x of libList()) { const d = libGet(x.uid); if (d) for (const f of d.features) if (f.type === 'import') keep.add(f.blob); }
  for (const id of Object.keys(blobs)) if (!keep.has(id)) { delete blobs[id]; persisted.delete(id); if (idbOk) IDB.del(id).catch(() => {}); }
  if (!idbOk) saveBlobsLocal();
}
async function loadStoredBlobs() {
  try {
    const all = await IDB.all();
    let added = false;
    for (const id of Object.keys(all)) { persisted.add(id); if (!blobs[id]) { blobs[id] = all[id]; added = true; } }
    const legacy = Object.keys(blobs).filter(id => !persisted.has(id));
    if (legacy.length) { await saveBlobs(); try { localStorage.removeItem(BKEY); } catch (e) { /* ignore */ } }
    if (added) { Engine.setBlobResolver(id => blobs[id] || null); if (doc.features.some(f => f.type === 'import')) refreshBusy(); }
  } catch (e) { idbOk = false; }
  pruneBlobs();
}
/* Android's file picker greys out files whose type it cannot tell from the extension (.stl, .obj, .dxf, .3mf…): there the
   pickers show every file and the type is checked after choosing */
const ANDROID = /Android/i.test(navigator.userAgent || '');
const setAccept = (inp, accept) => { if (ANDROID) inp.removeAttribute('accept'); else inp.accept = accept; };
function pickImportFile(accept) {
  const inp = $('#importinput'); setAccept(inp, accept); inp.value = ''; inp.click();
}
/* any file SkicaCAD reads, wherever it comes from (Otevřít, sharing it to the app, opening it with the app, dropping it):
   a design (.json, .zip from SkicaCAD) is opened, a mesh or a drawing (.stl, .obj, .dxf, .svg) is imported */
async function openAnyFile(file) {
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  if (ext === 'json' || ext === 'zip') { await openProjectFile(file); return; }
  if (['stl', 'obj', 'dxf', 'svg'].includes(ext)) { await importFile(file); return; }
  /* a file shared without a usable name: tell a design or an STL by its content */
  const head = new Uint8Array(await file.slice(0, 84).arrayBuffer());
  if (head[0] === 0x50 && head[1] === 0x4b) { await openProjectFile(new File([file], (file.name || 'soubor') + '.zip')); return; }
  const txt = new TextDecoder().decode(head).trim();
  if (txt.startsWith('{')) { await openProjectFile(new File([file], 'navrh.json')); return; }
  if (/^solid|^\0/.test(txt) || (head.length >= 84 && file.size === 84 + 50 * new DataView(head.buffer).getUint32(80, true))) { await importFile(new File([file], (file.name || 'model').replace(/\.[^.]*$/, '') + '.stl')); return; }
  if (txt.startsWith('<')) { await importFile(new File([file], (file.name || 'kresba').replace(/\.[^.]*$/, '') + '.svg')); return; }
  toast('Tento soubor SkicaCAD neumí otevřít. Podporované: návrh (.json, .zip), STL, OBJ, DXF, SVG.');
}
$('#importinput').addEventListener('change', e => { const file = e.target.files && e.target.files[0]; if (file) importFile(file); e.target.value = ''; });
async function importFile(file) {
  const ext = (file.name.split('.').pop() || '').toLowerCase(), name = file.name.replace(/\.[^.]+$/, '').slice(0, 40) || 'Import';
  if (!['stl', 'obj', 'dxf', 'svg', 'zip'].includes(ext)) { toast('Podporované formáty importu: STL, OBJ (tělesa), DXF a SVG (skica) a archiv ZIP ze SkicaCAD.'); return; }
  if (file.size > 400e6) { toast('Soubor je příliš velký (víc než 400 MB).'); return; }
  if (sk && (ext === 'stl' || ext === 'obj')) { toast('Do skici lze vložit jen DXF nebo SVG. Model STL nebo OBJ importujte mimo skicu.'); return; }
  if (cmd) endCmd(false);
  const busy = $('#busy'); busy.textContent = 'Načítám soubor…'; busy.hidden = false;
  await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
  try {
    if (ext === 'zip') { await handleZip(await file.arrayBuffer(), name); return; }
    if (ext === 'stl' || ext === 'obj') {
      const tris = ext === 'stl' ? Importers.parseSTL(await file.arrayBuffer()) : Importers.parseOBJ(await file.text());
      prepareMesh(name, tris);
    } else {
      const r = ext === 'dxf' ? Importers.parseDXF(await file.text()) : Importers.parseSVG(await file.text());
      if (!r.ents.length) throw new Error('V souboru nebyla nalezena žádná podporovaná geometrie.');
      if (sk) importIntoSketch(r, ext, name); else startImport2D({ name, ext, ...r });
    }
  } catch (e) { toast(e && e.message ? e.message : 'Soubor se nepodařilo načíst.'); }
  finally { busy.hidden = true; busy.textContent = 'Přepočítávám model…'; }
}
/* a ZIP exported by SkicaCAD holds the STL, the OBJ and the editable design */
async function handleZip(buf, name) {
  const entries = await Importers.readZip(buf);
  const pick = re => entries.find(e => re.test(e.name));
  const proj = pick(/\.skicacad\.json$/i) || pick(/\.json$/i), stl = pick(/\.stl$/i), obj = pick(/\.obj$/i), flat = pick(/\.(dxf|svg)$/i);
  let project = null;
  if (proj) { try { const j = JSON.parse(new TextDecoder().decode(proj.data)); if (validDoc(j.doc || j)) project = j; } catch (e) { project = null; } }
  const meshImport = () => {
    const tris = stl ? Importers.parseSTL(stl.data.buffer.slice(stl.data.byteOffset, stl.data.byteOffset + stl.data.byteLength)) : Importers.parseOBJ(new TextDecoder().decode(obj.data));
    prepareMesh((stl || obj).name.replace(/^.*\//, '').replace(/\.[^.]+$/, '').slice(0, 40), tris);
  };
  if (sk) {
    if (!flat) throw new Error('Archiv neobsahuje DXF ani SVG, které by šlo vložit do skici.');
    const ext = flat.name.split('.').pop().toLowerCase(), text = new TextDecoder().decode(flat.data);
    importIntoSketch(ext === 'dxf' ? Importers.parseDXF(text) : Importers.parseSVG(text), ext, name); return;
  }
  if (project && (stl || obj)) {
    const c = {
      init() {
        openDialog({ title: 'Otevřít archiv ZIP', icon: 'import', fields: [{ k: 'note', id: 'info' }, { k: 'btns', id: 'how', label: 'Akce', options: [['doc', 'Otevřít návrh'], ['mesh', 'Vložit jako těleso']] }, { k: 'note', id: 'n' }],
          onBtn: (id, v) => { endCmd(false); try { if (v === 'doc') openProject(project); else meshImport(); } catch (e) { toast(e.message || 'Soubor se nepodařilo načíst.'); } } });
        $('#dialog .btnrow').classList.add('one');
        dlg.set('info', `${name}.zip obsahuje upravitelný návrh „${(project.doc || project).name || 'Bez názvu'}“${project.generator ? ' (' + project.generator + ')' : ''} i síť ${stl ? 'STL' : 'OBJ'}.`);
        dlg.set('n', 'Otevřít návrh obnoví celou časovou osu a nahradí aktuální návrh (vrátíte ho Ctrl+Z). Vložit jako těleso přidá síť do aktuálního návrhu.');
        dlg.okEnabled(false); setPrompt('Vyberte, jak archiv otevřít');
      }
    };
    beginCmd(c); c.init(); return;
  }
  if (project) { openProject(project); return; }
  if (stl || obj) { meshImport(); return; }
  if (flat) { const ext = flat.name.split('.').pop().toLowerCase(), text = new TextDecoder().decode(flat.data), r = ext === 'dxf' ? Importers.parseDXF(text) : Importers.parseSVG(text); startImport2D({ name, ext, ...r }); return; }
  throw new Error('Archiv ZIP neobsahuje návrh SkicaCAD ani soubor STL, OBJ, DXF nebo SVG.');
}
function openProject(j) {
  const d = validDoc(j.doc || j);
  if (!d) throw new Error('Soubor neobsahuje platný návrh SkicaCAD.');
  if (j.blobs && typeof j.blobs === 'object') { Object.assign(blobs, j.blobs); saveBlobs(); }
  loadDoc(d, 'Návrh otevřen' + (j.generator ? ' (vytvořen v ' + j.generator + ')' : ''));
}
const projectJSON = () => JSON.stringify({ app: 'skicacad', generator: SKICA.full, appVersion: SKICA.version, version: 3, units: 'mm', doc, blobs: usedBlobs() });
/* large meshes: offer a simplification before the mesh is built */
const MESH_COMFORT = 150000, MESH_MAX = 6000000;
function prepareMesh(name, tris) {
  const nt = tris.length / 9;
  if (nt > MESH_MAX) throw new Error(`Model má ${nt.toLocaleString('cs-CZ')} trojúhelníků, víc než zvládne prohlížeč (6 milionů). Zjednodušte ho prosím v jiném programu.`);
  if (nt <= MESH_COMFORT) { finishMesh(name, tris, nt); return; }
  const c = {
    target: '150000',
    init() {
      const opts = [['150000', 'Zjednodušit na 150 000 (doporučeno)'], ['300000', 'Zjednodušit na 300 000 (víc detailů)'], ['75000', 'Zjednodušit na 75 000 (nejrychlejší)'], ['0', 'Ponechat plné rozlišení']].filter(o => o[0] === '0' || +o[0] < nt);
      openDialog({ title: 'Velký model', icon: 'import', fields: [{ k: 'note', id: 'info' }, { k: 'opt', id: 'target', label: 'Síť', options: opts, value: '150000' }, { k: 'note', id: 'n' }],
        onChange: id => { if (id === 'target') { this.target = dlg.get('target'); this.update(); } } });
      dlg.set('info', `${name} má ${nt.toLocaleString('cs-CZ')} trojúhelníků. Pro plynulou práci doporučuji síť zjednodušit, jemné detaily se tím mírně vyhladí.`);
      this.update(); setPrompt('Zvolte, jak podrobně model načíst');
    },
    update() { dlg.set('n', this.target === '0' ? (nt > 1500000 ? '!Načtení a práce s plným rozlišením bude pomalá a může zaplnit paměť prohlížeče.' : 'Načtení plného rozlišení chvíli potrvá.') : 'Tvar a rozměry modelu zůstanou zachované.'); },
    ok() {
      const tgt = +this.target; endCmd(false);
      const busy = $('#busy'); busy.textContent = tgt ? 'Zjednodušuji síť…' : 'Načítám síť…'; busy.hidden = false;
      setTimeout(() => {
        try { const t2 = tgt ? K.decimateTris(tris, tgt) : tris; finishMesh(name, t2, nt); }
        catch (e) { toast(e && e.message ? e.message : 'Síť se nepodařilo zpracovat.'); }
        finally { busy.hidden = true; busy.textContent = 'Přepočítávám model…'; }
      }, 30);
      return null;
    }
  };
  beginCmd(c); c.init();
}
function finishMesh(name, tris, ntOrig) {
  const r = K.fromTrianglesFast(tris);
  if (!r.polys.length) throw new Error('Soubor neobsahuje použitelnou síť.');
  startImportMesh({ name, polys: r.polys, open: r.open, tris: tris.length / 9, from: ntOrig });
}
function transformEnts(ents, s, cx, cy) {
  const T = (x, y) => [Math.round((x - cx) * s * 1e4) / 1e4, Math.round((y - cy) * s * 1e4) / 1e4];
  return ents.map(e => {
    if (e.t === 'circle') { const [x, y] = T(e.x, e.y); return { t: 'circle', x, y, r: Math.round(e.r * s * 1e4) / 1e4 }; }
    return { t: 'poly', pts: e.pts.map(p => T(p[0], p[1])), closed: e.closed };
  });
}
function importIntoSketch(r, ext, name) {
  const center = ext === 'svg';
  const cx = center ? (r.bbox[0] + r.bbox[2]) / 2 : 0, cy = center ? (r.bbox[1] + r.bbox[3]) / 2 : 0;
  const ents = transformEnts(r.ents, r.scale, cx, cy);
  /* the inserted entities stay adjustable (scale, size, centring) in the palette until Hotovo or another edit */
  sk.imp = { r, name, ext, scale: r.scale, center, dx: 0, dy: 0, i0: sk.f.ents.length, ents };
  sk.f.ents.push(...ents); sk.selEnt = -1; renderPalette(); redrawSketch();
  toast(`Vloženo ${plural(ents.length, 'prvek', 'prvky', 'prvků')} ze souboru ${name}. Měřítko ${fmtc(r.scale, 4)} mm na jednotku${r.unitsKnown ? '' : ', jednotky nebyly v souboru uvedené'}.`);
}
/* the last import into the open sketch, still adjustable: false when its entities were changed since */
function skImpLive() {
  const m = sk && sk.imp; if (!m) return false;
  const cur = sk.f.ents.slice(m.i0, m.i0 + m.ents.length);
  if (cur.length !== m.ents.length || cur.some((e, i) => e !== m.ents[i])) { sk.imp = null; return false; }
  return true;
}
function skImpApply(scale, center) {
  if (!skImpLive()) { renderPalette(); return; }
  const m = sk.imp, r = m.r;
  m.scale = scale; m.center = center;
  const cx = center ? (r.bbox[0] + r.bbox[2]) / 2 : 0, cy = center ? (r.bbox[1] + r.bbox[3]) / 2 : 0;
  m.ents = transformEnts(r.ents, scale, cx, cy).map(e => (m.dx || m.dy ? translateEnt(e, m.dx, m.dy) : e));
  sk.f.ents.splice(m.i0, m.ents.length, ...m.ents); sk.selEnt = -1; renderPalette(); redrawSketch();
}
function skImpHTML() {
  if (!skImpLive()) return '';
  const m = sk.imp, w = (m.r.bbox[2] - m.r.bbox[0]) * m.scale, h = (m.r.bbox[3] - m.r.bbox[1]) * m.scale;
  return `<div class="frow wide"><span class="fl">Import ${m.name}.${m.ext} · ${fmtc(w, 2)} × ${fmtc(h, 2)} mm</span></div>`
    + `<div class="frow"><label for="pal-impw">Šířka</label><span class="fnum"><input id="pal-impw" value="${fmtc(w, 3)}" inputmode="decimal" autocomplete="off"><span class="u">mm</span></span></div>`
    + `<div class="frow"><label for="pal-imph">Výška</label><span class="fnum"><input id="pal-imph" value="${fmtc(h, 3)}" inputmode="decimal" autocomplete="off"><span class="u">mm</span></span></div>`
    + `<div class="frow"><label for="pal-imps">Měřítko</label><span class="fnum"><input id="pal-imps" value="${fmtc(m.scale, 4)}" inputmode="decimal" autocomplete="off"><span class="u">mm/j.</span></span></div>`
    + `<label class="chk"><input type="checkbox" id="pal-impc"${m.center ? ' checked' : ''}><span>Vycentrovat na počátek</span></label>`
    + `<div class="frow"><label for="pal-impx">Posun X</label><span class="fnum"><input id="pal-impx" value="${fmtc(m.dx, 3)}" inputmode="decimal" autocomplete="off"><span class="u">mm</span></span></div>`
    + `<div class="frow"><label for="pal-impy">Posun Y</label><span class="fnum"><input id="pal-impy" value="${fmtc(m.dy, 3)}" inputmode="decimal" autocomplete="off"><span class="u">mm</span></span></div>`
    + `<div class="frow wide"><button class="btn" data-impdone="1">Hotovo</button></div>`;
}
function startImport2D(info) {
  const pivot = new THREE.Object3D(); scene.add(pivot);
  const w0 = info.bbox[2] - info.bbox[0] || 1, h0 = info.bbox[3] - info.bbox[1] || 1, r3 = x => Math.round(x * 1000) / 1000;
  const c = {
    plane: 'XY', scale: info.scale, center: info.ext === 'svg', dx: 0, dy: 0, gz: 'scale', drag: null,
    init() {
      const skipped = Object.entries(info.skipped || {}).map(([k, v]) => `${k} (${v})`).join(', ');
      openDialog({
        title: 'Import ' + info.ext.toUpperCase(), icon: 'import',
        fields: [{ k: 'note', id: 'info' }, { k: 'opt', id: 'plane', label: 'Rovina skici', options: [['XY', 'XY (půdorys)'], ['XZ', 'XZ (nárys)'], ['YZ', 'YZ (bokorys)']], value: 'XY' },
          { k: 'num', id: 'w', label: 'Šířka', value: r3(w0 * this.scale) }, { k: 'num', id: 'h', label: 'Výška', value: r3(h0 * this.scale) },
          { k: 'num', id: 'scale', label: 'Měřítko', unit: 'mm/j.', value: this.scale }, { k: 'chk', id: 'center', label: 'Vycentrovat na počátek', value: this.center },
          { k: 'num', id: 'dx', label: 'Posun X', value: 0 }, { k: 'num', id: 'dy', label: 'Posun Y', value: 0 },
          { k: 'seg', id: 'gz', label: 'Táhlo', options: [['scale', 'Velikost'], ['move', 'Posun']], value: this.gz },
          { k: 'note', id: 'n' }],
        onChange: id => {
          if (id === 'plane') this.plane = dlg.get('plane');
          if (id === 'scale') { const v = dlg.get('scale'); if (v > 0) this.scale = v; }
          /* a size keeps the proportions: width and height set the same scale */
          if (id === 'w') { const v = dlg.get('w'); if (v > 0) this.scale = v / w0; }
          if (id === 'h') { const v = dlg.get('h'); if (v > 0) this.scale = v / h0; }
          if (id === 'center') this.center = dlg.get('center');
          if (id === 'dx' || id === 'dy') { const v = dlg.get(id); if (isFinite(v)) this[id] = v; }
          if (id === 'gz') { this.gz = dlg.get('gz'); transform.setMode(this.gz === 'move' ? 'translate' : 'scale'); }
          this.update(id);
        }
      });
      this.base = `${info.name}.${info.ext} · ${plural(info.ents.length, 'prvek', 'prvky', 'prvků')} · ${fmtc(w0, 2)} × ${fmtc(h0, 2)} jednotek`;
      this.warn = (info.unitsKnown ? '' : 'Jednotky v souboru nejsou uvedené, zkontrolujte měřítko. ') + (skipped ? 'Přeskočeno: ' + skipped + '.' : '');
      dlg.set('n', this.warn);
      transform.setMode('scale'); transform.setSpace('local'); transform.attach(pivot);
      transform.addEventListener('objectChange', this.onGizmo); transform.addEventListener('dragging-changed', this.onDrag);
      this.update();
    },
    /* the middle of the drawing as placed (sketch coordinates) */
    mid() { const cx = this.center ? 0 : (info.bbox[0] + info.bbox[2]) / 2 * this.scale, cy = this.center ? 0 : (info.bbox[1] + info.bbox[3]) / 2 * this.scale; return [cx + this.dx, cy + this.dy]; },
    ents() {
      const r = info, cx = this.center ? (r.bbox[0] + r.bbox[2]) / 2 : 0, cy = this.center ? (r.bbox[1] + r.bbox[3]) / 2 : 0, E = transformEnts(r.ents, this.scale, cx, cy);
      return this.dx || this.dy ? E.map(e => translateEnt(e, this.dx, this.dy)) : E;
    },
    update(from) {
      const w = w0 * this.scale, h = h0 * this.scale;
      dlg.set('info', `${this.base} → ${fmtc(w, 2)} × ${fmtc(h, 2)} mm`);
      if (from !== 'w') dlg.set('w', r3(w)); if (from !== 'h') dlg.set('h', r3(h)); if (from !== 'scale') dlg.set('scale', Math.round(this.scale * 1e6) / 1e6);
      if (from !== 'dx') dlg.set('dx', r3(this.dx)); if (from !== 'dy') dlg.set('dy', r3(this.dy));
      clearGroup(G.preview);
      const P = Engine.PLANES[this.plane];
      G.preview.add(sketchLines(P, this.ents(), tok.sketch, 0.05));
      if (!this.drag) { const m = this.mid(); pivot.position.copy(P3(P, m[0], m[1])); pivot.scale.set(1, 1, 1); pivot.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(v3(P.u), v3(P.v), v3(P.n))); }
      setPrompt('Táhlem (nebo Šířkou a Výškou) nastavte velikost, Posunem polohu; pak potvrďte. Vznikne nová skica.');
      requestRender();
    },
    onGizmo: null, onDrag: null,
    ok() {
      const n = doc.features.filter(x => x.type === 'sketch').length + 1;
      return { id: newId(), type: 'sketch', name: `Skica ${n} (${info.name})`, plane: Engine.PLANES[this.plane], ents: this.ents() };
    },
    cleanup() {
      transform.removeEventListener('objectChange', this.onGizmo); transform.removeEventListener('dragging-changed', this.onDrag);
      transform.detach(); transform.setMode('translate'); transform.setSpace('world'); scene.remove(pivot); controls.enabled = true;
    },
    after() { setTimeout(() => toast('Skica z importu je hotová. Profily vysunete příkazem Vysunutí (E).'), 400); }
  };
  /* the gizmo: Velikost scales the drawing about its middle (the same in both directions, whichever arrow is pulled),
     Posun moves it in the sketch plane */
  c.onDrag = e => {
    controls.enabled = !e.value;
    if (e.value) { const m = c.mid(); c.drag = { scale: c.scale, mid: m, dx: c.dx, dy: c.dy }; }
    else { c.drag = null; c.update(); }
  };
  c.onGizmo = () => {
    if (!c.drag) return;
    const P = Engine.PLANES[c.plane];
    if (c.gz === 'scale') {
      const s = pivot.scale, k = [s.x, s.y, s.z].reduce((best, x) => (Math.abs(x - 1) > Math.abs(best - 1) ? x : best), 1);
      if (!(k > 0.001)) return;
      c.scale = c.drag.scale * k;
      /* the middle stays where it is */
      if (!c.center) { const m0 = c.drag.mid, mc = [(info.bbox[0] + info.bbox[2]) / 2 * c.scale, (info.bbox[1] + info.bbox[3]) / 2 * c.scale]; c.dx = m0[0] - mc[0]; c.dy = m0[1] - mc[1]; }
    } else {
      const q = P2(P, pivot.position), m0 = c.drag.mid; c.dx = c.drag.dx + q[0] - m0[0]; c.dy = c.drag.dy + q[1] - m0[1];
    }
    c.update();
  };
  beginCmd(c); c.init();
  const P = Engine.PLANES[c.plane], ents = c.ents(), bb = new THREE.Box3();
  for (const p of keyPoints(ents).slice(1)) bb.expandByPoint(P3(P, p[0], p[1]));
  if (!bb.isEmpty()) viewTo(v3(P.n), bb.getCenter(new V3()), Math.max(bb.getSize(new V3()).length() / 2, 10));
}
const UNIT_OPTS = [['1', 'milimetry'], ['10', 'centimetry'], ['1000', 'metry'], ['25.4', 'palce']];
function startImportMesh(info, editIndex, f) {
  const fresh = !f;
  const blobId = f ? f.blob : 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  if (fresh) blobs[blobId] = K.pack(info.polys);
  const c = {
    editIndex, units: 1, scale: f ? f.scale : 1, center: f ? !!f.center : true, ground: f ? !!f.ground : true, op: f ? f.op || 'new' : 'new', tool: null, done: false,
    init() {
      if (!blobs[blobId]) { endCmd(false); toast('Data tohoto importu už nejsou k dispozici. Importujte soubor znovu.'); return; }
      openDialog({
        title: 'Import sítě', icon: 'import',
        fields: [{ k: 'note', id: 'info' }, { k: 'opt', id: 'units', label: 'Jednotky souboru', options: UNIT_OPTS, value: '1' },
          { k: 'num', id: 'scale', label: 'Měřítko', unit: '×', value: this.scale }, { k: 'chk', id: 'center', label: 'Vycentrovat na počátek (X, Y)', value: this.center },
          { k: 'chk', id: 'ground', label: 'Položit na rovinu XY', value: this.ground }, { k: 'opt', id: 'op', label: 'Operace', options: OPS, value: this.op }, { k: 'note', id: 'n' }],
        onChange: id => {
          if (id === 'units') this.units = parseFloat(dlg.get('units')) || 1;
          if (id === 'scale') { const v = dlg.get('scale'); if (v > 0) this.scale = v; }
          if (id === 'center') this.center = dlg.get('center');
          if (id === 'ground') this.ground = dlg.get('ground');
          if (id === 'op') this.op = dlg.get('op');
          this.update();
        }
      });
      const polys = Engine.importPolys({ blob: blobId, scale: 1 });
      this.open = info ? info.open : 0;
      this.label = info ? `${info.name} · ${info.tris.toLocaleString('cs-CZ')} trojúhelníků${info.from && info.from !== info.tris ? ' (zjednodušeno z ' + info.from.toLocaleString('cs-CZ') + ')' : ''}` : (f.name || 'Import');
      this.polysCount = polys.length;
      this.update();
      if (fresh) { const bb = K.bbox(Engine.importPolys(this.feature())); const sp = new THREE.Box3(v3(bb.min), v3(bb.max)).getBoundingSphere(new THREE.Sphere()); viewTo(VIEW_ISO, sp.center, Math.max(sp.radius, 10)); }
    },
    feature() { return { id: f ? f.id : 'tmp', type: 'import', blob: blobId, name: f ? f.name : info.name, scale: Math.round(this.units * this.scale * 1e6) / 1e6, center: this.center, ground: this.ground, op: this.op }; },
    update() {
      clearGroup(G.preview); this.tool = null;
      try {
        this.tool = Engine.importPolys(this.feature());
        const bb = K.bbox(this.tool);
        dlg.set('info', `${this.label} → ${fmtc(bb.max[0] - bb.min[0], 2)} × ${fmtc(bb.max[1] - bb.min[1], 2)} × ${fmtc(bb.max[2] - bb.min[2], 2)} mm`);
        G.preview.add(previewMesh(this.tool, this.op === 'new' ? 'new' : this.op));
        dlg.set('n', this.open ? '!Síť není uzavřená (' + this.open + ' otevřených hran). Booleovské operace s ní nemusí fungovat.' : '');
        dlg.okEnabled(true);
      } catch (e) { dlg.set('n', '!' + e.message); dlg.okEnabled(false); }
      setPrompt('Nastavte jednotky a umístění importovaného modelu');
      requestRender();
    },
    ok() { if (!this.tool) return null; const out = this.feature(); out.id = f ? f.id : newId(); return out; },
    after() { this.done = true; saveBlobs(); },
    cleanup() { if (fresh && !this.done) delete blobs[blobId]; }
  };
  beginCmd(c); c.init();
}
/* drag and drop onto the viewport */
vp.addEventListener('dragover', e => { if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files')) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; } });
vp.addEventListener('drop', e => { e.preventDefault(); const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (file) openAnyFile(file); });

/* ================= delete ================= */
/* centre the selected bodies (together) on the origin in X and Y; their height stays */
function centerSelected() {
  if (!sel.size) { toast('Vyberte těleso, které chcete vycentrovat.'); return; }
  const f = { id: newId(), type: 'center', target: 'origin', all: false, bodies: Array.from(sel), x: true, y: true, z: 'keep', each: false };
  doc.features.splice(doc.marker, 0, f); doc.marker++;
  commit(); toast('Vycentrováno na střed (X a Y)');
}
function deleteSelected() {
  if (!sel.size) { toast('Vyberte těleso, které chcete odstranit.'); return; }
  const f = { id: newId(), type: 'del', bodies: Array.from(sel) };
  doc.features.splice(doc.marker, 0, f); doc.marker++;
  sel = new Set(); commit();
}

/* ================= pointer routing ================= */
let down = null, hoverQueued = false, lastMoveEv = null, longPressT = null, drawDrag = null, lastTap = null;
/* drawing by dragging: with a sketch drawing tool active, one finger (or the left mouse button) draws instead of turning the view;
   a second finger cancels the stroke and the two fingers pan and zoom as usual */
function cancelDrawDrag() { if (!drawDrag) return; const dd = drawDrag; drawDrag = null; controls.enabled = true; if (dd.started && (dd.created || dd.free)) { sk.draft = null; sk.cursor = null; } if (sk) { redrawSketch(); $('#dim').hidden = true; } }
dom.addEventListener('pointerdown', e => {
  try { dom.focus({ preventScroll: true }); } catch (er) {}
  if (NARROW()) { const pr = $('#prompt'); if (!pr.hidden) { pr.classList.remove('full'); pr.classList.add('min'); } }
  if (sk) sk.hoverMid = null;
  if (sk && sk.drag && sk.drag.move && sk.drag.pid !== e.pointerId) { for (const [i, o] of sk.drag.group || [[sk.drag.ei, sk.drag.orig]]) sk.f.ents[i] = o; sk.drag = null; controls.enabled = true; $('#dim').hidden = true; redrawSketch(); }
  down = { x: e.clientX, y: e.clientY, btn: e.button, gizmo: !!(transform.object && transform.axis), special: false };
  /* touch: holding a finger still for a moment opens the same menu as a right click */
  clearTimeout(longPressT);
  if (e.pointerType === 'touch' && e.button === 0 && !sk && (!cmd || cmd.onLongPress)) {
    const d0 = down, ev0 = { clientX: e.clientX, clientY: e.clientY, button: 2 };
    longPressT = setTimeout(() => {
      if (down !== d0 || d0.moved || d0.special) return;
      d0.longpress = true;
      if (cmd) { cmd.onLongPress(ev0); return; }
      if (faceMode) {
        /* a long press on a flat face: the round menu of Modelovat plochy (Další… opens the full menu) */
        const h = hitBodies(ev0), f = h ? faceAtHit(h) : null;
        if (f && !faceList().some(q => faceKey(q) === faceKey(f))) { selFace = f; selFaces = [f]; drawFaces(); updateInfo(); }
        if (f && f.kind === 'plane' && facePie(ev0.clientX, ev0.clientY)) return;
        faceContext(ev0);
      } else { const h = hitBodies(ev0); if (h) bodyContext(ev0, h.object.userData.bodyId); }
    }, 550);
  }
  if (e.button === 0 && cmd && cmd.onDown && cmd.onDown(e)) { down.special = true; try { dom.setPointerCapture(e.pointerId); } catch (er) {} }
  else if (e.pointerType !== 'touch' && e.button === 0 && e.shiftKey && (sk ? !sk.tool : (!cmd || cmd.onMarquee)) && !faceMode && !down.gizmo) { down.marquee = true; controls.enabled = false; try { dom.setPointerCapture(e.pointerId); } catch (er) {} }
  else if (sk && isDrawTool(sk.tool) && (drawDrag || e.button === 0)) {
    if (drawDrag) { cancelDrawDrag(); down.moved = true; }
    else { drawDrag = { id: e.pointerId, x: e.clientX, y: e.clientY, ev0: e, started: false }; controls.enabled = false; }
  }
  else if (e.button === 0 && sk && !sk.tool) {
    const h = sketchHandleAt(e);
    if (h) { sk.drag = h; sk.selEnt = h.ei; down.special = true; controls.enabled = false; try { dom.setPointerCapture(e.pointerId); } catch (er) {} }
    else {
      /* pressing on an element and dragging moves the whole element */
      const ei = (e.ctrlKey || e.metaKey) ? -1 : hitSketchEntity(e), p = ei >= 0 ? sketchRawPoint(e) : null;
      /* an element of a multiple selection drags the whole selection along */
      const grp = p ? skSel() : [], all = grp.length > 1 && grp.includes(ei) ? grp : [ei];
      if (p) { sk.drag = { move: true, ei, pid: e.pointerId, p0: p, orig: clone(sk.f.ents[ei]), group: all.length > 1 ? all.map(i => [i, clone(sk.f.ents[i])]) : null }; if (!sk.drag.group) sk.multi = null; sk.selEnt = ei; down.special = true; controls.enabled = false; try { dom.setPointerCapture(e.pointerId); } catch (er) {} }
    }
  }
}, true);
dom.addEventListener('pointermove', e => {
  if (down && !down.moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) { down.moved = true; clearTimeout(longPressT); }
  if (drawDrag && e.pointerId === drawDrag.id && sk) {
    const dd = drawDrag;
    if (!dd.started && Math.hypot(e.clientX - dd.x, e.clientY - dd.y) > 8) {
      dd.started = true;
      if (isFreehand()) { dd.free = true; const p = sketchRawPoint(dd.ev0); sk.draft = { pts: p ? [p] : [] }; dd.lx = dd.x; dd.ly = dd.y; }
      else if (!sk.draft) { sketchClick(dd.ev0); dd.created = true; }
    }
    if (dd.started) {
      if (dd.free) { if (Math.hypot(e.clientX - dd.lx, e.clientY - dd.ly) >= 4) { const p = sketchRawPoint(e); if (p) { sk.draft.pts.push(p); sk.cursor = p; dd.lx = e.clientX; dd.ly = e.clientY; redrawSketch(); } } }
      else sketchMove(e);
    }
    return;
  }
  if (down && down.marquee && down.moved) { marqueeDraw(e); return; }
  if (down && down.special && sk && sk.drag) { sketchDrag(e); return; }
  if (down && down.special && cmd && cmd.onDrag) { cmd.onDrag(e); return; }
  if (e.buttons) return;
  lastMoveEv = e;
  if (!hoverQueued) { hoverQueued = true; requestAnimationFrame(() => { hoverQueued = false; handleHover(lastMoveEv); }); }
});
dom.addEventListener('pointerleave', () => { if (sk && (sk.hoverMid || sk.gridHot)) { sk.hoverMid = null; sk.gridHot = null; redrawSketch(); } if (cmd && cmd.onLeave) cmd.onLeave(); if (hoverBody) { hoverBody = null; styleBodies(); } $('#dim').hidden = true; });
dom.addEventListener('pointercancel', e => { if (drawDrag && e.pointerId === drawDrag.id) cancelDrawDrag(); if (down && down.marquee) { controls.enabled = true; marqueeHide(); down = null; } });
dom.addEventListener('pointerup', e => {
  if (cmd && !sk) cmdTick(); /* a drag of a handle or of the manipulator ended */
  if (drawDrag && e.pointerId === drawDrag.id) {
    const dd = drawDrag; drawDrag = null; controls.enabled = true; if (sk && e.pointerType === 'touch') sk.gridHot = null;
    if (dd.started) { down = null; lastTap = null; if (dd.free) finishFreehand(); else sketchClick(e); return; }
    if (isFreehand()) { down = null; return; }
  }
  if (!down) return;
  const d = down; down = null; clearTimeout(longPressT);
  if (d.longpress) return;
  if (d.special) { if (sk && sk.drag) { sk.drag = null; sk.gridHot = null; controls.enabled = true; $('#dim').hidden = true; renderPalette(); redrawSketch(); return; } if (cmd && cmd.onUp) cmd.onUp(e); return; }
  const moved = Math.hypot(e.clientX - d.x, e.clientY - d.y) > 5;
  if (d.marquee) { controls.enabled = true; const was = marqueeEl && !marqueeEl.hidden; marqueeHide(); if (was && moved) { marqueeSelect(d, e); return; } }
  if (d.gizmo || moved) { if (cmd && cmd.onLeave && moved) cmd.onLeave(); return; }
  if (d.btn === 2 && sk && isPolyTool(sk.tool) && sk.draft) { finishPolyline(false); return; }
  if (d.btn === 2 && !sk && !cmd && faceMode) { faceContext(e); return; }
  if (d.btn === 2 && !sk && !cmd) { const h = hitBodies(e); if (h) bodyContext(e, h.object.userData.bodyId); return; }
  if (d.btn !== 0) return;
  /* double tap finishes a line or a point-by-point curve (touch has no Enter key or right button) */
  if (sk && isPolyTool(sk.tool) && sk.draft) {
    const now = performance.now();
    if (lastTap && now - lastTap.t < 380 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 24) { lastTap = null; finishPolyline(false); return; }
    lastTap = { t: now, x: e.clientX, y: e.clientY };
  } else lastTap = { t: performance.now(), x: e.clientX, y: e.clientY };
  handleClick(e);
});
/* rubber-band selection (Shift + left drag): dragging right takes bodies fully inside the frame, dragging left every body the frame touches; adds to the selection */
let marqueeEl = null;
function marqueeDraw(e) {
  if (!marqueeEl) {
    marqueeEl = document.createElement('div');
    marqueeEl.style.cssText = 'position:fixed;z-index:30;pointer-events:none;border:1px solid var(--accent);background:var(--accent-soft);opacity:.55';
    document.body.append(marqueeEl);
  }
  const l = Math.min(down.x, e.clientX), t = Math.min(down.y, e.clientY);
  marqueeEl.hidden = false; marqueeEl.style.borderStyle = e.clientX < down.x ? 'dashed' : 'solid';
  Object.assign(marqueeEl.style, { left: l + 'px', top: t + 'px', width: Math.abs(e.clientX - down.x) + 'px', height: Math.abs(e.clientY - down.y) + 'px' });
}
function marqueeHide() { if (marqueeEl) marqueeEl.hidden = true; }
function marqueeSelect(d, e) {
  const r = dom.getBoundingClientRect(), x0 = Math.min(d.x, e.clientX) - r.left, x1 = Math.max(d.x, e.clientX) - r.left, y0 = Math.min(d.y, e.clientY) - r.top, y1 = Math.max(d.y, e.clientY) - r.top;
  const cross = e.clientX < d.x, hit = [];
  if (sk) {
    /* sketch elements: right = fully inside, left = touched (by the bounding box of the element on screen) */
    const P = sk.f.plane, add = [];
    sk.f.ents.forEach((en, i) => {
      const c = entityPolylines([en]).flatMap(pl => pl.pts).map(q => toPx(P3(P, q[0], q[1])));
      if (!c.length) return;
      const bx0 = Math.min(...c.map(q => q[0])), bx1 = Math.max(...c.map(q => q[0])), by0 = Math.min(...c.map(q => q[1])), by1 = Math.max(...c.map(q => q[1]));
      if (cross ? (bx1 >= x0 && bx0 <= x1 && by1 >= y0 && by0 <= y1) : (bx0 >= x0 && bx1 <= x1 && by0 >= y0 && by1 <= y1)) add.push(i);
    });
    if (add.length) { skSetSel([...skSel(), ...add]); renderPalette(); redrawSketch(); }
    return;
  }
  if (cmd && cmd.onMarquee) { cmd.onMarquee(x0, x1, y0, y1, cross); return; }
  for (const m of visibleMeshes()) {
    const bb = new THREE.Box3().setFromObject(m), c = [];
    for (let i = 0; i < 8; i++) c.push(toPx(new THREE.Vector3(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z)));
    const bx0 = Math.min(...c.map(p => p[0])), bx1 = Math.max(...c.map(p => p[0])), by0 = Math.min(...c.map(p => p[1])), by1 = Math.max(...c.map(p => p[1]));
    const ok = cross ? (bx1 >= x0 && bx0 <= x1 && by1 >= y0 && by0 <= y1) : (bx0 >= x0 && bx1 <= x1 && by0 >= y0 && by1 <= y1);
    if (ok && m.userData.bodyId != null) hit.push(m.userData.bodyId);
  }
  sel = new Set([...sel, ...hit]);
  tlSel = null; styleBodies(); renderBrowser(); renderTimeline(); updateInfo();
  if (hit.length) toast(`Vybráno: ${plural(sel.size, 'těleso', 'tělesa', 'těles')}`);
}
dom.addEventListener('dblclick', e => { if (sk && isPolyTool(sk.tool) && sk.draft) finishPolyline(false); });
function handleHover(e) {
  if (!e) return;
  if (sk) { sketchMove(e); return; }
  if (cmd) { if (cmd.onMove) cmd.onMove(e); return; }
  if (faceMode) { faceHover(e); return; }
  const h = hitBodies(e), id = h ? h.object.userData.bodyId : null;
  if (id !== hoverBody) { hoverBody = id; styleBodies(); }
  dom.style.cursor = id ? 'pointer' : '';
}
function handleClick(e) {
  if (sk) { sketchClick(e); return; }
  if (cmd) { if (cmd.onClick) cmd.onClick(e); cmdTick(); return; }
  if (faceMode) { faceClick(e); return; }
  const h = hitBodies(e);
  if (h) bodyClick(h.object.userData.bodyId, e.ctrlKey || e.metaKey || e.shiftKey);
  else if (sel.size || tlSel !== null) { sel = new Set(); tlSel = null; styleBodies(); renderBrowser(); renderTimeline(); updateInfo(); }
}
function bodyContext(e, id) {
  if (!sel.has(id)) { sel = new Set([id]); styleBodies(); renderBrowser(); updateInfo(); }
  const idx = doc.features.findIndex(f => f.id === id);
  showCtx(e.clientX, e.clientY + 4, [
    ['Vybrat vše (Ctrl+A)', () => selectAll()],
    ['Přesunout…', () => startMove()],
    ['Vycentrovat na střed', () => centerSelected()],
    ['Kopírovat (Ctrl+C)', () => copySel()],
    ['Duplikovat (Ctrl+D)', () => duplicateSel()],
    ['Vložit kopii (Ctrl+V)', () => pasteClip(), !clip || clip.kind !== 'bodies'],
    ['Zaoblit hrany…', () => startEdgeMod('fillet')],
    ['Barva tělesa…', () => runCommand('rpaint')],
    ['Přejmenovat', () => { renaming = id; open.doc = true; open.bodies = true; const bw = $('#browser'); if (bw.classList.contains('collapsed') || (window.matchMedia('(max-width: 760px)').matches && !bw.classList.contains('open-m'))) $('#bw-toggle').click(); renderBrowser(); }],
    [isVis(id) ? 'Skrýt' : 'Zobrazit', () => { doc.vis[id] = !isVis(id); if (doc.vis[id]) delete doc.vis[id]; saveDoc(); styleBodies(); renderBrowser(); }],
    ['Upravit prvek, který těleso vytvořil', () => editFeature(idx), idx < 0],
    null,
    ['Odstranit těleso', () => deleteSelected()]
  ]);
}

/* ================= keyboard ================= */
document.addEventListener('keydown', e => {
  const inField = e.target.closest && e.target.closest('input, select, textarea');
  const k = e.key, mod = e.ctrlKey || e.metaKey;
  if (inField) return;
  if (mod && k.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
  if (mod && k.toLowerCase() === 'y') { e.preventDefault(); redo(); return; }
  if (mod && k.toLowerCase() === 'a') { e.preventDefault(); selectAll(); return; }
  if (mod && k.toLowerCase() === 'c') { e.preventDefault(); copySel(); return; }
  if (mod && k.toLowerCase() === 'v') { e.preventDefault(); pasteClip(); return; }
  if (mod && k.toLowerCase() === 'd') { e.preventDefault(); if (faceMode && selFace && !sk && !cmd) faceToSketch(); else duplicateSel(); return; }
  if (mod && k.toLowerCase() === 'r' && !e.shiftKey && cmd && !sk && cmd.onKey) { e.preventDefault(); cmd.onKey({ key: 'l' }); return; }
  if (mod && k.toLowerCase() === 'r' && !e.shiftKey && faceMode && selFace && !cmd && !sk) { e.preventDefault(); const l = faceList().filter(x => x.kind === 'plane'); setFaceMode(false, true); startFaceEdit(undefined, undefined, l, 'loop'); return; }
  /* Ctrl / Cmd (or Alt) + arrows: a fine step of 0.1 mm (Shift: 1 mm; Ctrl+Shift+up / down: Z) */
  const ARF = { ArrowLeft: [-1, 0, 0], ArrowRight: [1, 0, 0], ArrowUp: [0, 1, 0], ArrowDown: [0, -1, 0], PageUp: [0, 0, 1], PageDown: [0, 0, -1] }[k];
  if (ARF && (mod || e.altKey)) {
    /* Ctrl+Shift + up / down: along Z by 0.1 mm (Alt+Shift keeps 1 mm in the plane) */
    if (mod && e.shiftKey && ARF[1]) { if (nudgeKeys([0, 0, ARF[1]], false, true)) e.preventDefault(); return; }
    if (nudgeKeys(ARF, e.shiftKey, true)) e.preventDefault(); return;
  }
  if (mod) return;
  if (cmd && !sk && k === 'Escape' && cmd.onEsc && cmd.onEsc()) { e.preventDefault(); return; }
  if (cmd && !sk && k === 'Enter' && cmd.onEnter && cmd.onEnter()) { e.preventDefault(); return; }
  if (cmd && !sk && cmd.onKey && cmd.onKey(e)) { e.preventDefault(); return; }
  if (faceMode && selFace && !cmd && !sk && k.toLowerCase() === 'q') { const ev = lastMoveEv || { clientX: innerWidth / 2, clientY: innerHeight / 2 }; if (facePie(ev.clientX, ev.clientY)) { e.preventDefault(); return; } }
  /* Plochy: a selected flat face and E, I, G, R, S start Modelovat plochy with that tool, like in Blender */
  if (faceMode && selFace && !cmd && !sk && k === 'd' && faceList().every(x => x.kind === 'plane' && x.bodyId === selFace.bodyId)) { e.preventDefault(); const l = faceList(); setFaceMode(false, true); startFaceEdit(undefined, undefined, l, 'dup'); return; }
  if (faceMode && selFace && !cmd && !sk && FE_KEYS[k.toLowerCase()] && faceList().every(x => x.kind === 'plane' && x.bodyId === selFace.bodyId)) { e.preventDefault(); const l = faceList(); setFaceMode(false, true); startFaceEdit(undefined, undefined, l, FE_KEYS[k.toLowerCase()]); return; }
  if (k === 'Escape') {
    $('#ctxmenu').hidden = true;
    if (sk) { if (sk.cut && (sk.cut.parts || sk.cut.target !== undefined)) { sk.cut = null; setSketchTool('sktrim'); return; } if (sk.draft) { sk.draft = null; redrawSketch(); $('#dim').hidden = true; } else if (sk.tool) setSketchTool(null); else if (sk.selEnt >= 0 || sk.multi) { sk.selEnt = -1; sk.multi = null; renderPalette(); redrawSketch(); } return; }
    if (cmd) { endCmd(false); return; }
    if (faceMode && selFace) { selFace = null; selFaces = []; drawFaces(); updateInfo(); return; }
    if (faceMode) { setFaceMode(false); return; }
    if (sel.size || tlSel !== null) { sel = new Set(); tlSel = null; styleBodies(); renderBrowser(); renderTimeline(); updateInfo(); }
    return;
  }
  if (k === 'Enter') {
    if (sk) { if (isPolyTool(sk.tool) && sk.draft) finishPolyline(false); else finishSketch(true); return; }
    if (cmd) { okCmd(); return; }
    return;
  }
  if (k === 'Delete' || k === 'Backspace') {
    e.preventDefault();
    if (sk) { deleteSketchEntity(); return; }
    if (cmd) return;
    if (sel.size) deleteSelected();
    else if (tlSel !== null) deleteFeature(tlSel);
    return;
  }
  /* arrow keys (PageUp / PageDown = Z): move the selected sketch element, the bodies in Move (selected bodies open Move), or pan the view; one grid step, Shift ×10; with Ctrl / Alt 0.1 mm */
  const AR = { ArrowLeft: [-1, 0, 0], ArrowRight: [1, 0, 0], ArrowUp: [0, 1, 0], ArrowDown: [0, -1, 0], PageUp: [0, 0, 1], PageDown: [0, 0, -1] }[k];
  if (AR) { if (nudgeKeys(AR, e.shiftKey)) e.preventDefault(); return; }
  const map = sk ? { l: 'line', k: 'spline', r: 'rect', c: 'circle', e: 'ellipse', p: 'ngon', d: 'slot', x: 'sktrim', o: 'skoffset', m: 'skmirror', t: 'sksegtrim', j: 'skjoin', q: 'skcons' } : cmd ? {} : { d: 'sketch', s: 'scale', e: 'extrude', f: 'fillet', m: 'move', r: 'rotate', t: 'thread', i: 'measure', g: 'facemode', h: 'hole' };
  const id = map[k.toLowerCase()];
  if (id) { e.preventDefault(); runCommand(id); return; }
  if (k === 'F6') { e.preventDefault(); fitView(); }
});

function nudgeKeys(v, big, fine) {
  const st = fine ? (big ? 1 : 0.1) : (settings.snap || 1) * (big ? 10 : 1);
  if (sk) {
    if (sk.tool || v[2]) return false;
    const si = skSel();
    if (!si.length) { panView(v, big, fine); return true; }
    const r4 = x => Math.round(x * 1e4) / 1e4;
    for (const i of si) {
      const n = sk.f.ents[i] = translateEnt(sk.f.ents[i], v[0] * st, v[1] * st);
      if (n.pts) n.pts = n.pts.map(q => [r4(q[0]), r4(q[1])]); for (const kk of ['x', 'y', 'x1', 'y1', 'x2', 'y2']) if (typeof n[kk] === 'number') n[kk] = r4(n[kk]);
    }
    renderPalette(); redrawSketch(); return true;
  }
  if (cmd) { if (!cmd.nudge) return false; cmd.nudge(v.map(x => x * st)); return true; }
  if (sel.size) { startMove(); if (cmd && cmd.nudge) cmd.nudge(v.map(x => x * st)); return true; }
  if (v[2]) return false;
  panView(v, big, fine); return true;
}
/* pan the view by a tenth of its height (Shift: half) along the screen axes */
function panView(v, big, fine) {
  const c = cam(), H = dom.clientHeight || 600, d = worldPerPx(controls.target) * H * (big ? 0.5 : 0.1) * (fine ? 0.2 : 1);
  const right = new V3().setFromMatrixColumn(c.matrixWorld, 0), up = new V3().setFromMatrixColumn(c.matrixWorld, 1);
  const off = right.multiplyScalar(v[0] * d).add(up.multiplyScalar(v[1] * d));
  c.position.add(off); controls.target.add(off); controls.update(); requestRender();
}
/* ================= navigation bar ================= */
const STYLES = ['se', 's', 'w'], STYLE_LABEL = { se: 'Stínování s hranami', s: 'Stínování', w: 'Drátový model' };
function applyNav() {
  G.grid.visible = settings.grid && !sk;
  $('#nav-grid').setAttribute('aria-pressed', String(settings.grid));
  $('#nav-snap').setAttribute('aria-pressed', String(settings.gridSnap));
  $('#nav-esnap').setAttribute('aria-pressed', String(settings.edgeSnap !== false));
  $('#nav-step').value = String(settings.snap);
  $('#nav-style').title = 'Styl zobrazení: ' + STYLE_LABEL[settings.style];
  applySnapToGizmo(); styleBodies();
}
$('#nav-fit').addEventListener('click', () => fitView());
$('#nav-proj').addEventListener('click', () => setProjection(!isOrtho));
$('#nav-style').addEventListener('click', () => { settings.style = STYLES[(STYLES.indexOf(settings.style) + 1) % 3]; saveSettings(); applyNav(); toast(STYLE_LABEL[settings.style]); });
$('#nav-grid').addEventListener('click', () => { settings.grid = !settings.grid; saveSettings(); applyNav(); });
/* iOS Safari ignores user-scalable=no: its pinch gesture on the page is stopped here (the 3D view uses pointer events) */
for (const t of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
$('#nav-snap').addEventListener('click', () => { settings.gridSnap = !settings.gridSnap; saveSettings(); applyNav(); toast(settings.gridSnap ? 'Přichytávání k mřížce zapnuto' : 'Přichytávání k mřížce vypnuto'); });
$('#nav-esnap').addEventListener('click', () => { settings.edgeSnap = settings.edgeSnap === false; saveSettings(); applyNav(); toast(settings.edgeSnap ? 'Přichytávání k hranám a rohům modelu zapnuto' : 'Přichytávání k hranám a rohům modelu vypnuto'); });
$('#nav-step').addEventListener('change', e => { settings.snap = parseFloat(e.target.value) || 1; saveSettings(); applyNav(); });

/* ================= file menu, export ================= */
/* samostatná verze (PWA): soubory se stahují přes odkaz s atributem download */
/* samostatná verze (PWA): soubory se stahují přes odkaz s atributem download */
const dl = { async save({ filename, data }) {
  /* a 3MF is a zip inside: with its own type, so a phone does not save it as .zip */
  const type = /\.3mf$/i.test(filename) ? 'model/3mf' : typeof data === 'string' ? 'application/json' : 'application/octet-stream';
  const blob = data instanceof Blob ? (/\.3mf$/i.test(filename) ? new Blob([data], { type }) : data) : new Blob([data], { type });
  const url = URL.createObjectURL(blob), el = document.createElement('a');
  el.href = url; el.download = filename; document.body.append(el); el.click();
  setTimeout(() => { URL.revokeObjectURL(url); el.remove(); }, 4000);
} };
function updateMenu() { ['#m-save', '#m-export'].forEach(s => { $(s).disabled = !dl; $(s).title = dl ? '' : 'Ukládání souborů není v tomto zobrazení dostupné'; }); }
async function saveFile(filename, data, okMsg) {
  if (!dl) { toast('Ukládání souborů není v tomto zobrazení dostupné.'); return; }
  try { await dl.save({ filename, data }); toast(okMsg || 'Soubor uložen'); }
  catch (e) {
    /* the Claude preview only lets pages save some file types (not .stl / .obj): hand the file over packed in a .zip */
    if (e && e.code === 'rejected_extension' && !/\.zip$/i.test(filename)) {
      try {
        /* the packed file must be bytes: a 3MF arrives as a Blob (it is a zip itself) and was packed empty before */
        const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : data instanceof Blob ? new Uint8Array(await data.arrayBuffer()) : data instanceof ArrayBuffer ? new Uint8Array(data) : data;
        await dl.save({ filename: filename + '.zip', data: makeZip([{ name: filename, data: bytes }]) });
        toast('Tady nejde uložit soubor ' + filename.split('.').pop().toUpperCase() + ' přímo, je zabalený v ZIP. Ve verzi na GitHub Pages se uloží přímo.');
      } catch (e2) { if (!e2 || e2.code !== 'declined') toast('Soubor se nepodařilo uložit.'); }
      return;
    }
    if (!e || e.code !== 'declined') toast('Soubor se nepodařilo uložit.');
  }
}
const slug = () => (doc.name || 'model').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'model';
/* file names carry the app name and version, e.g. drzak-s-nabojem_SkicaCAD-Beta-0.9 */
const fileBase = () => slug() + '_' + SKICA.fileTag;
function exportTris() {
  const out = [];
  for (const b of cur.bodies) { if (!bodiesVisible() || !isVis(b.id)) continue; for (const p of b.polys) for (let i = 1; i < p.v.length - 1; i++) out.push({ n: p.n, t: [p.v[0], p.v[i], p.v[i + 1]] }); }
  return out;
}
function stlBytes(tris) {
  const buf = new ArrayBuffer(84 + 50 * tris.length), dv = new DataView(buf), head = SKICA.full + ' binary STL, units mm';
  for (let i = 0; i < head.length; i++) dv.setUint8(i, head.charCodeAt(i));
  dv.setUint32(80, tris.length, true);
  let o = 84;
  for (const tr of tris) { for (const v of [tr.n, ...tr.t]) { dv.setFloat32(o, v[0], true); dv.setFloat32(o + 4, v[1], true); dv.setFloat32(o + 8, v[2], true); o += 12; } dv.setUint16(o, 0, true); o += 2; }
  return new Uint8Array(buf);
}
function objText() {
  let s = '# ' + SKICA.full + ' export, units: mm, Z up\n', base = 0;
  for (const b of cur.bodies) {
    if (!bodiesVisible() || !isVis(b.id)) continue;
    const pk = K.pack(b.polys);
    s += `o ${bodyName(b).replace(/\s+/g, '_')}\n`;
    for (let i = 0; i < pk.v.length; i += 3) s += `v ${pk.v[i]} ${pk.v[i + 1]} ${pk.v[i + 2]}\n`;
    for (const f of pk.p) s += 'f ' + f.map(i => i + 1 + base).join(' ') + '\n';
    base += pk.v.length / 3;
  }
  return s;
}
/* 3MF (3D Manufacturing Format): a zip with the model XML; one object per visible body, units mm */
/* asParts: every visible body becomes a part of one object (in Bambu Studio / PrusaSlicer a single object whose parts
   keep their places and can each get their own filament, e.g. the links of an articulated strap); otherwise each body is
   an object of its own */
/* colours for the slicer (Barva tělesa, Barva plochy): every colour is one filament. The file carries them three ways:
   standard 3MF materials (shown by most programs), and each triangle painted with its filament the way PrusaSlicer
   (slic3rpe:mmu_segmentation) and Bambu Studio / OrcaSlicer (paint_color) read multi-material painting */
const hasColors = () => !!(doc.looks && ((doc.looks.b && Object.keys(doc.looks.b).length) || (doc.looks.f && doc.looks.f.length)));
const paintCode = s => (s <= 0 ? '' : s === 1 ? '4' : s === 2 ? '8' : (s - 3).toString(16).toUpperCase() + 'C');
function colorPolys(b) {
  const body = cur.bodies.find(x => x.id === b.id), base = bodyLook(b.id).c;
  if (!body) return { polys: b.polys, st: b.polys.map(() => base) };
  let polys = body.polys.slice(), st = polys.map(() => base);
  const whole = [], split = new Map();
  for (const fp of (doc.looks && doc.looks.f) || []) {
    if (fp.b !== b.id) continue;
    const face = rResolveFace(fp); if (!face) continue;
    if (face.clip && face.clip.length) { const k = face.group.join(','); let g = split.get(k); if (!g) split.set(k, g = { group: face.group, items: [] }); g.items.push({ clip: face.clip, c: fp.c }); }
    else whole.push({ group: face.group, c: fp.c });
  }
  for (const w of whole) for (const i of w.group) st[i] = w.c;
  if (split.size) {
    /* a painted part of a divided face: the face is cut along its dividing lines into the painted part and the rest */
    const inv = h => (h.poly ? { ...h, out: !h.out } : { m: h.m.map(x => -x), d: -h.d });
    const idx = a => a.map((_, i) => i), drop = new Set(), addP = [], addS = [];
    for (const g of split.values()) {
      let rest = g.group.map(i => polys[i]); const keep = st[g.group[0]];
      for (const it of g.items) {
        const inside = Engine.clipRegion(rest, idx(rest), it.clip), out = [];
        let curP = rest;
        for (const h of it.clip) { out.push(...Engine.clipRegion(curP, idx(curP), [inv(h)])); curP = Engine.clipRegion(curP, idx(curP), [h]); if (!curP.length) break; }
        addP.push(...inside); addS.push(...inside.map(() => it.c)); rest = out;
      }
      addP.push(...rest); addS.push(...rest.map(() => keep)); g.group.forEach(i => drop.add(i));
    }
    const np = [], ns = [];
    polys.forEach((p, i) => { if (!drop.has(i)) { np.push(p); ns.push(st[i]); } });
    np.push(...addP); ns.push(...addS);
    polys = K.weldT(np); st = ns;
  }
  if (b.sh) polys = K.translate(polys, b.sh);
  return { polys, st };
}
function filamentSlots(list) {
  const slots = [], add = c => { if (!slots.includes(c)) slots.push(c); };
  for (const b of list) { if (!b.id) continue; add(bodyLook(b.id).c); for (const fp of (doc.looks && doc.looks.f) || []) if (fp.b === b.id) add(fp.c); }
  return slots;
}
function threeMfBytes(asParts, list, colors = hasColors()) {
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const objs = [], items = [], src = list || cur.bodies.filter(b => bodiesVisible() && isVis(b.id));
  const parts = src.map(b => (colors && b.id ? { b, ...colorPolys(b) } : { b, polys: b.polys, st: null }));
  const slots = colors ? filamentSlots(src) : []; if (colors) for (const P of parts) if (P.st) for (const c of [bodyLook(P.b.id).c, ...P.st]) if (!slots.includes(c)) slots.push(c);
  const multi = slots.length > 1;
  let id = colors && slots.length ? 2 : 1;
  for (const P of parts) {
    const b = P.b, pk = K.pack(P.polys), V = [], T = [];
    const bs = P.st ? slots.indexOf(bodyLook(b.id).c) : -1;
    for (let i = 0; i < pk.v.length; i += 3) V.push(`<vertex x="${+pk.v[i].toFixed(5)}" y="${+pk.v[i + 1].toFixed(5)}" z="${+pk.v[i + 2].toFixed(5)}"/>`);
    pk.p.forEach((f, pi) => {
      const s = P.st ? Math.min(slots.indexOf(P.st[pi]), 15) : -1;
      const at = s < 0 ? '' : (s !== bs ? ` p1="${s}"` : '') + (multi ? ` paint_color="${paintCode(s + 1)}" slic3rpe:mmu_segmentation="${paintCode(s + 1)}"` : '');
      for (let i = 1; i < f.length - 1; i++) if (f[0] !== f[i] && f[i] !== f[i + 1] && f[0] !== f[i + 1]) T.push(`<triangle v1="${f[0]}" v2="${f[i]}" v3="${f[i + 1]}"${at}/>`);
    });
    if (!T.length) continue;
    objs.push(`<object id="${id}" name="${esc(bodyName(b))}" type="model"${bs >= 0 ? ` pid="1" pindex="${bs}"` : ''}><mesh><vertices>${V.join('')}</vertices><triangles>${T.join('')}</triangles></mesh></object>`);
    items.push(`<item objectid="${id}"/>`); id++;
  }
  if (colors && slots.length) objs.unshift(`<basematerials id="1">${slots.map((c, i) => `<base name="${esc(rColorName(c))} (${i + 1})" displaycolor="${c.toUpperCase()}FF"/>`).join('')}</basematerials>`);
  if (!objs.length) return null;
  if (asParts && objs.length > 1) {
    objs.push(`<object id="${id}" name="${esc(doc.name || 'model')}" type="model"><components>${items.map(t => t.replace('<item ', '<component ')).join('')}</components></object>`);
    items.length = 0; items.push(`<item objectid="${id}"/>`);
  }
  const model = `<?xml version="1.0" encoding="UTF-8"?>\n<model unit="millimeter" xml:lang="cs-CZ" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:slic3rpe="http://schemas.slic3r.org/3mf/2017/06"><metadata name="slic3rpe:MmPaintingVersion">1</metadata><metadata name="Title">${esc(doc.name || 'model')}</metadata><metadata name="Application">${esc(SKICA.full)}</metadata><resources>${objs.join('')}</resources><build>${items.join('')}</build></model>`;
  const types = '<?xml version="1.0" encoding="UTF-8"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>';
  const rels = '<?xml version="1.0" encoding="UTF-8"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>';
  const te = new TextEncoder();
  return makeZip([{ name: '[Content_Types].xml', data: te.encode(types) }, { name: '_rels/.rels', data: te.encode(rels) }, { name: '3D/3dmodel.model', data: te.encode(model) }]);
}
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(u8) { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function makeZip(files) {
  const enc = new TextEncoder(), parts = [], central = [], d = new Date();
  const dt = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(), tm = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
  let off = 0;
  for (const f of files) {
    const name = enc.encode(f.name), crc = crc32(f.data), size = f.data.length;
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(10, tm, true); lh.setUint16(12, dt, true);
    lh.setUint32(14, crc, true); lh.setUint32(18, size, true); lh.setUint32(22, size, true); lh.setUint16(26, name.length, true);
    parts.push(new Uint8Array(lh.buffer), name, f.data);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(12, tm, true); ch.setUint16(14, dt, true);
    ch.setUint32(16, crc, true); ch.setUint32(20, size, true); ch.setUint32(24, size, true); ch.setUint16(28, name.length, true); ch.setUint32(42, off, true);
    central.push(new Uint8Array(ch.buffer), name);
    off += 30 + name.length + size;
  }
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
  end.setUint32(12, central.reduce((s, p) => s + p.length, 0), true); end.setUint32(16, off, true);
  return new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: 'application/zip' });
}
/* kind: 'stl' | 'obj' | '3mf' | '3mfparts' (one object, the bodies as its parts) | 'zip' (STL + OBJ + design) */
function exportMesh(kind = 'zip') {
  const tris = exportTris();
  if (!tris.length) { toast('Není co exportovat, model neobsahuje viditelná tělesa.'); return; }
  const n = fileBase();
  if (kind === 'stl') saveFile(n + '.stl', stlBytes(tris), 'STL uloženo');
  else if (kind === 'obj') saveFile(n + '.obj', objText(), 'OBJ uloženo');
  else if (kind === '3mf' || kind === '3mfparts') { const z = threeMfBytes(kind === '3mfparts'); if (z) saveFile(n + '.3mf', z, '3MF uloženo'); }
  else saveFile(n + '.zip', exportZip(tris, n), 'Uloženo. Archiv otevřete znovu ve SkicaCAD přetažením do okna nebo přes Soubor › Otevřít návrh.');
}
function exportZip(tris, n) {
  return makeZip([{ name: n + '.stl', data: stlBytes(tris) }, { name: n + '.obj', data: new TextEncoder().encode(objText()) }, { name: n + '.skicacad.json', data: new TextEncoder().encode(projectJSON()) }]);
}
function loadDoc(d, msg) {
  if (sk) finishSketch(false);
  if (cmd) endCmd(false);
  doc = d; if (!doc.uid) doc.uid = newUid(); viewMarker = null; sel = new Set(); tlSel = null;
  $('#docname').value = doc.name;
  hist = []; hi = -1; pushHist(); saveDoc();
  refreshBusy(() => { fitView(VIEW_ISO); if (msg) toast(msg); });
}
const menu = $('#filemenu'), fbtn = $('#filebtn');
const closeMenu = () => { menu.hidden = true; fbtn.setAttribute('aria-expanded', 'false'); };
fbtn.addEventListener('click', e => { e.stopPropagation(); menu.hidden = !menu.hidden; fbtn.setAttribute('aria-expanded', String(!menu.hidden)); });
document.addEventListener('click', e => { if (!menu.contains(e.target) && e.target !== fbtn) closeMenu(); });
$('#m-new').addEventListener('click', () => { closeMenu(); loadDoc(emptyDoc(), 'Nový návrh'); });
$('#m-library').addEventListener('click', () => { closeMenu(); showStart(false); });

/* ================= design thumbnails for the library ================= */
/* rendered from a fixed isometric view into a small JPEG, independent of the user's current view */
let thumbTimer = null;
function scheduleThumb(delay = 1500) {
  clearTimeout(thumbTimer);
  thumbTimer = setTimeout(() => {
    if (cmd || sk || !$('#busy').hidden || viewMarker !== null) { scheduleThumb(1500); return; }
    const uid = doc.uid; if (!uid || !doc.features.length) return;
    const url = makeThumb();
    if (url) { try { localStorage.setItem(TKEY(uid), url); syncNote(); } catch (e) { /* storage full: keep going without a picture */ } }
  }, delay);
}
function makeThumb() {
  const box = new THREE.Box3();
  for (const e of meshes.values()) { if (!e.mesh.visible) continue; e.mesh.geometry.computeBoundingBox(); box.union(e.mesh.geometry.boundingBox); }
  if (box.isEmpty()) return null;
  const W = 240, H = 160, sp = box.getBoundingSphere(new THREE.Sphere());
  const tc = new THREE.PerspectiveCamera(30, W / H, 0.5, 20000); tc.up.set(0, 0, 1);
  const dist = Math.max(sp.radius, 1) / Math.sin(15 * D2R) * 1.08;
  tc.position.copy(sp.center).add(VIEW_ISO.clone().normalize().multiplyScalar(dist)); tc.lookAt(sp.center); tc.updateProjectionMatrix();
  const hide = [G.grid, G.origin, G.overlay, G.preview, G.sketches, G.planes, G.skwork, transform], was = hide.map(o => o.visible);
  const pr = renderer.getPixelRatio(), vw = vp.clientWidth, vh = vp.clientHeight;
  let url = null;
  try {
    hide.forEach(o => { o.visible = false; });
    sun.position.copy(tc.position).add(new V3(0.3, 0.2, 0.5).multiplyScalar(dist)); sun.target.position.copy(sp.center);
    renderer.setPixelRatio(1); renderer.setSize(W * 2, H * 2, false);
    renderer.render(scene, tc);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    g.fillStyle = css(tok.panel); g.fillRect(0, 0, W, H);
    g.drawImage(dom, 0, 0, W * 2, H * 2, 0, 0, W, H);
    url = cv.toDataURL('image/jpeg', 0.78);
    if (!url.startsWith('data:image/jpeg')) url = null;
  } catch (e) { url = null; }
  finally {
    hide.forEach((o, i) => { o.visible = was[i]; });
    renderer.setPixelRatio(pr); if (vw && vh) renderer.setSize(vw, vh);
    render();
  }
  return url;
}

/* ================= start screen and library of designs ================= */
const fmtDate = t => { const d = new Date(t), p = n => String(n).padStart(2, '0'); return `${d.getDate()}. ${d.getMonth() + 1}. ${d.getFullYear()} ${d.getHours()}:${p(d.getMinutes())}`; };
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const krok = n => (n === 1 ? '1 krok' : n >= 2 && n <= 4 ? `${n} kroky` : `${n} kroků`);
/* account row of the start dialog: sign in, or who is signed in with the sync state */
const GLOGO = '<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
function noteText() { return (syncState.user ? 'Návrhy se ukládají automaticky a synchronizují se s vaším účtem Google na všech zařízeních, kde jste přihlášeni.' : 'Návrhy se ukládají automaticky jen v tomto prohlížeči. Záloha celé knihovny je jeden soubor .zip, který obnovíte i na jiném zařízení.'); }
function acctHTML() {
  const st = syncText();
  if (!syncState.user) return `<button class="btn sd-login" data-act="login">${GLOGO}<span>Přihlásit se Googlem</span></button>
    <span class="sd-acct-t">Návrhy a nastavení budou stejné na všech vašich zařízeních.</span>${syncState.err && st ? `<span class="sd-acct-st err">${esc(st)}</span>` : ''}`;
  return `<span class="sd-acct-u">${GLOGO}<span><b>${esc(syncState.user)}</b>${st ? `<span class="sd-acct-st${syncState.err ? ' err' : ''}">${esc(st)}</span>` : ''}</span></span>
    <button class="btn sm" data-act="logout">Odhlásit</button>`;
}
function showStart(first) {
  const ov = $('#startdlg'), list = libList(), last = list[0];
  const rows = list.map(x => `<li data-uid="${x.uid}"${doc.uid === x.uid && doc.features.length ? ' class="cur"' : ''}><button class="sd-open" data-open="${x.uid}">${(t => (t ? `<img class="sd-thumb" src="${t}" alt="" loading="lazy">` : `<span class="sd-thumb sd-nothumb">${svg('box', 22)}</span>`))(libThumb(x.uid))}<span class="sd-txt"><span class="sd-name">${esc(x.name)}</span><span class="sd-meta">${fmtDate(x.t)} · ${krok(x.n)}${doc.uid === x.uid && doc.features.length ? ' · otevřený' : ''}</span></span></button><button class="ibtn sd-del" data-del="${x.uid}" title="Smazat návrh" aria-label="Smazat návrh ${esc(x.name)}">${svg('skdel', 15)}</button></li>`).join('');
  ov.innerHTML = `<div class="sd-box" role="dialog" aria-modal="true" aria-labelledby="sd-title">
    <div class="sd-head"><h2 id="sd-title">${first ? 'Vítejte ve ' + esc(SKICA.full) : 'Moje návrhy'}</h2><button class="ibtn" data-act="close" aria-label="Zavřít" title="Zavřít">${svg('close', 16)}</button></div>
    <div class="sd-acct" id="sd-acct"${syncFns ? '' : ' hidden'}>${acctHTML()}</div>
    <div class="sd-actions">
      <button class="btn primary" data-act="new">Nový návrh</button>
      ${last ? `<button class="btn" data-open="${last.uid}">Pokračovat: ${esc(last.name)}</button>` : ''}
    </div>
    ${list.length ? `<div class="sd-label">Předchozí návrhy</div><ul class="sd-list">${rows}</ul>` : '<p class="sd-empty">Zatím tu nejsou žádné uložené návrhy. Jakmile začnete modelovat, návrh se sám uloží a příště ho najdete tady.</p>'}
    <div class="sd-foot"><button class="btn sm" data-act="file">Otevřít ze souboru…</button><button class="btn sm" data-act="example">Ukázkový model</button><button class="btn sm" data-act="backup"${list.length ? '' : ' disabled'}>Zálohovat knihovnu</button><button class="btn sm" data-act="restore">Obnovit ze zálohy…</button></div>
    ${(() => { const u = storageUsed(), r = Math.min(1, u / LS_QUOTA); return `<div class="sd-usage${r >= 0.8 ? ' warn' : ''}" title="Úložiště návrhů v tomto prohlížeči"><span class="bar"><span style="width:${Math.max(1, Math.round(r * 100))}%"></span></span><span>Úložiště: ${r > 0 && r < 0.01 ? '<1' : Math.round(r * 100)} % (${fmtMB(u)} z ~${fmtMB(LS_QUOTA)})</span></div>`; })()}
    <p class="sd-note" id="sd-notetext">${noteText()}</p>
    </div>`;
  ov.hidden = false;
  const b = ov.querySelector('.btn.primary'); if (b) b.focus();
}
const hideStart = () => { $('#startdlg').hidden = true; };
$('#startdlg').addEventListener('click', e => {
  const t = e.target.closest('button');
  if (!t) { if (e.target.id === 'startdlg') hideStart(); return; }
  if (t.dataset.open) {
    const d = libGet(t.dataset.open);
    if (!d) { toast('Návrh se nepodařilo načíst.'); libDelete(t.dataset.open); showStart(false); return; }
    hideStart(); loadDoc(d, `Otevřen návrh „${d.name}“`); if (!libThumb(d.uid)) scheduleThumb(2500); return;
  }
  if (t.dataset.del) {
    if (t.dataset.confirm !== '1') { t.dataset.confirm = '1'; t.classList.add('warn'); t.title = 'Klepněte znovu pro smazání'; toast('Klepněte znovu na koš pro trvalé smazání návrhu.'); return; }
    const uid = t.dataset.del; libDelete(uid);
    if (doc.uid === uid) doc.uid = newUid();
    pruneBlobs(); showStart(false); return;
  }
  const a = t.dataset.act;
  if (a === 'login') { if (syncFns) syncFns.login(); return; }
  if (a === 'logout') { if (syncFns) syncFns.logout(); return; }
  if (a === 'close') hideStart();
  else if (a === 'new') { hideStart(); if (doc.features.length) loadDoc(emptyDoc(), 'Nový návrh'); }
  else if (a === 'file') { hideStart(); $('#fileinput').click(); }
  else if (a === 'example') { hideStart(); loadDoc(exampleDoc(), 'Ukázkový model načten'); }
  else if (a === 'backup') backupLibrary();
  else if (a === 'restore') $('#fileinput').click();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#startdlg').hidden) { e.stopPropagation(); hideStart(); } }, true);
$('#m-example').addEventListener('click', () => { closeMenu(); loadDoc(exampleDoc(), 'Ukázkový model načten'); });
$('#m-open').addEventListener('click', () => { closeMenu(); $('#fileinput').click(); });
$('#m-import').addEventListener('click', () => { closeMenu(); pickImportFile('.stl,.obj,.dxf,.svg,.zip'); });
$('#m-save').addEventListener('click', () => { closeMenu(); saveFile(fileBase() + '.json', projectJSON()); });
$('#m-backup').addEventListener('click', () => { closeMenu(); backupLibrary(); });
$('#m-restore').addEventListener('click', () => { closeMenu(); $('#fileinput').click(); });
/* ---------- library backup: every stored design (with its imported meshes and thumbnail) in one .zip ---------- */
function backupLibrary() {
  if (doc.features.length) saveDoc();
  const list = libList(); if (!list.length) { toast('Knihovna je prázdná, není co zálohovat.'); return; }
  const files = [], used = new Set(), enc = new TextEncoder();
  list.forEach((x, i) => {
    const d = libGet(x.uid); if (!d) return;
    const bl = {}; for (const f of d.features) if (f.type === 'import' && blobs[f.blob]) bl[f.blob] = blobs[f.blob];
    const safe = String(d.name).replace(/[^\p{L}\p{N} _-]+/gu, '').trim().slice(0, 40) || 'navrh';
    let fn = `${String(i + 1).padStart(2, '0')} ${safe}.skicacad.json`; while (used.has(fn)) fn = fn.replace('.skicacad.json', '_.skicacad.json'); used.add(fn);
    files.push({ name: fn, data: enc.encode(JSON.stringify({ app: 'skicacad', generator: SKICA.full, appVersion: SKICA.version, version: 3, units: 'mm', saved: x.t, thumb: libThumb(x.uid) || undefined, doc: d, blobs: bl })) });
  });
  files.push({ name: 'library.json', data: enc.encode(JSON.stringify({ app: 'skicacad', kind: 'library', generator: SKICA.full, appVersion: SKICA.version, created: Date.now(), count: files.length })) });
  const day = new Date().toISOString().slice(0, 10);
  saveFile(`skicacad-knihovna-${day}.zip`, makeZip(files), `Záloha knihovny uložena (${plural(files.length - 1, 'návrh', 'návrhy', 'návrhů')})`);
}
/* restoring merges: a design missing here is added, one that exists here is replaced only by a newer copy */
function restoreLibrary(entries) {
  const dec = new TextDecoder(), list = libList(); let added = 0, updated = 0, same = 0, failed = 0;
  for (const en of entries) {
    if (!/\.json$/i.test(en.name) || /library\.json$/i.test(en.name)) continue;
    let j; try { j = JSON.parse(dec.decode(en.data)); } catch (e) { failed++; continue; }
    const d = validDoc(j && (j.doc || j)); if (!d || !d.features.length) { failed++; continue; }
    const t = Number(j.saved) || Date.now(), have = list.find(x => x.uid === d.uid);
    if (have && have.t >= t) { same++; continue; }
    try {
      localStorage.setItem(DKEY(d.uid), JSON.stringify(d));
      if (typeof j.thumb === 'string' && j.thumb.startsWith('data:image/')) localStorage.setItem(TKEY(d.uid), j.thumb);
    } catch (e) { toast('Úložiště prohlížeče je plné, část zálohy se nevešla. Smažte staré návrhy a zkuste to znovu.'); break; }
    if (j.blobs && typeof j.blobs === 'object') Object.assign(blobs, j.blobs);
    if (have) { have.t = t; have.name = d.name; have.n = d.features.length; updated++; } else { list.push({ uid: d.uid, name: d.name, t, n: d.features.length }); added++; }
  }
  list.sort((a, b) => b.t - a.t); libWrite(list.slice(0, LIB_MAX)); saveBlobs(); syncNote();
  toast(`Obnoveno ze zálohy: ${added} nových, ${updated} aktualizovaných, ${same} beze změny` + (failed ? `, ${failed} se nepodařilo načíst` : ''));
  showStart(false); checkStorage();
}
$('#m-export').addEventListener('click', () => { closeMenu(); exportMesh('zip'); });
$('#m-export-stl').addEventListener('click', () => { closeMenu(); exportMesh('stl'); });
$('#m-export-obj').addEventListener('click', () => { closeMenu(); exportMesh('obj'); });
$('#m-export-3mf').addEventListener('click', () => { closeMenu(); exportMesh('3mf'); });
$('#m-export-3mfp').addEventListener('click', () => { closeMenu(); exportMesh('3mfparts'); });
$('#m-slicer').addEventListener('click', () => { closeMenu(); if (cmd) endCmd(false); if (sk) finishSketch(false); runCommand('slicer'); });
$('#fileinput').addEventListener('change', e => {
  const file = e.target.files && e.target.files[0]; if (!file) return;
  e.target.value = '';
  openAnyFile(file);
});
async function openProjectFile(file) {
  {
    try {
      if (/\.zip$/i.test(file.name)) {
        const entries = await Importers.readZip(await file.arrayBuffer());
        if (entries.some(x => /(^|\/)library\.json$/i.test(x.name))) { restoreLibrary(entries); return; }
        const proj = entries.find(x => /\.skicacad\.json$/i.test(x.name)) || entries.find(x => /\.json$/i.test(x.name));
        if (!proj) throw new Error('Archiv neobsahuje návrh SkicaCAD. Síť z něj vložíte přes Importovat.');
        openProject(JSON.parse(new TextDecoder().decode(proj.data)));
      } else openProject(JSON.parse(await file.text()));
    } catch (er) { toast(er && er.message && !/JSON/.test(er.message) ? er.message : 'Soubor se nepodařilo načíst. Očekávám návrh SkicaCAD ve formátu .json nebo .zip.'); }
  }
}
$('#docname').addEventListener('input', e => { doc.name = e.target.value; saveDoc(); renderBrowser(); });
/* a tap or click into a number field or a name field (design, body) selects its value, so typing replaces it at once (dialogs, sketch palette, dimension
   edits); a second tap places the caret as usual */
const isNumField = t => t instanceof HTMLInputElement && (t.id === 'docname' || t.classList.contains('ren') || t.inputMode === 'decimal' || t.type === 'number' || t.classList.contains('dimedit'));
document.addEventListener('focusin', e => {
  const t = e.target; if (!isNumField(t) || t.dataset.nosel) return;
  t._selAll = true;
  const sel = () => { if (document.activeElement === t && !t.dataset.nosel) { try { t.select(); } catch (er) { /* ignore */ } } };
  requestAnimationFrame(sel); setTimeout(sel, 60);
});
/* the release of the click / tap that focused the field would put the caret back: keep the value selected */
for (const ev of ['mouseup', 'touchend', 'pointerup']) document.addEventListener(ev, e => {
  const t = e.target; if (!isNumField(t) || !t._selAll) return;
  if (ev === 'mouseup' && t.selectionStart === t.selectionEnd) e.preventDefault();
  setTimeout(() => { if (document.activeElement === t && t._selAll && !t.dataset.nosel) { try { t.select(); } catch (er) { /* ignore */ } } t._selAll = false; }, 0);
}, true);
document.addEventListener('focusout', e => { if (e.target) e.target._selAll = false; });
/* on a phone the name field spreads over the whole top bar while it is typed in; Enter finishes */
$('#docname').addEventListener('focus', e => { if (matchMedia('(max-width: 760px)').matches) { $('.appbar').classList.add('naming'); setTimeout(() => { try { e.target.select(); } catch (er) { /* ignore */ } }, 50); } });
$('#docname').addEventListener('blur', () => $('.appbar').classList.remove('naming'));
$('#docname').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); e.target.blur(); } });
$('#docname').addEventListener('change', () => { if (ensureUniqueName(true)) { saveDoc(); renderBrowser(); } pushHist(); });
$('#undo').addEventListener('click', undo);
$('#redo').addEventListener('click', redo);

/* ================= language ================= */
/* appearance: automatic (follows the system), light or dark; stored in the settings */
const THEMES = ['auto', 'light', 'dark'];
/* Vzhled: the three basic ones (by the system, light, dark) and the skins, each with its own colours, type and (Studio)
   ribbon layout; a skin is light or dark itself. Their typefaces load only when the skin is chosen. */
const SKINS = { grafit: { dark: true, font: 'Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500' }, dilna: { dark: false, font: 'Nunito+Sans:opsz,wght@6..12,400;6..12,600;6..12,700' }, studio: { dark: false, font: 'Manrope:wght@400;500;600;700&family=Geist+Mono:wght@400;500' } };
const THEME_NAMES = { auto: 'Automaticky podle systému', light: 'Světlý', dark: 'Tmavý', grafit: 'Grafit (tmavý, oranžový)', dilna: 'Dílna (teplý, petrolejový)', studio: 'Studio (minimalistický, ikony)' };
function applyTheme() {
  const t = settings.theme, r = document.documentElement, skin = SKINS[t];
  if (skin) {
    r.dataset.skin = t; r.dataset.theme = skin.dark ? 'dark' : 'light';
    if (!document.getElementById('skinfont-' + t)) { const l = document.createElement('link'); l.id = 'skinfont-' + t; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=' + skin.font + '&display=swap'; document.head.appendChild(l); }
  } else delete r.dataset.skin;
  if (!skin) { if (t === 'light' || t === 'dark') r.dataset.theme = t; else delete r.dataset.theme; }
  const dark = skin ? skin.dark : t === 'dark' || (t !== 'light' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const mc = document.querySelector('meta[name="theme-color"]'); if (mc) mc.content = dark ? '#1B2430' : '#F4F6F8';
  syncThemeBtn();
}
function syncThemeBtn() {
  const b = $('#themebtn'); if (!b) return; const t = THEMES.includes(settings.theme) || SKINS[settings.theme] ? settings.theme : 'auto', en = EN();
  b.querySelector('.ico').innerHTML = svg(SKINS[t] ? 'thskin' : 'th' + t, 17);
  if (SKINS[t]) { b.title = 'Vzhled: ' + THEME_NAMES[t]; b.setAttribute('aria-label', b.title); return; }
  b.title = en ? { auto: 'Appearance: automatic (follows the system)', light: 'Appearance: light', dark: 'Appearance: dark' }[t] : { auto: 'Vzhled: automaticky podle systému', light: 'Vzhled: světlý', dark: 'Vzhled: tmavý' }[t];
  b.setAttribute('aria-label', b.title);
}
/* the Vzhled button opens a short menu of all appearances */
if ($('#themebtn')) $('#themebtn').addEventListener('click', e => {
  e.stopPropagation();
  let m = $('#thememenu');
  if (m) { m.remove(); return; }
  m = document.createElement('div'); m.id = 'thememenu'; m.className = 'ribmenu'; m.setAttribute('role', 'menu');
  const cur = settings.theme in THEME_NAMES ? settings.theme : 'auto';
  const item = k => `<button role="menuitemradio" data-th="${k}" aria-pressed="${k === cur}"><span class="ico">${svg(SKINS[k] ? 'thskin' : 'th' + k, 16)}</span><span class="lbl">${THEME_NAMES[k]}</span></button>`;
  m.innerHTML = ['auto', 'light', 'dark'].map(item).join('') + '<hr class="mhr">' + Object.keys(SKINS).map(item).join('');
  document.body.appendChild(m);
  const r = $('#themebtn').getBoundingClientRect(); m.style.left = Math.min(r.left, innerWidth - m.offsetWidth - 8) + 'px'; m.style.top = (r.bottom + 4) + 'px';
  m.addEventListener('click', ev => {
    const bt = ev.target.closest('[data-th]'); if (!bt) return;
    settings.theme = bt.dataset.th; saveSettings(); applyTheme(); onTheme(); requestRender(); m.remove();
    toast('Vzhled: ' + THEME_NAMES[settings.theme]);
  });
  setTimeout(() => document.addEventListener('pointerdown', function off(ev) { if (!m.contains(ev.target)) { m.remove(); document.removeEventListener('pointerdown', off); } }), 0);
});
applyTheme();
function syncLangBtn() { const b = $('#langbtn'); if (!b) return; const en = EN(); b.querySelector('.lc').textContent = en ? 'EN' : 'CZ'; b.title = en ? 'Language: English (switch to Czech)' : 'Jazyk: čeština (přepnout do angličtiny)'; }
function setLanguage(l, quiet) {
  settings.lang = l; if (!quiet) saveSettings();
  if (window.I18N) I18N.set(l);
  if (doc.name === 'Bez názvu' || doc.name === 'Untitled') { doc.name = l === 'en' ? 'Untitled' : 'Bez názvu'; $('#docname').value = doc.name; }
  buildCubeMaterials(); renderRibbon(); renderBrowser(); renderTimeline(); updateInfo(); applyNav();
  if (sk) { renderPalette(); redrawSketch(); }
  if (!$('#startdlg').hidden) showStart(false);
  syncLangBtn(); syncThemeBtn(); requestRender();
  if (!quiet) toast(l === 'en' ? 'Language: English' : 'Jazyk: čeština');
}
if ($('#langbtn')) $('#langbtn').addEventListener('click', () => setLanguage(EN() ? 'cs' : 'en'));
syncLangBtn();

/* ================= theme changes ================= */
function onTheme() {
  readTokens(); buildCubeMaterials();
  gridMinor.color.copy(tok.grid); gridMajor.color.copy(tok['grid-major']);
  for (const o of sketchObjs.values()) { G.sketches.remove(o.obj); disposeObj(o.obj); }
  sketchObjs.clear(); syncSketches();
  if (sk) { buildSketchGrid(); redrawSketch(); }
  styleBodies();
}
new MutationObserver(onTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-skin'] });
if (window.matchMedia) { const mq = window.matchMedia('(prefers-color-scheme: dark)'); if (mq.addEventListener) mq.addEventListener('change', () => { onTheme(); applyTheme(); }); }

/* ================= start ================= */
gridMinor.color.copy(tok.grid); gridMajor.color.copy(tok['grid-major']);
$('#docname').value = doc.name;
renderRibbon(); applyNav(); updateMenu(); resize();
if (window.matchMedia('(max-width: 760px)').matches) $('#bw-toggle').innerHTML = svg('chevr', 14);
pushHist();
loadStoredBlobs();
refreshBusy(() => fitView(VIEW_ISO, true));
showStart(true);
/* files handed to the installed app: shared to it (Android: Sdílet → SkicaCAD; the service worker keeps them for a moment)
   or opened with it (Windows, macOS, ChromeOS: Otevřít v programu → SkicaCAD) */
(async () => {
  const take = async (files) => { if (!files.length) return; hideStart(); for (const f of files) await openAnyFile(f); };
  if (/[?&]share=1\b/.test(location.search)) {
    history.replaceState(null, '', location.pathname);
    try {
      const c = await caches.open('skicacad-share'), keys = await c.keys(), files = [];
      for (const k of keys) { const r = await c.match(k); files.push(new File([await r.blob()], decodeURIComponent(r.headers.get('x-name') || 'soubor'), { type: r.headers.get('content-type') || '' })); await c.delete(k); }
      if (!files.length) toast('Sdílený soubor se do aplikace nedostal – zkuste ho otevřít přes Soubor › Otevřít.');
      await take(files);
    } catch (e) { toast('Sdílený soubor se nepodařilo načíst.'); }
  }
  if ('launchQueue' in window) window.launchQueue.setConsumer(async (p) => { if (p.files && p.files.length) await take(await Promise.all(p.files.map(h => h.getFile()))); });
})();
/* ================= ORGANICKÉ: organic modelling commands (geometry in js/organic.js) ================= */
const ORG_TYPES = ['articulate', 'blob', 'skin', 'sweep', 'loft', 'deform', 'lattice', 'softmove', 'subdiv', 'sculpt', 'remesh', 'hollow', 'flatbase', 'pegsplit'];
const QSEG = [['low', 'Hrubá'], ['mid', 'Střední'], ['high', 'Jemná']];
const r3 = x => Math.round(x * 1000) / 1000;
/* a preview mesh for a modified body: tinted with the organic colour, semi-transparent when asked */
function orgPreview(polys, opacity) {
  const m = meshFromPolys(polys, bodyMaterial()); noRay(m);
  m.material.color.copy(tok.body).lerp(tok.org, 0.3);
  if (opacity < 1) { m.material.transparent = true; m.material.opacity = opacity; m.material.depthWrite = false; }
  return m;
}
/* small round markers (control points, skeleton nodes, centres) drawn on top */
function orgDot(p, on, color) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshBasicMaterial({ color: on ? tok.accent : (color || tok.org), depthTest: false, transparent: true, opacity: 0.95 }));
  m.renderOrder = 13; m.position.copy(v3(p)); m.userData.dot = true; return m;
}
function orgDotsScale(group) { for (const o of group.children) if (o.userData.dot) o.scale.setScalar(worldPerPx(o.position) * (TOUCH ? 9 : 6.5) * (o.userData.big ? 1.3 : 1)); }
/* the point of a view ray on the plane through p facing the camera */
function rayOnViewPlane(ev, p) {
  ray.setFromCamera(evNdc(ev), cam());
  const n = new V3(); cam().getWorldDirection(n);
  const pl = new THREE.Plane().setFromNormalAndCoplanarPoint(n, v3(p));
  return ray.ray.intersectPlane(pl, new V3());
}
function dotAt(ev, list) { /* index of the marker under the pointer */
  const px = evPx(ev); let best = -1, bd = TOUCH ? 22 : 14;
  list.forEach((p, i) => { const s = toPx(v3(p)); const d = Math.hypot(s[0] - px[0] + 0, s[1] - px[1]); if (d < bd) { bd = d; best = i; } });
  return best;
}

/* ---------- Měkké spojení (soft union of shapes) ---------- */
const BLOB_KINDS = { sphere: 'Koule', ellipsoid: 'Elipsoid', capsule: 'Kapsle', box: 'Kvádr', torus: 'Prstenec' };
const BLOB_NEW = {
  sphere: () => ({ t: 'sphere', d: 16 }), ellipsoid: () => ({ t: 'ellipsoid', sx: 20, sy: 14, sz: 12, rot: [0, 0, 0] }),
  capsule: () => ({ t: 'capsule', len: 16, d1: 8, d2: 8, rot: [0, 0, 0] }), box: () => ({ t: 'box', sx: 16, sy: 12, sz: 10, r: 3, rot: [0, 0, 0] }), torus: () => ({ t: 'torus', R: 8, tt: 4, rot: [0, 0, 0] })
};
/* a small figurine to start from: body, head, eyes, arms, legs (one side, mirrored) */
const FIGURE = () => [
  { t: 'ellipsoid', c: [0, 0, 20], sx: 22, sy: 16, sz: 26, rot: [0, 0, 0] },
  { t: 'sphere', c: [0, 0, 40], d: 20 },
  { t: 'sphere', c: [4, -8.5, 42], d: 4, neg: true },
  { t: 'capsule', c: [12, 0, 24], len: 12, d1: 6, d2: 5, rot: [0, 55, 0] },
  { t: 'capsule', c: [5.5, 0, 6], len: 10, d1: 8, d2: 7, rot: [0, 0, 0] },
  { t: 'ellipsoid', c: [6, -2.5, 1.5], sx: 9, sy: 13, sz: 5, rot: [0, 0, 0] }
];
function startBlob(editIndex, f) {
  const pivot = new THREE.Object3D(); pivot.rotation.order = 'ZYX'; scene.add(pivot);
  const c = {
    editIndex, el: f ? clone(f.el) : [{ t: 'sphere', c: [0, 0, 10], d: 20 }], cur: 0, k: f ? f.k : 4, q: f ? f.q || 'mid' : 'mid', sym: f ? !!f.sym : false, op: f ? f.op || 'new' : 'new',
    gm: 'translate', tool: null, timer: null, gizmoDrag: false, dots: null,
    init() {
      openDialog({
        title: 'Měkké spojení', icon: 'blob',
        fields: [{ k: 'opt', id: 'cur', label: 'Tvar', options: [] },
          { k: 'btns', id: 'add', label: 'Přidat', options: Object.entries(BLOB_KINDS) },
          { k: 'btns', id: 'act', label: '', options: [['dup', 'Duplikovat'], ['del', 'Smazat'], ['tpl', 'Šablona']] },
          { k: 'num', id: 'd', label: 'Průměr' }, { k: 'num', id: 'sx', label: 'Šířka (X)' }, { k: 'num', id: 'sy', label: 'Hloubka (Y)' }, { k: 'num', id: 'sz', label: 'Výška (Z)' },
          { k: 'num', id: 'len', label: 'Délka' }, { k: 'num', id: 'd1', label: 'Průměr dole' }, { k: 'num', id: 'd2', label: 'Průměr nahoře' },
          { k: 'num', id: 'r', label: 'Zaoblení hran' }, { k: 'num', id: 'R', label: 'Poloměr prstence' }, { k: 'num', id: 'tt', label: 'Tloušťka prstence' },
          { k: 'xyz', id: 'c', label: 'Střed' }, { k: 'xyz', id: 'rot', label: 'Natočení (°)' },
          { k: 'chk', id: 'neg', label: 'Odebírá hmotu (vyhloubení, oči, ústa)' },
          { k: 'seg', id: 'gm', label: 'Manipulátor', options: [['translate', 'Posun'], ['rotate', 'Otočení']], value: 'translate' },
          { k: 'num', id: 'k', label: 'Měkkost spojení', value: this.k, range: [0, 20, 0.5] },
          { k: 'chk', id: 'sym', label: 'Souměrně podle osy X (levá strana = pravá)', value: this.sym },
          { k: 'seg', id: 'q', label: 'Jemnost', options: QSEG, value: this.q },
          { k: 'opt', id: 'op', label: 'Operace', options: OPS, value: this.op }, { k: 'note', id: 'n' }],
        onChange: (id, live) => {
          const e = this.el[this.cur];
          if (id === 'cur') { this.cur = Number(dlg.get('cur')) || 0; this.layout(); return; }
          if (id === 'gm') { this.gm = dlg.get('gm'); transform.setMode(this.gm); this.layout(); return; }
          if (id === 'k') { const v = dlg.get('k'); if (v >= 0) this.k = v; }
          else if (id === 'sym') this.sym = dlg.get('sym');
          else if (id === 'q') this.q = dlg.get('q');
          else if (id === 'op') this.op = dlg.get('op');
          else if (e && id === 'neg') e.neg = dlg.get('neg');
          else if (e && (id === 'c' || id === 'rot')) e[id] = dlg.get(id);
          else if (e) { const v = dlg.get(id); if (v > 0 || (id === 'r' && v >= 0)) e[id] = v; }
          this.layout(true); this.schedule(live);
        },
        onBtn: (id, v) => {
          const e = this.el[this.cur];
          if (id === 'add') {
            const n = BLOB_NEW[v](), base = e ? e.c : [0, 0, 10];
            n.c = [r3(base[0] + 8), base[1], base[2]]; this.el.push(n); this.cur = this.el.length - 1;
          } else if (v === 'dup' && e) { const n = clone(e); n.c = [r3(e.c[0] + 6), e.c[1], e.c[2]]; this.el.push(n); this.cur = this.el.length - 1; }
          else if (v === 'del' && e) { if (this.el.length === 1) { toast('Měkké spojení potřebuje alespoň jeden tvar.'); return; } this.el.splice(this.cur, 1); this.cur = Math.max(0, this.cur - 1); }
          else if (v === 'tpl') { this.el = FIGURE(); this.cur = 0; this.sym = true; dlg.set('sym', true); }
          this.layout(); this.schedule();
        }
      });
      this.dots = new THREE.Group(); G.overlay.add(this.dots);
      transform.setMode('translate'); transform.setSpace('world');
      transform.addEventListener('objectChange', this.onGizmo); transform.addEventListener('dragging-changed', this.onDragChange);
      transform.attach(pivot);
      this.layout(); this.schedule();
    },
    /* the dialog shows the fields of the selected shape */
    layout(keep) {
      const e = this.el[this.cur];
      dlg.setOptions('cur', this.el.map((x, i) => [String(i), `${i + 1} · ${BLOB_KINDS[x.t]}${x.neg ? ' (odebírá)' : ''}`]), String(this.cur));
      const has = { sphere: ['d'], ellipsoid: ['sx', 'sy', 'sz', 'rot'], capsule: ['len', 'd1', 'd2', 'rot'], box: ['sx', 'sy', 'sz', 'r', 'rot'], torus: ['R', 'tt', 'rot'] }[e.t];
      for (const k of ['d', 'sx', 'sy', 'sz', 'len', 'd1', 'd2', 'r', 'R', 'tt', 'rot']) { dlg.show(k, has.includes(k)); if (has.includes(k) && e[k] !== undefined && !(keep && document.activeElement && document.activeElement.dataset.f === k)) dlg.set(k, e[k]); }
      dlg.set('c', e.c); dlg.set('neg', !!e.neg); dlg.show('gm', has.includes('rot'));
      if (!has.includes('rot') && this.gm === 'rotate') { this.gm = 'translate'; dlg.set('gm', 'translate'); transform.setMode('translate'); }
      if (!this.gizmoDrag) { pivot.position.copy(v3(e.c)); const rr = (e.rot || [0, 0, 0]).map(x => x * Math.PI / 180); pivot.rotation.set(rr[0], rr[1], rr[2], 'ZYX'); }
      transform.setSpace(this.gm === 'rotate' ? 'local' : 'world');
      clearGroup(this.dots);
      const all = this.sym ? Engine.mirrorElements(this.el) : this.el;
      all.forEach((x, i) => { const d = orgDot(x.c, i === this.cur, x.neg ? tok.danger : null); if (i >= this.el.length) d.material.opacity = 0.35; this.dots.add(d); });
      setPrompt('Klepnutím na tvar ho vyberete, manipulátorem posunete nebo otočíte; tvary přidáte v dialogu');
      requestRender();
    },
    feature() { return { id: f ? f.id : 'tmp', type: 'blob', el: clone(this.el), k: this.k, q: this.q, sym: this.sym, op: this.op }; },
    schedule(fast) {
      clearTimeout(this.timer);
      const run = q => {
        if (cmd !== this) return;
        try {
          const ft = this.feature(); ft.q = q;
          this.tool = Engine.blobTool(ft);
          clearGroup(G.preview); G.preview.add(previewMesh(this.tool, this.op));
          dlg.set('n', q === this.q ? `${fmtc(K.signedVolume(this.tool) / 1000, 2)} cm³` : 'Počítám…'); dlg.okEnabled(q === this.q);
        } catch (e) { this.tool = null; dlg.set('n', '!' + e.message); dlg.okEnabled(false); }
        requestRender();
      };
      dlg.okEnabled(false);
      if (fast) { this.timer = setTimeout(() => { run('low'); this.timer = setTimeout(() => run(this.q), 450); }, 30); }
      else { dlg.set('n', 'Počítám náhled…'); this.timer = setTimeout(() => run(this.q), 60); }
    },
    onFrame() { if (this.dots) orgDotsScale(this.dots); },
    onMove(ev) { dom.style.cursor = dotAt(ev, this.el.map(x => x.c)) >= 0 ? 'pointer' : ''; },
    onClick(ev) {
      let i = dotAt(ev, this.el.map(x => x.c));
      if (i < 0 && this.tool) { /* a click on the shape: the element closest to that point */
        ray.setFromCamera(evNdc(ev), cam());
        const h = ray.intersectObjects(G.preview.children, true)[0];
        if (h) { let bd = Infinity; this.el.forEach((x, j) => { try { const d = Math.abs(ORG.prepElement(x).f(h.point.x, h.point.y, h.point.z)); if (d < bd) { bd = d; i = j; } } catch (er) { /* skip */ } }); }
      }
      if (i >= 0 && i !== this.cur) { this.cur = i; this.layout(); }
    },
    onGizmo: null, onDragChange: null,
    ok() { if (!this.tool) return null; const out = this.feature(); out.id = f ? f.id : newId(); return out; },
    cleanup() {
      clearTimeout(this.timer);
      transform.removeEventListener('objectChange', this.onGizmo); transform.removeEventListener('dragging-changed', this.onDragChange);
      transform.detach(); transform.setSpace('world'); scene.remove(pivot); controls.enabled = true; clearGroup(G.overlay);
    }
  };
  c.onGizmo = () => {
    const e = c.el[c.cur]; if (!e) return;
    if (c.gm === 'rotate') { const r = pivot.rotation; r.reorder('ZYX'); e.rot = [r.x, r.y, r.z].map(x => Math.round(x * 180 / Math.PI * 10) / 10); dlg.set('rot', e.rot); }
    else { const p = pivot.position; e.c = [snapV(p.x), snapV(p.y), snapV(p.z)]; dlg.set('c', e.c); }
    c.layout(true); c.schedule(true);
  };
  c.onDragChange = e => { controls.enabled = !e.value; c.gizmoDrag = e.value; if (!e.value) { c.layout(); c.schedule(); } };
  beginCmd(c); c.init();
}

/* ---------- Kostra (stick skeleton with thickness) ---------- */
const STICKMAN = () => ({
  nodes: [{ p: [0, 0, 18], d: 12 }, { p: [0, 0, 32], d: 10 }, { p: [0, 0, 42], d: 14 }, { p: [10, 0, 28], d: 5 }, { p: [16, 0, 20], d: 4 }, { p: [5, 0, 10], d: 7 }, { p: [6, 0, 1.5], d: 6 }],
  edges: [[0, 1], [1, 2], [1, 3], [3, 4], [0, 5], [5, 6]]
});
function startSkin(editIndex, f) {
  const pivot = new THREE.Object3D(); scene.add(pivot);
  const c = {
    editIndex, nodes: f ? clone(f.nodes) : [], edges: f ? clone(f.edges) : [], cur: f && f.nodes.length ? 0 : -1, k: f ? f.k : 2, q: f ? f.q || 'mid' : 'mid', sym: f ? !!f.sym : false, op: f ? f.op || 'new' : 'new',
    tool: null, timer: null, gizmoDrag: false, dots: null,
    init() {
      openDialog({
        title: 'Kostra', icon: 'skin',
        fields: [{ k: 'sel', id: 'nd', label: 'Bod kostry' }, { k: 'num', id: 'd', label: 'Tloušťka v bodě' }, { k: 'xyz', id: 'p', label: 'Poloha bodu' },
          { k: 'btns', id: 'act', label: '', options: [['del', 'Smazat bod'], ['root', 'Nová větev'], ['tpl', 'Šablona']] },
          { k: 'num', id: 'k', label: 'Měkkost spojení', value: this.k, range: [0, 10, 0.5] },
          { k: 'chk', id: 'sym', label: 'Souměrně podle osy X (levá strana = pravá)', value: this.sym },
          { k: 'seg', id: 'q', label: 'Jemnost', options: QSEG, value: this.q },
          { k: 'opt', id: 'op', label: 'Operace', options: OPS, value: this.op }, { k: 'note', id: 'n' }],
        onChange: (id, live) => {
          const nd = this.nodes[this.cur];
          if (id === 'd' && nd) { const v = dlg.get('d'); if (v > 0) nd.d = v; }
          else if (id === 'p' && nd) nd.p = dlg.get('p');
          else if (id === 'k') { const v = dlg.get('k'); if (v >= 0) this.k = v; }
          else if (id === 'sym') this.sym = dlg.get('sym');
          else if (id === 'q') this.q = dlg.get('q');
          else if (id === 'op') this.op = dlg.get('op');
          this.layout(true); this.schedule(live);
        },
        onBtn: (id, v) => {
          if (v === 'del' && this.cur >= 0) {
            const i = this.cur; this.nodes.splice(i, 1);
            this.edges = this.edges.filter(e => e[0] !== i && e[1] !== i).map(e => e.map(x => (x > i ? x - 1 : x)));
            this.cur = this.nodes.length ? Math.min(i, this.nodes.length - 1) : -1;
          } else if (v === 'root') { this.cur = -1; toast('Klepněte do pohledu, kde má začít nová kostra.'); }
          else if (v === 'tpl') { const t = STICKMAN(); this.nodes = t.nodes; this.edges = t.edges; this.cur = 0; this.sym = true; dlg.set('sym', true); }
          this.layout(); this.schedule();
        }
      });
      this.dots = new THREE.Group(); G.overlay.add(this.dots);
      transform.setMode('translate'); transform.setSpace('world');
      transform.addEventListener('objectChange', this.onGizmo); transform.addEventListener('dragging-changed', this.onDragChange);
      this.layout(); this.schedule();
    },
    layout(keep) {
      const nd = this.nodes[this.cur];
      dlg.set('nd', { text: nd ? `Bod ${this.cur + 1} z ${this.nodes.length}` : this.nodes.length ? 'Klepněte na bod nebo do pohledu' : 'Klepněte do pohledu', has: !!nd, active: true });
      dlg.show('d', !!nd); dlg.show('p', !!nd);
      if (nd) { if (!(keep && document.activeElement && document.activeElement.dataset.f === 'd')) dlg.set('d', nd.d); dlg.set('p', nd.p); }
      if (nd) { transform.attach(pivot); if (!this.gizmoDrag) pivot.position.copy(v3(nd.p)); } else transform.detach();
      clearGroup(this.dots);
      this.nodes.forEach((n, i) => { const d = orgDot(n.p, i === this.cur); d.userData.big = true; this.dots.add(d); });
      const seg = []; for (const [a, b] of this.edges) { const A = this.nodes[a].p, B = this.nodes[b].p; seg.push(...A, ...B); }
      if (seg.length) { const l = noRay(new THREE.LineSegments(lineGeo(seg), new THREE.LineBasicMaterial({ color: tok.org, depthTest: false, transparent: true }))); l.renderOrder = 12; this.dots.add(l); }
      setPrompt(this.nodes.length ? 'Klepnutím do pohledu přidáte další bod napojený na vybraný, klepnutím na bod ho vyberete; tloušťku nastavíte v dialogu' : 'Klepněte do pohledu, kde má kostra začít (nebo zvolte Šablonu panáčka)');
      requestRender();
    },
    feature() { return { id: f ? f.id : 'tmp', type: 'skin', nodes: clone(this.nodes), edges: clone(this.edges), k: this.k, q: this.q, sym: this.sym, op: this.op }; },
    schedule(fast) {
      clearTimeout(this.timer); dlg.okEnabled(false);
      if (!this.nodes.length) { clearGroup(G.preview); this.tool = null; dlg.set('n', ''); requestRender(); return; }
      const run = q => {
        if (cmd !== this) return;
        try {
          const ft = this.feature(); ft.q = q; this.tool = Engine.skinTool(ft);
          clearGroup(G.preview); const m = previewMesh(this.tool, this.op); G.preview.add(m);
          m.traverse(o => { if (o.material && o.isMesh) { o.material.transparent = true; o.material.opacity = 0.7; } });
          dlg.set('n', q === this.q ? `${fmtc(K.signedVolume(this.tool) / 1000, 2)} cm³` : 'Počítám…'); dlg.okEnabled(q === this.q);
        } catch (e) { this.tool = null; dlg.set('n', '!' + e.message); }
        requestRender();
      };
      if (fast) this.timer = setTimeout(() => { run('low'); this.timer = setTimeout(() => run(this.q), 450); }, 30);
      else { dlg.set('n', 'Počítám náhled…'); this.timer = setTimeout(() => run(this.q), 60); }
    },
    onFrame() { if (this.dots) orgDotsScale(this.dots); },
    onMove(ev) { dom.style.cursor = dotAt(ev, this.nodes.map(n => n.p)) >= 0 ? 'pointer' : 'crosshair'; },
    onClick(ev) {
      const i = dotAt(ev, this.nodes.map(n => n.p));
      if (i >= 0) { if (i !== this.cur) { this.cur = i; this.layout(); } return; }
      let p;
      const nd = this.nodes[this.cur];
      if (nd) p = rayOnViewPlane(ev, nd.p);
      else { const h = hitBodies(ev); if (h) p = h.point; else { ray.setFromCamera(evNdc(ev), cam()); p = ray.ray.intersectPlane(new THREE.Plane(new V3(0, 0, 1), 0), new V3()); } }
      if (!p) return;
      this.nodes.push({ p: [snapV(p.x), snapV(p.y), snapV(p.z)], d: nd ? Math.max(1, r3(nd.d * 0.85)) : 8 });
      if (nd) this.edges.push([this.cur, this.nodes.length - 1]);
      this.cur = this.nodes.length - 1;
      this.layout(); this.schedule();
    },
    onGizmo: null, onDragChange: null,
    ok() { if (!this.tool) return null; const out = this.feature(); out.id = f ? f.id : newId(); return out; },
    cleanup() {
      clearTimeout(this.timer);
      transform.removeEventListener('objectChange', this.onGizmo); transform.removeEventListener('dragging-changed', this.onDragChange);
      transform.detach(); scene.remove(pivot); controls.enabled = true; clearGroup(G.overlay);
    }
  };
  c.onGizmo = () => { const nd = c.nodes[c.cur]; if (!nd) return; const p = pivot.position; nd.p = [snapV(p.x), snapV(p.y), snapV(p.z)]; dlg.set('p', nd.p); c.layout(true); c.schedule(true); };
  c.onDragChange = e => { controls.enabled = !e.value; c.gizmoDrag = e.value; if (!e.value) { c.layout(); c.schedule(); } };
  beginCmd(c); c.init();
}

/* ---------- Tažení po křivce, Přechod profilů ---------- */
function curveChoices() {
  const out = [];
  for (const s of cur.sketches.values()) for (const ei of Engine.sketchCurves(s)) out.push([s.id + ':' + ei, `${s.name || 'Skica'} · ${ENT_LABEL[s.ents[ei].t] || 'Čára'} ${ei + 1}`]);
  return out;
}
function profileChoices() {
  const out = [];
  for (const s of cur.sketches.values()) for (const r of Engine.regions(s)) out.push([s.id + ':' + r.ei, `${s.name || 'Skica'} · ${ENT_LABEL[s.ents[r.ei].t] || 'Profil'} ${r.ei + 1}`]);
  return out;
}
const refOf = v => { if (!v || !v.includes(':')) return null; const [sketch, ei] = v.split(':'); return { sketch, ei: Number(ei) }; };
const refKey = r => (r ? r.sketch + ':' + r.ei : '');
function sketchLine(s, ei, color) {
  const e = s.ents[ei]; if (!e) return null;
  const pts = e.t === 'spline' ? K.splinePoints(e.pts, !!e.closed, 16, e.lin) : e.pts || K.profilePoints(e);
  const P = s.plane, arr = [];
  const closed = e.closed || ['rect', 'circle', 'ellipse', 'ngon', 'slot'].includes(e.t);
  const L = closed && e.t !== 'spline' && e.t !== 'poly' ? K.profilePoints(e) : pts;
  for (let i = 0; i + 1 < L.length + (closed ? 1 : 0); i++) { const a = L[i], b = L[(i + 1) % L.length]; const A = P3(P, a[0], a[1]), B = P3(P, b[0], b[1]); arr.push(A.x, A.y, A.z, B.x, B.y, B.z); }
  const l = noRay(new THREE.LineSegments(lineGeo(arr), new THREE.LineBasicMaterial({ color, depthTest: false, transparent: true, linewidth: 2 }))); l.renderOrder = 12; return l;
}
function startSweep(editIndex, f) {
  const c = {
    editIndex, path: f ? f.path : null, prof: f ? f.prof || null : null, d: f ? f.d || 4 : 4, twist: f ? f.twist || 0 : 0, scale: f ? f.scale || 100 : 100, op: f ? f.op || 'new' : 'new', tool: null,
    init() {
      const curves = curveChoices();
      if (!curves.length) { endCmd(false); toast('Nejdřív nakreslete ve skice dráhu: otevřenou čáru nebo křivku.'); return; }
      if (!this.path) this.path = refOf(curves[curves.length - 1][0]);
      openDialog({
        title: 'Tažení po křivce', icon: 'sweep',
        fields: [{ k: 'opt', id: 'path', label: 'Dráha', options: curves, value: refKey(this.path) },
          { k: 'opt', id: 'prof', label: 'Průřez', options: [['', 'Kruh'], ...profileChoices()], value: refKey(this.prof) },
          { k: 'num', id: 'd', label: 'Průměr kruhu', value: this.d },
          { k: 'num', id: 'twist', label: 'Zkroucení po délce', unit: '°', value: this.twist },
          { k: 'num', id: 'scale', label: 'Velikost na konci', unit: '%', value: this.scale, range: [5, 300, 5] },
          { k: 'opt', id: 'op', label: 'Operace', options: OPS, value: this.op }, { k: 'note', id: 'n' }],
        onChange: id => {
          if (id === 'path') this.path = refOf(dlg.get('path'));
          else if (id === 'prof') this.prof = refOf(dlg.get('prof'));
          else if (id === 'op') this.op = dlg.get('op');
          else { const v = dlg.get(id); if (isFinite(v) && (id === 'twist' || v > 0)) this[id] = v; }
          this.update();
        }
      });
      setPrompt('Dráhu a průřez vyberte v dialogu; průřez se postaví kolmo na začátek dráhy');
      this.update();
    },
    /* like Vysunutí: the sketches used are hidden afterwards (they stay in the browser) */
    after(out) { if (out.path) doc.vis[out.path.sketch] = false; if (out.prof) doc.vis[out.prof.sketch] = false; },
    feature() { const o = { id: f ? f.id : 'tmp', type: 'sweep', path: this.path, twist: this.twist, scale: this.scale, op: this.op }; if (this.prof) o.prof = this.prof; else o.d = this.d; return o; },
    update() {
      dlg.show('d', !this.prof);
      clearGroup(G.overlay); clearGroup(G.preview); this.tool = null;
      const s = this.path && cur.sketches.get(this.path.sketch); if (s) { const l = sketchLine(s, this.path.ei, tok.org); if (l) G.overlay.add(l); }
      const sp = this.prof && cur.sketches.get(this.prof.sketch); if (sp) { const l = sketchLine(sp, this.prof.ei, tok.accent); if (l) G.overlay.add(l); }
      try { this.tool = Engine.sweepTool(this.feature(), cur.sketches); G.preview.add(previewMesh(this.tool, this.op)); dlg.set('n', ''); dlg.okEnabled(true); }
      catch (e) { dlg.set('n', '!' + e.message); dlg.okEnabled(false); }
      requestRender();
    },
    ok() { if (!this.tool) return null; const out = this.feature(); out.id = f ? f.id : newId(); return out; },
    cleanup() { clearGroup(G.overlay); }
  };
  beginCmd(c); c.init();
}
function startLoft(editIndex, f) {
  const c = {
    editIndex, secs: f ? clone(f.secs) : [], smooth: f ? f.smooth !== false : true, op: f ? f.op || 'new' : 'new', tool: null,
    init() {
      const profs = profileChoices();
      if (profs.length < 2) { endCmd(false); toast('Přechod potřebuje alespoň dva uzavřené profily ve skicách (v různých rovinách).'); return; }
      if (!f) { const bySketch = new Map(); for (const [v] of profs) { const r = refOf(v); if (!bySketch.has(r.sketch)) bySketch.set(r.sketch, r); } this.secs = [...bySketch.values()].slice(0, 4); if (this.secs.length < 2) this.secs = profs.slice(0, 2).map(p => refOf(p[0])); }
      const opts = [['', '– žádný –'], ...profs];
      openDialog({
        title: 'Přechod profilů', icon: 'loft',
        fields: [0, 1, 2, 3, 4].map(i => ({ k: 'opt', id: 's' + i, label: `Profil ${i + 1}`, options: opts, value: refKey(this.secs[i]) })).concat([
          { k: 'chk', id: 'smooth', label: 'Plynulý přechod přes všechny profily', value: this.smooth },
          { k: 'opt', id: 'op', label: 'Operace', options: OPS, value: this.op }, { k: 'note', id: 'n' }]),
        onChange: id => {
          if (id === 'smooth') this.smooth = dlg.get('smooth');
          else if (id === 'op') this.op = dlg.get('op');
          else this.secs = [0, 1, 2, 3, 4].map(i => refOf(dlg.get('s' + i))).filter(Boolean);
          this.update();
        }
      });
      setPrompt('Profily vyberte v dialogu v pořadí, jak jdou za sebou');
      this.update();
    },
    after(out) { for (const r of out.secs || []) doc.vis[r.sketch] = false; },
    feature() { return { id: f ? f.id : 'tmp', type: 'loft', secs: clone(this.secs), smooth: this.smooth, op: this.op }; },
    update() {
      clearGroup(G.overlay); clearGroup(G.preview); this.tool = null;
      for (const r of this.secs) { const s = cur.sketches.get(r.sketch); if (s) { const l = sketchLine(s, r.ei, tok.org); if (l) G.overlay.add(l); } }
      try { this.tool = Engine.loftTool(this.feature(), cur.sketches); G.preview.add(previewMesh(this.tool, this.op)); dlg.set('n', ''); dlg.okEnabled(true); }
      catch (e) { dlg.set('n', '!' + e.message); dlg.okEnabled(false); }
      requestRender();
    },
    ok() { if (!this.tool) return null; const out = this.feature(); out.id = f ? f.id : newId(); return out; },
    cleanup() { clearGroup(G.overlay); }
  };
  beginCmd(c); c.init();
}

/* ---------- modifications of one body (deformations, remesh, hollow, base, pegs) ---------- */
const AXSEG = [['x', 'X'], ['y', 'Y'], ['z', 'Z']];
const ORG_MODS = {
  deform: {
    defaults: () => ({ mode: 'twist', axis: 'z', amount: 45, from: 0, to: 100, dir: 'b' }),
    fields: v => [{ k: 'seg', id: 'mode', label: 'Deformace', options: [['twist', 'Zkroutit'], ['taper', 'Zúžit'], ['bend', 'Ohnout']], value: v.mode },
      { k: 'seg', id: 'axis', label: 'Osa', options: AXSEG, value: v.axis }, { k: 'num', id: 'amount', label: 'Úhel', unit: '°', value: v.amount },
      { k: 'opt', id: 'dir', label: 'Ohnout směrem', options: [['b', '+'], ['c', '+']], value: v.dir },
      { k: 'num', id: 'from', label: 'Od (% délky)', unit: '%', value: v.from, range: [0, 100, 1] }, { k: 'num', id: 'to', label: 'Do (% délky)', unit: '%', value: v.to, range: [0, 100, 1] }],
    layout(c) {
      const v = c.v, a = { x: 0, y: 1, z: 2 }[v.axis], L = 'XYZ';
      dlg.setOptions('dir', [['b', 'k ose ' + L[(a + 1) % 3]], ['c', 'k ose ' + L[(a + 2) % 3]]], v.dir);
      dlg.show('dir', v.mode === 'bend');
      const lab = $('#dialog [data-row="amount"] label'), u = $('#dialog [data-row="amount"] .u');
      if (lab) lab.textContent = v.mode === 'taper' ? 'Velikost na konci' : v.mode === 'bend' ? 'Úhel ohnutí' : 'Úhel zkroucení';
      if (u) u.textContent = v.mode === 'taper' ? '%' : '°';
    },
    change(c, id) { if (id === 'mode') { const m = dlg.get('mode'); if (m !== c.v.mode) { c.v.amount = m === 'taper' ? 50 : m === 'bend' ? 60 : 45; dlg.set('amount', c.v.amount); } } }
  },
  lattice: {
    defaults: () => ({ n: 3, pts: {} }),
    fields: v => [{ k: 'seg', id: 'ln', label: 'Body mřížky', options: [['2', '2×2×2'], ['3', '3×3×3'], ['4', '4×4×4']], value: String(v.n) },
      { k: 'sel', id: 'ps', label: 'Vybrané body' }, { k: 'xyz', id: 'off', label: 'Posun vybraných' },
      { k: 'btns', id: 'lb', label: '', options: [['all', 'Vybrat vše'], ['none', 'Zrušit výběr'], ['reset', 'Vynulovat']] }],
    load: f => ({ n: f.n, pts: clone(f.pts || {}) }),
    feature: v => ({ n: v.n, pts: v.pts }),
    gizmo: true,
    setup(c) { c.lsel = new Set(); },
    change(c, id) {
      if (id === 'ln') { const n = Number(dlg.get('ln')); if (n !== c.v.n) { c.v.n = n; c.v.pts = {}; c.lsel.clear(); } }
      if (id === 'off' && c.lsel.size) { const o = dlg.get('off'); for (const i of c.lsel) c.v.pts[i] = o.slice(); }
    },
    btn(c, id, v) {
      const N = Math.pow(c.v.n, 3);
      if (v === 'all') for (let i = 0; i < N; i++) c.lsel.add(i);
      else if (v === 'none') c.lsel.clear();
      else if (v === 'reset') { if (c.lsel.size) for (const i of c.lsel) delete c.v.pts[i]; else c.v.pts = {}; }
    },
    points(c) { const b = bodyById(c.body); if (!b) return []; const P = ORG.latticePoints(ORG.latticeBox(b.polys), c.v.n); return P.map((p, i) => { const o = c.v.pts[i]; return o ? [p[0] + o[0], p[1] + o[1], p[2] + o[2]] : p; }); },
    layout(c) {
      const n = c.lsel.size;
      dlg.set('ps', { text: n ? `${n} ${n === 1 ? 'bod' : n < 5 ? 'body' : 'bodů'}` : 'Klepněte na bod mřížky (Ctrl: více bodů)', has: n > 0, active: !!c.body });
      dlg.show('off', n > 0);
      if (n) { const i = [...c.lsel][0]; dlg.set('off', c.v.pts[i] || [0, 0, 0]); }
      const P = this.points(c); clearGroup(c.dots); if (!P.length) { c.showGizmo(false); return; }
      P.forEach((p, i) => c.dots.add(orgDot(p, c.lsel.has(i))));
      const m = c.v.n, seg = [], id = (i, j, k) => i + m * (j + m * k);
      for (let k = 0; k < m; k++) for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) {
        if (i + 1 < m) seg.push(...P[id(i, j, k)], ...P[id(i + 1, j, k)]);
        if (j + 1 < m) seg.push(...P[id(i, j, k)], ...P[id(i, j + 1, k)]);
        if (k + 1 < m) seg.push(...P[id(i, j, k)], ...P[id(i, j, k + 1)]);
      }
      if (seg.length) { const l = noRay(new THREE.LineSegments(lineGeo(seg), new THREE.LineBasicMaterial({ color: tok.org, depthTest: false, transparent: true, opacity: 0.7 }))); l.renderOrder = 12; c.dots.add(l); }
      if (n && !c.gizmoDrag) { const s = [0, 0, 0]; for (const i of c.lsel) for (let a = 0; a < 3; a++) s[a] += P[i][a] / n; c.pivot.position.copy(v3(s)); c.gp = s; }
      c.showGizmo(n > 0);
    },
    pointsFirst: true,
    click(c, ev) {
      const i = dotAt(ev, this.points(c)); if (i < 0) return false;
      if (!(ev.ctrlKey || ev.metaKey || ev.shiftKey)) { const was = c.lsel.has(i) && c.lsel.size === 1; c.lsel.clear(); if (!was) c.lsel.add(i); }
      else if (c.lsel.has(i)) c.lsel.delete(i); else c.lsel.add(i);
      return true;
    },
    onGizmo(c) {
      const p = c.pivot.position, d = [p.x - c.gp[0], p.y - c.gp[1], p.z - c.gp[2]]; c.gp = [p.x, p.y, p.z];
      for (const i of c.lsel) { const o = c.v.pts[i] || [0, 0, 0]; c.v.pts[i] = o.map((x, a) => r3(x + d[a])); }
    },
    prompt: 'Klepněte na body mřížky (Ctrl přidá další) a táhněte je manipulátorem; těleso se plynule přizpůsobí'
  },
  softmove: {
    defaults: () => ({ c: null, d: [0, 0, 5], r: 10, fall: 'smooth' }),
    fields: v => [{ k: 'sel', id: 'pt', label: 'Bod' }, { k: 'xyz', id: 'd', label: 'Posun', value: v.d }, { k: 'num', id: 'r', label: 'Dosah', value: v.r, range: [1, 60, 0.5] },
      { k: 'seg', id: 'fall', label: 'Průběh', options: [['smooth', 'Plynulý'], ['sharp', 'Špičatý'], ['sphere', 'Kulatý']], value: v.fall }],
    gizmo: true,
    ready: v => !!v.c,
    layout(c) {
      dlg.set('pt', { text: c.v.c ? c.v.c.map(x => fmtc(x, 1)).join('; ') : 'Klepněte na místo na tělese', has: !!c.v.c, active: !!c.body });
      clearGroup(c.dots);
      if (c.v.c) {
        c.dots.add(orgDot(c.v.c, true));
        const s = noRay(new THREE.Mesh(new THREE.SphereGeometry(c.v.r, 24, 16), new THREE.MeshBasicMaterial({ color: tok.org, wireframe: true, transparent: true, opacity: 0.18, depthTest: false })));
        s.position.copy(v3(c.v.c)); c.dots.add(s);
        if (!c.gizmoDrag) c.pivot.position.copy(v3(c.v.c.map((x, i) => x + c.v.d[i])));
      }
      c.showGizmo(!!c.v.c);
    },
    click(c, ev, h) { if (!h) return false; c.v.c = [h.point.x, h.point.y, h.point.z].map(r3); return true; },
    onGizmo(c) { const p = c.pivot.position; c.v.d = [p.x - c.v.c[0], p.y - c.v.c[1], p.z - c.v.c[2]].map(r3); dlg.set('d', c.v.d); },
    prompt: 'Klepněte na místo na tělese a táhněte manipulátorem; okolí v dosahu se plynule posune'
  },
  subdiv: {
    defaults: () => ({ levels: 2 }),
    fields: v => [{ k: 'seg', id: 'levels', label: 'Úrovně', options: [['1', '1'], ['2', '2'], ['3', '3']], value: String(v.levels) }],
    feature: v => ({ levels: Number(v.levels) }),
    prompt: 'Hrany a rohy se zaoblí; čím víc úrovní, tím je tvar hladší (z krychle se stane oblý kámen)'
  },
  remesh: {
    defaults: () => ({ q: 'mid', smooth: 0 }),
    fields: v => [{ k: 'seg', id: 'q', label: 'Jemnost sítě', options: QSEG, value: v.q }, { k: 'num', id: 'smooth', label: 'Vyhlazení', unit: '×', value: v.smooth, range: [0, 6, 1] }],
    prompt: 'Těleso se převede na rovnoměrnou síť (hodí se před sochání nebo deformace)'
  },
  hollow: {
    defaults: () => ({ t: 2, q: 'mid', hole: true, d: 5, p: null, n: null }),
    fields: v => [{ k: 'num', id: 't', label: 'Tloušťka stěny', value: v.t }, { k: 'seg', id: 'q', label: 'Jemnost sítě', options: QSEG, value: v.q },
      { k: 'chk', id: 'hole', label: 'Otvor pro vytečení pryskyřice / odlehčení', value: v.hole }, { k: 'num', id: 'd', label: 'Průměr otvoru', value: v.d }, { k: 'sel', id: 'hp', label: 'Místo otvoru' }],
    load: f => ({ t: f.t, q: f.q || 'mid', hole: !!f.hole, d: f.hole ? f.hole.d : 5, p: f.hole ? f.hole.p : null, n: f.hole ? f.hole.n : null }),
    feature: v => ({ t: v.t, q: v.q, ...(v.hole && v.p ? { hole: { p: v.p, n: v.n, d: v.d } } : {}) }),
    bodyChosen(c) { /* the drain hole goes to the lowest point by default */
      const b = bodyById(c.body); if (!b || c.v.p) return;
      let lo = null; for (const p of b.polys) for (const q of p.v) if (!lo || q[2] < lo[2]) lo = q;
      if (lo) { c.v.p = lo.map(r3); c.v.n = [0, 0, -1]; }
    },
    layout(c) {
      dlg.show('d', c.v.hole); dlg.show('hp', c.v.hole);
      dlg.set('hp', { text: c.v.p ? 'Klepnutím na těleso otvor přesunete' : 'Klepněte na těleso', has: !!c.v.p, active: c.v.hole });
      clearGroup(c.dots); if (c.v.hole && c.v.p) c.dots.add(orgDot(c.v.p, true));
    },
    click(c, ev, h) { if (!h || !c.v.hole) return false; const n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : new V3(0, 0, -1); c.v.p = [h.point.x, h.point.y, h.point.z].map(r3); c.v.n = [n.x, n.y, n.z].map(x => Math.round(x * 1e4) / 1e4); return true; },
    prompt: 'Těleso se vydutí na zadanou tloušťku stěny; klepnutím na těleso umístíte otvor'
  },
  flatbase: {
    defaults: () => ({ cut: 1, drop: true }),
    fields: v => [{ k: 'num', id: 'cut', label: 'Odříznout zespodu', value: v.cut, range: [0, 20, 0.1] }, { k: 'chk', id: 'drop', label: 'Postavit na podložku (Z = 0)', value: v.drop }],
    prompt: 'Spodek tělesa se zarovná do roviny, aby postavička stála a dobře se tiskla'
  },
  articulate: {
    defaults: () => ({ style: 'disc', axis: 'x', place: 'even', lines: [], curve: [], snap: false, cnt: 4, gap: 0.4, angle: 30, ends: 'none', bw: 0, bh: 0, bl: 0 }),
    /* the pin hinge prints best with a little more clearance: switching the type moves an untouched clearance along */
    change: (c, id) => { if (id !== 'style') return; const ns = dlg.get('style'); if (Math.abs(c.v.gap - jointGap(c.v.style)) < 1e-9) { c.v.gap = jointGap(ns); dlg.set('gap', c.v.gap); } },
    load: f => ({ style: !f.style || f.style === 'ball' ? 'disc' : f.style, snap: !!f.snap, axis: f.axis || 'x', place: f.curve && f.curve.length ? 'curve' : f.lines && f.lines.length ? 'lines' : 'even', lines: (f.lines || []).slice(), curve: (f.curve || []).map(p => p.slice()), cnt: f.n || 4, gap: f.gap || 0.4, angle: f.angle || 30, ends: f.ends || 'none', bw: f.bw || 0, bh: f.bh || 0, bl: f.bl || 0 }),
    fields: v => [{ k: 'seg', id: 'style', label: 'Typ kloubu', options: [['disc', 'Kotouč'], ['hinge', 'Pant'], ['flex', 'Nahoru/dolů'], ['flexi', 'Flexi']].concat(v.style === 'ring' ? [['ring', 'Očka']] : v.style === 'chain' ? [['chain', 'Očka (starší)']] : []), value: v.style }, /* the eyes only for older models that use them */
      { k: 'chk', id: 'snap', label: 'Tisknout po dílech a zacvaknout', value: v.snap },
      { k: 'seg', id: 'axis', label: 'Řetěz podél osy', options: [['x', 'X'], ['y', 'Y']], value: v.axis },
      { k: 'seg', id: 'place', label: 'Rozmístění kloubů', options: [['even', 'Rovnoměrně'], ['lines', 'Řezy'], ['curve', 'Podél křivky']], value: v.place },
      { k: 'sel', id: 'jl', label: 'Řezy' }, { k: 'btns', id: 'jb', label: '', options: [['undo', 'Zpět'], ['clear', 'Smazat vše']] },
      { k: 'num', id: 'cnt', label: 'Počet kloubů', unit: 'ks', value: v.cnt, range: [1, 20, 1] },
      { k: 'num', id: 'gap', label: 'Vůle v kloubu', value: v.gap }, { k: 'num', id: 'angle', label: 'Natočení kloubu', unit: '°', value: v.angle, range: [10, 60, 1] },
      { k: 'seg', id: 'ends', label: 'Zapínání na koncích (řemínek)', options: [['none', 'Žádné'], ['buckle', 'Spona'], ['fold', 'Spona sklápěcí'], ['joint', 'Kloub']].concat(v.ends === 'tongue' ? [['tongue', 'Jazyk a poutko']] : []), value: v.ends },
      { k: 'num', id: 'bw', label: 'Šířka spony (0 = jako řemínek)', value: v.bw }, { k: 'num', id: 'bh', label: 'Výška spony (0 = automaticky)', value: v.bh },
      { k: 'num', id: 'bl', label: 'Délka jazýčků spony (0 = automaticky)', value: v.bl },
      { k: 'note', id: 'tip' }],
    feature: v => {
      if (v.place === 'curve' && v.curve.length >= 2) {
        const J = curveJoints(v.curve, Math.max(1, Math.round(v.cnt)));
        return { style: v.style, ...(v.snap && v.style === 'flex' ? { snap: true } : {}), axis: J.axis, n: J.at.length, at: J.at, atS: J.atS, tilt: J.tilt, curve: v.curve, gap: v.gap, angle: v.angle };
      }
      const L = v.place === 'lines' ? v.lines : [], a = v.axis === 'y' ? 1 : 0;
      return { style: v.style, ...(v.snap && v.style === 'flex' && v.ends !== 'fold' ? { snap: true } : {}), axis: v.axis, n: L.length || Math.max(1, Math.round(v.cnt)), ...(L.length ? { at: L.map(l => l.at !== undefined ? l.at : r3((l.a[a] + l.b[a]) / 2)), ...(L.some(l => l.tilt) ? { tilt: L.map(l => l.tilt || 0) } : {}), lines: L } : {}), gap: v.gap, angle: v.angle, ...(v.ends && v.ends !== 'none' ? { ends: v.ends, bw: v.bw || 0, bh: v.bh || 0, ...(v.bl > 0 ? { bl: v.bl } : {}) } : {}) };
    },
    ready: v => (v.place !== 'lines' || v.lines.length > 0) && (v.place !== 'curve' || v.curve.length >= 2),
    drawing: c => c.v.place === 'lines',
    pointsFirst: true,
    click(c, ev) { if (c.v.place !== 'curve' || !c.body) return false; const p = cutLinePoint(c, ev, true); if (!p) return false; c.v.curve.push(p); return true; },
    ground: true,
    addLine(c, a, p) {
      if (!c.v.lines.length) { /* the chain runs across the first cut */
        const ax = Math.abs(p[0] - a[0]) < Math.abs(p[1] - a[1]) ? 'x' : 'y';
        if (ax !== c.v.axis) { c.v.axis = ax; dlg.set('axis', ax); }
      }
      /* the joint goes where the cut's plane (through the line, along the view) crosses the chain's axis through the
         body; the plane may be turned about the vertical (an oblique joint) */
      const b = bodyById(c.body), bb = K.bbox(b.polys), m = [0, 1, 2].map(k => (bb.min[k] + bb.max[k]) / 2), ai = c.v.axis === 'y' ? 1 : 0;
      const n = [a[1] - p[1], p[0] - a[0], 0]; /* the cut stands upright through the line drawn on the level plane */
      if (Math.abs(n[ai]) < 0.05 * Math.hypot(...n)) { toast('Řez musí vést přes řemínek, ne podél něj.'); return; }
      const at = m[ai] + (n[0] * (a[0] - m[0]) + n[1] * (a[1] - m[1]) + n[2] * (a[2] - m[2])) / n[ai];
      let t = (ai === 0 ? Math.atan2(n[1], n[0]) : Math.atan2(-n[0], n[1])) * 180 / Math.PI;
      if (t > 90) t -= 180; if (t <= -90) t += 180;
      if (Math.abs(t) > 60) { t = Math.sign(t) * 60; toast('Šikmý kloub lze natočit nejvýš o 60°.'); }
      c.v.lines.push({ a, b: p, at: r3(at), tilt: Math.abs(t) < 1 ? 0 : Math.round(t * 10) / 10 });
    },
    btn(c, id, v) { if (id !== 'jb') return; const L = c.v.place === 'curve' ? c.v.curve : c.v.lines; if (v === 'undo') L.pop(); else L.length = 0; },
    layout(c) {
      const ln = c.v.place === 'lines', cv = c.v.place === 'curve', k = ln ? c.v.lines.length : c.v.curve.length;
      dlg.show('snap', c.v.style === 'flex' && c.v.ends !== 'fold');
      dlg.show('jl', ln || cv); dlg.show('jb', (ln || cv) && k > 0); dlg.show('cnt', !ln); dlg.show('ends', !cv); dlg.show('axis', !cv);
      dlg.label('jl', cv ? 'Křivka' : 'Řezy');
      if (ln) dlg.set('jl', { text: k ? `${k} ${k === 1 ? 'řez' : k < 5 ? 'řezy' : 'řezů'} – tažením přidáte další` : 'Táhněte myší přes model', has: k > 0, active: !!c.body });
      if (cv) dlg.set('jl', { text: k ? `${k} ${k === 1 ? 'bod' : k < 5 ? 'body' : 'bodů'} – klepnutím přidáte další` : 'Klepejte body podél modelu od začátku ke konci', has: k > 0, active: !!c.body });
      clearGroup(c.dots); if (ln) drawCutLines(c.dots, c.v.lines, c.lp, c.hov);
      if (cv && k) {
        c.v.curve.forEach(p => c.dots.add(orgDot(p, false)));
        if (k >= 2) {
          const z = c.v.curve[0][2], J = curveJoints(c.v.curve, Math.max(1, Math.round(c.v.cnt))), seg = [];
          for (let i = 0; i + 1 < J.path.length; i++) seg.push(J.path[i][0], J.path[i][1], z, J.path[i + 1][0], J.path[i + 1][1], z);
          const l = noRay(new THREE.LineSegments(lineGeo(seg), new THREE.LineBasicMaterial({ color: tok.org, depthTest: false, transparent: true }))); l.renderOrder = 12; c.dots.add(l);
          J.pts.forEach(p => c.dots.add(orgDot([p[0], p[1], z], true)));
        }
      }
      dlg.show('bw', c.v.ends !== 'none' && c.v.ends !== 'joint'); dlg.show('bh', c.v.ends === 'buckle'); dlg.show('bl', c.v.ends === 'buckle');
      const endsTip = c.v.ends === 'joint' ? ' Kloub: na začátek řemínku přijdou dvě ramena s kuželovými důlky (samice), na konec jazýček s kuželovými čepy (samec), jako u kloubu Nahoru/dolů tištěného po dílech. Jazýček zasuňte mezi ramena, až čepy zacvaknou; řemínek se tak spojí do kruhu a jde zase rozepnout.' : c.v.ends === 'fold' ? ' Spona sklápěcí: samice se tiskne nastojato na začátku řemínku (tenká dutina tak nepotřebuje most) a po tisku se v kloubu sklopí o 90° ven, ústím od řemínku; samec leží naplocho na konci. Spona je jen o málo silnější než řemínek.' : '';
      dlg.set('tip', {
        disc: 'Kotouč: jeden článek končí kulatým kloubem, druhý do něj zasahuje jazýčkem s kotoučem. Klouby se otáčejí kolem svislé osy, články se ohýbají do stran (had, drak, ještěrka).',
        flexi: 'Flexi: z tělesa se v místě kloubu vyřízne nástroj FlexiJoint Maker – tenký kotouč (mezera mezi články) s miskou kolem koule uprostřed. Zbudou dva články spojené koulí v misce; kloub se natáčí do všech stran. Kloub stojí na podložce – svislé očko vychází ze spodní stěny (na kulatém tělese se zvedne výš, aby miska zůstala uvnitř). Velikost nástroje se řídí průřezem tělesa – na tenkém se zmenší, na velkém zvětší (nejvýš 4×) i s mezerami.',
        hinge: 'Pant: tři klouby nad sebou jako u dveřního pantu, krajní drží svislý čep procházející prostředním. Otáčí se kolem svislé osy, články se ohýbají do stran.',
        flex: 'Nahoru/dolů: jako tištěný řemínek hodinek – jazýček článku mezi dvěma rameny sousedního, na bocích kuželové čepy v kuželových důlcích (vše pod 45°), takže se otáčí hladce. Články se ohýbají nahoru a dolů, třeba kolem zápěstí; konce jsou z boku kulaté.',
        ring: 'Očka: jako tištěné řetízkové hračky – dvě kulatá očka provlečená do sebe jako články řetězu, každé prochází středem toho druhého. Očko jednoho článku je skloněné o 40° dozadu, očko druhého stojí podél řetězu se zploštělým spodkem na podložce; vpředu je svislý výřez do V, vzadu vodorovná drážka do V. U nízkých plochých řemínků leží první očko naplocho. Článek se ohýbá do stran i nahoru a dolů.',
        chain: 'Očka: dvě do sebe provlečená oblá očka jako články řetězu, jedno podél, druhé napříč; každé se uzavírá krátkým mostem mezi sloupky na podložce. Spoj má vůli, články se ohýbají do stran i trochu nahoru a dolů.'
      }[c.v.style] + (c.v.snap && c.v.style === 'flex' && c.v.ends !== 'fold' ? ' Po dílech: články se rozloží vedle sebe a tisknou se zvlášť (třeba každý jinou barvou), bez podpěr; jazýček pak zasuňte mezi ramena sousedního článku, až kuželové čepy zacvaknou.' : ' Tiskne se vcelku bez podpěr; po tisku klouby rozhýbejte.') + (cv ? '' : endsTip) + (ln ? ' Řezy: táhněte myší přes model, každý řez určí jeden kloub a může být i šikmý (nejvýš 60°); pohled otočíte pravým tlačítkem.' : '') + (cv ? ' Podél křivky: klepejte body podél zahnutého modelu (had do S) od začátku ke konci; klouby se rozmístí rovnoměrně po křivce a každý stojí kolmo na ni. Křivka nesmí dělat smyčky ani se vracet.' : ''));
    },
    preview(polys, f) {
      const segs = Engine.articulate(polys, f);
      return { polys: segs[0], extra: segs.slice(1), alt: true, note: `${segs.length} článků · kloubů ${segs.length - 1}` };
    },
    prompt: c => (c.v.snap && c.v.style === 'flex' && c.v.ends !== 'fold' ? 'Těleso se rozdělí na články, které se tisknou zvlášť a po tisku se zacvaknou do sebe' : 'Těleso se rozdělí na články spojené klouby, které se tisknou vcelku (vůle 0,3–0,5 mm podle tiskárny)')
  },
  curvecut: {
    defaults: () => ({ mode: 'view', axis: 'z', pts: [], d: null, smooth: false, gap: 0.3 }),
    load: f => ({ mode: f.mode || 'view', axis: f.axis || 'z', pts: (f.pts || []).map(p => p.slice()), d: f.d || null, smooth: !!f.smooth, gap: f.gap === undefined ? 0.3 : f.gap }),
    fields: v => [{ k: 'seg', id: 'mode', label: 'Řez', options: [['view', 'Ve směru pohledu'], ['around', 'Po obvodu ke středu']], value: v.mode },
      { k: 'seg', id: 'axis', label: 'Osa', options: AXSEG, value: v.axis },
      { k: 'sel', id: 'cp', label: 'Body křivky' }, { k: 'btns', id: 'cb', label: '', options: [['undo', 'Zpět o bod'], ['clear', 'Smazat body']] },
      { k: 'chk', id: 'smooth', label: 'Hladká křivka', value: v.smooth }, { k: 'num', id: 'gap', label: 'Mezera mezi díly', value: v.gap }, { k: 'note', id: 'tip' }],
    feature: v => ({ mode: v.mode, pts: v.pts, ...(v.mode === 'view' ? { d: v.d } : { axis: v.axis }), smooth: !!v.smooth, gap: v.gap }),
    ready: v => v.pts.length >= (v.mode === 'view' ? 2 : 1),
    change(c, id) { if (id === 'mode') { c.v.pts = []; c.v.d = null; } },
    btn(c, id, v) { if (id !== 'cb') return; if (v === 'undo') c.v.pts.pop(); else c.v.pts = []; if (!c.v.pts.length) c.v.d = null; },
    pointsFirst: true,
    click(c, ev, h) {
      if (c.v.mode === 'view') {
        if (h) return false;
        const p = cutLinePoint(c, ev); if (!p) return false;
        if (!c.v.pts.length) c.v.d = viewDir(); /* the cut runs along the view the curve was drawn in */
        c.v.pts.push(p); return true;
      }
      if (!h) return false;
      c.v.pts.push([h.point.x, h.point.y, h.point.z].map(r3)); return true;
    },
    layout(c) {
      const k = c.v.pts.length, view = c.v.mode === 'view';
      dlg.show('axis', !view); dlg.show('cb', k > 0);
      dlg.set('cp', { text: k ? `${k} ${k === 1 ? 'bod' : k < 5 ? 'body' : 'bodů'} – klepnutím přidáte další` : view ? 'Klepejte do pohledu přes těleso' : 'Klepejte na těleso dokola', has: k > 0, active: !!c.body });
      dlg.set('tip', view ? 'Ve směru pohledu: body klepejte do pohledu jeden za druhým přes celé těleso (třeba klikatě); řez vede křivkou rovně ve směru, kterým se právě díváte, jako vykrajovátko. Pohled během klepání neotáčejte.'
        : 'Po obvodu ke středu: body klepejte přímo na povrch tělesa dokola kolem zvolené osy (stačí tam, kde se má výška řezu měnit); řez vede od křivky rovně ke středu a těleso rozdělí na horní a spodní díl.');
      clearGroup(c.dots); if (!k) return;
      c.v.pts.forEach(p => c.dots.add(orgDot(p, false)));
      let order = c.v.pts;
      if (!view) { /* in order round the axis, closed */
        const b = bodyById(c.body); if (b) { const bb = K.bbox(b.polys), m = [0, 1, 2].map(i => (bb.min[i] + bb.max[i]) / 2), a = { x: 0, y: 1, z: 2 }[c.v.axis], i1 = (a + 1) % 3, i2 = (a + 2) % 3;
          order = c.v.pts.slice().sort((p, q) => Math.atan2(p[i2] - m[i2], p[i1] - m[i1]) - Math.atan2(q[i2] - m[i2], q[i1] - m[i1])); if (order.length > 2) order = order.concat([order[0]]); }
      }
      const seg = []; for (let i = 0; i + 1 < order.length; i++) seg.push(...order[i], ...order[i + 1]);
      if (seg.length) { const l = noRay(new THREE.LineSegments(lineGeo(seg), new THREE.LineBasicMaterial({ color: tok.org, depthTest: false, transparent: true }))); l.renderOrder = 12; c.dots.add(l); }
    },
    preview(polys, f) { const r = Engine.curveCut(polys, f); return { polys: r.a, extra: [K.translate(r.b, r.apart)], note: 'Náhled je rozložený; po potvrzení díly zůstanou na místě.' }; },
    prompt: c => (c.v.mode === 'view' ? 'Klepejte do pohledu body křivky přes těleso; řez povede ve směru pohledu' : 'Klepejte body na povrch tělesa dokola; řez povede od nich ke středu')
  },
  pegsplit: {
    defaults: () => ({ kind: 'peg', mode: 'axis', axis: 'z', at: null, cut: null, cpts: [], cd: null, n: 1, d: 5, len: 10, tol: 0.2, style: 'attached', angle: 30, dir: 'long' }),
    load: f => ({ ...ORG_MODS.pegsplit.defaults(), ...Object.fromEntries(Object.entries(f).filter(([k]) => !['id', 'type', 'body'].includes(k))), kind: f.kind || 'peg', mode: f.curve ? 'curve' : f.cut ? 'line' : 'axis', cpts: f.curve ? f.curve.pts.map(p => p.slice()) : [], cd: f.curve ? f.curve.d : null }),
    fields: v => [{ k: 'opt', id: 'kind', label: 'Typ spoje', options: CONN_KINDS, value: v.kind },
      { k: 'seg', id: 'mode', label: 'Způsob řezu', options: [['axis', 'Kolmo na osu'], ['line', 'Řez'], ['curve', 'Křivkou']], value: v.mode },
      { k: 'seg', id: 'axis', label: 'Řez kolmo na osu', options: AXSEG, value: v.axis }, { k: 'num', id: 'at', label: 'Poloha řezu', value: v.at || 0, range: [0, 100, 0.1] },
      { k: 'sel', id: 'cl', label: 'Řez' },
      { k: 'sel', id: 'kp', label: 'Body křivky' }, { k: 'btns', id: 'kb', label: '', options: [['undo', 'Zpět o bod'], ['clear', 'Smazat body']] },
      { k: 'seg', id: 'pn', label: 'Počet', options: [['1', '1'], ['2', '2'], ['3', '3']], value: String(v.n) },
      { k: 'num', id: 'd', label: 'Průměr kolíku', value: v.d }, { k: 'num', id: 'len', label: 'Délka spoje', value: v.len }, { k: 'num', id: 'tol', label: 'Vůle', value: v.tol },
      { k: 'seg', id: 'style', label: 'Kolíky', options: [['attached', 'Na spodním dílu'], ['loose', 'Samostatné']], value: v.style },
      { k: 'num', id: 'angle', label: 'Natočení kloubu', unit: '°', value: v.angle, range: [10, 60, 1] },
      { k: 'seg', id: 'dir', label: 'Směr', options: [['long', 'Podél řezu'], ['cross', 'Napříč']], value: v.dir },
      { k: 'note', id: 'tip' }],
    feature: v => {
      const o = { kind: v.kind, ...(v.mode === 'curve' ? { curve: { pts: v.cpts, d: v.cd } } : v.mode === 'line' && v.cut ? { cut: v.cut } : { axis: v.axis, at: v.at }), d: v.d, tol: v.tol };
      if (v.kind === 'peg' || v.kind === 'snap') { o.n = Number(v.n); o.len = v.len; }
      if (v.kind === 'peg') o.style = v.style;
      if (v.kind === 'dovetail') { o.len = v.len; o.dir = v.dir; }
      if (v.kind === 'ball' || v.kind === 'pin') o.angle = v.angle;
      if (v.kind === 'pin') o.dir = v.dir;
      return o;
    },
    ready: v => (v.mode !== 'line' || !!v.cut) && (v.mode !== 'curve' || v.cpts.length >= 2),
    pointsFirst: true,
    click(c, ev) { if (c.v.mode !== 'curve' || !c.body) return false; const p = cutLinePoint(c, ev); if (!p) return false; if (!c.v.cpts.length) c.v.cd = viewDir(); c.v.cpts.push(p); return true; },
    btn(c, id, v) { if (id !== 'kb') return; if (v === 'undo') c.v.cpts.pop(); else c.v.cpts = []; if (!c.v.cpts.length) c.v.cd = null; },
    bodyChosen(c) { this.range(c, true); },
    range(c, reset) {
      const b = bodyById(c.body); if (!b) return; const a = { x: 0, y: 1, z: 2 }[c.v.axis], bb = K.bbox(b.polys), r = $('#dlg-at-r');
      if (r) { r.min = String(r3(bb.min[a] + 0.5)); r.max = String(r3(bb.max[a] - 0.5)); }
      if (reset || !(c.v.at > bb.min[a] && c.v.at < bb.max[a])) { c.v.at = r3((bb.min[a] + bb.max[a]) / 2); dlg.set('at', c.v.at); }
    },
    change(c, id) { if (id === 'axis') { c.v.axis = dlg.get('axis'); this.range(c, true); } if (id === 'pn') c.v.n = Number(dlg.get('pn')); if (id === 'mode') { c.v.cpts = []; c.v.cd = null; } },
    layout(c) {
      const k = c.v.kind, line = c.v.mode === 'line', cv = c.v.mode === 'curve', nk = c.v.cpts.length;
      dlg.show('axis', !line && !cv); dlg.show('at', !line && !cv); dlg.show('cl', line); dlg.show('kp', cv); dlg.show('kb', cv && nk > 0);
      dlg.set('kp', { text: nk ? `${nk} ${nk === 1 ? 'bod' : nk < 5 ? 'body' : 'bodů'} – klepnutím přidáte další` : 'Klepejte do pohledu přes těleso', has: nk > 0, active: cv && !!c.body });
      dlg.show('pn', k === 'peg' || k === 'snap'); dlg.show('len', k === 'peg' || k === 'snap' || k === 'dovetail'); dlg.show('style', k === 'peg');
      dlg.show('angle', k === 'ball' || k === 'pin'); dlg.show('dir', k === 'pin' || k === 'dovetail');
      dlg.label('d', { peg: 'Průměr kolíku', snap: 'Průměr západky', dovetail: 'Šířka rybiny', ball: 'Průměr koule', pin: 'Průměr čepu' }[k]);
      dlg.label('len', k === 'dovetail' ? 'Výška rybiny × 2' : 'Délka spoje');
      dlg.set('cl', { text: c.v.cut ? 'Řez nakreslen – tažením nakreslíte nový' : 'Táhněte myší přes model', has: !!c.v.cut, active: line && !!c.body });
      dlg.set('tip', CONN_TIP[k] + (line ? ' Rovina řezu prochází nakreslenou čarou ve směru pohledu, může být i šikmá; pohled otočíte pravým tlačítkem.' : '') + (cv ? ' Křivkou: body klepejte do pohledu přes celé těleso, řez vede křivkou ve směru pohledu; spoj se postaví na nejdelší rovný úsek. Jen kolík a snap-fit.' : ''));
      clearGroup(c.dots); if (line) drawCutLines(c.dots, c.v.cut ? [c.v.cut] : [], c.lp, c.hov);
      if (cv && nk) { c.v.cpts.forEach(p => c.dots.add(orgDot(p, false))); const seg = []; for (let i = 0; i + 1 < nk; i++) seg.push(...c.v.cpts[i], ...c.v.cpts[i + 1]); if (seg.length) { const l = noRay(new THREE.LineSegments(lineGeo(seg), new THREE.LineBasicMaterial({ color: tok.org, depthTest: false, transparent: true }))); l.renderOrder = 12; c.dots.add(l); } }
    },
    drawing: c => c.v.mode === 'line',
    addLine(c, a, b) { c.v.cut = { a, b, d: viewDir(a, b) }; },
    preview(polys, f) {
      const r = Engine.pegSplit(polys, f), sh = r.n.map(x => x * 6), bb = K.bbox(polys);
      return { polys: r.lower, extra: [K.translate(r.upper, sh), ...r.pegs.map((p, i) => K.translate(p, [bb.max[0] + 8 + i * (f.d + 4), (bb.min[1] + bb.max[1]) / 2, bb.min[2]]))], note: 'Náhled je rozložený; po potvrzení díly zůstanou na místě, samostatné díly leží vedle.' };
    },
    prompt: 'Těleso se rozřízne a díly spojí zvolený spoj (díly se tisknou zvlášť)'
  },
  /* Rozdělit na díly: a model bigger than the printer cut into a grid of parts joined by connectors */
  puzzle: {
    defaults: () => ({ kind: 'dovetail', split: 'bed', bx: 220, by: 220, bz: 250, nx: 2, ny: 1, nz: 1, d: 10, len: 8, tol: 0.2, n: 1, dir: 'long' }),
    fields: v => [{ k: 'seg', id: 'split', label: 'Rozdělit', options: [['bed', 'Podle tiskové plochy'], ['count', 'Počet dílů']], value: v.split },
      { k: 'num', id: 'bx', label: 'Tisková plocha X', value: v.bx }, { k: 'num', id: 'by', label: 'Tisková plocha Y', value: v.by }, { k: 'num', id: 'bz', label: 'Výška tisku Z', value: v.bz },
      { k: 'num', id: 'nx', label: 'Dílů v ose X', unit: '', value: v.nx }, { k: 'num', id: 'ny', label: 'Dílů v ose Y', unit: '', value: v.ny }, { k: 'num', id: 'nz', label: 'Dílů v ose Z', unit: '', value: v.nz },
      { k: 'opt', id: 'kind', label: 'Spoj', options: [['dovetail', 'Rybina (zámek)'], ['peg', 'Kolík'], ['snap', 'Snap-fit (západka)'], ['none', 'Bez spoje (lepit)']], value: v.kind },
      { k: 'num', id: 'd', label: 'Šířka rybiny', value: v.d }, { k: 'num', id: 'len', label: 'Výška rybiny × 2', value: v.len }, { k: 'num', id: 'tol', label: 'Vůle', value: v.tol },
      { k: 'note', id: 'tip' }],
    change(c, id) {
      if (id === 'kind') { const k = dlg.get('kind'); if (k === 'dovetail') { c.v.d = 10; c.v.len = 8; } else if (k === 'peg') { c.v.d = 5; c.v.len = 10; } else if (k === 'snap') { c.v.d = 6; c.v.len = 10; } dlg.set('d', c.v.d); dlg.set('len', c.v.len); }
    },
    layout(c) {
      const bed = c.v.split === 'bed', k = c.v.kind;
      for (const id of ['bx', 'by', 'bz']) dlg.show(id, bed);
      for (const id of ['nx', 'ny', 'nz']) dlg.show(id, !bed);
      dlg.show('d', k !== 'none'); dlg.show('len', k !== 'none'); dlg.show('tol', k !== 'none');
      dlg.label('d', { peg: 'Průměr kolíku', snap: 'Průměr západky', dovetail: 'Šířka rybiny' }[k] || 'Šířka');
      dlg.label('len', k === 'dovetail' ? 'Výška rybiny × 2' : 'Délka spoje');
      dlg.set('tip', 'Díly se očíslují zdola, zepředu a zleva; v tomto pořadí je i skládejte. ' + (k === 'dovetail' ? 'Rybina: horní díl se nasune na spodní z boku a tahem nejde oddělit.' : k === 'none' ? 'Díly se jen rozříznou, slepte je.' : CONN_TIP[k]));
    },
    feature: v => ({ kind: v.kind, split: v.split, ...(v.split === 'bed' ? { bx: v.bx, by: v.by, bz: v.bz } : { nx: Math.round(v.nx), ny: Math.round(v.ny), nz: Math.round(v.nz) }), ...(v.kind === 'none' ? {} : { d: v.d, len: v.len, tol: v.tol, n: 1, dir: 'long' }) }),
    preview(polys, f) {
      const r = Engine.puzzleSplit(polys, f), bb = K.bbox(polys), gap = 0.12 * Math.max(...[0, 1, 2].map(k => bb.max[k] - bb.min[k])) / Math.max(...r.counts) + 4;
      if (r.parts.length < 2) throw new Error('Těleso se vejde celé, není co dělit');
      const moved = r.parts.map(p => K.translate(p.polys, p.idx.map(i => i * gap)));
      const big = r.parts.reduce((m, p) => { const q = K.bbox(p.polys); return [0, 1, 2].map(k => Math.max(m[k], q.max[k] - q.min[k])); }, [0, 0, 0]);
      return { polys: moved[0], extra: moved.slice(1), alt: true,
        note: `${r.parts.length} ${r.parts.length < 5 ? 'díly' : 'dílů'} (${r.counts.join(' × ')}), největší ${big.map(x => fmtc(x, 1)).join(' × ')} mm. Náhled je rozložený.` + (r.warn ? ` U ${r.warn} řezů se spoj nevešel, zůstanou rovné (k slepení).` : '') };
    },
    prompt: 'Model se rozdělí na díly, které se vejdou na tiskárnu; díly drží pohromadě zvolený spoj'
  }
};
const CONN_KINDS = [['peg', 'Kolík'], ['snap', 'Snap-fit (západka)'], ['dovetail', 'Rybina (dovetail)'], ['ball', 'Kulový kloub'], ['pin', 'Čepový kloub']];
const CONN_TIP = {
  peg: 'Kolík: válcové kolíky na spodním dílu zapadnou do otvorů v horním dílu (nebo samostatné kolíky do otvorů v obou dílech).',
  snap: 'Snap-fit: rozříznutý kolík se zobáčkem projde zúženým otvorem a zacvakne za osazení; díly drží bez lepidla.',
  dovetail: 'Rybina: lichoběžníkový výstupek na spodním dílu, horní díl se na něj nasune z boku a tahem nejde oddělit.',
  ball: 'Kulový kloub: koule na krčku zacvakne do jamky s užším ústím; díl se otáčí dokola a naklání (hlava, ramena, kyčle postaviček).',
  pin: 'Čepový kloub: očka obou dílů se střídají kolem osy ležící v řezu a drží je čep (vytiskne se zvlášť, nebo použijte kus filamentu); díly se ohýbají jako koleno.'
};
/* a point for a cut line: where the view ray meets the plane through the body's centre facing the camera */
function cutLinePoint(c, ev, ground) {
  const b = bodyById(c.body); if (!b) return null;
  const bb = K.bbox(b.polys), m = [0, 1, 2].map(k => (bb.min[k] + bb.max[k]) / 2);
  if (ground) { /* on the level plane through the body's middle: a cut drawn there stands upright */
    ray.setFromCamera(evNdc(ev), cam());
    const q = ray.ray.intersectPlane(new THREE.Plane(new V3(0, 0, 1), -m[2]), new V3());
    return q ? [q.x, q.y, q.z].map(r3) : null;
  }
  const p = rayOnViewPlane(ev, m);
  return p ? [p.x, p.y, p.z].map(r3) : null;
}
/* the direction a drawn line's cutting plane runs in: the view direction, or with perspective the direction from the eye
   to the line's middle (so the plane goes through the eye and shows edge-on, exactly along the drawn line) */
function viewDir(a, b) {
  const C = cam(), n = new V3();
  if (C.isPerspectiveCamera && a && b) n.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2).sub(C.position).normalize();
  else C.getWorldDirection(n);
  return [n.x, n.y, n.z].map(x => Math.round(x * 1e5) / 1e5);
}
/* joints spread evenly along a curve clicked on the level plane: each square to the curve (for Kloubový model) */
function curveJoints(pts, n) {
  let P = pts.map(p => [p[0], p[1]]);
  const dx = P[P.length - 1][0] - P[0][0], dy = P[P.length - 1][1] - P[0][1], a = Math.abs(dx) >= Math.abs(dy) ? 0 : 1;
  if ((a === 0 ? dx : dy) < 0) P = P.reverse();
  const path = P.length > 2 ? K.splinePoints(P, false, 12) : P;
  const len = []; let tot = 0; for (let i = 1; i < path.length; i++) { const l = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); len.push(l); tot += l; }
  const at = [], atS = [], tilt = [], out = [];
  for (let j = 1; j <= n; j++) {
    let s = tot * j / (n + 1), i = 0; while (i < len.length - 1 && s > len[i]) { s -= len[i]; i++; }
    const t = len[i] ? s / len[i] : 0, A = path[i], B = path[i + 1], p = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
    const tx = B[0] - A[0], ty = B[1] - A[1];
    let ang = (a === 0 ? Math.atan2(ty, tx) : Math.atan2(-tx, ty)) * 180 / Math.PI;
    if (ang > 90) ang -= 180; if (ang <= -90) ang += 180;
    at.push(r3(p[a])); atS.push(r3(p[1 - a])); tilt.push(Math.round(ang * 10) / 10); out.push(p);
  }
  return { axis: a === 0 ? 'x' : 'y', at, atS, tilt, pts: out, path };
}
function drawCutLines(group, lines, pending, hover) {
  const seg = [];
  for (const l of lines) { seg.push(...l.a, ...l.b); group.add(orgDot(l.a, false)); group.add(orgDot(l.b, false)); }
  if (pending) { group.add(orgDot(pending, true)); if (hover) seg.push(...pending, ...hover); }
  if (seg.length) { const m = noRay(new THREE.LineSegments(lineGeo(seg), new THREE.LineBasicMaterial({ color: tok.org, depthTest: false, transparent: true }))); m.renderOrder = 12; group.add(m); }
}
function startOrgMod(type, editIndex, f) {
  const S = ORG_MODS[type], pivot = new THREE.Object3D(); scene.add(pivot);
  const plain = { body: 1, id: 1, type: 1 };
  const c = {
    editIndex, body: f ? f.body : null, v: f ? (S.load ? S.load(f) : Object.fromEntries(Object.entries(f).filter(([k]) => !plain[k]))) : S.defaults(),
    timer: null, hideBody: null, result: null, dots: null, pivot, gizmoDrag: false, gp: null,
    init() {
      if (!cur.bodies.length) { endCmd(false); toast('Model zatím neobsahuje žádné těleso.'); return; }
      openDialog({
        title: Engine.FEATURE_LABEL[type], icon: type,
        fields: [{ k: 'sel', id: 'body', label: 'Těleso' }, ...S.fields(this.v), { k: 'note', id: 'n' }],
        onChange: (id, live) => {
          if (S.change) S.change(this, id);
          const fd = dlg.spec.fields.find(x => x.id === id);
          if (fd && id in this.v && !(type === 'lattice' && id === 'off')) {
            const x = dlg.get(id);
            if (fd.k === 'num') { if (isFinite(x)) this.v[id] = x; } else this.v[id] = fd.k === 'seg' && /^\d+$/.test(x) ? Number(x) : x;
          }
          this.layout(); this.schedule(live);
        },
        onBtn: (id, v) => { if (S.btn) S.btn(this, id, v); this.layout(); this.schedule(); }
      });
      this.dots = new THREE.Group(); G.overlay.add(this.dots);
      if (S.setup) S.setup(this);
      if (S.gizmo) { transform.setMode('translate'); transform.setSpace('world'); transform.addEventListener('objectChange', this.onGizmo); transform.addEventListener('dragging-changed', this.onDragChange); }
      if (!f && sel.size === 1) this.body = [...sel][0];
      if (this.body && S.bodyChosen) S.bodyChosen(this);
      this.layout(); this.schedule();
    },
    showGizmo(on) { if (!S.gizmo) return; if (on) { if (transform.object !== pivot) transform.attach(pivot); } else if (transform.object === pivot) transform.detach(); },
    layout() {
      dlg.set('body', { text: this.body ? bodyName(bodyById(this.body) || { name: '?' }) : 'Klepněte na těleso', has: !!this.body, active: !this.body });
      if (S.layout) S.layout(this);
      const drawing = !!(this.body && S.drawing && S.drawing(this));
      controls.mouseButtons.RIGHT = drawing ? THREE.MOUSE.ROTATE : THREE.MOUSE.PAN; /* the left button draws the cut */
      setPrompt(this.body ? (drawing ? 'Táhněte myší přes model – vznikne řez; pohled otočíte pravým tlačítkem' : typeof S.prompt === 'function' ? S.prompt(this) : S.prompt) : 'Klepněte na těleso');
      if (!this.body) dlg.okEnabled(false);
      requestRender();
    },
    feature() { return { id: f ? f.id : 'tmp', type, body: this.body, ...(S.feature ? S.feature(this.v) : clone(this.v)) }; },
    schedule(live) {
      clearTimeout(this.timer); if (!this.body) return;
      if (S.ready && !S.ready(this.v)) { clearGroup(G.preview); this.hideBody = null; this.result = null; styleBodies(); dlg.set('n', ''); dlg.okEnabled(false); requestRender(); return; }
      dlg.set('n', 'Počítám náhled…'); dlg.okEnabled(false);
      this.timer = setTimeout(() => {
        if (cmd !== this) return;
        clearGroup(G.preview); this.hideBody = null; this.result = null;
        const b = bodyById(this.body);
        try {
          if (!b) throw new Error('Těleso neexistuje');
          const ft = this.feature();
          let note = '';
          if (S.preview) {
            const r = S.preview(b.polys, ft); this.result = r.polys; G.preview.add(orgPreview(r.polys, 1));
            r.extra.forEach((x, i) => { const m = orgPreview(x, 1); if (r.alt && i % 2 === 0) m.material.color.copy(tok.body).lerp(tok.accent, 0.35); G.preview.add(m); });
            note = r.note;
          }
          else { this.result = Engine.orgModify(b.polys, ft); G.preview.add(orgPreview(this.result, type === 'hollow' ? 0.6 : 1)); }
          this.hideBody = this.body;
          const v0 = K.signedVolume(b.polys) / 1000, v1 = K.signedVolume(this.result) / 1000;
          dlg.set('n', note || `Objem ${fmtc(v0, 2)} → ${fmtc(v1, 2)} cm³ · ${this.result.length} ploch`); dlg.okEnabled(true);
        } catch (e) { dlg.set('n', '!' + e.message); }
        styleBodies(); requestRender();
      }, live ? 150 : 250);
    },
    onFrame() { if (this.dots) orgDotsScale(this.dots); },
    onMove(ev) { const h = hitBodies(ev); dom.style.cursor = this.body && S.drawing && S.drawing(this) ? 'crosshair' : h ? 'pointer' : ''; },
    /* drawing a cut: press, drag across the model, release */
    onDown(ev) {
      if (!this.body || !S.drawing || !S.drawing(this)) return false;
      const p = cutLinePoint(this, ev, S.ground); if (!p) return false;
      this.lp = p; this.hov = p; this.px0 = [ev.clientX, ev.clientY]; controls.enabled = false; this.layout(); return true;
    },
    onDrag(ev) { if (!this.lp) return; const p = cutLinePoint(this, ev, S.ground); if (p) { this.hov = p; this.layout(); } },
    onUp(ev) {
      controls.enabled = true; const a = this.lp, b = this.hov; this.lp = null; this.hov = null; if (!a) return;
      if (b && Math.hypot(ev.clientX - this.px0[0], ev.clientY - this.px0[1]) > 8) { S.addLine(this, a, b); this.layout(); this.schedule(); } else this.layout();
    },
    onClick(ev) {
      if (this.body && S.pointsFirst && S.click(this, ev, null)) { this.layout(); this.schedule(); return; } /* a control point */
      ray.setFromCamera(evNdc(ev), cam());
      const hits = ray.intersectObjects(pickableMeshes().concat(G.preview.children), true), h = hits[0]; if (!h) return;
      const id = h.object.userData.bodyId || this.body;
      if (id !== this.body) { this.body = id; if (S.bodyChosen) S.bodyChosen(this); this.layout(); this.schedule(); return; }
      if (S.click && S.click(this, ev, h)) { this.layout(); this.schedule(); }
    },
    onGizmo: null, onDragChange: null,
    ok() { if (!this.result) return null; const o = this.feature(); o.id = f ? f.id : newId(); return o; },
    cleanup() {
      clearTimeout(this.timer); this.hideBody = null; clearGroup(G.overlay);
      if (S.gizmo) { transform.removeEventListener('objectChange', this.onGizmo); transform.removeEventListener('dragging-changed', this.onDragChange); if (transform.object === pivot) transform.detach(); }
      scene.remove(pivot); controls.enabled = true; controls.mouseButtons.RIGHT = THREE.MOUSE.PAN;
    }
  };
  c.onGizmo = () => { if (S.onGizmo) { S.onGizmo(c); c.layout(); c.schedule(true); } };
  c.onDragChange = e => { controls.enabled = !e.value; c.gizmoDrag = e.value; if (!e.value) { c.layout(); c.schedule(); } };
  beginCmd(c); c.init();
}

/* ---------- Sochat (volumetric sculpting with brushes) ---------- */
const BRUSH_LABEL = [['draw', 'Nanést'], ['inflate', 'Nafouknout'], ['smooth', 'Vyhladit'], ['grab', 'Uchopit'], ['flatten', 'Zploštit'], ['pinch', 'Stáhnout']];
function startSculpt(editIndex, f) {
  const c = {
    editIndex, body: f ? f.body : null, q: f ? f.q || 'mid' : 'mid', brush: 'draw', r: 6, s: 1, inv: false, sym: false,
    ns: 0, timer: null, hideBody: null, result: null, grid: null, stroke: null, ring: null,
    init() {
      if (!cur.bodies.length) { endCmd(false); toast('Model zatím neobsahuje žádné těleso.'); return; }
      this._strokes = f && f.dabs && f.dabs.length ? [f.dabs.slice()] : [];
      this.ns = this._strokes.length;
      openDialog({
        title: 'Sochání', icon: 'sculpt',
        fields: [{ k: 'sel', id: 'body', label: 'Těleso' }, { k: 'opt', id: 'brush', label: 'Štětec', options: BRUSH_LABEL, value: this.brush },
          { k: 'num', id: 'r', label: 'Velikost štětce', value: this.r, range: [1, 40, 0.5] }, { k: 'num', id: 's', label: 'Síla', unit: '', value: this.s, range: [0.1, 3, 0.1] },
          { k: 'chk', id: 'inv', label: 'Obráceně (ubírat)', value: this.inv }, { k: 'chk', id: 'sym', label: 'Souměrně podle osy X', value: this.sym },
          { k: 'seg', id: 'q', label: 'Jemnost', options: QSEG, value: this.q }, { k: 'note', id: 'n' }],
        onChange: id => {
          if (id === 'brush') this.brush = dlg.get('brush');
          else if (id === 'inv' || id === 'sym') this[id] = dlg.get(id);
          else if (id === 'q') { this.q = dlg.get('q'); this.rebuild(); }
          else { const v = dlg.get(id); if (v > 0) this[id] = v; }
          this.layout();
        }
      });
      if (!f && sel.size === 1) this.body = [...sel][0];
      this.ring = noRay(new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 40), new THREE.MeshBasicMaterial({ color: tok.org, transparent: true, opacity: 0.9, depthTest: false, side: THREE.DoubleSide })));
      this.ring.renderOrder = 14; this.ring.visible = false; G.overlay.add(this.ring);
      this.layout(); if (this.body) this.rebuild();
    },
    layout() {
      dlg.set('body', { text: this.body ? bodyName(bodyById(this.body) || { name: '?' }) : 'Klepněte na těleso', has: !!this.body, active: !this.body });
      dlg.show('inv', ['draw', 'inflate', 'pinch'].includes(this.brush));
      setPrompt(this.body ? 'Táhněte po tělese štětcem; mimo těleso táhnutím otáčíte pohled' : 'Klepněte na těleso, které chcete sochat');
      const n = this._strokes ? this._strokes.slice(0, this.ns).reduce((s, x) => s + x.length, 0) : 0;
      dlg.set('n', this.body ? `${this.ns} ${this.ns === 1 ? 'tah' : this.ns > 1 && this.ns < 5 ? 'tahy' : 'tahů'} · ${n} ${n === 1 ? 'dotek' : n > 1 && n < 5 ? 'doteky' : 'doteků'}` : '');
      dlg.okEnabled(!!this.body && !!this.grid);
      requestRender();
    },
    dabs() { return this._strokes.slice(0, this.ns).flat(); },
    feature() { return { id: f ? f.id : 'tmp', type: 'sculpt', body: this.body, q: this.q, dabs: this.dabs() }; },
    /* the voxel grid with all strokes so far (after a change of body or fineness, and after Zpět / Znovu) */
    rebuild() {
      const b = bodyById(this.body); if (!b) return;
      dlg.set('n', 'Připravuji síť…');
      setTimeout(() => {
        if (cmd !== this) return;
        try { this.grid = ORG.sculptGrid(b.polys, { q: this.q, dabs: this.dabs() }); this.remesh(); }
        catch (e) { dlg.set('n', '!' + e.message); }
      }, 30);
    },
    remesh() {
      clearTimeout(this.timer); this.timer = null;
      try {
        this.result = ORG.polygonize(this.grid);
        clearGroup(G.preview); const m = orgPreview(this.result, 1); m.raycast = THREE.Mesh.prototype.raycast; m.userData.sculpt = true; G.preview.add(m);
        this.hideBody = this.body; styleBodies();
      } catch (e) { dlg.set('n', '!' + e.message); }
      this.layout();
    },
    restored() { if (this._strokes && this.body) this.rebuild(); },
    hit(ev) { ray.setFromCamera(evNdc(ev), cam()); const m = G.preview.children.find(o => o.userData.sculpt); return m ? ray.intersectObject(m, false)[0] || null : null; },
    dab(p, n, extra) {
      const s = this.brush === 'smooth' || this.brush === 'flatten' ? Math.min(1, this.s * 0.5) : this.s * (this.inv ? -1 : 1) * (this.brush === 'draw' ? this.r * 0.15 : this.brush === 'inflate' ? 0.35 : 1);
      const d = [this.brush, r3(p.x), r3(p.y), r3(p.z), r3(n.x), r3(n.y), r3(n.z), this.r, Math.round(s * 1000) / 1000, ...(extra || [])];
      const out = [d];
      if (this.sym) { const m = d.slice(); m[1] = -m[1]; m[4] = -m[4]; if (extra) m[9] = -m[9]; if (Math.abs(d[1]) > this.r * 0.25) out.push(m); }
      for (const x of out) { ORG.applyDab(this.grid, x); this.stroke.push(x); }
      if (!this.timer) this.timer = setTimeout(() => { this.timer = null; if (cmd === this && this.grid) this.remesh(); }, 140);
    },
    onDown(ev) {
      if (!this.grid) return false;
      const h = this.hit(ev); if (!h) return false;
      const n = h.face.normal.clone().transformDirection(h.object.matrixWorld);
      this.stroke = []; this.last = h.point.clone(); this.grabN = n;
      if (this.brush === 'grab') this.grab = { p: h.point.clone(), plane: new THREE.Plane().setFromNormalAndCoplanarPoint(cam().getWorldDirection(new V3()), h.point) };
      else this.dab(h.point, n);
      controls.enabled = false; return true;
    },
    onDrag(ev) {
      if (!this.stroke) return;
      if (this.grab) {
        ray.setFromCamera(evNdc(ev), cam()); const q = ray.ray.intersectPlane(this.grab.plane, new V3()); if (!q) return;
        const d = q.clone().sub(this.grab.p); if (d.length() < this.r * 0.08) return;
        this.dab(this.grab.p, this.grabN, [r3(d.x), r3(d.y), r3(d.z)]); this.grab.p = q; return;
      }
      const h = this.hit(ev); if (!h) return;
      if (h.point.distanceTo(this.last) < this.r * 0.3) return;
      this.dab(h.point, h.face.normal.clone().transformDirection(h.object.matrixWorld)); this.last = h.point.clone();
    },
    onUp() {
      controls.enabled = true;
      if (this.stroke && this.stroke.length) { this._strokes.length = this.ns; this._strokes.push(this.stroke); this.ns++; }
      this.stroke = null; this.grab = null;
      if (this.grid) this.remesh();
    },
    onMove(ev) {
      if (!this.grid) { dom.style.cursor = hitBodies(ev) ? 'pointer' : ''; return; }
      const h = this.hit(ev);
      if (h) { const n = h.face.normal.clone().transformDirection(h.object.matrixWorld); this.ring.visible = true; this.ring.position.copy(h.point).addScaledVector(n, 0.05); this.ring.quaternion.setFromUnitVectors(new V3(0, 0, 1), n); this.ring.scale.setScalar(this.r); }
      else this.ring.visible = false;
      dom.style.cursor = h ? 'crosshair' : ''; requestRender();
    },
    onClick(ev) {
      if (this.grid) return;
      const h = hitBodies(ev); if (!h) return;
      this.body = h.object.userData.bodyId; this.layout(); this.rebuild();
    },
    ok() { if (!this.grid || !this.body) return null; const o = this.feature(); o.id = f ? f.id : newId(); return o; },
    cleanup() { clearTimeout(this.timer); this.hideBody = null; clearGroup(G.overlay); controls.enabled = true; }
  };
  beginCmd(c); c.init();
}

/* ---------- Kontrola tisku (overhangs and thin walls, nothing is changed) ---------- */
function startPrintCheck() {
  const c = {
    angle: 45, thin: 0.8, timer: null,
    init() {
      if (!cur.bodies.length) { endCmd(false); toast('Model zatím neobsahuje žádné těleso.'); return; }
      openDialog({ title: 'Kontrola tisku', icon: 'printcheck',
        fields: [{ k: 'num', id: 'angle', label: 'Největší převis bez podpěr', unit: '°', value: this.angle, range: [20, 80, 1] },
          { k: 'num', id: 'thin', label: 'Nejtenčí stěna', value: this.thin, range: [0.2, 3, 0.1] }, { k: 'note', id: 'leg' }, { k: 'note', id: 'n' }],
        onChange: id => { const v = dlg.get(id); if (v > 0) this[id] = v; this.schedule(); } });
      dlg.set('leg', 'Červeně: převisy, které potřebují podpěry. Oranžově: příliš tenké stěny. Nic se nemění.');
      dlg.okLabel('Zavřít'); this.schedule();
    },
    schedule() {
      clearTimeout(this.timer); dlg.set('n', 'Kontroluji…');
      this.timer = setTimeout(() => {
        if (cmd !== this) return;
        clearGroup(G.preview); let aO = 0, aT = 0;
        for (const b of cur.bodies) {
          if (!isVis(b.id)) continue;
          const r = ORG.printCheck(b.polys, { angle: this.angle, thin: this.thin }), pos = [], col = [];
          const cO = tok.danger, cT = tok.orange;
          r.tris.forEach((t, i) => { const fl = r.flags[i]; if (!fl) return; const cc = fl & 2 ? cT : cO; for (const q of t) { pos.push(q[0], q[1], q[2]); col.push(cc.r, cc.g, cc.b); } });
          aO += r.overhang; aT += r.thin;
          if (pos.length) {
            const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
            const m = noRay(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide })));
            G.preview.add(m);
          }
        }
        dlg.set('n', `Převisy: ${fmtc(aO / 100, 2)} cm² · tenké stěny: ${fmtc(aT / 100, 2)} cm²` + (!aO && !aT ? ' – v pořádku' : ''));
        dlg.okEnabled(true); requestRender();
      }, 80);
    },
    ok() { endCmd(false); return null; },
    cleanup() { clearTimeout(this.timer); clearGroup(G.preview); }
  };
  beginCmd(c); c.init();
}
/* ---------- Spona (side release buckle), two halves printed flat ---------- */
/* Součásti › Pružina */
const SPRING_KINDS = [['comp', 'Tlačná'], ['flat', 'Plochá'], ['spiral', 'Spirálová']];
const SPRING_DEF = { kind: 'comp', cD: 20, cd: 2, cL: 30, cn: 5, cEnds: true, fL: 40, fW: 15, ft: 1.2, fh: 6, fn: 6, fpad: true, fhole: 3.2, sD: 40, sn: 4, st: 1.2, sh: 6, sDh: 10, shole: 5, sflat: false };
const SPRING_FIELDS = { comp: ['cD', 'cd', 'cL', 'cn', 'cEnds'], flat: ['fL', 'fW', 'ft', 'fh', 'fn', 'fpad', 'fhole'], spiral: ['sD', 'sn', 'st', 'sh', 'sDh', 'shole', 'sflat'] };
function startSpring(editIndex, f) {
  const c = {
    editIndex, v: { ...SPRING_DEF, ...(f || {}) }, pos: f ? f.pos.slice() : [0, 0, 0], tool: null,
    init() {
      const v = this.v;
      openDialog({ title: 'Pružina', icon: 'spring',
        fields: [{ k: 'seg', id: 'kind', label: 'Druh', options: SPRING_KINDS, value: v.kind },
          { k: 'num', id: 'cD', label: 'Vnější průměr', value: v.cD, range: [6, 120, 1] }, { k: 'num', id: 'cd', label: 'Tloušťka drátu', value: v.cd, range: [0.8, 8, 0.1] },
          { k: 'num', id: 'cL', label: 'Volná délka', value: v.cL, range: [5, 200, 1] }, { k: 'num', id: 'cn', label: 'Počet pracovních závitů', unit: '', value: v.cn, range: [1, 30, 0.5] },
          { k: 'chk', id: 'cEnds', label: 'Ploché konce (stojí rovně, rovný vršek)', value: v.cEnds },
          { k: 'num', id: 'fL', label: 'Délka pružné části', value: v.fL, range: [6, 300, 1] }, { k: 'num', id: 'fW', label: 'Šířka', value: v.fW, range: [4, 100, 1] },
          { k: 'num', id: 'ft', label: 'Tloušťka pásku', value: v.ft, range: [0.6, 5, 0.1] }, { k: 'num', id: 'fh', label: 'Výška (tloušťka tisku)', value: v.fh, range: [0.6, 40, 0.2] },
          { k: 'num', id: 'fn', label: 'Počet ohybů', unit: '', value: v.fn, range: [2, 60, 1] }, { k: 'chk', id: 'fpad', label: 'Patky na koncích', value: v.fpad },
          { k: 'num', id: 'fhole', label: 'Otvor v patce (0 = bez)', value: v.fhole, range: [0, 10, 0.1] },
          { k: 'num', id: 'sD', label: 'Vnější průměr', value: v.sD, range: [12, 200, 1] }, { k: 'num', id: 'sn', label: 'Počet závitů', unit: '', value: v.sn, range: [1, 20, 0.25] },
          { k: 'num', id: 'st', label: 'Tloušťka pásku', value: v.st, range: [0.6, 5, 0.1] }, { k: 'num', id: 'sh', label: 'Výška (tloušťka tisku)', value: v.sh, range: [0.6, 40, 0.2] },
          { k: 'num', id: 'sDh', label: 'Průměr náboje', value: v.sDh, range: [4, 60, 0.5] }, { k: 'num', id: 'shole', label: 'Otvor v náboji (0 = bez)', value: v.shole, range: [0, 50, 0.1] },
          { k: 'chk', id: 'sflat', label: 'Otvor s plochou (D) – nepřetočí se na hřídeli', value: v.sflat },
          { k: 'xyz', id: 'pos', label: 'Poloha', value: this.pos }, { k: 'note', id: 'tip' }, { k: 'note', id: 'n' }],
        onChange: id => {
          if (id === 'kind') this.v.kind = dlg.get('kind');
          else if (id === 'pos') this.pos = dlg.get('pos');
          else if (['cEnds', 'fpad', 'sflat'].includes(id)) this.v[id] = !!dlg.get(id);
          else { const x = dlg.get(id); if (isFinite(x) && (x > 0 || ((id === 'fhole' || id === 'shole') && x === 0))) this.v[id] = x; }
          this.update();
        } });
      setPrompt('Klepnutím do pohledu pružinu umístíte');
      this.update();
    },
    feature() {
      const k = this.v.kind, o = { id: f ? f.id : 'tmp', type: 'spring', kind: k, pos: this.pos.slice() };
      for (const key of SPRING_FIELDS[k]) o[key] = this.v[key];
      return o;
    },
    update() {
      const k = this.v.kind;
      for (const [kk, ids] of Object.entries(SPRING_FIELDS)) for (const id of ids) dlg.show(id, kk === k);
      dlg.show('fhole', k === 'flat' && this.v.fpad);
      clearGroup(G.preview); this.tool = null;
      try {
        const ft = this.feature(), S = Engine.springParts(ft), I = S.info, bb = K.bbox(S.polys), p = this.pos;
        this.tool = K.translate(S.polys, [p[0] - (bb.min[0] + bb.max[0]) / 2, p[1] - (bb.min[1] + bb.max[1]) / 2, p[2] - bb.min[2]]);
        G.preview.add(previewMesh(this.tool, 'new'));
        const mat = ' Materiál: PETG (pruží a nepraskne), PLA je tužší a křehčí, TPU dá měkkou pružinu.';
        dlg.set('tip', k === 'comp'
          ? `Tiskne se nastojato bez podpěr: drát má kosočtverečný průřez se spodními stěnami pod 45°${ft.cEnds !== false ? ' a krajní závity jsou vyplněné do roviny (stojí rovně, vršek je rovný)' : ''}. Stoupání ${fmtc(I.pitch, 2)} mm, mezera mezi závity ${fmtc(I.gap, 2)} mm – pružina se stlačí nejvýš o ${fmtc(I.travel, 1)} mm (na ${fmtc(I.L - I.travel, 1)} mm).` + mat
          : k === 'flat'
            ? `Tiskne se naplocho bez podpěr. Pruží v délce – v tahu i v tlaku – ohýbáním pásků; mezera mezi ohyby ${fmtc(I.gap, 2)} mm, celková délka ${fmtc(I.len, 1)} mm. Tužší pružinu dá silnější pásek, vyšší tisk nebo méně ohybů.` + (ft.fpad && ft.fhole > 0 ? ` Patky mají otvory ⌀ ${fmtc(ft.fhole, 1)} mm na šroub.` : '') + mat
            : `Tiskne se naplocho bez podpěr. Náboj nasaďte na hřídel, oko (otvor ⌀ ${fmtc(I.eyeHole, 1)} mm) připevněte ke kostře – při pootočení náboje pružina tlačí zpět (jako v hodinkách nebo navíječi). Mezera mezi závity ${fmtc(I.gap, 2)} mm.` + mat);
        dlg.set('n', ''); dlg.okEnabled(true);
      } catch (e) { dlg.set('tip', ''); dlg.set('n', '!' + e.message); dlg.okEnabled(false); }
      requestRender();
    },
    onClick(ev) {
      const h = hitBodies(ev); let p;
      if (h) p = h.point; else { ray.setFromCamera(evNdc(ev), cam()); p = ray.ray.intersectPlane(new THREE.Plane(new V3(0, 0, 1), 0), new V3()); }
      if (!p) return; this.pos = [snapV(p.x), snapV(p.y), r3(p.z)]; dlg.set('pos', this.pos); this.update();
    },
    ok() { if (!this.tool) return null; const o = this.feature(); o.id = f ? f.id : newId(); return o; }
  };
  beginCmd(c); c.init();
}
function startBuckle(editIndex, f) {
  const c = {
    editIndex, v: f ? { w: f.w, h: f.h, gap: f.gap, slot: f.slot !== false, len: f.len || 0, center: !!f.center } : { w: 25, h: 8, gap: 0.3, slot: true, len: 0, center: true }, pos: f ? f.pos.slice() : [0, 0, 0], tool: null,
    init() {
      openDialog({ title: 'Spona', icon: 'buckle',
        fields: [{ k: 'num', id: 'w', label: 'Šířka spony', value: this.v.w }, { k: 'num', id: 'h', label: 'Výška spony', value: this.v.h },
          { k: 'num', id: 'len', label: 'Délka jazýčků (0 = automaticky)', value: this.v.len },
          { k: 'num', id: 'gap', label: 'Vůle', value: this.v.gap }, { k: 'chk', id: 'slot', label: 'Průvlek pro popruh', value: this.v.slot },
          { k: 'chk', id: 'center', label: 'Vycentrovaná (jazýčky po celé výšce)', value: this.v.center },
          { k: 'xyz', id: 'pos', label: 'Poloha', value: this.pos }, { k: 'note', id: 'tip' }, { k: 'note', id: 'n' }],
        onChange: id => {
          if (id === 'slot' || id === 'center') this.v[id] = dlg.get(id);
          else if (id === 'pos') this.pos = dlg.get('pos');
          else { const x = dlg.get(id); if (x > 0 || (id === 'len' && x === 0)) this.v[id] = x; }
          this.update();
        } });
      setPrompt('Klepnutím do pohledu sponu umístíte; obě poloviny se tisknou naplocho');
      this.update();
    },
    feature() { return { id: f ? f.id : 'tmp', type: 'buckle', ...this.v, pos: this.pos.slice() }; },
    update() {
      clearGroup(G.preview); this.tool = null;
      try {
        const B = Engine.buckleParts(this.v), p = this.pos;
        this.tool = [K.translate(B.female, [p[0], p[1] - B.Wf / 2 - 3, p[2]]), K.translate(B.male, [p[0], p[1] + B.Wf / 2 + 3, p[2]])];
        for (const t of this.tool) G.preview.add(previewMesh(t, 'new'));
        const ws = Math.max(1.6, Math.min(3, this.v.w * 0.08));
        dlg.set('tip', 'Samice (vlevo) a samec (vpravo). Háčky samce zapadnou do bočních okének samice; spona se rozepne stisknutím háčků v okénkách.' + (this.v.center ? ` Vycentrovaná: jazýčky samce jsou vysoké jako celý samec (${fmtc(B.H, 1)} mm) a samice je vyšší (${fmtc(B.Hf, 1)} mm), takže po zapnutí z ní samec vychází přesně uprostřed.` : ' Jazýčky samce jsou nižší než samice, po zapnutí je samec o kousek níž.') + (this.v.slot ? ` Popruh do šířky ${fmtc(this.v.w - 2 * ws - 1, 1)} mm a tloušťky 3,5 mm.` : ''));
        dlg.set('n', ''); dlg.okEnabled(true);
      } catch (e) { dlg.set('n', '!' + e.message); dlg.okEnabled(false); }
      requestRender();
    },
    onClick(ev) {
      const h = hitBodies(ev); let p;
      if (h) p = h.point; else { ray.setFromCamera(evNdc(ev), cam()); p = ray.ray.intersectPlane(new THREE.Plane(new V3(0, 0, 1), 0), new V3()); }
      if (!p) return; this.pos = [snapV(p.x), snapV(p.y), r3(p.z)]; dlg.set('pos', this.pos); this.update();
    },
    ok() { if (!this.tool) return null; const o = this.feature(); o.id = f ? f.id : newId(); return o; }
  };
  beginCmd(c); c.init();
}
const LIB_TIP = {
  link: 'Článek s háčkem: vzadu kapsa se svislým čepem, vpředu háček (kroužek skloněný o 45°). Vložte víc článků a háček každého zasuňte do kapsy dalšího (rozteč jako u Dvou spojených článků); tisknou se vcelku bez podpěr.',
  two: 'Dva spojené články: dva články do sebe zaháknuté tak, jak se tisknou vcelku – vzor pro rozteč a vůli.',
  hook: 'Háček: kroužek skloněný o 45° s kořenem. Připojte ho ke konci vlastního modelu (Kombinovat › Sjednotit).',
  neg: 'Kapsa – negativ: odečtěte ho od vlastního modelu (Kombinovat › Odečíst); vznikne kapsa a čep v ní zůstane. Háček druhého dílu pak do kapsy obepne čep.'
};
function startLibPart(editIndex, f, pre) {
  const c = {
    editIndex, v: f ? { part: f.part, scale: f.scale || 100, rot: f.rot || 0 } : { part: 'link', scale: 100, rot: 0 }, pos: f ? f.pos.slice() : pre ? pre.pos.slice() : [0, 0, 0], tool: null,
    init() {
      openDialog({ title: 'Kloubové díly', icon: 'articulate',
        fields: [...(f ? [] : [{ k: 'seg', id: 'fam', label: 'Druh', options: PART_FAMS, value: 'lib' }]), { k: 'opt', id: 'part', label: 'Díl', options: Object.entries(Engine.LIB_PARTS), value: this.v.part },
          { k: 'num', id: 'scale', label: 'Velikost', unit: '%', value: this.v.scale, range: [25, 400, 1] }, { k: 'num', id: 'rot', label: 'Otočení', unit: '°', value: this.v.rot, range: [-180, 180, 15] },
          { k: 'xyz', id: 'pos', label: 'Poloha', value: this.pos }, { k: 'note', id: 'tip' }, { k: 'note', id: 'n' }],
        onChange: id => {
          if (id === 'fam') { if (dlg.get('fam') === 'joint') { const pos = this.pos; endCmd(false); startJointPart(undefined, null, { pos }); } return; }
          if (id === 'part') this.v.part = dlg.get('part');
          else if (id === 'pos') this.pos = dlg.get('pos');
          else { const x = dlg.get(id); if (isFinite(x) && (id === 'rot' || x > 0)) this.v[id] = x; }
          this.update();
        } });
      setPrompt('Klepnutím do pohledu nebo na těleso díl umístíte');
      this.update();
    },
    feature() { return { id: f ? f.id : 'tmp', type: 'libpart', ...this.v, pos: this.pos.slice() }; },
    update() {
      clearGroup(G.preview); this.tool = null;
      try {
        const ft = this.feature(), keys = ft.part === 'two' ? ['two_a', 'two_b'] : [null];
        this.tool = keys.map(key => Engine.libPolys(key ? { ...ft, key } : ft));
        for (const t of this.tool) G.preview.add(previewMesh(t, ft.part === 'neg' ? 'cut' : 'new'));
        dlg.set('tip', LIB_TIP[ft.part] || ''); dlg.set('n', ''); dlg.okEnabled(true);
      } catch (e) { dlg.set('n', '!' + e.message); dlg.okEnabled(false); }
      requestRender();
    },
    onClick(ev) {
      const h = hitBodies(ev); let p;
      if (h) p = h.point; else { ray.setFromCamera(evNdc(ev), cam()); p = ray.ray.intersectPlane(new THREE.Plane(new V3(0, 0, 1), 0), new V3()); }
      if (!p) return; this.pos = [snapV(p.x), snapV(p.y), r3(p.z)]; dlg.set('pos', this.pos); this.update();
    },
    ok() { if (!this.tool) return null; const o = this.feature(); o.id = f ? f.id : newId(); return o; }
  };
  beginCmd(c); c.init();
}
const JOINT_TIP = {
  disc: 'Kotoučový kloub: ohýbá se do stran. Oba díly jsou už spojené a tisknou se vcelku bez podpěr; každý připojte k vlastnímu modelu (Kombinovat › Sjednotit).',
  hinge: 'Pantový kloub: svislý čep ve třech kloubech, ohýbá se do stran. Oba díly jsou už spojené a tisknou se vcelku bez podpěr; každý připojte k vlastnímu modelu (Kombinovat › Sjednotit).',
  flex: 'Kloub nahoru/dolů: jazyk mezi dvěma rameny s kuželovými čepy, ohýbá se nahoru a dolů. Oba díly jsou už spojené a tisknou se vcelku bez podpěr; každý připojte k vlastnímu modelu (Kombinovat › Sjednotit).',
  flexi: 'Kloub Flexi: vyříznutý nástrojem FlexiJoint Maker – koule v misce za tenkou mezerou, natáčí se do všech stran. Oba díly jsou už spojené a tisknou se vcelku bez podpěr; každý připojte k vlastnímu modelu (Kombinovat › Sjednotit).',
};
const PART_FAMS = [['joint', 'Kloubový spoj'], ['lib', 'Hotové díly']];
function startJointPart(editIndex, f, pre) {
  const c = {
    editIndex, v: f ? { style: !f.style || f.style === 'ball' ? 'disc' : f.style, shape: f.shape || 'box', w: f.w || 20, h: f.h || 14, len: f.len || 60, gap: f.gap || jointGap(f.style), angle: f.angle || 30, snap: !!f.snap, rot: f.rot || 0 }
      : { style: 'disc', shape: 'box', w: 20, h: 14, len: 60, gap: 0.4, angle: 30, snap: false, rot: 0 }, pos: f ? f.pos.slice() : pre ? pre.pos.slice() : [0, 0, 0], tool: null, timer: 0,
    init() {
      openDialog({ title: f ? 'Kloubový spoj' : 'Kloubové díly', icon: 'articulate',
        fields: [...(f ? [] : [{ k: 'seg', id: 'fam', label: 'Druh', options: PART_FAMS, value: 'joint' }]), { k: 'seg', id: 'style', label: 'Typ kloubu', options: [['disc', 'Kotouč'], ['hinge', 'Pant'], ['flex', 'Nahoru/dolů'], ['flexi', 'Flexi']], value: this.v.style },
          { k: 'chk', id: 'snap', label: 'Tisknout po dílech a zacvaknout', value: this.v.snap },
          { k: 'seg', id: 'shape', label: 'Tvar', options: [['box', 'Hranol'], ['round', 'Válec']], value: this.v.shape },
          { k: 'num', id: 'len', label: 'Délka', value: this.v.len, range: [10, 400, 1] }, { k: 'num', id: 'w', label: 'Šířka', value: this.v.w, range: [3, 200, 1] },
          { k: 'num', id: 'h', label: 'Výška', value: this.v.h, range: [3, 200, 1] },
          { k: 'num', id: 'gap', label: 'Vůle v kloubu', value: this.v.gap }, { k: 'num', id: 'angle', label: 'Natočení kloubu', unit: '°', value: this.v.angle, range: [10, 60, 1] },
          { k: 'num', id: 'rot', label: 'Otočení', unit: '°', value: this.v.rot, range: [-180, 180, 15] },
          { k: 'xyz', id: 'pos', label: 'Poloha', value: this.pos }, { k: 'note', id: 'tip' }, { k: 'note', id: 'n' }],
        onChange: id => {
          if (id === 'fam') { if (dlg.get('fam') === 'lib') { const pos = this.pos; clearTimeout(this.timer); endCmd(false); startLibPart(undefined, null, { pos }); } return; }
          if (id === 'style') { const ns = dlg.get('style'); if (Math.abs(this.v.gap - jointGap(this.v.style)) < 1e-9) { this.v.gap = jointGap(ns); dlg.set('gap', this.v.gap); } this.v.style = ns; }
          else if (id === 'shape') this.v[id] = dlg.get(id);
          else if (id === 'snap') this.v.snap = !!dlg.get('snap');
          else if (id === 'pos') this.pos = dlg.get('pos');
          else { const x = dlg.get(id); if (isFinite(x) && (id === 'rot' || x > 0)) this.v[id] = x; }
          this.update();
        } });
      setPrompt('Klepnutím do pohledu nebo na těleso spoj umístíte');
      this.update();
    },
    feature() { return { id: f ? f.id : 'tmp', type: 'jointpart', ...this.v, snap: this.v.style === 'flex' && this.v.snap, pos: this.pos.slice() }; },
    update() {
      const round = this.v.shape === 'round';
      dlg.show('w', !round); dlg.label('h', round ? 'Průměr' : 'Výška'); dlg.show('snap', this.v.style === 'flex');
      dlg.set('tip', JOINT_TIP[this.v.style] || ''); dlg.set('n', 'Počítám…'); dlg.okEnabled(false);
      clearTimeout(this.timer);
      this.timer = setTimeout(() => {
        if (cmd !== this) return;
        clearGroup(G.preview); this.tool = null;
        try {
          this.tool = Engine.jointParts(this.feature());
          for (const t of this.tool) G.preview.add(previewMesh(t, 'new'));
          dlg.set('n', ''); dlg.okEnabled(true);
        } catch (e) { dlg.set('n', '!' + e.message); dlg.okEnabled(false); }
        requestRender();
      }, 200);
    },
    onClick(ev) {
      const h = hitBodies(ev); let p;
      if (h) p = h.point; else { ray.setFromCamera(evNdc(ev), cam()); p = ray.ray.intersectPlane(new THREE.Plane(new V3(0, 0, 1), 0), new V3()); }
      if (!p) return; this.pos = [snapV(p.x), snapV(p.y), r3(p.z)]; dlg.set('pos', this.pos); this.update();
    },
    ok() { if (!this.tool) return null; clearTimeout(this.timer); const o = this.feature(); o.id = f ? f.id : newId(); return o; }
  };
  beginCmd(c); c.init();
}
function startOrganic(id, i, ef) {
  if (id === 'blob') return startBlob(i, ef);
  if (id === 'skin') return startSkin(i, ef);
  if (id === 'sweep') return startSweep(i, ef);
  if (id === 'loft') return startLoft(i, ef);
  if (id === 'sculpt') return startSculpt(i, ef);
  if (id === 'printcheck') return startPrintCheck();
  return startOrgMod(id, i, ef);
}

/* ================= account sync (js/sync.js) ================= */
/* the library as the sync module sees it; its own writes are quiet so they are not sent straight back */
function quietly(fn) { syncQuiet = true; try { return fn(); } finally { syncQuiet = false; } }
function syncMenu() {
  const on = !!syncFns, u = syncState.user;
  $('#m-login').hidden = !on || !!u; $('#m-logout').hidden = !on || !u; $('#m-synchr').hidden = !on;
  const w = $('#m-who'); if (w) w.textContent = u || '';
  const st = $('#m-syncst'); if (st) { st.hidden = !on || !syncState.text; st.textContent = syncText(); st.classList.toggle('err', !!syncState.err); }
  const a = $('#sd-acct'); if (a) { a.hidden = !on; if (on) a.innerHTML = acctHTML(); }
  const nt = $('#sd-notetext'); if (nt) nt.textContent = noteText();
}
/* status texts come in Czech and are shown in the current language; 'Synchronizace selhala (kód).' keeps its code */
function syncText() { const t = syncState.text || '', m = /^Synchronizace selhala( \(.*\))?\.$/.exec(t); return !window.I18N ? t : m ? I18N.t('Synchronizace selhala') + (m[1] || '') + '.' : I18N.t(t); }

function storeRemote(uid, data, thumb, t) {
  const d = validDoc(JSON.parse(data)); if (!d) return null;
  d.uid = uid;
  localStorage.setItem(DKEY(uid), JSON.stringify(d));
  if (thumb) localStorage.setItem(TKEY(uid), thumb); else localStorage.removeItem(TKEY(uid));
  const l = libList().filter(x => x.uid !== uid); l.push({ uid, name: d.name, t, n: d.features.length }); l.sort((a, b) => b.t - a.t);
  for (const x of l.splice(LIB_MAX)) { try { localStorage.removeItem(DKEY(x.uid)); localStorage.removeItem(TKEY(x.uid)); } catch (e) { /* ignore */ } }
  libWrite(l);
  return d;
}
function libChangedHere() { if (!$('#startdlg').hidden) showStart(false); }
window.SKICA_LIB = {
  version: SKICA.version, toast: m => toast(m),
  list: libList, raw: uid => { try { return localStorage.getItem(DKEY(uid)); } catch (e) { return null; } }, thumb: libThumb,
  blobIds: raw => { try { return JSON.parse(raw).features.filter(f => f.type === 'import' && f.blob).map(f => f.blob); } catch (e) { return []; } },
  blob: id => blobs[id] || null,
  putBlob(id, v) { if (blobs[id]) return; blobs[id] = v; saveBlobs(); if (doc.features.some(f => f.type === 'import' && f.blob === id)) refresh(); },
  /* a design that came from the account; the open one is reloaded unless something is being edited right now */
  put(uid, data, thumb, t) {
    let d; try { d = quietly(() => storeRemote(uid, data, thumb, t)); } catch (e) { return; }
    if (!d) return;
    if (doc.uid === uid && !cmd && !sk && JSON.stringify(d.features) !== JSON.stringify(doc.features) || doc.uid === uid && !cmd && !sk && d.name !== doc.name) loadDoc(d, EN() ? `“${d.name}” updated from another device` : `Návrh „${d.name}“ aktualizován z jiného zařízení`);
    libChangedHere();
  },
  remove(uid) { quietly(() => libDelete(uid)); if (doc.uid === uid) doc.uid = newUid(); libChangedHere(); },
  /* the design changed on both devices: the older version stays as a copy */
  copy(uid) {
    const d = libGet(uid); if (!d) return;
    d.uid = newUid(); d.name = uniqueName(d.name.replace(/\s*\((kopie|copy)\)$/, '') + (EN() ? ' (copy)' : ' (kopie)'), d.uid);
    const th = libThumb(uid);
    libStore(d); if (th) try { localStorage.setItem(TKEY(d.uid), th); } catch (e) { /* ignore */ }
    if (doc.uid === uid && (cmd || sk)) { doc.uid = d.uid; doc.name = d.name; $('#docname').value = d.name; }
    toast(EN() ? `The design was changed on two devices; the older version is kept as “${d.name}”.` : `Návrh byl změněn na dvou zařízeních, starší verze zůstala jako „${d.name}“.`);
  },
  copyFrom(data, thumb) {
    let d; try { d = validDoc(JSON.parse(data)); } catch (e) { return; } if (!d) return;
    d.uid = newUid(); d.name = uniqueName(d.name + (EN() ? ' (copy)' : ' (kopie)'), d.uid);
    libStore(d); if (thumb) try { localStorage.setItem(TKEY(d.uid), thumb); } catch (e) { /* ignore */ }
    libChangedHere();
    toast(EN() ? `The design was changed on two devices; the older version is kept as “${d.name}”.` : `Návrh byl změněn na dvou zařízeních, starší verze zůstala jako „${d.name}“.`);
  },
  takeDeleted() { try { const a = JSON.parse(localStorage.getItem('skicacad-deleted') || '[]'); localStorage.removeItem('skicacad-deleted'); return a; } catch (e) { return []; } },
  settings: () => JSON.stringify(settings),
  settingsT: () => { try { return Number(localStorage.getItem('skicacad-settings-t')) || 0; } catch (e) { return 0; } },
  applySettings(str) {
    let o; try { o = JSON.parse(str); } catch (e) { return; } if (!o || typeof o !== 'object') return;
    const lang = settings.lang;
    quietly(() => { for (const k of Object.keys(settings)) if (!(k in o)) delete settings[k]; Object.assign(settings, o); saveSettings(); });
    applyTheme(); applyNav(); syncThemeBtn();
    if (settings.lang && settings.lang !== lang && window.I18N) quietly(() => setLanguage(settings.lang, true));
    requestRender();
  },
  onChange(fn) { syncHook = fn; },
  syncStatus(s) { syncState = s; syncMenu(); },
  syncReady(fns) { syncFns = fns; syncMenu(); }
};
$('#m-login').addEventListener('click', () => { closeMenu(); if (syncFns) syncFns.login(); });
$('#m-logout').addEventListener('click', () => { closeMenu(); if (syncFns) syncFns.logout(); });
if (window.I18N) I18N.onChange(() => syncMenu());

/* ================= RENDER: colours, materials, light and a picture of the model ================= */
/* doc.looks keeps it all with the design: b = colour and material of each body, f = painted faces (a point on the face and
   its normal, so the paint finds its face again after the model changes), s = the scene (background, light, shadow) */
const R_CMDS = ['rpaint', 'rface', 'rscene', 'rturn', 'rturnslow', 'rturnmid', 'rturnfast', 'rturnset', 'rturnrev', 'rshot', 'rvideo'];
/* Otáčet › Vlastní rychlost: the time of one turn, and the direction */
function startTurnSpeed() {
  const s0 = rTurnSec(), r0 = !!settings.rTurnRev, on0 = rTurn;
  const c = {
    rtool: true,
    init() {
      openDialog({ title: 'Rychlost otáčení', icon: 'rturn', fields: [
        { k: 'num', id: 'sec', label: 'Jedna otáčka za', unit: 's', range: [3, 120, 1], value: s0 },
        { k: 'chk', id: 'rev', label: 'Opačným směrem', value: r0 },
        { k: 'note', id: 'n', value: 'Menší číslo = rychlejší otáčení. Model se při úpravě rovnou otáčí.' }],
      onChange: () => { const v = dlg.get('sec'); if (isFinite(v) && v > 0) settings.rTurnSec = Math.max(2, Math.min(300, v)); settings.rTurnRev = !!dlg.get('rev'); rTurn = true; requestRender(); } });
      rTurn = true; requestRender();
    },
    ok() { saveSettings(); endCmd(true); renderRibbon(); return null; },
    cleanup(applied) { if (!applied) { settings.rTurnSec = s0; settings.rTurnRev = r0; rTurn = on0; } renderRibbon(); }
  };
  beginCmd(c); c.init();
}
const R_SWATCH = [['#f4f4f2', 'Bílá'], ['#1d1e20', 'Černá'], ['#8a8f96', 'Šedá'], ['#c4c8cc', 'Stříbrná'], ['#d32f2f', 'Červená'], ['#f57c00', 'Oranžová'],
  ['#fbc02d', 'Žlutá'], ['#2e9d4f', 'Zelená'], ['#0097a7', 'Tyrkysová'], ['#1e63c4', 'Modrá'], ['#7b3fb5', 'Fialová'], ['#e75a9a', 'Růžová'],
  ['#7a5233', 'Hnědá'], ['#d8c3a0', 'Béžová'], ['#c9a227', 'Zlatá']];
const R_FIN = {
  pla: { label: 'Matný plast (PLA)', r: 0.62 },
  petg: { label: 'Lesklý plast (PETG)', r: 0.22, cc: 0.7, ccr: 0.12 },
  silk: { label: 'Hedvábný plast', r: 0.3, mt: 0.45 },
  metal: { label: 'Kov', r: 0.28, mt: 1 },
  tpu: { label: 'Pryž (TPU)', r: 0.9 },
  clear: { label: 'Průhledný', r: 0.08, cc: 1, ccr: 0.05, clear: true }
};
const R_LIGHTS = {
  /* key: colour, strength, height (°); rim: the light from behind that draws the outline of the model against the background */
  studio: { label: 'Studio', room: 0x5d626a, key: [0xffffff, 1.85, 42], rim: [0xffffff, 1.3], fill: 0.12, hemi: 0.08, env: 0.42, shadow: 0.42, panels: [[0, 75, 3.2, 2.2], [0, 35, 5, 2], [150, 25, 2.2, 1.4], [250, 20, 1.2, 1.2]] },
  soft: { label: 'Měkké', room: 0x9da2a9, key: [0xffffff, 1.2, 62], rim: [0xffffff, 0.8], fill: 0.24, hemi: 0.22, env: 0.6, shadow: 0.3, panels: [[0, 85, 3, 4], [0, 40, 2, 2.4], [180, 40, 2, 2.4]] },
  contrast: { label: 'Kontrastní', room: 0x1e2023, key: [0xffffff, 2.4, 30], rim: [0xffffff, 2], fill: 0.05, hemi: 0.04, env: 0.45, shadow: 0.55, panels: [[0, 30, 6, 1.6], [170, 15, 2.5, 1.2]] },
  warm: { label: 'Teplé (západ slunce)', room: 0x3d4a5e, key: [0xffc58a, 2.7, 20], rim: [0x9db8e8, 1.7], fill: 0.12, hemi: 0.12, env: 0.6, shadow: 0.45, panels: [[0, 18, 5, 2.2, 0xffc58a], [180, 60, 1.2, 3, 0x9db8e8]] }
};
const R_BG = [['auto', 'Automatické (podle barvy modelu)'], ['light', 'Světlé'], ['grey', 'Šedé'], ['white', 'Bílé'], ['dark', 'Tmavé'], ['none', 'Žádné (průhledné)']];
const R_BG_GRAD = { light: ['#f5f6f8', '#cbd0d7'], grey: ['#8c95a1', '#474e58'], dark: ['#3b4048', '#111316'] };
const R_OUTLINE = [['none', 'Bez obrysu'], ['thin', 'Tenký'], ['bold', 'Výrazný']];
/* Automatické pozadí: a light model goes on a grey ground, a dark or strongly coloured one on a light ground */
function rModelLum() {
  let t = 0, n = 0;
  for (const b of cur.bodies) { if (!isVis(b.id) || !bodiesVisible()) continue; const c = linCol(bodyLook(b.id).c); t += 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; n++; }
  return n ? t / n : 0.5;
}
const rBgKind = S => (S.bg === 'auto' || !S.bg ? (rModelLum() > 0.3 ? 'grey' : 'light') : S.bg);
const R_DEF_BODY = { c: '#b3b9c2', m: 'pla' };
const rColorName = c => { const h = String(c).toLowerCase(), s = R_SWATCH.find(x => x[0] === h); return s ? s[1] : h === R_DEF_BODY.c ? 'Šedá' : h; };
function ensureLooks() {
  if (!doc.looks || typeof doc.looks !== 'object') doc.looks = {};
  const L = doc.looks; if (!L.b) L.b = {}; if (!Array.isArray(L.f)) L.f = []; if (!L.s) L.s = {};
  return L;
}
const rs = () => Object.assign({ bg: 'auto', light: 'studio', rot: 30, exp: 100, shadow: true, edges: false, outline: 'none' }, (doc.looks && doc.looks.s) || {});
const bodyLook = id => Object.assign({}, R_DEF_BODY, (doc.looks && doc.looks.b && doc.looks.b[id]) || {});
const linCol = c => new THREE.Color(c).convertSRGBToLinear();
function makeRMat(L, front) {
  const F = R_FIN[L.m] || R_FIN.pla, P = R_LIGHTS[rs().light] || R_LIGHTS.studio;
  const m = new THREE.MeshPhysicalMaterial({ color: linCol(L.c), roughness: F.r, metalness: F.mt || 0, clearcoat: F.cc || 0, clearcoatRoughness: F.ccr || 0.1,
    side: THREE.DoubleSide, envMapIntensity: P.env, polygonOffset: true, polygonOffsetFactor: front ? -1 : 1, polygonOffsetUnits: front ? -1 : 1 });
  m.shadowSide = THREE.BackSide; /* closed bodies: the back faces cast the shadow, so the lit faces carry no stripes */
  if (F.clear) { m.transparent = true; m.opacity = 0.45; m.depthWrite = false; }
  return m;
}
let rRim = null, rSpin = 0, rR = 20, rEnv = null, rEnvKey = '', rSun = null, rGround = null, rFaces = null, rFaceKey = '', rBgTex = null, rBgKey = '', rQuiet = false;
const rPolyIds = new WeakMap(); let rPolyN = 0;
const rPolyId = p => { if (!rPolyIds.has(p)) rPolyIds.set(p, ++rPolyN); return rPolyIds.get(p); };
/* the surroundings the materials reflect: a room with soft light panels (made once per light set-up, turned with the light) */
function rMakeEnv(P, rot) {
  const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene();
  es.add(new THREE.Mesh(new THREE.BoxGeometry(10, 10, 10), new THREE.MeshBasicMaterial({ color: P.room, side: THREE.BackSide })));
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(P.room).multiplyScalar(0.55) })); fl.position.z = -4.9; es.add(fl);
  for (const [az, el, size, it, col] of P.panels) {
    const a = (az + rot - 161) * D2R, e = el * D2R, m = new THREE.Mesh(new THREE.PlaneGeometry(size, size * 0.7), new THREE.MeshBasicMaterial({ color: new THREE.Color(col || 0xffffff).multiplyScalar(it), side: THREE.DoubleSide }));
    m.position.set(4.5 * Math.cos(e) * Math.cos(a), 4.5 * Math.cos(e) * Math.sin(a), 4.5 * Math.sin(e)); m.lookAt(0, 0, 0); es.add(m);
  }
  const rt = pm.fromScene(es, 0.04); pm.dispose();
  es.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  return rt.texture;
}
function rGradient(top, bottom) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
  const g = cv.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(1, bottom);
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  /* a soft vignette: the corners a little darker, so the eye stays on the model */
  const vg = g.createRadialGradient(128, 118, 40, 128, 128, 190); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.16)');
  g.fillStyle = vg; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; return t;
}
function setRenderMode(on) {
  if (on === renderOn) return;
  renderOn = on;
  if (on) {
    if (!rSun) {
      rSun = new THREE.DirectionalLight(0xffffff, 1.6); rSun.castShadow = true;
      rSun.shadow.mapSize.set(2048, 2048); rSun.shadow.bias = -0.0004; rSun.shadow.normalBias = 0.02; rSun.shadow.radius = 4;
      rGround = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ opacity: 0.3 })); rGround.receiveShadow = true; noRay(rGround);
      rFaces = new THREE.Group();
      rRim = new THREE.DirectionalLight(0xffffff, 1.2);
    }
    renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.needsUpdate = true;
    scene.add(rSun, rSun.target, rGround, rFaces, rRim, rRim.target);
    if (faceMode) setFaceMode(false);
  } else {
    scene.remove(rSun, rSun.target, rGround, rFaces, rRim, rRim.target); clearGroup(rFaces); rFaceKey = '';
    renderer.outputEncoding = THREE.LinearEncoding; renderer.toneMapping = THREE.NoToneMapping; renderer.toneMappingExposure = 1; renderer.shadowMap.enabled = false;
    scene.environment = null; scene.background = null; hemi.intensity = 0.75; sun.intensity = 0.8;
    rTurn = false; controls.autoRotate = false;
    G.grid.visible = settings.grid && !sk; G.sketches.visible = true; G.origin.visible = doc.vis.__origin !== false; faceGroup.visible = true;
    for (const e of meshes.values()) { if (e.rmat) { e.rmat.dispose(); e.rmat = null; e.rkey = ''; } }
  }
  vp.classList.toggle('rendering', on);
  styleBodies(); renderBrowser(); requestRender();
}
/* the scene follows doc.looks.s; called whenever the bodies are styled in the render view */
function renderSceneSync() {
  const S = rs(), P = R_LIGHTS[S.light] || R_LIGHTS.studio, rot = Number(S.rot) || 0;
  const ek = S.light + ':' + Math.round(rot);
  if (ek !== rEnvKey) { if (rEnv) rEnv.dispose(); rEnv = rMakeEnv(P, rot); rEnvKey = ek; }
  scene.environment = rEnv;
  const bgk = rBgKind(S);
  if (bgk !== rBgKey) {
    if (rBgTex) { rBgTex.dispose(); rBgTex = null; }
    if (R_BG_GRAD[bgk]) rBgTex = rGradient(...R_BG_GRAD[bgk]);
    rBgKey = bgk;
  }
  scene.background = bgk === 'white' ? new THREE.Color(0xffffff) : rBgTex;
  renderer.toneMappingExposure = Math.max(0.2, (Number(S.exp) || 100) / 100);
  hemi.intensity = P.hemi; sun.intensity = P.fill;
  rSun.color.set(P.key[0]); rSun.intensity = P.key[1];
  /* key light and shadow fitted round the visible bodies */
  const box = new THREE.Box3();
  for (const e of meshes.values()) { if (!e.mesh.visible) continue; e.mesh.geometry.computeBoundingBox(); box.union(e.mesh.geometry.boundingBox); }
  if (box.isEmpty()) box.set(new V3(-20, -20, 0), new V3(20, 20, 20));
  const sp = box.getBoundingSphere(new THREE.Sphere()), R = Math.max(sp.radius, 5), a = (rot + rSpin) * D2R, el = P.key[2] * D2R; rR = R;
  /* the key light from the side (30° = from the left of the usual view), so the faces of the model differ in light */
  const az = a - 161 * D2R, d = new V3(Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el));
  rSun.position.copy(sp.center).addScaledVector(d, R * 4); rSun.target.position.copy(sp.center); rSun.target.updateMatrixWorld();
  const ra = az + 165 * D2R, re = 28 * D2R;
  rRim.color.set(P.rim[0]); rRim.intensity = P.rim[1];
  rRim.position.copy(sp.center).add(new V3(Math.cos(re) * Math.cos(ra), Math.cos(re) * Math.sin(ra), Math.sin(re)).multiplyScalar(R * 4)); rRim.target.position.copy(sp.center); rRim.target.updateMatrixWorld();

  rSun.shadow.normalBias = R * 0.005; rSun.shadow.bias = -0.001;
  const ext = R * 1.4 / Math.max(0.25, Math.sin(el)), sc = rSun.shadow.camera; sc.left = sc.bottom = -ext; sc.right = sc.top = ext; sc.near = R * 0.5; sc.far = R * 4 + ext * 2; sc.updateProjectionMatrix();
  rSun.castShadow = !!S.shadow; rGround.visible = !!S.shadow; rGround.material.opacity = P.shadow;
  rGround.position.set(sp.center.x, sp.center.y, box.min.z - 0.02); rGround.scale.set(R * 12, R * 12, 1);
  syncRenderFaces();
}
function styleRenderBody(id, e) {
  const L = bodyLook(id), S = rs(), key = L.c + L.m + S.light;
  if (!e.rmat || e.rkey !== key) { if (e.rmat) e.rmat.dispose(); e.rmat = makeRMat(L); e.rkey = key; }
  e.mesh.material = e.rmat; e.mesh.castShadow = e.mesh.receiveShadow = true;
  const mark = !rQuiet && (sel.has(id) || (cmd && cmd.rtool && hoverBody === id));
  e.rmat.emissive.copy(mark ? (sel.has(id) ? tok.accent : tok['accent-hover']) : new THREE.Color(0)).multiplyScalar(mark ? (sel.has(id) ? 0.22 : 0.12) : 0);
  if (e.facets) e.facets.visible = false;
  e.edges.visible = !!S.edges; e.edges.material.color.copy(new THREE.Color(L.c).multiplyScalar(0.35)); e.edges.material.transparent = true; e.edges.material.opacity = 0.6;
}
/* the outline: the bodies drawn white on black into a mask, then a ring a few pixels wide round the mask laid over the
   picture (only the outer contour, so the model stands out from the background whatever their colours) */
let rMaskRT = null, rMaskMat = null, rOutQuad = null, rOutCam = null;
function rOutlinePx() { const S = rs(); return S.outline === 'bold' ? 4 : S.outline === 'thin' ? 2 : 0; }
function rOutlinePass(c, scale = 1) {
  const px = rOutlinePx() * scale; if (!px) return;
  const sz = renderer.getDrawingBufferSize(new THREE.Vector2());
  if (!rMaskRT) {
    rMaskRT = new THREE.WebGLRenderTarget(sz.x, sz.y); rMaskMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, toneMapped: false });
    rOutCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    rOutQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
      uniforms: { tMask: { value: null }, px: { value: new THREE.Vector2() }, r: { value: 2 }, color: { value: new THREE.Color() } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: 'uniform sampler2D tMask; uniform vec2 px; uniform float r; uniform vec3 color; varying vec2 vUv;' +
        'void main() { float c = texture2D(tMask, vUv).r, m = 0.0;' +
        ' for (int i = 0; i < 16; i++) { float a = float(i) * 0.3926991; vec2 d = vec2(cos(a), sin(a)) * px;' +
        '  m = max(m, texture2D(tMask, vUv + d * r).r); m = max(m, texture2D(tMask, vUv + d * r * 0.5).r); }' +
        ' float o = clamp(m - c, 0.0, 1.0); if (o <= 0.0) discard; gl_FragColor = vec4(color, o * 0.9); }' }));
    rOutQuad.frustumCulled = false;
  }
  if (rMaskRT.width !== sz.x || rMaskRT.height !== sz.y) rMaskRT.setSize(sz.x, sz.y);
  const bg = scene.background, env = scene.environment, gv = rGround.visible, hidden = [];
  for (const e of meshes.values()) if (e.edges.visible) { e.edges.visible = false; hidden.push(e.edges); }
  for (const o of [G.overlay, G.preview, transform]) if (o.visible) { o.visible = false; hidden.push(o); }
  scene.background = null; scene.environment = null; rGround.visible = false; scene.overrideMaterial = rMaskMat;
  const cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha(), sh = renderer.shadowMap.autoUpdate;
  renderer.shadowMap.autoUpdate = false;
  renderer.setRenderTarget(rMaskRT); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, c);
  renderer.setRenderTarget(null); renderer.setClearColor(cc, ca);
  scene.overrideMaterial = null; scene.background = bg; scene.environment = env; rGround.visible = gv; renderer.shadowMap.autoUpdate = sh;
  hidden.forEach(o => { o.visible = true; });
  const U = rOutQuad.material.uniforms; U.tMask.value = rMaskRT.texture; U.px.value.set(1 / sz.x, 1 / sz.y); U.r.value = px;
  U.color.value.set(rBgKind(rs()) === 'dark' ? 0xe4e8ee : 0x111418);
  const ac = renderer.autoClear; renderer.autoClear = false; renderer.render(rOutQuad, rOutCam); renderer.autoClear = ac;
}
/* a painted face: the face of that body that holds the stored point (its normal must match too) */
function rPointIn(P, p) {
  const n = P.n, ax = Math.abs(n[0]) > Math.abs(n[1]) ? (Math.abs(n[0]) > Math.abs(n[2]) ? 0 : 2) : (Math.abs(n[1]) > Math.abs(n[2]) ? 1 : 2);
  const u = (ax + 1) % 3, v = (ax + 2) % 3, V = P.v; let inside = false;
  for (let i = 0, j = V.length - 1; i < V.length; j = i++) {
    const a = V[i], b = V[j];
    if ((a[v] > p[v]) !== (b[v] > p[v]) && p[u] < (b[u] - a[u]) * (p[v] - a[v]) / (b[v] - a[v]) + a[u]) inside = !inside;
  }
  return inside;
}
function rResolveFace(fp) {
  const b = cur.bodies.find(x => x.id === fp.b); if (!b) return null;
  let best = -1, bd = 0.05;
  b.polys.forEach((P, i) => {
    if (K.vdot(P.n, fp.n) < 0.9) return;
    const d = Math.abs(K.vdot(P.n, fp.p) - P.w); if (d > bd || !rPointIn(P, fp.p)) return;
    best = i; bd = d;
  });
  if (best < 0) {
    /* the face moved (a height changed): the nearest parallel face that still holds the point seen along its normal */
    const bb = b.polys.reduce((m, P) => Math.max(m, ...P.v.map(v => Math.abs(v[0]) + Math.abs(v[1]) + Math.abs(v[2]))), 1);
    let bd2 = bb * 0.15;
    b.polys.forEach((P, i) => {
      if (K.vdot(P.n, fp.n) < 0.995) return;
      const d = K.vdot(P.n, fp.p) - P.w; if (Math.abs(d) > bd2) return;
      const q = [fp.p[0] - P.n[0] * d, fp.p[1] - P.n[1] * d, fp.p[2] - P.n[2] * d]; if (!rPointIn(P, q)) return;
      best = i; bd2 = Math.abs(d);
    });
    if (best < 0) return null;
    const P = b.polys[best], d = K.vdot(P.n, fp.p) - P.w;
    try { return faceAtPoly(b.id, b.polys, best, [fp.p[0] - P.n[0] * d, fp.p[1] - P.n[1] * d, fp.p[2] - P.n[2] * d]); } catch (e) { return null; }
  }
  try { return faceAtPoly(b.id, b.polys, best, fp.p); } catch (e) { return null; }
}
function syncRenderFaces() {
  const L = doc.looks && doc.looks.f || [], S = rs();
  const key = JSON.stringify(L) + S.light + '|' + cur.bodies.map(b => b.id + ':' + rPolyId(b.polys) + ':' + isVis(b.id) + ':' + bodyLook(b.id).m).join(',');
  if (key === rFaceKey) return; rFaceKey = key;
  clearGroup(rFaces);
  for (const fp of L) {
    if (!bodiesVisible() || !isVis(fp.b)) continue;
    const face = rResolveFace(fp); if (!face) continue;
    const m = meshFromPolys(facePolys(face), makeRMat({ c: fp.c, m: bodyLook(fp.b).m }, true));
    m.receiveShadow = true; noRay(m); rFaces.add(m);
  }
}
function renderFrame() {
  G.grid.visible = false; G.origin.visible = false; G.sketches.visible = false; G.planes.visible = false; faceGroup.visible = false;
  /* the turntable goes by the clock: one turn in rTurnSec() seconds, however fast the frames come */
  if (rTurn && (!cmd || cmd.rtool)) {
    const now = performance.now(), dt = rTurnT ? Math.min(0.5, (now - rTurnT) / 1000) : 0; rTurnT = now;
    controls.autoRotate = true; controls.autoRotateSpeed = (settings.rTurnRev ? -1 : 1) * 60 * dt * 60 / rTurnSec(); controls.update(); controls.autoRotate = false; requestRender();
  } else rTurnT = 0;
}
/* pick bodies by clicking: Ctrl (Cmd) adds or takes away */
function rPickBodies(c, e) {
  const h = hitBodies(e); if (!h) return false;
  const id = h.object.userData.bodyId, add = e.ctrlKey || e.metaKey || e.shiftKey;
  if (add) { if (c.targets.has(id)) c.targets.delete(id); else c.targets.add(id); } else c.targets = new Set([id]);
  sel = new Set(c.targets); renderBrowser(); return true;
}
function startPaintBody() {
  const L0 = JSON.stringify(ensureLooks());
  const first = () => [...c.targets][0];
  const c = {
    rtool: true, targets: new Set([...sel].filter(id => meshes.has(id))), looks: doc.looks,
    init() {
      const l = bodyLook(first());
      openDialog({ title: 'Barva tělesa', icon: 'rpaint', fields: [
        { k: 'sel', id: 'body', label: 'Tělesa' },
        { k: 'swatch', id: 'c', label: 'Barva', value: l.c },
        { k: 'opt', id: 'm', label: 'Materiál', options: Object.entries(R_FIN).map(([k, F]) => [k, F.label]), value: l.m },
        { k: 'btns', id: 'reset', label: '', options: [['reset', 'Výchozí vzhled']] },
        { k: 'chk', id: 'cad', label: 'Barvy i při modelování', value: settings.cadColors !== false },
        { k: 'note', id: 'n' }],
      onChange: id => { if (id === 'cad') { settings.cadColors = !!dlg.get('cad'); saveSettings(); styleBodies(); return; } this.apply(); }, onBtn: () => { for (const id of this.targets) delete doc.looks.b[id]; this.load(); styleBodies(); cmdTick(); } });
      this.update();
    },
    load() { const l = bodyLook(first()); dlg.set('c', l.c); dlg.set('m', l.m); },
    apply() { const v = { c: dlg.get('c'), m: dlg.get('m') }; for (const id of this.targets) doc.looks.b[id] = { ...v }; styleBodies(); },
    update() {
      const n = this.targets.size;
      dlg.set('body', { text: n ? (n === 1 ? bodyName(cur.bodies.find(b => b.id === first())) : plural(n, 'těleso', 'tělesa', 'těles')) : 'Klepněte na těleso', has: n > 0, active: true });
      dlg.set('n', n ? 'Další těleso přidáte klepnutím s klávesou Ctrl.' : 'Klepněte na těleso, které chcete obarvit (s Ctrl jich vyberete víc).');
      dlg.okEnabled(n > 0); setPrompt(n ? '' : 'Klepněte na těleso');
    },
    restored() { doc.looks = this.looks; styleBodies(); },
    onMove(e) { const h = hitBodies(e), id = h ? h.object.userData.bodyId : null; if (id !== hoverBody) { hoverBody = id; styleBodies(); } dom.style.cursor = id ? 'pointer' : ''; },
    onClick(e) { if (rPickBodies(this, e)) { this.load(); this.update(); styleBodies(); } },
    ok() { pushHist(); saveDoc(); endCmd(true); return null; },
    cleanup(applied) { if (!applied) { doc.looks = JSON.parse(L0); } hoverBody = null; sel = new Set(); renderBrowser(); updateInfo(); styleBodies(); }
  };
  beginCmd(c); c.init();
}
function startPaintFace() {
  const L0 = JSON.stringify(ensureLooks());
  const c = {
    rtool: true, looks: doc.looks, col: (doc.looks.f.length ? doc.looks.f[doc.looks.f.length - 1].c : '#d32f2f'), mode: 'paint',
    init() {
      openDialog({ title: 'Barva plochy', icon: 'rface', fields: [
        { k: 'seg', id: 'mode', label: 'Štětec', options: [['paint', 'Obarvit'], ['erase', 'Smazat barvu']], value: 'paint' },
        { k: 'swatch', id: 'c', label: 'Barva', value: this.col },
        { k: 'btns', id: 'all', label: '', options: [['all', 'Smazat barvy všech ploch']] },
        { k: 'note', id: 'n', value: 'Klepněte na plochy, které chcete obarvit. Plochu rozdělenou nástrojem Plochy → Rozdělit plochu obarvíte po částech – hodí se pro vícebarevný tisk.' }],
      onChange: id => { if (id === 'c') { this.col = dlg.get('c'); dlg.set('mode', 'paint'); this.mode = 'paint'; } if (id === 'mode') this.mode = dlg.get('mode'); },
      onBtn: () => { doc.looks.f.splice(0); styleBodies(); cmdTick(); } });
      setPrompt('Klepněte na plochu');
    },
    restored() { doc.looks = this.looks; dlg.set('c', this.col); dlg.set('mode', this.mode); styleBodies(); },
    faceUnder(e) { const h = hitBodies(e); if (!h) return null; const f = faceAtHit(h); if (!f) return null; const { poly } = polyOfHit(h); return { f, p: h.point.toArray().map(x => Math.round(x * 1000) / 1000), n: poly.n.map(x => Math.round(x * 1e6) / 1e6) }; },
    onMove(e) {
      const u = this.faceUnder(e), k = u ? faceKey(u.f) : '';
      if (k === this.hoverK) return; this.hoverK = k; clearGroup(G.overlay);
      if (u) G.overlay.add(faceMesh(u.f, this.mode === 'erase' ? tok.danger : new THREE.Color(this.col), 0.45));
      dom.style.cursor = u ? 'pointer' : ''; requestRender();
    },
    onClick(e) {
      const u = this.faceUnder(e); if (!u) return;
      const k = faceKey(u.f), F = doc.looks.f;
      for (let i = F.length - 1; i >= 0; i--) { const r = rResolveFace(F[i]); if (r && faceKey(r) === k) F.splice(i, 1); }
      if (this.mode === 'paint') F.push({ b: u.f.bodyId, p: u.p, n: u.n, c: this.col });
      this.hoverK = null; clearGroup(G.overlay); styleBodies();
    },
    ok() { pushHist(); saveDoc(); endCmd(true); return null; },
    cleanup(applied) { if (!applied) doc.looks = JSON.parse(L0); styleBodies(); }
  };
  beginCmd(c); c.init();
}
function startRenderScene() {
  const L0 = JSON.stringify(ensureLooks()), S = rs();
  const c = {
    rtool: true, looks: doc.looks,
    init() {
      openDialog({ title: 'Prostředí', icon: 'rscene', fields: [
        { k: 'opt', id: 'bg', label: 'Pozadí', options: R_BG, value: S.bg },
        { k: 'opt', id: 'light', label: 'Osvětlení', options: Object.entries(R_LIGHTS).map(([k, P]) => [k, P.label]), value: S.light },
        { k: 'num', id: 'rot', label: 'Natočení světla', unit: '°', range: [0, 360, 5], value: S.rot },
        { k: 'num', id: 'exp', label: 'Jas', unit: '%', range: [40, 200, 5], value: S.exp },
        { k: 'chk', id: 'shadow', label: 'Stín pod modelem', value: S.shadow },
        { k: 'opt', id: 'outline', label: 'Obrys modelu', options: R_OUTLINE, value: S.outline },
        { k: 'chk', id: 'edges', label: 'Zvýraznit hrany', value: S.edges }],
      onChange: () => this.apply() });
    },
    apply() {
      const rot = dlg.get('rot'), exp = dlg.get('exp');
      doc.looks.s = { bg: dlg.get('bg'), light: dlg.get('light'), rot: isFinite(rot) ? ((rot % 360) + 360) % 360 : 30, exp: isFinite(exp) ? Math.max(20, Math.min(300, exp)) : 100, shadow: dlg.get('shadow'), edges: dlg.get('edges'), outline: dlg.get('outline') };
      styleBodies();
    },
    restored() { doc.looks = this.looks; this.apply(); },
    ok() { this.apply(); pushHist(); saveDoc(); endCmd(true); return null; },
    cleanup(applied) { if (!applied) doc.looks = JSON.parse(L0); styleBodies(); }
  };
  beginCmd(c); c.init();
}
const R_SIZES = [['view', 'Jako okno'], ['1920x1080', '1920 × 1080 (Full HD)'], ['1080x1080', '1080 × 1080 (čtverec)'], ['1080x1350', '1080 × 1350 (na výšku)'], ['3840x2160', '3840 × 2160 (4K)']];
function startRenderShot() {
  const c = {
    rtool: true,
    init() {
      openDialog({ title: 'Uložit obrázek', icon: 'rshot', fields: [
        { k: 'opt', id: 'size', label: 'Velikost', options: R_SIZES, value: settings.rShot || '1920x1080' },
        { k: 'note', id: 'n', value: 'Obrázek PNG z aktuálního pohledu, s vyhlazenými hranami. Pozadí, světlo a stín nastavíte v Prostředí (s pozadím Žádné bude obrázek průhledný).' }],
      onChange: () => {} });
      dlg.okLabel('Uložit');
    },
    ok() {
      const v = dlg.get('size'); settings.rShot = v; saveSettings();
      const [W, H] = v === 'view' ? [vp.clientWidth * 2, vp.clientHeight * 2] : v.split('x').map(Number);
      endCmd(true);
      rShot(W, H).then(blob => { if (blob) saveFile(fileBase() + '.png', blob, 'Obrázek uložen'); else toast('Obrázek se nepodařilo vytvořit.'); });
      return null;
    }
  };
  beginCmd(c); c.init();
}
/* ---------- Uložit video: the model turning round, as MP4 / WebM (MediaRecorder) or GIF (own encoder) ---------- */
const R_VSIZE = [['1080x1080', '1080 × 1080 (čtverec)'], ['1920x1080', '1920 × 1080 (Full HD)'], ['1080x1920', '1080 × 1920 (na výšku, Reels/TikTok)'], ['1280x720', '1280 × 720']];
const R_GSIZE = [['480x480', '480 × 480'], ['640x480', '640 × 480'], ['360x360', '360 × 360'], ['640x640', '640 × 640']];
const R_MOVES = [['turn', 'Jedna otáčka'], ['turn2', 'Dvě otáčky'], ['swing', 'Kývání ±30°']];
/* the MediaRecorder way, where WebCodecs are missing */
function rRecorderType() {
  if (typeof MediaRecorder === 'undefined' || !HTMLCanvasElement.prototype.captureStream) return null;
  for (const t of ['video/mp4;codecs=avc1.640028', 'video/mp4;codecs=avc1', 'video/mp4']) if (MediaRecorder.isTypeSupported(t)) return { type: t, ext: 'mp4', label: 'MP4' };
  for (const t of ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm']) if (MediaRecorder.isTypeSupported(t)) return { type: t, ext: 'webm', label: 'WebM' };
  return null;
}
function rVideoType() {
  if (typeof VideoEncoder !== 'undefined' && typeof VideoFrame !== 'undefined') return { type: 'video/mp4', ext: 'mp4', label: 'MP4', wc: true };
  if (typeof MediaRecorder === 'undefined' || !HTMLCanvasElement.prototype.captureStream) return null;
  for (const t of ['video/mp4;codecs=avc1.640028', 'video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/mp4']) if (MediaRecorder.isTypeSupported(t)) return { type: t, ext: 'mp4', label: 'MP4' };
  for (const t of ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm']) if (MediaRecorder.isTypeSupported(t)) return { type: t, ext: 'webm', label: 'WebM' };
  return null;
}
function startRenderVideo() {
  const vt = rVideoType(), st = settings.rVideo || {};
  const c = {
    rtool: true, fmt: vt ? (st.fmt || 'video') : 'gif',
    init() {
      openDialog({ title: 'Uložit video', icon: 'rvideo', fields: [
        { k: 'seg', id: 'fmt', label: 'Formát', options: [...(vt ? [['video', vt.label]] : []), ['gif', 'GIF']], value: this.fmt },
        { k: 'opt', id: 'size', label: 'Velikost', options: this.fmt === 'gif' ? R_GSIZE : R_VSIZE, value: this.fmt === 'gif' ? (st.gsize || '480x480') : (st.vsize || '1080x1080') },
        { k: 'opt', id: 'move', label: 'Pohyb', options: R_MOVES, value: st.move || 'turn' },
        { k: 'num', id: 'dur', label: 'Délka', unit: 's', range: [2, 20, 1], value: st.dur || 6 },
        { k: 'chk', id: 'rev', label: 'Otáčet opačně', value: !!st.rev },
        { k: 'note', id: 'n' }],
      onChange: id => { if (id === 'fmt') { this.fmt = dlg.get('fmt'); dlg.setOptions('size', this.fmt === 'gif' ? R_GSIZE : R_VSIZE, this.fmt === 'gif' ? (st.gsize || '480x480') : (st.vsize || '1080x1080')); } this.note(); } });
      dlg.okLabel('Vytvořit'); this.note();
    },
    note() {
      const gif = this.fmt === 'gif';
      dlg.set('n', (gif ? 'GIF se přehraje dokola všude (i v e-mailu a chatu), ale má jen 256 barev a větší soubor; vhodný do 640 px.' : `Video ${vt ? vt.label : ''} z aktuálního pohledu, 30 snímků za sekundu.`) + ' Světlo se otáčí s modelem jako na otočném stolku. Pozadí a světlo nastavíte v Prostředí.' + (!vt && !gif ? '' : !vt ? ' Tento prohlížeč video neumí nahrát, zbývá GIF.' : ''));
    },
    ok() {
      const v = { fmt: this.fmt, move: dlg.get('move'), dur: Math.max(2, Math.min(20, dlg.get('dur') || 6)), rev: !!dlg.get('rev') };
      if (this.fmt === 'gif') v.gsize = dlg.get('size'); else v.vsize = dlg.get('size');
      settings.rVideo = { ...st, ...v }; saveSettings();
      const [W, H] = dlg.get('size').split('x').map(Number);
      endCmd(true);
      rMakeVideo({ ...v, W, H, vt });
      return null;
    }
  };
  beginCmd(c); c.init();
}
/* the camera and the lights turned about the vertical axis through the view's target */
function rVideoRig(W, H) {
  const c0 = cam(), c = c0.clone();
  if (isOrtho) { const h = (c0.top - c0.bottom) / 2, mx = (c0.left + c0.right) / 2; c.left = mx - h * W / H; c.right = mx + h * W / H; }
  else c.aspect = W / H;
  c.updateProjectionMatrix();
  const tg = controls.target.clone(), off = c0.position.clone().sub(tg);
  return { c, at: deg => { const a = deg * D2R, o = off.clone().applyAxisAngle(new V3(0, 0, 1), a); c.position.copy(tg).add(o); c.up.set(0, 0, 1); c.lookAt(tg); rSpin = deg; } };
}
const rMoveDeg = (o, t) => (o.rev ? -1 : 1) * (o.move === 'swing' ? 30 * Math.sin(2 * Math.PI * t) : o.move === 'turn2' ? 720 * t : 360 * t);
async function rMakeVideo(o) {
  const busy = $('#busy'), pr = renderer.getPixelRatio(), vw = vp.clientWidth, vh = vp.clientHeight, hide = [G.overlay, G.preview, transform], was = hide.map(x => x.visible);
  let cancel = false;
  const show = t => { busy.innerHTML = ''; busy.append(document.createTextNode(t + ' ')); const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'Zrušit'; b.onclick = () => { cancel = true; }; busy.append(b); busy.hidden = false; };
  const rig = rVideoRig(o.W, o.H), wasTurn = rTurn; rTurn = false;
  const restore = () => {
    rSpin = 0; rTurn = wasTurn; hide.forEach((x, i) => { x.visible = was[i]; }); rQuiet = false;
    renderer.setPixelRatio(pr); if (vw && vh) renderer.setSize(vw, vh); busy.hidden = true; busy.textContent = '';
    styleBodies(); render();
  };
  rQuiet = true; styleBodies(); hide.forEach(x => { x.visible = false; });
  const frame = (deg, w, h, k = 1) => { rig.at(deg); renderSceneSync(); renderFrame(); renderer.render(scene, rig.c); rOutlinePass(rig.c, k * Math.max(1, Math.min(w, h) / 700)); };
  try {
    if (o.fmt === 'gif') {
      const fps = 20, n = Math.round(o.dur * fps), ss = 2, W = o.W, H = o.H;
      renderer.setPixelRatio(1); renderer.setSize(W * ss, H * ss, false);
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const g = cv.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      const grab = t => { frame(rMoveDeg(o, t), W, H, ss); g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.drawImage(dom, 0, 0, W * ss, H * ss, 0, 0, W, H); return g.getImageData(0, 0, W, H).data; };
      /* the palette from a few frames, then every frame mapped to it */
      show('Připravuji barvy GIF…'); await new Promise(r => setTimeout(r, 30));
      const samples = []; for (let k = 0; k < 8; k++) samples.push(grab(k / 8));
      const pal = gifPalette(samples), enc = gifEncoder(W, H, pal, Math.round(100 / fps));
      for (let i = 0; i < n; i++) {
        if (cancel) throw new Error('cancel');
        enc.frame(grab(i / n));
        if (i % 3 === 0) { show(`Vytvářím GIF… ${Math.round(100 * i / n)} %`); await new Promise(r => setTimeout(r, 0)); }
      }
      restore();
      saveFile(fileBase() + '.gif', new Blob([enc.end()], { type: 'image/gif' }), 'GIF uložen');
    } else if (o.vt.wc && await rAvcConfig(o.W, o.H, 30)) {
      const fps = 30, n = Math.round(o.dur * fps), W = o.W, H = o.H, cfg = await rAvcConfig(W, H, fps);
      renderer.setPixelRatio(1); renderer.setSize(W, H, false);
      const samples = []; let avcC = null, err = null;
      const ve = new VideoEncoder({ output: (ch, meta) => { if (meta && meta.decoderConfig && meta.decoderConfig.description) avcC = new Uint8Array(meta.decoderConfig.description instanceof ArrayBuffer ? meta.decoderConfig.description : meta.decoderConfig.description.buffer.slice(meta.decoderConfig.description.byteOffset, meta.decoderConfig.description.byteOffset + meta.decoderConfig.description.byteLength)); const d = new Uint8Array(ch.byteLength); ch.copyTo(d); samples.push({ data: d, key: ch.type === 'key' }); }, error: e => { err = e; } });
      ve.configure(cfg);
      for (let i = 0; i < n; i++) {
        if (cancel || err) break;
        frame(rMoveDeg(o, i / n), W, H);
        const vf = new VideoFrame(dom, { timestamp: Math.round(i * 1e6 / fps), duration: Math.round(1e6 / fps) });
        ve.encode(vf, { keyFrame: i % (fps * 2) === 0 }); vf.close();
        while (ve.encodeQueueSize > 4) await new Promise(r => setTimeout(r, 5));
        if (i % 3 === 0) { show(`Vytvářím video… ${Math.round(100 * i / n)} %`); await new Promise(r => setTimeout(r, 0)); }
      }
      if (!cancel && !err) await ve.flush();
      try { ve.close(); } catch (e) { /* closed already */ }
      restore();
      if (cancel) { toast('Vytváření zrušeno'); return; }
      if (err || !avcC || !samples.length) { toast('Video se nepodařilo vytvořit.'); return; }
      saveFile(fileBase() + '.mp4', new Blob([mp4Write(W, H, fps, avcC, samples)], { type: 'video/mp4' }), 'Video uloženo');
    } else {
      if (o.vt.wc) { const t = rRecorderType(); if (!t) throw new Error('novideo'); o.vt = t; }
      const fps = 30, n = Math.round(o.dur * fps), W = o.W, H = o.H;
      renderer.setPixelRatio(1); renderer.setSize(W, H, false);
      const stream = dom.captureStream(0), track = stream.getVideoTracks()[0];
      const rec = new MediaRecorder(stream, { mimeType: o.vt.type, videoBitsPerSecond: Math.max(4e6, Math.min(16e6, W * H * fps * 0.2)) }), chunks = [];
      rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
      const done = new Promise(r => { rec.onstop = r; });
      /* each frame is drawn while the recorder is paused and then recorded for exactly one frame's time,
         so the video keeps its length even where drawing a frame takes longer than that */
      rec.start(); rec.pause();
      for (let i = 0; i <= n; i++) {
        if (cancel) break;
        frame(rMoveDeg(o, i / n), W, H);
        rec.resume(); if (track.requestFrame) track.requestFrame();
        const t1 = performance.now(); await new Promise(r => setTimeout(r, 1000 / fps));
        while (performance.now() - t1 < 1000 / fps - 1) await new Promise(r => setTimeout(r, 1));
        rec.pause();
        if (i % 5 === 0) show(`Nahrávám video… ${Math.round(100 * i / n)} %`);
      }
      rec.resume();
      rec.stop(); await done; track.stop();
      restore();
      if (cancel) { toast('Nahrávání zrušeno'); return; }
      const blob = new Blob(chunks, { type: o.vt.type.split(';')[0] });
      if (!blob.size) { toast('Video se nepodařilo nahrát.'); return; }
      saveFile(fileBase() + '.' + o.vt.ext, blob, 'Video uloženo');
    }
  } catch (e) {
    restore();
    toast(e && e.message === 'cancel' ? 'Vytváření zrušeno' : 'Video se nepodařilo vytvořit.');
  }
}
/* MP4 by WebCodecs: every frame gets its exact time, so the video has the right length however long drawing takes.
   A small writer puts the H.264 frames into an MP4 file (ftyp, mdat, moov). */
async function rAvcConfig(W, H, fps) {
  if (typeof VideoEncoder === 'undefined') return null;
  for (const codec of ['avc1.640028', 'avc1.4d0028', 'avc1.640033', 'avc1.42001f']) {
    const cfg = { codec, width: W, height: H, bitrate: Math.max(4e6, Math.min(16e6, W * H * fps * 0.2)), framerate: fps, avc: { format: 'avc' } };
    try { const r = await VideoEncoder.isConfigSupported(cfg); if (r && r.supported) return cfg; } catch (e) { /* try the next */ }
  }
  return null;
}
function mp4Write(W, H, fps, avcC, samples) {
  const enc = new TextEncoder(), u32 = v => [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255], u16 = v => [(v >> 8) & 255, v & 255];
  const box = (type, ...parts) => { const body = parts.flatMap(p => (p instanceof Uint8Array ? [...p] : p)); return [...u32(body.length + 8), ...enc.encode(type), ...body]; };
  const full = (type, v, f, ...parts) => box(type, [v, (f >> 16) & 255, (f >> 8) & 255, f & 255], ...parts);
  const ts = fps * 100, n = samples.length, dur = n * 100, ms = Math.round(n * 1000 / fps);
  const matrix = [...u32(0x10000), ...u32(0), ...u32(0), ...u32(0), ...u32(0x10000), ...u32(0), ...u32(0), ...u32(0), ...u32(0x40000000)];
  const ftyp = box('ftyp', enc.encode('isom'), u32(512), enc.encode('isomiso2avc1mp41'));
  const dataLen = samples.reduce((t, s) => t + s.data.length, 0), mdatHead = u32(dataLen + 8).concat([...enc.encode('mdat')]);
  const mdatStart = ftyp.length + 8;
  const avc1 = box('avc1', [0, 0, 0, 0, 0, 0], u16(1), new Array(16).fill(0), u16(W), u16(H), u32(0x480000), u32(0x480000), u32(0), u16(1), new Array(32).fill(0), u16(0x18), u16(0xffff), box('avcC', avcC));
  const keys = []; samples.forEach((s, i) => { if (s.key) keys.push(i + 1); });
  const stbl = box('stbl', full('stsd', 0, 0, u32(1), avc1), full('stts', 0, 0, u32(1), u32(n), u32(100)), full('stss', 0, 0, u32(keys.length), ...keys.map(u32)),
    full('stsc', 0, 0, u32(1), u32(1), u32(n), u32(1)), full('stsz', 0, 0, u32(0), u32(n), ...samples.map(s => u32(s.data.length))), full('stco', 0, 0, u32(1), u32(mdatStart)));
  const minf = box('minf', full('vmhd', 0, 1, [0, 0, 0, 0, 0, 0, 0, 0]), box('dinf', full('dref', 0, 0, u32(1), full('url ', 0, 1))), stbl);
  const mdia = box('mdia', full('mdhd', 0, 0, u32(0), u32(0), u32(ts), u32(dur), u16(0x55c4), u16(0)), full('hdlr', 0, 0, u32(0), enc.encode('vide'), u32(0), u32(0), u32(0), enc.encode('SkicaCAD\0')), minf);
  const trak = box('trak', full('tkhd', 0, 3, u32(0), u32(0), u32(1), u32(0), u32(ms), u32(0), u32(0), u16(0), u16(0), u16(0), u16(0), matrix, u32(W << 16), u32(H << 16)), mdia);
  const moov = box('moov', full('mvhd', 0, 0, u32(0), u32(0), u32(1000), u32(ms), u32(0x10000), u16(0x100), new Array(10).fill(0), matrix, new Array(24).fill(0), u32(2)), trak);
  const out = new Uint8Array(ftyp.length + 8 + dataLen + moov.length); let o = 0;
  out.set(ftyp, o); o += ftyp.length; out.set(mdatHead, o); o += 8;
  for (const s of samples) { out.set(s.data, o); o += s.data.length; }
  out.set(moov, o);
  return out;
}
/* GIF: a 256-colour palette by median cut over sampled pixels, ordered dithering, LZW */
function gifPalette(frames) {
  const px = [];
  for (const d of frames) for (let i = 0; i < d.length; i += 4 * 7) px.push([d[i], d[i + 1], d[i + 2]]);
  let boxes = [px];
  while (boxes.length < 255) { /* index 255 stays free: it marks unchanged (transparent) pixels */
    let bi = -1, best = -1, ch = 0;
    boxes.forEach((b, k) => {
      if (b.length < 2) return;
      for (let c = 0; c < 3; c++) { let lo = 255, hi = 0; for (const p of b) { if (p[c] < lo) lo = p[c]; if (p[c] > hi) hi = p[c]; } const r = (hi - lo) * Math.sqrt(b.length); if (r > best) { best = r; bi = k; ch = c; } }
    });
    if (bi < 0 || best <= 0) break;
    const b = boxes[bi].sort((p, q) => p[ch] - q[ch]), m = b.length >> 1;
    boxes.splice(bi, 1, b.slice(0, m), b.slice(m));
  }
  const pal = new Uint8Array(768);
  boxes.forEach((b, k) => { const s = [0, 0, 0]; for (const p of b) { s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; } for (let c = 0; c < 3; c++) pal[3 * k + c] = Math.round(s[c] / Math.max(1, b.length)); });
  return pal;
}
function gifEncoder(W, H, pal, delay) {
  const out = []; let len = 0;
  const put = a => { out.push(a instanceof Uint8Array ? a : new Uint8Array(a)); len += a.length; };
  const w16 = v => [v & 255, (v >> 8) & 255];
  put([71, 73, 70, 56, 57, 97, ...w16(W), ...w16(H), 0xF7, 0, 0]); put(pal);
  put([0x21, 0xFF, 11, 78, 69, 84, 83, 67, 65, 80, 69, 50, 46, 48, 3, 1, 0, 0, 0]); /* NETSCAPE2.0: play for ever */
  const near = new Int16Array(32768).fill(-1);
  const look = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3); let v = near[k];
    if (v < 0) { let bd = 1e9; const R = (r & 0xF8) | 4, G = (g & 0xF8) | 4, B = (b & 0xF8) | 4; for (let i = 0; i < 255; i++) { const dr = pal[3 * i] - R, dg = pal[3 * i + 1] - G, db = pal[3 * i + 2] - B, d = 2 * dr * dr + 4 * dg * dg + 3 * db * db; if (d < bd) { bd = d; v = i; } } near[k] = v; }
    return v;
  };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  /* pixels that stay as they were in the frame before (the background) are left transparent: much smaller files */
  const idx = new Uint8Array(W * H), prev = new Int16Array(W * H).fill(-1);
  return {
    frame(d) {
      for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
        const o = (BAY[((y & 3) << 2) | (x & 3)] - 7.5) * 1.1, q = 4 * i;
        const cl = v => (v < 0 ? 0 : v > 255 ? 255 : v);
        const k = look(cl(d[q] + o) | 0, cl(d[q + 1] + o) | 0, cl(d[q + 2] + o) | 0);
        if (k === prev[i]) idx[i] = 255; else { idx[i] = k; prev[i] = k; }
      }
      put([0x21, 0xF9, 4, 0x05, ...w16(delay), 255, 0]); put([0x2C, 0, 0, 0, 0, ...w16(W), ...w16(H), 0]);
      put(gifLzw(idx, 8));
    },
    end() { put([0x3B]); const a = new Uint8Array(len); let o = 0; for (const b of out) { a.set(b, o); o += b.length; } return a; }
  };
}
function gifLzw(px, minSize) {
  const clear = 1 << minSize, eoi = clear + 1, bytes = []; let cur = 0, nb = 0, size = minSize + 1, next = eoi + 1;
  const tab = new Map();
  const emit = code => { cur |= code << nb; nb += size; while (nb >= 8) { bytes.push(cur & 255); cur >>>= 8; nb -= 8; } };
  emit(clear);
  let pre = px[0];
  for (let i = 1; i < px.length; i++) {
    const k = px[i], key = (pre << 8) | k, hit = tab.get(key);
    if (hit !== undefined) { pre = hit; continue; }
    emit(pre);
    if (next < 4096) { tab.set(key, next++); if (next > (1 << size) && size < 12) size++; }
    else { emit(clear); tab.clear(); size = minSize + 1; next = eoi + 1; }
    pre = k;
  }
  emit(pre); if (next === (1 << size) && size < 12) size++; emit(eoi); if (nb > 0) bytes.push(cur & 255);
  const out = [minSize];
  for (let i = 0; i < bytes.length; i += 255) { const n = Math.min(255, bytes.length - i); out.push(n); for (let j = 0; j < n; j++) out.push(bytes[i + j]); }
  out.push(0);
  return new Uint8Array(out);
}
/* the picture: rendered twice as large and scaled down (smooth edges), the camera keeping the view's height */
function rShot(W, H) {
  const gl = renderer.getContext(), maxS = Math.min(gl.getParameter(gl.MAX_RENDERBUFFER_SIZE), gl.getParameter(gl.MAX_VIEWPORT_DIMS)[0], 8192);
  let k = Math.min(1, maxS / Math.max(W, H)); W = Math.round(W * k); H = Math.round(H * k);
  const ss = Math.max(1, Math.min(2, Math.floor(maxS / Math.max(W, H))));
  const c0 = cam(); let c;
  if (isOrtho) { c = c0.clone(); const h = (c0.top - c0.bottom) / 2, mx = (c0.left + c0.right) / 2; c.left = mx - h * W / H; c.right = mx + h * W / H; c.updateProjectionMatrix(); }
  else { c = c0.clone(); c.aspect = W / H; c.updateProjectionMatrix(); }
  const pr = renderer.getPixelRatio(), vw = vp.clientWidth, vh = vp.clientHeight, hide = [G.overlay, G.preview, transform], was = hide.map(o => o.visible);
  let cv = null;
  try {
    rQuiet = true; styleBodies(); renderSceneSync(); renderFrame();
    hide.forEach(o => { o.visible = false; });
    renderer.setPixelRatio(1); renderer.setSize(W * ss, H * ss, false);
    renderer.render(scene, c); rOutlinePass(c, ss * Math.max(1, Math.min(W, H) / 700));
    cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(dom, 0, 0, W * ss, H * ss, 0, 0, W, H);
  } catch (e) { cv = null; }
  finally {
    hide.forEach((o, i) => { o.visible = was[i]; }); rQuiet = false;
    renderer.setPixelRatio(pr); if (vw && vh) renderer.setSize(vw, vh);
    styleBodies(); render();
  }
  return cv ? new Promise(res => cv.toBlob(b => res(b), 'image/png')) : Promise.resolve(null);
}

if (window.__KOTA_TEST__) window.__kota = { scene, renderer, render, G, controls, cam,  K, rShot, styleBodies, rMakeVideo, rVideoType, gifEncoder, gifPalette, rResolveFace, setRenderMode, get renderOn() { return renderOn; }, get cmd() { return cmd; }, viewTo, startSplitFace, startFaceEdit, threeMfBytes, transform, get idbOk() { return idbOk; }, setFaceMode, faceAtHit, faceToSketch, startPressFace, get selFace() { return selFace; }, set selFace(v) { selFace = v; }, exportZip, exportTris, fileBase, selectAll, startCenter, copySel, pasteClip, duplicateSel, get clip() { return clip; }, sketchHandleAt, startScale, startThread, cylinderAt, startRotate, importFile, startPattern, startMirror, startRevolve, get blobs() { return blobs; }, runCommand, editFeature, okCmd, endCmd, enterSketch, finishSketch, bodyClick, moveMarker, deleteFeature, undo, redo, exportMesh, loadDoc, exampleDoc, emptyDoc, setSketchTool, libList, showStart, makeThumb, libThumb, transform, persp, toPx, startMove, alignDesc,
  cmdSnap, openManual, get doc() { return doc; }, get cur() { return cur; }, get cmd() { return cmd; }, get sk() { return sk; }, get dlg() { return dlg; }, get sel() { return sel; }, meshes, chainsFor };
})();



