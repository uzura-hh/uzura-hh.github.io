# uzura Game Lab（公開用サイト）

GitHub Pages で公開する静的サイトです。ビルドは不要で、ファイルをそのまま置けば動きます。
開発用の非公開リポジトリ（uzura-hh/mhwilds-hh-sim）とは別で、ここには完成した画面と表だけを置きます。

## 構成

| パス | 中身 |
| --- | --- |
| `index.html` | トップページ（アイコンとSNSだけ） |
| `simulator/` | Build Simulator（開発用リポジトリで作る生成物。直接編集しない） |
| `about/` | About（注意書き・SNS） |
| `moves/` | Motion Database（モーション値・フレーム数の表）（`data/moves.json` を表示） |
| `assets/site.js` | サイト名、メニュー（MHWildsの下に開く）、表の描画 |
| `assets/fonts/` | Noto Sans JP（SIL OFL 1.1、Fontsource版を同梱。文字の範囲ごとに分かれていて、ページに出る文字のぶんだけ読み込まれる） |
| `assets/style.css` | 共通の見た目（ダークモード対応） |

## ページを足すとき

1. フォルダを作り、既存ページ（例：`moves/index.html`）をコピーして `data-root` と `data-page` を合わせる
2. `assets/site.js` の `MENU` に1行足す（全ページのメニューに出る。作品ごとのまとまりは `children` に入れる）

## 表のデータ

`data/*.json` の `rows` に1行ずつ足すと表に出ます。`rows` が空のあいだは「準備中」と表示します。

```json
{ "updated": "2026-12-18", "rows": [ { "move": "…", "mv": 30, "source": "…" } ] }
```

フレーム数を入れる行は、動画のfpsと計測方法も必ず入れます。

## Build Simulatorの更新

`simulator/index.html` は開発用の非公開リポジトリ（uzura-hh/mhwilds-hh-sim）の `npm run build:site` で作るファイルです。ここでは直接編集せず、向こうで直して作り直したものをコピーします。ファイル先頭のコメントに元の commit が入っています。共通ファイルの `?v=` を上げたときは、向こうの `prototype/site.mjs` の版も合わせてから作り直します。

## 手元で見る

`fetch` を使うので、ファイルを直接開くのではなく簡易サーバーで見ます。

```sh
python3 -m http.server 8000
```

## 共通ファイルを直したとき

ブラウザに古い `style.css` / `site.js` が残らないよう、各HTMLの読み込み部分の `?v=N` の数字を1つ上げます。

## サイト名・説明文（リンク展開）を変えるとき

`site.config.json` を直してから `node tools/sync-meta.mjs` を実行します。各ページの `<title>`・説明文・OGP（Discord や X のリンク展開）と、About の紹介文が同じ文面にそろいます。
`node tools/sync-meta.mjs --check` で、ずれがないか確かめられます。
`simulator/index.html` は開発用リポジトリの `prototype/site.mjs` が作るので、そちらにも同じ文面を入れます。
