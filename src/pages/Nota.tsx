import { useState } from 'react'
import { Download, Printer } from 'lucide-react'
import { orders } from '../data'
import { Badge, DataTable, Logo, PageHeader } from '../components/ui'

export default function Nota({ own = false }: { own?: boolean }) {
  const [selectedId, setSelectedId] = useState(orders[0].id)
  const selected = orders.find(o => o.id === selectedId) ?? orders[0]

  return (
    <>
      <PageHeader title="Nota pelanggan" sub={own ? 'Nota digital pesanan Anda, bisa dibuka kapan saja.' : 'Nota dapat dibagikan dan dibuka langsung oleh pelanggan.'}>
        <button className="btn" onClick={() => window.print()}><Download />Unduh PDF</button>
        <button className="btn pr" onClick={() => window.print()}><Printer />Cetak nota</button>
      </PageHeader>
      <div className="g" style={{ gridTemplateColumns: 'minmax(0,1fr) minmax(0,1.4fr)', alignItems: 'start' }}>
        <div className="nl">
          {orders.slice(0, 5).map((o) => (
            <div
              key={o.id}
              className={`ni ${o.id === selectedId ? 'on' : ''}`}
              onClick={() => setSelectedId(o.id)}
              style={{ cursor: 'pointer' }}
            >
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
            <div className="nr"><span>No. nota</span><b>{selected.id}</b></div>
            <div className="nr"><span>Tanggal masuk</span>{selected.tgl}</div>
            <div className="nr"><span>Pelanggan</span>{selected.nama}</div>
            <div className="nr"><span>Status pesanan</span><Badge s={selected.status} /></div>
          </div>
          <DataTable
            heads={['Layanan', 'Berat', 'Harga']}
            rows={[[selected.layanan, selected.berat, selected.total]]}
            right={[2]}
          />
          <div className="tot">
            <div className="nr"><span>Subtotal</span>{selected.total}</div>
            <div className="nr"><b>Total</b><b>{selected.total}</b></div>
          </div>
          <p style={{ textAlign: 'center', color: 'var(--mu)', fontSize: 12.5, marginTop: 18 }}>
            Terima kasih telah mempercayakan cucian Anda kepada kami.<br />Instagram @amanah.londry
          </p>
        </div>
      </div>
    </>
  )
}