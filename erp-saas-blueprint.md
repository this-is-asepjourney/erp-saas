# 📋 Blueprint ERP SaaS Multi-Tenant
**Stack:** Next.js 14+ · TypeScript · shadcn/ui · Tailwind CSS · MySQL  
**Arsitektur:** Multi-Tenant SaaS (Schema-per-Tenant)  
**Versi Dokumen:** 1.0

---

## 1. Arsitektur Multi-Tenant

### Strategi: Schema-per-Tenant (Recommended)

Setiap tenant (perusahaan) memiliki **schema MySQL tersendiri** dalam satu database server. Data antar tenant terisolasi penuh.

```
MySQL Server
├── db_platform          ← Shared: tenant registry, billing, auth global
│   ├── tenants
│   ├── subscriptions
│   ├── plans
│   └── users_global
│
├── tenant_abc123        ← Data perusahaan ABC
│   ├── users
│   ├── products
│   ├── invoices
│   └── ...
│
└── tenant_xyz456        ← Data perusahaan XYZ
    ├── users
    ├── products
    ├── invoices
    └── ...
```

**Keuntungan:**
- Isolasi data kuat, lebih aman
- Mudah backup/restore per tenant
- Bisa custom per tenant jika perlu

**Alternatif (lebih sederhana):** Row-level isolation dengan kolom `tenant_id` di setiap tabel — lebih mudah diimplementasikan tapi risiko data bocor antar tenant lebih tinggi.

---

## 2. Struktur Domain & URL

```
# Landing page & auth
https://erp-app.com                  ← Marketing / landing page
https://erp-app.com/register         ← Daftar tenant baru
https://erp-app.com/login            ← Login global

# Tenant app (via subdomain)
https://abc-corp.erp-app.com         ← Dashboard tenant ABC Corp
https://xyz-store.erp-app.com        ← Dashboard tenant XYZ Store

# Admin platform (super admin)
https://admin.erp-app.com            ← Super admin panel
```

---

## 3. Struktur Folder Proyek (Next.js App Router)

```
erp-saas/
├── app/
│   ├── (marketing)/                 ← Landing page, pricing
│   │   ├── page.tsx
│   │   └── pricing/page.tsx
│   │
│   ├── (auth)/                      ← Login, register, forgot password
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   └── forgot-password/page.tsx
│   │
│   ├── (tenant)/                    ← Semua halaman tenant (protected)
│   │   ├── layout.tsx               ← Sidebar + navbar tenant
│   │   ├── dashboard/page.tsx
│   │   ├── finance/
│   │   │   ├── page.tsx
│   │   │   ├── journal/page.tsx
│   │   │   ├── invoices/page.tsx
│   │   │   └── reports/page.tsx
│   │   ├── sales/
│   │   │   ├── page.tsx
│   │   │   ├── orders/page.tsx
│   │   │   ├── customers/page.tsx
│   │   │   └── quotations/page.tsx
│   │   ├── purchasing/
│   │   │   ├── page.tsx
│   │   │   ├── purchase-orders/page.tsx
│   │   │   └── suppliers/page.tsx
│   │   ├── inventory/
│   │   │   ├── page.tsx
│   │   │   ├── products/page.tsx
│   │   │   ├── warehouses/page.tsx
│   │   │   └── stock-moves/page.tsx
│   │   ├── hrm/
│   │   │   ├── page.tsx
│   │   │   ├── employees/page.tsx
│   │   │   ├── attendance/page.tsx
│   │   │   └── payroll/page.tsx
│   │   ├── assets/
│   │   │   └── page.tsx
│   │   ├── reports/
│   │   │   └── page.tsx
│   │   └── settings/
│   │       ├── company/page.tsx
│   │       ├── users/page.tsx
│   │       └── roles/page.tsx
│   │
│   ├── (admin)/                     ← Super admin platform
│   │   ├── layout.tsx
│   │   ├── tenants/page.tsx
│   │   ├── billing/page.tsx
│   │   └── analytics/page.tsx
│   │
│   └── api/
│       ├── auth/[...nextauth]/      ← NextAuth handler
│       ├── tenant/                  ← Tenant management API
│       └── v1/                      ← REST API per modul
│           ├── finance/
│           ├── sales/
│           ├── inventory/
│           └── hrm/
│
├── components/
│   ├── ui/                          ← shadcn/ui components
│   ├── layout/
│   │   ├── sidebar.tsx
│   │   ├── navbar.tsx
│   │   └── breadcrumb.tsx
│   ├── charts/                      ← Chart components (Recharts)
│   ├── tables/                      ← Data table components
│   └── forms/                       ← Form components per modul
│
├── lib/
│   ├── db/
│   │   ├── platform.ts              ← Prisma client untuk db_platform
│   │   └── tenant.ts                ← Dynamic Prisma client per tenant
│   ├── auth/
│   │   ├── session.ts
│   │   └── permissions.ts
│   ├── tenant/
│   │   ├── resolver.ts              ← Resolve tenant dari subdomain
│   │   └── middleware.ts
│   └── utils/
│       ├── format.ts                ← Currency, date formatting
│       └── validators.ts
│
├── prisma/
│   ├── schema-platform.prisma       ← Schema shared (tenants, billing)
│   └── schema-tenant.prisma         ← Schema per tenant (ERP modules)
│
├── middleware.ts                    ← Tenant resolution middleware
├── types/
│   ├── tenant.ts
│   ├── auth.ts
│   └── modules/
│       ├── finance.ts
│       ├── sales.ts
│       └── inventory.ts
└── hooks/
    ├── use-tenant.ts
    └── use-permissions.ts
```

