/* Macororó 16|17 — interactions (no dependencies) */

const IMG = (n) => `assets/img/${n}.webp`;
const CFG = Object.assign(
  { whatsapp: "", supabaseUrl: "", supabaseAnonKey: "", instagram: "grupo.macororo" },
  window.MACORORO_CONFIG || {}
);

/* ------------------------------------------------------------------
   Content
   ------------------------------------------------------------------ */
const ROOMS = [
  { id: "suite", name: "Suite", img: "suite-noche", real: "real-dormitorio",
    desc: "Piso de madera, ventana panorámica y luz cálida. Al caer la noche, la ciudad se enciende del otro lado del vidrio." },
  { id: "balcon", name: "Balcón", img: "real-balcon", contain: true,
    desc: "Baranda de vidrio y la ciudad abierta hasta el horizonte. El rincón para el primer café del día." },
  { id: "living", name: "Living", img: "living", real: "real-living",
    desc: "Ventanales de piso a techo en dos frentes. La luz de la mañana entra de lado y recorre todo el ambiente." },
  { id: "bano", name: "Baño", img: "bano",
    desc: "Porcelanato de gran formato y mesada en piedra natural. Foto real del departamento a estrenar." },
  { id: "comedor", name: "Comedor", img: "render-1d",
    desc: "Integrado al living y pensado para recibir, con la ciudad como telón de fondo." },
  { id: "cocina", name: "Cocina", img: "cocina", real: "real-cocina",
    desc: "Isla en granito negro y conexión directa al área social. Cocinar también es parte de la reunión." },
];
// Tab order inside the viewer (walk-through order rather than plan order)
const ROOM_ORDER = ["living", "comedor", "cocina", "suite", "bano", "balcon"];

const AMENITIES = [
  { id: "piscina", name: "Piscina climatizada", img: "piscina-climatizada",
    desc: "Un carril largo bajo luz natural, muros de mármol iluminado y solárium." },
  { id: "panoramica", name: "Piscina panorámica", img: "piscina-noche",
    desc: "Al caer el sol el agua se ilumina y el skyline cruceño aparece en el horizonte." },
  { id: "spa", name: "Spa & chimenea", img: "spa",
    desc: "Madera, fuego y agua: un lounge para desconectarse sin salir de casa." },
  { id: "gimnasio", name: "Gimnasio", img: "gimnasio",
    desc: "Equipamiento completo frente a ventanales y vegetación." },
  { id: "lounge", name: "Lounge de agua", img: "lounge",
    desc: "Espejo de agua con cascada, rodeado de sillones para leer o conversar." },
  { id: "salon", name: "Salón social", img: "salon-social",
    desc: "Mesa para doce, cocina equipada y barra. Las celebraciones se quedan en casa." },
  { id: "kids", name: "Kids club", img: "kids",
    desc: "Un mundo propio para los más chicos, con luz natural y salida al jardín." },
];

const REAL = [
  { id: "fachada", name: "Llegada", img: "real-fachada", contain: true, desc: "La entrada sobre Av. Beni, hoy." },
  { id: "living", name: "Living", img: "real-living", contain: true, desc: "Porcelanato pulido y ventanales de piso a techo." },
  { id: "cocina", name: "Cocina", img: "real-cocina", contain: true, desc: "Isla en granito negro, lista para estrenar." },
  { id: "dormitorio", name: "Dormitorio", img: "real-dormitorio", contain: true, desc: "Piso de madera y ventana amplia." },
  { id: "balcon", name: "Balcón", img: "real-balcon", contain: true, desc: "Baranda de vidrio con vista a la ciudad." },
  { id: "vista", name: "Vista", img: "real-vista", contain: true, desc: "La ciudad verde, desde lo alto." },
  { id: "lobby", name: "Lobby", img: "real-lobby", contain: true, desc: "Hall de ingreso con revestimientos en madera y mármol." },
  { id: "acceso", name: "Acceso", img: "real-acceso", contain: true, desc: "El ingreso peatonal, entre jardines y árboles maduros." },
];

const SETS = {
  residencias: { items: ROOMS, order: ROOM_ORDER, kicker: (i) => `Piso 24 · ${i.name}`, crumb: "Residencias · Piso 24", map: true },
  amenidades: { items: AMENITIES, kicker: () => "Amenidades · Macororó 16|17", crumb: "Amenidades", map: false },
  real: { items: REAL, kicker: () => "Foto real · A estrenar", crumb: "Recorrido real", map: false },
};

