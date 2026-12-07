/* Kuni Device Card — a Home Assistant dashboard card for the Kuni scent diffuser
 * (integration: https://github.com/taltaub22/Kuni-HomeAssistant).
 * Shows the device, the fill level of every loaded scent, and lets you switch
 * scent, power, intensity and the run timer. Only standard HA services are used. */
const KUNI_DOMAIN = "kuni";
// The devices come from what Home Assistant already gave the page; only this integration's entity entries are read
// (for their unique ids), not the whole registry of every entity in the house (over a megabyte on a big system).
// Older Home Assistant, or before the page has the lists: the full lists, as before.
const quickRegistry = async (hass, domain) => {
  const devices = Object.values(hass.devices || {});
  const ids = Object.values(hass.entities || {}).filter((e) => e.platform === domain).map((e) => e.entity_id);
  if (devices.length && ids.length) {
    try {
      const got = await hass.callWS({ type: "config/entity_registry/get_entries", entity_ids: ids });
      return [devices, Object.values(got || {}).filter(Boolean)];
    } catch (_) { /* the full lists below */ }
  }
  return Promise.all([hass.callWS({ type: "config/device_registry/list" }), hass.callWS({ type: "config/entity_registry/list" })]);
};
const KUNI_VERSION = "0.3.13";
// The KUNI logo ships with the card (logo: none shows the maker's name, logo: <url> overrides).
const KUNI_LOGO = "data:image/webp;base64,UklGRj4GAABXRUJQVlA4TDEGAAAvv8AvAPVQmq1tkaT8Q7p03HF3d3d3d3d3d3cfa/kn+WV2DVm5xf3DId8i3BMn48G1I2rixZNg9aJNFCw6cPJdIfX1AmLbRpLk3N5XovsYt20jqf9uN75nX/2fgJ7dNf6/xv/X+P/qkHY0c+FWbOPLpB26dz6dAzabKtWK12YbzciBWfdKTbyFpmXv3AHd+wJ07XASqIq3YOW2qIAIS+SysRg5XlpAQXLsgTGLl8v18Ak5Jg8TWrF19MRctzanAFshOndhEC3ZMQAXaeuTD8c7E/JQSHtOzSnCHFaYXvNp749h4Wy3BBddRPOWUh0wPMLHIVw4OiwZ065wRFFFuMwNu6p6VKvX80ZQOIQrtkGCiypHh41FU/EOtGa+dvpCo1qtZ43kogqrSEWtgeNlGC4swvGSgogiuvhhmKoabLb9jDw0wo0jAS6ScmzAGYtXpXU6gsIjyRyXTkcUQQ5nuGpVNXA2V3WEQFLyrlqc7jTB9aq01T9HU31zXdtittW6IyIPkzZG1ssdUdQ4YPkfVq5s0sao+jBRmITTdRguWijHxGFZzljMhV61bsXIERb1qJa3MwAUGePqxJ3LgZPHubyseBMzt2e5PU4UCrVj7KvEIxwvrnDRMXkHXAgbLNWWsJgfabVPCHAIhw673jGLNj3C5XoYwkXFBL0Sjh/XLMP+VmnCYh4oev27JHTtEJbbvm/F7JHmLHXKu1soEkQr3kxarJmyipkHf9t6QY7QDKnnD1hMXmMPV3R7gosG0aIpq5gHirfXKrYb9uxyhInOHP5pqYioHW6XDLd0umiQAfFXLXvz9E4c4RCiynsXDcAmlLKICMdrZkRFQB0crzvwVIcctdDmVchNHGbU9oCIiCanAiKGm4uVSQ8AIWxdPhz41GQPxwsLRYWa1I7ypnc6h9B1vXNYfI25o4kIJwcQdqNIUB/hij2PvEaiZwIo0LFoH5kGhC+qlVVEpDFjoT0pi4BCLXjD7lc1CMd7En6qiYg9coQLkNPelLEprgUcNuHUejjdHQ8af6l7j+jwvUPxMlh1Tq1B7ZB20iNyPxDm3POxlboFIQ/QtcNalFmfpTNc74gmPrxeMo8md20xtR6pe3acdT7gnKF6ZfWIlK53nfmInAIsvL3GBmnMos6Rzy105cOYah8xZatxLeBwIDZZvB02oj0i9W+cXul+wrqcskkaY+3Y0LND7sjjsKpm1sTtHRmdjgy3PIiN5ozFWGzp5oy8BnB4MWaPqkTBxB25S4ZRF6smseXbRnzJAwDcQpRje+73UU1/BCjP81uAvWOjpSZu7j/B1YJw1mPVVEVEIgJ3YDdMrY9o/5iyTj5ivGTXswPgcDxaCZhsHi8e4D0vrKN/D6oYVSuX8wBUCzhssvxiPf71zjlaWGL248GYh5fZ6wfLyDri8Pj4+trPPo9INrwudl23bKJr1YV71V6/im/Bsvku3fsINSH6bYK+FiX0Fc7vhledoZlEtNhEk+T6zx1hgyVlH1HWZn9/f1NZ/G26CyKvDRwOxNc4SuDwSavgqY+IqNj2DY7ovOFeVh8RZWstqwRMxtY/iGoEh8Ul4yhBjm0wsxpARBqzFIccm1PVbIDe/53uhXCo3dkw9KoaJcixGaU1cO6OBSQtac1sVVfIcKgZHDbllCOFHLalhlXtBd2Cd+esvxR6j9TGvr9YmbojmgZEk4YZaztSAIdD6JtYrGggEC4dluRfirV4E+2Fsm1kq+UpOxCmARwOml7jeqZmmwSAw6frcNX7pa0DLCJa1lmqB7cAO6dxl1/aP4sMqEdVWLRZsZl13wkgmJbMqVWvrf6/QHBYXLNiT822vBlmau2H2FwHrPnt5igNAAecD1uleUrZK9pr7SSx739DHhDhst1OOJ/EjUaL1WOTZnLvonVPmvgAIvgsmj9X600K7104BCI6axzSEmvWynY4onPAjSNbRQdLtdUq7k2fPr0OHIi+++Oh2Lkj+FPXDqAv95k3o1XX5WSZ/OpKeYuJYHYAToedaRWZt4zRz0UK7bMX5tM1eA88ZwCQw5dwzLgfHoD7T319fX37j3d/CwoAwpv7TQdMfcYn/30XhDv2nHaknUh2nI114Br/X+P/a/x/tTgBAA==";
// Photo shipped next to the card (HACS installs both into www/community/kuni-device-card/).
const DEFAULT_PHOTO = "/local/community/kuni-device-card/kuni.webp";
const BAD_STATES = new Set(["unknown", "unavailable"]);
const SLOT_COUNT = 3;
const TIMER_PRESETS = [1800, 3600, 7200, 14400];
const SLOT_COLORS = ["#b48ad8", "#4fb3a4", "#e3a258", "#e58fb4", "#7fa7e6", "#9cc46a"];
// Default colour per known Kuni scent (override with the `scent_colors` option).
const SCENT_COLORS = { "bossa nova": "#e3a258", "chill out": "#4fb3a4", "soft": "#e58fb4" };
function scentColor(name, index, overrides = {}) {
  const key = String(name || "").trim().toLowerCase();
  const custom = Object.entries(overrides || {}).find(([k]) => k.trim().toLowerCase() === key)?.[1];
  if (custom && /^#[0-9a-f]{3,8}$/i.test(custom)) return custom;
  if (SCENT_COLORS[key]) return SCENT_COLORS[key];
  if (!key) return SLOT_COLORS[index % SLOT_COLORS.length];
  let hash = 0;
  for (const ch of key) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return SLOT_COLORS[hash % SLOT_COLORS.length];
}
const LOW_LEVEL = 20;
const MID_LEVEL = 50;
const registryCache = new WeakMap();
const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[c]));

