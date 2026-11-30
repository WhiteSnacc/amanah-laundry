import { Download, Printer } from 'lucide-react'
import { orders } from '../data'
import { Badge, DataTable, Logo, PageHeader } from '../components/ui'

export default function Nota({ own = false }: { own?: boolean }) {
  return (
    <>
      <PageHeader title="Nota pelanggan" sub={own ? 'Nota digital pesanan Anda, bisa dibuka kapan saja.' : 'Nota dapat dibagikan dan dibuka langsung oleh pelanggan.'}>
        <button className="btn"><Download />Unduh PDF</button>
        <button className="btn pr" onClick={() => window.print()}><Printer />Cetak nota</button>
      </PageHeader>
      <div className="g" style={{ gridTemplateColumns: 'minmax(0,1fr) minmax(0,1.4fr)', alignItems: 'start' }}>
        <div className="nl">
          {orders.slice(0, 5).map((o, i) => (
            <div key={o.id} className={`ni ${i ? '' : 'on'}`}>
              <div><b>{o.id}</b><small>{own ? o.layanan : o.nama} · {o.tgl}</small></div>
              <b>{o.total}</b>
            </div>
          ))}
        </div>
        <div className="card nota">
          <div className="nh">
            <Logo />
            <div><div className="nt">AMANAH Laundry</div><small style={{ color: 'var(--mu)' }}>Buka setiap hari, 08.00–21.30 WIB</small></div>
          </div>
          <div style={{ padding: '14px 0' }}>
            <div className="nr"><span>No. nota</span><b>AL-0412</b></div>
            <div className="nr"><span>Tanggal masuk</span>30 Nov 2026</div>
            <div className="nr"><span>Pelanggan</span>Siti Rahma</div>
            <div className="nr"><span>Estimasi selesai</span>2 Des 2026</div>
          </div>
          <DataTable
            heads={['Layanan', 'Berat', 'Harga']}
            rows={[['Cuci Kering Lipat', '4,5 kg', 'Rp22.500'], ['Cuci Setrika Express 6 jam', '1,5 kg', 'Rp22.500'], ['Pewangi', '–', 'Rp5.000'], ['Cuci Saja', '–', 'Rp17.500']]}
            right={[2]}
          />
          <div className="tot">
            <div className="nr"><span>Subtotal</span>Rp67.500</div>
            <div className="nr"><span>Status pembayaran</span><Badge s="Lunas" /></div>
            <div className="nr"><b>Total</b><b>Rp67.500</b></div>
          </div>
          <p style={{ textAlign: 'center', color: 'var(--mu)', fontSize: 12.5, marginTop: 18 }}>
            Terima kasih telah mempercayakan cucian Anda kepada kami.<br />Instagram @amanah.londry
          </p>
        </div>
      </div>
    </>
  )
}