---

## 4. Database Schema

### 4.1 Platform Database (`db_platform`)

```sql
-- Paket/Plan SaaS
CREATE TABLE plans (
  id          VARCHAR(36)  PRIMARY KEY,
  name        VARCHAR(50)  NOT NULL,          -- Starter, Pro, Enterprise
  price       DECIMAL(10,2),
  billing     ENUM('monthly','yearly'),
  max_users   INT,
  max_modules JSON,                           -- Modul yang bisa diakses
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tenant (Perusahaan)
CREATE TABLE tenants (
  id           VARCHAR(36)  PRIMARY KEY,
  name         VARCHAR(100) NOT NULL,
  slug         VARCHAR(50)  UNIQUE NOT NULL,  -- subdomain: abc-corp
  schema_name  VARCHAR(60)  UNIQUE NOT NULL,  -- tenant_abc123
  plan_id      VARCHAR(36),
  status       ENUM('active','suspended','trial') DEFAULT 'trial',
  trial_ends_at DATETIME,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (plan_id) REFERENCES plans(id)
);

-- User Global (untuk login awal, sebelum masuk tenant)
CREATE TABLE global_users (
  id          VARCHAR(36)  PRIMARY KEY,
  email       VARCHAR(100) UNIQUE NOT NULL,
  password    VARCHAR(255) NOT NULL,
  tenant_id   VARCHAR(36),
  role        ENUM('super_admin','tenant_owner','tenant_user'),
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tenant_id) REFERENCES tenants(id)
);

-- Billing / Subscription
CREATE TABLE subscriptions (
  id           VARCHAR(36) PRIMARY KEY,
  tenant_id    VARCHAR(36),
  plan_id      VARCHAR(36),
  status       ENUM('active','past_due','cancelled'),
  current_period_start DATETIME,
  current_period_end   DATETIME,
  FOREIGN KEY (tenant_id) REFERENCES tenants(id)
);
```

### 4.2 Tenant Database Schema (per `tenant_xxxxx`)

