# 一點點｜TinyStep MVP v1.1-local+ stable candidate

## 產品說明

一點點是一個 AI 微習慣養成 App，幫助使用者每天完成小到不會失敗的行動，慢慢變成想成為的人。

目前版本是 v1.1-local+ stable candidate：主要互動已可在瀏覽器本機完成，資料暫存在 `localStorage`。Supabase client 已準備但暫不啟用，尚未連接登入系統、AI API 或真正推播通知。

## 核心理念

- 每天一點點
- 小到不會失敗
- 低能量日也能成功
- 中斷後可以回來
- 習慣連結身份認同

## 目前完成頁面

- `/` 首頁：今日微習慣與打卡
- `/onboarding` 新手引導流程
- `/habits` 習慣列表
- `/habits/new` 建立微習慣
- `/habits/[habitId]` 習慣詳情
- `/coach` 本地規則教練 prototype
- `/growth` 成長頁
- `/weekly` 本週回顧
- `/settings` 設定、本地備份與 Supabase 狀態

## 目前功能列表

- 新手引導可建立第一個本地習慣
- 本地習慣可建立、編輯、刪除
- 本地習慣可設定提醒時間 UI
- 首頁顯示所有本地習慣的今日任務列表
- 首頁與習慣詳情頁都可打卡，並可覆蓋同一天狀態
- 刪除本地習慣時會一併刪除該習慣 logs
- `/growth` 會依本地 logs 顯示能力值與稱號
- `/weekly` 會顯示最近 7 天回顧
- `/coach` 會依本地狀態產生 deterministic rules 建議
- `/settings` 可匯出、匯入、清除本地資料
- PWA manifest 與 icon 已完成，可加入手機主畫面

## 技術堆疊

- Next.js
- TypeScript
- Tailwind CSS
- React `useState`
- localStorage 本地暫存
- Supabase JS client
- local-first 前端 prototype，目前尚未接 Supabase 與 AI API

## 本機啟動方式

