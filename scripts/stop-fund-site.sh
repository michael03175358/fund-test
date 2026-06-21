#!/bin/zsh
set -e

cd "/Users/michael/works/fund-test"

PID="$(lsof -ti TCP:3000 -sTCP:LISTEN | head -1)"

if [ -z "$PID" ]; then
  echo "沒有找到啟動中的基金分析網站。"
  exit 0
fi

if kill -0 "$PID" 2>/dev/null; then
  kill "$PID"
  echo "已停止基金分析網站。"
else
  echo "基金分析網站目前沒有在執行。"
fi
