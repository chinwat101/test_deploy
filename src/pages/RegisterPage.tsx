/*
 * Register: add a member (farmer). Same inputs and tokens as the Add sensor dialog (components/Field.tsx).
 * Checks: first and last name required, e-mail format, e-mail not already used. Errors show after the first
 * submit, then update as the user types. Saved to store/users.ts (lost on refresh until there is a backend).
 * Words: Thai, as before.
 */
import { useState } from 'react'
import { clsx } from 'clsx'
import Page from '../components/Page'
import type { PageKey } from '../components/Sidebar'
import Field, { inputCls, inputErrorCls } from '../components/Field'
import Icon from '../components/Icon'
import logo from '../assets/images.png'
import { useUiStore } from '../store/ui'
import { fullName, useUserStore } from '../store/users'
import type { User } from '../types/iot'

type Props = { activeKey: PageKey; onNavigate: (key: PageKey) => void }
type Form = { firstName: string; lastName: string; email: string }

const EMPTY: Form = { firstName: '', lastName: '', email: '' }
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function RegisterPage({ activeKey, onNavigate }: Props) {
  const users = useUserStore((s) => s.users)
  const addUser = useUserStore((s) => s.addUser)
  const setRole = useUiStore((s) => s.setRole)
  const [form, setForm] = useState<Form>(EMPTY)
  const [tried, setTried] = useState(false)
  const [done, setDone] = useState<User>()

  const email = form.email.trim().toLowerCase()
  const errors: Partial<Record<keyof Form, string>> = {
    firstName: form.firstName.trim() ? undefined : 'กรอกชื่อ',
    lastName: form.lastName.trim() ? undefined : 'กรอกนามสกุล',
    email: !email
      ? 'กรอกอีเมล'
      : !EMAIL.test(email)
        ? 'รูปแบบอีเมลไม่ถูกต้อง'
        : users.some((u) => u.email.toLowerCase() === email)
          ? 'อีเมลนี้สมัครแล้ว'
          : undefined
  }
  const show = (k: keyof Form) => (tried ? errors[k] : undefined)
  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (Object.values(errors).some(Boolean)) return
    const now = Date.now()
    const user: User = { id: `u-${now}`, firstName: form.firstName.trim(), lastName: form.lastName.trim(), email, role: 'farmer', joinedAt: now, lastActiveAt: now }
    addUser(user)
    setDone(user)
  }

  const reset = () => {
    setForm(EMPTY)
    setTried(false)
    setDone(undefined)
  }

  return (
    <Page activeKey={activeKey} onNavigate={onNavigate} crumb="Register / Member">
      <div className="flex justify-center p-6 sm:py-12">
        <div className="card w-full max-w-md p-6 sm:p-8">
          <div className="mb-6 flex flex-col items-center gap-3">
            <img src={logo} alt="" className="h-14 w-24 object-contain" />
            <h1 className="text-lg font-semibold">{done ? 'สมัครสมาชิกแล้ว' : 'สมัครสมาชิก'}</h1>
          </div>

          {done ? (
            <div className="space-y-6">
              <div className="flex items-center gap-3 rounded-lg bg-accent/[.06] px-4 py-3 ring-1 ring-accent/20">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent text-white">
                  <Icon name="check" />
                </span>
                <div className="min-w-0">
                  <div className="truncate font-medium">{fullName(done)}</div>
                  <div className="truncate text-[13px] text-muted">{done.email}</div>
                </div>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row-reverse">
                <button
                  onClick={() => {
                    setRole('admin')
                    onNavigate('overview')
                  }}
                  className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-accent px-4 font-medium text-white hover:bg-accent/90"
                >
                  ดูรายชื่อสมาชิก <Icon name="arrow" />
                </button>
                <button onClick={reset} className="h-10 flex-1 rounded-lg border border-line-strong px-4 text-ink hover:bg-soft">
                  สมัครอีกคน
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="ชื่อ" error={show('firstName')}>
                  <input className={clsx(inputCls, show('firstName') && inputErrorCls)} value={form.firstName} onChange={set('firstName')} autoComplete="given-name" autoFocus />
                </Field>
                <Field label="นามสกุล" error={show('lastName')}>
                  <input className={clsx(inputCls, show('lastName') && inputErrorCls)} value={form.lastName} onChange={set('lastName')} autoComplete="family-name" />
                </Field>
              </div>
              <Field label="E-mail" error={show('email')}>
                <input
                  type="email"
                  inputMode="email"
                  className={clsx(inputCls, show('email') && inputErrorCls)}
                  value={form.email}
                  onChange={set('email')}
                  autoComplete="email"
                  placeholder="name@example.com"
                />
              </Field>
              <button type="submit" className="mt-2 h-10 w-full rounded-lg bg-accent px-4 font-medium text-white hover:bg-accent/90">
                สมัครสมาชิก
              </button>
            </form>
          )}
        </div>
      </div>
    </Page>
  )
}
