# hello-time-app

在 Antigravity Remote 雲端環境建置的最小單頁靜態測試應用（零外部相依套件），顯示 `Hello` 與即時時間。

## 本機建置與驗證

```bash
npm run build   # 產出靜態檔案到 dist/
npm start       # 在 http://127.0.0.1:4173 啟動靜態伺服器
npm run verify  # 驗證 dist/ 與 HTTP 回應
```

## 檔案結構

- `src/index.html`：頁面結構（Hello 標題、即時時間、時區與 12/24 小時制切換）
- `src/styles.css`：Vanilla CSS（支援淺色／深色系統主題與響應式排版）
- `src/app.js`：前端時鐘邏輯（使用 `Intl.DateTimeFormat`，無外部依賴）
- `src/favicon.svg`：SVG 圖示
- `scripts/build.mjs`：靜態建置腳本，將檔案輸出至 `dist/` 並注入建置時間與 `build-info.json`
- `scripts/serve.mjs`：本機驗證用 HTTP 靜態伺服器
- `scripts/verify.mjs`：自動化 HTTP 與內容煙霧測試腳本

## 雲端部署產物

部署目標目錄：`dist/`（純靜態檔案，無後端執行環境需求，無須環境變數或資料庫）。
可部署至任何靜態託管平台（例如 GitHub Pages、Cloudflare Pages、Netlify、Vercel、Firebase Hosting）。
