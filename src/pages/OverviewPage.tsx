/*
 * Overview, two sides (switch at the top right until there is a login):
 *   ผู้ใช้ทั่วไป (farmer): "Who am I here, and are my sensors OK?"
 *     Profile (joined, last online, sensor count) + my sensors table (problems first).
 *   ผู้ดูแลระบบ (admin): "Which members need help?"
 *     Own profile · stat strip (members, sensors, need attention, inactive 7 d) · members table, problems first
 *     · click a member → their sensors under the table. Add member → Register.
 * Problems: a member's sensor above limit (amber) or offline (red); a member not seen for INACTIVE_AFTER_MS (amber).
 * Words: labels in Thai as before, sensor table in English like Home (language still undecided, note.md).
 */
import { useMemo, useState } from 'react'
import { clsx } from 'clsx'
import Page, { PageHeader } from '../components/Page'
import type { PageKey } from '../components/Sidebar'
import Segmented from '../components/Segmented'
import SensorTable from '../components/SensorTable'
import Icon from '../components/Icon'
import { useNow } from '../lib/useNow'
import { useSensorRows } from '../lib/useSensors'
import { STATUS_BG, type SensorRow } from '../lib/sensors'
import { CURRENT_USER, useUiStore } from '../store/ui'
import { INACTIVE_AFTER_MS, formatAgoTh, formatDateTh, fullName, initials, useUserStore } from '../store/users'
import type { User } from '../types/iot'

type Props = { activeKey: PageKey; onNavigate: (key: PageKey) => void }

export default function OverviewPage({ activeKey, onNavigate }: Props) {
  const now = useNow(1000)
  const rows = useSensorRows(now)
  const users = useUserStore((s) => s.users)
  const { role, setRole } = useUiStore()
  const me = users.find((u) => u.id === CURRENT_USER[role])

  return (
    <Page activeKey={activeKey} onNavigate={onNavigate} crumb={role === 'admin' ? 'Overview / Admin' : 'Overview / User'}>
      <div className="space-y-5 p-6">
        <PageHeader title={role === 'admin' ? 'ภาพรวมสมาชิก' : 'ข้อมูลผู้ใช้'}>
          <Segmented
            value={role}
            onChange={setRole}
            options={[
              { value: 'farmer', label: 'ผู้ใช้ทั่วไป' },
              { value: 'admin', label: 'ผู้ดูแลระบบ' }
            ]}
          />
        </PageHeader>
        {me && <ProfileCard user={me} rows={rows} now={now} />}
        {role === 'farmer' && me ? (
          <MySensors rows={rows.filter((r) => r.device.ownerId === me.id)} now={now} onNavigate={onNavigate} />
        ) : (
          <AdminView users={users} rows={rows} now={now} onNavigate={onNavigate} />
        )}
      </div>
    </Page>
  )
}

function Avatar({ user, size = 'md' }: { user: User; size?: 'md' | 'lg' }) {
  return (
    <span
      className={clsx(
        'grid shrink-0 place-items-center rounded-full bg-accent/10 font-medium text-accent',
        size === 'lg' ? 'h-14 w-14 text-lg' : 'h-8 w-8 text-[13px]'
      )}
    >
      {initials(user)}
    </span>
  )
}

const ROLE_LABEL: Record<User['role'], string> = { admin: 'ผู้ดูแลระบบ', farmer: 'เกษตรกร' }

function ProfileCard({ user, rows, now }: { user: User; rows: SensorRow[]; now: number }) {
  const own = rows.filter((r) => r.device.ownerId === user.id)
  return (
    <div className="card flex flex-col gap-5 p-5 lg:flex-row lg:items-center">
      <div className="flex min-w-0 items-center gap-4 lg:w-[340px] lg:shrink-0">
        <Avatar user={user} size="lg" />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="truncate text-lg font-medium">{fullName(user)}</span>
            <span className="shrink-0 rounded-full bg-soft px-2 py-0.5 text-[12px] text-ink-2">{ROLE_LABEL[user.role]}</span>
          </div>
          <div className="mt-0.5 flex items-center gap-1.5 truncate text-[13px] text-muted">
            <Icon name="mail" /> {user.email}
          </div>
        </div>
      </div>
      <dl className={clsx('grid flex-1 grid-cols-1 gap-4 border-line lg:border-l lg:pl-6', user.role === 'admin' ? 'sm:grid-cols-2' : 'sm:grid-cols-3')}>
        <Fact label="วันที่สมัครสมาชิก" value={formatDateTh(user.joinedAt)} />
        <Fact label="ออนไลน์ล่าสุด" value={user.lastActiveAt ? formatAgoTh(now - user.lastActiveAt) : '—'} />
        {/* Admin: the sensor count lives in the stat strip below, not twice. */}
        {user.role !== 'admin' && (
          <Fact
            label="เซนเซอร์ที่ลงทะเบียน"
            value={
              <span className="flex items-center gap-3">
                <span className="tabular-nums">{own.length}</span>
                <StatusDots rows={own} />
              </span>
            }
          />
        )}
      </dl>
    </div>
  )
}

