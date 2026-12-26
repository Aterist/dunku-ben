package io.github.aterist.dunkuben;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import java.io.File;
import java.io.FileNotFoundException;

/**
 * Başka uygulamaya verilen iki dosya: kameranın yüz fotoğrafını yazdığı dosya ve Android'in kurulum ekranının okuduğu yeni sürüm.
 * Dışarıya kapalıdır; yalnızca o çekim ya da o kurulum için izin verilir.
 */
public class Foto extends ContentProvider {
 static final String YUZ = "yuz.jpg", PAKET = "guncelle.apk", TUR = "application/vnd.android.package-archive";
 static File dosya(Context c) { return new File(c.getCacheDir(), YUZ); }
 static Uri adres(Context c) { return adres(c, YUZ); }
 static Uri adres(Context c, String ad) { return Uri.parse("content://" + c.getPackageName() + ".foto/" + ad); }
 private static boolean paket(Uri u) { return ("/" + PAKET).equals(u.getPath()); }
 private File bul(Uri u) { return paket(u) ? new File(getContext().getCacheDir(), PAKET) : dosya(getContext()); }

 @Override public boolean onCreate() { return true; }
 @Override public String getType(Uri u) { return paket(u) ? TUR : "image/jpeg"; }
 @Override public ParcelFileDescriptor openFile(Uri u, String kip) throws FileNotFoundException {
  return ParcelFileDescriptor.open(bul(u), paket(u) ? ParcelFileDescriptor.MODE_READ_ONLY : ParcelFileDescriptor.parseMode(kip));
 }
 @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) {
  MatrixCursor c = new MatrixCursor(new String[]{"_display_name", "_size"});
  c.addRow(new Object[]{bul(u).getName(), bul(u).length()});
  return c;
 }
 @Override public Uri insert(Uri u, ContentValues v) { return null; }
 @Override public int delete(Uri u, String s, String[] a) { return 0; }
 @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
