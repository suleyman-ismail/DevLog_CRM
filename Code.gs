/**
 * DevLog CRM — Uygulama Geliştirme & Günlük İş Takip Aracı
 * Google Sheets + Google Apps Script (V8)
 *
 * Kurulum:
 * 1) Yeni bir Google E-Tablo açın -> Uzantılar -> Apps Script.
 * 2) Code.gs ve Index.html dosyalarını yapıştırın (ve appsscript.json ayarlarını güncelleyin).
 * 3) setupSheets() fonksiyonunu bir kez çalıştırıp izinleri onaylayın.
 * 4) Dağıt -> Yeni dağıtım -> Web uygulaması olarak yayınlayın.
 */

const CONFIG = {
  VERSION: '1.0.0',
  APP_TITLE: 'DevLog CRM',
  TIMEZONE: 'Europe/Sofia',
  SHEETS: {
    APPS: 'Uygulamalar',
    TASKS: 'Isler',
    SETTINGS: 'Ayarlar'
  },
  HEADERS: {
    APPS: [
      'id',
      'ad',
      'kategori',
      'durum',
      'sorumlu',
      'repo_url',
      'notlar',
      'olusturma_tarihi'
    ],
    TASKS: [
      'id',
      'tarih',
      'uygulama_id',
      'uygulama_adi',
      'baslik',
      'kategori',
      'durum',
      'oncelik',
      'sure_saat',
      'sorumlu',
      'detay',
      'engel_notu',
      'link',
      'olusturma_zamani',
      'guncelleme_zamani'
    ],
    SETTINGS: ['anahtar', 'deger']
  },
  DEFAULTS: {
    marka_adi: 'DevLog CRM',
    gunluk_hedef_saat: '8',
    ekip_uyeleri: 'Yönetici,Geliştirici 1,Geliştirici 2',
    varsayilan_sorumlu: 'Yönetici'
  },
  ENUMS: {
    TASK_CATEGORIES: [
      'Özellik',
      'Hata Düzeltme',
      'Tasarım / UI',
      'Altyapı / Deploy',
      'Test / QA',
      'Dokümantasyon',
      'Toplantı / Planlama'
    ],
    TASK_STATUSES: [
      'Planlandı',
      'Devam Ediyor',
      'İncelemede',
      'Tamamlandı',
      'Bloklandı'
    ],
    TASK_PRIORITIES: ['Yüksek', 'Orta', 'Düşük'],
    APP_STATUSES: ['Aktif', 'Geliştirmede', 'Bakımda', 'Arşiv'],
    APP_CATEGORIES: ['Web Uygulaması', 'SaaS / CRM', 'Mobil Uygulama', 'Otomasyon / Script', 'API / Backend']
  }
};

/* =========================================================
 * Web App Girişi & E-Tablo Menüsü
 * ========================================================= */

function doGet() {
  ensureSheetsInitialized_();
  const template = HtmlService.createTemplateFromFile('Index');
  return template
    .evaluate()
    .setTitle(CONFIG.APP_TITLE + ' — Günlük Uygulama İş Takibi')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('DevLog CRM')
    .addItem('Sayfaları Kur / Kontrol Et', 'setupSheets')
    .addItem('Örnek Verileri Yükle', 'seedSampleData')
    .addSeparator()
    .addItem('Web Uygulaması Bilgisi', 'showWebAppInfo')
    .addToUi();
}

function showWebAppInfo() {
  let url = '';
  try {
    url = ScriptApp.getService().getUrl() || '';
  } catch (err) {
    url = '';
  }
  const msg = url
    ? 'Aktif Web Uygulaması URL:\n' + url
    : 'Henüz web uygulaması olarak dağıtılmadı.\nApps Script editöründe: Dağıt → Yeni dağıtım → Web uygulaması.';
  SpreadsheetApp.getUi().alert('DevLog CRM', msg, SpreadsheetApp.getUi().ButtonSet.OK);
}

/* =========================================================
 * Kurulum ve Örnek Veri
 * ========================================================= */

