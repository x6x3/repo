#!/bin/sh
set -eu
cd "$(dirname "$0")"

dpkg-scanpackages -m debs | sed "s/^Sileodepiction:/SileoDepiction:/" > Packages
gzip -9nc Packages > Packages.gz
bzip2 -9c Packages > Packages.bz2
xz -9c Packages > Packages.xz
zstd -q -19 -c Packages > Packages.zst

list='Packages Packages.gz Packages.bz2 Packages.xz Packages.zst'
sums() {
  echo "$1:"
  for file in $list; do
    echo " $($2 "$file" | cut -d' ' -f1) $(wc -c < "$file" | tr -d ' ') $file"
  done
}

{
  echo 'Origin: x6x3'
  echo 'Label: x6x3'
  echo 'Suite: stable'
  echo 'Version: 1.0'
  echo 'Codename: ios'
  echo 'Architectures: iphoneos-arm iphoneos-arm64 iphoneos-arm64e'
  echo 'Components: main'
  echo 'Description: Tweaks and apps by x6x3'
  echo "Date: $(LC_ALL=C date -u '+%a, %d %b %Y %H:%M:%S UTC')"
  sums MD5Sum 'md5 -r'
  sums SHA1 'shasum -a 1'
  sums SHA256 'shasum -a 256'
} > Release

node pages.mjs
