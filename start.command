#!/bin/bash
# 本地游戏厅启动脚本（macOS 双击运行）
# 首次使用若提示没有执行权限，在终端执行：chmod +x start.command

cd "$(dirname "$0")" || exit 1

PORT=8099
URL="http://127.0.0.1:$PORT/index.html"

if command -v python3 >/dev/null 2>&1; then
    PY=python3
elif command -v python >/dev/null 2>&1; then
    PY=python
else
    echo "未找到 python3 / python。"
    echo "请先安装 Python 3：https://www.python.org/downloads/"
    read -n 1 -s -r -p "按任意键退出..."
    exit 1
fi

# 手机离线版需要 HTTPS 证书，首次运行自动补上组件
if ! "$PY" -c "import cryptography" >/dev/null 2>&1; then
    echo "首次运行需要安装证书组件 cryptography..."
    "$PY" -m pip install cryptography
fi

echo "正在启动本地服务：$URL"
echo "游戏结束后可关闭此终端窗口。"
echo

"$PY" server.py "$PORT" &
SERVER_PID=$!

# 等服务就绪后再打开浏览器，避免打开过早出现无法访问
for _ in $(seq 1 20); do
    if curl -s -o /dev/null "$URL"; then
        break
    fi
    sleep 0.5
done
open "$URL"

wait $SERVER_PID