```sql
-- Users per tenant
CREATE TABLE users (
  id          VARCHAR(36)  PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(100) UNIQUE NOT NULL,
  password    VARCHAR(255) NOT NULL,
  role_id     VARCHAR(36),
  is_active   BOOLEAN DEFAULT TRUE,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Roles & Permissions (RBAC)
CREATE TABLE roles (
  id          VARCHAR(36) PRIMARY KEY,
  name        VARCHAR(50) NOT NULL,           -- Admin, Manager, Staff, Accountant
  permissions JSON NOT NULL                   -- {"finance":["read","write"],"sales":["read"]}
);

-- ==== MODUL KEUANGAN ====

CREATE TABLE accounts (                        -- Chart of Accounts
  id          VARCHAR(36) PRIMARY KEY,
  code        VARCHAR(20) UNIQUE NOT NULL,
  name        VARCHAR(100) NOT NULL,
  type        ENUM('asset','liability','equity','revenue','expense'),
  parent_id   VARCHAR(36),
  is_active   BOOLEAN DEFAULT TRUE
);

CREATE TABLE journal_entries (
  id          VARCHAR(36) PRIMARY KEY,
  number      VARCHAR(30) UNIQUE,             -- JE-2024-001
  date        DATE NOT NULL,
  description TEXT,
  status      ENUM('draft','posted') DEFAULT 'draft',
  created_by  VARCHAR(36),
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE journal_lines (
  id          VARCHAR(36) PRIMARY KEY,
  entry_id    VARCHAR(36) NOT NULL,
  account_id  VARCHAR(36) NOT NULL,
  debit       DECIMAL(15,2) DEFAULT 0,
  credit      DECIMAL(15,2) DEFAULT 0,
  description VARCHAR(255),
  FOREIGN KEY (entry_id) REFERENCES journal_entries(id)
);

-- ==== MODUL PENJUALAN ====

CREATE TABLE customers (
  id          VARCHAR(36) PRIMARY KEY,
  code        VARCHAR(20) UNIQUE,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(100),
  phone       VARCHAR(20),
  address     TEXT,
  credit_limit DECIMAL(15,2) DEFAULT 0,
  is_active   BOOLEAN DEFAULT TRUE
);

CREATE TABLE sales_orders (
  id          VARCHAR(36) PRIMARY KEY,
  number      VARCHAR(30) UNIQUE,             -- SO-2024-001
  customer_id VARCHAR(36),
  date        DATE NOT NULL,
  due_date    DATE,
  status      ENUM('draft','confirmed','shipped','done','cancelled'),
  subtotal    DECIMAL(15,2),
  tax         DECIMAL(15,2),
  total       DECIMAL(15,2),
  notes       TEXT,
  created_by  VARCHAR(36),
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE sales_order_lines (
  id          VARCHAR(36) PRIMARY KEY,
  order_id    VARCHAR(36),
  product_id  VARCHAR(36),
  qty         DECIMAL(10,2),
  unit_price  DECIMAL(15,2),
  discount    DECIMAL(5,2) DEFAULT 0,
  tax_rate    DECIMAL(5,2) DEFAULT 0,
  subtotal    DECIMAL(15,2)
);

CREATE TABLE invoices (
  id          VARCHAR(36) PRIMARY KEY,
  number      VARCHAR(30) UNIQUE,             -- INV-2024-001
  order_id    VARCHAR(36),
  customer_id VARCHAR(36),
  date        DATE,
  due_date    DATE,
  status      ENUM('draft','sent','partial','paid','overdue'),
  total       DECIMAL(15,2),
  paid        DECIMAL(15,2) DEFAULT 0,
  balance     DECIMAL(15,2)
);

-- ==== MODUL PEMBELIAN ====

CREATE TABLE suppliers (
  id          VARCHAR(36) PRIMARY KEY,
  code        VARCHAR(20) UNIQUE,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(100),
  phone       VARCHAR(20),
  payment_terms INT DEFAULT 30               -- Net 30 days
);

CREATE TABLE purchase_orders (
  id          VARCHAR(36) PRIMARY KEY,
  number      VARCHAR(30) UNIQUE,             -- PO-2024-001
  supplier_id VARCHAR(36),
  date        DATE NOT NULL,
  expected_date DATE,
  status      ENUM('draft','confirmed','partial','received','cancelled'),
  total       DECIMAL(15,2),
  created_by  VARCHAR(36)
);

CREATE TABLE purchase_order_lines (
  id          VARCHAR(36) PRIMARY KEY,
  po_id       VARCHAR(36),
  product_id  VARCHAR(36),
  qty_ordered DECIMAL(10,2),
  qty_received DECIMAL(10,2) DEFAULT 0,
  unit_cost   DECIMAL(15,2)
);

-- ==== MODUL INVENTORI ====

CREATE TABLE warehouses (
  id          VARCHAR(36) PRIMARY KEY,
  code        VARCHAR(20),
  name        VARCHAR(100) NOT NULL,
  address     TEXT,
  is_active   BOOLEAN DEFAULT TRUE
);

CREATE TABLE product_categories (
  id          VARCHAR(36) PRIMARY KEY,
  name        VARCHAR(100),
  parent_id   VARCHAR(36)
);

CREATE TABLE products (
  id          VARCHAR(36) PRIMARY KEY,
  code        VARCHAR(50) UNIQUE,
  name        VARCHAR(150) NOT NULL,
  category_id VARCHAR(36),
  unit        VARCHAR(20),                   -- pcs, kg, ltr, box
  cost_price  DECIMAL(15,2),
  sale_price  DECIMAL(15,2),
  min_stock   DECIMAL(10,2) DEFAULT 0,
  is_active   BOOLEAN DEFAULT TRUE
);

CREATE TABLE stock_levels (
  id          VARCHAR(36) PRIMARY KEY,
  product_id  VARCHAR(36),
  warehouse_id VARCHAR(36),
  qty_on_hand DECIMAL(10,2) DEFAULT 0,
  qty_reserved DECIMAL(10,2) DEFAULT 0,
  UNIQUE(product_id, warehouse_id)
);

CREATE TABLE stock_moves (
  id          VARCHAR(36) PRIMARY KEY,
  product_id  VARCHAR(36),
  warehouse_id VARCHAR(36),
  type        ENUM('in','out','transfer','adjustment'),
  qty         DECIMAL(10,2),
  reference   VARCHAR(50),                   -- SO-001, PO-001, dll
  date        DATE,
  notes       TEXT
);

-- ==== MODUL HRD ====

CREATE TABLE departments (
  id          VARCHAR(36) PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  manager_id  VARCHAR(36)
);

CREATE TABLE employees (
  id          VARCHAR(36) PRIMARY KEY,
  emp_number  VARCHAR(20) UNIQUE,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(100),
  phone       VARCHAR(20),
  department_id VARCHAR(36),
  position    VARCHAR(100),
  join_date   DATE,
  status      ENUM('active','resigned','terminated'),
  basic_salary DECIMAL(15,2)
);

CREATE TABLE attendance (
  id          VARCHAR(36) PRIMARY KEY,
  employee_id VARCHAR(36),
  date        DATE,
  check_in    TIME,
  check_out   TIME,
  status      ENUM('present','absent','late','half_day','leave')
);

CREATE TABLE payroll (
  id          VARCHAR(36) PRIMARY KEY,
  employee_id VARCHAR(36),
  period      VARCHAR(7),                    -- 2024-01
  basic_salary DECIMAL(15,2),
  allowances  DECIMAL(15,2) DEFAULT 0,
  deductions  DECIMAL(15,2) DEFAULT 0,
  net_salary  DECIMAL(15,2),
  status      ENUM('draft','approved','paid')
);

-- ==== MODUL ASET ====

CREATE TABLE assets (
  id              VARCHAR(36) PRIMARY KEY,
  code            VARCHAR(30) UNIQUE,
  name            VARCHAR(100) NOT NULL,
  category        VARCHAR(50),
  purchase_date   DATE,
  purchase_cost   DECIMAL(15,2),
  useful_life_yrs INT,
  depreciation    ENUM('straight_line','declining_balance'),
  current_value   DECIMAL(15,2),
  location        VARCHAR(100),
  status          ENUM('active','disposed','maintenance')
);
```

