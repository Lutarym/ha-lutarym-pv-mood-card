/**
 * lutarym-pv-mood-card.js
 * Lovelace Custom Card — animated PV "mood" character
 *
 * Shows an animated sun/cloud character whose mood reflects current solar
 * production (sleeping at night, sad under a cloud with little sun, awake,
 * happy, or laughing at high output), plus live stats for solar power,
 * grid feed-in/draw, wallbox, and battery, and a self-sufficiency banner.
 * All four entities are optional — the corresponding stat block is hidden
 * automatically when its entity isn't configured.
 *
 * INSTALLATION
 *   1. Copy the file to /config/www/lutarym-pv-mood-card.js
 *   2. Settings > Dashboards > Resources > Add resource:
 *        URL:  /local/lutarym-pv-mood-card.js
 *        Type: JavaScript Module
 *   3. Clear your browser cache (Ctrl+F5)
 *
 * CONFIGURATION
 *   type: custom:lutarym-pv-mood-card
 *   entity_pv: sensor.pv_total                  # optional (W or kW)
 *   entity_smartmeter: sensor.grid_power          # optional (W or kW; negative = feed-in)
 *   entity_wallbox: sensor.wallbox_power           # optional (W or kW)
 *   entity_battery: sensor.battery_soc              # optional (% state of charge, or W power flow)
 *   title: Our Solar System                          # optional
 *   title_font_size: 16                               # optional, heading font size in px (default 16)
 *   text_font_size: 14                                # optional, base text font size in px (default 14)
 *   value_font_size: 17                               # optional, live value (PV/grid/wallbox) font size in px (default 17)
 *   pv_max_watt: 10000                                # optional, your system's peak power in W (default 10000)
 *   threshold_night_pct: 0.1                           # optional, % of pv_max_watt (default 0.1)
 *   threshold_sad_pct: 5                                # optional, % of pv_max_watt (default 5)
 *   threshold_awake_pct: 30                             # optional, % of pv_max_watt (default 30)
 *   threshold_happy_pct: 65                             # optional, % of pv_max_watt (default 65)
 */

const CARD_VERSION = '1.0.1';
console.info(`PV Mood by Lutarym v${CARD_VERSION}`);

// ── Simple i18n helper (falls back to English) ─────────────────────────

const I18N = {
  en: {
    defaultTitle: 'Our Solar System',
    solarNowLabel: 'Solar now',
    solarNowSub: 'Power from the roof',
    wallboxLabel: 'Wallbox',
    wallboxCharging: 'Car charging',
    wallboxNotCharging: 'Not charging',
    batteryLabel: 'Battery',
    batterySocSub: 'State of charge',
    batteryCharging: 'Charging',
    batteryDischarging: 'Discharging',
    batteryIdle: 'Idle',
    gridFeedInLabel: 'Feed-in',
    gridFeedInSub: 'Surplus to the grid',
    gridDrawLabel: 'Grid draw',
    gridDrawSub: 'From the utility',
    gridBalancedLabel: 'Grid',
    gridBalancedSub: 'Balanced',
    autarkyNone: 'No solar power right now — power is being drawn from the grid.',
    autarkyFull: 'Fully self-sufficient right now — no grid draw.',
    autarkyPartial: '{pct}% of current demand is covered by solar power.',
    editorEntityPv: 'PV power entity (optional)',
    editorEntitySmartmeter: 'Smart meter entity (optional, negative = feed-in)',
    editorEntityWallbox: 'Wallbox power entity (optional)',
    editorEntityBattery: 'Battery entity (optional, % or W)',
    editorTitle: 'Title',
    editorTitleHint: 'Optional — default: {title}',
    editorPvMax: 'System peak power (W)',
    editorPvMaxHint: 'Used to scale the character\u2019s mood (sleepy → laughing). Set this to your system\u2019s actual peak power.',
    moodTableTitle: 'Mood thresholds (% of peak power)',
    editorThresholdNight: 'Night threshold (%)',
    editorThresholdSad: 'Sad cloud threshold (%)',
    editorThresholdAwake: 'Small sun threshold (%)',
    editorThresholdHappy: 'Medium/large sun threshold (%)',
    editorThresholdHint: 'Each value must be larger than the previous one. Percentage of "System peak power" at which the next mood stage begins.',
    editorTitleFontSize: 'Heading font size',
    editorTitleFontSizeHint: 'Default: 16px',
    editorTextFontSize: 'Text font size',
    editorTextFontSizeHint: 'Base size for labels, status message, and banner text — default: 14px',
    editorValueFontSize: 'Live value font size',
    editorValueFontSizeHint: 'Size of the PV/grid/wallbox numbers — default: 17px',
    moodNight: '🌙 Night (sleeping)',
    moodCloud: '🌧️ Sad cloud',
    moodSunSmall: '☀️ Small sun (awake)',
    moodSunMedium: '😄 Medium sun (happy)',
    moodSunLarge: '🎉 Large sun (laughing)',
    moodRangeUpTo: 'up to {value}',
    moodRangeBetween: '{min} – {max}',
    moodRangeFrom: '{value} and above',
    cardName: 'PV Mood by Lutarym',
    cardDescription: 'Animated sun/cloud character whose mood reflects solar production, plus live stats for PV, grid, wallbox, and self-sufficiency.',
  },
  de: {
    defaultTitle: 'Unsere Solaranlage',
    solarNowLabel: 'Solar aktuell',
    solarNowSub: 'Strom vom Dach',
    wallboxLabel: 'Wallbox',
    wallboxCharging: 'Auto lädt',
    wallboxNotCharging: 'Kein Ladevorgang',
    batteryLabel: 'Batterie',
    batterySocSub: 'Ladezustand',
    batteryCharging: 'Lädt',
    batteryDischarging: 'Entlädt',
    batteryIdle: 'Inaktiv',
    gridFeedInLabel: 'Einspeisung',
    gridFeedInSub: 'Überschuss ins Netz',
    gridDrawLabel: 'Netzbezug',
    gridDrawSub: 'Vom Netzbetreiber',
    gridBalancedLabel: 'Netz',
    gridBalancedSub: 'Ausgeglichen',
    autarkyNone: 'Aktuell kein Solarstrom – Strom wird aus dem Netz bezogen.',
    autarkyFull: 'Aktuell autark – kein Strombezug aus dem Netz.',
    autarkyPartial: '{pct}% des Strombedarfs wird gerade durch Solarstrom gedeckt.',
    editorEntityPv: 'PV-Leistung-Entity (optional)',
    editorEntitySmartmeter: 'Smart-Meter-Entity (optional, negativ = Einspeisung)',
    editorEntityWallbox: 'Wallbox-Leistung-Entity (optional)',
    editorEntityBattery: 'Batterie-Entity (optional, % oder W)',
    editorTitle: 'Titel',
    editorTitleHint: 'Optional — Standard: {title}',
    editorPvMax: 'Anlagen-Spitzenleistung (W)',
    editorPvMaxHint: 'Bestimmt die Stimmungsskala des Charakters (verschlafen → lachend). Auf die tatsächliche Spitzenleistung deiner Anlage einstellen.',
    moodTableTitle: 'Stimmungs-Schwellwerte (% der Spitzenleistung)',
    editorThresholdNight: 'Schwelle Nacht (%)',
    editorThresholdSad: 'Schwelle traurige Wolke (%)',
    editorThresholdAwake: 'Schwelle kleine Sonne (%)',
    editorThresholdHappy: 'Schwelle mittlere/große Sonne (%)',
    editorThresholdHint: 'Jeder Wert muss größer sein als der vorherige. Prozentsatz der "Anlagen-Spitzenleistung", ab dem die nächste Stimmungsstufe beginnt.',
    editorTitleFontSize: 'Schriftgröße Überschrift',
    editorTitleFontSizeHint: 'Standard: 16px',
    editorTextFontSize: 'Schriftgröße Text',
    editorTextFontSizeHint: 'Basisgröße für Beschriftungen, Statusmeldung und Banner-Text — Standard: 14px',
    editorValueFontSize: 'Schriftgröße Live-Werte',
    editorValueFontSizeHint: 'Größe der PV-/Netz-/Wallbox-Zahlen — Standard: 17px',
    moodNight: '🌙 Nacht (schläft)',
    moodCloud: '🌧️ Traurige Wolke',
    moodSunSmall: '☀️ Kleine Sonne (wach)',
    moodSunMedium: '😄 Mittlere Sonne (glücklich)',
    moodSunLarge: '🎉 Große Sonne (lachend)',
    moodRangeUpTo: 'bis {value}',
    moodRangeBetween: '{min} – {max}',
    moodRangeFrom: 'ab {value}',
    cardName: 'PV Mood by Lutarym',
    cardDescription: 'Animierter Sonne/Wolke-Charakter, dessen Stimmung die Solarproduktion widerspiegelt, plus Live-Werte für PV, Netz, Wallbox und Autarkie.',
  },
  fr: {
    defaultTitle: 'Notre installation solaire',
    solarNowLabel: 'Solaire actuel',
    solarNowSub: 'Électricité du toit',
    wallboxLabel: 'Borne',
    wallboxCharging: 'Voiture en charge',
    wallboxNotCharging: 'Pas de charge',
    batteryLabel: 'Batterie',
    batterySocSub: 'Niveau de charge',
    batteryCharging: 'En charge',
    batteryDischarging: 'En décharge',
    batteryIdle: 'Inactive',
    gridFeedInLabel: 'Injection',
    gridFeedInSub: 'Surplus vers le réseau',
    gridDrawLabel: 'Soutirage',
    gridDrawSub: 'Depuis le réseau',
    gridBalancedLabel: 'Réseau',
    gridBalancedSub: 'Équilibré',
    autarkyNone: 'Pas d’électricité solaire pour le moment : le courant vient du réseau.',
    autarkyFull: 'Actuellement autonome : aucun soutirage du réseau.',
    autarkyPartial: '{pct} % des besoins actuels sont couverts par le solaire.',
    editorEntityPv: 'Entité puissance PV (facultatif)',
    editorEntitySmartmeter: 'Entité compteur intelligent (facultatif, négatif = injection)',
    editorEntityWallbox: 'Entité puissance de la borne (facultatif)',
    editorEntityBattery: 'Entité batterie (facultatif, % ou W)',
    editorTitle: 'Titre',
    editorTitleHint: 'Facultatif, par défaut : {title}',
    editorPvMax: 'Puissance crête de l’installation (W)',
    editorPvMaxHint: 'Détermine l’échelle d’humeur du personnage (endormi → riant). À régler sur la puissance crête réelle de votre installation.',
    moodTableTitle: 'Seuils d’humeur (% de la puissance crête)',
    editorThresholdNight: 'Seuil nuit (%)',
    editorThresholdSad: 'Seuil nuage triste (%)',
    editorThresholdAwake: 'Seuil petit soleil (%)',
    editorThresholdHappy: 'Seuil soleil moyen/grand (%)',
    editorThresholdHint: 'Chaque valeur doit être supérieure à la précédente. Pourcentage de la « Puissance crête de l’installation » à partir duquel commence l’humeur suivante.',
    editorTitleFontSize: 'Taille du titre',
    editorTitleFontSizeHint: 'Par défaut : 16px',
    editorTextFontSize: 'Taille du texte',
    editorTextFontSizeHint: 'Taille de base des libellés, du message d’état et du bandeau, par défaut : 14px',
    editorValueFontSize: 'Taille des valeurs en direct',
    editorValueFontSizeHint: 'Taille des chiffres PV/réseau/borne, par défaut : 17px',
    moodNight: '🌙 Nuit (endormi)',
    moodCloud: '🌧️ Nuage triste',
    moodSunSmall: '☀️ Petit soleil (éveillé)',
    moodSunMedium: '😄 Soleil moyen (heureux)',
    moodSunLarge: '🎉 Grand soleil (riant)',
    moodRangeUpTo: 'jusqu’à {value}',
    moodRangeBetween: '{min} – {max}',
    moodRangeFrom: 'à partir de {value}',
    cardName: 'PV Mood by Lutarym',
    cardDescription: 'Personnage soleil/nuage animé dont l’humeur reflète la production solaire, avec valeurs en direct pour PV, réseau, borne et autonomie.',
  },
  ja: {
    defaultTitle: 'わが家の太陽光発電',
    solarNowLabel: '現在の発電',
    solarNowSub: '屋根からの電力',
    wallboxLabel: '充電器',
    wallboxCharging: '車を充電中',
    wallboxNotCharging: '充電していません',
    batteryLabel: '蓄電池',
    batterySocSub: '残量',
    batteryCharging: '充電中',
    batteryDischarging: '放電中',
    batteryIdle: '待機中',
    gridFeedInLabel: '売電',
    gridFeedInSub: '余剰を系統へ',
    gridDrawLabel: '買電',
    gridDrawSub: '電力会社から',
    gridBalancedLabel: '系統',
    gridBalancedSub: '均衡',
    autarkyNone: '現在は太陽光発電がなく、系統から電力を買っています。',
    autarkyFull: '現在は完全自給中です。系統からの買電はありません。',
    autarkyPartial: '現在の電力需要の{pct}%を太陽光でまかなっています。',
    editorEntityPv: 'PV電力のエンティティ(任意)',
    editorEntitySmartmeter: 'スマートメーターのエンティティ(任意、負の値 = 売電)',
    editorEntityWallbox: '充電器電力のエンティティ(任意)',
    editorEntityBattery: '蓄電池のエンティティ(任意、%またはW)',
    editorTitle: 'タイトル',
    editorTitleHint: '任意、既定値: {title}',
    editorPvMax: 'システムの最大出力(W)',
    editorPvMaxHint: 'キャラクターの気分(眠い → 大笑い)の基準になります。実際のシステムの最大出力を設定してください。',
    moodTableTitle: '気分のしきい値(最大出力に対する%)',
    editorThresholdNight: '夜のしきい値(%)',
    editorThresholdSad: '悲しい雲のしきい値(%)',
    editorThresholdAwake: '小さな太陽のしきい値(%)',
    editorThresholdHappy: '中/大の太陽のしきい値(%)',
    editorThresholdHint: '各値は前の値より大きくする必要があります。次の気分に切り替わる「システムの最大出力」に対する割合です。',
    editorTitleFontSize: '見出しの文字サイズ',
    editorTitleFontSizeHint: '既定値: 16px',
    editorTextFontSize: 'テキストの文字サイズ',
    editorTextFontSizeHint: 'ラベル、状態メッセージ、バナーの基本サイズ。既定値: 14px',
    editorValueFontSize: 'ライブ値の文字サイズ',
    editorValueFontSizeHint: 'PV/系統/充電器の数値のサイズ。既定値: 17px',
    moodNight: '🌙 夜(睡眠中)',
    moodCloud: '🌧️ 悲しい雲',
    moodSunSmall: '☀️ 小さな太陽(目覚め)',
    moodSunMedium: '😄 中くらいの太陽(ごきげん)',
    moodSunLarge: '🎉 大きな太陽(大笑い)',
    moodRangeUpTo: '{value}まで',
    moodRangeBetween: '{min} – {max}',
    moodRangeFrom: '{value}以上',
    cardName: 'PV Mood by Lutarym',
    cardDescription: '太陽光の発電量に応じて気分が変わる太陽/雲のアニメーションキャラクター。PV、系統、充電器、自給率のライブ値も表示します。',
  },
};

