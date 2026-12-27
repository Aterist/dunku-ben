package io.github.aterist.dunkuben;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.provider.MediaStore;
import android.view.DisplayCutout;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import org.json.JSONObject;

/**
 * Oyunun Android kabuğu. index.html uygulamanın içindedir ve kendi yayın adresiyle açılır: o adrese giden istek
 * internete çıkmadan burada karşılanır. Böylece oyun internetsiz açılır, düello bağlantıları doğru adresi taşır
 * ve sıralama sunucusu uygulamayı oyunun sitesi olarak tanır.
 */
public class Ana extends Activity {
 static final String SITE = "aterist.github.io", YOL = "/dunku-ben/", ADRES = "https://" + SITE + YOL;
 static final String SIRA = "liste.dunku-ben.workers.dev", YEDEK = "dunku-ben-liste.pages.dev", YAZI = "fonts.googleapis.com";
 static final int RESIM = 1;

 private FrameLayout kap;
 private WebView web;
 private ValueCallback<Uri[]> bekleyen;
 private boolean kamera, hazir;
 private long durdu;
 private Guncelle guncelle;
 boolean onde;
 private int ust, yan, alt; // kamera deliğinin kapattığı kenarlar, telefonun pikseli

 @Override protected void onCreate(Bundle b) {
  super.onCreate(b);
  Foto.dosya(this).delete();
  guncelle = new Guncelle(this);
  setVolumeControlStream(AudioManager.STREAM_MUSIC);
  kap = new FrameLayout(this);
  kap.setBackgroundColor(0xff17504d);
  setContentView(kap);
  kenarlar();
  tamEkran();
  if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
  // Android uygulamayı bellekten atıp yeniden kurarsa ilk açılıştaki düello bağlantısı bir daha işlenmesin
  boolean yeni = b == null && (getIntent().getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) == 0;
  kur(ADRES + (yeni ? duello(getIntent()) : ""));
 }

 private void kur(String adres) {
  hazir = false;
  web = new WebView(this);
  web.setBackgroundColor(0xff17504d);
  web.setOverScrollMode(View.OVER_SCROLL_NEVER);
  WebSettings s = web.getSettings();
  s.setJavaScriptEnabled(true);
  s.setDomStorageEnabled(true);
  s.setAllowFileAccess(false);
  s.setAllowContentAccess(false);
  s.setTextZoom(100);
  web.setWebViewClient(new Istemci());
  web.setWebChromeClient(new WebChromeClient() {
   @Override public boolean onShowFileChooser(WebView w, ValueCallback<Uri[]> cb, FileChooserParams p) {
    resimSec(cb, p.isCaptureEnabled());
    return true;
   }
  });
  kap.addView(web, new FrameLayout.LayoutParams(-1, -1));
  web.loadUrl(adres);
 }

