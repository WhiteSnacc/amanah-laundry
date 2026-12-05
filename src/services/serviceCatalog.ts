import { supabase } from '../lib/supabase'
import type { Layanan, Pelanggan } from '../data'

export async function getServices(): Promise<Layanan[]> {
  // TODO: Ambil semua data dari tabel 'services' (urutkan created_at ascending)
  // lalu kembalikan dalam bentuk array Layanan[]
  return []
}

export async function upsertService(l: Layanan): Promise<void> {
  // TODO: Simpan atau update data layanan 'l' ke tabel 'services' menggunakan .upsert(...)
}

export async function deleteService(id: string): Promise<void> {
  // TODO: Hapus data dari tabel 'services' berdasarkan kolom 'id'
}

export async function getCustomers(): Promise<Pelanggan[]> {
  // TODO: Ambil semua data dari tabel 'customers' (urutkan created_at ascending)
  // lalu kembalikan dalam bentuk array Pelanggan[]
  return []
}

export async function insertCustomer(p: Pelanggan): Promise<void> {
  // TODO: Tambahkan data pelanggan baru 'p' ke tabel 'customers' menggunakan .insert(...)
}

export async function updateCustomerByName(namaLama: string, p: Pelanggan): Promise<void> {
  // TODO: Update data pelanggan 'p' di tabel 'customers' berdasarkan kolom 'nama' === namaLama
}