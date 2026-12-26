package io.github.aterist.dunkuben;

import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.DialogInterface;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.net.Uri;
import android.os.SystemClock;
import android.provider.Settings;
import android.system.ErrnoException;
import android.system.OsConstants;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Arrays;
import java.util.HashSet;

/**
 * Yeni sürüm: sayısına bakar, "Güncelle"ye basılınca indirir, denetler ve Android'in kurulum ekranını açar.
 * Oyunun sayfası bu istekleri yapmaz; ana ekrandaki tuşu assets/guncelle.js çizer, durumu buradan alır.
 * Kurulum ekranı yalnızca oyuncu ana ekrandayken açılır, süren run'ı bölmez. Sorun çıkarsa oyun olduğu gibi oynanır, tuş yeniden dener.
 */
class Guncelle {
 static final String SURUMLER = "https://github.com/Aterist/dunku-ben/releases/latest";
 static final String APK = "/download/Dunku-Ben.apk", ETIKET = "/releases/tag/v1.0.";
 static final int IZIN = 2;
 private static final String YARIM = "yarim.apk";

 /** Oyuncuya söylenecek sorun: "yer" (telefonda yer yok) ya da "bozuk" (dosya bu uygulamanın yeni sürümü değil). */
 private static class Sorun extends IOException { Sorun(String m) { super(m); } }

 private final Ana ana;
 private final String kaynak;
 private final boolean deneme;
 private long bakildi;
 private int surum, yuzde;
 private boolean iniyor;
 private String durum = ""; // "", iniyor, hazir, izin, ag, yer, bozuk: metinleri assets/guncelle.js'te

 Guncelle(Ana a) {
  ana = a;
  // Otomatik denemenin kendi sunucusu. Yayınlanan uygulama hata ayıklanabilir olmadığı için bunu hiç okumaz.
  String k = (a.getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) == 0 ? null : a.getIntent().getStringExtra("kaynak");
  deneme = k != null;
  kaynak = deneme ? k : SURUMLER;
 }

 static File dosya(Ana a) { return new File(a.getCacheDir(), Foto.PAKET); }

 // ---------- Yeni sürüm var mı ----------
 // "Son sürüm" adresi, etiketinde sürüm sayısı yazan sayfaya yönlendirir; yönlendirme izlenmez, yalnızca adresi okunur. İnternet yoksa sessizce geçilir.
 void bak() {
  final long simdi = SystemClock.elapsedRealtime();
  if (surum > 0 || bakildi > 0 && simdi - bakildi < 3600000) return;
  bakildi = simdi;
  new Thread(new Runnable() { @Override public void run() {
   synchronized (Guncelle.class) {
    new File(ana.getCacheDir(), YARIM).delete();
    final int v = surumu(dosya(ana));
    if (v == 0) dosya(ana).delete(); // kurulmuş sürümün artığı
    else ana.runOnUiThread(new Runnable() { @Override public void run() { surum = Math.max(surum, v); isaretle(); } }); // inmiş, kurulmamış: internetsiz de kurulur
   }
   HttpURLConnection c = null;
   try {
    c = baglan(kaynak);
    c.setInstanceFollowRedirects(false);
    String y = c.getHeaderField("Location");
    int i = y == null ? -1 : y.indexOf(ETIKET);
    if (i < 0) throw new IOException("sürüm okunamadı");
    final int son = Integer.parseInt(y.substring(i + ETIKET.length()));
    if (son > ana.getPackageManager().getPackageInfo(ana.getPackageName(), 0).versionCode)
     ana.runOnUiThread(new Runnable() { @Override public void run() { surum = Math.max(surum, son); isaretle(); } });
   } catch (IOException | NumberFormatException | PackageManager.NameNotFoundException e) {
    ana.runOnUiThread(new Runnable() { @Override public void run() { bakildi = 0; } }); // bir dahaki dönüşte yeniden denenir
   } finally {
    if (c != null) c.disconnect();
   }
  }}).start();
 }

 private static HttpURLConnection baglan(String adres) throws IOException {
  HttpURLConnection c = (HttpURLConnection) new URL(adres).openConnection();
  c.setConnectTimeout(8000);
  c.setReadTimeout(15000);
  return c;
 }

 /** Tuşu çizer ya da yeniler; sayfa her yüklendiğinde ve durum değiştikçe çağrılır. */
 void isaretle() {
  if (surum > 0) ana.sayfada(ana.oku("guncelle.js") + "({v:" + surum + ",d:'" + durum + "',y:" + yuzde + "})", null);
 }

 private void durum(String d) { durum = d; isaretle(); }

 // ---------- İndirme ----------
 void bas() {
  if (surum == 0 || iniyor) return;
  iniyor = true;
  yuzde = 0;
  durum("iniyor");
  new Thread(new Runnable() { @Override public void run() {
   String s = "hazir";
   try {
    synchronized (Guncelle.class) { // kapatılıp açılan uygulamanın eski indirmesi bitmeden yenisi başlamaz: ikisi aynı dosyaya yazar
     if (surumu(dosya(ana)) < surum) indir(); // önceden inip kurulmamış dosya yeniden inmez
    }
   } catch (Sorun e) {
    s = e.getMessage();
   } catch (IOException | RuntimeException e) {
    s = e.getCause() instanceof ErrnoException && ((ErrnoException) e.getCause()).errno == OsConstants.ENOSPC ? "yer" : "ag";
   }
   final String son = s;
   ana.runOnUiThread(new Runnable() { @Override public void run() {
    iniyor = false;
    durum(son);
    if (son.equals("hazir")) anaEkrandaysaKur();
   }});
  }}).start();
 }

