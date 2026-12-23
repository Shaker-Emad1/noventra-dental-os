#!/usr/bin/env bash
# Local run: needs the .NET 8 SDK. Data lives in App_Data/dental.db (created and seeded on first run).
set -e
cd "$(dirname "$0")"
export ADMIN_PASSWORD="${ADMIN_PASSWORD:-Noventra@2026}"
export ASPNETCORE_URLS="${ASPNETCORE_URLS:-http://localhost:5080}"
exec dotnet run