function setupSheets() {
  const ss = getSpreadsheet_();
  ensureSheetWithHeaders_(ss, CONFIG.SHEETS.APPS, CONFIG.HEADERS.APPS, '#312e81');
  ensureSheetWithHeaders_(ss, CONFIG.SHEETS.TASKS, CONFIG.HEADERS.TASKS, '#312e81');
  ensureSheetWithHeaders_(ss, CONFIG.SHEETS.SETTINGS, CONFIG.HEADERS.SETTINGS, '#312e81');

  const settingsSheet = ss.getSheetByName(CONFIG.SHEETS.SETTINGS);
  const existingKeys = readKeyValue_(settingsSheet);
  const rowsToAppend = [];
  Object.keys(CONFIG.DEFAULTS).forEach(function (key) {
    if (!(key in existingKeys)) {
      rowsToAppend.push([key, CONFIG.DEFAULTS[key]]);
    }
  });
  if (rowsToAppend.length > 0) {
    settingsSheet
      .getRange(settingsSheet.getLastRow() + 1, 1, rowsToAppend.length, 2)
      .setValues(rowsToAppend);
  }

  // Kolon genişlikleri & temel format
  try {
    ss.getSheetByName(CONFIG.SHEETS.APPS).setFrozenRows(1);
    ss.getSheetByName(CONFIG.SHEETS.TASKS).setFrozenRows(1);
    ss.getSheetByName(CONFIG.SHEETS.SETTINGS).setFrozenRows(1);
  } catch (err) {
    // Sessiz geç
  }

  return { ok: true, message: 'Sayfalar hazır.' };
}

function seedSampleData() {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    ensureSheetsInitialized_();
    const ss = getSpreadsheet_();
    const appSheet = ss.getSheetByName(CONFIG.SHEETS.APPS);
    const taskSheet = ss.getSheetByName(CONFIG.SHEETS.TASKS);

    const today = todayStr_();
    const yesterday = shiftDateStr_(today, -1);
    const twoDaysAgo = shiftDateStr_(today, -2);
    const now = nowIso_();

    if (appSheet.getLastRow() <= 1) {
      const sampleApps = [
        ['APP-1001', 'Örnek Web Portalı', 'Web Uygulaması', 'Aktif', 'Yönetici', '', 'Örnek kayıt — düzenleyebilir veya silebilirsiniz.', today],
        ['APP-1002', 'Saha Mobil Uygulaması', 'Mobil Uygulama', 'Geliştirmede', 'Geliştirici 1', '', 'Örnek mobil uygulama kaydı.', today],
        ['APP-1003', 'Teklif Otomasyon Aracı', 'Otomasyon / Script', 'Bakımda', 'Geliştirici 2', '', 'Örnek otomasyon script kaydı.', today]
      ];
      appSheet.getRange(2, 1, sampleApps.length, CONFIG.HEADERS.APPS.length).setValues(sampleApps);
    }

    if (taskSheet.getLastRow() <= 1) {
      const sampleTasks = [
        [generateId_('IS'), today, 'APP-1001', 'Örnek Web Portalı', 'Giriş ekranı mobil uyum düzeltmesi', 'Tasarım / UI', 'Tamamlandı', 'Yüksek', 2.5, 'Yönetici', 'Küçük ekranlarda buton taşması giderildi.', '', '', now, now],
        [generateId_('IS'), today, 'APP-1002', 'Saha Mobil Uygulaması', 'Çevrimdışı form kayıt akışı', 'Özellik', 'Devam Ediyor', 'Yüksek', 3, 'Geliştirici 1', 'Yerel önbellek ve senkronizasyon sırası hazırlanıyor.', 'Test cihazında izin ayarı bekleniyor.', '', now, now],
        [generateId_('IS'), yesterday, 'APP-1003', 'Teklif Otomasyon Aracı', 'PDF çıktı başlık hatası', 'Hata Düzeltme', 'İncelemede', 'Orta', 1.5, 'Geliştirici 2', 'Türkçe karakter kodlaması güncellendi.', '', '', now, now],
        [generateId_('IS'), twoDaysAgo, 'APP-1001', 'Örnek Web Portalı', 'Haftalık yedekleme kontrolü', 'Altyapı / Deploy', 'Tamamlandı', 'Düşük', 1, 'Yönetici', 'Otomatik yedeklerin çalıştığı doğrulandı.', '', '', now, now]
      ];
      taskSheet.getRange(2, 1, sampleTasks.length, CONFIG.HEADERS.TASKS.length).setValues(sampleTasks);
    }

    return { ok: true, message: 'Örnek veriler yüklendi.' };
  } finally {
    lock.releaseLock();
  }
}

