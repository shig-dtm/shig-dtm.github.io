#!/bin/bash
#
# DTM作曲支援ラボ 停止スクリプト
# ダブルクリック、またはターミナルから ./stop_dtm_app.command で実行します。
#

cd "$(dirname "$0")" || exit 1

PORT=4174

PIDS="$(lsof -ti :${PORT} 2>/dev/null)"

if [ -z "$PIDS" ]; then
  echo "DTM作曲支援ラボは起動していません。"
  exit 0
fi

echo "DTM作曲支援ラボ（ポート${PORT}）を停止しています..."
kill $PIDS 2>/dev/null
sleep 1

STILL_RUNNING="$(lsof -ti :${PORT} 2>/dev/null)"
if [ -n "$STILL_RUNNING" ]; then
  echo "応答がないため強制終了します..."
  kill -9 $STILL_RUNNING 2>/dev/null
fi

echo "DTM作曲支援ラボサーバーを停止しました。"
