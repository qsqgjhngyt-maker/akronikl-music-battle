#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
: "${ANDROID_JAR:?Set ANDROID_JAR to android.jar}"
: "${BUILD_TOOLS:?Set BUILD_TOOLS to Android build-tools directory}"
: "${KEYSTORE:?Set KEYSTORE to release keystore}"
: "${KEYSTORE_PASS:?Set KEYSTORE_PASS}"
: "${KEY_ALIAS:=musicbattle}"
mkdir -p build/classes build/dex build/assets/web dist
cp web/* build/assets/web/
"$BUILD_TOOLS/aapt2" compile --dir android/res -o build/res.zip
"$BUILD_TOOLS/aapt2" link -o build/base.apk -I "$ANDROID_JAR" --manifest android/AndroidManifest.xml -A build/assets build/res.zip
if [ -n "${ECJ_JAR:-}" ]; then java -jar "$ECJ_JAR" -source 8 -target 8 -classpath "$ANDROID_JAR" -d build/classes android/src/MainActivity.java
else javac -source 8 -target 8 -bootclasspath "$ANDROID_JAR" -d build/classes android/src/MainActivity.java; fi
"$BUILD_TOOLS/d8" --min-api 23 --lib "$ANDROID_JAR" --output build/dex $(find build/classes -name '*.class')
cp build/base.apk build/unsigned.apk
(cd build/dex && zip -q -j ../unsigned.apk classes.dex)
"$BUILD_TOOLS/zipalign" -f 4 build/unsigned.apk build/aligned.apk
"$BUILD_TOOLS/apksigner" sign --ks "$KEYSTORE" --ks-key-alias "$KEY_ALIAS" --ks-pass env:KEYSTORE_PASS --key-pass env:KEYSTORE_PASS --out dist/Akronikl_Music_Battle_2027_RC1.apk build/aligned.apk
"$BUILD_TOOLS/apksigner" verify --verbose --print-certs dist/Akronikl_Music_Battle_2027_RC1.apk
