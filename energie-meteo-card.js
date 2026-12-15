/*
 * ENERGY & WEATHER CARD for Home Assistant  (custom:energie-meteo-card)  v1.5.1
 * ============================================================================
 *
 * One dashboard card that shows your electricity consumption next to the weather.
 *
 * WHAT IT SHOWS
 *  - Stacked bars of the energy used per hour (Day view), per day (Week and Month views)
 *    or per month (Year view), one colour per meter (for example off-peak / peak tariffs),
 *    with solar production on top. An hourly bar in kWh is also the AVERAGE power in kW
 *    during that hour (2 kWh in one hour = 2 kW on average, whatever the peaks were).
 *  - Above each column, from top to bottom: a weather icon (sun, partly cloudy, cloudy,
 *    rain, heavy rain, night, sunrise/sunset), the mean wind speed in km/h with an arrow
 *    pointing where the wind blows to, and the amount of rain in mm (small blue number).
 *  - The outdoor temperature, as values above the bars or as a line with its own scale.
 *  - Sunny hours highlighted with a light yellow background (Day view).
 *  - A summary row: grid energy and average power, solar energy, hours of sunshine,
 *    min / max temperature, and wind: mean speed / strongest gust of the period, with
 *    the hour (Day view), the day (Week and Month views) or the month (Year view) of
 *    that gust.
 *  - A tooltip on each bar with all the details (energy per meter, average kW, sunshine %,
 *    temperature, rain, wind direction and gusts).
 *  - Its own period selector: "Today" button, Day / Week / Month / Year, arrows, and a
 *    built-in calendar (click the date). Weeks run Monday to Sunday. The last view chosen
 *    is remembered by the browser. The card refreshes every 5 minutes and moves to the
 *    next day at midnight.
 *
 * The data comes from Home Assistant long-term statistics, so any sensor that has
 * statistics works: energy and rain sensors with state_class "total_increasing" (or
 * "total"), the other sensors with state_class "measurement". No other card or library
 * is needed.
 *
 * INSTALLATION
 *  1. Copy this file to the "www" folder of your Home Assistant configuration:
 *     <config>/www/energie-meteo-card.js
 *     (If you create the "www" folder for the first time, restart Home Assistant.)
 *  2. Settings > Dashboards > three-dot menu (top right) > Resources > Add resource:
 *       URL:  /local/energie-meteo-card.js
 *       Type: JavaScript module
 *     ("Resources" is only visible when Advanced mode is enabled in your user profile.)
 *  3. Edit a dashboard, add a card, choose "Manual" and paste a configuration
 *     like the examples below, with your own entity ids.
 *  4. Reload the page with Ctrl+Shift+R (on the mobile app: Settings > Companion app >
 *     Debugging > Reset frontend cache).
 *  When you replace this file with a newer version, change the resource URL to
 *  /local/energie-meteo-card.js?v=2 (then ?v=3...) so that browsers load the new file.
 *
 * MINIMAL CONFIGURATION (only "grid" is required)
 *
 *   type: custom:energie-meteo-card
 *   grid:
 *     - sensor.my_energy_meter_kwh
 *
 * FULL EXAMPLE
 *
 *   type: custom:energie-meteo-card
 *   title: Energy & weather
 *   grid:                                       # energy meters in kWh, stacked in this order
 *     - entity: sensor.meter_off_peak_kwh
 *       name: Off-peak
 *     - entity: sensor.meter_peak_kwh
 *       name: Peak
 *   solar: sensor.solar_production_kwh          # solar production in kWh
 *   temperature: sensor.outdoor_temperature     # degrees C
 *   illuminance: sensor.outdoor_illuminance     # lux, used to estimate sunshine
 *   rain: sensor.rain_total                     # cumulative rain in mm
 *   wind_speed: sensor.wind_speed               # km/h
 *   wind_direction: sensor.wind_direction       # degrees, direction the wind comes from
 *   wind_gust: sensor.wind_gust                 # km/h, strongest gust in the summary
 *   default_period: day
 *   temperature_style: labels
 *
 * ALL OPTIONS
 *
 *  Sensors (entity ids)
 *  - grid               List of energy meters (kWh). Each item is either an entity id or
 *                       { entity, name, color }. Default colours, in order:
 *                       #54b2a9 (green), #4e8ebb (blue), #9575cd, #4db6ac.
 *  - solar              Solar production meter (kWh), drawn on top of the grid bars.
 *  - temperature        Outdoor temperature (mean, min and max are used).
 *  - illuminance        Outdoor light in lux. The card turns it into a "sunshine %"
 *                       (see below). This is enough for the weather icons and sunny hours.
 *  - sunshine           Optional. Your own sensor giving the sunshine % directly; when it
 *                       has data, it is used instead of the value computed from lux.
 *  - sunshine_duration  Optional. Hours of sunshine since midnight (for example a
 *                       history_stats sensor on a "sunny" binary sensor, with
 *                       state_class measurement); the daily maximum is used. Without it,
 *                       the card counts the hours whose sunshine % is above sunny_threshold
 *                       and shows the result with a "≈" sign.
 *  - rain               Cumulative rain gauge (mm).
 *  - wind_speed         Mean wind speed (km/h).
 *  - wind_direction     Wind direction in degrees (0 = from the north, 90 = from the east).
 *  - wind_gust          Wind gusts (km/h): strongest gust in the summary row, and in the
 *                       tooltip.
 *  Every sensor except "grid" is optional: leave one out and its part of the card disappears.
 *
 *  Display
 *  - title              Card title. Default: "Énergie & météo".
 *  - default_period     day | week | month | year. View shown the first time
 *                       (default: day). Afterwards the last view chosen is remembered.
 *  - height             Chart height in pixels. Default: 320.
 *  - temperature_style  labels | line. "labels": a value every temperature_step hours above
 *                       the bars. "line": a curve with its own scale on the right.
 *                       Default: labels.
 *  - temperature_step   Hours between two temperature labels. Default: 3.
 *  - solar_color        Colour of the solar part of the bars. Default: "#f5c542".
 *  - temperature_color  Colour of the temperature labels or line. Default: "#fb923c".
 *  - bar_opacity        Fill opacity of the bars, 0 to 1 (the outline stays solid).
 *                       Default: 0.45.
 *
 *  Thresholds
 *  - sunny_threshold    Sunshine % above which an hour is "sunny" (sun icon, yellow
 *                       background, counted in the hours of sunshine). Default: 55.
 *  - partly_threshold   Below this %, the hour is shown as cloudy; between the two
 *                       thresholds, as partly cloudy. Default: 25.
 *  - rain_min           Rain in mm per hour from which the rain icon is shown (x5 per
 *                       day). The rain amount is written from half of this value; heavy
 *                       rain icon from 2 mm per hour. Default: 0.2.
 *  - wind_min           Wind speed in km/h below which the wind is not shown. Default: 3.
 *
 * HOW SUNSHINE IS ESTIMATED
 *  Weather stations usually measure light in lux, not solar power in W/m². For each hour
 *  the card compares the lux measured with the lux expected under a clear sky at your
 *  location (Haurwitz clear-sky model, about 110 lux per W/m²; the sun position is
 *  computed from the latitude and longitude set in Home Assistant). The ratio, from 0 to
 *  150 %, is the "sunshine %"; it is 0 when the sun is less than 5 degrees above the
 *  horizon. Light sensors are not calibrated: look at the % on a cloudless day and adjust
 *  sunny_threshold to your sensor.
 *
 * GOOD TO KNOW
 *  - The text shown in the card is in French. To translate it, edit the words between
 *    quotes in the code ("Aujourd'hui", "Jour", "Semaine", "Mois", "Année", "Réseau",
 *    "Solaire", "Ensoleillement", "Pluie", "Vent", "Température"...) and replace the
 *    "fr-FR" locale used for dates and numbers (for example with "en-GB").
 *  - Weather values only exist from the day your sensors started recording statistics.
 *  - The year view shows no weather icons, only energy, temperature, wind and rain.
 *  - The card is configured in YAML only (no visual editor).
 *
 * Free to use, modify and share.
 */
