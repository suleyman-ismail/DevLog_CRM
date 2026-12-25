# DevLog CRM

Geliştirdiğiniz uygulamalar için günlük yapılan işlerin takibini sağlayan, **GitHub Pages arayüzü + Google Sheets / Apps Script JSON API** tabanlı hafif web CRM uygulaması.

## Canlı Çalışma Mimarisi

```mermaid
flowchart LR
    U[Tarayıcı / Mobil PWA] -->|HTTPS| GH[GitHub Pages
index.html]
    GH -->|POST text/plain + Token| GAS[Apps Script API
Code.gs]
    GAS -->|LockService| S[(Google E-Tablo
Uygulamalar · Isler · Ayarlar)]
```

## Özellikler

- **Özet Ekranı:** Günlük KPI kartları, hedef süre çubuğu, son 7 gün saat grafiği ve tek satırda **Hızlı Günlük İş Ekle**.
- **İş Takibi (Tablo & Pano):** İnce zebra satırlı filtrelenebilir tablo + 5 kolonlu Kanban pano, tek tıkla durum değiştirme ve CSV indirme.
- **Uygulama Envanteri:** Her uygulama için açık/biten iş sayısı, toplam saat ve son aktivite tarihi.
- **Günlük Rapor:** Seçili gün için WhatsApp / e-posta paylaşımına hazır kopyalanabilir özet.
- **Güvenli API Erişimi:** Şifre/token yalnızca Apps Script `Script Properties` (`DEVLOG_TOKEN`) ve tarayıcının `localStorage` alanında tutulur; kod deposuna hiçbir gizli bilgi yazılmaz.

## Dosyalar

| Dosya | Açıklama |
|---|---|
| `index.html` / `Index.html` | GitHub Pages & Apps Script uyumlu tek sayfa arayüz |
| `manifest.json` | Mobil ana ekrana eklenebilir PWA manifesti |
| `Code.gs` | Google Sheets kurulumu, token korumalı JSON API (`doPost`) ve menü |
| `appsscript.json` | V8 runtime, saat dilimi (`Europe/Sofia`) ve Web App manifesti |
| `DevLog_CRM_KURULUM.md` | Adım adım kurulum rehberi |

## Kurulum

Ayrıntılar için [`DevLog_CRM_KURULUM.md`](DevLog_CRM_KURULUM.md) dosyasını inceleyin.
