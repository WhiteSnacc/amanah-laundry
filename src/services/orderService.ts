import { supabase } from '../lib/supabase'
import type { Order, Status, StatusPembayaran, Transaksi } from '../data'

const mapOrder = (row: any): Order => ({
  id: row.id,
  nama: row.nama,
  hp: row.hp,
  layanan: row.layanan,
  berat: Number(row.berat),
  total: Number(row.total),
  status: row.status as Status,
  tgl: row.tgl,
  estimasi: row.estimasi ?? undefined,
  jadwal: row.jadwal ?? undefined,
  catatan: row.catatan ?? undefined,
  statusPembayaran: (row.status_pembayaran as StatusPembayaran) ?? 'Belum Bayar',
})

export async function getOrders(): Promise<Order[]> {
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []).map(mapOrder)
}

export async function insertOrder(order: Order): Promise<Order> {
  const { data, error } = await supabase
    .from('orders')
    .insert({
      id: order.id,
      nama: order.nama,
      hp: order.hp,
      layanan: order.layanan,
      berat: order.berat,
      total: order.total,
      status: order.status,
      tgl: order.tgl,
      estimasi: order.estimasi ?? null,
      jadwal: order.jadwal ?? null,
      catatan: order.catatan ?? null,
      status_pembayaran: order.statusPembayaran ?? 'Belum Bayar',
    })
    .select()
    .single()
  if (error) throw error
  return mapOrder(data)
}

export async function patchOrder(id: string, patch: Partial<Order>): Promise<void> {
  const payload: Record<string, any> = { ...patch }
  if ('statusPembayaran' in patch) {
    payload.status_pembayaran = patch.statusPembayaran
    delete payload.statusPembayaran
  }
  const { error } = await supabase.from('orders').update(payload).eq('id', id)
  if (error) throw error
}

export async function deleteOrder(id: string): Promise<void> {
  const { error } = await supabase.from('orders').delete().eq('id', id)
  if (error) throw error
}

export async function getTransactions(): Promise<Transaksi[]> {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []).map((r: any) => ({
    tgl: r.tgl,
    ket: r.ket,
    kategori: r.kategori,
    jumlah: Number(r.jumlah),
  }))
}