/* ------------------------------------------------------------------
   Helpers
   ------------------------------------------------------------------ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, attrs = {}, html = "") => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "style" && typeof v === "object") Object.assign(n.style, v);
    else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v);
  }
  if (html) n.innerHTML = html;
  return n;
};
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Overlay stack: Esc closes the top-most layer, body scroll is locked while any is open */
const layers = [];
function pushLayer(node, onClose) {
  layers.push({ node, onClose, ret: document.activeElement });
  document.body.classList.add("is-locked");
}
function popLayer(node) {
  const i = layers.findIndex((l) => l.node === node);
  if (i < 0) return;
  const [l] = layers.splice(i, 1);
  if (!layers.length) document.body.classList.remove("is-locked");
  if (l.ret && l.ret.focus) l.ret.focus({ preventScroll: true });
}
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && layers.length) { e.preventDefault(); layers[layers.length - 1].onClose(); }
});

/* ------------------------------------------------------------------
   Schematic plan (chooser + "Estás aquí" mini map)
   ------------------------------------------------------------------ */
function buildSchematic(host, onPick) {
  host.innerHTML = "";
  for (const r of ROOMS) {
    const b = el("button", {
      type: "button", class: `room room--${r.id}`, "data-room": r.id,
      style: { gridArea: r.id, "--img": `url(${IMG(r.img)})` },
      "aria-label": `Abrir ${r.name}`,
    }, `<span>${r.name}</span>`);
    b.style.setProperty("--img", `url(${IMG(r.img)})`);
    b.addEventListener("click", () => onPick(r.id));
    host.append(b);
  }
}
buildSchematic($('[data-schematic="chooser"]'), (id) => scrollToRoom(id));
buildSchematic($('[data-schematic="mini"]'), (id) => { closeViewer(); scrollToRoom(id); });
buildSchematic($('[data-schematic="tour"]'), (id) => scrollToRoom(id));

/* ------------------------------------------------------------------
   Amenity grid + real strip
   ------------------------------------------------------------------ */
const amGrid = $("[data-amenity-grid]");
AMENITIES.forEach((a, i) => {
  const b = el("button", { type: "button", class: "am reveal", "aria-label": `Ver ${a.name} en pantalla completa` },
    `<img src="${IMG(a.img)}" alt="" loading="lazy" />
     <div class="am__meta"><div><span class="am__idx">${String(i + 1).padStart(2, "0")} / ${String(AMENITIES.length).padStart(2, "0")}</span>
     <p class="am__name">${a.name}</p></div><span class="am__go" aria-hidden="true">→</span></div>`);
  b.addEventListener("click", () => go(`#/amenidades/${a.id}`));
  amGrid.append(b);
});

const strip = $("[data-real-strip]");
REAL.filter((r) => ["living", "cocina", "dormitorio", "balcon", "lobby"].includes(r.id)).forEach((r) => {
  const b = el("button", { type: "button", "aria-label": `Ver foto real: ${r.name}` },
    `<img src="${IMG(r.img)}" alt="" loading="lazy" /><span>${r.name}</span>`);
  b.addEventListener("click", () => go(`#/real/${r.id}`));
  strip.append(b);
});

/* ------------------------------------------------------------------
   Immersive viewer
   ------------------------------------------------------------------ */
const V = {
  root: $("[data-viewer]"), stage: $("[data-viewer-stage]"), tabs: $("[data-viewer-tabs]"),
  crumb: $("[data-viewer-crumb]"), kicker: $("[data-viewer-kicker]"), title: $("[data-viewer-title]"),
  desc: $("[data-viewer-desc]"), here: $("[data-viewer-here]"), realBtn: $("[data-viewer-real]"),
  set: null, id: null, showingReal: false, scrollY: 0,
};
const caption = $(".viewer__caption");

function ordered(set) {
  const s = SETS[set];
  return s.order ? s.order.map((id) => s.items.find((i) => i.id === id)) : s.items;
}

function slide(item, useReal) {
  const src = IMG(useReal ? item.real : item.img);
  const contain = useReal || item.contain;
  const s = el("div", { class: `slide${contain ? " slide--contain" : ""}` });
  if (contain) s.append(el("div", { class: "slide__blur", style: { backgroundImage: `url(${src})` } }));
  s.append(el("img", { src, alt: `${item.name} — ${useReal ? "foto real" : "Macororó 16|17"}` }));
  return s;
}