// Semantic role -> [domain, unique-ID key]. Kuni unique IDs end with
// `_<hardware id>_<key>`, so renamed entities still resolve.
const ROLES = {
  power: ["switch", "power"],
  scent: ["select", "current_scent"],
  intensity: ["number", "intensity"],
  time_left: ["sensor", "time_left"],
  slot_1: ["sensor", "scent_slot_1"],
  slot_2: ["sensor", "scent_slot_2"],
  slot_3: ["sensor", "scent_slot_3"],
};

const TEXT = {
  he: {
    on: "פועל", off: "כבוי", unavailable: "לא זמין", scents: "הריחות שלי", intensity: "עוצמת פיזור",
    timer: "טיימר", no_timer: "ללא טיימר", left: "נותרו", active: "פעיל", empty: "ריק", low: "כמעט נגמר",
    slot: "קפסולה", turn_on: "הפעלה", turn_off: "כיבוי", select_scent: "בחירת ריח", not_found: "לא נמצא מכשיר Kuni. בחרו מכשיר בהגדרות הכרטיס.",
    registry_error: "לא ניתן לקרוא את רשימת המכשירים.", failed: "הפקודה נכשלה. נסו שוב.", min: "ד׳", hour: "ש׳",
    editor_device: "מכשיר", editor_name: "שם להצגה", editor_language: "שפה", editor_image: "תמונת המכשיר (‎/local/…‎)", editor_logo: "לוגו היצרן (‎/local/…‎)", editor_model: "דגם", editor_entities: "ישויות (ריק = אוטומטי מהמכשיר)", role_power: "הפעלה", role_scent: "ריח פעיל", role_intensity: "עוצמת פיזור", role_time_left: "זמן נותר", role_slot_1: "קפסולה 1", role_slot_2: "קפסולה 2", role_slot_3: "קפסולה 3", automatic: "אוטומטי", level: "מילוי",
    timer_running: "יכבה בעוד", sending: "שולח…",
  },
  en: {
    on: "On", off: "Off", unavailable: "Unavailable", scents: "My scents", intensity: "Intensity",
    timer: "Timer", no_timer: "No timer", left: "left", active: "Active", empty: "Empty", low: "Running low",
    slot: "Slot", turn_on: "Turn on", turn_off: "Turn off", select_scent: "Choose scent", not_found: "No Kuni device found. Pick a device in the card settings.",
    registry_error: "Could not read the device registry.", failed: "The command failed. Please try again.", min: "m", hour: "h",
    editor_device: "Device", editor_name: "Display name", editor_language: "Language", editor_image: "Device photo (/local/…)", editor_logo: "Maker's logo (/local/…)", editor_model: "Model", editor_entities: "Entities (empty = found on the device)", role_power: "Power", role_scent: "Current scent", role_intensity: "Intensity", role_time_left: "Time left", role_slot_1: "Slot 1", role_slot_2: "Slot 2", role_slot_3: "Slot 3", automatic: "Automatic", level: "Level",
    timer_running: "Turns off in", sending: "Sending…",
  },
};

function hardwareId(device) {
  return device?.identifiers?.find(([domain]) => domain === KUNI_DOMAIN)?.[1];
}

function kuniDevices(devices, entries) {
  return (devices || []).filter((d) => hardwareId(d) && (entries || []).some((e) => e.device_id === d.id && e.platform === KUNI_DOMAIN));
}

function resolveDevice(config, devices, entries) {
  const candidates = kuniDevices(devices, entries);
  if (config.device_id) return candidates.find((d) => d.id === config.device_id);
  if (config.entity) {
    const entry = entries.find((e) => e.entity_id === config.entity && e.platform === KUNI_DOMAIN);
    return candidates.find((d) => d.id === entry?.device_id);
  }
  return candidates.length === 1 ? candidates[0] : undefined;
}

function resolveRoles(device, entries) {
  const result = {};
  const hw = hardwareId(device);
  if (!hw) return result;
  for (const [role, [domain, key]] of Object.entries(ROLES)) {
    const entry = entries.find((e) => e.device_id === device.id && e.platform === KUNI_DOMAIN &&
      typeof e.unique_id === "string" && e.unique_id.endsWith(`_${hw}_${key}`) &&
      e.entity_id.startsWith(`${domain}.`) && !e.disabled_by);
    if (entry) result[role] = entry.entity_id;
  }
  return result;
}

function levelTone(level) {
  if (!Number.isFinite(level)) return "unknown";
  if (level <= LOW_LEVEL) return "low";
  if (level <= MID_LEVEL) return "mid";
  return "ok";
}

// Seconds left on the run timer, counted down locally between polls.
// The device keeps reporting the duration that was set (it does not count down),
// so the countdown starts from the last state change. `local` is a timer set from
// this card ({seconds, at}); it wins when it is newer than the last state change,
// which covers setting the same duration again (the state then does not change).
function remainingSeconds(state, now = Date.now(), local) {
  if (!state || BAD_STATES.has(state.state)) return 0;
  const value = Number(state.state);
  const stamp = Date.parse(state.last_updated || state.last_reported || "");
  if (local && local.seconds > 0 && (!Number.isFinite(stamp) || local.at > stamp)) {
    return Math.max(0, Math.round(local.seconds - Math.max(0, (now - local.at) / 1000)));
  }
  // The device reports 1 while running without a timer.
  if (!Number.isFinite(value) || value <= 1) return 0;
  const elapsed = Number.isFinite(stamp) ? Math.max(0, (now - stamp) / 1000) : 0;
  return Math.max(0, Math.round(value - elapsed));
}

// The duration the running timer was set to (same sources as remainingSeconds).
function timerTotal(state, local) {
  if (!state || BAD_STATES.has(state.state)) return 0;
  const value = Number(state.state);
  const stamp = Date.parse(state.last_updated || state.last_reported || "");
  if (local && local.seconds > 0 && (!Number.isFinite(stamp) || local.at > stamp)) return local.seconds;
  return Number.isFinite(value) && value > 1 ? value : 0;
}