function lutarymLang(hass) {
  const raw = (hass && hass.language) || (typeof navigator !== 'undefined' ? navigator.language : 'en') || 'en';
  const short = raw.toLowerCase().slice(0, 2);
  return I18N[short] ? short : 'en';
}

function t(hass, key, vars) {
  const dict = I18N[lutarymLang(hass)] || I18N.en;
  let str = dict[key] ?? I18N.en[key] ?? key;
  if (vars) Object.keys(vars).forEach(k => { str = str.replace(`{${k}}`, vars[k]); });
  return str;
}

// Mood thresholds as a fraction of pv_max_watt — shared by the card's
// _calcState() and the editor's live threshold preview, so they can never
// drift apart.
// Default mood thresholds as a PERCENTAGE of pv_max_watt (0-100). Can be
// overridden per-card via config (threshold_night_pct etc.) — see
// setConfig(). Shared default source for both the card's _calcState()
// fallback and the editor's placeholder values.
const MOOD_THRESHOLDS_DEFAULT = {
  night: 0.1,   // below this % → night (sleeping sun)
  sad:   5,     // below this % → sad cloud
  awake: 30,    // below this % → awake sun (small)
  happy: 65,    // below this % → happy sun (medium); at/above → laughing sun (large)
};

// ── Main card ────────────────────────────────────────────────────────────

class LutarymPvMoodCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._blinkTimer = null;
    this._state = 'night';
    this._width = 0;
    this._height = 0;
  }

  setConfig(config) {
    this._config = {
      entity_pv:         config.entity_pv || null,
      entity_smartmeter: config.entity_smartmeter || null,
      entity_wallbox:    config.entity_wallbox || null,
      entity_battery:    config.entity_battery || null,
      title:             config.title || null, // null = use the default title (language-dependent)
      pv_max_watt:       config.pv_max_watt || 10000,
      threshold_night_pct: config.threshold_night_pct ?? MOOD_THRESHOLDS_DEFAULT.night,
      threshold_sad_pct:   config.threshold_sad_pct   ?? MOOD_THRESHOLDS_DEFAULT.sad,
      threshold_awake_pct: config.threshold_awake_pct ?? MOOD_THRESHOLDS_DEFAULT.awake,
      threshold_happy_pct: config.threshold_happy_pct ?? MOOD_THRESHOLDS_DEFAULT.happy,
      titleFontSize: Number(config.title_font_size) || 16,
      textFontSize:  Number(config.text_font_size)  || 14,
      valueFontSize: Number(config.value_font_size) || 17,
    };
    this._buildDOM();
    this._startBlink();
  }

  set hass(hass) { this._hass = hass; this._update(); }
  connectedCallback() {
    this._startBlink();
    this._ro = new ResizeObserver(entries => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (Math.abs(w - this._width) > 4 || Math.abs(h - this._height) > 4) {
          this._width  = w;
          this._height = h;
          this._applyResponsiveSizing();
        }
      }
    });
    this._ro.observe(this);
  }
  disconnectedCallback() {
    if (this._blinkTimer) clearInterval(this._blinkTimer);
    this._ro?.disconnect();
  }

  // Scales the sun/cloud character and the sun-column width to the
  // actually available card width — without rebuilding the DOM (which
  // would restart all running SVG animations). Called on every resize.
  _applyResponsiveSizing() {
    const charWrap = this.shadowRoot.getElementById('char-wrap');
    const svg = this.shadowRoot.querySelector('.char-svg');
    const layout = this.shadowRoot.querySelector('.layout');
    if (!charWrap || !svg || !layout) return;

    const w = this._width || 380;
    // Character scales with card width, clamped to sensible bounds.
    const charW = Math.max(90, Math.min(196, Math.round(w * 0.42)));
    const charH = Math.round(charW * (220 / 196));

    charWrap.style.width  = charW + 'px';
    charWrap.style.height = charH + 'px';
    svg.setAttribute('width', charW);
    svg.setAttribute('height', Math.round(charW * (210 / 196)));

    const colW = Math.max(90, Math.min(200, charW + 14));
    layout.style.gridTemplateColumns = `${colW}px 1fr`;

    // Below this width, stack the character above the info column instead
    // of side-by-side, so text never gets squeezed unreadably narrow.
    layout.style.gridTemplateColumns = w < 260 ? '1fr' : `${colW}px 1fr`;
    layout.style.justifyItems = w < 260 ? 'center' : 'stretch';
  }

  static getConfigElement() {
    return document.createElement('lutarym-pv-mood-card-editor');
  }

  static getStubConfig() {
    return {
      pv_max_watt: 10000,
    };
  }

  getCardSize() { return 4; }

  // For the newer "Sections" dashboards: allow the user to resize the
  // card's grid area; content scales to fit via _applyResponsiveSizing().
  getGridOptions() {
    return { columns: 12, rows: 4, min_rows: 3, min_columns: 4 };
  }

  _val(id) {
    if (!id || !this._hass) return null;
    const s = this._hass.states[id];
    if (!s) return null;
    const num = parseFloat(s.state);
    if (isNaN(num)) return null;
    // If the entity's unit is kW/kWh, convert to Watt
    const unit = (s.attributes && s.attributes.unit_of_measurement) || '';
    if (unit.toLowerCase().startsWith('kw')) return num * 1000;
    return num;
  }
  _fmt(w) {
    if (w === null || isNaN(w)) return '–';
    return Math.abs(w) >= 1000
      ? (w / 1000).toFixed(2) + ' kW'
      : Math.round(w) + ' W';
  }
  _calcState(pvW) {
    if (!pvW || isNaN(pvW)) return 'night';
    const pct = (pvW / this._config.pv_max_watt) * 100;
    if (pct < this._config.threshold_night_pct) return 'night';
    if (pct < this._config.threshold_sad_pct)   return 'sad';
    if (pct < this._config.threshold_awake_pct) return 'awake';
    if (pct < this._config.threshold_happy_pct) return 'happy';
    return 'laughing';
  }

  _buildDOM() {
    const titleFontSize = this._config.titleFontSize;
    const textFontSize  = this._config.textFontSize;
    const valueFontSize = this._config.valueFontSize;
    this.shadowRoot.innerHTML = `
<style>
  :host { display: block; width: 100%; height: 100%; box-sizing: border-box; font-family:'Segoe UI',Roboto,sans-serif; }
  ha-card { width: 100%; height: 100%; box-sizing: border-box; display: flex; }

  .card {
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    justify-content: center;
    font-size: ${textFontSize}px;
    border-radius: 22px;
    padding: 20px 18px 16px;
    overflow: hidden;
    box-shadow: 0 4px 24px rgba(0,0,0,0.12);
    transition: background 2s ease, box-shadow 2s ease;
    background: linear-gradient(160deg,#ffffff 0%,#f5f9ff 100%);
    color: #1a1a2e;
  }
  .card.state-happy {
    background: linear-gradient(160deg,#fffdf0 0%,#fff8dc 100%);
    box-shadow: 0 4px 32px rgba(255,180,0,0.18);
  }
  .card.state-laughing {
    background: linear-gradient(160deg,#fffae8 0%,#fff3b0 100%);
    box-shadow: 0 4px 40px rgba(255,150,0,0.28);
  }
  .card.state-night {
    background: linear-gradient(160deg,#f0f4ff 0%,#e8eeff 100%);
  }
  .card.state-sad {
    background: linear-gradient(160deg,#f0f5ff 0%,#e4eef8 100%);
  }

  .layout {
    display: grid;
    grid-template-columns: minmax(110px, 200px) 1fr;
    gap: 18px;
    align-items: center;
  }

  .sun-col {
    display: flex;
    justify-content: center;
    align-items: center;
    position: relative;
  }
  .char-wrap {
    position: relative;
    width: 196px;
    height: 220px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .char-svg { overflow: visible; position: relative; z-index: 2; }

  .sun-glow {
    position: absolute;
    border-radius: 50%;
    top: 50%; left: 50%;
    transform: translate(-50%,-50%);
    pointer-events: none;
    transition: width 2s ease, height 2s ease, background 2s ease;
    z-index: 0;
  }

  .particles { position:absolute; inset:0; pointer-events:none; z-index:1; }
  .particle {
    position: absolute;
    border-radius: 50%;
    opacity: 0;
    animation: float-out var(--dur,2.5s) ease-out infinite var(--delay,0s);
  }
  @keyframes float-out {
    0%   { transform:translate(0,0) scale(1);                  opacity:0.85; }
    100% { transform:translate(var(--tx),var(--ty)) scale(0);  opacity:0;    }
  }

  .info-col { display:flex; flex-direction:column; gap:10px; min-width:0; }

  .title {
    font-size:${titleFontSize}px; font-weight:800;
    letter-spacing:0.08em; text-transform:uppercase;
    color:#e07800; line-height:1.2;
  }


  .stat-row { display:grid; grid-template-columns:repeat(3,1fr); gap:8px; }
  .stat {
    background:#f0f4ff; border-radius:14px;
    padding:10px 6px 8px; text-align:center;
    border:1px solid #e0e8ff;
    transition: background 1.5s ease, border-color 1.5s ease;
  }
  .stat.hidden { display: none; }
  .card.state-happy   .stat,
  .card.state-laughing .stat { background:#fff8e0; border-color:#ffe08a; }

  .stat .icon { font-size:1.4em; line-height:1; }
  .stat .lbl  { font-size:0.6em;  color:#888; margin:3px 0 2px; letter-spacing:0.06em; text-transform:uppercase; }
  .stat .val  { font-size:${valueFontSize}px; font-weight:800; }
  .stat .sub  { font-size:0.62em; color:#999; margin-top:2px; line-height:1.3; }

  .c-sun  { color:#d4860a; } .c-grid { color:#28a745; }
  .c-draw { color:#d4700a; } .c-wb   { color:#c0460a; }
  .c-bat  { color:#7c3aed; }
  .c-dim  { color:#aaa;    }

  .autarky-banner {
    display: flex;
    align-items: center;
    gap: 8px;
    border-radius: 12px;
    padding: 8px 12px;
    font-size: 0.78em;
    font-weight: 700;
    transition: background 1s ease, border-color 1s ease, color 1s ease;
  }
  .autarky-banner.ab-full {
    background: linear-gradient(135deg, #e8f9ee 0%, #d4f3e0 100%);
    border: 1px solid #8fdaa8; color: #1a7a3e;
  }
  .autarky-banner.ab-partial {
    background: linear-gradient(135deg, #fff8e0 0%, #ffefc0 100%);
    border: 1px solid #f0d070; color: #9a6a00;
  }
  .autarky-banner.ab-none {
    background: linear-gradient(135deg, #f0f2f8 0%, #e4e8f2 100%);
    border: 1px solid #c0c8d8; color: #6a7488;
  }
  .autarky-banner .ab-icon { font-size: 1.1em; }
</style>

<ha-card>
<div class="card" id="main-card">
  <div class="layout">
    <div class="sun-col">
      <div class="char-wrap" id="char-wrap">
        <div class="sun-glow" id="glow"></div>
        <div class="particles" id="particles"></div>

        <svg class="char-svg" width="196" height="210" viewBox="0 0 196 210" style="overflow:visible;">
          <defs>
            <radialGradient id="rg-sun" cx="40%" cy="36%">
              <stop offset="0%"   stop-color="#fff9b0"/>
              <stop offset="40%"  stop-color="#ffd400"/>
              <stop offset="100%" stop-color="#ff7700"/>
            </radialGradient>
            <radialGradient id="rg-flare" cx="50%" cy="100%">
              <stop offset="0%"   stop-color="#ffffff" stop-opacity="0.9"/>
              <stop offset="60%"  stop-color="#ffdd00" stop-opacity="0.7"/>
              <stop offset="100%" stop-color="#ff6600" stop-opacity="0"/>
            </radialGradient>
            <radialGradient id="rg-cloud-sad" cx="50%" cy="25%">
              <stop offset="0%"   stop-color="#dde8f5"/>
              <stop offset="100%" stop-color="#a8c0d8"/>
            </radialGradient>
            <radialGradient id="rg-cloud-night" cx="50%" cy="25%">
              <stop offset="0%"   stop-color="#c8d5e8"/>
              <stop offset="100%" stop-color="#8898b5"/>
            </radialGradient>
            <radialGradient id="rg-sun-peek" cx="40%" cy="36%">
              <stop offset="0%"   stop-color="#fff0a0"/>
              <stop offset="100%" stop-color="#ffcc00"/>
            </radialGradient>
            <radialGradient id="rg-moon" cx="60%" cy="40%">
              <stop offset="0%"   stop-color="#fffde0"/>
              <stop offset="100%" stop-color="#f0d060"/>
            </radialGradient>
            <filter id="f-sun" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="5" result="b"/>
              <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
            <filter id="f-soft" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="2.5"/>
            </filter>
            <filter id="f-lightning" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="1.5" result="b"/>
              <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
          </defs>

          <!-- ═══════════════════════════════════
               NIGHT: sleeping sun in a cloud
               ═══════════════════════════════════ -->
          <g id="g-night" visibility="hidden">
            <!-- Moon glow -->
            <circle cx="152" cy="36" r="28" fill="#ffe880" opacity="0.15">
              <animate attributeName="r"       values="28;36;28" dur="4s" repeatCount="indefinite"/>
              <animate attributeName="opacity" values="0.15;0.08;0.15" dur="4s" repeatCount="indefinite"/>
            </circle>
            <!-- Moon -->
            <path d="M 158,18 Q 142,28 142,42 Q 142,60 156,66 Q 140,68 130,54 Q 120,40 128,24 Q 135,14 158,18 Z"
                  fill="url(#rg-moon)" opacity="0.95"/>
            <!-- Moon shine line -->
            <line x1="136" y1="30" x2="145" y2="26" stroke="#fffde0" stroke-width="1.5" opacity="0.5" stroke-linecap="round"/>
            <!-- Stars with individual twinkle -->
            <circle cx="172" cy="30" r="2.5" fill="#ffeebb">
              <animate attributeName="opacity" values="0.9;0.2;0.9" dur="2.1s" begin="0s"    repeatCount="indefinite"/>
            </circle>
            <circle cx="168" cy="55" r="1.8" fill="#ffeebb">
              <animate attributeName="opacity" values="0.7;0.1;0.7" dur="1.7s" begin="0.4s"  repeatCount="indefinite"/>
            </circle>
            <circle cx="155" cy="72" r="2"   fill="#ffeebb">
              <animate attributeName="opacity" values="0.8;0.2;0.8" dur="2.5s" begin="0.8s"  repeatCount="indefinite"/>
            </circle>
            <circle cx="178" cy="70" r="1.5" fill="#ffeebb">
              <animate attributeName="opacity" values="0.6;0.05;0.6" dur="1.4s" begin="1.1s" repeatCount="indefinite"/>
            </circle>
            <circle cx="185" cy="42" r="1.8" fill="#ffeebb">
              <animate attributeName="opacity" values="0.7;0.2;0.7" dur="3.1s" begin="0.3s"  repeatCount="indefinite"/>
            </circle>
            <circle cx="180" cy="18" r="1.5" fill="#ffe" opacity="0.6">
              <animate attributeName="opacity" values="0.6;0.1;0.6" dur="1.9s" begin="1.5s"  repeatCount="indefinite"/>
            </circle>
            <!-- Sun sleeping behind cloud (glow) -->
            <circle cx="98" cy="132" r="50" fill="url(#rg-sun-peek)" opacity="0.45"/>
            <!-- Night cloud -->
            <ellipse cx="98"  cy="154" rx="64" ry="30" fill="url(#rg-cloud-night)"/>
            <circle  cx="58"  cy="138" r="32"           fill="url(#rg-cloud-night)"/>
            <circle  cx="92"  cy="118" r="40"           fill="url(#rg-cloud-night)"/>
            <circle  cx="130" cy="128" r="30"           fill="url(#rg-cloud-night)"/>
            <!-- Closed eyes -->
            <path d="M 68,135 Q 80,128 92,135"  stroke="#6a7f9a" stroke-width="3" fill="none" stroke-linecap="round"/>
            <path d="M 104,127 Q 116,120 128,127" stroke="#6a7f9a" stroke-width="3" fill="none" stroke-linecap="round"/>
            <!-- Sleeping smile -->
            <path d="M 72,150 Q 98,160 124,150" stroke="#6a7f9a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
            <!-- ZZZ animated – animateMotion for reliable floating -->
            <text x="134" y="112" font-family="'Segoe UI',Roboto,sans-serif" font-size="14" font-weight="900" fill="#7a8fa8" opacity="0">
              z
              <animate attributeName="opacity" values="0;1;1;0"   dur="3.2s" begin="0s"    repeatCount="indefinite"/>
              <animateMotion path="M 0,0 L 7,-16"                 dur="3.2s" begin="0s"    repeatCount="indefinite"/>
            </text>
            <text x="148" y="96"  font-family="'Segoe UI',Roboto,sans-serif" font-size="18" font-weight="900" fill="#7a8fa8" opacity="0">
              z
              <animate attributeName="opacity" values="0;0;1;1;0" dur="3.2s" begin="0s"    repeatCount="indefinite"/>
              <animateMotion path="M 0,0 L 9,-20"                 dur="3.2s" begin="0.8s"  repeatCount="indefinite"/>
            </text>
            <text x="164" y="78"  font-family="'Segoe UI',Roboto,sans-serif" font-size="23" font-weight="900" fill="#7a8fa8" opacity="0">
              Z
              <animate attributeName="opacity" values="0;0;0;1;0" dur="3.2s" begin="0s"    repeatCount="indefinite"/>
              <animateMotion path="M 0,0 L 11,-24"                dur="3.2s" begin="1.6s"  repeatCount="indefinite"/>
            </text>
          </g>

          <!-- ═══════════════════════════════════
               SAD CLOUD
               ═══════════════════════════════════ -->
          <g id="g-sad" visibility="hidden">
            <!-- Pale sun behind cloud -->
            <circle cx="162" cy="30" r="22" fill="#ffe080" opacity="0.18"/>
            <!-- Cloud with a gentle sway -->
            <g>
              <ellipse cx="98"  cy="148" rx="66" ry="30" fill="url(#rg-cloud-sad)"/>
              <circle  cx="56"  cy="130" r="32"           fill="url(#rg-cloud-sad)"/>
              <circle  cx="94"  cy="110" r="40"           fill="url(#rg-cloud-sad)"/>
              <circle  cx="132" cy="122" r="30"           fill="url(#rg-cloud-sad)"/>
              <animateTransform attributeName="transform" type="translate"
                values="0,0; 3,2; -2,1; 0,0" dur="5s" repeatCount="indefinite"/>
            </g>
            <!-- Sad brows -->
            <path d="M 68,114 Q 80,108 92,114"  stroke="#5a7a9a" stroke-width="3" fill="none" stroke-linecap="round"/>
            <path d="M 104,108 Q 116,102 128,108" stroke="#5a7a9a" stroke-width="3" fill="none" stroke-linecap="round"/>
            <!-- Sad eyes -->
            <ellipse cx="80"  cy="124" rx="7" ry="7.5" fill="#4a6a88"/>
            <ellipse cx="116" cy="118" rx="7" ry="7.5" fill="#4a6a88"/>
            <ellipse cx="81"  cy="125" rx="3.5" ry="3.5" fill="#1a2a3a"/>
            <ellipse cx="117" cy="119" rx="3.5" ry="3.5" fill="#1a2a3a"/>
            <!-- Frown -->
            <path d="M 76,142 Q 98,133 120,142" stroke="#5a7a9a" stroke-width="3" fill="none" stroke-linecap="round"/>
            <!-- Tears -->
            <ellipse cx="75" cy="133" rx="3.5" ry="5" fill="#5b9bd5" opacity="0">
              <animate attributeName="cy"      values="133;170" dur="1.6s" begin="0s"    repeatCount="indefinite"/>
              <animate attributeName="opacity" values="0.85;0"  dur="1.6s" begin="0s"    repeatCount="indefinite"/>
            </ellipse>
            <ellipse cx="113" cy="127" rx="3.5" ry="5" fill="#5b9bd5" opacity="0">
              <animate attributeName="cy"      values="127;164" dur="1.6s" begin="0.7s"  repeatCount="indefinite"/>
              <animate attributeName="opacity" values="0.85;0"  dur="1.6s" begin="0.7s"  repeatCount="indefinite"/>
            </ellipse>
            <ellipse cx="88" cy="140" rx="2.5" ry="4" fill="#5b9bd5" opacity="0">
              <animate attributeName="cy"      values="140;172" dur="1.6s" begin="1.15s" repeatCount="indefinite"/>
              <animate attributeName="opacity" values="0.6;0"   dur="1.6s" begin="1.15s" repeatCount="indefinite"/>
            </ellipse>

          </g>

          <!-- ═══════════════════════════════════
               SUN CHARACTER
               ═══════════════════════════════════ -->
          <g id="g-sun" visibility="hidden">

            <!-- Corona rings – expanding wave rings -->
            <circle id="corona1" cx="98" cy="108" r="55" fill="none" stroke="#ffe040" stroke-width="2.5" opacity="0">
              <animate attributeName="r"       values="52;80;52"     dur="3s"   begin="0s"    repeatCount="indefinite"/>
              <animate attributeName="opacity" values="0.55;0;0.55"  dur="3s"   begin="0s"    repeatCount="indefinite"/>
            </circle>
            <circle id="corona2" cx="98" cy="108" r="58" fill="none" stroke="#ffaa00" stroke-width="1.5" opacity="0">
              <animate attributeName="r"       values="55;86;55"     dur="3s"   begin="1s"    repeatCount="indefinite"/>
              <animate attributeName="opacity" values="0.5;0;0.5"    dur="3s"   begin="1s"    repeatCount="indefinite"/>
            </circle>
            <circle id="corona3" cx="98" cy="108" r="60" fill="none" stroke="#ff8800" stroke-width="1" opacity="0">
              <animate attributeName="r"       values="58;90;58"     dur="3s"   begin="2s"    repeatCount="indefinite"/>
              <animate attributeName="opacity" values="0.45;0;0.45"  dur="3s"   begin="2s"    repeatCount="indefinite"/>
            </circle>

            <!-- Solar flares -->
            <g id="flares" opacity="0">
              <ellipse cx="98" cy="55" rx="10" ry="26" fill="url(#rg-flare)" filter="url(#f-soft)"
                transform="rotate(15 98 108)"/>
              <ellipse cx="98" cy="55" rx="8" ry="22" fill="url(#rg-flare)" filter="url(#f-soft)"
                transform="rotate(-25 98 108)"/>
              <ellipse cx="98" cy="55" rx="9" ry="24" fill="url(#rg-flare)" filter="url(#f-soft)"
                transform="rotate(160 98 108)"/>
            </g>

            <!-- RING 1: Outer rays – slow CCW -->
            <g id="ring1" opacity="0.35">
              <line x1="98" y1="8"  x2="98" y2="32" stroke="#ffe040" stroke-width="4" stroke-linecap="round"/>
              <line x1="98" y1="8"  x2="98" y2="32" stroke="#ffe040" stroke-width="4" stroke-linecap="round" transform="rotate(45 98 108)"/>
              <line x1="98" y1="8"  x2="98" y2="32" stroke="#ffe040" stroke-width="4" stroke-linecap="round" transform="rotate(90 98 108)"/>
              <line x1="98" y1="8"  x2="98" y2="32" stroke="#ffe040" stroke-width="4" stroke-linecap="round" transform="rotate(135 98 108)"/>
              <line x1="98" y1="8"  x2="98" y2="32" stroke="#ffe040" stroke-width="4" stroke-linecap="round" transform="rotate(180 98 108)"/>
              <line x1="98" y1="8"  x2="98" y2="32" stroke="#ffe040" stroke-width="4" stroke-linecap="round" transform="rotate(225 98 108)"/>
              <line x1="98" y1="8"  x2="98" y2="32" stroke="#ffe040" stroke-width="4" stroke-linecap="round" transform="rotate(270 98 108)"/>
              <line x1="98" y1="8"  x2="98" y2="32" stroke="#ffe040" stroke-width="4" stroke-linecap="round" transform="rotate(315 98 108)"/>
              <animateTransform id="anim-outer" attributeName="transform" attributeType="XML"
                type="rotate" from="0 98 108" to="360 98 108" dur="22s" repeatCount="indefinite"/>
            </g>

            <!-- RING 2: Mid rays – CW -->
            <g id="ring2" opacity="0.42">
              <line x1="98" y1="22" x2="98" y2="44" stroke="#ffdd00" stroke-width="3.5" stroke-linecap="round" transform="rotate(22.5 98 108)"/>
              <line x1="98" y1="22" x2="98" y2="44" stroke="#ffdd00" stroke-width="3.5" stroke-linecap="round" transform="rotate(67.5 98 108)"/>
              <line x1="98" y1="22" x2="98" y2="44" stroke="#ffdd00" stroke-width="3.5" stroke-linecap="round" transform="rotate(112.5 98 108)"/>
              <line x1="98" y1="22" x2="98" y2="44" stroke="#ffdd00" stroke-width="3.5" stroke-linecap="round" transform="rotate(157.5 98 108)"/>
              <line x1="98" y1="22" x2="98" y2="44" stroke="#ffdd00" stroke-width="3.5" stroke-linecap="round" transform="rotate(202.5 98 108)"/>
              <line x1="98" y1="22" x2="98" y2="44" stroke="#ffdd00" stroke-width="3.5" stroke-linecap="round" transform="rotate(247.5 98 108)"/>
              <line x1="98" y1="22" x2="98" y2="44" stroke="#ffdd00" stroke-width="3.5" stroke-linecap="round" transform="rotate(292.5 98 108)"/>
              <line x1="98" y1="22" x2="98" y2="44" stroke="#ffdd00" stroke-width="3.5" stroke-linecap="round" transform="rotate(337.5 98 108)"/>
              <animateTransform id="anim-mid" attributeName="transform" attributeType="XML"
                type="rotate" from="0 98 108" to="-360 98 108" dur="15s" repeatCount="indefinite"/>
            </g>

            <!-- RING 3: Inner rays – fast CW -->
            <g id="ring3" opacity="0.5">
              <line x1="98" y1="36" x2="98" y2="50" stroke="#ffcc00" stroke-width="2.5" stroke-linecap="round" transform="rotate(11.25 98 108)"/>
              <line x1="98" y1="36" x2="98" y2="50" stroke="#ffcc00" stroke-width="2.5" stroke-linecap="round" transform="rotate(56.25 98 108)"/>
              <line x1="98" y1="36" x2="98" y2="50" stroke="#ffcc00" stroke-width="2.5" stroke-linecap="round" transform="rotate(101.25 98 108)"/>
              <line x1="98" y1="36" x2="98" y2="50" stroke="#ffcc00" stroke-width="2.5" stroke-linecap="round" transform="rotate(146.25 98 108)"/>
              <line x1="98" y1="36" x2="98" y2="50" stroke="#ffcc00" stroke-width="2.5" stroke-linecap="round" transform="rotate(191.25 98 108)"/>
              <line x1="98" y1="36" x2="98" y2="50" stroke="#ffcc00" stroke-width="2.5" stroke-linecap="round" transform="rotate(236.25 98 108)"/>
              <line x1="98" y1="36" x2="98" y2="50" stroke="#ffcc00" stroke-width="2.5" stroke-linecap="round" transform="rotate(281.25 98 108)"/>
              <line x1="98" y1="36" x2="98" y2="50" stroke="#ffcc00" stroke-width="2.5" stroke-linecap="round" transform="rotate(326.25 98 108)"/>
              <animateTransform id="anim-inner" attributeName="transform" attributeType="XML"
                type="rotate" from="0 98 108" to="360 98 108" dur="9s" repeatCount="indefinite"/>
            </g>

            <!-- Sun body -->
            <circle cx="98" cy="108" r="52" fill="url(#rg-sun)" filter="url(#f-sun)">
              <animate attributeName="r" values="50;53;50" dur="3.5s" repeatCount="indefinite"/>
            </circle>

            <!-- Cheeks -->
            <ellipse id="cheek-l" cx="58"  cy="122" rx="12" ry="8" fill="#ff7043" opacity="0"/>
            <ellipse id="cheek-r" cx="138" cy="122" rx="12" ry="8" fill="#ff7043" opacity="0"/>

            <!-- Left eye -->
            <ellipse cx="78"  cy="100" rx="10" ry="10" fill="white"/>
            <ellipse cx="79"  cy="101" rx="5.5" ry="5.5" fill="#1a0a00"/>
            <ellipse cx="81"  cy="98"  rx="2"  ry="2"  fill="white"/>
            <rect id="lid-l" x="67" y="90" width="22" height="0" rx="10" fill="#ffd400"/>

            <!-- Right eye -->
            <ellipse cx="118" cy="100" rx="10" ry="10" fill="white"/>
            <ellipse cx="119" cy="101" rx="5.5" ry="5.5" fill="#1a0a00"/>
            <ellipse cx="121" cy="98"  rx="2"  ry="2"  fill="white"/>
            <rect id="lid-r" x="107" y="90" width="22" height="0" rx="10" fill="#ffd400"/>

            <!-- Eyebrows -->
            <path id="brow-l" d="M 67,87 Q 78,82 89,87"  stroke="#c85a00" stroke-width="3.5" fill="none" stroke-linecap="round"/>
            <path id="brow-r" d="M 107,87 Q 118,82 129,87" stroke="#c85a00" stroke-width="3.5" fill="none" stroke-linecap="round"/>

            <!-- Mouth: simple smile arc -->
            <path id="mouth" d="M 76,122 Q 98,136 120,122"
                  stroke="#c85a00" stroke-width="4" fill="none" stroke-linecap="round"/>

          </g>
        </svg>
      </div>
    </div>

    <div class="info-col">
      <div class="title" id="title-el"></div>
      <div class="stat-row" id="stat-row">
        <div class="stat" id="stat-pv">
          <div class="icon">&#x2600;&#xFE0F;</div>
          <div class="lbl" id="lbl-solar">&#x2013;</div>
          <div class="val c-sun" id="s-pv">&#x2013;</div>
          <div class="sub" id="sub-solar">&#x2013;</div>
        </div>
        <div class="stat" id="stat-grid">
          <div class="icon" id="g-icon">&#x1F50C;</div>
          <div class="lbl" id="g-lbl">&#x2013;</div>
          <div class="val" id="s-grid">&#x2013;</div>
          <div class="sub" id="g-sub">&#x2013;</div>
        </div>
        <div class="stat" id="stat-wallbox">
          <div class="icon">&#x1F697;</div>
          <div class="lbl" id="lbl-wallbox">&#x2013;</div>
          <div class="val c-wb" id="s-wb">&#x2013;</div>
          <div class="sub" id="wb-sub">&#x2013;</div>
        </div>
        <div class="stat" id="stat-battery">
          <div class="icon">&#x1F50B;</div>
          <div class="lbl" id="lbl-battery">&#x2013;</div>
          <div class="val c-bat" id="s-battery">&#x2013;</div>
          <div class="sub" id="bat-sub">&#x2013;</div>
        </div>
      </div>
      <div class="autarky-banner ab-none" id="autarky-banner">
        <span class="ab-icon" id="autarky-icon">&#x2139;&#xFE0F;</span>
        <span id="autarky-text">&#x2013;</span>
      </div>
    </div>
  </div>
</div>
</ha-card>`;
    this._buildParticles();
    this._renderStaticLabels();
    this._applyStatVisibility();
    this._applyResponsiveSizing();
  }

  // Shows only the stat blocks for entities that are actually configured,
  // and adjusts the grid to however many are visible (1-4 columns).
  _applyStatVisibility() {
    const map = [
      ['stat-pv',      this._config.entity_pv],
      ['stat-grid',    this._config.entity_smartmeter],
      ['stat-wallbox', this._config.entity_wallbox],
      ['stat-battery', this._config.entity_battery],
    ];
    let visibleCount = 0;
    map.forEach(([id, entity]) => {
      const el = this.shadowRoot.getElementById(id);
      if (!el) return;
      const visible = !!entity;
      el.classList.toggle('hidden', !visible);
      if (visible) visibleCount++;
    });
    const row = this.shadowRoot.getElementById('stat-row');
    if (row) row.style.gridTemplateColumns = `repeat(${Math.max(1, visibleCount)}, 1fr)`;
  }

  // Text that only depends on config/language, not on fetched hass data
  _renderStaticLabels() {
    const hass = this._hass;
    const q = id => this.shadowRoot.getElementById(id);
    if (q('lbl-solar')) q('lbl-solar').textContent = t(hass, 'solarNowLabel');
    if (q('sub-solar')) q('sub-solar').textContent = t(hass, 'solarNowSub');
    if (q('lbl-wallbox')) q('lbl-wallbox').textContent = t(hass, 'wallboxLabel');
    if (q('lbl-battery')) q('lbl-battery').textContent = t(hass, 'batteryLabel');
  }

  _buildParticles() {
    const c = this.shadowRoot.getElementById('particles');
    if (!c) return;
    c.innerHTML = '';
    const cols = ['#ffe040','#ffcc00','#ff9900','#fff7a0','#ffdd55','#ff8800','#ffffff'];
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      const r = 60 + Math.random() * 35;
      const tx = Math.round(Math.cos(a) * r) + 'px';
      const ty = Math.round(Math.sin(a) * r) + 'px';
      const dur = (1.2 + Math.random() * 2.2).toFixed(1) + 's';
      const delay = (Math.random() * 3).toFixed(1) + 's';
      const sz = (2 + Math.random() * 5).toFixed(0) + 'px';
      const p = document.createElement('div');
      p.className = 'particle';
      p.style.cssText = `width:${sz};height:${sz};background:${cols[i%cols.length]};
        top:calc(50% - 14px);left:calc(50% - 2px);
        --tx:${tx};--ty:${ty};--dur:${dur};--delay:${delay};
        animation-delay:${delay};animation-play-state:paused;
        border-radius:${Math.random() > 0.5 ? '50%' : '2px'};`;
      c.appendChild(p);
    }
    this._particles = c.querySelectorAll('.particle');
  }

  _startBlink() {
    if (this._blinkTimer) clearInterval(this._blinkTimer);
    this._blinkTimer = setInterval(() => {
      if (!['awake','happy','laughing'].includes(this._state)) return;
      const lL = this.shadowRoot.getElementById('lid-l');
      const lR = this.shadowRoot.getElementById('lid-r');
      if (!lL || !lR) return;
      lL.setAttribute('height','20'); lR.setAttribute('height','20');
      setTimeout(() => { lL.setAttribute('height','0'); lR.setAttribute('height','0'); }, 110);
    }, 2800 + Math.random() * 2200);
  }

  _update() {
    if (!this._hass || !this._config) return;
    const hass = this._hass;
    const pvW      = this._val(this._config.entity_pv);
    const meterW   = this._val(this._config.entity_smartmeter);
    const wallboxW = this._val(this._config.entity_wallbox);
    const feedIn   = meterW !== null ? Math.max(0, -meterW) : null;
    const gridDraw = meterW !== null ? Math.max(0, meterW)  : null;

    const state = this._config.test_state || this._calcState(pvW);
    this._state = state;

    this._showCharacter(state);
    this._updateSunExpression(state);
    this._updateFx(state);
    this._updateRaySpeed(state);
    this._updateStats(pvW, feedIn, gridDraw, wallboxW);
    this._updateAutarky(pvW, feedIn, gridDraw);
    this._updateCardBg(state);
    this._renderStaticLabels();

    const ti = this.shadowRoot.getElementById('title-el');
    if (ti) ti.textContent = this._config.title || t(hass, 'defaultTitle');
  }

  _showCharacter(state) {
    const s = (id, v) => { const e=this.shadowRoot.getElementById(id); if(e) e.setAttribute('visibility',v?'visible':'hidden'); };
    s('g-night',   state==='night');
    s('g-sad',     state==='sad');
    s('g-sun',     ['awake','happy','laughing'].includes(state));
  }

  _updateSunExpression(state) {
    if (!['awake','happy','laughing'].includes(state)) return;
    const q = id => this.shadowRoot.getElementById(id);
    const lvl = {awake:2, happy:3, laughing:4}[state];

    // Three clean smile arcs — no teeth attempt
    const mouthPaths = {
      2: 'M 76,122 Q 98,134 120,122',   // small smile
      3: 'M 70,120 Q 98,142 126,120',   // wide smile
      4: 'M 64,118 Q 98,150 132,118',   // very wide laugh
    };
    const m = q('mouth');
    if (m) m.setAttribute('d', mouthPaths[lvl]);

    const ck = lvl>=3 ? (lvl===4?'0.6':'0.38') : '0';
    ['cheek-l','cheek-r'].forEach(id=>{const e=q(id);if(e)e.setAttribute('opacity',ck);});

    const brows = {
      2: ['M 67,87 Q 78,82 89,87',  'M 107,87 Q 118,82 129,87'],
      3: ['M 67,84 Q 78,78 89,84',  'M 107,84 Q 118,78 129,84'],
      4: ['M 67,79 Q 78,72 89,79',  'M 107,79 Q 118,72 129,79'],
    };
    const bl=q('brow-l'); const br=q('brow-r');
    if(bl) bl.setAttribute('d',brows[lvl][0]);
    if(br) br.setAttribute('d',brows[lvl][1]);
  }

  _updateFx(state) {
    // Glow
    const glow = this.shadowRoot.getElementById('glow');
    if (glow) {
      const map = {
        night:    ['0px',    'transparent'],
        sad:      ['0px',    'transparent'],
        awake:    ['140px',  'radial-gradient(circle,#ffcc0020 0%,transparent 70%)'],
        happy:    ['180px',  'radial-gradient(circle,#ffaa0040 0%,transparent 70%)'],
        laughing: ['220px',  'radial-gradient(circle,#ff880065 0%,transparent 70%)'],
      };
      const [s,bg] = map[state]||map.night;
      glow.style.width=s; glow.style.height=s; glow.style.background=bg;
    }
    // Particles
    if (this._particles) {
      const on = state==='happy'||state==='laughing';
      this._particles.forEach(p=>{
        p.style.animationPlayState = on?'running':'paused';
        if(!on) p.style.opacity='0';
      });
    }
    // Corona rings
    const coronaOn = ['awake','happy','laughing'].includes(state);
    const coronaOpacity = {awake:'0.4', happy:'0.65', laughing:'1'}[state]||'0';
    ['corona1','corona2','corona3'].forEach(id=>{
      const e=this.shadowRoot.getElementById(id);
      if(e) e.style.opacity = coronaOn ? coronaOpacity : '0';
    });
    // Solar flares
    const flares = this.shadowRoot.getElementById('flares');
    if (flares) {
      flares.setAttribute('opacity', state==='happy'?'0.6' : state==='laughing'?'1.0' : '0');
    }
  }

  _updateRaySpeed(state) {
    const ao = this.shadowRoot.getElementById('anim-outer');
    const am = this.shadowRoot.getElementById('anim-mid');
    const ai = this.shadowRoot.getElementById('anim-inner');
    const durs = {
      awake:    ['22s','15s','9s'],
      happy:    ['12s','8s','5s'],
      laughing: ['5s', '3.5s','2s'],
    };
    const [do_,dm,di] = durs[state]||['22s','15s','9s'];
    if(ao) ao.setAttribute('dur',do_);
    if(am) am.setAttribute('dur',dm);
    if(ai) ai.setAttribute('dur',di);
  }

  _updateStats(pvW, feedIn, gridDraw, wallboxW) {
    const hass = this._hass;
    const q = id => this.shadowRoot.getElementById(id);
    q('s-pv').textContent = this._fmt(pvW);
    q('s-wb').textContent = wallboxW!==null ? this._fmt(wallboxW) : '–';
    const wbCharging = wallboxW !== null && wallboxW > 10;
    q('wb-sub').textContent = wallboxW === null
      ? '–'
      : (wbCharging ? t(hass, 'wallboxCharging') : t(hass, 'wallboxNotCharging'));
    const isFeed = feedIn!==null&&feedIn>10;
    const isDraw = gridDraw!==null&&gridDraw>10;
    if (isFeed) {
      q('g-icon').textContent='⚡'; q('g-lbl').textContent=t(hass, 'gridFeedInLabel');
      q('s-grid').className='val c-grid'; q('s-grid').textContent=this._fmt(feedIn);
      q('g-sub').textContent=t(hass, 'gridFeedInSub');
    } else if (isDraw) {
      q('g-icon').textContent='🔌'; q('g-lbl').textContent=t(hass, 'gridDrawLabel');
      q('s-grid').className='val c-draw'; q('s-grid').textContent=this._fmt(gridDraw);
      q('g-sub').textContent=t(hass, 'gridDrawSub');
    } else {
      q('g-icon').textContent='🔌'; q('g-lbl').textContent=t(hass, 'gridBalancedLabel');
      q('s-grid').className='val c-dim'; q('s-grid').textContent='≈ 0 W';
      q('g-sub').textContent=t(hass, 'gridBalancedSub');
    }

    const bat = this._batteryDisplay();
    if (q('s-battery')) {
      if (bat) {
        q('s-battery').textContent = bat.text;
        q('bat-sub').textContent = bat.percent
          ? t(hass, 'batterySocSub')
          : (bat.watts > 10 ? t(hass, 'batteryCharging') : bat.watts < -10 ? t(hass, 'batteryDischarging') : t(hass, 'batteryIdle'));
      } else {
        q('s-battery').textContent = '–';
        q('bat-sub').textContent = '–';
      }
    }
  }

  // Reads the battery entity and formats it either as a state-of-charge
  // percentage (unit "%") or, if it's a power sensor instead, the same
  // way as the other power stats.
  _batteryDisplay() {
    const id = this._config.entity_battery;
    if (!id || !this._hass) return null;
    const s = this._hass.states[id];
    if (!s) return null;
    const num = parseFloat(s.state);
    if (isNaN(num)) return null;
    const unit = (s.attributes && s.attributes.unit_of_measurement) || '';
    if (unit === '%') return { text: Math.round(num) + ' %', percent: true, watts: null };
    const watts = unit.toLowerCase().startsWith('kw') ? num * 1000 : num;
    return { text: this._fmt(watts), percent: false, watts };
  }

  _updateAutarky(pvW, feedIn, gridDraw) {
    const hass = this._hass;
    const banner = this.shadowRoot.getElementById('autarky-banner');
    const icon   = this.shadowRoot.getElementById('autarky-icon');
    const text   = this.shadowRoot.getElementById('autarky-text');
    if (!banner || !icon || !text) return;

    const pv   = pvW     !== null ? pvW     : 0;
    const fi   = feedIn  !== null ? feedIn  : 0;
    const draw = gridDraw !== null ? gridDraw : 0;

    // Self-consumption = PV generation minus what is fed into the grid
    const selfConsume = Math.max(0, pv - fi);
    // Total consumption = self-consumption + grid draw
    const consumption = selfConsume + draw;

    banner.classList.remove('ab-full', 'ab-partial', 'ab-none');

    if (pv < 10) {
      // No PV generation
      icon.textContent = '🌙';
      text.textContent = t(hass, 'autarkyNone');
      banner.classList.add('ab-none');
      return;
    }

    if (consumption < 10) {
      // No measurable consumption, but PV present → purely computationally 100%
      icon.textContent = '✅';
      text.textContent = t(hass, 'autarkyFull');
      banner.classList.add('ab-full');
      return;
    }

    const pct = Math.min(100, Math.round((selfConsume / consumption) * 100));

    if (pct >= 100 || draw < 10) {
      icon.textContent = '✅';
      text.textContent = t(hass, 'autarkyFull');
      banner.classList.add('ab-full');
    } else {
      icon.textContent = '⚡';
      text.textContent = t(hass, 'autarkyPartial', { pct });
      banner.classList.add('ab-partial');
    }
  }

  _updateCardBg(state) {
    const card = this.shadowRoot.getElementById('main-card');
    if (!card) return;
    card.className = 'card state-' + state;
  }
}

