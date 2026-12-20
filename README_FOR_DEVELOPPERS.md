# TP Tankyuu 開発者向けREADME

この文書は、TP Tankyuuフォルダーの現行実装を開発・改修するための入口です。ゲーム利用者向けではなく、コード・アセット・ステージデータの構造を把握する開発者向けです。

## 1. 概要

TP Tankyuuは、ブラウザのCanvasとJavaScript ES Modulesで動くアクションゲームです。トップレベルの `index.html` がCanvasと操作説明を表示し、複数の `.mjs` がロード、更新、描画、音声、UI、キャラクター、ステージ処理を担当します。

- 言語: JavaScript（ES Modules）、HTML、CSS
- 描画: HTML Canvas 2D、内部バッファ、タイル・スプライト描画
- 音声: Web Audio API
- データ: JSONとテキスト形式のマップ／当たり判定データ
- ビルドツール／依存パッケージ管理: 現状なし（`package.json`なし）
- 主な実行方法: ローカルHTTPサーバー経由でブラウザから開く

トップレベルのコメントや現行コードには「とりあえず動く」状態である旨や、短期的な実装が残っている旨があります。改修時は、機能追加よりも既存の命名・初期化順・モジュール間の共有状態を優先して確認してください。

## 2. セットアップと実行

ES Modulesと `fetch` を使用するため、`file://` 直開きではなくHTTPサーバー経由で開くことを推奨します。

例（Pythonが利用可能な環境）:

```bat
cd "D:\MainDocument\Share_To_School\VS code Projects\TP Tankyuu"
python -m http.server 5500
```

ブラウザで `http://localhost:5500/index.html` を開きます。VS CodeのLive Serverなどでも、プロジェクトフォルダーをドキュメントルートとして起動できます。

依存関係のインストールやビルドコマンドはありません。ブラウザの開発者ツールのコンソールとネットワークパネルで、モジュール読込、JSON取得、画像・音声取得、実行時エラーを確認します。

現行はキーボード操作を前提としており、タッチ向け判定がある環境ではCanvasクリックを要求する場合があります。ブラウザの自動再生制限があるため、音声の初期化／再生を確認する場合はユーザー操作も必要です。

## 3. 初回起動からゲームループまで

1. `index.html` がCanvas、操作説明、デバッグ用ボタンを生成し、トップレベルのモジュール群を読み込みます。
2. `EngineMain.mjs` がCanvas、入力、カメラ、マネージャー、ステータス、ステージを初期化します。
3. 初期化処理がステージJSON、マップテキスト、画像、音声などをロードします。
4. 現行の初期ステージは `Map_1`です。開始ステージを変える処理は `EngineMain.mjs` の `init()` 内にあります。
5. 読み込み完了後、`init()` がステージを設定し、`loop(timestamp)` から `main(timestamp)` を経由して `requestAnimationFrame` のループを開始します。

概略フロー:

```text
index.html
  -> .mjs のロード
  -> EngineMain の初期化・アセットロード
  -> init()
  -> requestAnimationFrame(loop)
       -> main(timestamp)
          -> 入力・ポーズ処理
          -> プレイヤー／ボス／敵／アイテム／ギミック更新
          -> ステージ変更処理
          -> 描画バッファ更新
          -> Canvasへ転送
```

更新と描画は分離されています。キャラクターの挙動は `Sprite.mjs` または `EngineMain.mjs` のAction関数、見た目は描画関数、奥行き順は `RenderBufferCorrect()` を確認してください。

## 4. ファイル構成

### 主要モジュール

| ファイル | 役割 |
|---|---|
| `index.html` | エントリーポイント。Canvas、操作説明、ボタン、モジュール読み込み、基本レイアウト |
| `EngineMain.mjs` | ゲーム全体のオーケストレーション。初期ロード、メインループ、入力、ステージ遷移、カメラ、各Action／Render、共有状態 |
| `Sprite.mjs` | スプライト基底と、プレイヤー、敵、エフェクト、回復アイテム、ボス、各マネージャー |
| `TileRender.mjs` | タイルマップ読み込み、タイル配置、タイル描画補助 |
| `ImgLoader.mjs` | `Image` のロードとキー付き管理 |
| `ImgRender.mjs` | キー付き画像のCanvas描画 |
| `AudioPlay.mjs` | Web AudioによるBGM／効果音のロード、再生、停止、音量管理 |
| `UI.mjs` | テキスト、矩形、テキストバッファなどのUI描画関数 |
| `TriRender.mjs` | Zバッファ／簡易ポリゴン相当の実験的描画 |
| `FetchJSON.mjs` | JSON取得のラップ関数 |
| `BACKROOMS_GEN.mjs` | 独立した実験／生成用スクリプト |