---

## 5. Role & Permission (RBAC)

```typescript
// types/permissions.ts
export const MODULES = [
  'dashboard', 'finance', 'sales', 'purchasing',
  'inventory', 'hrm', 'assets', 'reports', 'settings'
] as const;

export const ACTIONS = ['read', 'create', 'update', 'delete'] as const;

// Contoh struktur permission per role
export const DEFAULT_ROLES = {
  admin: {
    // Akses penuh semua modul
    finance:    ['read','create','update','delete'],
    sales:      ['read','create','update','delete'],
    purchasing: ['read','create','update','delete'],
    inventory:  ['read','create','update','delete'],
    hrm:        ['read','create','update','delete'],
    settings:   ['read','create','update','delete'],
  },
  manager: {
    finance:    ['read','create','update'],
    sales:      ['read','create','update','delete'],
    purchasing: ['read','create','update'],
    inventory:  ['read','create','update'],
    hrm:        ['read','create'],
    settings:   ['read'],
  },
  accountant: {
    finance:    ['read','create','update','delete'],
    sales:      ['read'],
    purchasing: ['read'],
    reports:    ['read'],
  },
  staff: {
    sales:      ['read','create'],
    inventory:  ['read'],
    purchasing: ['read','create'],
  }
};
```

---

## 6. Middleware Multi-Tenant

```typescript
// middleware.ts
import { NextRequest, NextResponse } from 'next/server';

export function middleware(req: NextRequest) {
  const hostname = req.headers.get('host') || '';
  const rootDomain = 'erp-app.com';

  // Extract subdomain
  const subdomain = hostname.replace(`.${rootDomain}`, '');

  // Kalau akses root domain → marketing page
  if (hostname === rootDomain) {
    return NextResponse.next();
  }

  // Admin panel
  if (subdomain === 'admin') {
    // Validasi super admin session
    return NextResponse.next();
  }

  // Tenant subdomain — inject tenant slug ke header
  const res = NextResponse.next();
  res.headers.set('x-tenant-slug', subdomain);
  return res;
}

export const config = {
  matcher: ['/((?!_next|favicon.ico|api/auth).*)'],
};
```

