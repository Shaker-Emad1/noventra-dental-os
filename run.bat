@echo off
rem Local run: needs the .NET 8 SDK. Data lives in App_Data\dental.db (created and seeded on first run).
cd /d "%~dp0"
if "%ADMIN_PASSWORD%"=="" set ADMIN_PASSWORD=Noventra@2026
if "%ASPNETCORE_URLS%"=="" set ASPNETCORE_URLS=http://localhost:5080
dotnet run