customElements.define('lutarym-pv-mood-card', LutarymPvMoodCard);

// ── Visual config editor ────────────────────────────────────────────────

class LutarymPvMoodCardEditor extends HTMLElement {
  setConfig(config) {
    this._config = { ...config };
    this._render();
  }

  set hass(hass) {
    const lang = lutarymLang(this._hass);
    this._hass = hass;
    if (lutarymLang(hass) !== lang) this._render();
    this.querySelectorAll('ha-selector').forEach(sel => { sel.hass = hass; });
  }

  _fireChanged() {
    this.dispatchEvent(new CustomEvent('config-changed', {
      detail: { config: this._config },
      bubbles: true,
      composed: true,
    }));
  }

  _onChange(field, value, isNumber) {
    if (value === '' || value == null) {
      delete this._config[field];
    } else {
      this._config[field] = isNumber ? Number(value) : value;
    }
    this._fireChanged();
  }

  _textRow(label, field, value, placeholder) {
    const wrap = document.createElement('div');
    wrap.className = 'row';
    wrap.innerHTML = `<label>${label}</label>`;
    const input = document.createElement('input');
    input.type = 'text';
    input.value = value ?? '';
    if (placeholder) input.placeholder = placeholder;
    input.addEventListener('change', ev => this._onChange(field, ev.target.value));
    wrap.appendChild(input);
    return wrap;
  }

