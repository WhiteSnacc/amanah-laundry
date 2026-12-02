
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

  // Tanggal otomatis
  const tanggalHariIni = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  // Perhitungan status pesanan
  const jumlahDiterima = orders.filter(o => o.status === 'Diterima').length
  const jumlahDiproses = orders.filter(o => o.status === 'Diproses').length
  const jumlahSiapDiambil = orders.filter(o => o.status === 'Siap Diambil').length

  const totalAktif = jumlahDiterima + jumlahDiproses + jumlahSiapDiambil

  // Perhitungan persentase grafik
  const persenDiterima = totalAktif ? (jumlahDiterima / totalAktif) * 100 : 0
  const persenDiproses = totalAktif ? (jumlahDiproses / totalAktif) * 100 : 0
  const persenSiapDiambil = totalAktif ? (jumlahSiapDiambil / totalAktif) * 100 : 0

  return (
    <>
      <PageHeader
        title="Dashboard"
        sub={`Ringkasan operasional AMANAH Laundry hari ini, ${tanggalHariIni}.`}
      >
        <button className="btn pr" onClick={() => setModal(true)}>
          <Plus />Pesanan baru
        </button>
      </PageHeader>

      {loading ? (
        <>
          <SkeletonCards />
          <SkeletonTable />
        </>
      ) : (
        <>
          <div className="g g4 mb">
            <StatCard label="Pesanan hari ini" value="18" note={<><span className="up">+4</span> dari kemarin</>} icon={Shirt} />
            <StatCard label="Sedang diproses" value="11" note="6 selesai sebelum 17.00" icon={WashingMachine} />
            <StatCard label="Siap diambil" value="7" note="2 menunggu lebih dari 3 hari" icon={PackageCheck} />
            <StatCard label="Pendapatan hari ini" value="Rp1,24 jt" note={<><span className="up">+12%</span> dari rata-rata</>} icon={Banknote} />
          </div>

          <div className="g g21 mb">
            <div className="card">
              <div className="ch">
                <div>
                  <h2>Pendapatan 7 hari terakhir</h2>
                  <small>Dalam ratusan ribu rupiah</small>
                </div>
                <span className="bd">Minggu ini</span>
              </div>
              <BarChart data={pendapatanHarian} />
            </div>

            <div className="card">
              <h2 style={{ marginBottom: 14 }}>Status pesanan aktif</h2>

              <div className="sp">
                <i style={{ width: `${persenDiterima}%`, background: 'var(--a)', opacity: 0.5 }} />
                <i style={{ width: `${persenDiproses}%`, background: 'var(--p)' }} />
                <i style={{ width: `${persenSiapDiambil}%`, background: 'var(--ok)' }} />
              </div>

              <div className="row">
                <span>Diterima</span>
                <b>{jumlahDiterima}</b>
              </div>

              <div className="row">
                <span>Diproses</span>
                <b>{jumlahDiproses}</b>
              </div>

              <div className="row">
                <span>Siap diambil</span>
                <b>{jumlahSiapDiambil}</b>
              </div>

              <div className="row">
                <span>Total pesanan aktif</span>
                <b>{totalAktif}</b>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="ch">
              <h2>Pesanan terbaru</h2>
              <Link className="btn" to="/pesanan">Lihat semua</Link>
            </div>
            <DataTable
              heads={['No.', 'Pelanggan', 'Layanan', 'Berat', 'Total', 'Status']}
              rows={orders.slice(0, 5).map(orderCells)}
              right={[4]}
            />
          </div>
        </>
      )}

      <OrderModal open={modal} onClose={() => setModal(false)} />
    </>
  )
}