function formatDuration(seconds, t) {
  const s = Math.max(0, Math.round(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h) return `${h}:${String(m).padStart(2, "0")}`;
  if (m) return `${m} ${t("min")}`;
  return `0:${String(s % 60).padStart(2, "0")}`;
}

function presetLabel(seconds, t) {
  return seconds >= 3600 ? `${seconds / 3600} ${t("hour")}` : `${seconds / 60} ${t("min")}`;
}

// Extra CSS from the card config, added by the card itself (card-mod works too, since the
// card keeps its ha-card between renders). `</style` is escaped so it cannot end the tag.
function extraStyles(config) {
  return typeof config.extra_styles === "string" ? config.extra_styles.replace(/<\/style/gi, "<\\/style") : "";
}

function validateConfig(config) {
  if (!config || typeof config !== "object") throw new Error("Invalid configuration");
  if (config.language && !["he", "en"].includes(config.language)) throw new Error("language must be he or en");
  if (config.device_id && typeof config.device_id !== "string") throw new Error("device_id must be a string");
  if (config.extra_styles !== undefined && typeof config.extra_styles !== "string") throw new Error("extra_styles must be a CSS string");
  if (config.image && config.image !== "none" && (typeof config.image !== "string" || !/^\/(?:local|api|hacsfiles)\/[^\s"'<>]+$/.test(config.image))) throw new Error("image must be a /local/, /api/ or /hacsfiles/ URL, or none");
  if (config.logo && config.logo !== "none" && (typeof config.logo !== "string" || !/^\/(?:local|api|hacsfiles)\/[^\s"'<>]+$/.test(config.logo))) throw new Error("logo must be a /local/, /api/ or /hacsfiles/ URL");
  for (const [role, id] of Object.entries(config.entities || {})) {
    if (!ROLES[role] || typeof id !== "string" || !id.startsWith(`${ROLES[role][0]}.`)) throw new Error(`Invalid entity for ${role}`);
  }
  return { ...config };
}

const DEVICE_ART = `<svg viewBox="0 0 120 160" aria-hidden="true">
  <defs>
    <linearGradient id="kuni-body" x1="0" x2="1"><stop stop-color="#e9e6e1"/><stop offset=".55" stop-color="#fbfaf8"/><stop offset="1" stop-color="#d9d5cf"/></linearGradient>
    <radialGradient id="kuni-glow"><stop stop-color="var(--kuni-accent)" stop-opacity=".9"/><stop offset="1" stop-color="var(--kuni-accent)" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse class="kuni-mist" cx="60" cy="18" rx="34" ry="14" fill="url(#kuni-glow)"/>
  <ellipse cx="60" cy="150" rx="40" ry="6" fill="currentColor" opacity=".12"/>
  <path d="M28 40q0-12 12-12h40q12 0 12 12v98q0 10-10 10H38q-10 0-10-10Z" fill="url(#kuni-body)" stroke="#c9c4bd"/>
  <ellipse cx="60" cy="31" rx="24" ry="4" fill="#cfcac3"/>
  <ellipse cx="60" cy="31" rx="8" ry="1.6" fill="#8f8a84"/>
  <rect class="kuni-led" x="44" y="118" width="32" height="4" rx="2" fill="var(--kuni-accent)"/>
  <g opacity=".55"><rect x="38" y="60" width="44" height="40" rx="8" fill="none" stroke="#c9c4bd"/>
  <line x1="52.7" y1="60" x2="52.7" y2="100" stroke="#c9c4bd"/><line x1="67.3" y1="60" x2="67.3" y2="100" stroke="#c9c4bd"/></g>
</svg>`;

const KUNI_STYLES = `
  :host{display:block;color:var(--primary-text-color);font-family:var(--paper-font-body1_-_font-family,system-ui)}
  ha-card{--kuni-accent:var(--primary-color);display:block;overflow:hidden;padding:16px;box-sizing:border-box;border-radius:var(--ha-card-border-radius,24px)}
  .head{display:flex;align-items:center;gap:12px;margin-bottom:10px}
  .head .ttl{flex:1;display:flex;flex-direction:column;min-width:0}
  .head .ttl>b{font-size:var(--card-title-size, 1.1rem);font-weight:var(--card-title-weight, 500)}
  .head .ttl small,.head .ttl small.status{margin:0;font-size:var(--card-sub-size, .85rem);color:var(--secondary-text-color);line-height:1.35}
  /* Parts of the line under the name open their entity. */
  .lnk{cursor:pointer;border-radius:6px;padding:0 2px;transition:background .15s,box-shadow .15s}.lnk:hover{background:color-mix(in srgb,var(--kuni-accent,var(--primary-color)) 16%,transparent)}
  .badge{width:40px;height:40px;flex:none;border-radius:var(--card-badge-radius, 10px);display:grid;place-items:center;overflow:hidden;background:var(--kuni-accent);color:var(--text-primary-color,#fff);font-size:.62rem;font-weight:800;letter-spacing:.03em;box-shadow:0 4px 12px rgba(0,0,0,.25)}
  .badge.img{background:none}
  .badge img{width:100%;height:100%;object-fit:cover;display:block}
  .hero{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:12px;container-type:inline-size}
  .device{position:relative;width:76px;height:100px;display:flex;align-items:center;justify-content:center;background:none}
  .device svg{width:72px;height:96px;color:var(--primary-text-color)}
  .device .photo{display:block;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 6px 10px rgba(0,0,0,.25));transition:filter .4s}
  .device .kuni-mist{opacity:0;transition:opacity .4s}
  ha-card[data-on=true] .device .kuni-mist{opacity:1}
  ha-card[data-on=false] .kuni-led{opacity:.25}
  @keyframes kuni-breathe{0%,100%{transform:translateY(2px) scale(.92);opacity:.55}50%{transform:translateY(-3px) scale(1.06);opacity:1}}
  .device svg .kuni-mist{transform-origin:60px 18px}
  .name{font-size:15px;font-weight:600;line-height:1.25;margin:0;word-break:break-word}
  .tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;min-width:0}
  .tile{min-width:0;text-align:start;padding:8px 10px;border-radius:12px;background:color-mix(in srgb,var(--primary-text-color) 6%,transparent);cursor:pointer;transition:background .15s}
  .tile:hover{background:color-mix(in srgb,var(--kuni-accent) 14%,transparent)}
  .tile small{display:flex;align-items:center;gap:4px;color:var(--secondary-text-color);font-size:12px;line-height:1.3;white-space:nowrap;overflow:hidden}
  .tile small ha-icon{--mdc-icon-size:14px}
  .tile b{display:block;margin-top:2px;font-size:15px;font-weight:600;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .tile.tscent b{color:var(--tile-color,var(--primary-text-color))}
  .tile.on b{color:var(--kuni-accent)}
  /* Narrow cards (phones): the tiles stack as rows, label on one side and the choice on the other. */
  @container (max-width:400px){.tiles{grid-template-columns:minmax(0,1fr);gap:6px}.tile{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px}.tile small{flex:none}.tile b{margin:0;font-size:14px;min-width:0}}
  .status{margin-top:4px;color:var(--secondary-text-color);font-size:14px;line-height:1.4}
  .status b{color:inherit;font-weight:inherit}
  button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:box-shadow .18s ease,background .15s ease,transform .1s ease}
  button:disabled{cursor:default;opacity:.45}
  .power ha-icon{--mdc-icon-size:20px}
  h3{font-size:13px;font-weight:600;margin:14px 0 8px;display:flex;justify-content:space-between;align-items:baseline;gap:8px}
  h3 small{font-size:12px;font-weight:400;color:var(--secondary-text-color)}
  .slots{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
  .slot{position:relative;display:grid;justify-items:center;gap:4px;padding:10px 4px 8px;border-radius:16px;background:var(--secondary-background-color,#f4f4f4);border:2px solid transparent;transition:border-color .2s,transform .15s,box-shadow .18s}
  .slot:not(:disabled):hover{transform:translateY(-2px);border-color:color-mix(in srgb,var(--slot-color,var(--kuni-accent)) 60%,transparent);box-shadow:0 10px 26px rgba(0,0,0,.5),0 0 18px color-mix(in srgb,var(--slot-color,var(--kuni-accent)) 30%,transparent)}
  .slot:active:not(:disabled){transform:scale(.97)}
  .slot[data-active=true]{border-color:var(--slot-color);background:color-mix(in srgb,var(--slot-color) 12%,var(--secondary-background-color,#f4f4f4))}
  .ring{position:relative;width:44px;height:44px}
  .ring svg{width:44px;height:44px;transform:rotate(-90deg)}
  .ring .track{stroke:var(--divider-color,#ddd)}
  .ring .fill{stroke:var(--slot-color);transition:stroke-dashoffset .5s}
  .slot[data-tone=mid] .ring .fill{stroke:var(--warning-color,#f0a020)}
  .slot[data-tone=low] .ring .fill{stroke:var(--error-color,#db4437)}
  .ring span{position:absolute;inset:0;display:grid;place-items:center;font-size:12px;font-weight:700}
  .scent{font-size:12.5px;font-weight:600;text-align:center;line-height:1.25;max-width:100%;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
  .tag{font-size:10px;padding:1px 7px;border-radius:999px;color:var(--secondary-text-color);background:var(--card-background-color,#fff)}
  .slot[data-active=true] .tag{background:var(--slot-color);color:var(--text-primary-color,#fff)}
  .slot[data-tone=low] .tag:not(.on){color:var(--error-color,#db4437)}
  /* Same alert look as the other cards: a light tint of the alert colour over the whole tile. */
  .slot.slot[data-tone=low]{background-image:linear-gradient(color-mix(in srgb,var(--error-color,#db4437) 16%,transparent),color-mix(in srgb,var(--error-color,#db4437) 16%,transparent))}
  /* intensity and timer: one segmented pill bar */
  .steps,.chips{display:flex;gap:2px;padding:3px;border-radius:999px;box-sizing:border-box;border:1px solid var(--divider-color,rgba(127,127,127,.25));background:var(--secondary-background-color,#f1f1f1)}
  .step,.chip{flex:1 1 0;min-width:0;padding:5px 2px;border-radius:999px;background:transparent;color:var(--primary-text-color);font-size:.82rem;font-weight:400;white-space:nowrap}
  .step[data-current=true],.chip[data-selected=true]{background:var(--pick-bg);color:var(--pick-fg);box-shadow:var(--pick-ring);font-weight:600}
  .countdown{font-variant-numeric:tabular-nums;color:var(--kuni-accent);font-weight:600}
  .message{margin-top:14px;padding:10px 12px;border-radius:12px;background:color-mix(in srgb,var(--error-color,#db4437) 12%,transparent);color:var(--error-color,#db4437);font-size:13px}
  .empty{padding:8px 0;color:var(--secondary-text-color)}
  ha-card[data-pending=true] .controls{opacity:.7}
  @media (max-width:420px){ha-card{padding:14px}.power{width:42px;height:42px}.ring,.ring svg{width:40px;height:40px}.step,.chip{font-size:.8rem;padding:5px 2px}}
  @media (prefers-reduced-motion:reduce){ha-card[data-on=true] .device .kuni-mist{animation:none}}
/* Power button like the JBL card: a thin ring when off; filled with the card's accent and a glow when on. */
.power{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;border:1px solid color-mix(in srgb,var(--primary-text-color) 22%,transparent);background:var(--ha-card-background,var(--card-background-color));color:var(--secondary-text-color);box-shadow:none;transition:box-shadow .16s,background .12s,color .12s,border-color .16s,transform .1s}
.power:not(:disabled):hover{color:var(--kuni-accent);border-color:color-mix(in srgb,var(--kuni-accent) 55%,transparent);box-shadow:0 4px 14px color-mix(in srgb,var(--kuni-accent) 30%,transparent)}
ha-card[data-on=true] .power{background:var(--kuni-accent);border-color:var(--kuni-accent);color:var(--text-primary-color,#fff);box-shadow:0 6px 20px color-mix(in srgb,var(--kuni-accent) 55%,transparent)}
ha-card[data-on=true] .power:not(:disabled):hover{color:var(--text-primary-color,#fff);border-color:var(--kuni-accent);box-shadow:0 8px 26px color-mix(in srgb,var(--kuni-accent) 70%,transparent)}
.power:not(:disabled):active{transform:scale(.96)}
`;

// Update the card in place instead of rebuilding it. Themes style cards through card-mod,
// which attaches to the card's ha-card once and keeps its styles in the shadow root, so the
// ha-card must stay. Everything else is updated node by node as well: an element whose tag is
// unchanged is kept and only its changed attributes and text are written, so a state change
// (or opening a pop-up) no longer replaces every button, icon and the <style>. Replacing them
// made the buttons flash white (drawn unstyled for a moment) on top of the theme's glass.
// Form fields are replaced only when their markup changes, so their typed value follows the
// markup exactly as before.
function paintShadow(root, html) {
  if (!root.children || ![...root.children].some((n) => n.localName === "ha-card")) {
    root.innerHTML = html;
    return;
  }
  const tpl = document.createElement("template");
  tpl.innerHTML = html;
  const ours = (parent) => [...parent.childNodes].filter((n) => n.localName !== "card-mod");
  const isField = (n) => n.localName === "input" || n.localName === "select" || n.localName === "textarea";
  const sync = (have, want) => {
    if (have.nodeType !== want.nodeType || have.localName !== want.localName) { have.replaceWith(want); return; }
    if (have.nodeType !== 1) { if (have.nodeValue !== want.nodeValue) have.nodeValue = want.nodeValue; return; }
    if (isField(have)) { if (have.outerHTML !== want.outerHTML) have.replaceWith(want); return; }
    for (const a of [...have.attributes]) if (!want.hasAttribute(a.name)) have.removeAttribute(a.name);
    for (const a of [...want.attributes]) if (have.getAttribute(a.name) !== a.value) have.setAttribute(a.name, a.value);
    children(have, want);
  };
  const children = (have, want) => {
    const next = ours(want);
    const current = ours(have);
    next.forEach((w, i) => { if (current[i]) sync(current[i], w); else have.append(w); });
    for (const extra of current.slice(next.length)) extra.remove();
  };
  children(root, tpl.content);
}

class KuniDeviceCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._roles = {};
    this._pending = false;
    this._message = "";
    this._generation = 0;
    this.shadowRoot.addEventListener("click", (event) => this._click(event));
    this.shadowRoot.addEventListener("keydown", (event) => { const el = event.target; if ((event.key === "Enter" || event.key === " ") && el?.dataset?.more) { event.preventDefault(); el.click(); } });
    // Never swap the DOM between pointerdown and click, or the tap is lost.
    this.shadowRoot.addEventListener("pointerdown", () => {
      this._holding = true;
      clearTimeout(this._holdTimer);
      this._holdTimer = setTimeout(() => this._release(), 1500);
    });
    for (const type of ["pointerup", "pointercancel"]) this.shadowRoot.addEventListener(type, () => setTimeout(() => this._release(), 60));
    // If the bundled photo is missing (e.g. a manual install without it), fall back to the drawing.
    this.shadowRoot.addEventListener("error", (event) => {
      if (event.target?.classList?.contains("photo") && !this._config?.image) { this._photoFailed = true; this._render(); }
    }, true);
  }
  _photo() {
    const image = this._config?.image;
    if (image === "none") return "";
    if (image) return image;
    return this._photoFailed ? "" : DEFAULT_PHOTO;
  }
  _release() {
    clearTimeout(this._holdTimer);
    if (!this._holding) return;
    this._holding = false;
    if (this._deferred) { this._deferred = false; this._render(); }
  }
  connectedCallback() { this._startTicker(); }
  disconnectedCallback() { clearInterval(this._ticker); this._ticker = undefined; }
  setConfig(config) {
    this._config = validateConfig(config);
    this._generation++;
    this._device = undefined;
    this._roles = {};
    this._resolved = false;
    this._registryError = "";
    this._message = "";
    if (this._hass) this._discover(true);
    this._render();
  }
  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (this._config && (first || !this._resolved) && !this._resolving) this._discover();
    if (!first && this._resolved && !this._relevantChanged(hass)) return;
    this._render();
  }
  // Home Assistant hands every card a new hass object on each state change anywhere in the
  // house (several times a second). Rebuilding the card each time costs CPU, makes icons flash
  // and can swallow taps, so only redraw when one of this card's own entities or the language
  // changed (and at least every 30 s, for anything shown relative to the current time).
  _relevantChanged(hass) {
    const seen = this._seen || {};
    const next = { __lang: hass.locale?.language || hass.language, __now: seen.__now || 0 };
    let changed = next.__lang !== seen.__lang || Date.now() - next.__now > 30000;
    for (const id of Object.values(this._roles || {})) {
      if (typeof id !== "string" || !id) continue;
      next[id] = hass.states[id];
      if (next[id] !== seen[id]) changed = true;
    }
    if (changed) next.__now = Date.now();
    this._seen = next;
    return changed;
  }
  getCardSize() { return 6; }
  getGridOptions() { return { columns: 12, min_columns: 6 }; }
  static getStubConfig() { return {}; }
  static getConfigElement() { return document.createElement("kuni-device-card-editor"); }
  get _language() { return this._config?.language || (this._hass?.language?.startsWith("he") ? "he" : "en"); }
  _t(key) { return TEXT[this._language][key] || TEXT.en[key] || key; }
  _state(role) { return this._hass?.states?.[this._roles[role]]; }
  _startTicker() {
    clearInterval(this._ticker);
    this._ticker = setInterval(() => { if (!document.hidden && this._timeLeft() > 0) this._render(); }, 1000);
  }
  async _discover(retry = false) {
    this._resolving = true;
    const generation = this._generation;
    const hass = this._hass;
    const key = hass.connection || hass;
    try {
      if (retry) registryCache.delete(key);
      if (!registryCache.has(key)) registryCache.set(key, quickRegistry(hass, KUNI_DOMAIN));
      const [devices, entries] = await registryCache.get(key);
      if (generation !== this._generation) return;
      this._device = resolveDevice(this._config, devices, entries);
      // Entities picked by hand replace the ones found on the device.
      this._roles = { ...(this._device ? resolveRoles(this._device, entries) : {}), ...(this._config.entities || {}) };
      this._registryError = "";
    } catch {
      registryCache.delete(key);
      if (generation === this._generation) this._registryError = this._t("registry_error");
    } finally {
      if (generation === this._generation) { this._resolved = true; this._resolving = false; this._render(); }
    }
  }
  _timeLeft() { return remainingSeconds(this._state("time_left"), Date.now(), this._timerSet); }
  _isOn() { return this._state("power")?.state === "on"; }
  _available() { const p = this._state("power"); return !!p && !BAD_STATES.has(p.state); }
  _slots() {
    const select = this._state("scent");
    const options = select?.attributes?.options || [];
    let activeIndex = select && !BAD_STATES.has(select.state) ? options.indexOf(select.state) : -1;
    // Show the tapped scent right away until the device confirms it (the cloud reports back on the next 30 s poll; give up after 45 s).
    if (this._want) {
      if (activeIndex === this._want.index || Date.now() - this._want.at > 45000) this._want = undefined;
      else activeIndex = this._want.index;
    }
    const slots = [];
    for (let i = 0; i < SLOT_COUNT; i++) {
      const s = this._state(`slot_${i + 1}`);
      const raw = s && !BAD_STATES.has(s.state) ? Number(s.state) : NaN;
      const level = Number.isFinite(raw) ? Math.max(0, Math.min(100, raw)) : NaN;
      const fromOption = options[i] ? String(options[i]).split(" · ")[0] : "";
      const name = s?.attributes?.scent_name || fromOption || "";
      if (!s && !options[i]) continue;
      slots.push({ index: i, name, level, option: options[i], active: i === activeIndex, tone: name ? levelTone(level) : "unknown", color: scentColor(name, i, this._config?.scent_colors) });
    }
    return slots;
  }
  async _call(domain, service, data) {
    // Last tap wins: while a command is running, keep only the newest one.
    if (this._pending) { this._queued = [domain, service, data]; return; }
    this._pending = true;
    this._message = "";
    this._render();
    try {
      await this._hass.callService(domain, service, data);
    } catch {
      this._message = this._t("failed");
    } finally {
      this._pending = false;
      const next = this._queued;
      this._queued = undefined;
      if (next) this._call(...next); else this._render();
    }
  }
  _click(event) {
    const more = event.target?.closest?.("[data-more]");
    if (more?.dataset?.more) {
      this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: more.dataset.more }, bubbles: true, composed: true }));
      return;
    }
    const target = event.target?.closest?.("button");
    if (!target || target.disabled) return;
    const d = target.dataset;
    if (d.action === "power") {
      const id = this._roles.power;
      if (id) this._call("switch", this._isOn() ? "turn_off" : "turn_on", { entity_id: id });
    } else if (d.action === "scent") {
      const slot = this._slots().find((s) => String(s.index) === d.slot);
      const select = this._state("scent");
      if (slot?.option && select?.attributes?.options?.includes(slot.option) && !slot.active) {
        this._want = { index: slot.index, at: Date.now() };
        this._render();
        this._call("select", "select_option", { entity_id: this._roles.scent, option: slot.option });
      }
    } else if (d.action === "intensity") {
      const n = Number(d.value);
      const st = this._state("intensity");
      const { min = 1, max = 7 } = st?.attributes || {};
      if (Number.isInteger(n) && n >= min && n <= max && String(n) !== String(Number(st?.state))) {
        this._call("number", "set_value", { entity_id: this._roles.intensity, value: n });
      }
    } else if (d.action === "timer") {
      const seconds = Number(d.seconds);
      if (!this._device) return;
      this._timerSet = seconds > 0 ? { seconds, at: Date.now() } : undefined;
      if (seconds > 0) this._call(KUNI_DOMAIN, "set_timer", { device_id: this._device.id, duration_seconds: seconds });
      else if (this._roles.power) this._call("switch", "turn_on", { entity_id: this._roles.power });
    }
  }
  _render() {
    if (!this._config) return;
    if (this._holding) { this._deferred = true; return; }
    const t = (k) => this._t(k);
    const dir = this._language === "he" ? "rtl" : "ltr";
    let body;
    if (!this._resolved && !this._registryError) {
      body = `<div class="empty">…</div>`;
    } else if (this._registryError || !this._device) {
      body = `<div class="empty">${escapeHTML(this._registryError || t("not_found"))}</div>`;
    } else {
      const on = this._isOn();
      const available = this._available();
      const slots = this._slots();
      const active = slots.find((s) => s.active);
      const intensity = this._state("intensity");
      const current = Number(intensity?.state);
      const min = Number(intensity?.attributes?.min ?? 1);
      const max = Number(intensity?.attributes?.max ?? 7);
      const left = this._timeLeft();
      const name = this._config.name || this._device.name_by_user || this._device.name || "Kuni";
      // Each part of the line under the name opens its own entity: the power switch, the scent, the time left.
      const link = (id, html) => id ? `<span class="lnk" role="button" tabindex="0" data-more="${escapeHTML(id)}">${html}</span>` : html;
      const status = !available ? link(this._roles.power, t("unavailable")) : [
        link(this._roles.power, `<b>${on ? t("on") : t("off")}</b>`),
        active ? link(this._roles.scent, escapeHTML(active.name)) : "",
      ].filter(Boolean).join(" · ");
      const disabled = !available ? "disabled" : "";
      // Tiles next to the device: what is chosen right now (scent, intensity, timer length).
      const total = on && left > 0 ? timerTotal(this._state("time_left"), this._timerSet) : 0;
      const tile = (role, icon, label, value, cls = "", style = "") => `<div class="tile ${cls}"${style}${this._roles[role] ? ` role="button" tabindex="0" data-more="${escapeHTML(this._roles[role])}"` : ""}><small><ha-icon icon="${icon}"></ha-icon>${label}</small><b>${value}</b></div>`;
      const circumference = 2 * Math.PI * 27;
      const slotHTML = slots.map((s) => {
        const pct = Number.isFinite(s.level) ? Math.round(s.level) : null;
        const offset = circumference * (1 - (pct ?? 0) / 100);
        const tag = s.active ? t("active") : !s.name ? t("empty") : s.tone === "low" ? t("low") : `${t("slot")} ${s.index + 1}`;
        const label = `${s.name || t("empty")}, ${t("level")} ${pct ?? "?"}%${s.active ? `, ${t("active")}` : ""}`;
        return `<button class="slot" data-action="scent" data-slot="${s.index}" data-active="${s.active}" data-tone="${s.tone}" style="--slot-color:${s.color}" aria-pressed="${s.active}" aria-label="${escapeHTML(label)}" ${disabled || !s.option ? "disabled" : ""}>
          <div class="ring"><svg viewBox="0 0 64 64"><circle class="track" cx="32" cy="32" r="27" fill="none" stroke-width="6"/><circle class="fill" cx="32" cy="32" r="27" fill="none" stroke-width="6" stroke-linecap="round" stroke-dasharray="${circumference.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"/></svg><span>${pct ?? "–"}%</span></div>
          <div class="scent">${escapeHTML(s.name || t("empty"))}</div>
          <div class="tag ${s.active ? "on" : ""}">${escapeHTML(tag)}</div>
        </button>`;
      }).join("");
      const steps = [];
      for (let i = min; i <= max; i++) {
        steps.push(`<button class="step" data-action="intensity" data-value="${i}" style="--i:${i - min}" data-filled="${Number.isFinite(current) && i <= current}" data-current="${i === current}" aria-pressed="${i === current}" aria-label="${t("intensity")} ${i}" ${disabled || !this._roles.intensity ? "disabled" : ""}>${i}</button>`);
      }
      const chips = [`<button class="chip" data-action="timer" data-seconds="0" data-selected="${on && left === 0}" ${disabled}>${t("no_timer")}</button>`]
        .concat(TIMER_PRESETS.map((sec) => `<button class="chip" data-action="timer" data-seconds="${sec}" ${disabled}>${presetLabel(sec, t)}</button>`)).join("");
      const model = this._config.model || this._device.model || "Kuni";
      const maker = this._device.manufacturer || "Kuni";
      const logo = this._config.logo === "none" ? "" : this._config.logo || KUNI_LOGO;
      const badge = logo
        ? `<span class="badge img"><img src="${escapeHTML(logo)}" alt="${escapeHTML(maker)}"></span>`
        : `<span class="badge" aria-hidden="true">${escapeHTML(maker.toUpperCase().slice(0, 6))}</span>`;
      body = `<div class="head">${badge}<div class="ttl"><b>${escapeHTML(model)}</b><small class="status">${status}</small></div>
          <button class="power" data-action="power" aria-label="${on ? t("turn_off") : t("turn_on")}" aria-pressed="${on}" ${disabled || !this._roles.power ? "disabled" : ""}><ha-icon icon="mdi:power"></ha-icon></button></div>
        <div class="hero">
          <div class="device">${this._photo() ? `<img class="photo" src="${escapeHTML(this._photo())}" alt="">` : DEVICE_ART}</div>
          <div class="tiles">
            ${tile("scent", "mdi:scent", t("role_scent"), active ? escapeHTML(active.name) : t("empty"), "tscent", active ? ` style="--tile-color:${escapeHTML(active.color)}"` : "")}
            ${tile("intensity", "mdi:weather-windy", t("intensity"), Number.isFinite(current) ? current : "–")}
            ${tile("time_left", "mdi:timer-outline", t("timer"), total > 0 ? presetLabel(total, t) : t("no_timer"), total > 0 ? "on" : "")}
          </div>
        </div>
        <div class="controls">
          <h3>${t("scents")}</h3>
          <div class="slots">${slotHTML || `<div class="empty">${t("empty")}</div>`}</div>
          <h3>${t("intensity")}</h3>
          <div class="steps">${steps.join("")}</div>
          <h3>${t("timer")}<small>${on && left > 0 ? `${t("timer_running")} <span class="countdown">${formatDuration(left, t)}</span>` : ""}</small></h3>
          <div class="chips">${chips}</div>
        </div>
        ${this._message ? `<div class="message" role="alert">${escapeHTML(this._message)}</div>` : ""}`;
      this._accent = active?.color;
    }
    const accent = this._accent ? `--kuni-accent:${this._accent};` : "";
    const html = `<style>${KUNI_STYLES}${extraStyles(this._config)}</style><ha-card dir="${dir}" style="${accent}" data-on="${this._isOn()}" data-pending="${this._pending}">${body}</ha-card>`;
    if (html === this._html) return;
    this._html = html;
    paintShadow(this.shadowRoot, html);
  }
}

class KuniDeviceCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot.addEventListener("change", (event) => this._change(event));
  }
  setConfig(config) { this._config = { ...config }; this._render(); }
  set hass(hass) {
    this._hass = hass;
    if (hass?.callWS && !this._devices && !this._loading) {
      this._loading = true;
      quickRegistry(hass, KUNI_DOMAIN)
        .then(([devices, entries]) => { this._devices = kuniDevices(devices, entries); this._render(); })
        .catch(() => { this._devices = []; this._render(); });
    }
    this._render();
  }
  _t(key) { const lang = this._config?.language || (this._hass?.language?.startsWith("he") ? "he" : "en"); return TEXT[lang][key] || key; }
  _change(event) {
    const field = event.target?.dataset?.field;
    if (!field && !event.target?.dataset?.role) return;
    const config = { ...this._config };
    const value = event.target.value;
    const role = event.target?.dataset?.role;
    if (role) {
      const entities = { ...(config.entities || {}) };
      if (value) entities[role] = value; else delete entities[role];
      if (Object.keys(entities).length) config.entities = entities; else delete config.entities;
    } else if (value) config[field] = value; else delete config[field];
    this._config = config;
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
    this._render();
  }
  _render() {
    if (!this._config) return;
    if (["INPUT", "SELECT"].includes(this.shadowRoot.activeElement?.tagName)) return;
    const c = this._config;
    const devices = this._devices || [];
    const html = `<style>:host{display:block}label{display:grid;gap:6px;font-size:13px;margin:12px 0}input,select{font:inherit;color:inherit;background:var(--secondary-background-color);border:1px solid var(--divider-color);border-radius:8px;padding:10px;min-height:44px;box-sizing:border-box;width:100%}select{color-scheme:${this._hass?.themes?.darkMode ? "dark" : "light"}}option{background-color:var(--dropdown-background-color,var(--primary-background-color));color:var(--dropdown-text-color,var(--primary-text-color))}</style>
      <label>${this._t("editor_device")}<select data-field="device_id"><option value="">${this._t("automatic")}</option>${devices.map((d) => `<option value="${escapeHTML(d.id)}" ${d.id === c.device_id ? "selected" : ""}>${escapeHTML(d.name_by_user || d.name || d.id)}</option>`).join("")}</select></label>
      <label>${this._t("editor_name")}<input data-field="name" value="${escapeHTML(c.name || "")}"></label>
      <label>${this._t("editor_language")}<select data-field="language"><option value="" ${!c.language ? "selected" : ""}>${this._t("automatic")}</option><option value="he" ${c.language === "he" ? "selected" : ""}>עברית</option><option value="en" ${c.language === "en" ? "selected" : ""}>English</option></select></label>
      <label>${this._t("editor_image")}<input data-field="image" value="${escapeHTML(c.image || "")}" placeholder="${DEFAULT_PHOTO}"></label>
      <label>${this._t("editor_logo")}<input data-field="logo" value="${escapeHTML(c.logo || "")}"></label>
      <label>${this._t("editor_model")}<input data-field="model" value="${escapeHTML(c.model || "")}"></label>
      <h3 style="font-size:14px;margin:18px 0 4px">${this._t("editor_entities")}</h3>
      ${Object.entries(ROLES).map(([role, [domain]]) => {
        const chosen = c.entities?.[role] || "";
        const ids = Object.keys(this._hass?.states || {}).filter((id) => id.startsWith(`${domain}.`)).sort();
        if (chosen && !ids.includes(chosen)) ids.unshift(chosen);
        return `<label>${this._t(`role_${role}`)}<select data-role="${role}"><option value="">${this._t("automatic")}</option>${ids.map((id) => `<option value="${escapeHTML(id)}" ${id === chosen ? "selected" : ""}>${escapeHTML(this._hass.states[id]?.attributes?.friendly_name ? `${this._hass.states[id].attributes.friendly_name} — ${id}` : id)}</option>`).join("")}</select></label>`;
      }).join("")}`;
    if (html === this._html) return;
    this._html = html;
    this.shadowRoot.innerHTML = html;
  }
}

