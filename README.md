# 安心查 (Safe Check)

陪伴長輩看懂假訊息的數位生活小幫手，透過紅黃綠燈分級、語音朗讀與家屬協助守護數位安全。

- **線上部署位址（GitHub Pages）**：`https://a0906885658-bit.github.io/safe-check/`
- **GitHub Repository**：`https://github.com/a0906885658-bit/safe-check`

---

## 技術棧

| 項目 | 版本 / 工具 |
| --- | --- |
| UI 框架 | React `19.3.1` / React DOM `19.3.1` |
| 建置工具 | Vite `8.4.5` (`@vitejs/plugin-react` `6.4.0`) |
| 樣式系統 | Tailwind CSS `4.3.5` (`@tailwindcss/vite` `4.3.5`) |
| 型別系統 | TypeScript `7.1.2` |
| 自動化部署 | GitHub Actions → GitHub Pages |
| Node.js 需求 | `^20.19.0` 或 `>=22.12.0`（CI 使用 Node `22`） |

---

## 專案結構

```text
safe-check/
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Pages 自動建置與部署流程
├── design/                     # 原始介面設計參考稿
├── src/
│   ├── assets/images/          # 靜態圖片資源（透過 ES import 交由 Vite 打包）
│   ├── components/             # 共用元件（BottomNav、PageHeader、SafeImage、ToggleSwitch）
│   ├── data/anxinData.ts       # 資料模型、圖片匯入與查證／測驗邏輯
│   ├── screens/                # 各功能頁面元件
│   ├── utils/speech.ts         # 語音朗讀工具
│   ├── App.tsx
│   ├── index.css               # Tailwind CSS v4 與設計系統變數
│   └── main.tsx
├── .env.example                # 環境變數範本（實際 .env 不納入版控）
├── .gitignore                  # Git 忽略規則
├── index.html
├── metadata.json
├── package.json
├── package-lock.json
├── tsconfig.json
└── vite.config.ts
```

---

## 1. `package.json` 設定與本機啟動

### 套件整理說明
已移除未於 `src/` 中使用的範本相依套件（如 `@google/genai`、`express`、`dotenv`、`@types/express`、`lucide-react`、`autoprefixer`、`esbuild`、`tsx`），並將建置時期使用的 `@tailwindcss/vite` 移至 `devDependencies`，讓安裝與 CI 建置更精簡快速：

- **dependencies**：`react`、`react-dom`
- **devDependencies**：`@tailwindcss/vite`、`@types/node`、`@types/react`、`@types/react-dom`、`@vitejs/plugin-react`、`tailwindcss`、`typescript`、`vite`

### 可用指令

| 指令 | 說明 |
| --- | --- |
| `npm install` | 安裝專案相依套件（首次使用或套件變更時執行） |
| `npm run dev` | 啟動本機開發伺服器（`http://localhost:3000/`，監聽 `0.0.0.0`） |
| `npm run typecheck` | 執行 TypeScript 型別檢查（`tsc --noEmit`） |
| `npm run lint` | 同 `typecheck`，執行型別檢查 |
| `npm run build` | 建置正式環境靜態檔案至 `dist/` |
| `npm run preview` | 預覽 `dist/` 建置成果（`http://localhost:4173/`） |
| `npm run clean` | 清除 `dist/` 建置產物 |

### 首次啟動步驟

```bash
npm install
npm run dev
```

啟動後開啟瀏覽器造訪 `http://localhost:3000/` 即可檢視應用程式。

### 環境變數
專案提供 [`.env.example`](.env.example) 作為範本。若後續擴充串接 API 需設定本機環境變數，請複製一份為 `.env.local`：

```bash
cp .env.example .env.local
```

實際的 `.env` 與 `.env.*` 檔案已被 `.gitignore` 排除，避免金鑰外洩。

---

## 2. 靜態資源與 Vite 設定調整

為確保專案在 GitHub Pages 子路徑（`/safe-check/`）下圖片與 JS/CSS 皆能正確載入，已完成以下調整：

1. **`vite.config.ts`**：
   - 新增 `base: process.env.VITE_BASE_PATH || '/'`，本機開發預設為 `/`，CI 部署時注入 `/safe-check/`。
   - 將 `__dirname` 更新為 `import.meta.dirname`，消除 Vite 8 的 `configLoader: 'native'` 相容性警告。
   - 移除 `optimizeDeps.include` 中未使用的 `lucide-react`。
2. **`src/data/anxinData.ts`**：
   - 將圖片路徑由硬編碼絕對路徑（`/src/assets/images/...`）改為 ES Module 靜態 `import`，讓 Vite 自動加上雜湊檔名並套用 `base` 路徑。

---

## 3. GitHub Actions 自動部署設定

已建立 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)，會在每次推送至 `main` 分支（或手動觸發 `workflow_dispatch`）時自動執行：

1. **`build` job**：
   - Checkout 程式碼
   - 設定 Node.js `22` 並啟用 `npm` 快取
   - `npm ci` 安裝鎖定版本套件
   - `npm run typecheck` 執行型別檢查
   - 以 `VITE_BASE_PATH=/${{ github.event.repository.name }}/` 執行 `npm run build`
   - 使用 `actions/upload-pages-artifact@v3` 上傳 `./dist`
