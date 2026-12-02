/* eslint-disable react-refresh/only-export-components */
import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent, type InputHTMLAttributes, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Check, ChevronLeft, ChevronRight, CircleAlert, Eye, EyeOff, HandHelping, Inbox, PackageCheck, WashingMachine, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import logo from '../assets/logo.png'
import type { Order, Status, StatusPembayaran } from '../data'
import { useStore } from '../store'
import { desimal, hariIni, hitungTotal, hpValid, kg, rupiah, satuanLabel, tglIndo } from '../utils'

export const Logo = () => (
  <span className="logo"><img src={logo} alt="Logo AMANAH Laundry" /></span>
)

const tone: Record<Status | StatusPembayaran, string> = {
  Diterima: '',
  Diproses: 'pr',
  'Siap Diambil': 'ok',
  Diambil: 'mu',
  Lunas: 'ok',
  'Belum Bayar': 'pr',
}
export const Badge = ({ s }: { s: Status | StatusPembayaran }) => (
  <span className={`bd ${tone[s]}`}>{s}</span>
)

export const PageHeader = ({ title, sub, children }: { title: string; sub: string; children?: ReactNode }) => (
  <div className="ph">
    <div><h1>{title}</h1><p>{sub}</p></div>
    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>{children}</div>
  </div>
)

export const StatCard = ({ label, value, note, icon: Icon }: { label: string; value: string; note: ReactNode; icon: LucideIcon }) => (
  <div className="card">
    <div className="sl">{label}<Icon /></div>
    <div className="sv">{value}</div>
    <div className="sd">{note}</div>
  </div>
)

export const DataTable = ({ heads, rows, right = [], compact = false }: { heads: string[]; rows: ReactNode[][]; right?: number[]; compact?: boolean }) => (
  <div className={`tw${compact ? ' sm' : ''}`}>
    <table>
      <thead><tr>{heads.map((h, i) => <th key={i} className={right.includes(i) ? 'r' : ''}>{h}</th>)}</tr></thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>{r.map((c, j) => <td key={j} className={right.includes(j) ? 'r' : ''}>{c}</td>)}</tr>
        ))}
      </tbody>
    </table>
  </div>
)

export const orderCells = (o: Order): ReactNode[] => [
  <Link className="id" to={`/pesanan/${o.id}`}>{o.id}</Link>, o.nama, o.layanan, kg(o.berat), rupiah(o.total), <Badge s={o.status} />,
]

export const BarChart = ({ data, all = false }: { data: { label: string; v: number[]; t?: string[] }[]; all?: boolean }) => (
  <>
    <div className="bars">
      {data.map((d, i) => (
        <div className="bc" key={d.label}>
          <div className="bp">
            {d.v.map((n, j) => (
              <div key={j} className={`bar ${j ? 'x' : all || i === data.length - 1 ? 'h' : ''}`} style={{ height: `${n}%` }} title={d.t?.[j] ?? String(n)} />
            ))}
          </div>
        </div>
      ))}
    </div>
    <div className="lb">{data.map((d) => <span key={d.label}>{d.label}</span>)}</div>
  </>
)

const langkah: [string, LucideIcon][] = [
  ['Diterima', Inbox], ['Diproses', WashingMachine], ['Siap diambil', PackageCheck], ['Diambil', HandHelping],
]
export const Stepper = ({ current, done = false }: { current: number; done?: boolean }) => (
  <div className="st">
    {langkah.map(([nama, Icon], i) => {
      const selesai = done || i < current
      return (
        <div key={nama} className={`stp ${selesai ? 'd' : i === current ? 'c' : ''}`}>
          <div className="dot">{selesai ? <Check /> : <Icon />}</div>
          {nama}
        </div>
      )
    })}
  </div>
)

/* ---------- Dialog ---------- */

const FOKUS = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled])'