`AudioPlayer.mjs`、ルートの `BACKROOMS_GEN.mjs`、`seacret_folder/`、`.vscode/test/`、`Info for Developping/Unuse_ImageLoader.mjs` の一部は、現行の起動経路や実験・バックアップ用途とみられます。`index.html`／`EngineMain.mjs`が実際に読み込むファイルを基準にしてください。

### アセット

| パス | 内容 |
|---|---|
| `assets/maps/` | ステージ設定JSON、マップテキスト、衝突マップテキスト |
| `assets/Boss/` | ボス設定JSON |
| `assets/imgs/` | プレイヤー、ボス、NPC、HUD、操作説明などの画像 |
| `assets/tiles/` | タイルシート |
| `assets/effects/` | エフェクト画像 |
| `assets/sounds/BGM/` | BGMファイル、メタデータJSON |
| `assets/sounds/SE/` | 効果音ファイル、メタデータJSON |
| `assets/raw assets/`、`assets/raw musics/` | 未加工・元素材 |
| `Info for Developping/` | クラス、フロー、タイル構造、改善メモなどの設計資料 |
| `修正項`、`当面の課題.txt` | 現在の既知課題、調整メモ |

フォルダー名や拡張子の大文字・小文字は、開発環境によってはURL解決やファイル検索に影響します。特に `AudioPlay.mjs` と過去の `AudioPlayer.mjs`、モジュール import のパスを変更する場合は注意してください。

## 5. モジュール間の主要な依存関係

現行ではモジュール間でクラスや値を直接importして共有しています。特に `EngineMain.mjs` と `Sprite.mjs` は双方向に近い依存関係があり、循環importや読み込み順に注意が必要です。

```text
index.html
  -> EngineMain.mjs
       -> Sprite.mjs
       -> TileRender.mjs
       -> ImgLoader.mjs / ImgRender.mjs
       -> UI.mjs
       -> TriRender.mjs
       -> FetchJSON.mjs
       -> AudioPlay.mjs

Sprite.mjs -> EngineMain.mjs の共有状態・マネージャー・カメラ等を参照
```

ES Modulesの循環参照を新たに増やさず、共有すべき状態を追加する場合は、既存の循環依存を理由にグローバル変数をむやみに増やさず、責務を整理できる場所を選ぶのが望ましいです。

主な共有・管理対象:

- `player`、`NowBoss`、`nowStatus`
- `EnM`（敵）、`EfM`（エフェクト）、`HlM`（回復アイテム）
- `AuM`（BGM）、`SEM`（効果音）
- `Maps`、`MapCollisions`、`MapJSONs`
- `playerCamera`、`bossCamera`、`renderCamera`
- `keyInput`、ポーズ／更新／描画停止フラグ、フレーム情報
- `img`、`IR`、内部描画バッファ

## 6. EngineMain.mjs

`EngineMain.mjs` はゲーム全体のオーケストレーターです。ステージ固有の細かなキャラクター挙動は主に `Sprite.mjs`、タイル処理は `TileRender.mjs`、共通スプライト移動・衝突は `Sprite.mjs` にあります。

主要な処理:

- `init()` / `loop(timestamp)` / `main(timestamp)`：起動、ループ、フレーム処理
- `getkey()` / `keyConvert()`：キーボード／ポインター入力をゲーム操作へ変換
- `plyayerAction()`：プレイヤー移動、攻撃、ジャンプ、ステップ
- `bossAction()` / `enemyAction()` / `EffectAction()` / `HealerAction()`：各オブジェクト更新
- `StageGimmick()`：ステージ固有ギミック
- `sendSCRequest()` / `executeSCRequest()` / `setStage()`：ステージ変更・フェード・ステージ切替
- `RenderBufferCorrect()`：奥行き順を決めて内部バッファへ描画
- `RenderCanvas()` / `renderHUD()`：内部バッファ・HUD・画面効果の合成
- `RenderPlayer()` / `RenderEnemy()` / `RenderEffect()` / `RenderBoss()` / `RenderStage()`：各レイヤーの描画
- `playerCameraSet()` / `bossCameraSet()` / `RenderCameraSet()`：カメラ位置

