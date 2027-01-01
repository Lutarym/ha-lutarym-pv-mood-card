# PV Mood by Lutarym

[English](README.md) · [Deutsch](README.de.md) · **Français** · [日本語](README.ja.md)

![Aperçu avec des données d’exemple](docs/preview.png)

Carte Lovelace pour Home Assistant : un personnage animé et ludique, soleil ou
nuage, dont l’humeur reflète la production solaire en temps réel. Il dort la
nuit, il est triste sous un nuage quand il y a très peu de soleil, puis
réveillé, joyeux ou hilare à pleine puissance. À côté du personnage, la carte
affiche les valeurs actuelles de la puissance solaire, de l’injection et du
soutirage, de la borne de recharge et de la batterie, ainsi qu’un bandeau
d’autosuffisance. Les quatre entités sont facultatives : si l’une n’est pas
configurée, la valeur correspondante est masquée. La carte et son éditeur
existent en allemand, anglais, français et japonais, selon `hass.language`.

## Humeurs

| État | Déclencheur (% de `pv_max_watt`, par défaut) | Personnage |
|---|---|---|
| Nuit | jusqu’à 0,1 % | Soleil endormi derrière un nuage, lune et étoiles |
| Triste | 0,1 % à 5 % | Nuage triste en pleurs |
| Réveillé | 5 % à 30 % | Soleil qui se réveille, léger sourire |
| Joyeux | 30 % à 65 % | Soleil joyeux et rayonnant, joues roses |
| Hilare | 65 % et plus | Soleil hilare, éclat maximal, anneaux de couronne, éruptions solaires |

Les quatre seuils sont modifiables dans l’éditeur visuel
(`threshold_night_pct`, `threshold_sad_pct`, `threshold_awake_pct`,
`threshold_happy_pct`). Un tableau d’aperçu se met à jour pendant la saisie, ce
qui permet de régler précisément quand chaque humeur apparaît. Chaque valeur
doit être supérieure à la précédente.

## Installation avec HACS

1. HACS → Frontend → **⋮** → Dépôts personnalisés
2. Saisir l’URL de ce dépôt, catégorie **Tableau de bord**
3. Installer « PV Mood by Lutarym »
4. Recharger Home Assistant (vider le cache du navigateur si nécessaire)

## Installation manuelle

Copier `lutarym-pv-mood-card.js` dans `config/www/` :

```yaml
resources:
  - url: /local/lutarym-pv-mood-card.js
    type: module
```

## Utilisation

Ajouter avec **Modifier le tableau de bord → Ajouter une carte → « PV Mood by
Lutarym »**, le formulaire de configuration s’ouvre directement.

```yaml
type: custom:lutarym-pv-mood-card
entity_pv: sensor.pv_total                  # facultatif (W ou kW)
entity_smartmeter: sensor.grid_power          # facultatif (W ou kW ; négatif = injection)
entity_wallbox: sensor.wallbox_power           # facultatif (W ou kW)
entity_battery: sensor.battery_soc              # facultatif (état de charge en % ou puissance en W)
title: Notre installation solaire                # facultatif
title_font_size: 16                               # facultatif, taille du titre en px (16 par défaut)
text_font_size: 14                                # facultatif, taille du texte en px (14 par défaut)
value_font_size: 17                               # facultatif, taille des valeurs (PV/réseau/borne/batterie) en px (17 par défaut)
pv_max_watt: 10000                                # facultatif, puissance crête de l’installation en W (10000 par défaut)
threshold_night_pct: 0.1                           # facultatif, % de pv_max_watt (0.1 par défaut)
threshold_sad_pct: 5                                # facultatif, % de pv_max_watt (5 par défaut)
threshold_awake_pct: 30                             # facultatif, % de pv_max_watt (30 par défaut)
threshold_happy_pct: 65                             # facultatif, % de pv_max_watt (65 par défaut)
```

Les quatre entités (`entity_pv`, `entity_smartmeter`, `entity_wallbox`,
`entity_battery`) sont facultatives. Si l’une manque, sa valeur n’apparaît pas
et les autres remplissent la ligne. `entity_battery` reconnaît son unité : un
capteur en `%` est affiché comme état de charge, tout autre capteur comme une
puissance (charge/décharge), à l’image des autres valeurs.

Dans l’éditeur, chaque champ d’entité a sa propre case à cocher. La décocher
supprime l’entité de façon fiable, la recocher affiche un sélecteur vide.

## Taille

La carte remplit la largeur et la hauteur qui lui sont données. Sur une carte
plus étroite, le personnage rétrécit ; sous environ 260 px de large, il se
place au-dessus des valeurs et non à côté, ce qui garde le texte lisible. Dans
les tableaux de bord récents de type « Sections », la hauteur est librement
réglable ; dans les tableaux classiques de type maçonnerie, la carte suit la
largeur de la colonne. Les tailles du titre, du texte et des valeurs se règlent
séparément avec `title_font_size`, `text_font_size` et `value_font_size`.

**Important :** régler `pv_max_watt` sur la puissance crête réelle de
l’installation (en watts), car l’humeur du personnage en dépend. Une
installation de 6 kWc est presque « hilare » à 4 kW, alors que ces mêmes 4 kW
sur 20 kWc ne donneraient que « réveillé ». La valeur par défaut de 10000 W
n’est qu’un exemple.

## Licence

GNU General Public License v3.0 (GPL-3.0), voir [LICENSE](LICENSE).
