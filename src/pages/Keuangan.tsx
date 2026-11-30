import { Download, Plus, TrendingDown, TrendingUp, Wallet } from 'lucide-react'
import { arusKas } from '../data'
import { BarChart, DataTable, PageHeader, StatCard } from '../components/ui'

const transaksi = [
  ['30 Nov', 'Pembayaran AL-0412', 'Pemasukan', '+Rp67.500', true],
  ['30 Nov', 'Deterjen dan pewangi', 'Bahan baku', '−Rp340.000', false],
  ['29 Nov', 'Pembayaran AL-0409', 'Pemasukan', '+Rp25.000', true],
  ['28 Nov', 'Listrik dan air', 'Operasional', '−Rp820.000', false],
  ['28 Nov', 'Pembayaran AL-0407', 'Pemasukan', '+Rp30.000', true],
] as const

export default function Keuangan() {
  return (
    <>
      <PageHeader title="Keuangan" sub="Arus kas dan laporan keuangan usaha, Juni–November 2026.">
        <button className="btn"><Download />Ekspor laporan</button>
        <button className="btn pr"><Plus />Catat transaksi</button>
      </PageHeader>
      <div className="g g3 mb">
        <StatCard label="Pemasukan November" value="Rp11,4 jt" note={<><span className="up">+16%</span> dari Oktober</>} icon={TrendingUp} />
        <StatCard label="Pengeluaran November" value="Rp5,3 jt" note={<><span className="dn">+15%</span> dari Oktober</>} icon={TrendingDown} />
        <StatCard label="Laba bersih" value="Rp6,1 jt" note="Margin 53,5%" icon={Wallet} />
      </div>
      <div className="card mb">
        <div className="ch">
          <div><h2>Arus kas 6 bulan</h2><small>Pemasukan dan pengeluaran, dalam juta rupiah</small></div>
          <div style={{ display: 'flex', gap: 14, fontSize: 12.5, color: 'var(--mu)' }}>
            <span><b style={{ color: 'var(--p)' }}>■</b> Pemasukan</span>
            <span><b style={{ color: 'var(--a)' }}>■</b> Pengeluaran</span>
          </div>
        </div>
        <BarChart data={arusKas} all />
      </div>
      <div className="card">
        <h2 style={{ marginBottom: 8 }}>Transaksi terakhir</h2>
        <DataTable
          heads={['Tanggal', 'Keterangan', 'Kategori', 'Jumlah']}
          rows={transaksi.map(([tgl, ket, kat, jml, masuk]) => [tgl, ket, kat, <b className={masuk ? 'up' : 'dn'}>{jml}</b>])}
          right={[3]}
        />
      </div>
    </>
  )
}