主要クラス:

- `key`：DOMのキー状態
- `usrKey`：ゲーム操作、前フレーム値、押した瞬間（pulse）状態
- `camera`：カメラ座標、振動、画面色、フェード／テキスト要求
- `stage`：ステージ名、ステージ内イベントカウンター
- `status`：攻撃、魔力、防御、速度、スタミナ、最大HP
- `Pad`：タッチ／ポインター用の仮想パッド

`camera.addTextRequest()` は現状、本文まで実装されていない可能性があります。テキスト描画の有効な経路としては、実装済みの `UI.mjs` と既存の描画関数を優先して確認してください。

## 7. Sprite.mjs

`Sprite.mjs` はゲーム世界のオブジェクト中心です。

- `sprite`：座標、サイズ、速度、移動、衝突、描画に使う基本状態
- `Enemy`：雑魚敵／派生キャラクター
- `Effect`：攻撃・演出エフェクト
- `Healer`：回復アイテム
- `Boss`：ボス。`Enemy`から派生
- `EnemyManager` / `EffectManager` / `HealerManager`：オブジェクトの生成・保持・更新・破棄

衝突判定には複数の経路があります。

- タイル／矩形衝突: `hitWallCheck()`、スプライトの移動・衝突処理
- スプライト間の矩形／OBB確認: `checkHitOBB()` など
- インスタンスの `hitCheck()` とモジュール内の衝突関数は目的や座標系が異なる場合があります

衝突処理を変更する場合は、呼び出し元の座標系（内部タイル座素、表示座標、カメラ補正後の座標）と、軸・回転矩形のどちらを扱うかを確認してください。

描画順は `RenderBufferCorrect()` のソートと、各オブジェクトのレンダー関数に依存します。Y座標順だけで前後関係が決まる箇所があるため、見た目の奥行きを変える場合は座標ではなく描画順の意図も確認します。

## 8. ステージデータ

ステージはJSON設定、タイルマップテキスト、衝突マップテキストの組み合わせです。

例（概念）:

```text
assets/maps/Map1.json  -> ステージ設定
assets/maps/Map1.txt   -> タイルマップ
assets/maps/Map1_C.txt -> 衝突マップ
```

`Map1.json`では、開始位置、マップサイズ、ボスの有無、ボスJSONパス、ステージ名、説明、背景色などを保持します。ボス設定は `assets/Boss/Boss*.json` に分離されています。

ステージを追加する場合の確認項目:

1. `MapN.json`、`MapN.txt`、`MapN_C.txt` を作成する
2. `EngineMain.mjs` の `MapJSONs`／`Maps`／`MapCollisions`へのロード処理に登録する
3. `init()`／ステージ選択／遷移リクエストで参照するステージキーを追加する
4. ボスがある場合はボスJSONとアセットキーを登録する
5. タイル画像キーが `TileRender`／画像ロードに登録されているか確認する

形式の詳細は `Info for Developping/タイルデータ構造.txt`、`設計ガイド（初心者向け）.md`、既存の `Map*.json`／テキストファイルを参照してください。テキストマップの区切りや数字、衝突値は `TileRender.mjs` の読み込み実装に依存します。

## 9. アセットとキー管理

画像は `Images.AddImg(name, path)` でロードし、ロード後はキー名で参照します。ロード実装や実際のキーは `EngineMain.mjs` の初期化部分が基準です。

音声は `audio.AddAudioFromInfo(name, infoJsonPath, basePath)` を通してメタデータに基づきロードします。メタデータ例:

- `file`：通常ファイル
- `fileIntro`：イントロファイル
- `intro`：イントロ有無
- `loop`：ループ有無
- `type`：用途

既存の `assets/sounds/*/*_info.json` をテンプレートとして使います。対応する音声ファイルが存在し、相対パスとメタデータのファイル名が一致しているか確認してください。

アセット追加時は、最低限次を確認します。

- 実際のパス・拡張子・大文字・小文字
- ロード処理とキー名の一致
- ロード完了を待ってから参照しているか
- ブラウザのコンソールに404やデコードエラーが出ていないか

## 10. 入力と操作

`index.html` の操作説明を基準にします。

