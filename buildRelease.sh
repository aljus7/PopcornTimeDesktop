#!/bin/bash
set -e

buildPackage="$1"
buildPath="./build"
version="0.5.2"
APPIMAGETOOL_URL="https://github.com/AppImage/appimagetool/releases/download/continuous/appimagetool-x86_64.AppImage"

if [[ "$buildPackage" == "appImage" ]]; then

    if [[ ! -f "$buildPath/appimagetool" ]]; then
        curl -fL -o "$buildPath/appimagetool" "$APPIMAGETOOL_URL"
        chmod +x "$buildPath/appimagetool"
    fi

    rm -rf "$buildPath/PopcornTime.AppDir"
    mkdir -p "$buildPath/PopcornTime.AppDir"
    cp -r "$buildPath/Popcorn-Time/linux64/"* "$buildPath/PopcornTime.AppDir/"
    cp ./src/app/images/icon.png "$buildPath/PopcornTime.AppDir/popcorntime.png"

    cat << 'EOF' > "$buildPath/PopcornTime.AppDir/AppRun"
#!/bin/sh
HERE="$(dirname "$(readlink -f "${0}")")"
exec "${HERE}/Popcorn-Time" --no-sandbox "$@"
EOF
    chmod +x "$buildPath/PopcornTime.AppDir/AppRun"

    cat << 'EOF' > "$buildPath/PopcornTime.AppDir/popcorntime.desktop"
[Desktop Entry]
Name=Popcorn Time
Exec=Popcorn-Time
Icon=popcorntime
Type=Application
Categories=AudioVideo;Video;Player;
EOF

    ARCH=x86_64 "$buildPath/appimagetool" --appimage-extract-and-run "$buildPath/PopcornTime.AppDir" "$buildPath/Popcorn-Time-$version-linux64.AppImage"

elif [[ "$buildPackage" == "deb" ]]; then
    echo "DEB packaging not implemented yet"
else
    echo "Usage: $0 {appImage|deb}"
    exit 1
fi
