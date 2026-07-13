# PV Mood by Lutarym

Lovelace Custom Card for Home Assistant — a playful, animated sun/cloud
character whose mood reflects your solar production in real time:
sleeping at night, sad under a cloud when there's barely any sun, awake,
happy, or laughing at full power. Alongside the character, the card
shows live stats for solar power, grid feed-in/draw, an optional
wallbox, and a self-sufficiency banner. The card and its editor are
fully bilingual (German/English), following `hass.language`
automatically.

## Mood stages

| State | Trigger (% of `pv_max_watt`) | Character |
|---|---|---|
| Night | up to 0.1% | Sleeping sun behind a cloud, moon and stars |
| Sad | 0.1% – 5% | Sad cloud, crying |
| Awake | 5% – 30% | Sun waking up, mild smile |
| Happy | 30% – 65% | Happy sun, blushing cheeks, glowing |
| Laughing | 65% and above | Laughing sun, full glow, corona rings, solar flares |

The editor shows this table directly under the "System peak power"
field, so you always have the percentage thresholds at a glance.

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
entity_pv: sensor.pv_total                  # REQUIRED (W or kW)
entity_smartmeter: sensor.grid_power          # optional (W or kW; negative = feed-in)
entity_wallbox: sensor.wallbox_power           # optional (W or kW)
title: Our Solar System                          # optional
pv_max_watt: 10000                                # optional, your system's peak power in W (default 10000)
```

**Important:** set `pv_max_watt` to your actual system's peak power (in
Watt) — this determines how the character's mood scales (e.g. a 6kWp
system at 4kW is already close to "laughing", while the same 4kW on a
20kWp system would only be "awake"). The default of 10000 W is just a
generic placeholder.

## License

Private / personal use.
