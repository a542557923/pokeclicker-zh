@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 正在启动 宝可梦点击 (PokéClicker) 中文离线版...
echo 启动后浏览器将自动打开 http://localhost:8080/
echo 请保持此窗口开启；关闭此窗口即可停止本地服务。
echo.
start "" "http://localhost:8080/"
where python >nul 2>nul
if %errorlevel%==0 (
    python -m http.server 8080 --bind 127.0.0.1
) else (
    where py >nul 2>nul
    if %errorlevel%==0 (
        py -m http.server 8080 --bind 127.0.0.1
    ) else (
        echo 未检测到 Python，请安装 Python 3 或使用任意静态 HTTP 服务器打开本目录。
        pause
    )
)
