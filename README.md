# IoT Dashboard — ระบบติดตามความเค็มของดินและสภาพแวดล้อม

เว็บแดชบอร์ด (Frontend) สำหรับดูข้อมูลจากเซนเซอร์ IoT ในพื้นที่เกษตร ได้แก่ **ความเค็ม (Salinity)**, **อุณหภูมิ**, **ความชื้น** และ **แสง**
หน้า Home ตอบคำถามเดียวในแวบแรก: **"ตอนนี้เซนเซอร์ทุกจุดปกติไหม"** ถ้ามีจุดที่ความเค็มเกิน limit หรือเซนเซอร์ออฟไลน์ จะเห็นเป็นสีส้มหรือแดงทันที

> **สถานะปัจจุบัน:** เป็น Frontend ล้วน ยังไม่มี Backend ข้อมูลทั้งหมดมาจาก **ข้อมูลจำลอง (mock)** ที่สร้างขึ้นในเบราว์เซอร์
> โค้ดสำหรับเชื่อมต่อ MQTT และ REST API มีอยู่แล้ว แต่ยังไม่ได้เรียกใช้ที่ไหน (ดูหัวข้อ [ข้อสังเกตและงานที่ยังค้าง](#ข้อสังเกตและงานที่ยังค้าง))

---

## เทคโนโลยีที่ใช้

| ส่วน | เทคโนโลยี |
|---|---|
| UI | React 18 + TypeScript 5 |
| Build / Dev server | Vite 5 |
| Styling | Tailwind CSS 3 + ตัวแปรสี (design tokens) ใน `src/index.css` |
| ฟอนต์ | IBM Plex Sans Thai (Google Fonts) |
| State management | Zustand |
| แผนที่ | Leaflet + OpenStreetMap tiles |
| กราฟ | D3.js (ใช้ scale/line ของ D3 แล้ววาดเป็น JSX), SVG เขียนเอง (หน้า History) |
| รับข้อมูลเรียลไทม์ | `mqtt` (เตรียมไว้ ยังไม่ได้ใช้) |

---

## วิธีการรัน

### สิ่งที่ต้องมี
- **Node.js 20 ขึ้นไป** (แนะนำ v24 ตาม `.nvmrc`) และ npm

### ขั้นตอน

```bash
# 1. ติดตั้ง dependencies
npm install

# 2. รันโหมดพัฒนา (hot reload)
npm run dev
# เปิด http://localhost:5173

# 3. Build สำหรับ production (ตรวจ type ด้วย tsc แล้ว build ลง dist/)
npm run build

# 4. ทดลองเปิดไฟล์ที่ build แล้ว
npm run preview
```

| คำสั่ง | ทำอะไร |
|---|---|
| `npm run dev` | เปิด Vite dev server ที่พอร์ต `5173` (ตั้งใน `vite.config.ts`) |
| `npm run build` | `tsc -b` ตรวจ type แล้วตามด้วย `vite build` → ได้ไฟล์ใน `dist/` |
| `npm run preview` | เสิร์ฟโฟลเดอร์ `dist/` เพื่อทดสอบ build |
| `npx tsc -p tsconfig.json --noEmit` | ตรวจ type อย่างเดียว ไม่สร้างไฟล์ |

**หมายเหตุ**
- ต้องต่ออินเทอร์เน็ต เพราะแผนที่ดึง tile จาก `tile.openstreetmap.org` และฟอนต์จาก Google Fonts
- ตัวแปร env ดูได้ใน `.env.example` ตอนนี้มีตัวเดียวคือ `VITE_DATA_SOURCE` (`mock` = ข้อมูลจำลอง, `live` = รอต่อ backend) ถ้าไม่ตั้งจะใช้ `mock` จึงรันได้โดยไม่ต้องมี `.env`
- ห้ามใส่ค่าลับในตัวแปร `VITE_*` เพราะทุกตัวถูกฝังลงใน JS ที่ใครก็อ่านได้
- `dist/`, `*.tsbuildinfo`, `.env` และไฟล์ `.md` ทุกไฟล์ยกเว้น `README.md` อยู่ใน `.gitignore` ไม่ถูก commit
- CI (`.github/workflows/ci.yml`) รัน `npm ci` → ตรวจ type → `npm run build` ทุกครั้งที่ push หรือเปิด PR เข้า `main`

---

## โครงสร้างไฟล์

```
test/
├── index.html               # HTML หลัก: ชื่อแท็บ, description, favicon, โหลดฟอนต์ IBM Plex Sans Thai
├── public/
│   └── favicon.svg          # ไอคอนแท็บ (คัดลอกไป dist/ ตามเดิม)
├── .env.example             # รายชื่อตัวแปร env (ไม่มีค่าลับ)
├── .nvmrc                   # เวอร์ชัน Node ที่ใช้ (CI และ host อ่านไฟล์นี้)
├── .github/workflows/ci.yml # CI: ตรวจ type + build
├── package.json             # dependencies และ scripts
├── vite.config.ts           # ตั้งค่า Vite (plugin React, port 5173)
├── tailwind.config.js       # map ชื่อสี (page, card, ink, accent, warn, ...) → ตัวแปร CSS
├── postcss.config.js
├── tsconfig.json            # strict mode, alias @/* → src/* (ยังไม่ได้ใช้ alias นี้)
├── tsconfig.node.json       # tsconfig สำหรับ vite.config.ts
├── CLAUDE.md, note.md, plan.md, docs/  # เอกสารทำงาน อยู่บนเครื่องเท่านั้น ไม่อยู่ใน git
├── scripts/
│   └── ui-flow.mjs          # สคริปต์ทดสอบ: เปิดหน้าต่าง Add sensor → ปักหมุด → บันทึก + ถ่ายภาพ
└── src/
    ├── main.tsx             # Entry point: render <App/> ลงใน #root
    ├── App.tsx              # สลับหน้าด้วย useState (ไม่มี router) + เริ่ม mock ครั้งเดียวให้ทุกหน้าใช้ร่วมกัน (เมื่อ VITE_DATA_SOURCE ไม่ใช่ live)
    ├── index.css            # ตัวแปรสี light/dark, คลาส .card, สไตล์ tooltip ของ Leaflet
    ├── mock.ts              # ข้อมูลจำลอง 3 เซนเซอร์ (ปกติ / เกิน limit / ออฟไลน์) ย้อนหลัง 24 ชม.
    ├── types/
    │   └── iot.ts           # Type: Telemetry, Device (มี ownerId), User
    ├── store/
    │   ├── telemetry.ts     # Zustand store (series, latest, devices)
    │   ├── users.ts         # สมาชิก (ข้อมูลจำลอง 4 คน) + addUser + จัดรูปแบบวันที่ไทย
    │   └── ui.ts            # state ที่ใช้ข้ามหน้า: มุมมองผู้ใช้/admin, เซนเซอร์ที่เลือก
    ├── lib/
    │   ├── sensors.ts       # ค่า limit, สถานะเซนเซอร์, คำนวณค่าการ์ด, bucketize (เฉลี่ยเป็นช่วงเวลา), จัดรูปแบบตัวเลข
    │   ├── useSensors.ts    # hook: useSensorRows (สถานะทุกเซนเซอร์), useLastUpdate
    │   ├── useNow.ts        # hook: เวลาปัจจุบันที่อัปเดตทุก N ms
    │   ├── mqtt.ts          # startMqtt / stopMqtt (ยังไม่ถูกเรียกใช้)
    │   └── api.ts           # fetchTelemetry → GET /api/telemetry (ยังไม่ถูกเรียกใช้)
    ├── assets/
    │   └── images.png       # โลโก้ (Sidebar, หน้า Register)
    ├── components/
    │   ├── Sidebar.tsx      # เมนูซ้ายพร้อมไอคอน (จอ < 1024 px เหลือแต่ไอคอน)
    │   ├── TopBar.tsx       # แถบบน: breadcrumb + ปุ่มตั้งค่า + วงกลมตัวอักษรผู้ใช้
    │   ├── Icon.tsx         # ไอคอนเส้น 16 px (SVG เขียนเอง ไม่มี dependency)
    │   ├── KpiCard.tsx      # การ์ดตัวเลข + Sparkline + LimitBar
    │   ├── StatusChip.tsx   # ป้ายสถานะ Normal / Above limit / Offline / No data
    │   ├── SensorChart.tsx  # กราฟความเค็มของเซนเซอร์ที่เลือก + เส้น limit + tooltip
    │   ├── SensorTable.tsx  # ตารางเซนเซอร์ เรียงตัวที่มีปัญหาขึ้นก่อน + ช่องค้นหา
    │   ├── MapPanel.tsx     # แผนที่ในหน้า Home: สีหมุดบอกสถานะ, คลิกเพื่อเลือก
    │   ├── AddSensorModal.tsx # หน้าต่างเพิ่มเซนเซอร์ (รองรับทุกขนาดจอ)
    │   ├── Page.tsx         # โครงหน้า (Sidebar + TopBar) + PageHeader
    │   ├── Field.tsx        # ช่องกรอก + label + ข้อความ error (ใช้ใน Add sensor และ Register)
    │   ├── Segmented.tsx    # ปุ่มแท็บแบบแบ่งช่อง
    │   ├── Picker.tsx       # ปุ่มเลือกแบบ popover (แทน <select>)
    │   ├── HistoryChart.tsx # กราฟหน้า History: ค่าเฉลี่ยรายช่วง, แรเงาช่วงที่ไม่มีข้อมูล
    │   └── UpdatedPill.tsx  # ป้าย "Updated 1s ago"
    └── pages/
        ├── Dashboard.tsx    # หน้า Home
        ├── MapPage.tsx      # รายการเซนเซอร์ + แผนที่ + ตัวกรองสถานะ
        ├── HistoryPage.tsx  # ประวัติ 1h / 6h / 24h: การ์ด, กราฟ, ตาราง, Export CSV
        ├── OverviewPage.tsx # มุมมองผู้ใช้ทั่วไป / admin
        └── RegisterPage.tsx # สมัครสมาชิก + ตรวจข้อมูล
```

---

## วิธีการทำงาน

### 1. ภาพรวมการไหลของข้อมูล

```
 mock.ts ──addMany() ตอนเริ่ม (ย้อนหลัง 24 ชม.)──┐
         ──add() ทุก 1 วินาที──────────────────────┤
 AddSensorModal ──addDevice()───────────────────────┤
                                                    ▼
                                  Zustand: useTelemetryStore
                                  series[] (≤ 30000 จุด), latest{}, devices[]
                                                    │
                         lib/sensors.ts: buildRows() → สถานะของแต่ละเซนเซอร์
                                         aggregate() → ค่าในการ์ด (avg / max)
                                                    │
                         lib/sensors.ts: bucketize() → ค่าเฉลี่ยรายช่วงเวลา (หน้า History)
                                                    │
     ┌───────────────────┬──────────────────────────┼───────────────────┬──────────────────┐
     ▼                   ▼                          ▼                   ▼                  ▼
 Home: KpiCard ×5,   Map: รายการ +             History: การ์ด,      Overview:          (ทุกหน้าใช้
 SensorChart,        MapPanel                  HistoryChart,        SensorTable        useSensorRows)
 MapPanel, Table                               ตาราง                + ตารางสมาชิก

 store/users.ts (สมาชิก) ──► Overview, Map / History (ชื่อเจ้าของ)  ◄── Register: addUser()
 store/ui.ts (เซนเซอร์ที่เลือก, มุมมอง) ──► ส่งต่อระหว่าง Map → History และ Overview
```

### 2. โครงสร้างข้อมูล (`src/types/iot.ts`)

```ts
type Telemetry = {
  deviceId: string                 // เช่น "node-1"
  ts: number                       // timestamp (ms)
  metrics: Record<string, number>  // { salinity, temperature, humidity, light }
}

type Device = {
  id: string
  name: string
  status: 'online' | 'offline'     // ค่าที่เก็บไว้ ไม่ได้ใช้แสดงผล (สถานะจริงคำนวณใน lib/sensors.ts)
  lastSeen?: number
  lat?: number
  lon?: number
  ownerId?: string                 // id ของสมาชิกเจ้าของ (store/users.ts)
}

type User = {
  id: string
  firstName: string
  lastName: string
  email: string
  role: 'admin' | 'farmer'
  joinedAt: number                 // timestamp (ms)
  lastActiveAt?: number
}
```

### 3. State กลาง (`src/store/telemetry.ts`)

| ค่า / ฟังก์ชัน | หน้าที่ |
|---|---|
| `series` | ข้อมูล telemetry ทุกเซนเซอร์รวมกันใน array เดียว เก็บไม่เกิน 30000 จุดล่าสุด (พอสำหรับ 24 ชม. ย้อนหลังของ 3 เซนเซอร์ + ข้อมูลสดอีกหลายชั่วโมง) |
| `latest` | ค่าล่าสุดของแต่ละเซนเซอร์ (ไม่หายแม้จุดเก่าใน `series` ถูกตัดทิ้ง) |
| `add(t)` / `addMany(ts)` | เพิ่มข้อมูลทีละจุด / ทีละชุด |
| `reset()` | ล้าง `series` และ `latest` |
| `devices` / `setDevices` / `addDevice` | รายการอุปกรณ์ |
| `metric` / `setMetric` | ค่าเริ่มต้น `'salinity'` มีไว้แต่ยังไม่มีคอมโพเนนต์ไหนใช้ |

Store อื่น:

| Store | ค่า / ฟังก์ชัน | หน้าที่ |
|---|---|---|
| `store/users.ts` | `users`, `addUser(u)` | รายชื่อสมาชิก (ข้อมูลจำลอง) Register เพิ่มเข้ามาที่นี่ |
| | `fullName`, `initials`, `formatDateTh`, `formatAgoTh` | จัดรูปแบบชื่อ ตัวย่อ วันที่ไทย (พ.ศ.) และ "x นาทีที่แล้ว" |
| | `INACTIVE_AFTER_MS` | ไม่ได้ใช้งานเกิน 7 วัน = ต้องติดตาม (มุมมอง admin) |
| `store/ui.ts` | `role` / `setRole` | มุมมองหน้า Overview: `'farmer'` หรือ `'admin'` (ชั่วคราว แทนระบบล็อกอิน) |
| | `sensorId` / `setSensorId` | เซนเซอร์ที่เลือก ส่งต่อจาก Map ไป History |
| | `CURRENT_USER` | "ตัวเรา" ของแต่ละมุมมอง (`u-1` / `u-admin`) |

### 4. สถานะเซนเซอร์และเกณฑ์ (`src/lib/sensors.ts`)

| สถานะ | เงื่อนไข | สี |
|---|---|---|
| **Normal** | ส่งข้อมูลภายใน 60 วินาที และความเค็ม < limit | น้ำเงิน (`accent`) |
| **Above limit** | ความเค็มล่าสุด ≥ `SALINITY_LIMIT` | ส้ม (`warn`) |
| **Offline** | ไม่มีข้อมูลใหม่เกิน `OFFLINE_AFTER_MS` (60 วินาที) | แดง (`down`) |
| **No data** | ยังไม่เคยมีข้อมูล (เช่น เซนเซอร์ที่เพิ่งเพิ่ม) | เทา (`muted`) |

- `SALINITY_LIMIT = 60` PSU **เป็นค่าชั่วคราว** ควรเปลี่ยนตามค่าที่พืชทนได้
- การ์ดคำนวณจาก **เซนเซอร์ที่ออนไลน์เท่านั้น**: Highest salinity = ค่าสูงสุด, Temperature / Humidity / Light = ค่าเฉลี่ย
- ทุกการ์ดเทียบกับค่าเมื่อ 5 นาทีก่อน (`WINDOW_MS`) ถ้าไม่มีข้อมูลเมื่อ 5 นาทีก่อนจะไม่แสดงค่าเทียบ
- สีสถานะเดียวกันใช้ในการ์ด หมุดบนแผนที่ แท็บกราฟ และตาราง

### 5. ข้อมูลจำลอง (`src/mock.ts`)

`startMock()` ถูกเรียกครั้งเดียวใน `useEffect` ของ `App.tsx` ทุกหน้าจึงเห็นข้อมูลชุดเดียวกัน:
1. ล้างข้อมูลเดิม (`reset()`) แล้วตั้ง `devices` เป็น 3 เซนเซอร์ (มีเจ้าของ `ownerId`)
2. สร้างข้อมูลย้อนหลัง 24 ชม. (นาทีละ 1 จุด และ 6 นาทีล่าสุดวินาทีละ 1 จุด) ความเค็มขึ้นลงเป็นคลื่นรอบละ 8 ชม. ±6 PSU
3. ตั้ง `setInterval` เพิ่มข้อมูลใหม่ทุก 1 วินาที

ชุดข้อมูลตั้งใจให้เห็นทุกสถานะ:

| เซนเซอร์ | ความเค็ม | สถานะ |
|---|---|---|
| Sensor Node 1 | ≈ 42 PSU | Normal |
| Sensor Node 2 | ≈ 64 PSU | Above limit |
| Sensor Node 3 | ≈ 51 PSU | Offline (หยุดส่งตั้งแต่ 3 นาทีก่อน และขาดช่วง 45 นาทีเมื่อ 5 ชม.ก่อน) |

ค่าที่หน้า Home ต้องแสดง: ออนไลน์ **2/3**, Highest salinity **≈ 64 PSU (Node 2)**, อุณหภูมิเฉลี่ย ≈ 28.8 °C, ความชื้นเฉลี่ย ≈ 61.5 %, แสงเฉลี่ย ≈ 565 lux

ค่าที่หน้า History ต้องแสดง (24h): Node 2 เฉลี่ย ≈ 64, สูงสุด ≈ 70, เกิน limit ≈ 17.5 ชม. (≈ 73%) · Node 3 ขาดข้อมูล ≈ 48 นาที (coverage ≈ 96.5%)

สมาชิกจำลอง (`store/users.ts`): admin 1 คน, สมชาย (Node 1 + 2), สมหญิง (Node 3), ประเสริฐ (ไม่มีเซนเซอร์ ไม่ได้ใช้งาน 12 วัน)

### 6. การนำทาง (`src/App.tsx`)

ไม่ได้ใช้ React Router แต่เก็บหน้าปัจจุบันใน `useState` (`'dashboard' | 'map' | 'history' | 'overview' | 'register'`)
แล้วส่ง `activeKey` กับ `onNavigate` ให้ทุกหน้า → `Sidebar` ใช้ค่านี้เปลี่ยนหน้า
วงกลมตัวอักษรผู้ใช้บน TopBar ไปหน้า Overview · หน้า Register เข้าจากปุ่ม "เพิ่มสมาชิก" ในมุมมอง admin
state ที่ต้องใช้ข้ามหน้า (เซนเซอร์ที่เลือก, มุมมองผู้ใช้/admin) อยู่ใน `store/ui.ts`
(ผลคือ URL ไม่เปลี่ยน กด Back ของเบราว์เซอร์หรือรีเฟรชแล้วจะกลับไปหน้า Home)

### 7. แต่ละหน้า

| หน้า | การทำงาน |
|---|---|
| **Home** (`Dashboard.tsx`) | การ์ด 5 ใบ (Sensors online, Highest salinity, Temperature, Humidity, Light) พร้อมหน่วยและค่าเทียบ 5 นาทีก่อน · กราฟความเค็มของเซนเซอร์ที่เลือก (ค่าเฉลี่ยทุก 10 วินาที มีเส้น limit) · แผนที่สีหมุดตามสถานะ · ตารางเซนเซอร์เรียงตัวที่มีปัญหาก่อน · คลิกหมุด แท็บ หรือแถวไหนก็ได้ แล้วทั้งสามส่วนจะเลือกเซนเซอร์ตัวเดียวกัน |
| **Add sensor** (`AddSensorModal.tsx`) | หน้าเดียวไม่มีขั้นตอน: คลิกแผนที่เพื่อปักหมุด (คลิกจุดอื่นเพื่อย้าย) · กรอกชื่ออุปกรณ์ (ไม่บังคับ), ชื่อ, นามสกุล · ปุ่มบันทึกกดได้เมื่อปักหมุดแล้ว · จอ ≥ 768 px แผนที่อยู่ซ้าย ฟอร์มอยู่ขวา, มือถือเต็มจอ แผนที่บน ฟอร์มล่าง · ปิดได้ด้วย ✕ / Esc / คลิกพื้นหลัง · บันทึกด้วย `addDevice()` id เป็น `tmp-<timestamp>` (อยู่ในหน่วยความจำเท่านั้น) |
| **Map** | รายการเซนเซอร์ทางซ้าย (ตัวที่มีปัญหาก่อน, ชื่อเจ้าของ, ความเค็ม, เห็นล่าสุด) + แผนที่ทางขวา · ตัวกรอง All / Above limit / Offline พร้อมจำนวน และช่องค้นหาชื่อเซนเซอร์หรือเจ้าของ ใช้กับทั้งรายการและหมุด · คลิกแถวหรือหมุด แผนที่เลื่อนไปหา และแถวกางออกแสดงค่าทั้งหมด + ปุ่ม History · มือถือ: แผนที่บน รายการล่าง |
| **History** | เลือกเซนเซอร์ (popover) และช่วง 1h / 6h / 24h · การ์ด Avg salinity, Peak salinity (พร้อมเวลา), Time above limit (แถบรายช่วง), Data coverage (แถบช่วงที่ขาด) · กราฟเลือกค่าได้ 4 แบบ มีเส้น limit และแรเงาสีแดงช่วงที่ไม่มีข้อมูล · ตารางค่าเฉลี่ยรายช่วง (1 / 5 / 10 นาที) ใหม่สุดก่อน รวมช่วงที่ขาดเป็นแถว "No data" · Export CSV ข้อมูลดิบของช่วงนั้น · ค่าเฉลี่ยคิดต่อช่วงเวลา เพราะข้อมูลล่าสุดถี่กว่าข้อมูลเก่า |
| **Overview** | สลับ "ผู้ใช้ทั่วไป / ผู้ดูแลระบบ" มุมขวาบน (ชั่วคราว จนกว่าจะมีระบบล็อกอิน) · ผู้ใช้ทั่วไป: โปรไฟล์ (วันที่สมัคร, ออนไลน์ล่าสุด, จำนวนเซนเซอร์) + ตารางเซนเซอร์ของฉัน · admin: โปรไฟล์ + สรุป (สมาชิก, เซนเซอร์, เซนเซอร์ที่ต้องดูแล, ไม่ได้ใช้งาน 7 วัน) + ตารางสมาชิก (คนที่มีปัญหาก่อน) คลิกแล้วเห็นเซนเซอร์ของคนนั้นด้านล่าง + ปุ่มเพิ่มสมาชิก |
| **Register** | ชื่อ, นามสกุล, E-mail · ตรวจช่องว่าง รูปแบบอีเมล และอีเมลซ้ำ (แสดงหลังกดสมัครครั้งแรก) · สำเร็จแล้วแสดงชื่อ + ปุ่ม "ดูรายชื่อสมาชิก" / "สมัครอีกคน" · เก็บใน `store/users.ts` (หายเมื่อรีเฟรช) |

---

## ข้อสังเกตและงานที่ยังค้าง

- **ยังไม่มี Backend**: `lib/mqtt.ts` และ `lib/api.ts` ยังไม่ถูกเรียกใช้ ข้อมูลทั้งหมดมาจาก `mock.ts`
- **ข้อมูลไม่ถูกเก็บถาวร**: เซนเซอร์ที่เพิ่มจาก Add sensor และสมาชิกที่สมัครใหม่หายเมื่อรีเฟรช
- **ยังไม่มีระบบล็อกอิน**: หน้า Overview ใช้ปุ่มสลับมุมมองผู้ใช้/admin แทน
- **ภาษาไทยกับอังกฤษยังปนกัน** (รอตัดสินใจ)
- **โหมดมืด**: ทุกหน้าใช้ตัวแปรสีแล้ว แต่ยังเปิดเฉพาะเมื่อตั้ง `data-theme="dark"` (ยังไม่ได้เปลี่ยนไปใช้ `prefers-color-scheme` และยังไม่ได้ตรวจภาพโหมดมืด)
- **`SALINITY_LIMIT` = 60 PSU เป็นค่าชั่วคราว**
- **ไม่มี router**: URL ไม่เปลี่ยนตามหน้า

ประวัติการแก้ไขแต่ละรอบอยู่ใน `note.md` บนเครื่องของผู้พัฒนา (ไม่อยู่ใน git)