function renderViewer(set, id, { real = false } = {}) {
  const s = SETS[set];
  const list = ordered(set);
  const item = list.find((i) => i.id === id) || list[0];
  const changedSet = V.set !== set;
  V.set = set; V.id = item.id; V.showingReal = real && !!item.real;

  // crossfade slides
  const next = slide(item, V.showingReal);
  V.stage.append(next);
  requestAnimationFrame(() => requestAnimationFrame(() => next.classList.add("is-on")));
  const old = $$(".slide", V.stage).filter((n) => n !== next);
  setTimeout(() => old.forEach((n) => n.remove()), reduceMotion ? 0 : 950);

  // caption (restart entrance animation)
  V.crumb.textContent = s.crumb;
  V.kicker.textContent = s.kicker(item);
  V.title.textContent = item.name;
  V.desc.textContent = V.showingReal ? "Foto real del departamento a estrenar." : item.desc;
  caption.querySelectorAll(":scope > *").forEach((n) => { n.style.animation = "none"; void n.offsetWidth; n.style.animation = ""; });

  // real photo toggle
  if (item.real) {
    V.realBtn.hidden = false;
    V.realBtn.setAttribute("aria-pressed", String(V.showingReal));
    $("img", V.realBtn).src = IMG(V.showingReal ? item.img : item.real);
    V.realBtn.querySelector("strong").textContent = V.showingReal ? "Ver render" : "Foto real";
    V.realBtn.querySelector("span").lastChild.textContent = V.showingReal ? "Ambientado" : "Así se ve hoy";
  } else V.realBtn.hidden = true;

  // mini map
  V.here.hidden = !s.map;
  $$(".room", V.here).forEach((r) => r.classList.toggle("is-current", r.dataset.room === item.id));

  // tabs
  if (changedSet || !V.tabs.children.length) {
    V.tabs.innerHTML = "";
    list.forEach((it) => {
      const b = el("button", { type: "button", "data-id": it.id }, it.name);
      b.addEventListener("click", () => go(`#/${set}/${it.id}`, true));
      V.tabs.append(b);
    });
  }
  $$("button", V.tabs).forEach((b) => {
    const on = b.dataset.id === item.id;
    b.setAttribute("aria-current", String(on));
    // scroll only the tab strip (scrollIntoView would also scroll the overflow:hidden viewer)
    if (on) V.tabs.scrollTo({ left: b.offsetLeft - V.tabs.clientWidth / 2 + b.offsetWidth / 2, behavior: reduceMotion ? "auto" : "smooth" });
  });

  // preload neighbours
  const i = list.indexOf(item);
  [list[(i + 1) % list.length], list[(i - 1 + list.length) % list.length]].forEach((n) => { new Image().src = IMG(n.img); });
}

function openViewer() {
  if (!V.root.hidden) return;
  V.scrollY = scrollY;
  V.root.hidden = false;
  V.root.classList.add("is-in");
  pushLayer(V.root, closeViewer);
  setTimeout(() => $("[data-viewer-close]").focus({ preventScroll: true }), 50);
}
function closeViewer() {
  if (V.root.hidden) return;
  V.root.hidden = true;
  V.root.classList.remove("is-in");
  V.stage.innerHTML = ""; V.tabs.innerHTML = ""; V.set = null;
  popLayer(V.root);
  const anchor = { residencias: "#residencias", amenidades: "#amenidades", real: "#recorrido" }[location.hash.split("/")[1]] || "";
  history.replaceState(null, "", anchor || location.pathname);
  scrollTo({ top: V.scrollY, behavior: "instant" });
}
function step(d) {
  const list = ordered(V.set);
  const i = list.findIndex((x) => x.id === V.id);
  go(`#/${V.set}/${list[(i + d + list.length) % list.length].id}`, true);
}
$("[data-viewer-close]").addEventListener("click", closeViewer);
$("[data-viewer-prev]").addEventListener("click", () => step(-1));
$("[data-viewer-next]").addEventListener("click", () => step(1));
V.realBtn.addEventListener("click", () => renderViewer(V.set, V.id, { real: !V.showingReal }));
addEventListener("keydown", (e) => {
  if (V.root.hidden || layers[layers.length - 1]?.node !== V.root) return;
  if (e.key === "ArrowRight") step(1);
  if (e.key === "ArrowLeft") step(-1);
});
let touchX = null;
V.root.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
V.root.addEventListener("touchend", (e) => {
  if (touchX == null) return;
  const dx = e.changedTouches[0].clientX - touchX; touchX = null;
  if (Math.abs(dx) > 60 && !e.target.closest(".viewer__tablist")) step(dx < 0 ? 1 : -1);
});

/* ------------------------------------------------------------------
   Router  (#/residencias/living, #/amenidades/spa, #/real/cocina)
   ------------------------------------------------------------------ */
function go(hash, replace = false) {
  if (replace) history.replaceState(null, "", hash); else history.pushState(null, "", hash);
  route();
}
function route() {
  const m = location.hash.match(/^#\/(residencias|amenidades|real)(?:\/([\w-]+))?/);
  if (m && m[1] === "residencias") { if (!V.root.hidden) closeViewer(); scrollToRoom(m[2] || ROOM_ORDER[0], true); return; }
  if (m) { openViewer(); renderViewer(m[1], m[2]); }
  else if (!V.root.hidden) { V.root.hidden = true; V.stage.innerHTML = ""; V.tabs.innerHTML = ""; V.set = null; popLayer(V.root); }
}
addEventListener("popstate", route);
addEventListener("hashchange", route);
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#/"]');
  if (a) { e.preventDefault(); go(a.getAttribute("href")); }
});

/* ------------------------------------------------------------------
   Plan modal
   ------------------------------------------------------------------ */