const CARD_VERSION = "1.5.1";
const DAY = 86400000;
const HOUR = 3600000;
const DIRS = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];
const GRID_COLORS = ["#54b2a9", "#4e8ebb", "#9575cd", "#4db6ac"]; // 1er index (HC) vert d'eau, 2e (HP) bleu
const DEFAULTS = {
  title: "Énergie & météo",
  default_period: "day", // période au premier affichage : day, week, month ou year (ensuite, le dernier choix est retenu)
  sunny_threshold: 55, // taux d'ensoleillement (%) au-dessus duquel l'heure est « ensoleillée »
  partly_threshold: 25, // en dessous : couvert
  rain_min: 0.2, // mm par heure pour afficher la pluie (x5 pour un jour)
  wind_min: 3, // km/h minimum pour afficher le vent
  temperature_style: "labels", // "labels" ou "line"
  temperature_step: 3, // une température toutes les N heures
  height: 320,
  solar_color: "#f5c542",
  bar_opacity: 0.45, // remplissage semi-transparent, contour plein (style des graphiques Énergie de HA)
  temperature_color: "#fb923c",
};

const MODES = [
  ["day", "Jour"],
  ["week", "Semaine"],
  ["month", "Mois"],
  ["year", "Année"],
];
const MODE_KEY = "energie-meteo-card:mode";

/** Période (début, fin incluse) du mode donné contenant la date ref ; semaine du lundi au dimanche. */
function rangeFor(mode, ref) {
  const d = new Date(ref);
  d.setHours(0, 0, 0, 0);
  let s;
  let e;
  if (mode === "week") {
    s = new Date(d);
    s.setDate(s.getDate() - ((s.getDay() + 6) % 7));
    e = new Date(s);
    e.setDate(e.getDate() + 7);
  } else if (mode === "month") {
    s = new Date(d.getFullYear(), d.getMonth(), 1);
    e = new Date(d.getFullYear(), d.getMonth() + 1, 1);
  } else if (mode === "year") {
    s = new Date(d.getFullYear(), 0, 1);
    e = new Date(d.getFullYear() + 1, 0, 1);
  } else {
    s = d;
    e = new Date(d);
    e.setDate(e.getDate() + 1);
  }
  return { start: s, end: new Date(e.getTime() - 1) };
}

const toMs = (v) => (typeof v === "number" ? v : Date.parse(v));
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
const fmt = (v, d = 1) =>
  v == null || isNaN(v) ? "—" : Number(v).toLocaleString("fr-FR", { maximumFractionDigits: d, minimumFractionDigits: 0 });
const pad2 = (n) => String(n).padStart(2, "0");
const hhmm = (d) => `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
const startOfDay = (d) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};
const endOfDay = (d) => {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
};
const dirName = (deg) => DIRS[Math.round((((deg % 360) + 360) % 360) / 45) % 8];

/** Hauteur du soleil (degrés) — formules approchées de l'almanach (précision ~0,5°). */
function sunElevation(date, lat, lon) {
  const rad = Math.PI / 180;
  const n = date.getTime() / DAY + 2440587.5 - 2451545.0;
  const L = (280.46 + 0.9856474 * n) % 360;
  const g = ((357.528 + 0.9856003 * n) % 360) * rad;
  const lambda = (L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad;
  const eps = (23.439 - 0.0000004 * n) * rad;
  const ra = Math.atan2(Math.cos(eps) * Math.sin(lambda), Math.cos(lambda));
  const dec = Math.asin(Math.sin(eps) * Math.sin(lambda));
  const gmst = (18.697374558 + 24.06570982441908 * n) % 24;
  const ha = (gmst * 15 + lon) * rad - ra;
  return Math.asin(Math.sin(lat * rad) * Math.sin(dec) + Math.cos(lat * rad) * Math.cos(dec) * Math.cos(ha)) / rad;
}

/** Éclairement par ciel clair (lx) pour une hauteur de soleil, modèle de Haurwitz (~110 lx par W/m²). */
function clearSkyLux(el) {
  const s = Math.sin((el * Math.PI) / 180);
  return s > 0 ? 110 * 1098 * s * Math.exp(-0.057 / s) : 0;
}

/** Durée du jour (h) pour la journée qui commence à dayStart (ms). */
function daylightHours(dayStart, lat, lon) {
  let n = 0;
  for (let t = 0; t < 24 * 6; t++) if (sunElevation(new Date(dayStart + t * 600000), lat, lon) > 0) n++;
  return n / 6;
}

function niceStep(raw) {
  if (!(raw > 0)) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const f = raw / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
}

function makeBuckets(start, end, period) {
  const out = [];
  let d = new Date(start);
  if (period === "hour") d.setMinutes(0, 0, 0);
  else if (period === "day") d.setHours(0, 0, 0, 0);
  else {
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
  }
  while (d < end && out.length < 1000) {
    let n;
    if (period === "hour") n = new Date(d.getTime() + HOUR);
    else if (period === "day") {
      n = new Date(d);
      n.setDate(n.getDate() + 1);
    } else {
      n = new Date(d);
      n.setMonth(n.getMonth() + 1);
    }
    out.push({ start: d.getTime(), end: n.getTime() });
    d = n;
  }
  return out;
}

function indexStats(res) {
  const idx = {};
  for (const [id, rows] of Object.entries(res || {})) {
    const m = new Map();
    for (const r of rows || []) m.set(toMs(r.start), r);
    idx[id] = m;
  }
  return idx;
}

function periodLabel(start, end, period) {
  const s = new Date(start);
  const e = new Date(end - 1);
  const today = startOfDay(new Date()).getTime();
  const sameYear = s.getFullYear() === new Date().getFullYear();
  if (period === "hour" && end - start <= DAY + HOUR) {
    const label = s.toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      ...(sameYear ? {} : { year: "numeric" }),
    });
    const t = startOfDay(s).getTime();
    if (t === today) return `Aujourd'hui, ${label}`;
    if (t === today - DAY || Math.abs(t - (today - DAY)) < 2 * HOUR) return `Hier, ${label}`;
    return label.charAt(0).toUpperCase() + label.slice(1);
  }
  const fullMonth = s.getDate() === 1 && new Date(+end + 1).getDate() === 1 && e.getMonth() === s.getMonth();
  if (fullMonth) {
    const m = s.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
    return m.charAt(0).toUpperCase() + m.slice(1);
  }
  if (s.getMonth() === 0 && s.getDate() === 1 && e.getMonth() === 11 && e.getDate() === 31) return String(s.getFullYear());
  const o = { day: "numeric", month: "short" };
  return `Du ${s.toLocaleDateString("fr-FR", o)} au ${e.toLocaleDateString("fr-FR", o)}`;
}

