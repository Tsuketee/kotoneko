#!/usr/bin/env bash
# แพ็กเกจของเครื่องที่ CI ใช้: ไลบรารีของ Chromium และฟอนต์ Noto CJK · รันเป็น root ผ่าน tools/retry.sh (.github/workflows/test.yml)
# .deb เก็บใน /tmp/kn-apt ที่ CI แคชข้ามรอบ · รอบที่ 2 เป็นต้นไปเลิกใช้เซิร์ฟเวอร์ azure ถ้ายังมีตัวอื่น (เคยช้า 75 KB/วินาทีทั้งรอบ 2026-12-24)
set -eu
debs=${KN_APT:-/tmp/kn-apt} mirrors=${KN_MIRRORS:-/etc/apt/apt-mirrors.txt}
mkdir -p "$debs/partial"
export APT_CONFIG=$debs/apt.conf
echo "Dir::Cache::archives \"$debs/\";" > "$APT_CONFIG"
if [ "${TRY:-1}" -gt 1 ] && grep -sv azure "$mirrors" | grep -q http; then
  sed -i '/azure/d' "$mirrors"
  echo "เซิร์ฟเวอร์แพ็กเกจที่ใช้: $(tr '\n' ' ' < "$mirrors")"
fi
dpkg --configure -a
node_modules/.bin/playwright install-deps chromium
apt-get install -y --no-install-recommends fonts-noto-cjk