const plan = $("[data-plan]");
function openPlan() { plan.hidden = false; pushLayer(plan, closePlan); $("[data-plan-close]").focus(); }
function closePlan() { plan.hidden = true; popLayer(plan); }
$$("[data-open-plan]").forEach((b) => b.addEventListener("click", openPlan));
$("[data-plan-close]").addEventListener("click", closePlan);
plan.addEventListener("click", (e) => { if (e.target === plan) closePlan(); });

/* ------------------------------------------------------------------
   Command palette  (⌘K / Ctrl K / "/")
   ------------------------------------------------------------------ */
const P = { root: $("[data-palette]"), input: $("[data-palette-input]"), list: $("[data-palette-list]"), items: [], sel: 0 };
const scrollToId = (id) => () => { history.pushState(null, "", `#${id}`); document.getElementById(id).scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" }); };
const ENTRIES = [
  ...[["residencias", "Residencias", "Elegí un ambiente"], ["disponible", "Piso 24 disponible", "102 m² · US$ 165.000"], ["amenidades", "Amenidades", "Piscinas, spa, gimnasio"],
      ["vistas", "Vistas", "Del atardecer a la noche"], ["ubicacion", "Ubicación", "Av. Beni · Zona Norte"], ["recorrido", "Recorrido real", "Video y fotos reales"], ["visita", "Agendar visita", "Visita privada"]]
    .map(([id, t, s]) => ({ g: "Secciones", t, s, icon: "§", run: scrollToId(id) })),
  ...ROOM_ORDER.map((id) => ROOMS.find((r) => r.id === id)).map((r) => ({ g: "Ambientes · Piso 24", t: r.name, s: "Recorrido inmersivo", img: r.img, run: () => scrollToRoom(r.id) })),
  ...AMENITIES.map((a) => ({ g: "Amenidades", t: a.name, s: "Pantalla completa", img: a.img, run: () => go(`#/amenidades/${a.id}`) })),
  { g: "Acciones", t: "Ver plano real", s: "Tipología 1 dormitorio", icon: "⌗", run: openPlan },
  { g: "Acciones", t: "Cómo llegar", s: "Abrir en Google Maps", icon: "↗", run: () => open($('a[href*="google.com/maps"]').href, "_blank", "noopener") },
  { g: "Acciones", t: "Instagram", s: "@grupo.macororo", icon: "◎", run: () => open("https://www.instagram.com/grupo.macororo/", "_blank", "noopener") },
];
const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
function renderPalette() {
  const q = norm(P.input.value.trim());
  P.items = ENTRIES.filter((e) => !q || norm(`${e.t} ${e.s} ${e.g}`).includes(q));
  P.sel = clamp(P.sel, 0, Math.max(0, P.items.length - 1));
  P.list.innerHTML = "";
  if (!P.items.length) { P.list.append(el("li", { class: "palette__empty" }, "Sin resultados")); return; }
  let g = "";
  P.items.forEach((e, i) => {
    if (e.g !== g) { g = e.g; P.list.append(el("li", { class: "palette__group", role: "presentation" }, g)); }
    const li = el("li", { class: "palette__item", role: "option", id: `pi-${i}`, "aria-selected": String(i === P.sel) },
      `${e.img ? `<img src="${IMG(e.img)}" alt="" loading="lazy" />` : `<span class="ph">${e.icon}</span>`}<div><b>${e.t}</b><small>${e.s}</small></div>`);
    li.addEventListener("click", () => runEntry(i));
    li.addEventListener("mousemove", () => { if (P.sel !== i) { P.sel = i; mark(); } });
    P.list.append(li);
  });
  P.input.setAttribute("aria-activedescendant", `pi-${P.sel}`);
}
function mark() {
  $$(".palette__item", P.list).forEach((n) => n.setAttribute("aria-selected", String(n.id === `pi-${P.sel}`)));
  $(`#pi-${P.sel}`)?.scrollIntoView({ block: "nearest" });
  P.input.setAttribute("aria-activedescendant", `pi-${P.sel}`);
}
function runEntry(i) { const e = P.items[i]; if (!e) return; closePalette(); e.run(); }
function openPalette() {
  if (!P.root.hidden) return;
  P.root.hidden = false; P.input.value = ""; P.sel = 0; renderPalette();
  pushLayer(P.root, closePalette);
  setTimeout(() => P.input.focus(), 10);
}
function closePalette() { if (P.root.hidden) return; P.root.hidden = true; popLayer(P.root); }
P.input.addEventListener("input", () => { P.sel = 0; renderPalette(); });
P.input.addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown") { e.preventDefault(); P.sel = (P.sel + 1) % P.items.length; mark(); }
  if (e.key === "ArrowUp") { e.preventDefault(); P.sel = (P.sel - 1 + P.items.length) % P.items.length; mark(); }
  if (e.key === "Enter") { e.preventDefault(); runEntry(P.sel); }
});
P.root.addEventListener("click", (e) => { if (e.target === P.root) closePalette(); });
$$("[data-open-palette]").forEach((b) => b.addEventListener("click", openPalette));
$$("[data-kbd]").forEach((k) => (k.textContent = isMac ? "⌘K" : "Ctrl K"));
addEventListener("keydown", (e) => {
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
  if ((e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing && P.root.hidden)) {
    e.preventDefault(); P.root.hidden ? openPalette() : closePalette();
  }
});

