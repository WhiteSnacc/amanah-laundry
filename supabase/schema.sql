-- ==========================================
-- 1. AKTIFKAN EKSTENSI UUID
-- ==========================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==========================================
-- 2. TABEL PROFILES (Terhubung ke auth.users)
-- ==========================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  nama TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'pelanggan' CHECK (role IN ('admin', 'karyawan', 'pelanggan')),
  hp TEXT,
  alamat TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================
-- 3. TABEL SERVICES (Daftar Layanan & Harga)
-- ==========================================
CREATE TABLE IF NOT EXISTS public.services (
  id TEXT PRIMARY KEY,
  nama TEXT NOT NULL,
  satuan TEXT NOT NULL DEFAULT 'kg' CHECK (satuan IN ('kg', 'paket')),
  harga NUMERIC(12, 2) NOT NULL DEFAULT 0,
  jam INTEGER NOT NULL DEFAULT 24,
  aktif BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================
-- 4. TABEL CUSTOMERS (Data Pelanggan Walk-in / Terdaftar)
-- ==========================================
CREATE TABLE IF NOT EXISTS public.customers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  nama TEXT NOT NULL,
  hp TEXT NOT NULL,
  alamat TEXT,
  catatan TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================
-- 5. TABEL ORDERS & ORDER_ITEMS (Pesanan Laundry)
-- ==========================================
CREATE TABLE IF NOT EXISTS public.orders (
  id TEXT PRIMARY KEY,
  customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
  nama_pelanggan TEXT NOT NULL,
  hp_pelanggan TEXT NOT NULL,
  layanan TEXT NOT NULL,
  berat NUMERIC(10, 2) NOT NULL DEFAULT 0,
  total_harga NUMERIC(12, 2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Diterima' CHECK (
    status IN ('Diterima', 'Diproses', 'Siap Diambil', 'Diambil', 'Lunas')
  ),
  status_bayar TEXT NOT NULL DEFAULT 'Belum Bayar' CHECK (
    status_bayar IN ('Lunas', 'Belum Bayar')
  ),
  estimasi TEXT,
  jadwal TEXT,
  catatan TEXT,
  tanggal_masuk TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id TEXT NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  service_id TEXT REFERENCES public.services(id) ON DELETE SET NULL,
  nama_layanan TEXT NOT NULL,
  satuan TEXT NOT NULL,
  harga_satuan NUMERIC(12, 2) NOT NULL,
  jumlah NUMERIC(10, 2) NOT NULL,
  subtotal NUMERIC(12, 2) NOT NULL
);

-- ==========================================
-- 6. TABEL TRANSACTIONS (Keuangan Pemasukan & Pengeluaran)
-- ==========================================
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id TEXT REFERENCES public.orders(id) ON DELETE SET NULL,
  jenis TEXT NOT NULL CHECK (jenis IN ('pemasukan', 'pengeluaran')),
  kategori TEXT NOT NULL,
  keterangan TEXT NOT NULL,
  nominal NUMERIC(12, 2) NOT NULL,
  tanggal DATE NOT NULL DEFAULT CURRENT_DATE,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================
-- 7. FUNGSI & TRIGGER OTOMATIS PROFILES
-- ==========================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, nama, role, hp)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'nama', split_part(new.email, '@', 1)),
    COALESCE(new.raw_user_meta_data->>'role', 'pelanggan'),
    new.raw_user_meta_data->>'hp'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- ==========================================
-- 8. ROW LEVEL SECURITY (RLS) & POLICIES
-- ==========================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Policies: PROFILES
DROP POLICY IF EXISTS "User dapat melihat profil sendiri dan staf melihat semua" ON public.profiles;
CREATE POLICY "User dapat melihat profil sendiri dan staf melihat semua"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.get_my_role() IN ('admin', 'karyawan'));

DROP POLICY IF EXISTS "User dapat mengubah profil sendiri" ON public.profiles;
CREATE POLICY "User dapat mengubah profil sendiri"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Policies: SERVICES
DROP POLICY IF EXISTS "Semua pengguna dapat melihat layanan" ON public.services;
CREATE POLICY "Semua pengguna dapat melihat layanan"
  ON public.services FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admin dan karyawan dapat mengelola layanan" ON public.services;