```typescript
// lib/tenant/resolver.ts
import { headers } from 'next/headers';
import { platformDb } from '@/lib/db/platform';
import { getTenantDb } from '@/lib/db/tenant';

export async function resolveTenant() {
  const headersList = headers();
  const slug = headersList.get('x-tenant-slug');

  if (!slug) throw new Error('Tenant slug not found');

  const tenant = await platformDb.tenant.findUnique({
    where: { slug },
    include: { subscription: true }
  });

  if (!tenant || tenant.status === 'suspended') {
    throw new Error('Tenant not found or suspended');
  }

  // Dapatkan Prisma client yang terhubung ke schema tenant
  const db = getTenantDb(tenant.schema_name);

  return { tenant, db };
}
```

```typescript
// lib/db/tenant.ts — Dynamic Prisma client per tenant schema
import { PrismaClient } from '@prisma/client';

const clients: Record<string, PrismaClient> = {};

export function getTenantDb(schemaName: string): PrismaClient {
  if (!clients[schemaName]) {
    clients[schemaName] = new PrismaClient({
      datasources: {
        db: {
          url: `${process.env.DATABASE_URL}?schema=${schemaName}`,
        },
      },
    });
  }
  return clients[schemaName];
}
```

---

## 7. Rencana Modul & Fitur Detail

### Modul 1: Keuangan (Finance)
| Fitur | Keterangan |
|---|---|
| Chart of Accounts | Daftar akun dengan kode, tipe, hierarki |
| Jurnal Umum | Input manual debit/kredit, double-entry |
| Accounts Receivable | Piutang dari invoice penjualan |
| Accounts Payable | Hutang dari pembelian |
| Laporan Neraca | Balance sheet otomatis |
| Laporan L/R | Laba rugi per periode |
| Arus Kas | Cash flow statement |
| Rekonsiliasi Bank | Cocokkan mutasi bank dengan buku |

### Modul 2: Penjualan (Sales/CRM)
| Fitur | Keterangan |
|---|---|
| Manajemen Pelanggan | CRUD customer, riwayat transaksi |
| Quotation / Penawaran | Buat penawaran harga |
| Sales Order | Konfirmasi pesanan |
| Invoice | Tagihan otomatis dari SO |
| Pembayaran | Record pembayaran, partial payment |
| Laporan Penjualan | Per produk, per pelanggan, per periode |

### Modul 3: Pembelian (Purchasing)
| Fitur | Keterangan |
|---|---|
| Manajemen Supplier | CRUD supplier, terms pembayaran |
| Purchase Request | Permintaan pembelian internal |
| Purchase Order | PO ke supplier |
| Penerimaan Barang | Goods Receipt, update stok otomatis |
| Tagihan Supplier (Bill) | AP dari pembelian |
| 3-Way Matching | PO ↔ GR ↔ Bill |

### Modul 4: Inventori & Gudang
| Fitur | Keterangan |
|---|---|
| Manajemen Produk | CRUD produk, kategori, satuan |
| Multi Gudang | Stok per lokasi gudang |
| Stock Move | Masuk, keluar, transfer antar gudang |
| Stock Adjustment | Penyesuaian stok manual |
| Lot/Serial Number | (Opsional) Tracking lot produksi |
| Low Stock Alert | Notifikasi stok di bawah minimum |
| Laporan Stok | Kartu stok, valuation report |

### Modul 5: HRD / SDM
| Fitur | Keterangan |
|---|---|
| Data Karyawan | Profil lengkap, dokumen, jabatan |
| Departemen & Jabatan | Struktur organisasi |
| Absensi | Input manual / integrasi fingerprint |
| Cuti & Izin | Pengajuan, approval workflow |
| Penggajian (Payroll) | Hitung gaji, tunjangan, potongan |
| Slip Gaji | Generate & cetak slip gaji |

### Modul 6: Laporan & Dashboard
| Fitur | Keterangan |
|---|---|
| Executive Dashboard | KPI utama, grafik ringkasan |
| Laporan Keuangan | Neraca, L/R, Arus Kas (PDF/Excel) |
| Laporan Penjualan | Grafik trend, top produk/pelanggan |
| Laporan Inventori | Nilai stok, pergerakan stok |
| Custom Report Builder | (Fase 2) |

