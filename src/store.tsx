/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { CircleAlert, CircleCheck } from 'lucide-react'
import { layananAwal, orderAwal, pelangganAwal, profilAwal, type Layanan, type Order, type Pelanggan, type Profil } from './data'
import { tglPendek } from './utils'
import { deleteOrder, getOrders, insertOrder, patchOrder } from './services/orderService'
import { deleteService, getServices, upsertService, getCustomers, insertCustomer, updateCustomerByName } from './services/serviceCatalog'

type Tone = 'ok' | 'er'
type PesananBaru = Pick<Order, 'nama' | 'layanan' | 'berat' | 'total'> & Partial<Pick<Order, 'hp' | 'estimasi' | 'jadwal' | 'catatan'>>

interface Store {
  orders: Order[]
  layanan: Layanan[]
  pelanggan: Pelanggan[]
  profil: Profil
  tambahPesanan: (p: PesananBaru) => Order
  ubahPesanan: (id: string, patch: Partial<Order>) => void
  hapusPesanan: (id: string) => void
  simpanLayanan: (l: Omit<Layanan, 'id'> & { id?: string }) => void
  hapusLayanan: (id: string) => void
  simpanProfil: (p: Profil) => void
  simpanPelanggan: (lama: string | null, p: Pelanggan) => void
  toast: (msg: string, tone?: Tone) => void
}

const Ctx = createContext<Store | null>(null)

export function useStore() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useStore harus dipakai di dalam StoreProvider')
  return c
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'layanan'

export function StoreProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>(orderAwal)
  const [layanan, setLayanan] = useState<Layanan[]>(layananAwal)
  const [pelanggan, setPelanggan] = useState<Pelanggan[]>(pelangganAwal)
  const [profil, setProfil] = useState<Profil>(profilAwal)
  const [toasts, setToasts] = useState<{ id: number; msg: string; tone: Tone }[]>([])

  const toast = useCallback((msg: string, tone: Tone = 'ok') => {
    const id = Date.now() + Math.random()
    setToasts(t => [...t.slice(-2), { id, msg, tone }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500)
  }, [])

  useEffect(() => {
    Promise.all([getOrders(), getServices(), getCustomers()])
      .then(([dbOrders, dbServices, dbCustomers]) => {
        if (dbOrders.length) setOrders(dbOrders)
        if (dbServices.length) setLayanan(dbServices)
        if (dbCustomers.length) setPelanggan(dbCustomers)
      })
      .catch(err => console.error('Gagal memuat data Supabase:', err))
  }, [])

  const tambahPesanan: Store['tambahPesanan'] = p => {
    const ada = pelanggan.find(c => c.nama.toLowerCase() === p.nama.trim().toLowerCase())
    const nama = ada?.nama ?? p.nama.trim()
    const n = Math.max(0, ...orders.map(o => parseInt(o.id.replace(/\D/g, ''), 10))) + 1
    const baru: Order = {
      ...p,
      nama,
      hp: p.hp ?? ada?.hp ?? '-',
      id: `AL-${String(n).padStart(4, '0')}`,
      status: 'Diterima',
      tgl: tglPendek(),
      statusPembayaran: 'Belum Bayar',
    }

    setOrders(o => [baru, ...o])
    insertOrder(baru).catch(() => toast('Gagal menyimpan pesanan ke server', 'er'))

    if (!ada) {
      const bergabung = new Date().toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })
      const custBaru = { nama, hp: baru.hp, alamat: '-', bergabung }
      setPelanggan(c => [...c, custBaru])
      insertCustomer(custBaru).catch(() => {})
    }
    return baru
  }

  const simpanLayanan: Store['simpanLayanan'] = l => {
    if (l.id) {
      const lama = layanan.find(x => x.id === l.id)
      const updated = { ...lama!, ...l, id: l.id }
      setLayanan(list => list.map(x => (x.id === l.id ? updated : x)))
      upsertService(updated).catch(() => toast('Gagal memperbarui layanan', 'er'))
      if (lama && lama.nama !== l.nama) setOrders(os => os.map(o => (o.layanan === lama.nama ? { ...o, layanan: l.nama } : o)))
      return
    }
    let id = slug(l.nama)
    while (layanan.some(x => x.id === id)) id += '-2'
    const baru: Layanan = { ...l, id }
    setLayanan(list => [...list, baru])
    upsertService(baru).catch(() => toast('Gagal menambah layanan', 'er'))
  }

  const simpanProfil = (baru: Profil) => {
    const lama = profil.nama
    setProfil(baru)
    setOrders(os => os.map(o => (o.nama === lama ? { ...o, nama: baru.nama, hp: baru.hp } : o)))
    setPelanggan(cs => cs.map(c => (c.nama === lama ? { ...c, nama: baru.nama, hp: baru.hp, alamat: baru.alamat || c.alamat } : c)))
  }

  const simpanPelanggan: Store['simpanPelanggan'] = (lama, baru) => {
    if (lama === null) {
      setPelanggan(cs => [...cs, baru])
      insertCustomer(baru).catch(() => toast('Gagal menyimpan pelanggan', 'er'))
      return
    }
    setPelanggan(cs => cs.map(c => (c.nama === lama ? baru : c)))
    updateCustomerByName(lama, baru).catch(() => toast('Gagal memperbarui pelanggan', 'er'))
    setOrders(os => os.map(o => (o.nama === lama ? { ...o, nama: baru.nama, hp: baru.hp } : o)))
  }

  const value: Store = {
    orders,
    layanan,
    pelanggan,
    profil,
    toast,
    tambahPesanan,
    simpanLayanan,
    simpanProfil,
    simpanPelanggan,
    ubahPesanan: (id, patch) => {
      setOrders(os => os.map(o => (o.id === id ? { ...o, ...patch } : o)))
      patchOrder(id, patch).catch(() => toast('Gagal memperbarui pesanan', 'er'))
    },
    hapusPesanan: id => {
      setOrders(os => os.filter(o => o.id !== id))
      deleteOrder(id).catch(() => toast('Gagal menghapus pesanan', 'er'))
    },
    hapusLayanan: id => {
      setLayanan(list => list.filter(x => x.id !== id))
      deleteService(id).catch(() => toast('Gagal menghapus layanan', 'er'))
    },
  }

  return (
    <Ctx.Provider value={value}>
      {children}
      <div className="tc" role="status" aria-live="polite">
        {toasts.map(t => (
          <div key={t.id} className={`ts ${t.tone}`}>{t.tone === 'ok' ? <CircleCheck /> : <CircleAlert />}{t.msg}</div>
        ))}
      </div>
    </Ctx.Provider>
  )
}