CREATE POLICY "Admin dan karyawan dapat mengelola layanan"
  ON public.services FOR ALL
  USING (public.get_my_role() IN ('admin', 'karyawan'));

-- Policies: CUSTOMERS
DROP POLICY IF EXISTS "Admin dan karyawan dapat mengelola data pelanggan" ON public.customers;
CREATE POLICY "Admin dan karyawan dapat mengelola data pelanggan"
  ON public.customers FOR ALL
  USING (public.get_my_role() IN ('admin', 'karyawan'));

DROP POLICY IF EXISTS "Pelanggan dapat melihat data dirinya" ON public.customers;
CREATE POLICY "Pelanggan dapat melihat data dirinya"
  ON public.customers FOR SELECT
  USING (profile_id = auth.uid());

-- Policies: ORDERS & ORDER_ITEMS
DROP POLICY IF EXISTS "Admin dan karyawan dapat mengelola semua pesanan" ON public.orders;
CREATE POLICY "Admin dan karyawan dapat mengelola semua pesanan"
  ON public.orders FOR ALL
  USING (public.get_my_role() IN ('admin', 'karyawan'));

DROP POLICY IF EXISTS "Pelanggan dapat melihat dan membuat pesanannya sendiri" ON public.orders;
CREATE POLICY "Pelanggan dapat melihat dan membuat pesanannya sendiri"
  ON public.orders FOR SELECT
  USING (
    customer_id IN (SELECT id FROM public.customers WHERE profile_id = auth.uid())
  );

DROP POLICY IF EXISTS "Admin dan karyawan dapat mengelola detail pesanan" ON public.order_items;
CREATE POLICY "Admin dan karyawan dapat mengelola detail pesanan"
  ON public.order_items FOR ALL
  USING (public.get_my_role() IN ('admin', 'karyawan'));

DROP POLICY IF EXISTS "Pelanggan dapat melihat detail pesanannya sendiri" ON public.order_items;
CREATE POLICY "Pelanggan dapat melihat detail pesanannya sendiri"
  ON public.order_items FOR SELECT
  USING (
    order_id IN (
      SELECT id FROM public.orders
      WHERE customer_id IN (SELECT id FROM public.customers WHERE profile_id = auth.uid())
    )
  );

-- Policies: TRANSACTIONS (Khusus Admin)
DROP POLICY IF EXISTS "Hanya admin yang dapat mengelola transaksi keuangan" ON public.transactions;
CREATE POLICY "Hanya admin yang dapat mengelola transaksi keuangan"
  ON public.transactions FOR ALL
  USING (public.get_my_role() = 'admin');

-- ==========================================
-- 9. SEED DATA LAYANAN AWAL (Sesuai Data.tsx)
-- ==========================================
INSERT INTO public.services (id, nama, satuan, harga, jam)
VALUES
  ('cuci-saja', 'Cuci Saja', 'paket', 10000, 24),
  ('cuci-kering-lipat-reguler', 'Cuci Kering Lipat Reguler', 'kg', 6000, 24),
  ('kering-saja', 'Kering Saja', 'paket', 10000, 24),
  ('cuci-kering', 'Cuci Kering', 'paket', 20000, 24),
  ('cuci-kering-lipat', 'Cuci Kering Lipat', 'paket', 25000, 24),
  ('cuci-kering-lipat-kg', 'Cuci Kering Lipat Kiloan', 'kg', 5000, 24),
  ('cuci-setrika-express-6-jam', 'Cuci Setrika Express 6 Jam', 'kg', 15000, 6),
  ('cuci-setrika-2-hari', 'Cuci Setrika 2 Hari', 'kg', 7000, 48),
  ('cuci-setrika-express-1-hari', 'Cuci Setrika Express 1 Hari', 'kg', 10000, 24),
  ('setrika', 'Setrika', 'kg', 5000, 48)
ON CONFLICT (id) DO UPDATE SET
  nama = EXCLUDED.nama,
  satuan = EXCLUDED.satuan,
  harga = EXCLUDED.harga,
  jam = EXCLUDED.jam;