/* =========================================================
 * Frontend API (google.script.run)
 * ========================================================= */

function getBootstrapData() {
  ensureSheetsInitialized_();
  const ss = getSpreadsheet_();
  const apps = readObjects_(ss.getSheetByName(CONFIG.SHEETS.APPS), CONFIG.HEADERS.APPS);
  const tasks = readObjects_(ss.getSheetByName(CONFIG.SHEETS.TASKS), CONFIG.HEADERS.TASKS)
    .map(function (t) {
      t.tarih = normalizeDateValue_(t.tarih);
      t.sure_saat = Number(t.sure_saat) || 0;
      return t;
    })
    .sort(function (a, b) {
      if (a.tarih !== b.tarih) return a.tarih < b.tarih ? 1 : -1;
      return String(b.olusturma_zamani || '').localeCompare(String(a.olusturma_zamani || ''));
    });

  const rawSettings = readKeyValue_(ss.getSheetByName(CONFIG.SHEETS.SETTINGS));
  const settings = {
    marka_adi: String(rawSettings.marka_adi || CONFIG.DEFAULTS.marka_adi),
    gunluk_hedef_saat: Number(rawSettings.gunluk_hedef_saat || CONFIG.DEFAULTS.gunluk_hedef_saat) || 8,
    ekip_uyeleri: parseMembers_(rawSettings.ekip_uyeleri || CONFIG.DEFAULTS.ekip_uyeleri),
    varsayilan_sorumlu: String(rawSettings.varsayilan_sorumlu || CONFIG.DEFAULTS.varsayilan_sorumlu)
  };

  let userEmail = '';
  try {
    userEmail = Session.getActiveUser().getEmail() || '';
  } catch (err) {
    userEmail = '';
  }

  return {
    ok: true,
    version: CONFIG.VERSION,
    serverDate: todayStr_(),
    userEmail: userEmail,
    enums: CONFIG.ENUMS,
    settings: settings,
    apps: apps.map(function (a) {
      a.olusturma_tarihi = normalizeDateValue_(a.olusturma_tarihi);
      return a;
    }),
    tasks: tasks
  };
}

