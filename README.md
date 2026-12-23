# Mahalle Kupası

Tarayıcıda çalışan, beşe beş, faulsüz pixel futbol oyunu. Kurulum ve derleme gerektirmez.

Oyna: https://mahallekupasi.enesodev.com

## Çalıştırma

```bash
python3 -m http.server 8437 --directory oyun
```

Sonra tarayıcıda `http://localhost:8437` adresini aç.

## Modlar

- **Kariyer:** Kendi takımını kur, para kazan, oyuncularını geliştir, transfer yap. Dört semt, her birinde üç maç ve bir patron.
- **Kupa:** Sekiz takımlı eleme.
- **Penaltılar:** Beş atış, eşitlikte seri. Şut tuşuyla vurulur, yukarı/aşağı ile kurtarılır.
- **Günlük görevler:** Her gün yenilenen üç görev, ödülü kariyer parası.
- **Hızlı maç** ve aynı klavyede **2 kişilik**.

## Tuşlar

| | Koş | Pas / oyuncu değiştir | Şut / kayarak müdahale | Depar |
|---|---|---|---|---|
| Tek kişi | WASD ya da oklar | J | K ya da Boşluk | L ya da Shift |
| 1. oyuncu | WASD | F | G | H |
| 2. oyuncu | Oklar | K | L | J |

Dokunmatik ekran ve oyun kolu desteği de var.

## Dosyalar

- `oyun/veri.js`: takımlar, özellikler, semtler, metinler
- `oyun/mac.js`: maç motoru ve yapay zekâ
- `oyun/kariyer.js`: kariyer modu
- `oyun/penalti.js`: penaltı modu
- `oyun/gorev.js`: günlük görevler
- `oyun/cizim.js`: pixel çizimler ve sahalar
- `oyun/ses.js`: ses efektleri ve müzik
- `oyun/kayit.js`: kayıtların açılışta denetlenmesi
- `oyun/_headers`: güvenlik başlıkları
- `sunucu/index.js`: http ziyaretçisini https'e yönlendirme
- `oyun/ekran.js`: kamera, girdi, menüler

## Yayına alma

Cloudflare Workers üzerinde durağan dosya olarak yayınlanır:

```bash
npx wrangler@4 deploy
```
