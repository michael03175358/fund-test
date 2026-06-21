#!/bin/zsh
set -e

export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin"

cd "/Users/michael/works/fund-test"
mkdir -p logs

if ! lsof -nP -i TCP:3000 -sTCP:LISTEN >/dev/null 2>&1; then
  echo "本機網站未啟動，正在啟動..."
  /opt/homebrew/bin/npm run dev:lan > logs/fund-site.out.log 2> logs/fund-site.err.log &

  for _ in {1..40}; do
    if curl -s http://127.0.0.1:3000/ >/dev/null 2>&1; then
      break
    fi
    sleep 1
  done
fi

echo ""
echo "戶外分享啟動中..."
echo "等一下 Cloudflare 會顯示 https://xxxxx.trycloudflare.com"
echo "把那個網址傳給朋友或用手機在戶外打開。"
echo "請保持這個視窗開啟；關掉後戶外網址會失效。"
echo ""

exec /opt/homebrew/bin/cloudflared tunnel --protocol http2 --metrics 127.0.0.1:0 --url http://127.0.0.1:3000
