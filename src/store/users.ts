import { create } from 'zustand'
import type { User } from '../types/iot'

/*
 * Users. Mock until there is a backend; Register adds to this list (lost on refresh).
 * Fixture (Overview):
 *   u-admin  admin, owns no sensors
 *   u-1      farmer, owns node-1 (normal) + node-2 (above limit), active 2 min ago
 *   u-2      farmer, owns node-3 (offline), active 3 h ago
 *   u-3      farmer, no sensors, last active 12 days ago → "inactive" on the admin view
 */
const MIN = 60_000
const DAY = 24 * 60 * MIN
const now = Date.now()

const seed: User[] = [
  { id: 'u-admin', firstName: 'อรอุมา', lastName: 'ศรีสุข', email: 'admin@example.com', role: 'admin', joinedAt: new Date(2026, 0, 8).getTime(), lastActiveAt: now },
  { id: 'u-1', firstName: 'สมชาย', lastName: 'ใจดี', email: 'somchai@example.com', role: 'farmer', joinedAt: new Date(2026, 2, 14).getTime(), lastActiveAt: now - 2 * MIN },
  { id: 'u-2', firstName: 'สมหญิง', lastName: 'รักดี', email: 'somying@example.com', role: 'farmer', joinedAt: new Date(2026, 4, 2).getTime(), lastActiveAt: now - 180 * MIN },
  { id: 'u-3', firstName: 'ประเสริฐ', lastName: 'มั่นคง', email: 'prasert@example.com', role: 'farmer', joinedAt: new Date(2026, 10, 28).getTime(), lastActiveAt: now - 12 * DAY }
]

/** Not used in the last 7 days. */
export const INACTIVE_AFTER_MS = 7 * DAY

type Store = {
  users: User[]
  addUser: (u: User) => void
}

export const useUserStore = create<Store>((set) => ({
  users: seed,
  addUser: (u) => set((s) => ({ users: [...s.users, u] }))
}))

export const fullName = (u: User) => `${u.firstName} ${u.lastName}`.trim()
/** Avatar letters: Thai names take the first consonant of the first name (สมชาย → ส, ใจดี would give a vowel);
 *  other names take two initials. */
export function initials(u: User) {
  if (/[\u0E00-\u0E7F]/.test(u.firstName)) return u.firstName.replace(/^[เแโใไ]/, '')[0] ?? '?'
  return ((u.firstName[0] ?? '') + (u.lastName[0] ?? '')).toUpperCase() || '?'
}

const thDate = new Intl.DateTimeFormat('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })
/** "14 มี.ค. 2569" (Thai calendar, like the rest of the Thai-labelled screens). */
export const formatDateTh = (ts: number) => thDate.format(ts)

/** "2 นาทีที่แล้ว" / "3 ชม.ที่แล้ว" / "12 วันที่แล้ว". */
export function formatAgoTh(ms: number) {
  const m = Math.floor(Math.max(0, ms) / 60_000)
  if (m < 1) return 'เมื่อสักครู่'
  if (m < 60) return `${m} นาทีที่แล้ว`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h} ชม.ที่แล้ว`
  return `${Math.floor(h / 24)} วันที่แล้ว`
}