 // Yarım kalan dosya asıl adını hiç almaz. Android https'ten http'ye yönlendirmeyi izlemez; son adrese yine de bakılır.
 private void indir() throws IOException {
  File g = new File(ana.getCacheDir(), YARIM);
  HttpURLConnection c = baglan(kaynak + APK);
  try {
   c.setRequestProperty("Accept-Encoding", "identity"); // boyu bilinsin
   if (c.getResponseCode() != 200 || !deneme && !"https".equals(c.getURL().getProtocol())) throw new IOException("indirilemedi");
   long boy = c.getContentLengthLong(), inen = 0;
   if (boy > g.getParentFile().getUsableSpace() / 3) throw new Sorun("yer"); // kurulum da kopyalar
   try (InputStream i = c.getInputStream(); OutputStream o = new FileOutputStream(g)) {
    byte[] b = new byte[16384];
    for (int n; (n = i.read(b)) != -1; ) {
     if (ana.isDestroyed()) throw new IOException("kapandı");
     o.write(b, 0, n);
     inen += n;
     final int y = boy > 0 ? (int) (inen * 100 / boy) : 0;
     if (y != yuzde) ana.runOnUiThread(new Runnable() { @Override public void run() { yuzde = y; isaretle(); } });
    }
   }
   if (boy > 0 && inen != boy) throw new IOException("yarım kaldı");
   if (surumu(g) == 0) throw new Sorun("bozuk");
   if (!g.renameTo(dosya(ana))) throw new IOException("yazılamadı");
  } finally {
   c.disconnect();
   g.delete();
  }
 }

 /** Dosya bu uygulamanın aynı anahtarla imzalanmış daha yeni sürümüyse sürüm sayısı, değilse 0. */
 @SuppressWarnings("deprecation") // GET_SIGNATURES: yenisi Android 9'da dosyadaki paketin imzasını vermiyor
 private int surumu(File f) {
  try {
   PackageManager p = ana.getPackageManager();
   PackageInfo ben = p.getPackageInfo(ana.getPackageName(), PackageManager.GET_SIGNATURES), y = p.getPackageArchiveInfo(f.getPath(), PackageManager.GET_SIGNATURES);
   return y != null && ben.packageName.equals(y.packageName) && y.versionCode > ben.versionCode && y.signatures != null && y.signatures.length > 0
    && new HashSet<Signature>(Arrays.asList(y.signatures)).equals(new HashSet<Signature>(Arrays.asList(ben.signatures))) ? y.versionCode : 0;
  } catch (PackageManager.NameNotFoundException | RuntimeException e) { return 0; }
 }

 // ---------- İzin ve kurulum ----------
 private void anaEkrandaysaKur() {
  if (!ana.onde) return; // arkadayken ekran açılmaz, tuş "kurmak için dokun" der
  ana.sayfada("!!window.__t&&__t.mode==='menu'&&!document.querySelector('.ana').hidden", new android.webkit.ValueCallback<String>() {
   @Override public void onReceiveValue(String y) { if ("true".equals(y) && ana.onde) kur(); }
  });
 }

 private void kur() {
  if (!ana.getPackageManager().canRequestPackageInstalls()) { izinIste(); return; }
  durum("hazir"); // vazgeçilirse ya da kurulamazsa tuş bunu gösterir
  try { // ayrı görevde: Android güncellerken uygulamayı kapatır, "Aç" düğmesi ekranda kalsın
   ana.startActivity(new Intent(Intent.ACTION_VIEW).setDataAndType(Foto.adres(ana, Foto.PAKET), Foto.TUR)
    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK));
  } catch (ActivityNotFoundException | SecurityException e) { tarayici(); }
 }

 private void izinIste() {
  durum("izin");
  new AlertDialog.Builder(ana)
   .setTitle(R.string.izin)
   .setMessage(R.string.izinAciklama)
   .setPositiveButton(R.string.izinAc, new DialogInterface.OnClickListener() {
    @Override public void onClick(DialogInterface d, int k) {
     try {
      ana.startActivityForResult(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + ana.getPackageName())), IZIN);
     } catch (ActivityNotFoundException | SecurityException e) { tarayici(); }
    }
   })
   .setNegativeButton(R.string.sonra, null)
   .show();
 }

 /** İzin sayfasından dönüş. Android izin verilince uygulamayı kapatıp yeniden açmış olabilir: inen dosyayla kalınan yerden sürer. */
 void izinDondu() {
  if (!ana.getPackageManager().canRequestPackageInstalls()) { durum("izin"); return; }
  new Thread(new Runnable() { @Override public void run() {
   final int v = surumu(dosya(ana));
   ana.runOnUiThread(new Runnable() { @Override public void run() {
    if (v == 0) { durum(""); return; }
    surum = Math.max(surum, v);
    kur();
   }});
  }}).start();
 }

 // Telefonda izin ya da kurulum ekranı yoksa eski yol
 private void tarayici() {
  try {
   ana.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(SURUMLER + APK)));
  } catch (ActivityNotFoundException e) { /* tarayıcı da yok */ }
 }
}
