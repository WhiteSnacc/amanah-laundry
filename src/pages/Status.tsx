import { Badge, DataTable, PageHeader, Stepper } from '../components/ui'

export default function Status() {
  return (
    <>
      <PageHeader title="Status dan riwayat" sub="Pantau cucian Anda dari diterima sampai diambil." />
      <div className="card mb">
        <div className="ch">
          <div><h2>AL-0412 · Cuci Kering Lipat</h2><small>Masuk 30 Nov 2026 · 4,5 kg</small></div>
          <Badge s="Diproses" />
        </div>
        <Stepper current={1} />
      </div>
      <div className="card">
        <h2 style={{ marginBottom: 8 }}>Riwayat pesanan</h2>
        <DataTable
          heads={['No.', 'Layanan', 'Berat', 'Total', 'Status', 'Tanggal']}
          rows={[
            ['AL-0412', 'Cuci Kering Lipat', '4,5 kg', 'Rp67.500', <Badge s="Diproses" />, '30 Nov'],
            ['AL-0371', 'Cuci Kering Lipat', '5 kg', 'Rp25.000', <Badge s="Diambil" />, '14 Nov'],
            ['AL-0334', 'Setrika per kg', '3 kg', 'Rp15.000', <Badge s="Diambil" />, '2 Nov'],
            ['AL-0298', 'Cuci Setrika Express', '2 kg', 'Rp30.000', <Badge s="Diambil" />, '19 Okt'],
          ].map(([id, ...r]) => [<span className="id">{id}</span>, ...r])}
          right={[3]}
        />
      </div>
    </>
  )
}