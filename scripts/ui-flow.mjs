// UI flow check for the Add sensor dialog, driven over the Chrome DevTools Protocol (no npm deps).
//
// 1. npm run dev                       (app on http://localhost:5173)
// 2. Start a headless browser with a debug port, e.g. on Windows (Git Bash):
//    "/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --headless=new --disable-gpu //      --remote-debugging-port=9333 --user-data-dir="$TEMP/edge-ui-check" about:blank &
// 3. node scripts/ui-flow.mjs <port> <width> <height> <outPrefix>
//    e.g. node scripts/ui-flow.mjs 9333 1366 768 shots/lap
//         node scripts/ui-flow.mjs 9333 390 844 shots/phone
//
// Writes <outPrefix>-1-open.png, -2-pinned.png, -3-moved.png, -4-saved.png.
// Pass = the modal map shows tiles and the pin in 2 and 3, and the Home map still shows tiles in 4
// (regression check for the Leaflet className bug, see CLAUDE.md).
const [port, width, height, out] = process.argv.slice(2)
const fs = await import('node:fs')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

let targets
for (let i = 0; i < 40; i++) {
  try {
    targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json()
    if (targets.some((t) => t.type === 'page')) break
  } catch {}
  await sleep(250)
}
const page = targets.find((t) => t.type === 'page')
const ws = new WebSocket(page.webSocketDebuggerUrl)
await new Promise((r) => (ws.onopen = r))
let id = 0
const pending = new Map()
ws.onmessage = (e) => {
  const m = JSON.parse(e.data)
  if (m.id && pending.has(m.id)) {
    pending.get(m.id)(m)
    pending.delete(m.id)
  }
}
const send = (method, params = {}) =>
  new Promise((r) => {
    const i = ++id
    pending.set(i, r)
    ws.send(JSON.stringify({ id: i, method, params }))
  })
const evalJs = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result?.result?.value
const shot = async (name) => {
  const r = await send('Page.captureScreenshot', { format: 'png' })
  fs.writeFileSync(`${out}-${name}.png`, Buffer.from(r.result.data, 'base64'))
}
const click = async (x, y) => {
  for (const type of ['mousePressed', 'mouseReleased'])
    await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 })
}

await send('Emulation.setDeviceMetricsOverride', { width: +width, height: +height, deviceScaleFactor: 1, mobile: +width < 600 })
await send('Page.enable')
await send('Page.navigate', { url: process.env.APP_URL || 'http://localhost:5173/' })
await sleep(3500)
await evalJs(`[...document.querySelectorAll('button')].find(b => b.textContent.includes('Add sensor')).click()`)
await sleep(1500)
await shot('1-open')
// click the centre of the modal's map
const rect = await evalJs(`(() => { const m = document.querySelectorAll('.leaflet-container'); const el = m[m.length-1]; const r = el.getBoundingClientRect(); return {x: r.x + r.width/2 + 30, y: r.y + r.height/2 + 20} })()`)
await click(rect.x, rect.y)
await sleep(1500)
await shot('2-pinned')
await click(rect.x - 120, rect.y - 60)
await sleep(1200)
await shot('3-moved')
await evalJs(`(() => { const i = document.querySelector('[role=dialog] input[autocomplete=given-name]'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; set.call(i,'สมชาย'); i.dispatchEvent(new Event('input',{bubbles:true})) })()`)
await evalJs(`[...document.querySelectorAll('[role=dialog] button')].find(b => b.textContent.trim()==='บันทึก').click()`)
await sleep(1500)
await shot('4-saved')
const info = await evalJs(`(() => { const m = document.querySelectorAll('.leaflet-container'); const el = m[m.length-1]; const r = el.getBoundingClientRect(); return JSON.stringify({top: r.top, h: r.height, w: r.width, scrollH: document.querySelector('[role=dialog]')?.getBoundingClientRect().height, vh: innerHeight}) })()`)
console.log(info)
ws.close()
process.exit(0)
