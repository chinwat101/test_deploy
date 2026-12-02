# 🔍 รีวิวโปรเจค IoT Dashboard — WED_Project_CPE

## สรุปภาพรวม

โปรเจคนี้เป็น **IoT Dashboard** สำหรับแสดงข้อมูลเซนเซอร์ (ความเค็ม อุณหภูมิ ความชื้น แสง) ในพื้นที่การเกษตร สร้างด้วย:

| เทคโนโลยี | รายละเอียด |
|---|---|
| Framework | React 18 + TypeScript |
| Build Tool | Vite 5 |
| Styling | Tailwind CSS v3 |
| State Management | Zustand |
| Map | Leaflet |
| Chart | D3.js |
| Protocol | MQTT (มี package แต่ยังไม่ได้ใช้งาน) |

---

## 📸 Screenshots หน้าเว็บ

### Dashboard (หน้าหลัก)
![Dashboard](file:///C:/Users/oomsi/.gemini/antigravity-ide/brain/0704d3b9-11a9-40f6-adc8-f9ef8658fd73/dashboard_page_1782276191025.png)

### Map Page
![Map](file:///C:/Users/oomsi/.gemini/antigravity-ide/brain/0704d3b9-11a9-40f6-adc8-f9ef8658fd73/map_page_1782276247275.png)

### History Page
![History](file:///C:/Users/oomsi/.gemini/antigravity-ide/brain/0704d3b9-11a9-40f6-adc8-f9ef8658fd73/history_page_1782276265694.png)

### Overview Page
![Overview](file:///C:/Users/oomsi/.gemini/antigravity-ide/brain/0704d3b9-11a9-40f6-adc8-f9ef8658fd73/overview_page_1782276275835.png)

---

## 📁 โครงสร้างโปรเจค

```
test/
├── src/
│   ├── App.tsx              ✅ Router หลัก (state-based routing)
│   ├── main.tsx             ✅ Entry point ปกติ
│   ├── index.css            ✅ Tailwind + .card utility
│   ├── mock.ts              ✅ Mock data generator (interval 1s)
│   ├── types/
│   │   └── iot.ts           ✅ Type definitions (Telemetry, Device)
│   ├── store/
│   │   └── telemetry.ts     ✅ Zustand store
│   ├── components/
│   │   ├── Sidebar.tsx      ⚠️ ไม่มี icon จริง (ใช้ ⋯)
│   │   ├── TopBar.tsx       ✅ OK
│   │   ├── SearchRow.tsx    ✅ OK
│   │   ├── StatCard.tsx     ✅ OK
│   │   ├── MapPanel.tsx     ✅ Leaflet map ใน Dashboard
│   │   ├── LineChart.tsx    ✅ D3 chart พร้อม hover
│   │   ├── ActivityList.tsx ⚠️ แสดง timestamp เดียวกันทุก device
│   │   └── AddSensorModal.tsx ✅ Modal + Leaflet map
│   └── pages/
│       ├── Dashboard.tsx    ✅ หน้าหลัก
│       ├── MapPage.tsx      ✅ Full map + tooltip
│       ├── HistoryPage.tsx  ⚠️ SVG chart ไม่แสดงผล
│       ├── OverviewPage.tsx ❌ ใช้ค่า "xxxx" placeholder
│       └── RegisterPage.tsx ⚠️ Form ไม่มี state/validation
```

---

## ✅ สิ่งที่ทำได้ดี

1. **โครงสร้างโค้ดสะอาด** — แยก components, pages, store, types ชัดเจน
2. **Zustand store** — ออกแบบดี มี `series`, `devices`, `metric` state ครบ
3. **D3 LineChart** — implement ครบ มี hover tooltip, responsive resize observer
4. **Leaflet Map** — ทั้ง Dashboard MapPanel และ MapPage ทำงานได้ดี มี ResizeObserver ป้องกัน map ไม่ render
5. **AddSensorModal** — UX ดี มี 2 step (ปักหมุด → กรอกข้อมูล) และ reset state เมื่อปิด
6. **Mock Data** — สร้าง seed data 300 จุด และ update ทุก 1 วินาทีจริง
7. **TypeScript** — ใช้ type ถูกต้อง ไม่มี `any` หลุดมาก

---

## ⚠️ ปัญหาที่พบ

### 🔴 Critical

| # | ไฟล์ | ปัญหา |
|---|---|---|
| 1 | [OverviewPage.tsx](file:///c:/WED_Project_CPE/test/src/pages/OverviewPage.tsx) | ค่าทุกช่องเป็น `"xxxx"` placeholder ยังไม่ได้ connect ข้อมูลจริง |
| 2 | [HistoryPage.tsx](file:///c:/WED_Project_CPE/test/src/pages/HistoryPage.tsx#L40-L53) | SVG Trend Chart มีการคำนวณ `points` แต่ไม่แสดงผล — อาจเกิดจาก `rangeSal = 0` เมื่อข้อมูลมีค่าเท่ากันหมด ทำให้ y-scale หาร 0 |

### 🟡 Warning

| # | ไฟล์ | ปัญหา |
|---|---|---|
| 3 | [ActivityList.tsx](file:///c:/WED_Project_CPE/test/src/components/ActivityList.tsx#L5) | แสดง timestamp ของ packet ล่าสุดสำหรับทุก device แทนที่จะแสดง timestamp ของแต่ละ device |
| 4 | [Dashboard.tsx](file:///c:/WED_Project_CPE/test/src/pages/Dashboard.tsx#L47-L48) | render `<ActivityList title="Activities" />` ซ้ำกัน 2 อัน (ควรแยกเป็น Activities กับ Alerts หรืออะไรสักอย่าง) |
| 5 | [Sidebar.tsx](file:///c:/WED_Project_CPE/test/src/components/Sidebar.tsx#L9) | Icon ทุกปุ่มใช้ `⋯` เหมือนกัน ควรเปลี่ยนเป็น SVG icon จริงๆ |
| 6 | [RegisterPage.tsx](file:///c:/WED_Project_CPE/test/src/pages/RegisterPage.tsx) | Input fields ไม่มี state (uncontrolled) และไม่มี validation ใดๆ |
| 7 | [mock.ts](file:///c:/WED_Project_CPE/test/src/mock.ts) | ไม่มีการ initialize `devices` จาก `devicePool` → แผนที่หน้า Dashboard ไม่แสดง marker จนกว่าจะ AddSensor เอง |
| 8 | [App.tsx](file:///c:/WED_Project_CPE/test/src/App.tsx) | ไม่ใช้ React Router → URL ไม่เปลี่ยนเมื่อ navigate |

### 🟢 Minor / Code Quality

| # | ไฟล์ | ข้อสังเกต |
|---|---|---|
| 9 | `package.json` | มี `mqtt` package แต่ยังไม่ได้ใช้งาน (ควรเชื่อม broker จริงหรือลบออก) |
| 10 | `vite.config.ts` + `vite.config.js` | มีทั้ง `.ts` และ `.js` สองไฟล์ ควรเลือกใช้ไฟล์เดียว |
| 11 | `tailwind.config.js` | ไม่มี `react-leaflet` ดังนั้น Leaflet CSS มาจาก `import 'leaflet/dist/leaflet.css'` ตรงๆ ซึ่ง OK |

---

## 🔧 สิ่งที่แนะนำให้แก้ไขก่อน

### 1. แก้ mock.ts — เพิ่ม devices ตั้งแต่เริ่มต้น
```typescript
// เพิ่มใน startMock()
const addDevice = useTelemetryStore.getState().addDevice
devicePool.forEach((d) => {
  addDevice({ id: d.id, name: d.name, status: 'online', lat: d.lat, lon: d.lon })
})
```

### 2. แก้ HistoryPage.tsx — SVG chart ไม่แสดงผล
ปัญหาเกิดจาก `rangeSal` อาจเป็น 0 ถ้าข้อมูลมีค่าเดียว ให้ guard ค่า y ด้วย:
```typescript
const y = svgHeight - pad - (rangeSal > 0 ? ((r.sal - minSal) / rangeSal) * (svgHeight - pad * 2) : 0)
```

### 3. แก้ ActivityList.tsx — แสดง timestamp ของแต่ละ device
```typescript
// แทนที่จะใช้ last ตัวเดียวสำหรับทุก device
const latestByDevice = useMemo(() => {
  const map = new Map<string, number>()
  series.forEach(t => {
    if (!map.has(t.deviceId) || t.ts > map.get(t.deviceId)!) map.set(t.deviceId, t.ts)
  })
  return map
}, [series])
// แล้วใช้ latestByDevice.get(d.id) แทน
```

---

## 📊 คะแนนสรุป

| ด้าน | คะแนน | หมายเหตุ |
|---|---|---|
| โครงสร้างโค้ด | ⭐⭐⭐⭐ | สะอาด แยก concern ดี |
| TypeScript | ⭐⭐⭐⭐ | ไม่ค่อยมี any, type ครบ |
| UI/UX | ⭐⭐⭐ | ออกแบบ clean แต่ Icon ยัง placeholder |
| ความสมบูรณ์ | ⭐⭐ | OverviewPage และ History chart ยังไม่สมบูรณ์ |
| Real-time | ⭐⭐⭐⭐ | Mock data update ทุก 1 วิ ทำงานได้ดี |

> **เว็บรันอยู่ที่:** http://localhost:5173
