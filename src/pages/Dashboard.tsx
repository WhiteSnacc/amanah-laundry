import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  Banknote,
  Clock,
  Gauge,
  PackageCheck,
  Plus,
  Shirt,
  WashingMachine,
} from 'lucide-react'
import {
  getKapasitasHarian,
  getStoredOrders,
  pendapatanHarian,
  saveKapasitasHarian,
  saveStoredOrders,
  type Order,
} from '../data'
import {
  BarChart,
  DataTable,
  OrderModal,
  PageHeader,
  SlaBadge,
  StatCard,
  orderCells,
  rupiah,
  type PesananBaru,
} from '../components/ui'
import { cekStatusSla, hitungBebanAktif } from '../utils/slaCalculator'

export default function Dashboard() {
  const [modal, setModal] = useState(false)
  const [daftar, setDaftar] = useState<Order[]>(() => getStoredOrders())
  const [kapasitas, setKapasitas] = useState<number>(() => getKapasitasHarian())

  useEffect(() => {
    const sync = () => {
      setDaftar(getStoredOrders())
      setKapasitas(getKapasitasHarian())
    }
    window.addEventListener('amanah-data-updated', sync)
    return () => window.removeEventListener('amanah-data-updated', sync)
  }, [])

  const beban = hitungBebanAktif(daftar, kapasitas)

  const jmlDiterima = daftar.filter((o) => o.status === 'Diterima').length
  const jmlDiproses = daftar.filter((o) => o.status === 'Diproses').length
  const jmlSiap = daftar.filter((o) => o.status === 'Siap Diambil').length
  const totalAktifBar = Math.max(1, jmlDiterima + jmlDiproses + jmlSiap)

  const prioritasSla = daftar
    .map((o) => ({ order: o, sla: cekStatusSla(o) }))
    .filter((item) => item.sla.status === 'Terlambat' || item.sla.status === 'Mepet Deadline')

  const warnaMeter =
    beban.level === 'Overload'
      ? '#d92d20'
      : beban.level === 'Padat'
        ? '#f79009'
        : 'var(--ok)'

  function ubahKapasitas(nilaiBaru: number) {
    const aman = Math.max(5, nilaiBaru)
    setKapasitas(aman)
    saveKapasitasHarian(aman)
  }

  function tambahDariDashboard(p: PesananBaru) {
    const terakhir = Math.max(0, ...daftar.map((o) => parseInt(o.id.replace(/\D/g, ''), 10)))
    const baru: Order = {
      id: `AL-${String(terakhir + 1).padStart(4, '0')}`,
      nama: p.nama,
      layanan: p.layanan,
      berat: `${String(p.berat).replace('.', ',')} kg`,
      total: rupiah(p.total),
      status: 'Diterima',
      tgl: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
      estimasiSelesai: p.estimasiSelesai,
      deadlineIso: p.deadlineIso,
      catatanSla: p.catatanSla,
    }
    const terbaru = [baru, ...daftar]
    setDaftar(terbaru)
    saveStoredOrders(terbaru)
    setModal(false)
  }

  return (
    <>
      <PageHeader title="Dashboard" sub="Ringkasan operasional dan pemantauan SLA beban kerja AMANAH Laundry.">
        <button className="btn pr" onClick={() => setModal(true)}><Plus />Pesanan baru</button>
      </PageHeader>

      <div className="g g4 mb">
        <StatCard
          label="Total pesanan tercatat"
          value={String(daftar.length)}
          note={<><span className="up">{jmlDiterima} baru</span> menunggu masuk mesin</>}
          icon={Shirt}
        />
        <StatCard
          label="Sedang diproses"
          value={String(jmlDiproses)}
          note={`${beban.totalKgAktif} kg total antrean aktif`}
          icon={WashingMachine}
        />
        <StatCard
          label="Siap diambil"
          value={String(jmlSiap)}
          note={`${prioritasSla.length} pesanan butuh prioritas SLA`}
          icon={PackageCheck}
        />
        <StatCard
          label="Pendapatan hari ini"
          value="Rp1,24 jt"
          note={<><span className="up">+12%</span> dari rata-rata</>}
          icon={Banknote}
        />
      </div>

      {/* Panel Fitur Baru: Monitor Beban Kerja & SLA Dinamis */}
      <div className="card mb">
        <div className="ch">
          <div>
            <h2 style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <Gauge size={18} />
              Monitor Beban Kerja Mesin & SLA Otomatis
            </h2>
            <small>Menyesuaikan estimasi waktu selesai pesanan baru secara dinamis berdasarkan kapasitas harian</small>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 13, color: 'var(--mu)' }}>Kapasitas/hari:</span>
            <button className="btn" style={{ padding: '4px 10px' }} onClick={() => ubahKapasitas(kapasitas - 5)}>-5</button>
            <b style={{ minWidth: 54, textAlign: 'center' }}>{kapasitas} kg</b>
            <button className="btn" style={{ padding: '4px 10px' }} onClick={() => ubahKapasitas(kapasitas + 5)}>+5</button>
          </div>
        </div>

        <div style={{ marginBottom: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
            <span>
              Antrean aktif saat ini: <b>{beban.totalKgAktif} kg</b> dari kapasitas <b>{beban.kapasitasHarian} kg/hari</b> ({beban.jumlahPesananAktif} pesanan)
            </span>
            <b style={{ color: warnaMeter }}>
              {beban.level} ({beban.persentase}%)
            </b>
          </div>
          <div style={{ height: 10, background: '#eaecf0', borderRadius: 999, overflow: 'hidden' }}>
            <div
              style={{
                width: `${Math.min(100, beban.persentase)}%`,
                height: '100%',
                background: warnaMeter,
                transition: 'width 0.3s ease',
              }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, fontSize: 13, color: 'var(--mu)' }}>
          <span>
            {beban.level === 'Normal' && 'Kapasitas longgar. Pesanan baru diproses sesuai durasi standar tanpa penundaan.'}
            {beban.level === 'Padat' && `Antrean mulai padat. Pesanan baru otomatis mendapat penyesuaian +${beban.tambahanJamReguler} jam (reguler) / +${beban.tambahanJamExpress} jam (express).`}
            {beban.level === 'Overload' && `Mesin overload! Pesanan baru otomatis mundur +${beban.tambahanJamReguler} jam (reguler) / +${beban.tambahanJamExpress} jam (express) agar tidak meleset dari janji.`}
          </span>
          {prioritasSla.length > 0 && (
            <span style={{ color: '#b42318', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <AlertTriangle size={14} /> {prioritasSla.length} cucian mendekati/lewat batas waktu
            </span>
          )}
        </div>

        {prioritasSla.length > 0 && (
          <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #eaecf0', display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--mu)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Clock size={13} /> Wajib diprioritaskan:
            </span>
            {prioritasSla.map(({ order, sla }) => (
              <div
                key={order.id}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '4px 10px',
                  borderRadius: 8,
                  background: '#f9fafb',
                  border: '1px solid #eaecf0',
                  fontSize: 12,
                }}
              >
                <b>{order.id}</b>
                <span>{order.nama} ({order.berat})</span>
                <SlaBadge status={sla.status} keterangan={sla.keterangan} />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="g g21 mb">
        <div className="card">
          <div className="ch"><div><h2>Pendapatan 7 hari terakhir</h2><small>Dalam ratusan ribu rupiah</small></div><span className="bd">Minggu ini</span></div>
          <BarChart data={pendapatanHarian} />
        </div>
        <div className="card">
          <h2 style={{ marginBottom: 14 }}>Status pesanan aktif</h2>
          <div className="sp">
            <i style={{ width: `${(jmlDiterima / totalAktifBar) * 100}%`, background: 'var(--a)', opacity: 0.5 }} />
            <i style={{ width: `${(jmlDiproses / totalAktifBar) * 100}%`, background: 'var(--p)' }} />
            <i style={{ width: `${(jmlSiap / totalAktifBar) * 100}%`, background: 'var(--ok)' }} />
          </div>
          <div className="row"><span>Diterima</span><b>{jmlDiterima}</b></div>
          <div className="row"><span>Diproses</span><b>{jmlDiproses}</b></div>
          <div className="row"><span>Siap diambil</span><b>{jmlSiap}</b></div>
        </div>
      </div>

      <div className="card">
        <div className="ch"><h2>Pesanan terbaru</h2><Link className="btn" to="/pesanan">Lihat semua</Link></div>
        <DataTable
          heads={['No.', 'Pelanggan', 'Layanan', 'Berat', 'Total', 'Status', 'Target Selesai']}
          rows={daftar.slice(0, 5).map((o) => [...orderCells(o), o.estimasiSelesai ?? o.tgl])}
          right={[4]}
        />
      </div>
      <OrderModal open={modal} onClose={() => setModal(false)} onSave={tambahDariDashboard} />
    </>
  )
}