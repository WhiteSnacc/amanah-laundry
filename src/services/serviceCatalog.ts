import { supabase } from '../lib/supabase'
import type { Layanan, Pelanggan } from '../data'

const mapService = (row: any): Layanan => ({
  id: row.id,
  nama: row.nama,
  satuan: row.satuan as Layanan['satuan'],
  harga: Number(row.harga),
  jam: Number(row.jam),
})

const mapCustomer = (row: any): Pelanggan => ({
  nama: row.nama,
  hp: row.hp,
  alamat: row.alamat ?? '-',
  bergabung: row.created_at
    ? new Date(row.created_at).toLocaleDateString('id-ID', {
        month: 'short',
        year: 'numeric',
      })
    : '-',
})

export async function getServices(): Promise<Layanan[]> {
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .order('created_at', { ascending: true })

  if (error) throw error
  return (data ?? []).map(mapService)
}

export async function upsertService(l: Layanan): Promise<void> {
  const { error } = await supabase.from('services').upsert({
    id: l.id,
    nama: l.nama,
    satuan: l.satuan,
    harga: l.harga,
    jam: l.jam,
  })

  if (error) throw error
}

export async function deleteService(id: string): Promise<void> {
  const { error } = await supabase.from('services').delete().eq('id', id)
  if (error) throw error
}

export async function getCustomers(): Promise<Pelanggan[]> {
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .order('created_at', { ascending: true })

  if (error) throw error
  return (data ?? []).map(mapCustomer)
}

export async function insertCustomer(p: Pelanggan): Promise<void> {
  const { error } = await supabase.from('customers').insert({
    nama: p.nama,
    hp: p.hp,
    alamat: p.alamat,
  })

  if (error) throw error
}

export async function updateCustomerByName(namaLama: string, p: Pelanggan): Promise<void> {
  const { error } = await supabase
    .from('customers')
    .update({
      nama: p.nama,
      hp: p.hp,
      alamat: p.alamat,
    })
    .eq('nama', namaLama)

  if (error) throw error
}