if (!customElements.get("kuni-device-card-editor")) customElements.define("kuni-device-card-editor", KuniDeviceCardEditor);
if (!customElements.get("kuni-device-card")) customElements.define("kuni-device-card", KuniDeviceCard);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "kuni-device-card")) window.customCards.push({
  type: "kuni-device-card", name: "Kuni scent diffuser", description: "Device, scent levels, scent choice, intensity and timer for Kuni diffusers.", preview: true,
});
console.info(`%c KUNI-DEVICE-CARD %c ${KUNI_VERSION} `, "background:#b48ad8;color:#fff;font-weight:700", "");
/* ---- Shared look (hover glow, labels that fit) ---- */
(() => {
  const TAG = 'kuni-device-card';
  // Hover: anything you can tap gets a soft shadow and a ring in the card's own accent; tabs too.
  const CSS = `
    /* The shared design rules of these cards (one template for all of them):
       hover: --card-hover (a glow in the card's colour, a ring and a light fill); keyboard focus: the same ring;
       selected (a chosen tab, mode, option or day): --pick-bg / --pick-fg / --pick-ring, a light tint and ring in the card's colour;
       header: the logo 40px with --card-badge-radius corners, the title --card-title-size / --card-title-weight, the line under it --card-sub-size. */
    /* The logo in the header opens the device's page in Settings. */
    :is(.head, header) .badge { cursor: pointer; transition: box-shadow .2s ease; }
    /* The header logo and the device picture stay tappable but do not light up under the mouse. */
    /* An icon keeps its place while it loads, so the text beside it never gets narrower afterwards. */
    ha-icon:not([hidden]) { min-width: var(--mdc-icon-size, 24px); min-height: var(--mdc-icon-size, 24px); }
    :host { --card-glow: 0 4px 14px color-mix(in srgb, var(--kuni-accent, var(--primary-color)) 30%, transparent), 0 0 0 1px color-mix(in srgb, var(--kuni-accent, var(--primary-color)) 45%, transparent); --card-hover: var(--card-glow), inset 0 0 0 999px color-mix(in srgb, var(--primary-text-color) 6%, transparent); --pick-bg: color-mix(in srgb, var(--kuni-accent, var(--primary-color)) 20%, transparent); --pick-fg: color-mix(in srgb, var(--kuni-accent, var(--primary-color)) 65%, var(--primary-text-color)); --pick-ring: inset 0 0 0 1px color-mix(in srgb, var(--kuni-accent, var(--primary-color)) 45%, transparent); --card-title-size: 1.1rem; --card-title-weight: 500; --card-sub-size: .85rem; --card-badge-radius: 10px; }
    :where(button, [role="button"], [role="tab"], select, a[href]) { -webkit-tap-highlight-color: transparent; transition: box-shadow .2s ease, background-color .2s ease, border-color .2s ease; }
    :where(button, [role="button"], [role="tab"], select, a[href]):not(:disabled):not([disabled]):not(:where(.badge, .pic)):hover { box-shadow: var(--card-hover); }
    /* Keyboard focus: the same ring on every card. */
    :where(button, [role="button"], [role="tab"], select, input, summary, a[href]):focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
  `;
  let sheet;
  const style = () => {
    if (!sheet && typeof CSSStyleSheet === 'function' && 'replaceSync' in CSSStyleSheet.prototype) {
      sheet = new CSSStyleSheet();
      sheet.replaceSync(CSS);
    }
    return sheet;
  };
  // Labels that would be cut with "…" shrink instead (down to 75%). Labels of the same kind in the same place
  // (every title in a tile, every value in a wide row, every tab name) share one size, so they never differ,
  // and that size only goes down while the card keeps its width, so changing values don't make it jump.
  const STATE = /^(off|on|link|active|armed|running|ok|warn|danger|more|end|hidden)$/;
  const kind = (el) => {
    const own = [...el.classList].filter((c) => !STATE.test(c)).sort().join('.');
    const box = el.parentElement?.closest('[class]');
    const where = box ? [...box.classList].filter((c) => !STATE.test(c)).sort().join('.') : '';
    // Labels share a size within one section (tab) of a card, not across sections.
    return `${el.closest('[data-section]')?.dataset.section ?? ''}|${el.localName}.${own}<${box?.localName ?? ''}.${where}`;
  };
  // Whether an element is a label that can be cut with "…" is looked up once per element.
  const LABEL = new WeakMap();
  const isLabel = (el) => {
    let v = LABEL.get(el);
    if (v === undefined) { v = getComputedStyle(el).textOverflow === 'ellipsis'; LABEL.set(el, v); }
    return v;
  };
  // s: { sizes, bases, outliers } per card. Only groups that are new or have a label cut are measured again,
  // so a redraw that changes a few values costs one layout, not a few per group.
  const fit = (root, s) => {
    const groups = new Map();
    for (const el of root.querySelectorAll('*')) {
      if (el.style.fontSize && el.dataset.fit === undefined) continue;
      if (!isLabel(el) || !el.clientWidth) continue; // the cached style check first: only labels are measured
      const key = kind(el);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(el);
    }
    // 1) Writes only: a new label in a group that already has its size takes it straight away.
    for (const [key, els] of groups) {
      const size = s.sizes.get(key), base = s.bases.get(key);
      if (size === undefined || base === undefined) continue;
      for (const el of els) if (el.dataset.fit === undefined) { el.style.fontSize = size < base ? `${size}px` : ''; el.dataset.fit = ''; }
    }
    // 2) Reads only: which groups are new, or have a label that is cut now (other than one too long at any size).
    const todo = [...groups].filter(([key, els]) => !s.sizes.has(key)
      || els.some((el) => el.scrollWidth > el.clientWidth && !s.outliers.get(key)?.has(el.textContent)));
    // 3) Only those are fitted again.
    for (const [key, els] of todo) {
      els.forEach((el) => { el.style.fontSize = ''; });
      const base = parseFloat(getComputedStyle(els[0]).fontSize);
      let size = Math.min(s.sizes.get(key) ?? base, base);
      const set = () => els.forEach((el) => { el.style.fontSize = size < base ? `${size}px` : ''; el.dataset.fit = ''; });
      // A label too long to fit even at the smallest size is cut with "…" instead, and doesn't make the others smaller.
      const keep = size;
      size = base * 0.75; set();
      const fitting = els.filter((el) => el.scrollWidth <= el.clientWidth);
      s.outliers.set(key, new Set(els.filter((el) => !fitting.includes(el)).map((el) => el.textContent)));
      size = keep; set();
      while (fitting.some((el) => el.scrollWidth > el.clientWidth) && size > base * 0.75) { size -= 0.5; set(); }
      s.sizes.set(key, size); s.bases.set(key, base);
    }
  };
  // A link to this card (…?card=<tag>, and &entity=<id> when the page has more than one) scrolls to it and
  // makes it glow once; the dashboard's pop-ups use it to jump to a device's own page.
  const focus = (card) => {
    const q = new URLSearchParams(location.search);
    if (q.get('card') !== TAG) return;
    const want = q.get('entity');
    if (want && card._config?.entity !== want) return;
    setTimeout(() => {
      if (!card.isConnected) return;
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      // Cards above it can still be loading and grow, which pushes this one away: keep it in the middle while the
      // page settles (about 3 seconds), and stop as soon as the user scrolls, taps or types.
      let held = true;
      const release = () => { held = false; };
      for (const ev of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(ev, release, { once: true, passive: true });
      for (const t of [700, 1300, 2000, 3000]) setTimeout(() => {
        if (!held || !card.isConnected) return;
        const r = card.getBoundingClientRect();
        if (Math.abs(r.top + r.height / 2 - innerHeight / 2) > 80) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, t);
      const ring = 'color-mix(in srgb, var(--primary-color) 70%, transparent)';
      card.animate([{ boxShadow: '0 0 0 0 transparent' }, { boxShadow: `0 0 0 3px ${ring}`, offset: 0.25 }, { boxShadow: `0 0 0 3px ${ring}`, offset: 0.7 }, { boxShadow: '0 0 0 0 transparent' }], { duration: 2200, easing: 'ease-out' });
      q.delete('card'); q.delete('entity');
      history.replaceState(history.state, '', `${location.pathname}${q.toString() ? `?${q}` : ''}${location.hash}`);
    }, 450);
  };
  // Tapping the logo in the header opens the device's page in Settings (its integration, entities and logs).
  const deviceOf = (card) => {
    const direct = card._dev?.id ?? card._device?.id;
    if (direct) return direct;
    const entities = (card._hass ?? card.hass)?.entities ?? {};
    const ids = [];
    const take = (v) => { if (typeof v === 'string' && /^[a-z_]+\.[a-z0-9_]+$/.test(v) && !ids.includes(v)) ids.push(v); };
    for (const src of [card._entity, card._config?.entity, card._config, card._c, card._roles, card._map, card._entities]) {
      if (src && typeof src === 'object') Object.values(src).forEach(take); else take(src);
    }
    return ids.map((id) => entities[id]?.device_id).find(Boolean);
  };
  const openDevice = (card, ev) => {
    const badge = ev.composedPath().find((el) => el instanceof Element && el.classList.contains('badge') && el.closest('.head, header'));
    // A card can name its own page (the Raspberry Pi card opens the hardware page); otherwise the device's page.
    const id = badge && !card._logoPath && deviceOf(card);
    const path = badge && (card._logoPath ?? (id ? `/config/devices/device/${id}` : undefined));
    if (!path) return;
    ev.stopPropagation();
    history.pushState(null, '', path);
    window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } }));
  };
  const setup = (card) => {
    const root = card.shadowRoot;
    if (!root || card.__shared) return !!card.__shared;
    card.__shared = true;
    const s = style();
    if (s && !root.adoptedStyleSheets.includes(s)) root.adoptedStyleSheets = [...root.adoptedStyleSheets, s];
    // New text is fitted before the browser draws it, so a label never shows big and then shrinks.
    // A new card width (the dashboard laying itself out while it loads, a turned phone) starts the sizes over
    // straight away, also before the browser draws, and so does the font finishing loading.
    const sizes = { sizes: new Map(), bases: new Map(), outliers: new Map() };
    const later = () => { sizes.sizes.clear(); sizes.bases.clear(); sizes.outliers.clear(); fit(root, sizes); };
    // The second look, a frame later, catches an icon or font that finished loading; it only measures what changed.
    let next = 0;
    card.__sharedObs = [new MutationObserver(() => { fit(root, sizes); cancelAnimationFrame(next); next = requestAnimationFrame(() => fit(root, sizes)); }), new ResizeObserver(later)];
    card.__sharedObs[0].observe(root, { childList: true, subtree: true, characterData: true });
    card.__sharedObs[1].observe(card);
    later();
    document.fonts?.ready?.then(() => { if (card.isConnected) later(); });
    card.__focus = () => focus(card);
    window.addEventListener('location-changed', card.__focus);
    focus(card);
    if (!root.__deviceLink) { root.__deviceLink = true; root.addEventListener('click', (ev) => openDevice(card, ev)); }
    return true;
  };
  const patch = (C) => {
    if (!C || C.prototype.__sharedLook) return;
    C.prototype.__sharedLook = true;
    const connected = C.prototype.connectedCallback;
    const disconnected = C.prototype.disconnectedCallback;
    C.prototype.connectedCallback = function (...args) {
      const result = connected?.apply(this, args);
      if (!setup(this)) requestAnimationFrame(() => setup(this));
      return result;
    };
    C.prototype.disconnectedCallback = function (...args) {
      this.__sharedObs?.forEach((o) => o.disconnect());
      if (this.__focus) window.removeEventListener('location-changed', this.__focus);
      this.__shared = false;
      return disconnected?.apply(this, args);
    };
    // A card whose shadow root is made after it's attached (on the first hass) is picked up here.
    const hassDesc = Object.getOwnPropertyDescriptor(C.prototype, 'hass');
    if (hassDesc?.set) {
      Object.defineProperty(C.prototype, 'hass', {
        ...hassDesc,
        set(value) { hassDesc.set.call(this, value); if (!this.__shared && this.isConnected) setup(this); },
      });
    }
  };
  if (customElements.get(TAG)) patch(customElements.get(TAG));
  else customElements.whenDefined(TAG).then(() => patch(customElements.get(TAG)));
})();
/* ---- end shared look ---- */
