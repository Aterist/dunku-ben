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

/** Kamera uygulamasının çektiği yüz fotoğrafını yazdığı tek dosya. Dışarıya kapalıdır; yalnızca o çekim için izin verilir. */
public class Foto extends ContentProvider {
 static File dosya(Context c) { return new File(c.getCacheDir(), "yuz.jpg"); }
 static Uri adres(Context c) { return Uri.parse("content://" + c.getPackageName() + ".foto/yuz.jpg"); }

 @Override public boolean onCreate() { return true; }
 @Override public String getType(Uri u) { return "image/jpeg"; }
 @Override public ParcelFileDescriptor openFile(Uri u, String kip) throws FileNotFoundException {
  return ParcelFileDescriptor.open(dosya(getContext()), ParcelFileDescriptor.parseMode(kip));
 }
 @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) {
  MatrixCursor c = new MatrixCursor(new String[]{"_display_name", "_size"});
  c.addRow(new Object[]{"yuz.jpg", dosya(getContext()).length()});
  return c;
 }
 @Override public Uri insert(Uri u, ContentValues v) { return null; }
 @Override public int delete(Uri u, String s, String[] a) { return 0; }
 @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