1. `cd ~/Documents/projects/tiny-step-mvp`
2. `npm install`
3. `npm run dev`
4. 打開 [http://localhost:3000](http://localhost:3000)

如果 `3000` 被佔用，Next.js 會自動改用 `3001`、`3002` 等其他 port。

## 常用指令

- `npm run dev`
- `npm run lint`
- `npm run build`

## 目前資料狀態

目前使用 `app/lib/habits.ts` 中的 `demoHabits` 假資料，並支援使用瀏覽器 `localStorage` 暫存本地 habits 與 logs。

尚未接後端資料庫。

`/habits/new` 建立的習慣目前會暫存在瀏覽器 `localStorage`，並顯示在 `/habits` 列表中，也可以進入本地習慣詳情頁。這只是 prototype 暫存，尚未與 Supabase 同步；之後接 Supabase 後會改成資料庫儲存。

本地建立的習慣目前支援本地打卡紀錄，打卡資料同樣存在瀏覽器 `localStorage`。這仍然只是 prototype 暫存；之後接 Supabase 後會改成儲存在 `habit_logs` 資料表。

首頁現在會優先顯示 `localStorage` 中所有本地習慣的今日任務列表，並可以直接從首頁為每個習慣完成最低版本、理想版本或休息紀錄。這些首頁打卡紀錄同樣是 prototype 暫存，之後會改由 Supabase `habit_logs` 儲存。

`/onboarding` 現在會把第一個建議習慣存到 `localStorage`，完成後回到首頁。現階段建議內容仍是固定 prototype，尚未接 AI 拆解。

`/growth` 現在會讀取 `localStorage` 中的本地 habits 與 logs，顯示本地微行動總數、能力值與稱號。能力值與稱號仍是 prototype 規則；之後會改由 Supabase `user_stats` 與 `habit_logs` 計算。

本地建立的習慣可以刪除；刪除只影響目前瀏覽器的 `localStorage`。內建的 demo habits 不會被刪除。

`localStorage` 是本機 prototype 暫存：換瀏覽器、清除網站資料、使用無痕模式或換裝置時，資料不會同步，也可能消失。

本地資料可在 `/settings` 匯出成 JSON 備份，再於同一台或另一台裝置手動匯入。這不是雲端同步，只是 local-first prototype 的備份方式。

## Supabase Schema

Schema 檔案位置：`supabase/schema.sql`

目前尚未連接 Supabase。

之後建立 Supabase 專案後，可以先將此 SQL 貼到 Supabase SQL Editor 執行。

目前 `updated_at` 欄位尚未加入自動更新 trigger，之後接資料寫入時再視需求補上。

## Supabase 連線準備

目前已加入官方套件 `@supabase/supabase-js`，並建立瀏覽器端 client helper：`app/lib/supabase.ts`。

設定方式：

1. 複製 `.env.example` 成 `.env.local`
2. 到 Supabase 專案取得 Project URL 與 anon public key
3. 在 `.env.local` 填入：
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. 打開 `/settings` 可以查看環境變數是否已設定

目前因為 localStorage 已足夠支撐 v1.1-local+ prototype，Supabase 先暫停啟用；App 還未正式讀寫 Supabase，localStorage 仍是主要 prototype 儲存。之後會再把登入、habits、habit logs 與 growth stats 逐步接到 Supabase。

## v1.1-local+ 本地備份

可以在 `/settings` 管理本地資料備份：

- 匯出 `localStorage` 中的本地 habits 與 logs 成 JSON 檔
- 匯入先前匯出的備份 JSON，還原本地 habits 與 logs
- 清除本地 habits 與 logs

這仍不是雲端同步。換裝置或換瀏覽器時，需要手動匯出備份，再到新環境匯入。

## PWA 安裝準備

目前已加入基本 PWA 設定：

- `app/manifest.ts`
- `public/icon-192.png`
- `public/icon-512.png`
- App metadata 與手機 theme color

可以透過手機瀏覽器將「一點點」加入主畫面，作為手機 Web App 雛形使用。目前尚未加入 service worker，因此不保證完整離線使用。

## 每日提醒 UI prototype

本地習慣可以設定 `reminderTime`：

- 首頁會顯示今日提醒時間
- 本地習慣詳情頁可以修改提醒時間
- 更新後會寫回 `localStorage`

目前尚未啟用 browser notification、push notification 或 service worker；提醒時間只是 UI 顯示，避免在 local-first prototype 階段過早處理通知權限與離線推播。

## 本地習慣編輯

本地建立的習慣可以在詳情頁編輯基本設定：

- 習慣名稱
- 分類
- 最低版本
- 理想版本
- 身份句

編輯結果會儲存在瀏覽器 `localStorage`，回到 `/habits`、`/growth` 或匯出本地備份時都會使用更新後資料。內建 demo habits 仍是靜態展示，不可編輯。

## 首頁今日任務列表

當瀏覽器中已有本地習慣時，首頁會顯示所有本地習慣的今日任務列表：

- 首頁會提供明顯的「＋ 新增微習慣」入口
- 每個本地習慣都會顯示最低版本、今日提醒與今日狀態
- 可以直接在首頁為每個習慣打卡
- 同一天重複打卡會覆蓋該習慣今日狀態
- 今日狀態仍儲存在 `localStorage`

內建 demo habits 不會出現在首頁今日任務列表；沒有本地習慣時，首頁會保留原本 demo 畫面、onboarding 入口，並提供「建立新的微習慣」連到 `/habits/new`。

手機版也可以從首頁或 `/habits` 頁上方的明顯按鈕建立新習慣；新增成功後，`/habits/new` 會提供「回首頁」與「查看所有習慣」。

## 本週回顧 `/weekly`

`/weekly` 會整理最近 7 天的本地紀錄：

- 本週總記錄數
- 完成數與休息數
- 完成率
- 最近 7 天日曆列
- 習慣別回顧與溫和評語

本週回顧只統計 `localStorage` 中的本地習慣與 logs，內建 demo habits 不會納入。

## 本地 Coach prototype

`/coach` 目前是本地規則教練 prototype：

- 讀取 `localStorage` 中的本地習慣與 logs
- 顯示今日習慣總數、已記錄、已完成、休息與未記錄數
- 依今日狀態產生 deterministic rules 建議
- 情境按鈕會結合目前本地狀態，提示下一個最低版本或引導查看本週回顧

目前尚未接 AI API，也不會把資料送到外部服務。

## 尚未完成

- 尚未接 Supabase 資料庫讀寫
- 尚未加入登入與跨裝置同步
- 尚未接 AI API
- 尚未加入真正 browser notification、push notification 或 service worker
- PWA 目前只有 manifest 與 icon，不保證完整離線使用

## 下一步開發計畫

1. 整理 UI component
2. 加入 Supabase schema
3. 加入登入
4. 將 `demoHabits` 改成讀取 Supabase
5. 加入真正的打卡資料儲存
6. 加入 AI Coach API