/* ------------------------------------------------------------------
   Header: solid on scroll, active section, mobile menu
   ------------------------------------------------------------------ */
const nav = $("#nav");
const onScroll = () => nav.classList.toggle("is-solid", scrollY > 40);
addEventListener("scroll", onScroll, { passive: true }); onScroll();
$("[data-menu]").addEventListener("click", (e) => {
  const open = !nav.classList.contains("is-open");
  nav.classList.toggle("is-open", open);
  e.currentTarget.setAttribute("aria-expanded", String(open));
});
$$(".nav__links a").forEach((a) => a.addEventListener("click", () => { nav.classList.remove("is-open"); $("[data-menu]").setAttribute("aria-expanded", "false"); }));
const navMap = new Map($$(".nav__links a").map((a) => [a.getAttribute("href").slice(1), a]));
const secIO = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    const key = en.target.dataset.nav || en.target.id;
    navMap.forEach((a, id) => a.classList.toggle("is-active", id === key));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
$$("main > section[id]").forEach((s) => secIO.observe(s));

/* Reveal on scroll */
const revIO = new IntersectionObserver((entries) => {
  entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); revIO.unobserve(en.target); } });
}, { rootMargin: "0px 0px -8% 0px" });
$$(".reveal").forEach((n, i) => { n.style.transitionDelay = `${(i % 4) * 70}ms`; revIO.observe(n); });

/* ------------------------------------------------------------------
   Vistas: time of day drives the window AND the hero tower (--t)
   ------------------------------------------------------------------ */
