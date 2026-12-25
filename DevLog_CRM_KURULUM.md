# DevLog CRM — Kurulum Rehberi (2 Dakika)

Bu proje, geliştirdiğiniz uygulamalar için günlük yapılan işlerin takibini yapan bağımsız bir **Google Sheets + Google Apps Script** aracıdır.

## Yöntem 1: Kopyala–Yapıştır ile Kurulum (En Hızlı)

1. Google Drive'da yeni bir **Google E-Tablo** oluşturun ve adını `DevLog CRM` yapın.
2. Menüden **Uzantılar → Apps Script** açın.
3. Soldaki `Kod.gs` içeriğini silip bu klasördeki `Code.gs` dosyasını yapıştırın (`Ctrl+S` / `Cmd+S`).
4. `+` (Dosya ekle → HTML) seçin, adını **`Index`** koyun (`Index.html`) ve buradaki `Index.html` içeriğini yapıştırın.
5. (Önerilen) Proje Ayarları → **"appsscript.json" manifest dosyasını düzenleyicide göster** açıp `appsscript.json` içeriğini yapıştırın (`Europe/Sofia` saat dilimi).
6. Üstten **`setupSheets`** fonksiyonunu seçip **Çalıştır** deyin ve Google izinlerini onaylayın. İsterseniz ardından `seedSampleData` ile örnek kayıtları yükleyebilirsiniz.
7. Sağ üstten **Dağıt → Yeni dağıtım → Web uygulaması** seçin:
   - *Çalıştırma*: **Ben**
   - *Erişim*: Yalnızca sizin için **Yalnızca ben**; ekip ile paylaşacaksanız Google Workspace içi veya **Herkes** (ihtiyaca göre).
8. Verilen `/exec` linkini kaydedin ve telefon/masaüstü ana ekranına kısayol ekleyin.

## Yöntem 2: `clasp` ile Kurulum (Geliştiriciler İçin)

```bash
clasp login
clasp create --type sheets --title "DevLog CRM"
clasp push
clasp open
```

## Kullanım İpuçları

- **Klavye kısayolları:** `N` yeni iş açar, `/` aramaya odaklar, `Esc` pencereyi kapatır.
- **Günlük Özet:** **Günlük Rapor** sekmesinden seçtiğiniz günün WhatsApp/e-posta özetini tek tıkla kopyalayabilirsiniz.
- **CSV Dışa Aktarma:** **İş Takibi** sekmesindeki `CSV İndir` filtrelenen işleri Excel uyumlu indirir.
- **Koyu/Açık Tema:** Sağ üstteki güneş/ay ikonu ile anında geçebilirsiniz.
