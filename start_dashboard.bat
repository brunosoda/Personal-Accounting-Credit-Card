@echo off
:: Garante que o terminal nao feche ao encontrar erro
setlocal enabledelayedexpansion

:: Vai para a pasta onde o arquivo .bat estao localizado (lidando com espacos)
cd /d "%~dp0"

echo ==========================================
echo    INICIANDO DASHBOARD FINANCEIRO 📈
echo ==========================================
echo.

:: Verifica se o node_modules existe, senao instala
if not exist "node_modules\" (
    echo [!TIME!] Baixando dependencias pela primeira vez...
    call npm install
    if %ERRORLEVEL% neq 0 (
        echo.
        echo [ERRO] Falha ao instalar dependencias. Verifique se o Node.js esta instalado.
        pause
        exit /b %ERRORLEVEL%
    )
)

echo.
echo [!TIME!] Abrindo o servidor e o navegador (aguarde um instante)...
echo.

:: Executa o dev server abrindo o navegador automaticamente
call npm run dev -- --open

if %ERRORLEVEL% neq 0 (
    echo.
    echo [ERRO] O servidor nao conseguiu iniciar. 
    echo Verifique se outra aplicacao esta usando a porta 5173.
)

pause
