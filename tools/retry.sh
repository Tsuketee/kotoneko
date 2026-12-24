#!/usr/bin/env bash
# จำกัดเวลาต่อรอบ ค้างหรือล้มแล้วลองใหม่: bash tools/retry.sh <วินาทีต่อรอบ> <จำนวนรอบ> <คำสั่ง...>
# ค้างเกินเวลาได้ SIGTERM แล้ว SIGKILL ใน 10 วินาที · ใช้ในขั้นลงฟอนต์ของ .github/workflows/test.yml
set -u
sec=$1 max=$2
shift 2
for ((i = 1; i <= max; i++)); do
  timeout -k 10 "$sec" "$@" && exit 0
  code=$?
  case $code in
    124 | 137) why="ค้างเกิน $sec วินาที" ;;
    *) why="ล้ม (exit $code)" ;;
  esac
  echo "รอบ $i/$max $why: $*" >&2
done
[ -n "${GITHUB_ACTIONS:-}" ] && echo "::error title=ลองครบ $max รอบแล้วไม่ผ่าน::$*"
exit 1