  _numberRow(label, field, value, placeholder, hintText, step) {
    const wrap = document.createElement('div');
    wrap.className = 'row';
    wrap.innerHTML = `<label>${label}</label>`;
    const input = document.createElement('input');
    input.type = 'number';
    if (step != null) input.step = step;
    if (value != null) input.value = value;
    if (placeholder != null) input.placeholder = String(placeholder);
    input.addEventListener('change', ev => this._onChange(field, ev.target.value, true));
    wrap.appendChild(input);
    if (hintText) {
      const hint = document.createElement('div');
      hint.className = 'hint';
      hint.textContent = hintText;
      wrap.appendChild(hint);
    }
    return wrap;
  }

  _entityRow(label, field, value) {
    const wrap = document.createElement('div');
    wrap.className = 'row';
    wrap.innerHTML = `<label>${label}</label>`;
    const selector = document.createElement('ha-selector');
    selector.hass = this._hass;
    selector.selector = { entity: {} };
    selector.value = value ?? '';
    selector.addEventListener('value-changed', ev => {
      ev.stopPropagation();
      this._onChange(field, ev.detail.value);
    });
    wrap.appendChild(selector);
    return wrap;
  }

  // Entity field with an explicit enable/disable checkbox instead of
  // relying on the entity picker's own (often unreliable) clear button.
  // Unchecking immediately clears the config value, guaranteeing the
  // entity can always be removed again.
  _toggleableEntityRow(label, field, value) {
    const wrap = document.createElement('div');
    wrap.className = 'row toggle-entity-row';

    const header = document.createElement('div');
    header.className = 'toggle-header';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = !!value;
    const labelEl = document.createElement('label');
    labelEl.textContent = label;
    header.appendChild(checkbox);
    header.appendChild(labelEl);
    wrap.appendChild(header);

    const selectorWrap = document.createElement('div');
    selectorWrap.className = 'toggle-entity-selector';
    selectorWrap.style.display = value ? '' : 'none';
    const selector = document.createElement('ha-selector');
    selector.hass = this._hass;
    selector.selector = { entity: {} };
    selector.value = value ?? '';
    selector.addEventListener('value-changed', ev => {
      ev.stopPropagation();
      this._onChange(field, ev.detail.value);
    });
    selectorWrap.appendChild(selector);
    wrap.appendChild(selectorWrap);

    checkbox.addEventListener('change', ev => {
      if (ev.target.checked) {
        selectorWrap.style.display = '';
      } else {
        selectorWrap.style.display = 'none';
        selector.value = '';
        this._onChange(field, null); // reliably clears the entity, whatever the picker's own state
      }
    });

    return wrap;
  }

