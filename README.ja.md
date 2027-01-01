# PV Mood by Lutarym

[English](README.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · **日本語**

![サンプルデータを使ったプレビュー](docs/preview.png)

Home Assistant 用の Lovelace カードです。太陽と雲の楽しいアニメーションキャラクターの
機嫌が、太陽光発電の状況をリアルタイムで表します。夜は眠り、日差しがほとんどない
ときは雲の下で悲しみ、発電が増えるにつれて目を覚まし、うれしくなり、最大出力では
大笑いします。キャラクターの横には、太陽光発電、売電/買電、充電器、蓄電池の現在値と、
自給率のバナーを表示します。4つのエンティティはすべて任意で、設定していないものは
自動的に非表示になります。カードとエディターはドイツ語、英語、フランス語、日本語に
対応し、`hass.language` に自動で従います。

## 機嫌の段階

| 状態 | 条件（`pv_max_watt` に対する %、初期値） | キャラクター |
|---|---|---|
| 夜 | 0.1% まで | 雲の後ろで眠る太陽、月と星 |
| 悲しい | 0.1%～5% | 泣いている悲しい雲 |
| 目覚め | 5%～30% | 目を覚ました太陽、軽いほほえみ |
| うれしい | 30%～65% | 頬を染めて輝く、うれしそうな太陽 |
| 大笑い | 65% 以上 | 最大の輝き、コロナの輪、太陽フレアをまとって笑う太陽 |

4つのしきい値はすべてビジュアルエディターで変更できます
（`threshold_night_pct`、`threshold_sad_pct`、`threshold_awake_pct`、
`threshold_happy_pct`）。入力に合わせてプレビュー表が更新されるので、どの機嫌が
いつ表示されるかを細かく調整できます。各値は前の値より大きくする必要があります。

## HACS でのインストール

1. HACS → フロントエンド → **⋮** → カスタムリポジトリ
2. このリポジトリの URL を入力し、カテゴリーに **ダッシュボード** を選択
3. 「PV Mood by Lutarym」をインストール
4. Home Assistant を再読み込み（必要に応じてブラウザーのキャッシュを消去）

## 手動インストール

`lutarym-pv-mood-card.js` を `config/www/` にコピーします。

```yaml
resources:
  - url: /local/lutarym-pv-mood-card.js
    type: module
```

## 使い方

**ダッシュボードを編集 → カードを追加 →「PV Mood by Lutarym」** で追加すると、
設定フォームが直接開きます。

```yaml
type: custom:lutarym-pv-mood-card
entity_pv: sensor.pv_total                  # 任意（W または kW）
entity_smartmeter: sensor.grid_power          # 任意（W または kW、負の値 = 売電）
entity_wallbox: sensor.wallbox_power           # 任意（W または kW）
entity_battery: sensor.battery_soc              # 任意（残量 % または電力 W）
title: わが家の太陽光発電                          # 任意
title_font_size: 16                               # 任意、見出しの文字サイズ px（初期値 16）
text_font_size: 14                                # 任意、本文の文字サイズ px（初期値 14）
value_font_size: 17                               # 任意、値（太陽光/系統/充電器/蓄電池）の文字サイズ px（初期値 17）
pv_max_watt: 10000                                # 任意、システムの最大出力 W（初期値 10000）
threshold_night_pct: 0.1                           # 任意、pv_max_watt に対する %（初期値 0.1）
threshold_sad_pct: 5                                # 任意、pv_max_watt に対する %（初期値 5）
threshold_awake_pct: 30                             # 任意、pv_max_watt に対する %（初期値 30）
threshold_happy_pct: 65                             # 任意、pv_max_watt に対する %（初期値 65）
```

4つのエンティティ（`entity_pv`、`entity_smartmeter`、`entity_wallbox`、
`entity_battery`）はすべて任意です。省略したものは表示されず、残りが行を埋めます。
`entity_battery` は単位を自動で判別します。`%` のセンサーは残量として、それ以外は
他の値と同じく電力（充電/放電）として表示します。

エディターの各エンティティ欄には専用のチェックボックスがあります。チェックを外すと
エンティティが確実に消去され、再びチェックすると空の選択欄が表示されます。

## サイズ

カードは与えられた幅と高さいっぱいに表示されます。幅が狭いとキャラクターは比例して
小さくなり、約 260px 未満では値の横ではなく上に配置されるため、文字が読みにくく
なりません。新しい「セクション」ダッシュボードでは高さを自由に変更でき、従来の
メイソンリー表示では列の幅に合わせて表示されます。見出し、本文、値の文字サイズは
`title_font_size`、`text_font_size`、`value_font_size` で個別に設定します。

**重要:** `pv_max_watt` には実際のシステムの最大出力（ワット）を設定してください。
キャラクターの機嫌はこの値を基準に決まります。たとえば 6kWp のシステムでは 4kW で
すでに「大笑い」に近い状態ですが、20kWp のシステムでは同じ 4kW でも「目覚め」です。
初期値の 10000 W は仮の値です。

## ライセンス

GNU General Public License v3.0 (GPL-3.0)。[LICENSE](LICENSE) を参照してください。