export function Modal({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const tid = useId()

  useEffect(() => {
    if (!open) return
    const sebelum = document.activeElement as HTMLElement | null
    const el = box.current
    ;(el?.querySelector<HTMLElement>('input,select,textarea') ?? el)?.focus()
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
      sebelum?.focus()
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return onClose()
      if (e.key !== 'Tab' || !box.current) return
      const f = Array.from(box.current.querySelectorAll<HTMLElement>(FOKUS))
      if (!f.length) return
      const a = f[0], z = f[f.length - 1]
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus() }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="mo on" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="md" role="dialog" aria-modal="true" aria-labelledby={tid} ref={box} tabIndex={-1}>
        <div className="ch"><h2 id={tid}>{title}</h2><button type="button" className="ib" onClick={onClose} aria-label="Tutup"><X /></button></div>
        {children}
      </div>
    </div>
  )
}

export const ConfirmDialog = ({ open, title, text, confirmLabel = 'Hapus', onConfirm, onClose }: {
  open: boolean; title: string; text: ReactNode; confirmLabel?: string; onConfirm: () => void; onClose: () => void
}) => (
  <Modal open={open} title={title} onClose={onClose}>
    <p style={{ color: 'var(--mu)' }}>{text}</p>
    <div className="acts">
      <button type="button" className="btn" onClick={onClose}>Batal</button>
      <button type="button" className="btn pr" onClick={onConfirm}>{confirmLabel}</button>
    </div>
  </Modal>
)

/* ---------- Form ---------- */

type Aria = { id: string; 'aria-invalid': boolean; 'aria-describedby'?: string }

export function Field({ label, error, hint, icon: Icon, area = false, children }: {
  label: string; error?: string; hint?: string; icon?: LucideIcon; area?: boolean; children: (a: Aria) => ReactNode
}) {
  const id = useId()
  const did = `${id}-d`
  return (
    <div className="fld">
      <label htmlFor={id}>{label}</label>
      <div className={`fi${area ? ' ta' : ''}${error ? ' bad' : ''}`}>
        {Icon && <Icon />}
        {children({ id, 'aria-invalid': !!error, 'aria-describedby': error || hint ? did : undefined })}
      </div>
      {error ? <small id={did} className="er" role="alert"><CircleAlert />{error}</small> : hint && <small id={did} className="hn">{hint}</small>}
    </div>
  )
}

export function PasswordInput(props: InputHTMLAttributes<HTMLInputElement>) {
  const [visible, setVisible] = useState(false)

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <input
        {...props}
        type={visible ? 'text' : 'password'}
        style={{ ...props.style, width: '100%', paddingRight: 44 }}
      />

      <button
        type="button"
        onClick={() => setVisible(!visible)}
        aria-label={visible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
        title={visible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
        style={{
          position: 'absolute',
          right: 8,
          top: '50%',
          transform: 'translateY(-50%)',
          border: 0,
          background: 'transparent',
          color: 'var(--mu)',
          cursor: 'pointer',
          padding: 6,
          display: 'grid',
          placeItems: 'center',
        }}
      >
        {visible ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  )
}

/** Pesanan baru oleh karyawan. State form di-reset otomatis setiap modal dibuka. */
export const OrderModal = ({ open, onClose }: { open: boolean; onClose: () => void }) => (
  <Modal open={open} title="Pesanan baru" onClose={onClose}><OrderForm onClose={onClose} /></Modal>
)

function OrderForm({ onClose }: { onClose: () => void }) {
  const { layanan, pelanggan, tambahPesanan, toast } = useStore()
  const [f, setF] = useState({ nama: '', hp: '', layanan: layanan[0]?.id ?? '', berat: '', estimasi: '' })
  const [err, setErr] = useState<Partial<Record<keyof typeof f, string>>>({})
  const l = layanan.find((x) => x.id === f.layanan)
  const b = desimal(f.berat)
  const total = l && b > 0 ? hitungTotal(l, b) : 0

  const ubah = (k: keyof typeof f) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setF({ ...f, [k]: e.target.value })
    setErr({ ...err, [k]: undefined })
  }

  function simpan(e: FormEvent) {
    e.preventDefault()
    const er: typeof err = {}
    if (f.nama.trim().length < 3) er.nama = 'Nama pelanggan wajib diisi, minimal 3 huruf.'
    if (f.hp && !hpValid(f.hp)) er.hp = 'Format nomor tidak valid. Contoh: 0812 3456 7890.'
    if (!l) er.layanan = 'Pilih layanan.'
    if (!(b > 0)) er.berat = 'Berat harus berupa angka lebih dari 0, contoh 4,5.'
    else if (b > 50) er.berat = 'Berat maksimal 50 kg per pesanan.'
    if (Object.keys(er).length || !l) return setErr(er)
    const baru = tambahPesanan({ nama: f.nama, hp: f.hp || undefined, layanan: l.nama, berat: b, total, estimasi: f.estimasi ? tglIndo(f.estimasi) : undefined })
    toast(`Pesanan ${baru.id} tersimpan`)
    onClose()
  }

  return (
    <form onSubmit={simpan} noValidate>
      <Field label="Nama pelanggan" error={err.nama}>
        {(a) => <input {...a} list="dl-pelanggan" placeholder="Contoh: Siti Rahma" value={f.nama} onChange={ubah('nama')} autoComplete="off" />}
      </Field>
      <datalist id="dl-pelanggan">{pelanggan.map((c) => <option key={c.nama} value={c.nama} />)}</datalist>
      <Field label="Nomor telepon (opsional)" error={err.hp} hint="Kosongkan jika pelanggan sudah terdaftar.">
        {(a) => <input {...a} type="tel" inputMode="tel" placeholder="0812 3456 7890" value={f.hp} onChange={ubah('hp')} />}
      </Field>
      <Field label="Layanan" error={err.layanan}>
        {(a) => (
          <select {...a} value={f.layanan} onChange={ubah('layanan')}>
            {layanan.map((x) => <option key={x.id} value={x.id}>{x.nama} · {rupiah(x.harga)} {satuanLabel(x)}</option>)}
          </select>
        )}
      </Field>
      <div className="f2">
        <Field label="Berat (kg)" error={err.berat}>
          {(a) => <input {...a} inputMode="decimal" placeholder="0,0" value={f.berat} onChange={ubah('berat')} />}
        </Field>
        <Field label="Estimasi selesai">
          {(a) => <input {...a} type="date" min={hariIni()} value={f.estimasi} onChange={ubah('estimasi')} />}
        </Field>
      </div>
      <div className="row"><span>Perkiraan total</span><b>{rupiah(total)}</b></div>
      <div className="acts">
        <button type="button" className="btn" onClick={onClose}>Batal</button>
        <button type="submit" className="btn pr">Simpan pesanan</button>
      </div>
    </form>
  )
}

/* ---------- Kondisi tampilan ---------- */

export const EmptyState = ({ icon: Icon, title, text, children }: { icon: LucideIcon; title: string; text: string; children?: ReactNode }) => (
  <div className="empty">
    <span className="ei"><Icon /></span>
    <h2>{title}</h2>
    <p>{text}</p>
    {children}
  </div>
)

const Sk = ({ w = '100%', h = 14, m = 0 }: { w?: string | number; h?: number; m?: string | number }) => (
  <div className="sk" style={{ width: w, height: h, margin: m }} />
)

export const SkeletonCards = ({ n = 4 }: { n?: 3 | 4 }) => (
  <div className={`g g${n} mb`} role="status" aria-label="Memuat data">
    {Array.from({ length: n }, (_, i) => (
      <div className="card" key={i}><Sk w="55%" /><Sk w="70%" h={28} m="12px 0 8px" /><Sk w="40%" h={12} /></div>
    ))}
  </div>
)

export const SkeletonTable = ({ rows = 5 }: { rows?: number }) => (
  <div className="card" role="status" aria-label="Memuat data">
    <Sk w="30%" h={16} m="0 0 18px" />
    {Array.from({ length: rows }, (_, i) => <Sk key={i} h={18} m="0 0 14px" />)}
  </div>
)

export const Pagination = ({ page, total, size, onChange }: { page: number; total: number; size: number; onChange: (p: number) => void }) => {
  if (total <= size) return null
  const pages = Math.ceil(total / size)
  return (
    <nav className="pg" aria-label="Paginasi">
      <span>Menampilkan {(page - 1) * size + 1}–{Math.min(total, page * size)} dari {total}</span>
      <div>
        <button className="btn" disabled={page === 1} onClick={() => onChange(page - 1)} aria-label="Halaman sebelumnya"><ChevronLeft /></button>
        {Array.from({ length: pages }, (_, i) => (
          <button key={i} className={`chip ${page === i + 1 ? 'on' : ''}`} aria-current={page === i + 1 ? 'page' : undefined} aria-label={`Halaman ${i + 1}`} onClick={() => onChange(i + 1)}>{i + 1}</button>
        ))}
        <button className="btn" disabled={page === pages} onClick={() => onChange(page + 1)} aria-label="Halaman berikutnya"><ChevronRight /></button>
      </div>
    </nav>
  )
}

export const AuthLayout = ({ children }: { children: ReactNode }) => (
  <div className="login">
    <div className="lv">
      <div className="lc">
        <Logo />
        <div>
          <h1>Cucian bersih, urusan tercatat rapi.</h1>
          <p>Satu tempat untuk karyawan mengelola pesanan dan keuangan, dan untuk pelanggan memantau cucian.</p>
        </div>
      </div>
      <small>AMANAH Laundry · Buka setiap hari 08.00–21.30 WIB</small>
    </div>
    <div className="lf">{children}</div>
  </div>
)