  _sideBySide(...rows) {
    const wrap = document.createElement('div');
    wrap.className = 'row-pair';
    rows.forEach(row => wrap.appendChild(row));
    return wrap;
  }

  _render() {
    if (!this._config) return;
    const cfg = this._config;
    const hass = this._hass;

    this.innerHTML = `
      <style>
        .form { display: flex; flex-direction: column; gap: 14px; padding: 4px 0; }
        .row { display: flex; flex-direction: column; gap: 4px; }
        .row label { font-size: 13px; font-weight: 500; color: var(--primary-text-color); }
        .row input[type="text"], .row input[type="number"] {
          padding: 8px 10px; border: 1px solid var(--divider-color, #ccc);
          border-radius: 6px; background: var(--card-background-color, #fff);
          color: var(--primary-text-color); font-size: 14px; box-sizing: border-box;
        }
        .hint { font-size: 11px; color: var(--secondary-text-color); }
        .mood-table { margin-top: 4px; padding: 10px 12px; border: 1px solid var(--divider-color, #e0e0e0); border-radius: 8px; }
        .mood-table-title { font-size: 12px; font-weight: 600; color: var(--secondary-text-color); margin-bottom: 6px; }
        .mood-table-grid { width: 100%; border-collapse: collapse; font-size: 13px; }
        .mood-table-grid td { padding: 3px 0; }
        .mood-label { color: var(--primary-text-color); white-space: nowrap; }
        .mood-range { color: var(--secondary-text-color); text-align: right; font-variant-numeric: tabular-nums; }
        .toggle-entity-row { gap: 6px; }
        .toggle-header { display: flex; align-items: center; gap: 8px; }
        .toggle-header input[type="checkbox"] { width: 16px; height: 16px; cursor: pointer; flex-shrink: 0; }
        .toggle-header label { margin: 0; cursor: pointer; }
        .toggle-entity-selector { margin-left: 24px; }
        .row-pair { display: flex; gap: 16px; }
        .row-pair > .row { flex: 1; min-width: 0; }
      </style>
      <div class="form"></div>
    `;
    const form = this.querySelector('.form');

    form.appendChild(this._toggleableEntityRow(t(hass, 'editorEntityPv'), 'entity_pv', cfg.entity_pv));
    form.appendChild(this._toggleableEntityRow(t(hass, 'editorEntitySmartmeter'), 'entity_smartmeter', cfg.entity_smartmeter));
    form.appendChild(this._toggleableEntityRow(t(hass, 'editorEntityWallbox'), 'entity_wallbox', cfg.entity_wallbox));
    form.appendChild(this._toggleableEntityRow(t(hass, 'editorEntityBattery'), 'entity_battery', cfg.entity_battery));
    form.appendChild(this._textRow(t(hass, 'editorTitle'), 'title', cfg.title, t(hass, 'defaultTitle')));

    form.appendChild(this._sideBySide(
      this._numberRow(t(hass, 'editorTitleFontSize'), 'title_font_size', cfg.title_font_size ?? 16, 16, t(hass, 'editorTitleFontSizeHint'), '1'),
      this._numberRow(t(hass, 'editorTextFontSize'), 'text_font_size', cfg.text_font_size ?? 14, 14, t(hass, 'editorTextFontSizeHint'), '1'),
      this._numberRow(t(hass, 'editorValueFontSize'), 'value_font_size', cfg.value_font_size ?? 17, 17, t(hass, 'editorValueFontSizeHint'), '1'),
    ));
    form.appendChild(this._numberRow(t(hass, 'editorPvMax'), 'pv_max_watt', cfg.pv_max_watt ?? 10000, 10000, t(hass, 'editorPvMaxHint')));

    const nightRow = this._numberRow(t(hass, 'editorThresholdNight'), 'threshold_night_pct', cfg.threshold_night_pct ?? MOOD_THRESHOLDS_DEFAULT.night, MOOD_THRESHOLDS_DEFAULT.night, null, '0.01');
    const sadRow   = this._numberRow(t(hass, 'editorThresholdSad'), 'threshold_sad_pct', cfg.threshold_sad_pct ?? MOOD_THRESHOLDS_DEFAULT.sad, MOOD_THRESHOLDS_DEFAULT.sad, null, '0.1');
    const awakeRow = this._numberRow(t(hass, 'editorThresholdAwake'), 'threshold_awake_pct', cfg.threshold_awake_pct ?? MOOD_THRESHOLDS_DEFAULT.awake, MOOD_THRESHOLDS_DEFAULT.awake, null, '0.1');
    const happyRow = this._numberRow(t(hass, 'editorThresholdHappy'), 'threshold_happy_pct', cfg.threshold_happy_pct ?? MOOD_THRESHOLDS_DEFAULT.happy, MOOD_THRESHOLDS_DEFAULT.happy, null, '0.1');
    form.appendChild(this._sideBySide(nightRow, sadRow));
    form.appendChild(this._sideBySide(awakeRow, happyRow));
    {
      const hint = document.createElement('div');
      hint.className = 'hint';
      hint.textContent = t(hass, 'editorThresholdHint');
      form.appendChild(hint);
    }

    const moodTable = document.createElement('div');
    moodTable.className = 'mood-table';
    form.appendChild(moodTable);

    const thresholdInputs = {
      night: nightRow.querySelector('input'),
      sad:   sadRow.querySelector('input'),
      awake: awakeRow.querySelector('input'),
      happy: happyRow.querySelector('input'),
    };
    const renderTable = () => {
      const values = {
        night: Number(thresholdInputs.night.value) || MOOD_THRESHOLDS_DEFAULT.night,
        sad:   Number(thresholdInputs.sad.value)   || MOOD_THRESHOLDS_DEFAULT.sad,
        awake: Number(thresholdInputs.awake.value) || MOOD_THRESHOLDS_DEFAULT.awake,
        happy: Number(thresholdInputs.happy.value) || MOOD_THRESHOLDS_DEFAULT.happy,
      };
      this._renderMoodTable(moodTable, hass, values);
    };
    Object.values(thresholdInputs).forEach(input => input.addEventListener('input', renderTable));
    renderTable();
  }

