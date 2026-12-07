import { jsPDF } from 'jspdf'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Download, Printer, Receipt, ShoppingBag } from 'lucide-react'
import { Badge, DataTable, EmptyState, Logo, PageHeader } from '../components/ui'
import { useStore } from '../store'
import { kg, rupiah } from '../utils'

export default function Nota({ own = false }: { own?: boolean }) {
  const { orders, profil } = useStore()
  const [params] = useSearchParams()
  const daftar = own
  ? orders.filter(o => o.nama === profil.nama)
  : orders
  const [selectedId, setSelectedId] = useState(params.get('id') ?? daftar[0]?.id)
  const selected = orders.find(o => o.id === selectedId && (!own || o.nama === profil.nama)) ?? daftar[0]

  if (!selected) {
    return (
      <>
        <PageHeader title="Nota pelanggan" sub="Nota digital pesanan Anda, bisa dibuka kapan saja." />
        <div className="card">
          <EmptyState icon={Receipt} title="Belum ada nota" text="Nota dibuat otomatis setelah Anda membuat pesanan.">
            {own && <Link className="btn pr" to="/buat-pesanan"><ShoppingBag />Buat pesanan pertama</Link>}
          </EmptyState>
        </div>
      </>
    )
  }


const unduhPDF = () => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a5',
  })

  const tengah = 74

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(20)
  doc.setTextColor(128, 0, 40)
  doc.text('AMANAH Laundry', tengah, 20, {
    align: 'center',
  })

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(100, 100, 100)
  doc.text('Buka setiap hari, 08.00-21.30 WIB', tengah, 27, {
    align: 'center',
  })

  doc.setDrawColor(128, 0, 40)
  doc.line(12, 33, 136, 33)

  doc.setFontSize(11)
  doc.setTextColor(40, 40, 40)

  const baris = [
    ['No. nota', selected.id],
    ['Tanggal masuk', selected.tgl],
    ['Pelanggan', selected.nama],
    ['Status pesanan', selected.status],
    ['Status pembayaran', selected.statusPembayaran ?? 'Belum Bayar'],
  ]

  let y = 44

  baris.forEach(([label, nilai]) => {
    doc.text(label, 15, y)
    doc.text(String(nilai), 135, y, {
      align: 'right',
    })
    y += 9
  })

  doc.line(12, y, 136, y)
  y += 10

  doc.setFont('helvetica', 'bold')
  doc.text('Layanan', 15, y)
  doc.text('Berat', 75, y)
  doc.text('Harga', 135, y, {
    align: 'right',
  })

  y += 8

  doc.setFont('helvetica', 'normal')
  doc.text(selected.layanan, 15, y)
  doc.text(kg(selected.berat), 75, y)
  doc.text(rupiah(selected.total), 135, y, {
    align: 'right',
  })

  y += 12
  doc.line(12, y, 136, y)
  y += 10

  doc.text('Subtotal', 15, y)
  doc.text(rupiah(selected.total), 135, y, {
    align: 'right',
  })

  y += 10

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(13)
  doc.setTextColor(128, 0, 40)

  doc.text('TOTAL', 15, y)
  doc.text(rupiah(selected.total), 135, y, {
    align: 'right',
  })

  y += 20

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(100, 100, 100)

  doc.text(
    'Terima kasih telah mempercayakan cucian Anda kepada kami.',
    tengah,
    y,
    { align: 'center', maxWidth: 120 }
  )

  doc.text('Instagram @amanah.londry', tengah, y + 12, {
    align: 'center',
  })

  doc.save(`Nota-${selected.id}.pdf`)
}


  return (
    <>
      <PageHeader title="Nota pelanggan" sub={own ? 'Nota digital pesanan Anda, bisa dibuka kapan saja.' : 'Nota dapat dibagikan dan dibuka langsung oleh pelanggan.'}>
        <button className="btn" onClick={unduhPDF}><Download />Unduh PDF</button>
        <button className="btn pr" onClick={() => window.print()}><Printer />Cetak nota</button>
      </PageHeader>
      <div className="g gn">
        <div className="nl">
          {daftar.map((o) => (
            <button key={o.id} className={`ni ${o.id === selected.id ? 'on' : ''}`} aria-pressed={o.id === selected.id} onClick={() => setSelectedId(o.id)}>
              <div><b>{o.id}</b><small>{own ? o.layanan : o.nama} · {o.tgl}</small></div>
              <b>{rupiah(o.total)}</b>
            </button>
          ))}
        </div>
        <div className="card nota">
          <div className="nh">
            <Logo />
            <div><div className="nt">AMANAH Laundry</div><small style={{ color: 'var(--mu)' }}>Buka setiap hari, 08.00–21.30 WIB</small></div>
          </div>
          <div style={{ padding: '14px 0' }}>
            <div className="nr"><span>No. nota</span><b>{selected.id}</b></div>
            <div className="nr"><span>Tanggal masuk</span>{selected.tgl}</div>
            <div className="nr"><span>Pelanggan</span>{selected.nama}</div>
            <div className="nr"><span>Status pesanan</span><Badge s={selected.status} /></div>
            <div className="nr"><span>Status pembayaran</span><Badge s={selected.statusPembayaran ?? 'Belum Bayar'} /></div>
          </div>
          <DataTable compact heads={['Layanan', 'Berat', 'Harga']} rows={[[selected.layanan, kg(selected.berat), rupiah(selected.total)]]} right={[2]} />
          <div className="tot">
            <div className="nr"><span>Subtotal</span>{rupiah(selected.total)}</div>
            <div className="nr"><b>Total</b><b>{rupiah(selected.total)}</b></div>
          </div>
          <p style={{ textAlign: 'center', color: 'var(--mu)', fontSize: 12.5, marginTop: 18 }}>
            Terima kasih telah mempercayakan cucian Anda kepada kami.<br />Instagram @amanah.londry
          </p>
        </div>
      </div>
    </>
  )
}
