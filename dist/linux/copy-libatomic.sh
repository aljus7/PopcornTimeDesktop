#!/bin/bash
# launch 'copy-libatomic.sh <destination> <app-name> <platform>'

set -eu

outDir="$1/$2/$3"

case "$3" in
  linux64)
    libDirs=(/usr/lib/x86_64-linux-gnu /usr/lib64 /usr/lib /lib/x86_64-linux-gnu /lib64 /lib)
    ;;
  linux32)
    libDirs=(/usr/lib/i386-linux-gnu /usr/lib32 /lib/i386-linux-gnu /lib32)
    ;;
  *)
    echo "Unsupported platform: $3" >&2
    exit 1
    ;;
esac

source=
for libDir in "${libDirs[@]}"; do
  if [ -f "$libDir/libatomic.so.1" ]; then
    source="$libDir/libatomic.so.1"
    break
  fi
done

if [ -z "$source" ]; then
  echo "Could not find libatomic.so.1 for $3; install the matching system library and retry." >&2
  exit 1
fi

cp "$source" "$outDir/lib/libatomic.so.1"