function Fact({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-[13px] text-muted">{label}</dt>
      <dd className="mt-1 truncate text-[16px] font-medium text-ink">{value}</dd>
    </div>
  )
}

function StatusDots({ rows }: { rows: SensorRow[] }) {
  return (
    <span className="flex items-center gap-1">
      {rows.map((r) => (
        <span key={r.device.id} title={r.device.name} className={clsx('h-2 w-2 rounded-full', STATUS_BG[r.status])} />
      ))}
    </span>
  )
}

function MySensors({ rows, now, onNavigate }: { rows: SensorRow[]; now: number; onNavigate: (k: PageKey) => void }) {
  const [sel, setSel] = useState<string>()
  const setSensorId = useUiStore((s) => s.setSensorId)
  return (
    <SensorTable
      title="เซนเซอร์ของฉัน"
      rows={rows}
      selectedId={sel}
      onSelect={(id) => {
        setSel(id)
        setSensorId(id)
      }}
      onAdd={() => onNavigate('dashboard')}
      now={now}
    />
  )
}

type MemberRow = { user: User; sensors: SensorRow[]; high: number; offline: number; inactive: boolean }

function AdminView({ users, rows, now, onNavigate }: { users: User[]; rows: SensorRow[]; now: number; onNavigate: (k: PageKey) => void }) {
  const [q, setQ] = useState('')
  const [selUser, setSelUser] = useState<string>()
  const [selSensor, setSelSensor] = useState<string>()

  const members: MemberRow[] = useMemo(() => {
    const list = users
      .filter((u) => u.role === 'farmer')
      .map((user) => {
        const sensors = rows.filter((r) => r.device.ownerId === user.id)
        return {
          user,
          sensors,
          high: sensors.filter((r) => r.status === 'high').length,
          offline: sensors.filter((r) => r.status === 'offline' || r.status === 'nodata').length,
          inactive: !user.lastActiveAt || now - user.lastActiveAt > INACTIVE_AFTER_MS
        }
      })
    const rank = (m: MemberRow) => (m.high ? 0 : m.offline ? 1 : m.inactive ? 2 : 3)
    return list.sort((a, b) => rank(a) - rank(b) || fullName(a.user).localeCompare(fullName(b.user), 'th'))
  }, [users, rows, now])

  const query = q.trim().toLowerCase()
  const shown = query ? members.filter((m) => `${fullName(m.user)} ${m.user.email}`.toLowerCase().includes(query)) : members
  const selected = members.find((m) => m.user.id === selUser) ?? shown[0]

  const sensorsTotal = rows.length
  const online = rows.filter((r) => r.status === 'ok' || r.status === 'high').length
  const high = rows.filter((r) => r.status === 'high').length
  const offline = rows.length - online
  const inactive = members.filter((m) => m.inactive)

  return (
    <>
      <div className="card grid grid-cols-2 divide-line lg:grid-cols-4 lg:divide-x">
        <Stat label="สมาชิก" value={members.length} sub={`ผู้ดูแล ${users.length - members.length}`} />
        <Stat label="เซนเซอร์" value={sensorsTotal} sub={`ออนไลน์ ${online}`} />
        <Stat
          label="เซนเซอร์ที่ต้องดูแล"
          value={high + offline}
          tone={high + offline ? 'warn' : undefined}
          sub={
            <>
              <span className={clsx(high && 'text-warn-ink')}>เกิน limit {high}</span> · <span className={clsx(offline && 'text-down')}>ออฟไลน์ {offline}</span>
            </>
          }
        />
        <Stat label="ไม่ได้ใช้งาน 7 วัน" value={inactive.length} tone={inactive.length ? 'warn' : undefined} sub={inactive.map((m) => m.user.firstName).join(', ') || '—'} />
      </div>

      <div className="card overflow-hidden">
        <div className="flex h-14 items-center justify-between gap-3 border-b border-line px-4">
          <div className="flex items-baseline gap-2">
            <span className="font-medium">สมาชิก</span>
            <span className="text-[13px] text-muted tabular-nums">{members.length}</span>
          </div>
          <div className="flex min-w-0 items-center gap-2">
            <label className="flex h-8 w-56 min-w-0 items-center gap-2 rounded-lg border border-line-strong bg-card px-2.5 text-muted focus-within:ring-2 focus-within:ring-accent/25">
              <Icon name="search" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="ค้นหาชื่อหรืออีเมล"
                className="w-full min-w-0 bg-transparent text-[13px] text-ink outline-none placeholder:text-muted"
              />
            </label>
            <button
              onClick={() => onNavigate('register')}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-accent px-3 text-[13px] font-medium text-white hover:bg-accent/90"
            >
              <Icon name="plus" /> <span className="hidden sm:inline">เพิ่มสมาชิก</span>
            </button>
          </div>
        </div>
        {shown.length === 0 ? (
          <div className="py-10 text-center text-[13px] text-muted">{members.length ? `ไม่พบสมาชิก “${q}”` : 'ยังไม่มีสมาชิก'}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[13px] md:min-w-[760px]">
              <thead>
                <tr className="border-b border-line text-left text-muted [&>th]:h-9 [&>th]:px-4 [&>th]:font-normal">
                  <th>สมาชิก</th>
                  {/* phones: member + status only; sensor dots and dates fold away */}
                  <th className="hidden md:table-cell">เซนเซอร์</th>
                  <th>สถานะ</th>
                  <th className="hidden text-right md:table-cell">วันที่สมัคร</th>
                  <th className="hidden text-right md:table-cell">ออนไลน์ล่าสุด</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((m) => {
                  const active = m.user.id === selected?.user.id
                  return (
                    <tr
                      key={m.user.id}
                      tabIndex={0}
                      onClick={() => setSelUser(m.user.id)}
                      onKeyDown={(e) => e.key === 'Enter' && setSelUser(m.user.id)}
                      className={clsx(
                        'cursor-pointer border-b border-line outline-none last:border-0 focus-visible:bg-soft [&>td]:h-14 [&>td]:px-4',
                        active ? 'bg-accent/[.06]' : 'hover:bg-soft/70'
                      )}
                    >
                      <td>
                        <span className="flex items-center gap-3">
                          <span className="hidden sm:block">
                            <Avatar user={m.user} />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate font-medium text-ink">{fullName(m.user)}</span>
                            <span className="block truncate text-[12px] text-muted">{m.user.email}</span>
                          </span>
                        </span>
                      </td>
                      <td className="hidden md:table-cell">
                        <span className="flex items-center gap-2.5 tabular-nums">
                          <span className="w-4 text-ink">{m.sensors.length}</span>
                          <StatusDots rows={m.sensors} />
                        </span>
                      </td>
                      <td>
                        <span className="flex flex-wrap gap-1.5">
                          {m.high > 0 && <Chip tone="warn">เกิน limit {m.high}</Chip>}
                          {m.offline > 0 && <Chip tone="down">ออฟไลน์ {m.offline}</Chip>}
                          {m.sensors.length === 0 && <Chip>ไม่มีเซนเซอร์</Chip>}
                          {m.inactive && (
                            <span className="md:hidden">
                              <Chip tone="warn">ไม่ได้ใช้งาน</Chip>
                            </span>
                          )}
                          {m.sensors.length > 0 && !m.high && !m.offline && (
                            <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink-2">
                              <span className="h-1.5 w-1.5 rounded-full bg-live" />
                              ปกติ
                            </span>
                          )}
                        </span>
                      </td>
                      <td className="hidden text-right tabular-nums text-muted md:table-cell">{formatDateTh(m.user.joinedAt)}</td>
                      <td className={clsx('hidden text-right tabular-nums md:table-cell', m.inactive ? 'font-medium text-warn-ink' : 'text-muted')}>
                        {m.user.lastActiveAt ? formatAgoTh(now - m.user.lastActiveAt) : '—'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <SensorTable
          title={`เซนเซอร์ของ ${fullName(selected.user)}`}
          rows={selected.sensors}
          selectedId={selSensor}
          onSelect={setSelSensor}
          now={now}
        />
      )}
    </>
  )
}

function Stat({ label, value, sub, tone }: { label: string; value: number; sub: React.ReactNode; tone?: 'warn' }) {
  return (
    <div className="min-w-0 p-4">
      <div className="text-[13px] text-ink-2">{label}</div>
      <div className={clsx('mt-2 text-[28px] font-semibold leading-none tracking-tight tabular-nums', tone === 'warn' && 'text-warn-ink')}>{value}</div>
      <div className="mt-2 text-[13px] text-muted tabular-nums">{sub}</div>
    </div>
  )
}

function Chip({ tone, children }: { tone?: 'warn' | 'down'; children: React.ReactNode }) {
  return (
    <span
      className={clsx(
        'inline-flex h-6 items-center whitespace-nowrap rounded-full px-2 text-[12px] font-medium',
        tone === 'warn' ? 'bg-warn/15 text-warn-ink' : tone === 'down' ? 'bg-down/10 text-down' : 'bg-soft text-muted'
      )}
    >
      {children}
    </span>
  )
}
