# PV Mood by Lutarym

**English** · [Deutsch](README.de.md) · [Français](README.fr.md) · [日本語](README.ja.md)

![Preview with sample data](docs/preview.png)

Lovelace Custom Card for Home Assistant — a playful, animated sun/cloud
character whose mood reflects your solar production in real time:
sleeping at night, sad under a cloud when there's barely any sun, awake,
happy, or laughing at full power. Alongside the character, the card
shows live stats for solar power, grid feed-in/draw, wallbox, and
battery, plus a self-sufficiency banner. All four entities are
optional — the corresponding stat block is hidden automatically
whenever its entity isn't configured. The card and its editor are
available in German, English, French and Japanese, following
`hass.language` automatically.

## Mood stages

| State | Trigger (% of `pv_max_watt`, default) | Character |
|---|---|---|
| Night | up to 0.1% | Sleeping sun behind a cloud, moon and stars |
| Sad | 0.1% – 5% | Sad cloud, crying |
| Awake | 5% – 30% | Sun waking up, mild smile |
| Happy | 30% – 65% | Happy sun, blushing cheeks, glowing |
| Laughing | 65% and above | Laughing sun, full glow, corona rings, solar flares |

All four thresholds are editable in the visual editor
(`threshold_night_pct`, `threshold_sad_pct`, `threshold_awake_pct`,
`threshold_happy_pct`) — a live preview table updates as you type, so
you can fine-tune exactly when each mood kicks in for your system.
Each value must be larger than the previous one.

## Installation via HACS

1. HACS → Frontend → **⋮** → Custom repositories
2. Enter this repository's URL, category **Dashboard**
3. Install "PV Mood by Lutarym"
4. Reload Home Assistant (clear browser cache if needed)

## Manual installation

Copy `lutarym-pv-mood-card.js` to `config/www/`:

```yaml
resources:
  - url: /local/lutarym-pv-mood-card.js
    type: module
```

## Usage

Add via **Edit Dashboard → Add Card → "PV Mood by Lutarym"** — opens the
visual configuration form directly.

```yaml
type: custom:lutarym-pv-mood-card
entity_pv: sensor.pv_total                  # optional (W or kW)
entity_smartmeter: sensor.grid_power          # optional (W or kW; negative = feed-in)
entity_wallbox: sensor.wallbox_power           # optional (W or kW)
entity_battery: sensor.battery_soc              # optional (% state of charge, or W power flow)
title: Our Solar System                          # optional
title_font_size: 16                               # optional, heading font size in px (default 16)
text_font_size: 14                                # optional, base text font size in px (default 14)
value_font_size: 17                               # optional, live value (PV/grid/wallbox/battery) font size in px (default 17)
pv_max_watt: 10000                                # optional, your system's peak power in W (default 10000)
threshold_night_pct: 0.1                           # optional, % of pv_max_watt (default 0.1)
threshold_sad_pct: 5                                # optional, % of pv_max_watt (default 5)
threshold_awake_pct: 30                             # optional, % of pv_max_watt (default 30)
threshold_happy_pct: 65                             # optional, % of pv_max_watt (default 65)
```

All four stat entities (`entity_pv`, `entity_smartmeter`,
`entity_wallbox`, `entity_battery`) are optional — leave any of them out
and the corresponding stat block simply doesn't show, with the
remaining ones filling the row. `entity_battery` auto-detects its unit:
a `%` sensor is shown as a state-of-charge percentage, anything else is
treated as a power sensor (charging/discharging) like the other stats.

Each entity field in the editor has its own enable/disable checkbox —
unchecking it reliably clears the entity (rather than relying on the
entity picker's own clear button), and re-checking it reveals an empty
picker ready for a new selection.

## Sizing

The card fills whatever width and height it's given — the sun/cloud
character scales down proportionally on narrower cards, and below
~260px width the character stacks above the stats instead of sitting
beside them, so text never gets squeezed unreadably narrow. In the
newer "Sections" dashboards you can freely resize the card's height;
in classic Masonry dashboards the card sizes to its column width as
usual. Heading, body, and live-value text sizes are each set independently via
`title_font_size`, `text_font_size`, and `value_font_size`.

**Important:** set `pv_max_watt` to your actual system's peak power (in
Watt) — this determines how the character's mood scales (e.g. a 6kWp
system at 4kW is already close to "laughing", while the same 4kW on a
20kWp system would only be "awake"). The default of 10000 W is just a
generic placeholder.

## License

GNU General Public License v3.0 (GPL-3.0), see [LICENSE](LICENSE).