const timeInput = $("[data-time]");
const clockOut = $("[data-clock]");
const chip = $("[data-view-chip]");
const win = $("[data-window]");
const segBtns = $$("[data-view-set]");
function applyTime(min) {
  const total = Math.round(min), h = Math.floor(total / 60), m = total % 60;
  clockOut.textContent = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  const dusk = smooth(1035, 1125, min) * (1 - smooth(1170, 1245, min));
  const night = smooth(1140, 1320, min);
  const mix = smooth(1200, 1290, min);
  win.style.setProperty("--dusk", dusk.toFixed(3));
  win.style.setProperty("--nightmix", mix.toFixed(3));
  document.documentElement.style.setProperty("--t", night.toFixed(3));
  timeInput.style.setProperty("--p", `${((min - timeInput.min) / (timeInput.max - timeInput.min)) * 100}%`);
  chip.textContent = min < 1080 ? "Tarde · Vista real desde la torre"
    : min < 1170 ? "Atardecer · Vista real desde la torre"
    : min < 1245 ? "Hora azul · La ciudad se enciende"
    : "Noche · Terraza panorámica";
  const isNight = min >= 1245;
  segBtns.forEach((b) => b.setAttribute("aria-checked", String((b.dataset.viewSet === "night") === isNight)));
}
timeInput.addEventListener("input", () => applyTime(+timeInput.value));
let anim;
segBtns.forEach((b) => b.addEventListener("click", () => {
  const target = b.dataset.viewSet === "night" ? 1350 : 1050;
  cancelAnimationFrame(anim);
  const from = +timeInput.value, t0 = performance.now(), dur = reduceMotion ? 1 : 1400;
  const tick = (now) => {
    const k = clamp((now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    timeInput.value = from + (target - from) * e; applyTime(+timeInput.value);
    if (k < 1) anim = requestAnimationFrame(tick);
  };
  anim = requestAnimationFrame(tick);
}));
applyTime(+timeInput.value);
document.documentElement.style.setProperty("--t", "0"); // hero starts in daylight

/* ------------------------------------------------------------------
   Maps tabs
   ------------------------------------------------------------------ */
$$("[data-map]").forEach((b) => b.addEventListener("click", () => {
  $$("[data-map]").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
  $$("[data-map-panel]").forEach((p) => p.classList.toggle("is-on", p.dataset.mapPanel === b.dataset.map));
}));

/* ------------------------------------------------------------------
   Walkthrough video: play only while visible
   ------------------------------------------------------------------ */
const vid = $("[data-autoplay]");
const vidBtn = $("[data-video-toggle]");
let userPaused = false;
new IntersectionObserver(([en]) => {
  if (en.isIntersecting && !userPaused && !reduceMotion) { vid.preload = "auto"; vid.play().catch(() => {}); }
  else vid.pause();
}, { threshold: 0.35 }).observe(vid);
const syncVidBtn = () => { vidBtn.textContent = vid.paused ? "▶" : "❚❚"; vidBtn.setAttribute("aria-label", vid.paused ? "Reproducir video" : "Pausar video"); };
vid.addEventListener("play", syncVidBtn); vid.addEventListener("pause", syncVidBtn); syncVidBtn();
vidBtn.addEventListener("click", () => { if (vid.paused) { userPaused = false; vid.play(); } else { userPaused = true; vid.pause(); } });

/* ------------------------------------------------------------------
   Lead form
   ------------------------------------------------------------------ */
const form = $("[data-lead-form]");
const status = $("[data-form-status]");
$$("[data-interest]").forEach((a) => a.addEventListener("click", () => { form.interest.value = a.dataset.interest; }));

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  let bad = null;
  for (const k of ["name", "phone"]) {
    const ok = (data[k] || "").trim().length >= (k === "phone" ? 6 : 2);
    form[k].setAttribute("aria-invalid", String(!ok));
    if (!ok && !bad) bad = form[k];
  }
  if (form.email.value && !form.email.checkValidity()) { form.email.setAttribute("aria-invalid", "true"); bad = bad || form.email; }
  if (bad) { status.textContent = "Revisá los campos marcados."; bad.focus(); return; }

  const btn = $('button[type="submit"]', form);
  btn.disabled = true; status.textContent = "Enviando…";
  const msg = `Hola, soy ${data.name}. Quiero agendar una visita a Macororó 16|17 (${data.interest}).` +
    `${data.message ? ` ${data.message}` : ""} WhatsApp: ${data.phone}${data.email ? ` · ${data.email}` : ""}`;

  let saved = false;
  if (CFG.supabaseUrl && CFG.supabaseAnonKey) {
    try {
      const r = await fetch(`${CFG.supabaseUrl.replace(/\/$/, "")}/rest/v1/leads`, {
        method: "POST",
        headers: { apikey: CFG.supabaseAnonKey, Authorization: `Bearer ${CFG.supabaseAnonKey}`, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify({ name: data.name, phone: data.phone, email: data.email || null, interest: data.interest, message: data.message || null, source: "web-16-17" }),
      });
      saved = r.ok;
    } catch { saved = false; }
  }

  if (CFG.whatsapp) {
    open(`https://wa.me/${CFG.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    status.textContent = saved ? "¡Gracias! Recibimos tu solicitud y abrimos WhatsApp para confirmar." : "Abrimos WhatsApp con tu mensaje listo para enviar.";
  } else if (saved) {
    status.textContent = "¡Gracias! Te contactamos muy pronto para coordinar la visita.";
  } else {
    try { await navigator.clipboard.writeText(msg); } catch {}
    open(`https://ig.me/m/${CFG.instagram}`, "_blank", "noopener");
    status.textContent = "Copiamos tu mensaje: pegalo en el chat de Instagram que acabamos de abrir.";
  }
  if (saved || CFG.whatsapp) form.reset();
  btn.disabled = false;
});

/* ==================================================================
   SCROLL CHOREOGRAPHY
   Native scroll sets targets; a rAF loop lerps toward them so every
   sequence glides (the "cinematic" feel of the reference).
   ================================================================== */
const VH = () => innerHeight;
const LERP = reduceMotion ? 1 : 0.1;
const progressOf = (sec) => {                 // 0→1 while a tall section is pinned
  const r = sec.getBoundingClientRect();
  return clamp(-r.top / Math.max(1, r.height - VH()));
};

/* ---------- 1) Fly-in ---------- */
const FLY = {
  sec: $("[data-fly]"), facade: $("[data-fly-facade]"), interior: $("[data-fly-interior]"),
  shade: $("[data-fly-shade]"), target: $("[data-fly-target]"), intro: $$("[data-fly-intro]"),
  choose: $("[data-fly-choose]"), cue: $("[data-fly-cue]"), cur: 0,
};
function renderFly(p) {
  const zoomK = Math.pow(clamp(p / 0.62), 2.1);                   // accelerating push toward floor 24
  const out = smooth(0.48, 0.66, p);                              // façade dissolves
  FLY.facade.style.transform = `scale(${1 + 3.6 * zoomK})`;
  FLY.facade.style.opacity = String(1 - out);
  FLY.facade.style.filter = `blur(${(smooth(0.42, 0.64, p) * 7).toFixed(2)}px)`;

  const into = smooth(0.5, 0.72, p);                              // interior resolves behind the glass
  FLY.interior.style.opacity = String(into);
  FLY.interior.style.transform = `scale(${1.3 - 0.22 * smooth(0.5, 1, p)})`;

  const intro = smooth(0.02, 0.2, p);
  FLY.intro.forEach((n) => { n.style.opacity = String(1 - intro); n.style.transform = `translateY(${-70 * intro}px)`; });
  FLY.shade.style.opacity = String(1 - smooth(0.12, 0.4, p));
  FLY.cue.style.opacity = String(1 - smooth(0.01, 0.08, p));

  const ring = smooth(0.08, 0.18, p) * (1 - smooth(0.36, 0.48, p));
  FLY.target.style.opacity = String(ring);
  FLY.target.style.transform = `scale(${1 + smooth(0.18, 0.48, p) * 0.6})`;

  const ch = smooth(0.72, 0.88, p);                               // the glass room chooser
  FLY.choose.style.opacity = String(ch);
  FLY.choose.style.transform = `translateY(${(1 - ch) * 48}px) scale(${0.96 + 0.04 * ch})`;
  FLY.choose.classList.toggle("is-live", ch > 0.6);
}

/* ---------- 2) Room tour ---------- */
const TOUR = {
  sec: $("[data-tour]"), slidesHost: $("[data-tour-slides]"), rail: $("[data-tour-rail]"),
  kicker: $("[data-tour-kicker]"), title: $("[data-tour-title]"), desc: $("[data-tour-desc]"),
  count: $("[data-tour-count]"), bar: $("[data-tour-bar]"), cap: $("[data-tour-cap]"),
  real: $("[data-tour-real]"), here: $('[data-schematic="tour"]'),
  rooms: ROOM_ORDER.map((id) => ROOMS.find((r) => r.id === id)),
  slides: [], cur: 0, index: -1, drag: 0, dragTarget: 0,
};
TOUR.sec.style.setProperty("--rooms", TOUR.rooms.length);
TOUR.rooms.forEach((r, k) => {
  const fig = el("figure", { class: `tour__slide${r.contain ? " tour__slide--contain" : ""}` });
  if (r.contain) fig.append(el("div", { class: "tour__blur", style: { backgroundImage: `url(${IMG(r.img)})` } }));
  fig.append(el("img", { src: IMG(r.img), alt: `${r.name} — piso 24, Macororó 16|17`, loading: k < 2 ? "eager" : "lazy", draggable: "false" }));
  TOUR.slidesHost.append(fig); TOUR.slides.push(fig);
  const b = el("button", { type: "button", "data-id": r.id }, r.name);
  b.addEventListener("click", () => scrollToRoom(r.id));
  TOUR.rail.append(b);
});
const REAL_FOR = { living: "living", cocina: "cocina", suite: "dormitorio" };
TOUR.real.addEventListener("click", () => go(`#/real/${REAL_FOR[TOUR.rooms[TOUR.index].id]}`));

function scrollToRoom(id, instant = false) {
  const k = Math.max(0, ROOM_ORDER.indexOf(id));
  const top = TOUR.sec.getBoundingClientRect().top + scrollY;
  const range = TOUR.sec.offsetHeight - VH();
  const y = top + ((k + 0.5) / TOUR.rooms.length) * range;
  scrollTo({ top: y, behavior: instant || reduceMotion ? "auto" : "smooth" });
}

function setRoom(i) {
  if (i === TOUR.index) return;
  TOUR.index = i;
  const r = TOUR.rooms[i];
  TOUR.kicker.textContent = `Piso 24 · ${String(i + 1).padStart(2, "0")}`;
  TOUR.title.textContent = r.name;
  TOUR.desc.textContent = r.desc;
  TOUR.count.textContent = `${String(i + 1).padStart(2, "0")} / ${String(TOUR.rooms.length).padStart(2, "0")}`;
  TOUR.cap.classList.remove("is-swap"); void TOUR.cap.offsetWidth; TOUR.cap.classList.add("is-swap");
  $$("button", TOUR.rail).forEach((b) => b.setAttribute("aria-current", String(b.dataset.id === r.id)));
  const on = $(`button[data-id="${r.id}"]`, TOUR.rail);
  TOUR.rail.scrollTo({ left: on.offsetLeft - TOUR.rail.clientWidth / 2 + on.offsetWidth / 2, behavior: "smooth" });
  $$(".room", TOUR.here).forEach((n) => n.classList.toggle("is-current", n.dataset.room === r.id));
  const realId = REAL_FOR[r.id];
  TOUR.real.hidden = !realId;
  if (realId) $("img", TOUR.real).src = IMG(`real-${realId === "dormitorio" ? "dormitorio" : realId}`);
  TOUR.dragTarget = 0;
}

function renderTour(p, inView) {
  const n = TOUR.rooms.length;
  const pos = clamp(p * n, 0, n - 1e-4);
  const i = Math.floor(pos);
  TOUR.slides.forEach((fig, k) => {
    // dip to black between rooms: both neighbours fade out around the boundary
    let d = Math.abs(pos - (k + 0.5));
    if ((k === 0 && pos < 0.5) || (k === n - 1 && pos > n - 0.5)) d = 0;
    const o = clamp(1 - (d - 0.4) / 0.1);
    fig.style.opacity = o.toFixed(3);
    if (o > 0 && !fig.classList.contains("tour__slide--contain")) {
      const local = clamp(pos - k);                                 // 0→1 across this room's scroll
      const pan = 7 - 14 * local + TOUR.drag;                       // look-around: sweep right→left
      fig.firstElementChild.style.transform = `translate3d(${clamp(pan, -10.5, 10.5)}%,0,0) scale(${1.04 - 0.04 * local})`;
    } else if (o > 0) {
      fig.lastElementChild.style.transform = `scale(${1 + 0.04 * (1 - clamp(pos - k))})`;
    }
  });
  TOUR.bar.style.width = `${p * 100}%`;
  setRoom(i);
  if (inView) {
    const h = `#/residencias/${TOUR.rooms[i].id}`;
    if (location.hash !== h) history.replaceState(null, "", h);
  }
}

/* drag to look around (desktop + touch-horizontal) */
(() => {
  const st = $(".tour__sticky");
  let x0 = null, base = 0;
  st.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button, a")) return;
    x0 = e.clientX; base = TOUR.dragTarget; st.classList.add("is-dragging");
  });
  addEventListener("pointermove", (e) => {
    if (x0 == null) return;
    TOUR.dragTarget = clamp(base + ((e.clientX - x0) / innerWidth) * 18, -7, 7);
    kick();
  });
  addEventListener("pointerup", () => { x0 = null; st.classList.remove("is-dragging"); });
})();

