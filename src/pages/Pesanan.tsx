import { useState } from 'react'
import { Plus, Search } from 'lucide-react'
import { orders } from '../data'
import { DataTable, OrderModal, PageHeader, orderCells } from '../components/ui'

const filter = ['Semua', 'Diterima', 'Diproses', 'Siap Diambil', 'Diambil']

export default function Pesanan() {
  const [modal, setModal] = useState(false)
  return (
    <>
      <PageHeader title="Pesanan laundry" sub="Kelola seluruh pesanan masuk dan perbarui statusnya.">
        <button className="btn pr" onClick={() => setModal(true)}><Plus />Pesanan baru</button>
      </PageHeader>
      <div className="tools">
        <label className="in" style={{ margin: 0 }}><Search /><input placeholder="Cari nama atau nomor nota" /></label>
        {filter.map((f, i) => <button key={f} className={`chip ${i ? '' : 'on'}`}>{f}</button>)}
      </div>
      <div className="card" style={{ padding: 8 }}>
        <DataTable
          heads={['No.', 'Pelanggan', 'Layanan', 'Berat', 'Total', 'Status', 'Masuk', '']}
          rows={orders.map((o) => [...orderCells(o), o.tgl, <button className="btn" style={{ padding: '5px 10px' }}>Ubah status</button>])}
          right={[4]}
        />
      </div>
      <OrderModal open={modal} onClose={() => setModal(false)} />
    </>
  )
}