# PV Mood by Lutarym

[English](README.md) · **Deutsch** · [Français](README.fr.md) · [日本語](README.ja.md)

![Vorschau mit Beispieldaten](docs/preview.png)

Lovelace-Karte für Home Assistant: eine verspielte, animierte Sonnen- und
Wolkenfigur, deren Laune die Solarerzeugung in Echtzeit zeigt. Nachts schläft
sie, bei sehr wenig Sonne ist sie traurig unter einer Wolke, dann wach,
fröhlich oder bei voller Leistung lachend. Neben der Figur zeigt die Karte
aktuelle Werte für Solarleistung, Einspeisung und Bezug, Wallbox und Batterie
sowie ein Banner zur Selbstversorgung. Alle vier Entitäten sind optional: Ist
eine nicht eingestellt, blendet die Karte den zugehörigen Wert aus. Karte und
Editor gibt es auf Deutsch, Englisch, Französisch und Japanisch, die Sprache
richtet sich automatisch nach `hass.language`.

## Launen

| Zustand | Auslöser (% von `pv_max_watt`, Standard) | Figur |
|---|---|---|
| Nacht | bis 0,1 % | Schlafende Sonne hinter einer Wolke, Mond und Sterne |
| Traurig | 0,1 % bis 5 % | Traurige, weinende Wolke |
| Wach | 5 % bis 30 % | Aufwachende Sonne mit leichtem Lächeln |
| Fröhlich | 30 % bis 65 % | Fröhliche, leuchtende Sonne mit roten Wangen |
| Lachend | ab 65 % | Lachende Sonne mit vollem Leuchten, Koronaringen und Sonneneruptionen |

Alle vier Schwellen sind im visuellen Editor einstellbar
(`threshold_night_pct`, `threshold_sad_pct`, `threshold_awake_pct`,
`threshold_happy_pct`). Eine Vorschautabelle ändert sich beim Tippen mit, so
lässt sich genau festlegen, wann welche Laune erscheint. Jeder Wert muss
größer sein als der vorherige.

## Installation über HACS

1. HACS → Frontend → **⋮** → Benutzerdefinierte Repositories
2. Die Adresse dieses Repositorys eintragen, Kategorie **Dashboard**
3. „PV Mood by Lutarym“ installieren
4. Home Assistant neu laden (bei Bedarf den Browser-Cache leeren)

## Manuelle Installation

`lutarym-pv-mood-card.js` nach `config/www/` kopieren:

```yaml
resources:
  - url: /local/lutarym-pv-mood-card.js
    type: module
```

## Verwendung

Über **Dashboard bearbeiten → Karte hinzufügen → „PV Mood by Lutarym“**
hinzufügen, das Einstellungsformular öffnet sich direkt.

```yaml
type: custom:lutarym-pv-mood-card
entity_pv: sensor.pv_total                  # optional (W oder kW)
entity_smartmeter: sensor.grid_power          # optional (W oder kW, negativ = Einspeisung)
entity_wallbox: sensor.wallbox_power           # optional (W oder kW)
entity_battery: sensor.battery_soc              # optional (Ladestand in % oder Leistung in W)
title: Unsere Solaranlage                        # optional
title_font_size: 16                               # optional, Schriftgröße der Überschrift in px (Standard 16)
text_font_size: 14                                # optional, Grundschriftgröße in px (Standard 14)
value_font_size: 17                               # optional, Schriftgröße der Werte (PV/Netz/Wallbox/Batterie) in px (Standard 17)
pv_max_watt: 10000                                # optional, Spitzenleistung der Anlage in W (Standard 10000)
threshold_night_pct: 0.1                           # optional, % von pv_max_watt (Standard 0.1)
threshold_sad_pct: 5                                # optional, % von pv_max_watt (Standard 5)
threshold_awake_pct: 30                             # optional, % von pv_max_watt (Standard 30)
threshold_happy_pct: 65                             # optional, % von pv_max_watt (Standard 65)
```

Alle vier Entitäten (`entity_pv`, `entity_smartmeter`, `entity_wallbox`,
`entity_battery`) sind optional. Fehlt eine, erscheint ihr Wert nicht, und die
übrigen füllen die Zeile. `entity_battery` erkennt die Einheit selbst: Ein
Sensor in `%` wird als Ladestand gezeigt, alles andere wie die übrigen Werte
als Leistung (Laden/Entladen).

Jedes Entitätsfeld im Editor hat ein eigenes Kontrollkästchen. Ohne Haken wird
die Entität zuverlässig entfernt, mit erneutem Haken erscheint eine leere
Auswahl.

## Größe

Die Karte füllt die Breite und Höhe, die sie bekommt. Auf schmaleren Karten
wird die Figur kleiner, unter etwa 260 px Breite steht sie über den Werten
statt daneben, so bleibt der Text lesbar. In der neueren Ansicht „Abschnitte“
ist die Höhe frei einstellbar, in der klassischen Mauerwerk-Ansicht richtet
sich die Karte wie üblich nach der Spaltenbreite. Die Schriftgrößen für
Überschrift, Text und Werte werden getrennt über `title_font_size`,
`text_font_size` und `value_font_size` eingestellt.

**Wichtig:** `pv_max_watt` auf die tatsächliche Spitzenleistung der Anlage (in
Watt) einstellen, davon hängt die Laune der Figur ab. Eine Anlage mit 6 kWp
ist bei 4 kW schon fast „lachend“, dieselben 4 kW wären bei 20 kWp nur „wach“.
Der Standardwert 10000 W ist nur ein Platzhalter.

## Lizenz

GNU General Public License v3.0 (GPL-3.0), siehe [LICENSE](LICENSE).
