# Kuni Device Card

[![HACS Default](https://img.shields.io/badge/HACS-Default-41BDF5.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=matanmesika&repository=kuni-device-card&category=plugin)
[![Release](https://img.shields.io/github/v/release/matanmesika/kuni-device-card)](https://github.com/matanmesika/kuni-device-card/releases/latest)

A Home Assistant dashboard card for the **Kuni** scent diffuser, built on the [Kuni integration](https://github.com/taltaub22/Kuni-HomeAssistant). Power, scent, intensity and timer in one card, in English or Hebrew.

## Screenshots

Captured from the card with the scents and fill levels of a real Kuni in Home Assistant (version 0.3.13, phone width).

| English | Hebrew |
| :---: | :---: |
| ![Kuni card in English](https://raw.githubusercontent.com/matanmesika/kuni-device-card/main/docs/card-en.webp) | ![Kuni card in Hebrew](https://raw.githubusercontent.com/matanmesika/kuni-device-card/main/docs/card-he.webp) |

## Features

- **Header:** the KUNI logo (shipped with the card), the model, on/off state and active scent, with a power button that glows while it runs.
- **Device row:** a photo of the diffuser (shipped with the card) with three tiles for what is chosen now: the active scent (in its colour), the intensity and the timer length. Tap a tile to open its entity. On a narrow card (phone) the tiles stack as rows.
- **My scents:** one tile per cartridge with a ring for how much is left (green, amber under 50%, red under 20%). Tap a tile to switch to that scent.
- **Intensity:** the seven device levels in one segmented bar.
- **Timer:** no timer, 30 min, 1 h, 2 h or 4 h, using the `kuni.set_timer` service, with a live countdown next to the title.
- **Visual editor** for the device, name, language, photo, logo, model and every entity.
- Compact layout: about two thirds of the height of earlier versions.
- Hebrew (right to left) and English, light and dark themes, phone-sized touch targets.

## Requirements

The **[Kuni integration](https://github.com/taltaub22/Kuni-HomeAssistant)**, installed and connected to your diffuser. The card reads its entities and uses its `kuni.set_timer` service.

## Installation

### HACS (recommended)

Kuni Device Card is in the default HACS catalog.

[![Open your Home Assistant instance and open a repository inside HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=matanmesika&repository=kuni-device-card&category=plugin)

1. Open **HACS**, search for **Kuni Device Card** (or click the button above) and choose **Download**.
2. Reload the browser (on the phone app: close and reopen it).

If it doesn't show up in the search yet, add it as a custom repository instead: **HACS → ⋮ → Custom repositories**, add `https://github.com/matanmesika/kuni-device-card` with type **Dashboard**, then download it as above.

### Manual

Copy `dist/kuni-device-card.js` to `<config>/www/community/kuni-device-card/` (the Kuni picture is built into it), then add `/local/community/kuni-device-card/kuni-device-card.js` as a **JavaScript module** under **Settings → Dashboards → ⋮ → Resources**.

## Setup

### Automatic

Add the card from the dashboard editor (**Add card → Kuni Device Card**), or with YAML:

```yaml
type: custom:kuni-device-card
```

The card finds your Kuni in the device registry and connects to its entities by their unique IDs, so renaming entities doesn't break it. With more than one Kuni, choose one with `device_id` (the editor lists them).

### Manual (visual editor or YAML)

| Visual editor |
| :---: |
| <img src="https://raw.githubusercontent.com/matanmesika/kuni-device-card/main/docs/editor.webp" alt="Kuni card editor" width="380"> |

In the editor you can choose the device, name, language and photo, and pick any entity yourself. Anything left on *Automatic* stays connected to the device.

```yaml
type: custom:kuni-device-card
device_id: 0123456789abcdef0123456789abcdef
name: Living Room Kuni
language: he
image: /local/my-kuni.webp
scent_colors:
  Soft: "#e58fb4"
entities:
  power: switch.living_room_kuni_power
  intensity: number.living_room_kuni_intensity
```

### Options

| Option | Default | Description |
| --- | --- | --- |
| `device_id` | automatic | The Kuni device. Needed only with more than one Kuni. |
| `entity` | — | Any entity of the Kuni, as another way to choose the device. |
| `name` | device name | Name shown next to the photo. |
| `model` | the device's model | Title in the header. |
| `language` | Home Assistant language | `he` or `en`. |
| `image` | photo shipped with the card | Your own device photo (`/local/…`, `/api/…` or `/hacsfiles/…`; a transparent background works best), or `none` for the built-in drawing. |
| `logo` | KUNI logo shipped with the card | Your own logo (`/local/…`, `/api/…` or `/hacsfiles/…`), or `none` for the maker's name in a coloured badge. |
| `scent_colors` | built-in colours | Colour per scent name, e.g. `{Soft: "#e58fb4"}`. Used for the ring, the active tile and the glow while it runs. |
| `entities` | automatic | Per-role entity overrides (see below). |
| `extra_styles` | — | Extra CSS for the card, e.g. `.photo { width: 90px; }`. The card adds it itself on every render, so it works where card-mod can't (the card rebuilds its content). |

### Entities the card uses

All of them come from the Kuni integration and are found automatically.

| Role | Domain | Used for |
| --- | --- | --- |
| `power` | switch | On/off and the power button |
| `scent` | select | The active scent; tapping a tile selects it |
| `intensity` | number | The intensity bar (1–7) |
| `time_left` | sensor | The timer countdown (seconds) |
| `slot_1`, `slot_2`, `slot_3` | sensor | Fill level (%) and scent name of each cartridge |

The timer buttons call `kuni.set_timer` with the Kuni's device ID.

## Troubleshooting

- **"No Kuni device found":** the integration isn't loaded, or you have more than one Kuni. Pick a device in the editor or set `device_id`.
- **A tile or control is disabled:** the matching entity is unavailable or disabled. Enable it under *Settings → Entities*, or pick another entity in the editor.
- **An old version still shows after an update:** reload the browser, or close and reopen the phone app.

## Tests

`node --test tests/test_kuni_card.cjs`

## License

[MIT](LICENSE) © 2026 Matan Mesika

This is an unofficial project, not affiliated with Kuni.

---

## עברית — בקצרה

כרטיס ל־Home Assistant למפזר הריח **Kuni**: הפעלה, בחירת ריח, עוצמה וטיימר, בעברית או באנגלית.

**התקנה:** HACS → Custom repositories → `https://github.com/matanmesika/kuni-device-card` (סוג Dashboard) → Download, ואז רענון הדפדפן.

**הגדרה אוטומטית:** `type: custom:kuni-device-card`. הכרטיס מוצא לבד את המכשיר ואת כל הישויות שלו.

**הגדרה ידנית:** בעורך הוויזואלי בוחרים מכשיר, שם, שפה, תמונה (ברירת המחדל היא תמונת המכשיר שמגיעה עם הכרטיס), לוגו (ברירת המחדל: הלוגו של KUNI), דגם, ואת כל ישות בנפרד (הפעלה, ריח פעיל, עוצמה, זמן נותר, וכל אחת משלוש הקפסולות). מה שנבחר ידנית גובר על הזיהוי האוטומטי.

נדרשת האינטגרציה [Kuni](https://github.com/taltaub22/Kuni-HomeAssistant).
