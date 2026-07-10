# Çay Tasnif ve Barkodlama Otomasyonu

Next.js + Tailwind + Supabase (web/dashboard) ve donanım entegrasyonu için hafif bir
Node.js Local Agent.

## Mimari

Next.js Vercel'de (bulutta) çalıştığı için kantar/yazıcıya doğrudan erişemez. Üç parça:

1. **`local-agent/`** (saha bilgisayarında çalışır): Kantarı dinler, 5 KG + kararlılık
   mantığını yürütür, barkodu yazdırır, Supabase'e yazar.
2. **Supabase**: Ortak hafıza — Realtime ile anlık senkronizasyon.
3. **Next.js/Vercel**: Operatör terminali (`/`) + Patron Modu paneli (`/panel`).

## Kurulum

### 1) Supabase
1. supabase.com'da proje oluşturun.
2. SQL Editor'da `supabase/schema.sql`'in tamamını çalıştırın.
3. Settings → API'den `Project URL`, `anon public` ve `service_role` key'i alın.

### 2) Web Uygulaması
```bash
npm install
cp .env.local.example .env.local   # değerleri doldurun
npm run dev
```
- `/` → Operatör terminali
- `/panel` → Patron Modu dashboard

Vercel'e deploy ederken aynı `NEXT_PUBLIC_...` değişkenlerini proje ayarlarına girin.
Birden fazla istasyon varsa her terminal kendi `.env.local`'ında farklı
`NEXT_PUBLIC_STATION_ID` kullanır (schema.sql'e yeni `stations` satırı ekleyerek).

### 3) Local Agent
```bash
cd local-agent
npm install
cp .env.example .env   # SUPABASE_SERVICE_ROLE_KEY + kantar/yazıcı ayarları
npm start
```
Detaylar için `local-agent/README.md`.

## Güvenlik

- `service_role` anahtarı yalnızca `local-agent/.env`'de bulunur, tarayıcıya gitmez.
- Tarayıcı `station_state`'e doğrudan yazamaz; sadece `set_station_selection()`
  RPC'siyle kategori seçebilir. Ağırlık/kilit alanlarını yalnızca Local Agent değiştirir.
- `transactions.net_weight_kg >= 5` kısıtı **veritabanı seviyesinde** de zorunludur —
  uygulama katmanında hata olsa bile 5 KG altı kayıt fiziksel olarak eklenemez.

## Klasör Yapısı

```
app/                  Next.js sayfaları
components/            Arayüz bileşenleri
hooks/                 Supabase Realtime hook'ları
lib/supabase/          İstemci, tipler, sorgular
supabase/schema.sql    Veritabanı şeması
local-agent/           Kantar + yazıcı donanım köprüsü
```
