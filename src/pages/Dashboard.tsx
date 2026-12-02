import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Banknote, PackageCheck, Plus, Shirt, WashingMachine } from 'lucide-react'
import { pendapatanHarian } from '../data'
import { BarChart, DataTable, OrderModal, PageHeader, SkeletonCards, SkeletonTable, StatCard, orderCells } from '../components/ui'
import { useStore } from '../store'
import { useLoading } from '../utils'

export default function Dashboard() {
  const { orders } = useStore()
  const loading = useLoading()
  const [modal, setModal] = useState(false)
  return (
    <>
      <PageHeader title="Dashboard" sub="Ringkasan operasional AMANAH Laundry hari ini, Senin 30 November 2026.">
        <button className="btn pr" onClick={() => setModal(true)}><Plus />Pesanan baru</button>
      </PageHeader>
      {loading ? <><SkeletonCards /><SkeletonTable /></> : (
        <>
          <div className="g g4 mb">
            <StatCard label="Pesanan hari ini" value="18" note={<><span className="up">+4</span> dari kemarin</>} icon={Shirt} />
            <StatCard label="Sedang diproses" value="11" note="6 selesai sebelum 17.00" icon={WashingMachine} />
            <StatCard label="Siap diambil" value="7" note="2 menunggu lebih dari 3 hari" icon={PackageCheck} />
            <StatCard label="Pendapatan hari ini" value="Rp1,24 jt" note={<><span className="up">+12%</span> dari rata-rata</>} icon={Banknote} />
          </div>
          <div className="g g21 mb">
            <div className="card">
              <div className="ch"><div><h2>Pendapatan 7 hari terakhir</h2><small>Dalam ratusan ribu rupiah</small></div><span className="bd">Minggu ini</span></div>
              <BarChart data={pendapatanHarian} />
            </div>
            <div className="card">
              <h2 style={{ marginBottom: 14 }}>Status pesanan aktif</h2>
              <div className="sp">
                <i style={{ width: '26%', background: 'var(--a)', opacity: 0.5 }} />
                <i style={{ width: '44%', background: 'var(--p)' }} />
                <i style={{ width: '30%', background: 'var(--ok)' }} />
              </div>
              <div className="row"><span>Diterima</span><b>5</b></div>
              <div className="row"><span>Diproses</span><b>11</b></div>
              <div className="row"><span>Siap diambil</span><b>7</b></div>
            </div>
          </div>
          <div className="card">
            <div className="ch"><h2>Pesanan terbaru</h2><Link className="btn" to="/pesanan">Lihat semua</Link></div>
            <DataTable heads={['No.', 'Pelanggan', 'Layanan', 'Berat', 'Total', 'Status']} rows={orders.slice(0, 5).map(orderCells)} right={[4]} />
          </div>
        </>
      )}
      <OrderModal open={modal} onClose={() => setModal(false)} />
    </>
  )
}
