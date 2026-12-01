import { useState, type ReactNode } from 'react'
import { Check, HandHelping, Inbox, PackageCheck, WashingMachine, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import logo from '../assets/logo.png'
import type { Order, Status } from '../data'

export const Logo = () => (
  <span className="logo"><img src={logo} alt="Logo AMANAH Laundry" /></span>
)

const tone: Record<Status, string> = { Diterima: '', Diproses: 'pr', 'Siap Diambil': 'ok', Diambil: 'mu', Lunas: 'ok' }
export const Badge = ({ s }: { s: Status }) => <span className={`bd ${tone[s]}`}>{s}</span>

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

export const DataTable = ({ heads, rows, right = [] }: { heads: string[]; rows: ReactNode[][]; right?: number[] }) => (
  <div className="tw">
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
  <span className="id">{o.id}</span>, o.nama, o.layanan, o.berat, o.total, <Badge s={o.status} />,
]

export const BarChart = ({ data, all = false }: { data: { label: string; v: number[] }[]; all?: boolean }) => (
  <>
    <div className="bars">
      {data.map((d, i) => (
        <div className="bc" key={d.label}>
          <div className="bp">
            {d.v.map((n, j) => (
              <div key={j} className={`bar ${j ? 'x' : all || i === data.length - 1 ? 'h' : ''}`} style={{ height: `${n}%` }} title={String(n)} />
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
export const Stepper = ({ current }: { current: number }) => (
  <div className="st">
    {langkah.map(([nama, Icon], i) => (
      <div key={nama} className={`stp ${i < current ? 'd' : i === current ? 'c' : ''}`}>
        <div className="dot">{i < current ? <Check /> : <Icon />}</div>
        {nama}
      </div>
    ))}
  </div>
)

export type PesananBaru = { nama: string; layanan: string; berat: number; total: number }

const hargaPerKg: Record<string, number> = {
  'Cuci Kering Lipat': 5000,
  'Cuci Setrika Express 6 Jam': 15000,
  'Setrika per kg': 5000,
  'Cuci Saja': 1500,
}
const daftarLayanan = Object.keys(hargaPerKg)

export const rupiah = (n: number) => `Rp${n.toLocaleString('id-ID')}`

export const OrderModal = ({ open, onClose, onSave }: { open: boolean; onClose: () => void; onSave: (p: PesananBaru) => void }) => {
  const [nama, setNama] = useState('')
  const [layanan, setLayanan] = useState(daftarLayanan[0])
  const [berat, setBerat] = useState('')
  const [estimasi, setEstimasi] = useState('')
  const [error, setError] = useState('')

  const beratAngka = parseFloat(berat.replace(',', '.'))
  const valid = Number.isFinite(beratAngka) && beratAngka > 0
  const total = valid ? Math.round(beratAngka * hargaPerKg[layanan]) : 0

  function kosongkan() {
    setNama('')
    setLayanan(daftarLayanan[0])
    setBerat('')
    setEstimasi('')
    setError('')
  }

  function tutup() {
    kosongkan()
    onClose()
  }

  function simpan() {
    if (!nama.trim()) {
      setError('Nama pelanggan wajib diisi.')
      return
    }
    if (!valid) {
      setError('Berat harus berupa angka lebih dari 0.')
      return
    }
    onSave({ nama: nama.trim(), layanan, berat: beratAngka, total })
    kosongkan()
  }

  return (
    <div className={`mo ${open ? 'on' : ''}`} onClick={(e) => e.target === e.currentTarget && tutup()}>
      <div className="md">
        <div className="ch"><h2>Pesanan baru</h2><button className="ib" onClick={tutup} aria-label="Tutup"><X /></button></div>
        <div className="fld"><label>Nama pelanggan</label>
          <div className="fi"><input placeholder="Contoh: Siti Rahma" value={nama} onChange={(e) => setNama(e.target.value)} /></div>
        </div>
        <div className="fld"><label>Layanan</label>
          <div className="fi">
            <select value={layanan} onChange={(e) => setLayanan(e.target.value)}>
              {daftarLayanan.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
        </div>
        <div className="f2">
          <div className="fld"><label>Berat (kg)</label>
            <div className="fi"><input placeholder="0,0" value={berat} onChange={(e) => setBerat(e.target.value)} /></div>
          </div>
          <div className="fld"><label>Estimasi selesai</label>
            <div className="fi"><input type="date" value={estimasi} onChange={(e) => setEstimasi(e.target.value)} /></div>
          </div>
        </div>
        <div className="row"><span>Perkiraan total</span><b>{rupiah(total)}</b></div>
        {error && <p style={{ color: '#b42318', fontSize: 13, margin: '10px 0 0' }}>{error}</p>}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 14 }}>
          <button className="btn" onClick={tutup}>Batal</button>
          <button className="btn pr" onClick={simpan}>Simpan pesanan</button>
        </div>
      </div>
    </div>
  )
}