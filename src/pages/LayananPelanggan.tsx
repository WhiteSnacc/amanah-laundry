import { Link } from 'react-router-dom'
import { Clock, Droplets, Shirt, Sparkles, Zap } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { EmptyState, PageHeader, SkeletonCards } from '../components/ui'
import { useStore } from '../store'
import { BERAT_PAKET, estimasiLabel, rupiah, satuanLabel, useLoading } from '../utils'

const ikon: Record<string, LucideIcon> = {
  'cuci-saja': Droplets,
  'cuci-kering-lipat': Shirt,
  'cuci-setrika-express-6-jam': Zap,
  'cuci-setrika-express-1-hari': Clock,
  setrika: Sparkles,
}

export default function LayananPelanggan() {
  const { layanan } = useStore()
  const loading = useLoading()
  return (
    <>
      <PageHeader title="Layanan dan harga" sub="Pilih layanan yang sesuai. Harga sudah termasuk deterjen dan pewangi." />
      {loading ? <SkeletonCards n={3} /> : layanan.length === 0 ? (
        <div className="card"><EmptyState icon={Shirt} title="Layanan belum tersedia" text="Daftar layanan sedang diperbarui. Silakan cek lagi nanti." /></div>
      ) : (
        <div className="g mb" style={{
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))',
          gridAutoRows: '1fr',
          gap: 16
        }}>
          {layanan.map(l => {
            const Ikon = ikon[l.id] ?? Shirt
            return (
              <div className="card svc" key={l.id} style={{
                display: 'flex',
                flexDirection: 'column',
                padding: 20,
                height: '100%'
              }}>
                <span className="ik"><Ikon /></span>
                <h2 style={{
                  fontSize: 15,
                  minHeight: 44,
                  lineHeight: 1.5
                }}>
                  {l.nama}
                </h2>
                <div className="sv">{rupiah(l.harga)}</div>
                <div className="sd" style={{ marginBottom: 12 }}>{satuanLabel(l)}</div>
                <span className="bd mu" style={{ alignSelf: 'flex-start', marginBottom: 16 }}>Selesai {estimasiLabel(l.jam)}</span>
                <Link className="btn pr" to={`/buat-pesanan?layanan=${l.id}`}>Pesan layanan ini</Link>
              </div>
            )
          })}
        </div>
      )}
      <p style={{ color: 'var(--mu)' }}>Untuk harga paket {BERAT_PAKET} kg, kelebihan berat dihitung sebagai paket berikutnya.</p>
    </>
  )
}