/* ---------- 3) Views: scroll advances the clock ---------- */
const VIEWS = { sec: $("[data-views]"), cur: null, last: null };
function viewsProgress() {
  const r = VIEWS.sec.getBoundingClientRect();
  const pinned = VIEWS.sec.offsetHeight > VH() * 1.4;
  return pinned ? clamp(-r.top / (r.height - VH())) : clamp((VH() - r.top) / (r.height + VH()));
}

/* ---------- parallax ---------- */
const PARALLAX = [...$$(".am img"), $(".units__media img")].filter(Boolean);
function renderParallax() {
  const vh = VH();
  for (const img of PARALLAX) {
    const r = img.parentElement.getBoundingClientRect();
    if (r.bottom < -100 || r.top > vh + 100) continue;
    const off = ((r.top + r.height / 2) - vh / 2) * -0.07;
    img.style.setProperty("--py", `${off.toFixed(1)}px`);
    if (img.closest(".units__media")) img.style.transform = `translateY(${off.toFixed(1)}px) scale(1.08)`;
  }
}

/* ---------- loop ---------- */
let running = false;
function frame() {
  let busy = false;
  const ease = (cur, tgt) => { const v = cur + (tgt - cur) * LERP; if (Math.abs(tgt - v) > 1e-4) busy = true; return Math.abs(tgt - v) > 1e-4 ? v : tgt; };

  // fly
  const fr = FLY.sec.getBoundingClientRect();
  if (fr.bottom > -50) { FLY.cur = ease(FLY.cur, progressOf(FLY.sec)); renderFly(FLY.cur); }

  // tour
  const tr = TOUR.sec.getBoundingClientRect();
  if (tr.bottom > -50 && tr.top < VH() + 50) {
    TOUR.cur = ease(TOUR.cur, progressOf(TOUR.sec));
    TOUR.drag = ease(TOUR.drag, TOUR.dragTarget);
    renderTour(TOUR.cur, tr.top <= 1 && tr.bottom >= VH() - 1);
  }

  // views (scroll drives the time until the visitor grabs the slider/buttons)
  const vp = viewsProgress();
  if (VIEWS.last == null || Math.abs(vp - VIEWS.last) > 1e-4) {
    VIEWS.last = vp;
    const tgt = 1050 + (1380 - 1050) * smooth(0.08, 0.92, vp);
    VIEWS.cur = VIEWS.cur == null ? tgt : VIEWS.cur;
    VIEWS.tgt = tgt;
  }
  if (VIEWS.tgt != null && !VIEWS.manual) {
    VIEWS.cur = ease(VIEWS.cur, VIEWS.tgt);
    timeInput.value = VIEWS.cur; applyTime(VIEWS.cur);
  }
  // the hero tower only re-lights while the views section is on screen or after it
  const vr = VIEWS.sec.getBoundingClientRect();
  if (vr.top > VH()) document.documentElement.style.setProperty("--t", "0");

  renderParallax();
  if (busy) requestAnimationFrame(frame); else running = false;
}
function kick() { if (!running) { running = true; requestAnimationFrame(frame); } }
addEventListener("scroll", () => { VIEWS.manual = false; kick(); }, { passive: true });
addEventListener("resize", kick);
// manual control of the clock pauses scroll-driving until the next scroll
timeInput.addEventListener("pointerdown", () => { VIEWS.manual = true; });
segBtns.forEach((b) => b.addEventListener("click", () => { VIEWS.manual = true; }));

/* Boot */
FLY.cur = progressOf(FLY.sec); TOUR.cur = progressOf(TOUR.sec);
setRoom(0);
kick();
route();
