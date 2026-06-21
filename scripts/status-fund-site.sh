#!/bin/zsh
set -e

cd "/Users/michael/works/fund-test"

if lsof -nP -i TCP:3000 -sTCP:LISTEN >/dev/null 2>&1; then
  echo "基金分析網站正在執行。"
  echo "電腦：http://localhost:3000/"
else
  echo "基金分析網站未啟動。"
fi
