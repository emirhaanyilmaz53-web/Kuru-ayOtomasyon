# Çay Tasnif — Local Agent

Saha bilgisayarında sürekli arka planda çalışır:

1. Kantardan seri port üzerinden anlık ağırlık okur.
2. Kararlılık + 5 KG eşik kontrolünü uygular.
3. Eşik aşılınca barkod yazıcıyı otomatik tetikler.
4. Sonucu Supabase `transactions` tablosuna kalıcı yazar.
5. Anlık durumu (`station_state`) Realtime ile tüm ekranlara yayar.

## Kurulum

```bash
cd local-agent
npm install
cp .env.example .env
```

`.env` içini doldurun:

| Değişken | Açıklama |
|---|---|
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Settings → API. **service_role GİZLİDİR**, tarayıcıya/`.env.local`'a asla koymayın. |
| `STATION_ID`, `STATION_CODE` | `schema.sql` sonrası `stations` tablosundaki kayıt. |
| `SCALE_SERIAL_PORT` | Windows: Aygıt Yöneticisi → Bağlantı Noktaları (ör. `COM3`). Linux: `/dev/ttyUSB0`. |
| `PRINTER_IP` / `PRINTER_PORT` | Ağa bağlı yazıcı IP'si (genelde port `9100`). USB/seri ise `PRINTER_CONNECTION=SERIAL`. |

## Kantar protokolünü uyarlama

`scaleReader.js` içindeki `parseLine()`, "ST,GS,+00012.34,kg" tarzı yaygın sürekli-mod
çıktısını hedefler. Cihazınızın kılavuzundaki formata göre regex'i güncelleyin. Emin
değilseniz `SCALE_STABILITY_MODE=SOFTWARE` bırakın (stabilite yazılımsal hesaplanır).

## Çalıştırma

```bash
npm start
```

## Üretimde sürekli çalıştırma

- **Windows:** [NSSM](https://nssm.cc/) ile servis kaydedin veya Görev Zamanlayıcı'da
  "oturum açılışında başlat" kuralı oluşturun.
- **Linux/Mac:** `pm2 start index.js --name cay-tasnif-agent && pm2 save && pm2 startup`

## Bilinen sınırlamalar

- Barkod sıra numarası bellekte tutulur; agent yeniden başlarsa sıfırlanır (çok
  istasyonlu/yoğun kurulumlarda Supabase'de kalıcı sayaca taşınabilir).
- Yazdırma hatasında sistem kilitli kalır, çuvalın kaldırılıp tekrar konmasını bekler
  (bilinçli tercih — sessiz otomatik tekrar deneme yapmaz).
