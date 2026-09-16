@REM ----------------------------------------------------------------------------
@REM Maven Wrapper Script for Windows (EcoTrack Backend)
@REM ----------------------------------------------------------------------------

@IF "%DEBUG%" == "" @ECHO OFF
@SETLOCAL EnableExtensions EnableDelayedExpansion

set ERROR_CODE=0

@REM Set local scope for variables
if "%OS%"=="Windows_NT" @setlocal

@REM Locate Java
if not "%JAVA_HOME%" == "" goto OkJHome

for %%i in (java.exe) do set "JAVACMD=%%~$PATH:i"
if not "%JAVACMD%" == "" goto FoundJava

echo.
echo Error: JAVA_HOME is not set and java.exe is not in PATH.
goto error

:OkJHome
set "JAVACMD=%JAVA_HOME%\bin\java.exe"

:FoundJava
if exist "%JAVACMD%" goto RunJar

echo.
echo Error: Java executable not found at "%JAVACMD%".
goto error

:RunJar
set "DIR=%~dp0"
if "%DIR:~-1%"=="\" set "DIR=%DIR:~0,-1%"
set "WRAPPER_JAR=%DIR%\.mvn\wrapper\maven-wrapper.jar"

if not exist "%WRAPPER_JAR%" (
    echo Downloading Maven Wrapper...
    powershell -Command "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; (New-Object Net.WebClient).DownloadFile('https://repo.maven.apache.org/maven2/org/apache/maven/wrapper/maven-wrapper/3.2.0/maven-wrapper-3.2.0.jar', '%WRAPPER_JAR%')"
)

"%JAVACMD%" "-Dmaven.multiModuleProjectDirectory=%DIR%" -cp "%WRAPPER_JAR%" org.apache.maven.wrapper.MavenWrapperMain %*
if ERRORLEVEL 1 goto error
goto end

:error
set ERROR_CODE=1

:end
@endlocal & set ERROR_CODE=%ERROR_CODE%
exit /B %ERROR_CODE%