function saveTask(payload) {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Geçersiz iş verisi.');
  }
  const baslik = String(payload.baslik || '').trim();
  if (!baslik) {
    throw new Error('İş başlığı zorunludur.');
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    ensureSheetsInitialized_();
    const ss = getSpreadsheet_();
    const taskSheet = ss.getSheetByName(CONFIG.SHEETS.TASKS);
    const appSheet = ss.getSheetByName(CONFIG.SHEETS.APPS);

    const apps = readObjects_(appSheet, CONFIG.HEADERS.APPS);
    let appId = String(payload.uygulama_id || '').trim();
    let appName = String(payload.uygulama_adi || '').trim();
    const foundApp = apps.find(function (a) {
      return a.id === appId || (!appId && a.ad.toLowerCase() === appName.toLowerCase());
    });
    if (foundApp) {
      appId = foundApp.id;
      appName = foundApp.ad;
    } else if (!appName) {
      appName = 'Genel';
      appId = appId || 'APP-GENEL';
    }

    const kategori = validateEnum_(payload.kategori, CONFIG.ENUMS.TASK_CATEGORIES, 'Özellik');
    const durum = validateEnum_(payload.durum, CONFIG.ENUMS.TASK_STATUSES, 'Devam Ediyor');
    const oncelik = validateEnum_(payload.oncelik, CONFIG.ENUMS.TASK_PRIORITIES, 'Orta');
    const tarih = isValidDateStr_(payload.tarih) ? String(payload.tarih).trim() : todayStr_();
    const sureSaat = clampNumber_(payload.sure_saat, 0, 24, 1);
    const now = nowIso_();

    const id = String(payload.id || '').trim() || generateId_('IS');
    const existingRowIndex = findRowIndexById_(taskSheet, id);

    let createdAt = now;
    if (existingRowIndex > 0) {
      const prevCreated = taskSheet.getRange(existingRowIndex, 14).getValue();
      if (prevCreated) createdAt = String(prevCreated);
    }

    const rowValues = [
      sanitizeCell_(id),
      tarih,
      sanitizeCell_(appId),
      sanitizeCell_(appName),
      sanitizeCell_(baslik),
      sanitizeCell_(kategori),
      sanitizeCell_(durum),
      sanitizeCell_(oncelik),
      sureSaat,
      sanitizeCell_(String(payload.sorumlu || '').trim()),
      sanitizeCell_(String(payload.detay || '').trim()),
      sanitizeCell_(String(payload.engel_notu || '').trim()),
      sanitizeUrl_(String(payload.link || '').trim()),
      createdAt,
      now
    ];

    if (existingRowIndex > 0) {
      taskSheet.getRange(existingRowIndex, 1, 1, rowValues.length).setValues([rowValues]);
    } else {
      taskSheet.appendRow(rowValues);
    }

    return {
      ok: true,
      task: {
        id: id,
        tarih: tarih,
        uygulama_id: appId,
        uygulama_adi: appName,
        baslik: baslik,
        kategori: kategori,
        durum: durum,
        oncelik: oncelik,
        sure_saat: sureSaat,
        sorumlu: String(payload.sorumlu || '').trim(),
        detay: String(payload.detay || '').trim(),
        engel_notu: String(payload.engel_notu || '').trim(),
        link: sanitizeUrl_(String(payload.link || '').trim()),
        olusturma_zamani: createdAt,
        guncelleme_zamani: now
      }
    };
  } finally {
    lock.releaseLock();
  }
}

function updateTaskStatus(id, newStatus) {
  const cleanId = String(id || '').trim();
  if (!cleanId) throw new Error('İş ID gerekli.');
  const status = validateEnum_(newStatus, CONFIG.ENUMS.TASK_STATUSES, null);
  if (!status) throw new Error('Geçersiz durum.');

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    ensureSheetsInitialized_();
    const sheet = getSpreadsheet_().getSheetByName(CONFIG.SHEETS.TASKS);
    const rowIdx = findRowIndexById_(sheet, cleanId);
    if (rowIdx < 2) throw new Error('Kayıt bulunamadı.');

    const now = nowIso_();
    sheet.getRange(rowIdx, 7).setValue(sanitizeCell_(status));
    sheet.getRange(rowIdx, 15).setValue(now);
    return { ok: true, id: cleanId, durum: status, guncelleme_zamani: now };
  } finally {
    lock.releaseLock();
  }
}

function deleteTask(id) {
  const cleanId = String(id || '').trim();
  if (!cleanId) throw new Error('İş ID gerekli.');

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    ensureSheetsInitialized_();
    const sheet = getSpreadsheet_().getSheetByName(CONFIG.SHEETS.TASKS);
    const rowIdx = findRowIndexById_(sheet, cleanId);
    if (rowIdx < 2) throw new Error('Kayıt bulunamadı.');
    sheet.deleteRow(rowIdx);
    return { ok: true, id: cleanId };
  } finally {
    lock.releaseLock();
  }
}

