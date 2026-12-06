@echo off
chcp 65001 >nul
title Xadrez P2P - Servidor de Desenvolvimento
echo.
echo ========================================
echo  XADREZ P2P - Servidor de Desenvolvimento
echo ========================================
echo.
echo Iniciando servidor Vite...
echo URL: http://localhost:5173
echo.
echo Pressione Ctrl+C para parar o servidor.
echo.

npm run dev

pause