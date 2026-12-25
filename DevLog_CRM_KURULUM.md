# DevLog CRM — Kurulum Rehberi

Bu uygulama diğer projeleriniz gibi **GitHub Pages** arayüzü üzerinden çalışır; verileriniz kendi **Google E-Tablo** dosyanızda güvenle saklanır.

## 1. Google E-Tablo & Apps Script API

1. Google E-Tablo'da **Uzantılar → Apps Script** açın (veya `clasp push --force && clasp deploy` kullanın).
2. `Code.gs`, `Index.html` ve `appsscript.json` dosyalarını yükleyip **Dağıt → Yeni dağıtım → Web uygulaması** (`Erişim: Herkes / ANYONE_ANONYMOUS`) olarak yayınlayın.
3. E-Tablo sayfasını yenileyin ve üst menüden **DevLog CRM → API Erişim Şifresi Ayarla** seçin. En az 8 karakterli bir şifre girin (boş bırakırsanız otomatik güvenli token üretilir).

## 2. GitHub Pages Arayüzünü Bağlama

1. GitHub Pages adresini açın: `https://suleyman-ismail.github.io/DevLog_CRM/`
2. İlk açılışta **API Bağlantısı** penceresine:
   - Apps Script **Web App URL (`/exec`)**
   - Oluşturduğunuz **API Erişim Şifresi (Token)**
   değerlerini girin ve **Bağlan** deyin.
3. Bu bilgiler yalnızca cihazınızın tarayıcısında (`localStorage`) saklanır; GitHub deposuna asla kaydedilmez.

## Güvenlik Notları

- `DEVLOG_TOKEN` tanımlanmamışsa dışarıdan gelen tüm API istekleri otomatik reddedilir.
- Erişimi iptal etmek için E-Tablo menüsünden **DevLog CRM → API Erişim Şifresini Sıfırla** seçebilirsiniz.
- İsterseniz giriş ekranındaki **Önizleme Modu** ile kurulum yapmadan arayüzü deneyebilirsiniz.