function saveApp(payload) {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Geçersiz uygulama verisi.');
  }
  const ad = String(payload.ad || '').trim();
  if (!ad) throw new Error('Uygulama adı zorunludur.');

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    ensureSheetsInitialized_();
    const ss = getSpreadsheet_();
    const sheet = ss.getSheetByName(CONFIG.SHEETS.APPS);

    const id = String(payload.id || '').trim() || generateId_('APP');
    const kategori = validateEnum_(payload.kategori, CONFIG.ENUMS.APP_CATEGORIES, 'Web Uygulaması');
    const durum = validateEnum_(payload.durum, CONFIG.ENUMS.APP_STATUSES, 'Aktif');
    const sorumlu = String(payload.sorumlu || '').trim();
    const repoUrl = sanitizeUrl_(String(payload.repo_url || '').trim());
    const notlar = String(payload.notlar || '').trim();
    const rowIdx = findRowIndexById_(sheet, id);
    let olusturma = todayStr_();

    if (rowIdx > 0) {
      const prevDate = sheet.getRange(rowIdx, 8).getValue();
      if (prevDate) olusturma = normalizeDateValue_(prevDate);
    }

    const rowValues = [
      sanitizeCell_(id),
      sanitizeCell_(ad),
      sanitizeCell_(kategori),
      sanitizeCell_(durum),
      sanitizeCell_(sorumlu),
      repoUrl,
      sanitizeCell_(notlar),
      olusturma
    ];

    if (rowIdx > 0) {
      sheet.getRange(rowIdx, 1, 1, rowValues.length).setValues([rowValues]);
      // İlgili işlerdeki uygulama_adi alanını senkron tut
      const taskSheet = ss.getSheetByName(CONFIG.SHEETS.TASKS);
      const lastTaskRow = taskSheet.getLastRow();
      if (lastTaskRow >= 2) {
        const range = taskSheet.getRange(2, 3, lastTaskRow - 1, 2);
        const vals = range.getValues();
        let changed = false;
        for (let i = 0; i < vals.length; i++) {
          if (String(vals[i][0]) === id && String(vals[i][1]) !== ad) {
            vals[i][1] = sanitizeCell_(ad);
            changed = true;
          }
        }
        if (changed) range.setValues(vals);
      }
    } else {
      sheet.appendRow(rowValues);
    }

    return {
      ok: true,
      app: {
        id: id,
        ad: ad,
        kategori: kategori,
        durum: durum,
        sorumlu: sorumlu,
        repo_url: repoUrl,
        notlar: notlar,
        olusturma_tarihi: olusturma
      }
    };
  } finally {
    lock.releaseLock();
  }
}

function deleteApp(id) {
  const cleanId = String(id || '').trim();
  if (!cleanId) throw new Error('Uygulama ID gerekli.');

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    ensureSheetsInitialized_();
    const sheet = getSpreadsheet_().getSheetByName(CONFIG.SHEETS.APPS);
    const rowIdx = findRowIndexById_(sheet, cleanId);
    if (rowIdx < 2) throw new Error('Uygulama bulunamadı.');
    sheet.deleteRow(rowIdx);
    return { ok: true, id: cleanId };
  } finally {
    lock.releaseLock();
  }
}