const STYLE = `
:host { display: block; }
ha-card { padding: 16px; overflow: hidden; }
.head { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.titles { display: flex; align-items: center; gap: 10px; }
.titles > ha-icon { color: var(--secondary-text-color); }
.title { font-size: 18px; font-weight: 500; line-height: 1.2; }
.sub { color: var(--secondary-text-color); font-size: 13px; }
.ctrl { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: flex-end; }
.modes { display: flex; gap: 2px; border: 1px solid var(--divider-color); border-radius: 10px; padding: 2px; }
.modes button { background: none; border: none; color: var(--secondary-text-color); font: inherit; font-size: 13px; padding: 5px 10px; border-radius: 8px; cursor: pointer; }
.modes button:hover { background: rgba(127, 127, 127, 0.15); }
.modes button.on { background: rgba(127, 127, 127, 0.22); color: var(--primary-text-color); font-weight: 500; }
.nav { position: relative; display: flex; align-items: center; gap: 2px; border: 1px solid var(--divider-color); border-radius: 10px; padding: 2px; }
.nav button { background: none; border: none; color: var(--primary-text-color); cursor: pointer; padding: 4px; display: flex; border-radius: 8px; }
.nav button:hover:not([disabled]) { background: rgba(127, 127, 127, 0.15); }
.nav button[disabled] { opacity: 0.3; cursor: default; }
.nav .period { font: inherit; font-size: 14px; min-width: 150px; justify-content: center; padding: 4px 6px; }
.today { background: none; border: 1px solid var(--divider-color); border-radius: 10px; color: var(--primary-color, #03a9f4); font: inherit; font-size: 13px; font-weight: 500; padding: 6px 12px; cursor: pointer; }
.today:hover:not([disabled]) { background: rgba(127, 127, 127, 0.15); }
.today[disabled] { color: var(--secondary-text-color); opacity: 0.6; cursor: default; }
.cal { position: absolute; top: calc(100% + 6px); right: 0; z-index: 5; width: 252px; box-sizing: border-box; background: var(--card-background-color, #1c1c1c); border: 1px solid var(--divider-color); border-radius: 12px; box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4); padding: 10px; }
.cal[hidden] { display: none; }
.cal-h { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; font-size: 14px; font-weight: 500; }
.cal-h span::first-letter { text-transform: uppercase; }
.cal-g { display: grid; grid-template-columns: repeat(7, 1fr); gap: 2px; }
.cal-g.m { grid-template-columns: repeat(3, 1fr); gap: 6px; }
.cal-g .wd { font-size: 11px; color: var(--secondary-text-color); text-align: center; padding: 2px 0; }
.nav .cal-g button { justify-content: center; font: inherit; font-size: 13px; padding: 6px 0; }
.nav .cal-g button.sel { background: rgba(78, 142, 187, 0.35); }
.nav .cal-g button.now { box-shadow: inset 0 0 0 1.5px var(--primary-color, #03a9f4); }
.chips { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 8px; margin: 14px 0 6px; }
.chip { display: flex; align-items: center; gap: 10px; border: 1px solid var(--divider-color); border-radius: 12px; padding: 8px 10px; }
.chip ha-icon { color: var(--secondary-text-color); flex: none; }
.chip ha-icon.sun { color: #facc15; }
.cv { font-size: 16px; font-weight: 500; }
.cl { font-size: 12px; color: var(--secondary-text-color); }
.wrap { position: relative; touch-action: pan-y; }
svg { display: block; overflow: visible; }
.gl { stroke: var(--divider-color); stroke-width: 1; }
.ax { fill: var(--secondary-text-color); font-size: 11px; }
.temp { font-size: 11px; font-weight: 600; }
.sunband { fill: rgba(250, 204, 21, 0.14); }
.hl { fill: rgba(127, 127, 127, 0.14); }
.wx { position: absolute; top: 4px; transform: translateX(-50%); --mdc-icon-size: 20px; color: var(--secondary-text-color); }
.wx.sun { color: #facc15; }
.wx.rain { color: #60a5fa; }
.wind { position: absolute; top: 27px; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 1px; font-size: 10px; line-height: 1; color: var(--secondary-text-color); }
.wind ha-icon { --mdc-icon-size: 12px; }
.rainv { position: absolute; transform: translateX(-50%); font-size: 10px; line-height: 1; font-weight: 600; color: #60a5fa; white-space: nowrap; }
.tip { position: absolute; pointer-events: none; background: var(--card-background-color, #1c1c1c); color: var(--primary-text-color); border: 1px solid var(--divider-color); border-radius: 8px; padding: 8px 10px; font-size: 12px; line-height: 1.55; box-shadow: 0 2px 10px rgba(0, 0, 0, 0.35); z-index: 2; white-space: nowrap; }
.dot { display: inline-block; width: 9px; height: 9px; border-radius: 2px; margin-right: 6px; box-sizing: border-box; }
.legend { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px 14px; font-size: 12px; color: var(--secondary-text-color); margin-top: 6px; }
.legend span { display: inline-flex; align-items: center; }
.msg { font-size: 12px; color: var(--secondary-text-color); text-align: center; min-height: 0; }
.msg.err { color: var(--error-color, #db4437); }
`;

