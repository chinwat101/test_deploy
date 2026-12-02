# IoT Dashboard — ระบบติดตามความเค็มของดินและสภาพแวดล้อม

เว็บแดชบอร์ด (Frontend) สำหรับดูข้อมูลจากเซนเซอร์ IoT ในพื้นที่เกษตร ได้แก่ **ความเค็ม (Salinity)**, **อุณหภูมิ**, **ความชื้น** และ **แสง**
แสดงผลเป็นการ์ดตัวเลข กราฟเส้นแบบเรียลไทม์ และแผนที่ตำแหน่งเซนเซอร์

> **สถานะปัจจุบัน:** เป็น Frontend ล้วน ยังไม่มี Backend ข้อมูลทั้งหมดมาจาก **ข้อมูลจำลอง (mock)** ที่สุ่มขึ้นในเบราว์เซอร์
> โค้ดสำหรับเชื่อมต่อ MQTT และ REST API มีอยู่แล้ว แต่ยังไม่ได้เรียกใช้ที่ไหน (ดูหัวข้อ [ข้อสังเกตจากการรีวิว](#ข้อสังเกตจากการรีวิว))

---

## เทคโนโลยีที่ใช้

| ส่วน | เทคโนโลยี |
|---|---|
| UI | React 18 + TypeScript 5 |
| Build / Dev server | Vite 5 |
| Styling | Tailwind CSS 3 (+ PostCSS, Autoprefixer) |
| State management | Zustand |
| แผนที่ | Leaflet + OpenStreetMap tiles |
| กราฟ | D3.js (หน้า Dashboard), SVG เขียนเอง (หน้า History) |
| รับข้อมูลเรียลไทม์ | `mqtt` (เตรียมไว้ ยังไม่ได้ใช้) |

> `@visx/xychart` อยู่ใน `dependencies` แต่ไม่มีโค้ดส่วนไหน import ใช้

---

## วิธีการรัน

### สิ่งที่ต้องมี
- **Node.js 18 ขึ้นไป** (ทดสอบกับ v24) และ npm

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

**หมายเหตุ**
- ต้องต่ออินเทอร์เน็ต เพราะแผนที่ดึง tile จาก `tile.openstreetmap.org`
- ไฟล์ `.env` มีแค่ `VITE_APP_ENV` ซึ่งยังไม่ถูกอ่านในโค้ด ไม่ต้องตั้งค่าอะไรเพิ่ม

---

## โครงสร้างไฟล์

```
test/
├── index.html               # HTML หลัก มี <div id="root"> และโหลด src/main.tsx
├── package.json             # dependencies และ scripts
├── vite.config.ts           # ตั้งค่า Vite (plugin React, port 5173)
├── tailwind.config.js       # ธีม: สี brand, shadow "card", radius
├── postcss.config.js
├── tsconfig.json            # strict mode, alias @/* → src/* (ยังไม่ได้ใช้ alias นี้)
├── tsconfig.node.json       # tsconfig สำหรับ vite.config.ts
├── .env                     # VITE_APP_ENV (ยังไม่ได้ใช้)
├── dist/                    # ผลลัพธ์จาก npm run build (ถูก commit ไว้)
├── docs/                    # เอกสารรีวิวก่อนหน้า
└── src/
    ├── main.tsx             # Entry point: render <App/> ลงใน #root
    ├── App.tsx              # สลับหน้าด้วย useState (ไม่มี router)
    ├── index.css            # Tailwind directives + คลาส .card
    ├── mock.ts              # ตัวสร้างข้อมูลจำลองของ 3 เซนเซอร์
    ├── types/
    │   └── iot.ts           # Type: Telemetry, Device
    ├── store/
    │   └── telemetry.ts     # Zustand store (series, devices, metric)
    ├── lib/
    │   ├── mqtt.ts          # startMqtt / stopMqtt (ยังไม่ถูกเรียกใช้)
    │   └── api.ts           # fetchTelemetry → GET /api/telemetry (ยังไม่ถูกเรียกใช้)
    ├── assets/
    │   ├── images.png       # โลโก้ (Sidebar, หน้า Register)
    │   └── logo.svg         # ยังไม่ได้ใช้
    ├── components/
    │   ├── Sidebar.tsx      # เมนูซ้าย: Home / Map / History / Overview
    │   ├── TopBar.tsx       # แถบบน: breadcrumb + ปุ่ม User, ⚙
    │   ├── SearchRow.tsx    # ช่องค้นหา + ปุ่ม "+ ADD"
    │   ├── StatCard.tsx     # การ์ดแสดงตัวเลข
    │   ├── LineChart.tsx    # กราฟ Salinity ด้วย D3 + tooltip ตอน hover
    │   ├── MapPanel.tsx     # แผนที่ย่อยใน Dashboard (Leaflet)
    │   ├── ActivityList.tsx # รายการอุปกรณ์ + เวลาล่าสุด
    │   └── AddSensorModal.tsx # Modal เพิ่มเซนเซอร์: ปักหมุด → กรอกข้อมูล
    └── pages/
        ├── Dashboard.tsx    # หน้าหลัก: เริ่ม mock, การ์ด, แผนที่, กราฟ
        ├── MapPage.tsx      # แผนที่เต็มจอ + tooltip ค่าล่าสุดของแต่ละเซนเซอร์
        ├── HistoryPage.tsx  # ประวัติการวัด (ข้อมูล hardcode) + ตัวกรอง + ตาราง
        ├── OverviewPage.tsx # ข้อมูลผู้ใช้ (ยังเป็น "xxxx")
        └── RegisterPage.tsx # ฟอร์มสมัครสมาชิก (ยังไม่มี logic)
```

---

## วิธีการทำงาน

### 1. ภาพรวมการไหลของข้อมูล

```
           ┌──────────────┐  ทุก 1 วินาที   ┌───────────────────────────┐
           │   mock.ts    │ ─── add() ────▶ │ Zustand: useTelemetryStore │
           │ (3 sensors)  │                 │  series[]  (≤ 2001 จุด)    │
           └──────────────┘                 │  devices[]                │
                                            └─────────────┬─────────────┘
  AddSensorModal ── addDevice() ─────────────────────────▶│
                                                          │ subscribe
               ┌──────────────┬──────────────┬────────────┴──┬──────────────┐
               ▼              ▼              ▼               ▼              ▼
           StatCard       LineChart      MapPanel        MapPage      ActivityList
       (ค่าล่าสุด)    (300 จุดล่าสุด)  (หมุดอุปกรณ์)  (หมุด+tooltip)  (รายชื่ออุปกรณ์)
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
  status: 'online' | 'offline'
  lastSeen?: number
  lat?: number
  lon?: number
}
```

### 3. State กลาง (`src/store/telemetry.ts`)

| ค่า / ฟังก์ชัน | หน้าที่ |
|---|---|
| `series` | ข้อมูล telemetry ทุกเซนเซอร์รวมกันใน array เดียว เก็บไม่เกิน ~2001 จุดล่าสุด |
| `add(t)` | เพิ่มจุดข้อมูลใหม่ (ตัดของเก่าทิ้ง) |
| `devices` / `setDevices` / `addDevice` | รายการอุปกรณ์ที่จะแสดงบนแผนที่และ ActivityList |
| `metric` / `setMetric` | ค่าเริ่มต้น `'salinity'` — มีไว้แต่ยังไม่มีคอมโพเนนต์ไหนใช้ |

### 4. ข้อมูลจำลอง (`src/mock.ts`)

`startMock()` ถูกเรียกใน `useEffect` ของ **Dashboard** เท่านั้น:
1. ล้าง `devices` ให้เป็นค่าว่าง
2. สร้างข้อมูลย้อนหลัง 5 นาที (300 จุด × 3 เซนเซอร์)
3. ตั้ง `setInterval` เพิ่มข้อมูลใหม่ของทั้ง 3 เซนเซอร์ทุก 1 วินาที
4. คืนฟังก์ชันหยุด interval เมื่อออกจากหน้า Dashboard

ค่าที่สุ่มรอบค่าตั้งต้น: salinity ≈ 60, temperature ≈ 28, humidity ≈ 65, light ≈ 520

### 5. การนำทาง (`src/App.tsx`)

ไม่ได้ใช้ React Router แต่เก็บหน้าปัจจุบันใน `useState` (`'dashboard' | 'map' | 'history' | 'overview' | 'register'`)
แล้วส่ง `activeKey` กับ `onNavigate` ให้ทุกหน้า → `Sidebar` ใช้ค่านี้เปลี่ยนหน้า
หน้า Register เข้าได้จากปุ่ม **User** บน TopBar ของหน้า Dashboard เท่านั้น
(ผลคือ URL ไม่เปลี่ยน กด Back ของเบราว์เซอร์หรือรีเฟรชแล้วจะกลับไปหน้า Dashboard)

### 6. แต่ละหน้า

| หน้า | การทำงาน |
|---|---|
| **Dashboard** | เริ่ม mock, การ์ด 5 ใบแสดงค่าล่าสุด (Time, Salinity, Temp, Humidity, Light), แผนที่ย่อย, กราฟ Salinity, ActivityList 2 กล่อง, ปุ่ม `+ ADD` เปิด AddSensorModal |
| **AddSensorModal** | ขั้นที่ 1 คลิกแผนที่เพื่อปักหมุด → ขั้นที่ 2 กรอกชื่ออุปกรณ์/ชื่อ/นามสกุล (แสดงพิกัด X=lon, Y=lat) → บันทึกด้วย `addDevice()` id เป็น `tmp-<timestamp>` (อยู่ในหน่วยความจำเท่านั้น) |
| **Map** | แผนที่เต็มจอ วาด `circleMarker` ของอุปกรณ์ที่มีพิกัด เอาเมาส์ชี้แล้วเห็นค่าล่าสุดของอุปกรณ์นั้น |
| **History** | กราฟ SVG + ตาราง "CSV Preview" จากข้อมูล 8 แถวที่ hardcode ไว้, dropdown อุปกรณ์/เกษตรกร และช่องวันที่ยังไม่มีผลกับข้อมูล |
| **Overview** | การ์ดข้อมูลผู้ใช้ 4 ใบ ค่าเป็น `"xxxx"` |
| **Register** | ฟอร์ม ชื่อ/นามสกุล/E-mail + ปุ่มตกลง ยังไม่มี state หรือการส่งข้อมูล |

---

