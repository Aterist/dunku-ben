#!/usr/bin/env bash
# Dünkü Ben APK'sını derler ve imzalar. Gradle ya da kütüphane kullanmaz, yalnızca Android SDK araçları.
#   ANDROID_JAR    platforms/android-34/android.jar
#   BUILD_TOOLS    build-tools/34.0.0 klasörü
#   SURUM          sürüm sayısı (tam sayı, her yayında büyür)
#   KEYSTORE, KEYSTORE_PASS_FILE   imza anahtarı ve parola dosyası (depoya asla konmaz)
#   BEKLENEN_IMZA  imza sertifikasının SHA-256'sı; tutmazsa paket verilmez (boşsa bakılmaz)
#   DENEME=1       ayrı paket adıyla "Dünkü Ben Deneme" üretir: asıl uygulamanın yanına kurulur
#   HATA_AYIKLA=1  tarayıcı araçlarıyla bağlanılabilen paket (yalnızca otomatik deneme için)
set -euo pipefail
cd "$(dirname "$0")"
CIKTI=$(realpath -m "${CIKTI:-cikti}"); GECICI=$(mktemp -d)
mkdir -p "$CIKTI" "$GECICI"/{sinif,dex,r}
PAKET=io.github.aterist.dunkuben; AD=Dunku-Ben
cp -r res assets "$GECICI/"; cp ../index.html "$GECICI/assets/"
# Oyunun tek değişen yeri: ana ekrandaki sürüm yazısı (web'deki yayın da aynısını basar)
sed -i "s|<small id=\"surum\"></small>|<small id=\"surum\">v1.0.$SURUM</small>|" "$GECICI/assets/index.html"
if [ "${DENEME:-}" = 1 ]; then
  PAKET=$PAKET.deneme; AD=Dunku-Ben-Deneme
  sed -i 's/Dünkü Ben/Dünkü Ben Deneme/' "$GECICI/res/values/metin.xml"
  sed -i "s/s Me</s Me Test</" "$GECICI/res/values-en/metin.xml"
  sed -i 's|<small id="surum">|<small id="surum" data-deneme>|' "$GECICI/assets/index.html" # deneme paketi oyuncu sayacında sayılmaz
fi
if [ "${HATA_AYIKLA:-}" = 1 ]; then AD=$AD-hata; fi
sed "s/PAKET\.foto/$PAKET.foto/" AndroidManifest.xml > "$GECICI/AndroidManifest.xml"
# Denemenin bilgisayardaki güncelleme sunucusu şifresizdir; yayınlanan pakette şifresiz bağlantı kapalı kalır
if [ "${HATA_AYIKLA:-}" = 1 ]; then sed -i 's/usesCleartextTraffic="false"/usesCleartextTraffic="true"/' "$GECICI/AndroidManifest.xml"; fi
"$BUILD_TOOLS/aapt2" compile --dir "$GECICI/res" -o "$GECICI/res.zip"
"$BUILD_TOOLS/aapt2" link -I "$ANDROID_JAR" --manifest "$GECICI/AndroidManifest.xml" -A "$GECICI/assets" --rename-manifest-package "$PAKET" \
  --version-code "$SURUM" --version-name "1.0.$SURUM" ${HATA_AYIKLA:+--debug-mode} --java "$GECICI/r" -o "$GECICI/ham.apk" "$GECICI/res.zip"
javac -encoding UTF-8 -source 8 -target 8 -Xlint:-options -bootclasspath "$ANDROID_JAR" -d "$GECICI/sinif" src/*.java $(find "$GECICI/r" -name R.java)
"$BUILD_TOOLS/d8" --release --min-api 26 --lib "$ANDROID_JAR" --output "$GECICI/dex" $(find "$GECICI/sinif" -name '*.class')
(cd "$GECICI/dex" && zip -q ../ham.apk classes.dex)
"$BUILD_TOOLS/zipalign" -f 4 "$GECICI/ham.apk" "$GECICI/hizali.apk"
"$BUILD_TOOLS/apksigner" sign --ks "$KEYSTORE" --ks-pass "file:$KEYSTORE_PASS_FILE" --out "$GECICI/imzali.apk" "$GECICI/hizali.apk"
IMZA=$("$BUILD_TOOLS/apksigner" verify --print-certs "$GECICI/imzali.apk" | sed -n 's/.*certificate SHA-256 digest: //p' | head -1)
if [ -n "${BEKLENEN_IMZA:-}" ] && [ "$IMZA" != "$BEKLENEN_IMZA" ]; then
  echo "HATA: imza beklenen değil ($IMZA). Bu paket telefondaki uygulamayı güncelleyemez." >&2; exit 1
fi
cp "$GECICI/imzali.apk" "$CIKTI/$AD.apk"
echo "$AD.apk  sürüm 1.0.$SURUM  imza $IMZA"
