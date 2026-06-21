#!/bin/zsh
set -e

export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin"

cd "/Users/michael/works/fund-test"

mkdir -p logs

if lsof -nP -i TCP:3000 -sTCP:LISTEN >/dev/null 2>&1; then
  echo "基金分析網站已經啟動。"
  echo "電腦：http://localhost:3000/"
  echo "手機：請使用同 Wi-Fi 的電腦 IP + :3000"
  exit 0
fi

echo "基金分析網站啟動中，請保持這個視窗開啟。"
echo "電腦：http://localhost:3000/"
echo "手機：請使用同 Wi-Fi 的電腦 IP + :3000"
echo "停止：按 Control-C，或執行 scripts/stop-fund-site.sh"
echo ""

exec /opt/homebrew/bin/npm run dev:lan
