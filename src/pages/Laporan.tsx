import { useState } from 'react'
import { Download, Percent, TrendingDown, TrendingUp, Wallet } from 'lucide-react'
import { bulanLaporan, rincian } from '../data'
import { DataTable, PageHeader, SkeletonCards, SkeletonTable, StatCard } from '../components/ui'
import { useStore } from '../store'
import { eksporCsv, rupiah, useLoading } from '../utils'

const persen = (a: number, b: number) => `${((a / b) * 100).toLocaleString('id-ID', { maximumFractionDigits: 1 })}%`
const selisih = (n: number, lama?: number) => {
  if (!lama) return 'Bulan pertama dalam laporan'
  const d = ((n - lama) / lama) * 100
  return <><span className={d >= 0 ? 'up' : 'dn'}>{d >= 0 ? '+' : ''}{d.toLocaleString('id-ID', { maximumFractionDigits: 0 })}%</span> dari bulan lalu</>
}

export default function Laporan() {
  const { toast } = useStore()
  const loading = useLoading()
  const [kode, setKode] = useState(bulanLaporan[bulanLaporan.length - 1].kode)

  const i = bulanLaporan.findIndex(b => b.kode === kode)
  const b = bulanLaporan[i]
  const lalu = bulanLaporan[i - 1] as (typeof bulanLaporan)[number] | undefined
  const laba = b.pemasukan - b.pengeluaran
  const masuk = rincian(b.pemasukan, 'masuk')
  const keluar = rincian(b.pengeluaran, 'keluar')

  function ekspor() {
    eksporCsv(`laporan-keuangan-${b.kode}.csv`, [
      ['Laporan keuangan AMANAH Laundry'], [],
      ['Ringkasan laba rugi per bulan'],
      ['Bulan', 'Pemasukan (Rp)', 'Pengeluaran (Rp)', 'Laba/rugi (Rp)'],
      ...bulanLaporan.map(x => [x.label, x.pemasukan, x.pengeluaran, x.pemasukan - x.pengeluaran]), [],
      [`Pemasukan ${b.label}`], ['Kategori', 'Jumlah (Rp)'], ...masuk, ['Total', b.pemasukan], [],
      [`Pengeluaran ${b.label}`], ['Kategori', 'Jumlah (Rp)'], ...keluar, ['Total', b.pengeluaran],
    ])
    toast(`Laporan ${b.label} diekspor`)
  }

  return (
    <>
      <PageHeader title="Laporan keuangan" sub="Ringkasan laba rugi dan rincian pemasukan serta pengeluaran per bulan.">
        <button className="btn pr" onClick={ekspor}><Download />Ekspor laporan</button>
      </PageHeader>
      <div className="tools">
        {bulanLaporan.map(x => (
          <button key={x.kode} className={`chip ${x.kode === kode ? 'on' : ''}`} aria-pressed={x.kode === kode} onClick={() => setKode(x.kode)}>{x.label}</button>
        ))}
      </div>
      {loading ? <><SkeletonCards /><SkeletonTable /></> : (
        <>
          <div className="g g4 mb">
            <StatCard label="Pemasukan" value={rupiah(b.pemasukan)} note={selisih(b.pemasukan, lalu?.pemasukan)} icon={TrendingUp} />
            <StatCard label="Pengeluaran" value={rupiah(b.pengeluaran)} note={selisih(b.pengeluaran, lalu?.pengeluaran)} icon={TrendingDown} />
            <StatCard label={laba >= 0 ? 'Laba bersih' : 'Rugi bersih'} value={rupiah(laba)} note={selisih(laba, lalu && lalu.pemasukan - lalu.pengeluaran)} icon={Wallet} />
            <StatCard label="Margin laba" value={persen(laba, b.pemasukan)} note="Laba dibagi pemasukan" icon={Percent} />
          </div>
          <div className="card mb">
            <h2 style={{ marginBottom: 8 }}>Laba rugi per bulan</h2>
            <DataTable
              heads={['Bulan', 'Pemasukan', 'Pengeluaran', 'Laba (rugi)', 'Margin']}
              rows={bulanLaporan.map(x => {
                const l = x.pemasukan - x.pengeluaran
                return [x.kode === kode ? <b>{x.label}</b> : x.label, rupiah(x.pemasukan), rupiah(x.pengeluaran), <b className={l >= 0 ? 'up' : 'dn'}>{rupiah(l)}</b>, persen(l, x.pemasukan)]
              })}
              right={[1, 2, 3, 4]}
            />
          </div>
          <div className="g g2">
            <div className="card">
              <h2 style={{ marginBottom: 8 }}>Pemasukan {b.label}</h2>
              <DataTable heads={['Kategori', 'Jumlah', 'Porsi']} right={[1, 2]}
                rows={[...masuk.map(([n, v]) => [n, rupiah(v), persen(v, b.pemasukan)]), [<b>Total</b>, <b>{rupiah(b.pemasukan)}</b>, <b>100%</b>]]} />
            </div>
            <div className="card">
              <h2 style={{ marginBottom: 8 }}>Pengeluaran {b.label}</h2>
              <DataTable heads={['Kategori', 'Jumlah', 'Porsi']} right={[1, 2]}
                rows={[...keluar.map(([n, v]) => [n, rupiah(v), persen(v, b.pengeluaran)]), [<b>Total</b>, <b>{rupiah(b.pengeluaran)}</b>, <b>100%</b>]]} />
            </div>
          </div>
        </>
      )}
    </>
  )
}
