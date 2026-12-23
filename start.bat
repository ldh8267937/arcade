@echo off
cd /d "%~dp0"
python -c "import cryptography" 2>nul
if errorlevel 1 (
    echo 首次运行需要安装证书组件 cryptography，正在安装...
    python -m pip install cryptography
)
python server.py 8099
pause
