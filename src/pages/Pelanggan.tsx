import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Plus, Repeat, Search, UserPlus, Users } from 'lucide-react'
import { DataTable, EmptyState, PageHeader, SkeletonCards, SkeletonTable, StatCard } from '../components/ui'
import { PelangganModal } from '../components/PelangganModal'
import { useStore } from '../store'
import type { Pelanggan as DataPelanggan } from '../data'
import { inisial, rupiah, useLoading } from '../utils'

export default function Pelanggan() {
  const { pelanggan, orders } = useStore()
  const loading = useLoading()
  const [cari, setCari] = useState('')
  const [form, setForm] = useState<{ awal?: DataPelanggan } | null>(null)

  const data = pelanggan.map(c => {
    const milik = orders.filter(o => o.nama === c.nama)
    return { ...c, jumlah: milik.length, belanja: milik.reduce((s, o) => s + o.total, 0) }
  })
  const tampil = data.filter(c => `${c.nama} ${c.hp}`.toLowerCase().includes(cari.toLowerCase()))

  return (
    <>
      <PageHeader title="Data pelanggan" sub="Daftar pelanggan terdaftar beserta jumlah pesanan dan total belanjanya.">
        <button className="btn pr" onClick={() => setForm({})}><Plus />Tambah pelanggan</button>
      </PageHeader>
      {loading ? <><SkeletonCards n={3} /><SkeletonTable /></> : (
        <>
          <div className="g g3 mb">
            <StatCard label="Total pelanggan" value={String(data.length)} note="Terdaftar sejak Januari 2026" icon={Users} />
            <StatCard label="Pelanggan setia" value={String(data.filter(c => c.jumlah >= 3).length)} note="Minimal 3 pesanan" icon={Repeat} />
            <StatCard label="Belum pernah memesan" value={String(data.filter(c => c.jumlah === 0).length)} note="Bisa dihubungi untuk promo" icon={UserPlus} />
          </div>
          <div className="tools">
            <label className="in" style={{ margin: 0 }}>
              <Search />
              <input aria-label="Cari pelanggan" placeholder="Cari nama atau nomor telepon" value={cari} onChange={e => setCari(e.target.value)} />
            </label>
          </div>
          <div className="card" style={{ padding: 8 }}>
            {tampil.length === 0 ? (
              <EmptyState icon={Search} title="Pelanggan tidak ditemukan" text="Periksa ejaan nama atau nomor telepon." />
            ) : (
              <DataTable
                heads={['Pelanggan', 'Telepon', 'Bergabung', 'Pesanan', 'Total belanja', 'Aksi']}
                rows={tampil.map(c => [
                  <Link className="who" to={`/pelanggan/${encodeURIComponent(c.nama)}`} style={{ color: 'inherit', textDecoration: 'none' }}><span className="av">{inisial(c.nama)}</span><b>{c.nama}</b></Link>,
                  c.hp, c.bergabung, c.jumlah, rupiah(c.belanja),
                  <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    {c.jumlah > 0
                      ? <Link className="btn sm" to={`/pesanan?cari=${encodeURIComponent(c.nama)}`}>Lihat pesanan</Link>
                      : <span style={{ color: 'var(--mu)' }}>Belum ada</span>}
                    <button className="btn sm" onClick={() => setForm({ awal: pelanggan.find(x => x.nama === c.nama) })} aria-label={`Ubah data ${c.nama}`}><Pencil />Ubah</button>
                  </span>,
                ])}
                right={[3, 4]}
              />
            )}
          </div>
        </>
      )}
      <PelangganModal open={form !== null} awal={form?.awal} onClose={() => setForm(null)} />
    </>
  )
}