  // Preview: at which percentage of pv_max_watt each mood animation
  // kicks in, based on the (possibly overridden) threshold values.
  _renderMoodTable(container, hass, values) {
    const comma = ['de', 'fr'].includes(lutarymLang(hass)); // Dezimalkomma
    const pct = v => v.toString().replace('.', comma ? ',' : '.') + ' %';
    const rows = [
      [t(hass, 'moodNight'),     t(hass, 'moodRangeUpTo', { value: pct(values.night) })],
      [t(hass, 'moodCloud'),     t(hass, 'moodRangeBetween', { min: pct(values.night), max: pct(values.sad) })],
      [t(hass, 'moodSunSmall'),  t(hass, 'moodRangeBetween', { min: pct(values.sad), max: pct(values.awake) })],
      [t(hass, 'moodSunMedium'), t(hass, 'moodRangeBetween', { min: pct(values.awake), max: pct(values.happy) })],
      [t(hass, 'moodSunLarge'),  t(hass, 'moodRangeFrom', { value: pct(values.happy) })],
    ];
    container.innerHTML = `
      <div class="mood-table-title">${t(hass, 'moodTableTitle')}</div>
      <table class="mood-table-grid">
        ${rows.map(([label, range]) => `
          <tr><td class="mood-label">${label}</td><td class="mood-range">${range}</td></tr>
        `).join('')}
      </table>
    `;
  }
}

customElements.define('lutarym-pv-mood-card-editor', LutarymPvMoodCardEditor);

window.customCards = window.customCards || [];
window.customCards.push({
  type: 'lutarym-pv-mood-card',
  name: 'PV Mood by Lutarym',
  get description() { return t(document.querySelector('home-assistant')?.hass, 'cardDescription'); },
  preview: true,
});
