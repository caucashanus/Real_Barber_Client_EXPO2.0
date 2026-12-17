#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"

resolve_java_home() {
  if [[ -n "${JAVA_HOME:-}" ]]; then
    local major
    major="$("$JAVA_HOME/bin/java" -version 2>&1 | head -1 | sed -E 's/.* version "([0-9]+).*/\1/')"
    if [[ "$major" -le 21 ]]; then
      return 0
    fi
    echo "run-android: JAVA_HOME is Java $major — Android build needs JDK 17–21 (Gradle/CMake)." >&2
  fi

  if command -v /usr/libexec/java_home >/dev/null 2>&1; then
    for version in 17 21; do
      if JAVA_HOME="$(/usr/libexec/java_home -v "$version" 2>/dev/null)"; then
        export JAVA_HOME
        return 0
      fi
    done
  fi

  for candidate in \
    /Library/Java/JavaVirtualMachines/temurin-17.jdk/Contents/Home \
    /opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home; do
    if [[ -x "$candidate/bin/java" ]]; then
      export JAVA_HOME="$candidate"
      return 0
    fi
  done

  echo "run-android: Install JDK 17 (Temurin) and retry." >&2
  exit 1
}

load_env_var_from_file() {
  local file="$1"
  local key="$2"
  [[ -f "$file" ]] || return 0
  local line value
  line="$(grep -E "^${key}=" "$file" 2>/dev/null | tail -n 1 || true)"
  [[ -n "$line" ]] || return 0
  value="${line#*=}"
  value="${value%$'\r'}"
  value="${value#\"}"
  value="${value%\"}"
  value="${value#\'}"
  value="${value%\'}"
  if [[ -n "$value" && -z "${!key:-}" ]]; then
    export "$key=$value"
  fi
}

resolve_java_home
echo "run-android: using JAVA_HOME=$JAVA_HOME"

load_env_var_from_file "$ROOT/.env" GOOGLE_MAPS_ANDROID_API_KEY
load_env_var_from_file "$ROOT/.env.local" GOOGLE_MAPS_ANDROID_API_KEY

if [[ -z "${GOOGLE_MAPS_ANDROID_API_KEY:-}" ]]; then
  echo "run-android: GOOGLE_MAPS_ANDROID_API_KEY chybí — MapView na Androidu spadne. Doplň do .env a přestav: npm run android" >&2
fi

cd "$ROOT"
exec npx expo run:android "$@"
