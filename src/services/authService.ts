import { supabase } from '../lib/supabase'

const toInternalEmail = (identitas: string, isKaryawan: boolean) => {
  const clean = identitas.trim().toLowerCase().replace(/\s+/g, '')
  return isKaryawan ? `${clean}@karyawan.amanah.id` : `${clean}@pelanggan.amanah.id`
}

export async function loginAkun(identitas: string, sandi: string, isKaryawan: boolean) {
  const email = toInternalEmail(identitas, isKaryawan)
  const { data, error } = await supabase.auth.signInWithPassword({ email, password: sandi })
  if (error) throw new Error('Nama pengguna/nomor HP atau kata sandi salah.')
  return data
}

export async function daftarAkun(nama: string, identitas: string, sandi: string, isKaryawan: boolean) {
  const email = toInternalEmail(identitas, isKaryawan)
  const { data, error } = await supabase.auth.signUp({ email, password: sandi })
  if (error) throw error

  if (data.user) {
    await supabase.from('profiles').insert({
      id: data.user.id,
      username: isKaryawan ? identitas.trim().toLowerCase() : null,
      hp: !isKaryawan ? identitas.trim() : null,
      nama,
      email,
      role: isKaryawan ? 'karyawan' : 'pelanggan',
    })
  }
  return data
}

export async function logoutAkun() {
  await supabase.auth.signOut()
}