### Modul 7: Pengaturan Tenant
| Fitur | Keterangan |
|---|---|
| Info Perusahaan | Nama, logo, alamat, NPWP |
| Manajemen User | CRUD user di tenant |
| Manajemen Role | Custom role & permission |
| Nomor Urut Dokumen | Format SO, PO, INV, dll |
| Pajak | Setup rate pajak (PPN dll) |
| Mata Uang | Multi-currency (Fase 2) |

---

## 8. Subscription & Billing Plan

| Fitur | Starter | Pro | Enterprise |
|---|---|---|---|
| Harga | Rp 299.000/bln | Rp 799.000/bln | Custom |
| Jumlah User | 3 | 15 | Unlimited |
| Modul | Finance + Sales + Inventory | Semua modul | Semua + custom |
| Storage | 5 GB | 20 GB | Unlimited |
| Support | Email | Priority Email | Dedicated |
| API Access | ✗ | ✓ | ✓ |

---

## 9. Tech Stack Lengkap

```
Frontend
├── Next.js 14 (App Router)
├── TypeScript
├── shadcn/ui (komponen UI)
├── Tailwind CSS (styling)
├── Recharts (grafik & chart)
├── React Hook Form + Zod (form & validasi)
├── TanStack Table (data table)
├── TanStack Query (server state)
└── Zustand (client state)

Backend (Next.js API Routes)
├── Prisma ORM (multi-schema)
├── MySQL 8.0
├── NextAuth.js v5 (autentikasi)
├── Zod (validasi API)
└── jose (JWT utils)

Infrastructure
├── Dokploy (hosting frontend + API & deployments)
├── PlanetScale / Railway (MySQL managed)
├── Uploadthing / S3 (file upload)
├── Resend (email transaksional)
└── Stripe (billing & subscription)

Dev Tools
├── Prisma Studio (DB GUI)
├── ESLint + Prettier
├── Husky + lint-staged
└── GitHub Actions (CI/CD)
```

---

## 10. Roadmap Pengembangan (16 Minggu)

### Fase 1: Fondasi (Minggu 1–3)
- [ ] Setup project Next.js + TypeScript + Tailwind
- [ ] Konfigurasi Prisma multi-schema MySQL
- [ ] Sistem autentikasi (NextAuth.js)
- [ ] Multi-tenant middleware (subdomain resolver)
- [ ] Layout dasar: sidebar, navbar, breadcrumb
- [ ] Halaman landing page & registrasi tenant
- [ ] Super admin panel dasar

### Fase 2: Core Modules (Minggu 4–8)
- [ ] Modul Keuangan (CoA, Jurnal, AR/AP)
- [ ] Modul Inventori (Produk, Gudang, Stok)
- [ ] Modul Pembelian (Supplier, PO, GR)
- [ ] Modul Penjualan (Customer, SO, Invoice)
- [ ] Dashboard utama dengan KPI

### Fase 3: HR & Reports (Minggu 9–12)
- [ ] Modul HRD (Karyawan, Absensi, Payroll)
- [ ] Modul Manajemen Aset
- [ ] Laporan keuangan otomatis (Neraca, L/R)
- [ ] Export PDF & Excel
- [ ] Notifikasi email

### Fase 4: SaaS & Polish (Minggu 13–16)
- [ ] Integrasi Stripe (billing & subscription)
- [ ] Manajemen plan & upgrade/downgrade
- [ ] Audit log per tenant
- [ ] Performance optimization
- [ ] Testing (Jest + Playwright)
- [ ] Deployment production + CI/CD

---

## 11. Konvensi Kode

```typescript
// Penamaan file
// Komponen    : PascalCase  → InvoiceTable.tsx
// Hook        : camelCase   → useInvoice.ts
// Utils       : camelCase   → formatCurrency.ts
// API Route   : kebab-case  → /api/v1/sales-orders

// Struktur API Response
type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
  meta?: {
    page: number;
    limit: number;
    total: number;
  };
};

// Format nomor dokumen
// SO-2024-0001  (Sales Order)
// PO-2024-0001  (Purchase Order)
// INV-2024-0001 (Invoice)
// JE-2024-0001  (Journal Entry)
// EMP-0001      (Employee)
```

---

*Blueprint ini adalah dokumen hidup — update seiring perkembangan project.*  
*Dibuat untuk: ERP SaaS Multi-Tenant | Next.js + TypeScript + MySQL*
