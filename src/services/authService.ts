import { supabase } from '../lib/supabase'

export type UserRole = 'admin' | 'karyawan' | 'pelanggan'

export interface UserSession {
  id: string
  nama: string
  role: UserRole
  hp?: string
}

const SESSION_KEY = 'amanah_user_session'

function toEmail(identitas: string, isKaryawan: boolean): string {
  const clean = identitas.trim().toLowerCase().replace(/[\s-]+/g, '')
  if (isKaryawan) {
    return `${clean}@karyawan.amanah.id`
  }
  // Normalisasi +62 atau 62 menjadi 0 agar "0818..." dan "+62818..." dianggap akun yang sama
  const normalizedHp = clean.replace(/^(\+62|62)/, '0')
  return `p${normalizedHp}@amanah-laundry.com`
}

export function getSession(): UserSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    return raw ? (JSON.parse(raw) as UserSession) : null
  } catch {
    return null
  }
}

export async function loginAkun(
  identitas: string,
  sandi: string,
  isKaryawan: boolean
): Promise<UserSession> {
  const email = toEmail(identitas, isKaryawan)
  const { data, error } = await supabase.auth.signInWithPassword({ email, password: sandi })

  if (error || !data.user) {
    throw new Error('Identitas atau kata sandi salah.')
  }

  // Ambil role & nama dari tabel profiles
  const { data: profile, error: profErr } = await supabase
    .from('profiles')
    .select('nama, role, hp')
    .eq('id', data.user.id)
    .single()

  if (profErr || !profile) {
    await supabase.auth.signOut()
    throw new Error('Data profil akun tidak ditemukan.')
  }

  // Validasi kesesuaian tab login (Karyawan/Admin vs Pelanggan)
  if (isKaryawan && profile.role === 'pelanggan') {
    await supabase.auth.signOut()
    throw new Error('Akun ini terdaftar sebagai Pelanggan. Silakan masuk lewat tab Pelanggan.')
  }
  if (!isKaryawan && profile.role !== 'pelanggan') {
    await supabase.auth.signOut()
    throw new Error('Akun staf tidak dapat masuk melalui tab Pelanggan.')
  }

  const session: UserSession = {
    id: data.user.id,
    nama: profile.nama,
    role: profile.role as UserRole,
    hp: profile.hp ?? undefined,
  }

  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  return session
}

export async function daftarPelanggan(nama: string, hp: string, sandi: string) {
  const email = toEmail(hp, false)
  const { data, error } = await supabase.auth.signUp({
    email,
    password: sandi,
    options: {
      data: {
        nama: nama.trim(),
        role: 'pelanggan',
        hp: hp.trim(),
      },
    },
  })

  if (error) throw new Error(error.message)
  return data
}

export async function logoutAkun() {
  localStorage.removeItem(SESSION_KEY)
  await supabase.auth.signOut()
}