### ORGモード

- 矢印キーまたはWASD：移動
- Z：攻撃
- X：ジャンプ
- C：ステップ
- Space：ポーズ

### FPSモード

- WASD：移動
- マウスクリック：攻撃
- Space：ジャンプ
- Shift＋Space：ステップ
- Q、R、P：ポーズ

実装上の操作変換は `getkey()`、`keyConvert()`、`setPadTouched()`、`padConvert()`にあります。入力モードやキー割当を変える場合は、DOMイベントの保持、前フレーム状態、押した瞬間の状態を同時に確認してください。

## 11. デバッグ

デバッグ用ボタンは `index.html` に用意されています。一部は`.debug`のスタイルにより通常非表示です。

- デバッグモード：当たり判定等の表示切替
- 無敵モード
- カメラモード

デバッグ表示や機能はブラウザコンソール、Canvas上の枠、コード内のフラグに分散しています。変更前に `DebugMode`、`playerDebugInvincibleF`、カメラモード関連変数を検索してください。

自動テスト、Lint、フォーマット設定、継続的ビルドは現状確認できません。変更後は対象ブラウザで起動・ステージロード・操作・ステージ遷移・音声・コンソールエラーを手動確認する必要があります。

## 12. 開発時の注意点

- **循環importと共有状態**: `EngineMain.mjs` と `Sprite.mjs` が相互参照する構造です。import追加やexport変更は起動順と参照タイミングに影響します。
- **モジュールの大きさ**: `EngineMain.mjs` と `Sprite.mjs` は非常に大きく、クラス・状態・描画・Actionが混在しています。局所的な変更でも共有変数と呼び出し順を確認します。
- **更新と描画の分離**: Actionで状態を変え、Renderで表示する設計です。見た目だけを変えるつもりで更新状態を変えないようにします。
- **移動量とフレームレート**: `fpsdelta`、`frameDelta`、`deltaVector`、`VisualDeltaVector` により移動量や演出タイミングを補正します。定数やループ処理を変更する場合は低FPS／高FPSで確認します。
- **座標系**: タイル座標、内部バッファ座標（既定幅960、高さ720相当）、実Canvas座標、カメラ座標、表示倍率が混在します。
- **フェード／ステージ遷移**: `sendSCRequest()`、`executeSCRequest()`、`setStage()`、カウンター、フェードフラグの順序に依存します。
- **音声**: ブラウザの自動再生制限とユーザー操作、AudioContextの状態に注意します。
- **HTTP経由**: JSON、画像、音声、テキストマップは `fetch` またはブラウザ読込で取得されるため、サーバー起動なしでは動作しません。
- **Windowsパスと大文字**: 実装中のファイル名が環境差（特に大文字小文字）で問題になる可能性があります。
- **バックアップ／実験ファイル**: `EngineMain_dump_26_08_14.txt`、テスト用スクリプト、旧ロード実装、未使用スクリプトを現行コードと混同しないでください。

## 13. 既知の資料・課題

- [設計ガイド（初心者向け）](./プログラム設計ガイド（プログラム書ける人向け）.md)：現行実行経路・モジュール変数・クラスの詳細メモ
- `Info for Developping/プログラムフロー.txt`：ゲームフロー、エンジンフローのメモ
- `Info for Developping/クラスリスト.txt`：初期設計段階のクラス案
- `Info for Developping/タイルデータ構造.txt`：タイル／マップ構造メモ
- `当面の課題.txt`：効果音、タイルバリエーションなどの未完課題
- `修正項`：難易度、ヒット判定、無敵タイミング、演出の調整案

これらは設計案、旧メモ、バックアップを含む場合があります。実装確認時は現行の `.mjs` と実際にロードされるアセットを優先してください。

## 14. 変更時の推奨手順

1. 対象機能に関連するモジュール、呼び出し元、アセットキーを検索する
2. 起動時ロードと毎フレーム呼び出しの順序を確認する
3. 小さい範囲で変更し、ブラウザコンソールを確認する
4. 関連ステージを切り替え、初期ロードと遷移を確認する
5. 入力、衝突、描画、音声、フレームレートへの副作用を確認する
6. 設計資料も現行挙動と異なる場合は、直接関連する箇所を更新する

特定の機能に対するテストやデバッグの再現手順を追加するときは、このREADMEへ実行手順と確認項目を併記することを推奨します。