class EnergieMeteoCard extends HTMLElement {
  setConfig(config) {
    if (!config || !Array.isArray(config.grid) || !config.grid.length)
      throw new Error("Indiquez au moins une entité d'index réseau dans « grid »");
    this._config = {
      ...DEFAULTS,
      ...config,
      grid: config.grid.map((g, i) =>
        typeof g === "string" ? { entity: g, color: GRID_COLORS[i % 4] } : { color: GRID_COLORS[i % 4], ...g }
      ),
    };
    if (!this._mode) {
      let saved;
      try {
        saved = window.localStorage.getItem(MODE_KEY);
      } catch (e) {
        saved = undefined;
      }
      const ok = (m) => MODES.some(([k]) => k === m);
      this._mode = ok(saved) ? saved : ok(this._config.default_period) ? this._config.default_period : "day";
    }
    if (!this.shadowRoot) this._build();
    this._data = undefined;
    if (this._range) this._load();
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._range) this._go(this._mode, new Date());
  }

  getCardSize() {
    return 9;
  }

  getGridOptions() {
    return { columns: "full", min_columns: 6, rows: "auto" };
  }

  connectedCallback() {
    if (this._ro && this._wrap) this._ro.observe(this._wrap);
    if (this._range) {
      // Retour sur la page : on revient à la période en cours si on la suivait, sinon simple rechargement.
      if (this._current && this._range.end.getTime() < Date.now()) this._go(this._mode, new Date());
      else this._arm();
    }
  }

  disconnectedCallback() {
    this._closeCal();
    clearInterval(this._timer);
    this._timer = undefined;
    if (this._ro) this._ro.disconnect();
  }

  _build() {
    const root = this.attachShadow({ mode: "open" });
    root.innerHTML = `<style>${STYLE}</style>
      <ha-card>
        <div class="head">
          <div class="titles"><ha-icon icon="mdi:lightning-bolt"></ha-icon>
            <div><div class="title"></div><div class="sub"></div></div></div>
          <div class="ctrl">
            <button class="today" data-today title="Revenir à aujourd'hui">Aujourd'hui</button>
            <div class="modes">${MODES.map(([k, l]) => `<button data-mode="${k}">${l}</button>`).join("")}</div>
            <div class="nav"><button data-nav="-1" title="Précédent"><ha-icon icon="mdi:chevron-left"></ha-icon></button>
              <button class="period" data-pick title="Choisir une date">…</button>
              <button data-nav="1" title="Suivant"><ha-icon icon="mdi:chevron-right"></ha-icon></button>
              <div class="cal" hidden></div></div>
          </div>
        </div>
        <div class="chips"></div>
        <div class="wrap"><div class="plot"></div><div class="tip" hidden></div></div>
        <div class="legend"></div>
        <div class="msg"></div>
      </ha-card>`;
    this._wrap = root.querySelector(".wrap");
    root.addEventListener("click", (e) => {
      const t = e.target.closest ? e.target : null;
      if (!t) return;
      const cn = t.closest("[data-cnav]");
      if (cn) return cn.disabled ? undefined : this._calShift(Number(cn.dataset.cnav));
      const cd = t.closest("[data-cday]");
      if (cd) return cd.disabled ? undefined : this._go("day", new Date(Number(cd.dataset.cday)));
      const cm = t.closest("[data-cmonth]");
      if (cm) return cm.disabled ? undefined : this._go("month", new Date(Number(cm.dataset.cmonth)));
      const cy = t.closest("[data-cyear]");
      if (cy) return cy.disabled ? undefined : this._go("year", new Date(Number(cy.dataset.cyear), 0, 1));
      const nav = t.closest("[data-nav]");
      if (nav && !nav.disabled) return this._shift(Number(nav.dataset.nav));
      const mode = t.closest("[data-mode]");
      if (mode) return this._go(mode.dataset.mode, this._mode === mode.dataset.mode ? this._range.start : this._refFor(mode.dataset.mode));
      if (t.closest("[data-today]")) return this._go("day", new Date());
      if (t.closest("[data-pick]")) this._toggleCal();
    });
    this._wrap.addEventListener("pointermove", (e) => this._hover(e));
    this._wrap.addEventListener("pointerdown", (e) => this._hover(e));
    this._wrap.addEventListener("pointerleave", () => this._hover(null));
    if (window.ResizeObserver) {
      this._ro = new ResizeObserver((entries) => {
        const w = Math.round(entries[0].contentRect.width);
        if (w && w !== this._width) {
          this._width = w;
          this._renderChart();
        }
      });
      this._ro.observe(this._wrap);
    }
  }

  /**
   * Date de référence quand on change de mode : aujourd'hui si la période affichée le contient, sinon son début
   * (pour une semaine : le premier lundi de la période, pour ne pas déborder sur le mois précédent).
   */
  _refFor(mode) {
    if (!this._range) return new Date();
    const now = Date.now();
    if (this._range.start.getTime() <= now && now <= this._range.end.getTime()) return new Date();
    const ref = new Date(this._range.start);
    if (mode === "week") ref.setDate(ref.getDate() + ((8 - ref.getDay()) % 7));
    return ref;
  }

  /** Affiche la période du mode donné qui contient ref, et retient le mode. */
  _go(mode, ref) {
    this._closeCal();
    if (!MODES.some(([k]) => k === mode)) mode = "day";
    if (mode !== this._mode) {
      this._mode = mode;
      try {
        window.localStorage.setItem(MODE_KEY, mode);
      } catch (e) {
        /* stockage indisponible : le mode n'est simplement pas retenu */
      }
    }
    const r = rangeFor(mode, ref);
    const now = Date.now();
    this._current = r.start.getTime() <= now && now <= r.end.getTime();
    this._setRange(r.start, r.end);
    this._renderCtrl();
  }

  _setRange(start, end) {
    const same =
      this._range && this._range.start.getTime() === start.getTime() && this._range.end.getTime() === end.getTime();
    if (same && Date.now() - (this._loadedAt || 0) < 60000) return;
    this._range = { start, end };
    this._load();
    this._arm();
  }

  /** Rafraîchit toutes les 5 min tant que la période n'est pas finie ; passe au jour (mois…) suivant à minuit. */
  _arm() {
    clearInterval(this._timer);
    this._timer = undefined;
    if (!this._range || this._range.end.getTime() <= Date.now()) return;
    this._timer = setInterval(() => {
      if (this._current && this._range.end.getTime() < Date.now()) this._go(this._mode, new Date());
      else this._load();
    }, 5 * 60000);
  }

  _shift(dir) {
    if (!this._range) return;
    const ref = new Date(this._range.start);
    if (this._mode === "week") ref.setDate(ref.getDate() + 7 * dir);
    else if (this._mode === "month") ref.setMonth(ref.getMonth() + dir, 1);
    else if (this._mode === "year") ref.setFullYear(ref.getFullYear() + dir, 0, 1);
    else ref.setDate(ref.getDate() + dir);
    this._go(this._mode, ref);
  }

  /**
   * Calendrier intégré (sans les boutons « Effacer » / « Aujourd'hui » du calendrier du navigateur).
   * Jour ou Semaine : les jours d'un mois, un clic affiche ce jour ; Mois : les 12 mois d'une année ; Année : 12 années.
   */
  _toggleCal() {
    const cal = this.shadowRoot.querySelector(".cal");
    if (!this._range) return;
    if (!cal.hidden) return this._closeCal();
    this._calRef = new Date(this._range.start);
    cal.hidden = false;
    this._renderCal();
    const pick = this.shadowRoot.querySelector("[data-pick]");
    this._onDoc = (e) => {
      const path = e.composedPath();
      if (!path.includes(cal) && !path.includes(pick)) this._closeCal();
    };
    this._onKey = (e) => {
      if (e.key === "Escape") this._closeCal();
    };
    document.addEventListener("pointerdown", this._onDoc, true);
    document.addEventListener("keydown", this._onKey);
  }

  _closeCal() {
    const cal = this.shadowRoot && this.shadowRoot.querySelector(".cal");
    if (cal) cal.hidden = true;
    if (this._onDoc) document.removeEventListener("pointerdown", this._onDoc, true);
    if (this._onKey) document.removeEventListener("keydown", this._onKey);
    this._onDoc = undefined;
    this._onKey = undefined;
  }

  _calShift(dir) {
    const r = this._calRef;
    if (this._mode === "month") r.setFullYear(r.getFullYear() + dir, 0, 1);
    else if (this._mode === "year") r.setFullYear(r.getFullYear() + 12 * dir, 0, 1);
    else r.setMonth(r.getMonth() + dir, 1);
    this._renderCal();
  }

  _renderCal() {
    const cal = this.shadowRoot.querySelector(".cal");
    const now = new Date();
    const today = startOfDay(now).getTime();
    const rs = this._range.start.getTime();
    const re = this._range.end.getTime();
    const ref = this._calRef;
    const head = (label, nextOff) =>
      `<div class="cal-h"><button data-cnav="-1" title="Précédent"><ha-icon icon="mdi:chevron-left"></ha-icon></button>` +
      `<span>${esc(label)}</span><button data-cnav="1" title="Suivant"${nextOff ? " disabled" : ""}><ha-icon icon="mdi:chevron-right"></ha-icon></button></div>`;
    let html;
    if (this._mode === "year") {
      const last = ref.getFullYear() + ((now.getFullYear() - ref.getFullYear()) % 12 + 12) % 12;
      let cells = "";
      for (let y = last - 11; y <= last; y++) {
        const cls = [y === new Date(rs).getFullYear() ? "sel" : "", y === now.getFullYear() ? "now" : ""].join(" ");
        cells += `<button data-cyear="${y}" class="${cls}"${y > now.getFullYear() ? " disabled" : ""}>${y}</button>`;
      }
      html = head(`${last - 11} – ${last}`, last >= now.getFullYear()) + `<div class="cal-g m">${cells}</div>`;
    } else if (this._mode === "month") {
      const y = ref.getFullYear();
      let cells = "";
      for (let m = 0; m < 12; m++) {
        const t = new Date(y, m, 1);
        const cls = [t.getTime() === rs ? "sel" : "", y === now.getFullYear() && m === now.getMonth() ? "now" : ""].join(" ");
        const lab = t.toLocaleDateString("fr-FR", { month: "short" });
        cells += `<button data-cmonth="${t.getTime()}" class="${cls}"${t > now ? " disabled" : ""}>${esc(lab)}</button>`;
      }
      html = head(String(y), y >= now.getFullYear()) + `<div class="cal-g m">${cells}</div>`;
    } else {
      const y = ref.getFullYear();
      const m = ref.getMonth();
      const first = new Date(y, m, 1);
      const days = new Date(y, m + 1, 0).getDate();
      let cells = ["L", "M", "M", "J", "V", "S", "D"].map((d) => `<span class="wd">${d}</span>`).join("");
      cells += "<span></span>".repeat((first.getDay() + 6) % 7);
      for (let d = 1; d <= days; d++) {
        const t = new Date(y, m, d).getTime();
        const cls = [t >= rs && t <= re ? "sel" : "", t === today ? "now" : ""].join(" ");
        cells += `<button data-cday="${t}" class="${cls}"${t > today ? " disabled" : ""}>${d}</button>`;
      }
      const lab = first.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
      html = head(lab, y > now.getFullYear() || (y === now.getFullYear() && m >= now.getMonth())) + `<div class="cal-g">${cells}</div>`;
    }
    cal.innerHTML = html;
  }

  _renderCtrl() {
    const root = this.shadowRoot;
    if (!root || !this._range) return;
    root.querySelectorAll("[data-mode]").forEach((b) => b.classList.toggle("on", b.dataset.mode === this._mode));
    root.querySelector(".period").textContent = periodLabel(
      this._range.start,
      this._range.end,
      this._mode === "day" ? "hour" : "day"
    );
    root.querySelector('[data-nav="1"]').disabled = this._range.end.getTime() >= Date.now();
    root.querySelector("[data-today]").disabled = this._mode === "day" && !!this._current;
  }

  async _load() {
    if (!this._hass || !this._range || !this._config) return;
    const c = this._config;
    const { start, end } = this._range;
    const span = (end - start) / DAY;
    const period = span <= 2.1 ? "hour" : span <= 62 ? "day" : "month";
    const ids = [
      ...c.grid.map((g) => g.entity),
      c.solar,
      c.temperature,
      c.sunshine,
      c.illuminance,
      c.rain,
      c.wind_speed,
      c.wind_direction,
      c.wind_gust,
    ].filter(Boolean);
    const q = (statistic_ids, p, types) =>
      this._hass.callWS({
        type: "recorder/statistics_during_period",
        start_time: start.toISOString(),
        end_time: end.toISOString(),
        statistic_ids,
        period: p,
        types,
      });
    const token = (this._token = (this._token || 0) + 1);
    this._setMsg("Chargement…");
    try {
      const [main, dur, sunHourly] = await Promise.all([
        q(ids, period, ["change", "mean", "min", "max"]),
        // Par heure et non par jour : voir durByDay dans _compute (remise à zéro tardive à minuit).
        c.sunshine_duration ? q([c.sunshine_duration], "hour", ["max"]) : {},
        (c.sunshine || c.illuminance) && period !== "hour"
          ? q([c.sunshine, c.illuminance].filter(Boolean), "hour", ["mean"])
          : {},
      ]);
      if (token !== this._token) return;
      this._error = undefined;
      this._data = this._compute(period, main, dur, period === "hour" ? main : sunHourly);
      this._loadedAt = Date.now();
    } catch (err) {
      if (token !== this._token) return;
      this._error = (err && err.message) || String(err);
    }
    this._render();
  }

  _compute(period, main, dur, sunHourly) {
    const c = this._config;
    const lat = this._hass && this._hass.config ? this._hass.config.latitude : undefined;
    const lon = this._hass && this._hass.config ? this._hass.config.longitude : undefined;
    const idx = indexStats(main);
    const now = Date.now();
    const get = (id, t, k) => {
      if (!id || !idx[id]) return null;
      const r = idx[id].get(t);
      return r && r[k] != null ? r[k] : null;
    };
    // Taux d'ensoleillement d'une heure : statistique du capteur, sinon recalculé depuis les lux de la station.
    const idxH = period === "hour" ? idx : indexStats(sunHourly);
    const sunPct = (t) => {
      const sr = c.sunshine && idxH[c.sunshine] && idxH[c.sunshine].get(t);
      if (sr && sr.mean != null) return sr.mean;
      const lr = c.illuminance && idxH[c.illuminance] && idxH[c.illuminance].get(t);
      if (!lr || lr.mean == null || lat == null || lon == null) return null;
      const el = sunElevation(new Date(t + HOUR / 2), lat, lon);
      return el < 5 ? 0 : Math.min(150, (100 * lr.mean) / clearSkyLux(el));
    };
    // Heures de soleil par jour : capteur history_stats (max horaire du jour) sinon estimation par heures « ensoleillées ».
    // Le capteur se remet à zéro quelques dizaines de secondes après minuit : l'heure 00:00-01:00 garde
    // encore la valeur de la veille dans son max. On l'ignore (il n'y a jamais de soleil à cette heure-là).
    const durByDay = new Map();
    for (const r of (dur && dur[c.sunshine_duration]) || []) {
      const t = toMs(r.start);
      if (r.max == null || new Date(t).getHours() === 0) continue;
      const k = startOfDay(t).getTime();
      durByDay.set(k, Math.max(durByDay.get(k) || 0, r.max));
    }
    const estByDay = new Map();
    const hours = new Set();
    for (const id of [c.sunshine, c.illuminance]) if (id && idxH[id]) for (const t of idxH[id].keys()) hours.add(t);
    for (const t of hours) {
      const pct = sunPct(t);
      if (pct == null) continue;
      const k = startOfDay(t).getTime();
      estByDay.set(k, (estByDay.get(k) || 0) + (pct >= c.sunny_threshold ? 1 : 0));
    }
    const sunshineHours = (from, to) => {
      let h = 0;
      let est = false;
      let any = false;
      for (let d = startOfDay(from); d.getTime() < to; d.setDate(d.getDate() + 1)) {
        const k = d.getTime();
        if (durByDay.has(k)) {
          h += durByDay.get(k);
          any = true;
        } else if (estByDay.has(k)) {
          h += estByDay.get(k);
          any = est = true;
        }
      }
      return any ? { h, est } : null;
    };

    const rows = makeBuckets(this._range.start, this._range.end, period).map((b) => {
      const grid = c.grid.map((g) => {
        const v = get(g.entity, b.start, "change");
        return v == null ? null : Math.max(0, v);
      });
      const sv = get(c.solar, b.start, "change");
      const r = {
        ...b,
        grid,
        solar: sv == null ? null : Math.max(0, sv),
        future: b.start > now,
        temp: get(c.temperature, b.start, "mean"),
        tmin: get(c.temperature, b.start, "min"),
        tmax: get(c.temperature, b.start, "max"),
        sun: period === "hour" ? sunPct(b.start) : null,
        rain: get(c.rain, b.start, "change"),
        ws: get(c.wind_speed, b.start, "mean"),
        wd: get(c.wind_direction, b.start, "mean"),
        gust: get(c.wind_gust, b.start, "max"),
      };
      if (r.rain != null) r.rain = Math.max(0, r.rain);
      r.hasEnergy = grid.some((v) => v != null) || r.solar != null;
      r.total = grid.reduce((a, v) => a + (v || 0), 0) + (r.solar || 0);
      if (period !== "hour") {
        const sh = sunshineHours(b.start, b.end);
        if (sh) {
          r.sunH = sh.h;
          r.sunEst = sh.est;
        }
      }
      r.icon = this._icon(r, period, lat, lon);
      return r;
    });

    const sum = (f) => rows.reduce((a, r) => a + (f(r) || 0), 0);
    const withEnergy = rows.filter((r) => r.hasEnergy);
    const firstStart = withEnergy.length ? withEnergy[0].start : null;
    const lastEnd = withEnergy.length ? Math.min(withEnergy[withEnergy.length - 1].end, now) : null;
    const tmins = rows.map((r) => (r.tmin != null ? r.tmin : r.temp)).filter((v) => v != null);
    const tmaxs = rows.map((r) => (r.tmax != null ? r.tmax : r.temp)).filter((v) => v != null);
    let sunTot = null;
    if (period === "hour") sunTot = sunshineHours(this._range.start.getTime(), this._range.end.getTime());
    else {
      const parts = rows.filter((r) => r.sunH != null);
      if (parts.length) sunTot = { h: parts.reduce((a, r) => a + r.sunH, 0), est: parts.some((r) => r.sunEst) };
    }
    // Vent : moyenne pondérée par la durée de chaque colonne, plus forte rafale et son moment.
    let wSum = 0;
    let wDur = 0;
    let gust = null;
    for (const r of rows) {
      if (r.ws != null) {
        wSum += r.ws * (r.end - r.start);
        wDur += r.end - r.start;
      }
      if (r.gust != null && (!gust || r.gust > gust.v)) gust = { v: r.gust, at: r.start };
    }
    const gridTot = sum((r) => r.grid.reduce((a, v) => a + (v || 0), 0));
    const solarTot = sum((r) => r.solar);
    return {
      period,
      rows,
      totals: {
        grid: withEnergy.length ? gridTot : null,
        solar: withEnergy.length ? solarTot : null,
        avgKw: firstStart != null && lastEnd > firstStart ? (gridTot + solarTot) / ((lastEnd - firstStart) / HOUR) : null,
        sun: sunTot,
        tmin: tmins.length ? Math.min(...tmins) : null,
        tmax: tmaxs.length ? Math.max(...tmaxs) : null,
        rain: rows.some((r) => r.rain != null) ? sum((r) => r.rain) : null,
        wind: wDur ? wSum / wDur : null,
        gust,
      },
    };
  }

  _icon(r, period, lat, lon) {
    const c = this._config;
    if (r.future || period === "month") return null;
    const k = period === "hour" ? 1 : 5;
    if (r.rain != null && r.rain >= c.rain_min * k)
      return r.rain >= 2 * k ? "mdi:weather-pouring" : "mdi:weather-rainy";
    if (period === "hour") {
      const el = lat != null && lon != null ? sunElevation(new Date(r.start + HOUR / 2), lat, lon) : 30;
      if (el < 0) return r.temp != null || r.sun != null ? "mdi:weather-night" : null;
      if (r.sun == null) return null;
      if (el < 5) return new Date(r.start).getHours() < 12 ? "mdi:weather-sunset-up" : "mdi:weather-sunset-down";
      return r.sun >= c.sunny_threshold
        ? "mdi:weather-sunny"
        : r.sun >= c.partly_threshold
          ? "mdi:weather-partly-cloudy"
          : "mdi:weather-cloudy";
    }
    if (r.sunH == null) return null;
    const dl = lat != null && lon != null ? daylightHours(r.start, lat, lon) : 10;
    const ratio = dl > 0 ? r.sunH / dl : 0;
    return ratio >= 0.5 ? "mdi:weather-sunny" : ratio >= 0.2 ? "mdi:weather-partly-cloudy" : "mdi:weather-cloudy";
  }

  _setMsg(text, err = false) {
    const m = this.shadowRoot && this.shadowRoot.querySelector(".msg");
    if (!m) return;
    m.textContent = text || "";
    m.className = err ? "msg err" : "msg";
  }

  _render() {
    if (!this.shadowRoot || !this._config) return;
    const c = this._config;
    const root = this.shadowRoot;
    root.querySelector(".title").textContent = c.title;
    const d = this._data;
    const periodTxt = this._range ? periodLabel(this._range.start, this._range.end, d ? d.period : "hour") : "…";
    root.querySelector(".period").textContent = periodTxt;
    root.querySelector(".sub").textContent = d
      ? { hour: "Heure par heure", day: "Jour par jour", month: "Mois par mois" }[d.period]
      : "";
    this._setMsg(this._error ? `Erreur : ${this._error}` : "", !!this._error);

    const t = d ? d.totals : {};
    const chip = (icon, val, lab, cls = "") =>
      `<div class="chip"><ha-icon icon="${icon}" class="${cls}"></ha-icon><div><div class="cv">${val}</div><div class="cl">${lab}</div></div></div>`;
    const chips = [
      chip(
        "mdi:transmission-tower",
        t.grid != null ? `${fmt(t.grid, 1)} kWh` : "—",
        t.avgKw != null ? `Réseau · moy. ${fmt(t.avgKw, 1)} kW` : "Réseau"
      ),
    ];
    if (c.solar) chips.push(chip("mdi:solar-power-variant", t.solar != null ? `${fmt(t.solar, 1)} kWh` : "—", "Solaire"));
    if (c.sunshine || c.sunshine_duration || c.illuminance)
      chips.push(
        chip(
          "mdi:white-balance-sunny",
          t.sun ? `${t.sun.est ? "≈ " : ""}${fmt(t.sun.h, 1)} h` : "—",
          "Ensoleillement",
          "sun"
        )
      );
    if (c.temperature)
      chips.push(
        chip("mdi:thermometer", t.tmin != null ? `${fmt(t.tmin, 0)}° / ${fmt(t.tmax, 0)}°` : "—", "Min / max")
      );
    if (c.wind_speed || c.wind_gust) {
      const ws = t.wind != null ? fmt(t.wind, 0) : "—";
      const g = t.gust;
      const val = c.wind_gust ? `${ws} / ${g ? fmt(g.v, 0) : "—"} km/h` : `${ws} km/h`;
      let when = "";
      if (g && d) {
        const at = new Date(g.at);
        when =
          d.period === "hour"
            ? ` · ${at.getHours()} h`
            : d.period === "day"
              ? ` · ${this._mode === "week" ? at.toLocaleDateString("fr-FR", { weekday: "short" }) : `le ${at.getDate()}`}`
              : ` · ${at.toLocaleDateString("fr-FR", { month: "short" })}`;
      }
      chips.push(chip("mdi:weather-windy", val, c.wind_gust ? `Vent moy. / rafale${when}` : "Vent moyen"));
    }
    root.querySelector(".chips").innerHTML = chips.join("");

    const leg = c.grid.map((g) => [g.color, g.name || g.entity]);
    if (c.solar) leg.push([c.solar_color, "Solaire"]);
    const sw = (col) => `background:${esc(col)}73;border:1.5px solid ${esc(col)}`;
    let legend = leg.map(([col, name]) => `<span><i class="dot" style="${sw(col)}"></i>${esc(name)}</span>`).join("");
    if (d && d.period === "hour" && (c.sunshine || c.illuminance))
      legend += `<span><i class="dot" style="background:rgba(250,204,21,.45)"></i>Heures ensoleillées</span>`;
    if (c.temperature)
      legend += `<span><i class="dot" style="background:${esc(c.temperature_color)}"></i>Température (°C)</span>`;
    if (c.wind_speed) legend += `<span><ha-icon icon="mdi:navigation" style="--mdc-icon-size:12px;margin-right:4px"></ha-icon>Vent (km/h)</span>`;
    if (c.rain) legend += `<span><i class="dot" style="background:#60a5fa"></i>Pluie (mm)</span>`;
    root.querySelector(".legend").innerHTML = legend;
    this._renderChart();
  }

  _renderChart() {
    if (!this.shadowRoot) return;
    const plot = this.shadowRoot.querySelector(".plot");
    if (!this._data || !this._config) {
      plot.innerHTML = "";
      return;
    }
    const out = this._chartHtml(Math.max(280, this._width || this._wrap.clientWidth || 600));
    plot.innerHTML = out.html;
    this._layout = out.layout;
    this._hover(null);
  }

  /** Construit le SVG et la couche d'icônes ; méthode pure (testable hors navigateur). */
  _chartHtml(W) {
    const c = this._config;
    const { rows, period } = this._data;
    const n = rows.length || 1;
    const H = c.height;
    const line = c.temperature_style === "line" && c.temperature;
    const padL = 34;
    const padR = line ? 34 : 8;
    const windTop = 27;
    const rainTop = c.wind_speed ? 53 : 27;
    const iconH = 30 + (c.wind_speed ? 24 : 0) + (c.rain ? 14 : 0);
    const top = iconH + 18;
    const bottom = 22;
    const plotH = H - top - bottom;
    const colW = (W - padL - padR) / n;
    const barW = Math.max(2, Math.min(colW * 0.7, 44));
    const xc = (i) => padL + i * colW + colW / 2;
    const maxV = Math.max(0, ...rows.map((r) => r.total));
    const step = niceStep((maxV || 1) / 4);
    const ymax = Math.max(step, Math.ceil((maxV * 1.08) / step) * step);
    const y = (v) => top + plotH * (1 - v / ymax);
    let s = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;

    if (period === "hour") {
      for (let i = 0; i < n; i++) {
        if (!(rows[i].sun >= c.sunny_threshold)) continue;
        let j = i;
        while (j + 1 < n && rows[j + 1].sun >= c.sunny_threshold) j++;
        s += `<rect class="sunband" x="${padL + i * colW + 1}" y="2" width="${(j - i + 1) * colW - 2}" height="${top + plotH - 2}" rx="8"/>`;
        i = j;
      }
    }
    s += `<rect id="hl" class="hl" x="0" y="2" width="0" height="${top + plotH - 2}" rx="6" visibility="hidden"/>`;
    for (let v = 0; v <= ymax + 1e-9; v += step) {
      const yy = y(v).toFixed(1);
      s += `<line class="gl" x1="${padL}" x2="${W - padR}" y1="${yy}" y2="${yy}"/>`;
      s += `<text class="ax" x="${padL - 6}" y="${(+yy + 4).toFixed(1)}" text-anchor="end">${fmt(v, 2)}</text>`;
    }
    s += `<text class="ax" x="${padL - 6}" y="${top - 8}" text-anchor="end">kWh</text>`;

    // Barres empilées : remplissage semi-transparent + contour, coins arrondis en haut du dernier segment.
    const op = c.bar_opacity;
    rows.forEach((r, i) => {
      if (!r.hasEnergy) return;
      const parts = r.grid.map((v, k) => [v, c.grid[k].color]);
      parts.push([r.solar, c.solar_color]);
      const segs = parts.filter(([v]) => v > 0);
      const x0 = xc(i) - barW / 2;
      let acc = 0;
      segs.forEach(([v, col], k) => {
        const y1 = y(acc + v);
        const y0 = y(acc);
        acc += v;
        const h = Math.max(1, y0 - y1);
        const rad = k === segs.length - 1 ? Math.min(barW / 3, h, 6) : 0;
        const a = (n) => n.toFixed(1);
        const d =
          `M${a(x0)},${a(y0)}V${a(y0 - h + rad)}` +
          (rad ? `Q${a(x0)},${a(y0 - h)} ${a(x0 + rad)},${a(y0 - h)}H${a(x0 + barW - rad)}Q${a(x0 + barW)},${a(y0 - h)} ${a(x0 + barW)},${a(y0 - h + rad)}` : `H${a(x0 + barW)}`) +
          `V${a(y0)}Z`;
        const sw = barW >= 6 ? 1.5 : 0;
        s += `<path d="${d}" fill="${esc(col)}" fill-opacity="${op}" stroke="${esc(col)}" stroke-width="${sw}" stroke-linejoin="round"/>`;
      });
    });

    const lblEvery = Math.max(1, Math.ceil(40 / colW));
    rows.forEach((r, i) => {
      const dt = new Date(r.start);
      let lab;
      if (period === "hour") {
        const every = [1, 2, 3, 4, 6, 12].find((k) => k >= lblEvery) || 12;
        if (dt.getHours() % every) return;
        lab = `${pad2(dt.getHours())}:00`;
      } else if (period === "day") {
        if (i % lblEvery) return;
        lab = String(dt.getDate());
      } else {
        if (i % lblEvery) return;
        lab = dt.toLocaleDateString("fr-FR", { month: "short" });
      }
      s += `<text class="ax" x="${xc(i).toFixed(1)}" y="${H - 6}" text-anchor="middle">${esc(lab)}</text>`;
    });

    if (c.temperature) {
      const tc = esc(c.temperature_color);
      if (line) {
        const lows = rows.map((r) => (r.tmin != null ? r.tmin : r.temp)).filter((v) => v != null);
        const highs = rows.map((r) => (r.tmax != null ? r.tmax : r.temp)).filter((v) => v != null);
        if (lows.length) {
          const lo = Math.floor(Math.min(...lows)) - 1;
          const hi = Math.ceil(Math.max(...highs)) + 1;
          const yt = (v) => top + plotH * (1 - (v - lo) / (hi - lo));
          const tstep = niceStep((hi - lo) / 4);
          for (let v = Math.ceil(lo / tstep) * tstep; v <= hi; v += tstep)
            s += `<text class="ax" x="${W - padR + 4}" y="${(yt(v) + 4).toFixed(1)}" fill="${tc}">${fmt(v, 0)}°</text>`;
          let dpath = "";
          let pen = false;
          rows.forEach((r, i) => {
            if (r.temp == null) {
              pen = false;
              return;
            }
            dpath += `${pen ? "L" : "M"}${xc(i).toFixed(1)},${yt(r.temp).toFixed(1)}`;
            pen = true;
          });
          s += `<path d="${dpath}" fill="none" stroke="${tc}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
          rows.forEach((r, i) => {
            if (r.temp != null && n <= 40)
              s += `<circle cx="${xc(i).toFixed(1)}" cy="${yt(r.temp).toFixed(1)}" r="2.5" fill="${tc}"/>`;
          });
        }
      } else {
        const every =
          period === "hour" ? Math.max(c.temperature_step, Math.ceil(28 / colW)) : Math.max(1, Math.ceil(26 / colW));
        rows.forEach((r, i) => {
          if (r.temp == null) return;
          const key = period === "hour" ? new Date(r.start).getHours() : i;
          if (key % every) return;
          const yy = (r.hasEnergy ? y(r.total) : y(0)) - 6;
          s += `<text class="temp" x="${xc(i).toFixed(1)}" y="${yy.toFixed(1)}" text-anchor="middle" fill="${tc}">${fmt(r.temp, 0)}°</text>`;
        });
      }
    }
    s += `</svg>`;

    // Ligne du haut : icône météo, puis vent, puis pluie. Sur écran étroit, les colonnes sont regroupées
    // (pluie additionnée, vent le plus fort du groupe, icône de pluie prioritaire).
    let ov = "";
    const group = Math.max(1, Math.ceil(24 / colW));
    const rainMin = c.rain_min * (period === "hour" ? 1 : 5);
    for (let i = 0; i < n; i += group) {
      const g = rows.slice(i, i + group).filter((r) => !r.future);
      if (!g.length) continue;
      const left = (padL + (i + g.length / 2) * colW).toFixed(1);
      const rainy = g.find((r) => r.icon && (r.icon.includes("rain") || r.icon.includes("pour")));
      const icon = (rainy || g[0]).icon;
      if (icon) {
        const cls = icon === "mdi:weather-sunny" ? "sun" : icon.includes("rain") || icon.includes("pour") ? "rain" : "";
        ov += `<ha-icon class="wx ${cls}" icon="${icon}" style="left:${left}px"></ha-icon>`;
      }
      const windy = g.filter((r) => r.ws != null).sort((a, b) => b.ws - a.ws)[0];
      if (c.wind_speed && windy && windy.ws >= c.wind_min) {
        const arrow =
          windy.wd != null
            ? `<ha-icon icon="mdi:navigation" style="transform:rotate(${Math.round(windy.wd + 180)}deg)"></ha-icon>`
            : "";
        ov += `<div class="wind" style="left:${left}px;top:${windTop}px" title="Vent de ${windy.wd != null ? dirName(windy.wd) : "?"}">${arrow}<span>${fmt(windy.ws, 0)}</span></div>`;
      }
      const rain = g.reduce((a, r) => a + (r.rain || 0), 0);
      if (c.rain && rain >= rainMin / 2)
        ov += `<div class="rainv" style="left:${left}px;top:${rainTop}px" title="Pluie (mm)">${fmt(rain, rain >= 10 ? 0 : 1)}</div>`;
    }

    return { html: s + ov, layout: { W, H, padL, padR, colW, n, top, plotH } };
  }

  _hover(e) {
    const root = this.shadowRoot;
    if (!root) return;
    const tip = root.querySelector(".tip");
    const hl = root.getElementById("hl");
    const L = this._layout;
    const hide = () => {
      tip.hidden = true;
      if (hl) hl.setAttribute("visibility", "hidden");
    };
    if (!e || !L || !this._data) return hide();
    const rect = this._wrap.getBoundingClientRect();
    const i = Math.floor((e.clientX - rect.left - L.padL) / L.colW);
    const r = this._data.rows[i];
    if (!r || r.future || (!r.hasEnergy && r.temp == null)) return hide();
    if (hl) {
      hl.setAttribute("x", (L.padL + i * L.colW).toFixed(1));
      hl.setAttribute("width", L.colW.toFixed(1));
      hl.setAttribute("visibility", "visible");
    }
    tip.innerHTML = this._tipHtml(r);
    tip.hidden = false;
    const cx = L.padL + (i + 0.5) * L.colW;
    const tw = tip.offsetWidth;
    let left = cx + 14;
    if (left + tw > L.W) left = cx - 14 - tw;
    tip.style.left = `${Math.max(0, left)}px`;
    tip.style.top = `${L.top}px`;
  }

  _tipHtml(r) {
    const c = this._config;
    const p = this._data.period;
    const d = new Date(r.start);
    const dot = (col) => `<i class="dot" style="background:${esc(col)}73;border:1.5px solid ${esc(col)}"></i>`;
    const head =
      p === "hour"
        ? `${hhmm(d)} – ${hhmm(new Date(r.end))}`
        : p === "day"
          ? d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })
          : d.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
    const L = [`<b>${esc(head)}</b>`];
    c.grid.forEach((g, k) => {
      if (r.grid[k] > 0) L.push(`${dot(g.color)}${esc(g.name || g.entity)} : ${fmt(r.grid[k], 2)} kWh`);
    });
    if (r.solar > 0) L.push(`${dot(c.solar_color)}Solaire : ${fmt(r.solar, 2)} kWh`);
    if (r.hasEnergy)
      L.push(`Total : <b>${fmt(r.total, 2)} kWh</b>${p === "hour" ? ` (≈ ${fmt(r.total, 1)} kW en moyenne)` : ""}`);
    if (p === "hour" && r.sun != null) L.push(`Soleil : ${fmt(r.sun, 0)} %`);
    if (p !== "hour" && r.sunH != null) L.push(`Soleil : ${r.sunEst ? "≈ " : ""}${fmt(r.sunH, 1)} h`);
    if (r.temp != null)
      L.push(
        `Température : ${fmt(r.temp, 1)} °C${r.tmin != null && r.tmax != null ? ` (${fmt(r.tmin, 1)} / ${fmt(r.tmax, 1)})` : ""}`
      );
    if (r.rain != null) L.push(`Pluie : ${fmt(r.rain, 1)} mm`);
    if (r.ws != null)
      L.push(
        `Vent : ${fmt(r.ws, 0)} km/h${r.wd != null ? ` de ${dirName(r.wd)}` : ""}${r.gust != null ? `, rafales ${fmt(r.gust, 0)} km/h` : ""}`
      );
    return L.join("<br>");
  }
}

if (!customElements.get("energie-meteo-card")) {
  customElements.define("energie-meteo-card", EnergieMeteoCard);
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: "energie-meteo-card",
    name: "Énergie & météo",
    description: "Consommation HC/HP + solaire avec soleil, pluie, vent et température",
  });
  console.info(`%c ENERGIE-METEO-CARD %c ${CARD_VERSION} `, "background:#10b981;color:#fff", "");
}
