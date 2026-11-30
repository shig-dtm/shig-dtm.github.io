#!/bin/bash
#
# DTM作曲支援ラボ 起動スクリプト
# ダブルクリック、またはターミナルから ./start_dtm_app.command で実行します。
#

# 自分自身のディレクトリ（プロジェクトルート）に移動
cd "$(dirname "$0")" || exit 1

PORT=4174
URL="http://localhost:${PORT}"
LOG_FILE="/tmp/dtm-app-preview.log"

echo ""
echo "DTM作曲支援ラボ を起動しています..."
echo ""

# node_modules が無ければ依存パッケージをインストール
if [ ! -d "node_modules" ]; then
  echo "依存パッケージをインストールしています（初回のみ）..."
  npm install
  if [ $? -ne 0 ]; then
    echo "npm install に失敗しました。処理を中止します。"
    exit 1
  fi
fi

# ---------------------------------------------
# 差分ビルド判定:
# dist/index.html が無い、または src/・public/・package.json・index.html の
# いずれかに dist/index.html より新しいファイルが1つでもある場合は再ビルドする
# （手直し後に古いビルドのまま配信され続ける事故を防ぐ）。
# ---------------------------------------------
NEEDS_BUILD=0
if [ ! -f "dist/index.html" ]; then
  NEEDS_BUILD=1
else
  NEWER_FILE="$(find src public package.json index.html -type f -newer dist/index.html 2>/dev/null | head -n 1)"
  if [ -n "$NEWER_FILE" ]; then
    NEEDS_BUILD=1
  fi
fi

if [ "$NEEDS_BUILD" -eq 1 ]; then
  echo "変更を検知したため、アプリをビルドしています..."
  npm run build
  if [ $? -ne 0 ]; then
    echo ""
    echo "npm run build に失敗しました。古いビルドは配信せず処理を中止します。"
    echo "上記のエラー内容を確認してください。"
    exit 1
  fi
fi

# ---------------------------------------------
# ポート4174が既にLISTEN状態か確認
# ビルドし直した場合は、古いプロセスが古いdist/を掴んだままなので
# 一度止めてから起動し直す。
# ---------------------------------------------
ALREADY_RUNNING="$(lsof -ti :${PORT} 2>/dev/null)"

if [ -n "$ALREADY_RUNNING" ] && [ "$NEEDS_BUILD" -eq 1 ]; then
  echo "最新のビルドを配信するため、起動中のサーバーを再起動します..."
  kill $ALREADY_RUNNING 2>/dev/null
  sleep 1
  ALREADY_RUNNING="$(lsof -ti :${PORT} 2>/dev/null)"
fi

if [ -n "$ALREADY_RUNNING" ]; then
  echo "DTM作曲支援ラボはすでに起動中です。"
  open "$URL"
else
  echo "サーバーを起動しています..."
  nohup npm run preview -- --port ${PORT} --host 0.0.0.0 >"${LOG_FILE}" 2>&1 &

  # 起動完了までリトライしながら待機
  READY=0
  for i in $(seq 1 30); do
    if curl -s -o /dev/null "http://localhost:${PORT}"; then
      READY=1
      break
    fi
    sleep 1
  done

  if [ "$READY" -eq 1 ]; then
    open "$URL"
  else
    echo "サーバーの起動確認がタイムアウトしました。ログを確認してください: ${LOG_FILE}"
    exit 1
  fi
fi

# ---------------------------------------------
# 起動完了メッセージを表示
# ---------------------------------------------
echo ""
echo "========================================"
echo " DTM作曲支援ラボ 起動完了"
echo " URL: http://localhost:${PORT}"
echo "========================================"
echo ""
