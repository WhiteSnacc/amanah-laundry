import { useState } from 'react'
import { Download, Plus, TrendingDown, TrendingUp, Wallet } from 'lucide-react'
import { arusKas, transaksiAwal } from '../data'
import { BarChart, DataTable, PageHeader, Pagination, SkeletonCards, SkeletonTable, StatCard } from '../components/ui'
import { useStore } from '../store'
import { eksporCsv, rupiah, useLoading } from '../utils'

const UKURAN = 5

export default function Keuangan() {
  const { toast } = useStore()
  const loading = useLoading()
  const [hal, setHal] = useState(1)
  const baris = transaksiAwal.slice((hal - 1) * UKURAN, hal * UKURAN)

  function ekspor() {
    eksporCsv('transaksi-keuangan.csv', [['Tanggal', 'Keterangan', 'Kategori', 'Jumlah (Rp)'], ...transaksiAwal.map(t => [t.tgl, t.ket, t.kategori, t.jumlah])])
    toast('Transaksi diekspor ke transaksi-keuangan.csv')
  }

  return (
    <>
      <PageHeader title="Keuangan" sub="Arus kas dan transaksi usaha, Juni–November 2026.">
        <button className="btn" onClick={ekspor}><Download />Ekspor transaksi</button>
        <button className="btn pr"><Plus />Catat transaksi</button>
      </PageHeader>
      {loading ? <><SkeletonCards n={3} /><SkeletonTable /></> : (
        <>
          <div className="g g3 mb">
            <StatCard label="Pemasukan November" value="Rp11,4 jt" note={<><span className="up">+16%</span> dari Oktober</>} icon={TrendingUp} />
            <StatCard label="Pengeluaran November" value="Rp5,3 jt" note={<><span className="dn">+15%</span> dari Oktober</>} icon={TrendingDown} />
            <StatCard label="Laba bersih" value="Rp6,1 jt" note="Margin 53,5%" icon={Wallet} />
          </div>
          <div className="card mb">
            <div className="ch">
              <div><h2>Arus kas 6 bulan</h2><small>Arahkan kursor ke batang untuk melihat nilainya</small></div>
              <div style={{ display: 'flex', gap: 14, fontSize: 12.5, color: 'var(--mu)' }}>
                <span><b style={{ color: 'var(--p)' }}>■</b> Pemasukan</span>
                <span><b style={{ color: 'var(--a)' }}>■</b> Pengeluaran</span>
              </div>
            </div>
            <BarChart data={arusKas} all />
          </div>
          <div className="card">
            <h2 style={{ marginBottom: 8 }}>Riwayat transaksi</h2>
            <DataTable
              heads={['Tanggal', 'Keterangan', 'Kategori', 'Jumlah']}
              rows={baris.map(t => [t.tgl, t.ket, t.kategori, <b className={t.jumlah > 0 ? 'up' : 'dn'}>{t.jumlah > 0 ? '+' : ''}{rupiah(t.jumlah)}</b>])}
              right={[3]}
            />
            <Pagination page={hal} total={transaksiAwal.length} size={UKURAN} onChange={setHal} />
          </div>
        </>
      )}
    </>
  )
}
