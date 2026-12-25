# DevLog CRM

Geliştirdiğiniz uygulamalar için günlük yapılan işlerin takibini sağlayan, **Google Sheets + Google Apps Script** tabanlı, kurulumu basit ve hafif web CRM uygulaması.

## Özellikler

- **Özet Ekranı:** Günlük KPI kartları, hedef süre çubuğu, son 7 gün SVG saat grafiği ve tek satırda **Hızlı Günlük İş Ekle**.
- **İş Takibi (Tablo & Pano):** İnce zebra satırlı filtrelenebilir tablo + 5 kolonlu Kanban pano (`Planlandı`, `Devam Ediyor`, `İncelemede`, `Tamamlandı`, `Bloklandı`), tek tıkla durum değiştirme ve CSV indirme.
- **Uygulama Envanteri:** Her uygulama için açık/biten iş sayısı, toplam saat, son aktivite tarihi ve hızlı iş ekleme.
- **Günlük Rapor:** Seçili gün için WhatsApp / e-posta paylaşımına hazır kopyalanabilir özet.
- **Güvenli Sheets Altyapısı:** `LockService` ile eşzamanlı yazma kilidi, formül enjeksiyonuna karşı hücre temizleme (`sanitizeCell_`), URL doğrulama (`sanitizeUrl_`), koyu/açık tema ve klavye kısayolları (`N`, `/`, `Esc`).

## Mimari

```mermaid
flowchart LR
    U[Tarayıcı / Mobil] -->|google.script.run| G[Apps Script Web App\nCode.gs + Index.html]
    G -->|LockService + okuma/yazma| S[(Google E-Tablo\nUygulamalar · Isler · Ayarlar)]
```

## Dosyalar

| Dosya | Açıklama |
|---|---|
| `Code.gs` | Google Sheets otomatik kurulumu, menü ve API fonksiyonları |
| `Index.html` | Tailwind CSS tabanlı tek sayfa arayüz (açık/koyu tema, yerel önizleme destekli) |
| `appsscript.json` | V8 runtime, saat dilimi (`Europe/Sofia`) ve web uygulaması manifesti |
| `DevLog_CRM_KURULUM.md` | 2 dakikalık adım adım kurulum rehberi |

## Hızlı Başlangıç

Ayrıntılar için [`DevLog_CRM_KURULUM.md`](DevLog_CRM_KURULUM.md) dosyasını inceleyin.
