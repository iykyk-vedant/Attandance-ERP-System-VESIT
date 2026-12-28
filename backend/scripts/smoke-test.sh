#!/usr/bin/env bash
# Smoke-test the packaged application against a new, disposable PostgreSQL.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

jars=(target/openattend-backend-*.jar)
if [[ ${#jars[@]} -ne 1 || ! -f "${jars[0]}" ]]; then
  echo "Build one executable JAR first: mvn clean verify" >&2
  exit 1
fi

container=""
app_pid=""
log=$(mktemp)
cleanup() {
  if [[ -n "$app_pid" ]]; then
    kill "$app_pid" 2>/dev/null || true
    wait "$app_pid" 2>/dev/null || true
  fi
  if [[ -n "$container" ]]; then
    docker rm -f "$container" >/dev/null 2>&1 || true
  fi
  rm -f "$log"
}
trap cleanup EXIT

export DB_USERNAME=openattend_ci
export DB_PASSWORD="$(openssl rand -hex 24)"
export JWT_ACCESS_SECRET="$(openssl rand -hex 32)"
export PORT=8088 SERVER_ADDRESS=127.0.0.1
# Do not bind the application over another local service.
if curl --silent --max-time 1 http://127.0.0.1:8088/ >/dev/null; then
  echo "Local smoke-test port 8088 is already in use." >&2
  exit 1
fi

container=$(docker run --rm -d \
  -e POSTGRES_USER="$DB_USERNAME" -e POSTGRES_PASSWORD="$DB_PASSWORD" \
  -e POSTGRES_DB=openattend_ci -p 127.0.0.1::5432 \
  postgres:16-alpine@sha256:e7642ac3e515e24afb33f63eb6a21f3326e4c0ae6110129f5ef206ee48502c93)
binding=$(docker port "$container" 5432/tcp)
export DATABASE_URL="jdbc:postgresql://${binding}/openattend_ci"

# The temporary PostgreSQL initialization server only listens on its Unix socket.
database_ready=false
for attempt in {1..30}; do
  if docker exec -e PGPASSWORD="$DB_PASSWORD" -e PGCONNECT_TIMEOUT=2 "$container" \
    psql -h 127.0.0.1 -U "$DB_USERNAME" -d openattend_ci -X -w -Atqc 'SELECT 1' >/dev/null 2>&1; then
    database_ready=true
    break
  fi
  sleep 1
done
if [[ "$database_ready" != true ]]; then
  echo "Disposable PostgreSQL did not accept authenticated TCP connections." >&2
  exit 1
fi

# Ignore inherited Spring/JVM configuration so only the disposable DB is used.
env -i PATH="$PATH" HOME="$HOME" LANG=C.UTF-8 \
  DATABASE_URL="$DATABASE_URL" DB_USERNAME="$DB_USERNAME" DB_PASSWORD="$DB_PASSWORD" \
  JWT_ACCESS_SECRET="$JWT_ACCESS_SECRET" PORT="$PORT" SERVER_ADDRESS="$SERVER_ADDRESS" \
  java -jar "${jars[0]}" --spring.config.location=classpath:/application.yml >"$log" 2>&1 &
app_pid=$!
for attempt in {1..60}; do
  if curl --silent --fail --max-time 3 http://127.0.0.1:8088/actuator/health | jq -e '.status == "UP"' >/dev/null; then
    home=$(curl --silent --max-time 5 -o /dev/null -w '%{http_code}' http://127.0.0.1:8088/)
    admin=$(curl --silent --max-time 5 -o /dev/null -w '%{http_code}' http://127.0.0.1:8088/api/v1/admin/sync/logs)
    migrations=$(docker exec "$container" psql -U "$DB_USERNAME" -d openattend_ci -tA -c 'SELECT count(*) FROM flyway_schema_history WHERE success AND version IS NOT NULL')
    [[ "$home" == 200 && ( "$admin" == 401 || "$admin" == 403 ) && "$migrations" -ge 1 ]]
    printf 'PostgreSQL smoke passed: %s migrations, Actuator UP, home %s, protected admin %s\n' "$migrations" "$home" "$admin"
    exit 0
  fi
  if ! kill -0 "$app_pid" 2>/dev/null; then break; fi
  sleep 2
done
# Do not print application logs that may contain records or secrets.
echo "Packaged application did not reach a healthy state on disposable PostgreSQL." >&2
exit 1