function saveSettings(payload) {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Geçersiz ayar verisi.');
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    ensureSheetsInitialized_();
    const sheet = getSpreadsheet_().getSheetByName(CONFIG.SHEETS.SETTINGS);
    const markaAdi = String(payload.marka_adi || CONFIG.DEFAULTS.marka_adi).trim() || CONFIG.DEFAULTS.marka_adi;
    const gunlukHedef = String(clampNumber_(payload.gunluk_hedef_saat, 1, 24, 8));
    const membersArr = Array.isArray(payload.ekip_uyeleri)
      ? payload.ekip_uyeleri
      : parseMembers_(payload.ekip_uyeleri);
    const ekipUyeleri = membersArr.join(',') || CONFIG.DEFAULTS.ekip_uyeleri;
    const varsayilanSorumlu = String(payload.varsayilan_sorumlu || membersArr[0] || CONFIG.DEFAULTS.varsayilan_sorumlu).trim();

    const rows = [
      ['marka_adi', sanitizeCell_(markaAdi)],
      ['gunluk_hedef_saat', gunlukHedef],
      ['ekip_uyeleri', sanitizeCell_(ekipUyeleri)],
      ['varsayilan_sorumlu', sanitizeCell_(varsayilanSorumlu)]
    ];

    const lastRow = sheet.getLastRow();
    if (lastRow >= 2) {
      sheet.getRange(2, 1, lastRow - 1, 2).clearContent();
    }
    sheet.getRange(2, 1, rows.length, 2).setValues(rows);

    return {
      ok: true,
      settings: {
        marka_adi: markaAdi,
        gunluk_hedef_saat: Number(gunlukHedef),
        ekip_uyeleri: parseMembers_(ekipUyeleri),
        varsayilan_sorumlu: varsayilanSorumlu
      }
    };
  } finally {
    lock.releaseLock();
  }
}

function exportDailySummary(dateStr) {
  ensureSheetsInitialized_();
  const targetDate = isValidDateStr_(dateStr) ? String(dateStr).trim() : todayStr_();
  const ss = getSpreadsheet_();
  const tasks = readObjects_(ss.getSheetByName(CONFIG.SHEETS.TASKS), CONFIG.HEADERS.TASKS)
    .map(function (t) {
      t.tarih = normalizeDateValue_(t.tarih);
      t.sure_saat = Number(t.sure_saat) || 0;
      return t;
    })
    .filter(function (t) {
      return t.tarih === targetDate;
    });

  const totalHours = tasks.reduce(function (sum, t) {
    return sum + t.sure_saat;
  }, 0);
  const done = tasks.filter(function (t) {
    return t.durum === 'Tamamlandı';
  });
  const active = tasks.filter(function (t) {
    return t.durum === 'Devam Ediyor' || t.durum === 'İncelemede' || t.durum === 'Planlandı';
  });
  const blocked = tasks.filter(function (t) {
    return t.durum === 'Bloklandı';
  });

  const lines = [];
  lines.push('📅 Günlük Uygulama Özeti — ' + targetDate);
  lines.push('Toplam: ' + tasks.length + ' iş | ' + formatHours_(totalHours) + ' saat');
  lines.push('');

  if (done.length > 0) {
    lines.push('✅ Tamamlananlar (' + done.length + ')');
    done.forEach(function (t) {
      lines.push('- [' + t.uygulama_adi + '] ' + t.baslik + ' (' + formatHours_(t.sure_saat) + 's' + (t.sorumlu ? ', ' + t.sorumlu : '') + ')');
    });
    lines.push('');
  }

  if (active.length > 0) {
    lines.push('🔄 Devam Eden / Planlı (' + active.length + ')');
    active.forEach(function (t) {
      lines.push('- [' + t.uygulama_adi + '] ' + t.baslik + ' — ' + t.durum + ' (' + formatHours_(t.sure_saat) + 's)');
    });
    lines.push('');
  }

  if (blocked.length > 0) {
    lines.push('⛔ Bloklananlar (' + blocked.length + ')');
    blocked.forEach(function (t) {
      lines.push('- [' + t.uygulama_adi + '] ' + t.baslik + (t.engel_notu ? ' → ' + t.engel_notu : ''));
    });
    lines.push('');
  }

  if (tasks.length === 0) {
    lines.push('Bu tarihte kayıtlı iş bulunmuyor.');
  }

  return {
    ok: true,
    date: targetDate,
    totalTasks: tasks.length,
    totalHours: totalHours,
    summaryText: lines.join('\n').trim()
  };
}

/* =========================================================
 * Yardımcı Fonksiyonlar
 * ========================================================= */

function getSpreadsheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error('Bu script bir Google E-Tablo\'ya bağlı olmalıdır (Uzantılar → Apps Script).');
  }
  return ss;
}

