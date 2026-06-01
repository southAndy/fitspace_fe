# FitSpace 預約系統（前端）

運動場地預約系統,從 Claude Design 原型「Booking System.html」像素級重建為正式 React 前端。包含**會員端**(場地週曆預約、課程報名/候補、我的預約、訪客瀏覽、三步驟註冊)與**管理員端**(儀表板、場地時段管理、課程管理、預約記錄)。

## 技術選型

| 項目 | 選擇 |
|---|---|
| 框架 / 建置 | React 18 + Vite |
| 架構 | Feature-based(Feature-Sliced 風格) |
| 語言 | JavaScript |
| 客戶端狀態 | Zustand(`stores/`) |
| 伺服器資料 | axios + 各 feature 自訂 data hooks(暫未導入 TanStack Query) |
| 路由 | react-router-dom |
| 樣式 | CSS 變數(`shared/styles/tokens.css`)+ CSS Modules |
| Lint / 格式 | ESLint(flat config)+ Prettier + husky + lint-staged |
| Mock | MSW(`src/mocks/`),開發期模擬後端 |

## 開始

```bash
npm install
cp .env.example .env   # 視需要調整
npm run dev            # http://localhost:5173
```

預設啟用 **MSW mock 後端**,可直接操作完整流程,無需真實 API。

開發畫面頂部有 **Dev 切換列**(僅 `import.meta.env.DEV` 時顯示):切換會員/管理員、已登入/訪客、模擬離線。

### 指令

| 指令 | 作用 |
|---|---|
| `npm run dev` | 開發伺服器 |
| `npm run build` | production build |
| `npm run lint` / `lint:fix` | ESLint |
| `npm run format` | Prettier |

## 串接真實後端

1. `.env` 設定:
   - `VITE_API_BASE_URL=/api`(走 Vite proxy)
   - `VITE_API_PROXY_TARGET=http://你的後端`
   - `VITE_USE_MOCK=false`(關閉 MSW)
2. axios 封裝在 `src/shared/lib/apiClient.js`:access token 從 `authStore` 即時注入、`withCredentials` 帶 httpOnly refresh cookie、401 時 single-flight refresh + 排隊重送。
3. 期望的 API 合約見下。差異可在各 feature 的 `api/` 模組以 adapter 吸收。

### 前端期望的 API 合約

**認證(JWT access 記憶體 / refresh httpOnly cookie)**
- `POST /auth/login` `{ email, password, deviceId }` → `{ accessToken, user }`
- `POST /auth/register` `{ nickname, email, password }` → `{ message }`
- `POST /auth/verify-email` `{ email, code }` → `{ accessToken, user }`
- `POST /auth/resend-code` `{ email }`
- `POST /auth/refresh`(帶 cookie)→ `{ accessToken }`
- `POST /auth/logout` `{ deviceId }`
- `GET /auth/me` → `{ user }`

**場地 / 預約**
- `GET /venues`、`GET /venues/:id/slots?weekStart=`
- `GET /me/bookings`
- `POST /bookings` `{ venueId, date, hour }` + `Idempotency-Key` header(409 表衝突)
- `PATCH /bookings/:id`、`DELETE /bookings/:id`

**課程**
- `GET /classes`、`GET /class-schedules?weekStart=`
- `POST /class-schedules/:id/enroll`(額滿 409)、`/waitlist`、`DELETE /class-schedules/:id/enrollment`

**管理員**
- `GET /admin/dashboard?date=`、`GET /admin/bookings?status=&q=`、`PATCH /admin/bookings/:id`
- `GET|PATCH /admin/venues/:id/availability`、`GET|PATCH /admin/class-schedules[/:id]`

## 目錄結構

```
src/
  app/        路由、layouts、guards、Dev 切換列(組裝層)
  pages/      各 URL 的薄組合層
  features/   auth / venue-booking / class-booking / my-bookings / admin
  shared/     ui 原語、lib(apiClient/date)、hooks、styles
  stores/     authStore / uiStore / devSettingsStore
  mocks/      MSW handlers + 種子資料
```

依賴方向單向往下:`app → pages → features → shared`;features 之間不互相 import。