 private class Istemci extends WebViewClient {
  @Override public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest r) {
   Uri u = r.getUrl();
   if (!"https".equals(u.getScheme()) && !"http".equals(u.getScheme())) return null; // data:, blob:
   String site = u.getHost(), yol = u.getPath() == null ? "" : u.getPath();
   if (SIRA.equals(site) || YEDEK.equals(site)) return null; // oyunun internete çıktığı tek yer: sıralama sunucusunun iki adresi
   if (YAZI.equals(site)) return dosya("yazi/yazi.css", "text/css");
   if (SITE.equals(site)) {
    if (yol.equals(YOL) || yol.equals(YOL + "index.html")) return dosya("index.html", "text/html");
    if (yol.matches(YOL + "yazi/[a-z-]+\\.woff2")) return dosya(yol.substring(YOL.length()), "font/woff2");
   }
   return yok();
  }
  @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r) {
   Uri u = r.getUrl();
   if ("dunku".equals(u.getScheme())) { guncelle.bas(); return true; }
   return !(SITE.equals(u.getHost()) && YOL.equals(u.getPath()));
  }
  @Override public void onPageCommitVisible(WebView w, String adres) { kenarYaz(); }
  @Override public void onPageFinished(WebView w, String adres) { hazir = true; kenarYaz(); guncelle.isaretle(); }
  @Override public boolean onRenderProcessGone(WebView w, RenderProcessGoneDetail d) {
   // Android bellek açmak için sayfayı kapatabilir: uygulama çökmesin, oyun menüden açılsın
   if (w != web) return true;
   resimVer(null);
   kap.removeView(w);
   w.destroy();
   kur(ADRES);
   return true;
  }
 }

 private WebResourceResponse dosya(String ad, String tur) {
  try {
   return new WebResourceResponse(tur, tur.startsWith("font") ? null : "utf-8", getAssets().open(ad));
  } catch (IOException e) {
   return yok();
  }
 }

 private static WebResourceResponse yok() {
  return new WebResourceResponse("text/plain", "utf-8", 404, "Yok", new HashMap<String, String>(), new ByteArrayInputStream(new byte[0]));
 }

 /** Sayfa yüklüyse içinde çalıştırır. */
 void sayfada(String kod, ValueCallback<String> cb) {
  if (hazir && web != null && !isDestroyed()) web.evaluateJavascript(kod, cb);
 }

 // ---------- Düello bağlantısı ----------
 /** Oyunun bağlantısıyla açıldıysa "#kod" bölümü, değilse boş. Kodun geçerli olup olmadığına oyun bakar. */
 private static String duello(Intent i) {
  Uri u = i == null || !Intent.ACTION_VIEW.equals(i.getAction()) ? null : i.getData();
  if (u == null || !SITE.equals(u.getHost()) || u.getEncodedFragment() == null) return "";
  return "#" + u.getEncodedFragment();
 }

 @Override protected void onNewIntent(Intent i) {
  super.onNewIntent(i);
  setIntent(i);
  String d = duello(i);
  if (d.isEmpty()) return;
  if (hazir) web.evaluateJavascript("location.hash=" + JSONObject.quote(d), null); // run sürüyorsa oyun bağlantıyı bekletir
  else web.loadUrl(ADRES + d);
 }

 // ---------- Yüz fotoğrafı ----------
 private void resimSec(ValueCallback<Uri[]> cb, boolean cek) {
  resimVer(null);
  bekleyen = cb;
  if (cek) try {
   Foto.dosya(this).delete();
   Uri u = Foto.adres(this);
   Intent i = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, u)
    .putExtra("android.intent.extras.CAMERA_FACING", 1).putExtra("android.intent.extra.USE_FRONT_CAMERA", true); // ön kamera: her kamera uygulaması dinlemez
   i.setClipData(ClipData.newRawUri("", u));
   i.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
   kamera = true;
   startActivityForResult(i, RESIM);
   return;
  } catch (ActivityNotFoundException | SecurityException e) { /* kamera uygulaması yok: galeriye düş */ }
  try {
   kamera = false;
   startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*"), RESIM);
  } catch (ActivityNotFoundException e) { resimVer(null); }
 }

 private void resimVer(Uri u) {
  ValueCallback<Uri[]> cb = bekleyen;
  bekleyen = null;
  if (cb != null) cb.onReceiveValue(u == null ? null : new Uri[]{u});
 }

 @Override protected void onActivityResult(int istek, int sonuc, Intent veri) {
  super.onActivityResult(istek, sonuc, veri);
  if (istek == Guncelle.IZIN) guncelle.izinDondu();
  if (istek != RESIM) return;
  if (bekleyen == null) { // kamera açıkken Android uygulamayı bellekten atmış
   if (sonuc == RESULT_OK) Toast.makeText(this, R.string.tekrar, Toast.LENGTH_LONG).show();
   return;
  }
  if (sonuc != RESULT_OK) resimVer(null);
  else if (!kamera) resimVer(veri == null ? null : veri.getData());
  else {
   resimVer(Foto.dosya(this).length() > 0 ? Foto.adres(this) : null);
   // Oyun kendi küçük kopyasını saklar; çekilen fotoğrafın aslı uygulamada kalmasın
   kap.postDelayed(new Runnable() { @Override public void run() { if (bekleyen == null) Foto.dosya(Ana.this).delete(); } }, 60000);
  }
 }

 // ---------- Geri düğmesi, arka plan, ekran ----------
 @Override public void onBackPressed() {
  if (!hazir) { moveTaskToBack(true); return; }
  web.evaluateJavascript(oku("geri.js"), new ValueCallback<String>() {
   @Override public void onReceiveValue(String y) { if (!"1".equals(y)) moveTaskToBack(true); }
  });
 }

 String oku(String ad) {
  try (InputStream g = getAssets().open(ad)) {
   ByteArrayOutputStream c = new ByteArrayOutputStream();
   byte[] b = new byte[4096];
   for (int n; (n = g.read(b)) != -1; ) c.write(b, 0, n);
   return c.toString("UTF-8");
  } catch (IOException e) { return "0"; }
 }

 // Uygulamadan çıkınca ses sussun; sayfa gizlenince süren run'ı oyunun kendisi duraklatır.
 // onStop değil onPause: Android onStop'u saniyelerce geciktirebiliyor, o sırada oyun arkada oynamaya devam ederdi.
 @Override protected void onPause() {
  super.onPause();
  onde = false;
  if (bekleyen == null) durdur(); // galeri uygulamanın üstünde açılır, seçilen resim sayfa uyanıkken gelmeli
 }

 private void durdur() {
  web.evaluateJavascript("window.__t&&__t.ac&&__t.ac.suspend()", null);
  web.onPause();
 }

 @Override protected void onResume() {
  super.onResume();
  onde = true;
  surdur();
 }

 private void surdur() {
  web.onResume();
  web.evaluateJavascript("window.__t&&__t.ac&&__t.ac.resume()", null);
 }

 @Override protected void onStop() {
  super.onStop();
  durdur();
  durdu = SystemClock.elapsedRealtime();
 }

 @Override protected void onStart() {
  super.onStart();
  surdur(); // galeriden dönen fotoğraf onResume'dan önce gelir, sayfa o an uyanık olmalı
  guncelle.bak();
  // Oyun bekleyen düello sonuçlarını sayfa açılırken gönderir. Uygulama günlerce açık kalabildiği için menüye dönüşte sayfa yenilenir.
  if (hazir && bekleyen == null && durdu > 0 && SystemClock.elapsedRealtime() - durdu > 60000)
   web.evaluateJavascript("window.__t&&__t.mode==='menu'&&document.getElementById('face').hidden", new ValueCallback<String>() {
    @Override public void onReceiveValue(String y) { if ("true".equals(y)) { hazir = false; web.reload(); } }
   });
 }

 @Override public void onWindowFocusChanged(boolean odak) {
  super.onWindowFocusChanged(odak);
  if (odak) tamEkran();
 }

 private void tamEkran() {
  if (Build.VERSION.SDK_INT >= 30) {
   WindowInsetsController c = getWindow().getInsetsController();
   if (c == null) return;
   c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
   c.hide(WindowInsets.Type.systemBars());
  } else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
   | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
 }

 // Oyun alanı kamera deliğinin altından ekranın en ucuna uzanır; sayfa yazılarını ve düğmelerini kenardan kendisi çeker (kenarYaz).
 // Klavye ise sayfayı kısaltır: altında kalan yazı kutusu görünmezdi.
 private void kenarlar() {
  if (Build.VERSION.SDK_INT >= 28) {
   WindowManager.LayoutParams p = getWindow().getAttributes();
   p.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= 30 ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
    : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
   getWindow().setAttributes(p);
  }
  if (Build.VERSION.SDK_INT >= 30) getWindow().setDecorFitsSystemWindows(false);
  kap.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
   @Override public WindowInsets onApplyWindowInsets(View v, WindowInsets w) {
    DisplayCutout d = Build.VERSION.SDK_INT >= 28 ? w.getDisplayCutout() : null;
    int klavye = Build.VERSION.SDK_INT >= 30 ? w.getInsets(WindowInsets.Type.ime()).bottom : w.getSystemWindowInsetBottom();
    v.setPadding(0, 0, 0, klavye);
    ust = d == null ? 0 : d.getSafeInsetTop();
    yan = d == null ? 0 : Math.max(d.getSafeInsetLeft(), d.getSafeInsetRight()); // iki yandan eşit: saat ortada, karakterin üstünde kalır
    alt = d == null || klavye > 0 ? 0 : d.getSafeInsetBottom();
    kenarYaz();
    return Build.VERSION.SDK_INT >= 30 ? WindowInsets.CONSUMED : w.consumeSystemWindowInsets();
   }
  });
  // Katlanınca ekran yoğunluğu (devicePixelRatio) kenarlardan sonra değişebilir: her yeni boyutta yeniden yazılır
  kap.addOnLayoutChangeListener(new View.OnLayoutChangeListener() {
   @Override public void onLayoutChange(View v, int l, int t, int r, int b, int ol, int ot, int or, int ob) {
    if (r - l != or - ol || b - t != ob - ot) v.postDelayed(new Runnable() { @Override public void run() { kenarYaz(); } }, 300);
   }
  });
 }

 /** Kapalı kenarları sayfaya yazar (index.html, :root). Sayfa her açılışta, kenarlar telefon dönünce ya da katlanınca değişir. */
 private void kenarYaz() {
  if (web != null && !isDestroyed()) web.evaluateJavascript("(function(s,o){s.setProperty('--ku'," + ust + "/o+'px');s.setProperty('--ky'," + yan + "/o+'px');s.setProperty('--ka'," + alt
   + "/o+'px')})(document.documentElement.style,devicePixelRatio)", null);
 }

 @Override protected void onDestroy() {
  resimVer(null);
  kap.removeAllViews();
  web.destroy();
  super.onDestroy();
 }
}