2. **`deploy` job**：
   - 使用 `actions/deploy-pages@v4` 自動部署至 `github-pages` 環境

### GitHub 儲存庫一次性設定
首次使用前，請至 GitHub 專案頁面開啟 GitHub Pages：

1. 前往 **Settings** → **Pages**
2. 在 **Build and deployment** 的 **Source** 下拉選單選擇 **GitHub Actions**
3. 將程式碼推送至 `main` 分支即可自動部署：

```bash
git add .
git commit -m "chore: setup package.json, gitignore, GitHub Pages action, and README"
git push origin main
```

部署完成後可至 **Actions** 頁籤查看進度，成功後即可開啟 `https://a0906885658-bit.github.io/safe-check/`。

---

## 4. `.gitignore` 忽略規則說明

[`.gitignore`](.gitignore) 已依 React + Vite + TypeScript 專案需求整理，涵蓋以下類別：

- **相依套件**：`node_modules/`、`.pnp`、`.pnp.*`
- **建置產物**：`dist/`、`dist-ssr/`、`build/`、`*.tsbuildinfo`
- **快取與暫存檔**：`.vite/`、`.cache/`、`.eslintcache`、`.turbo/`、`*.tmp`、`*.temp`、`*.swp`、`*.swo`、`*~`
- **測試與覆蓋率報告**：`coverage/`、`playwright-report/`、`test-results/`
- **日誌檔**：`logs/`、`*.log`、`npm-debug.log*`、`yarn-debug.log*`、`yarn-error.log*`、`pnpm-debug.log*`、`lerna-debug.log*`
- **環境變數與隱私／金鑰檔**：`.env`、`.env.*`（保留 `!.env.example`）、`*.pem`、`*.key`、`*.crt`、`*.p12`、`*.pfx`、`secrets.json`、`service-account*.json`
- **作業系統產生檔**：`.DS_Store`、`.AppleDouble`、`.LSOverride`、`._*`、`Thumbs.db`、`ehthumbs.db`、`Desktop.ini`
- **編輯器設定檔**：`.vscode/*`（保留 `!.vscode/extensions.json`）、`.idea/`、`*.suo`、`*.ntvs*`、`*.njsproj`、`*.sln`、`*.local`

---

## 5. AI 精準回答後端代理設定（Vercel + Gemini API）

為避免將 `GEMINI_API_KEY` 暴露在公開的前端程式碼中，專案已內建輕量後端代理 [`api/verify.ts`](api/verify.ts) 與 [`vercel.json`](vercel.json)：

- **未設定 AI 後端前**：語音小幫手會自動使用 [`src/utils/aiVerify.ts`](src/utils/aiVerify.ts) 內建的多主題智慧分類回覆（涵蓋投資詐騙、假檢警、借錢／ATM／驗證碼、一頁式網購／釣魚連結、政府官方資訊、健康偏方／用藥、日常問候等），不會再全部回同一句話。
- **啟用真實 Gemini AI（建議・免費又安全）**：
  1. 前往 [Google AI Studio](https://aistudio.google.com/apikey) 取得一組 `GEMINI_API_KEY`。
  2. 前往 [Vercel](https://vercel.com/) 用 GitHub 登入並匯入 `a0906885658-bit/safe-check`。
  3. 在 Vercel 的 **Settings → Environment Variables** 新增：
     - `GEMINI_API_KEY`：你的 Gemini API Key
     - （選填）`GEMINI_MODEL`：預設為 `gemini-3.5-flash-lite`（找不到模型時會自動改試 `gemini-3.8-flash`）
     - （選填）`ALLOWED_ORIGINS`：額外允許的網域（預設已允許 `https://a0906885658-bit.github.io`）
  4. 按 **Deploy** 部署完成後，你會拿到一個網址（例如 `https://safe-check-xxxx.vercel.app`）。
  5. **方式一（直接使用 Vercel 網址）**：開啟 `https://safe-check-xxxx.vercel.app`，前後端同網域會自動呼叫 `/api/verify`，立刻可用真實 AI！
  6. **方式二（繼續使用 GitHub Pages 網址）**：前往 GitHub Repo 的 **Settings → Secrets and variables → Actions → Variables**，新增 Repository variable：
     - Name：`VITE_AI_API_URL`
     - Value：`https://safe-check-xxxx.vercel.app/api/verify`
     接著到 Actions 重新執行部署，GitHub Pages 就會透過 CORS 安全呼叫 Vercel 的 Gemini AI 代理！

---

## 驗證紀錄（2026-12-23）

- `npm install`：成功安裝，共 42 個新增套件（總計 49 個 audited），**0 vulnerabilities**。
- `npm run typecheck`：通過，無任何型別錯誤。
- `npm run build`：成功，產出 `dist/`（無警告），建置時間約 61ms。
- `VITE_BASE_PATH=/safe-check/ npm run build`：成功，確認 `dist/index.html` 中 JS／CSS 路徑皆正確指向 `/safe-check/assets/...`。
- `npm run dev`：成功啟動於 `http://localhost:3000/`，HTTP 回應狀態碼 `200`。
