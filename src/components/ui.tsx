import type { ReactNode } from 'react'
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

export const OrderModal = ({ open, onClose }: { open: boolean; onClose: () => void }) => (
  <div className={`mo ${open ? 'on' : ''}`} onClick={(e) => e.target === e.currentTarget && onClose()}>
    <div className="md">
      <div className="ch"><h2>Pesanan baru</h2><button className="ib" onClick={onClose} aria-label="Tutup"><X /></button></div>
      <div className="fld"><label>Nama pelanggan</label><div className="fi"><input placeholder="Contoh: Siti Rahma" /></div></div>
      <div className="fld"><label>Layanan</label>
        <div className="fi"><select>
          <option>Cuci Kering Lipat</option><option>Cuci Setrika Express 6 Jam</option><option>Setrika per kg</option><option>Cuci Saja</option>
        </select></div>
      </div>
      <div className="f2">
        <div className="fld"><label>Berat (kg)</label><div className="fi"><input placeholder="0,0" /></div></div>
        <div className="fld"><label>Estimasi selesai</label><div className="fi"><input type="date" /></div></div>
      </div>
      <div className="row"><span>Perkiraan total</span><b>Rp0</b></div>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 14 }}>
        <button className="btn" onClick={onClose}>Batal</button>
        <button className="btn pr" onClick={onClose}>Simpan pesanan</button>
      </div>
    </div>
  </div>
)