function ensureSheetsInitialized_() {
  const ss = getSpreadsheet_();
  const hasAll =
    ss.getSheetByName(CONFIG.SHEETS.APPS) &&
    ss.getSheetByName(CONFIG.SHEETS.TASKS) &&
    ss.getSheetByName(CONFIG.SHEETS.SETTINGS);
  if (!hasAll) {
    setupSheets();
  }
}

function ensureSheetWithHeaders_(ss, name, headers, headerBg) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  const firstRow = sheet.getRange(1, 1, 1, headers.length).getValues()[0];
  const isEmpty = firstRow.every(function (v) {
    return v === '' || v === null;
  });
  if (isEmpty) {
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setValues([headers]);
    headerRange.setBackground(headerBg).setFontColor('#ffffff').setFontWeight('bold');
  }
  return sheet;
}

function readObjects_(sheet, headers) {
  if (!sheet) return [];
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  const values = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
  const result = [];
  for (let i = 0; i < values.length; i++) {
    const row = values[i];
    if (!row[0] && !row[1] && !row[4]) continue;
    const obj = {};
    for (let j = 0; j < headers.length; j++) {
      obj[headers[j]] = row[j] instanceof Date ? normalizeDateValue_(row[j]) : row[j];
    }
    result.push(obj);
  }
  return result;
}

function readKeyValue_(sheet) {
  const map = {};
  if (!sheet) return map;
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return map;
  const values = sheet.getRange(2, 1, lastRow - 1, 2).getValues();
  for (let i = 0; i < values.length; i++) {
    const key = String(values[i][0] || '').trim();
    if (key) {
      map[key] = values[i][1];
    }
  }
  return map;
}

function findRowIndexById_(sheet, id) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;
  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0]).trim() === id) {
      return i + 2;
    }
  }
  return -1;
}

function generateId_(prefix) {
  const datePart = Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'yyyyMMdd');
  const randPart = Math.random().toString(36).substring(2, 6).toUpperCase();
  return prefix + '-' + datePart + '-' + randPart;
}

function todayStr_() {
  return Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'yyyy-MM-dd');
}

function shiftDateStr_(dateStr, days) {
  const parts = String(dateStr).split('-');
  const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  dt.setDate(dt.getDate() + days);
  return Utilities.formatDate(dt, CONFIG.TIMEZONE, 'yyyy-MM-dd');
}

function nowIso_() {
  return Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "yyyy-MM-dd'T'HH:mm:ss");
}

function normalizeDateValue_(val) {
  if (!val) return '';
  if (val instanceof Date) {
    return Utilities.formatDate(val, CONFIG.TIMEZONE, 'yyyy-MM-dd');
  }
  const s = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const parsed = new Date(s);
  if (!isNaN(parsed.getTime())) {
    return Utilities.formatDate(parsed, CONFIG.TIMEZONE, 'yyyy-MM-dd');
  }
  return s;
}

function isValidDateStr_(val) {
  return typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val.trim());
}

function validateEnum_(val, allowed, fallback) {
  const s = String(val || '').trim();
  return allowed.indexOf(s) !== -1 ? s : fallback;
}

function clampNumber_(val, min, max, fallback) {
  const n = Number(String(val).replace(',', '.'));
  if (isNaN(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n * 100) / 100));
}

function parseMembers_(raw) {
  const parts = String(raw || '')
    .split(',')
    .map(function (s) {
      return s.trim();
    })
    .filter(function (s) {
      return Boolean(s);
    });
  return parts.length > 0 ? parts : ['Yönetici'];
}

function sanitizeCell_(val) {
  const s = String(val === null || val === undefined ? '' : val);
  if (/^[=+\-@\t\r]/.test(s)) {
    return "'" + s;
  }
  return s;
}

function sanitizeUrl_(val) {
  const s = String(val || '').trim();
  if (!s) return '';
  if (/^https?:\/\//i.test(s)) return s;
  return '';
}

function formatHours_(n) {
  const val = Number(n) || 0;
  return Number.isInteger(val) ? String(val) : val.toFixed(1).replace('.', ',');
}
