#!/bin/sh
set -e

cd /var/www/html

# APP_KEY obbligatoria: se assente (non fornita via env), generane una a runtime.
if [ -z "$APP_KEY" ]; then
  echo "[entrypoint] APP_KEY mancante: la genero (impostala in .env per persistenza)"
  php artisan key:generate --force
fi

echo "[entrypoint] attendo il database..."
until php artisan migrate:status >/dev/null 2>&1; do
  sleep 2
done

# Le migrazioni le esegue SOLO il container web (RUN_MIGRATIONS!=0); il worker
# le salta per evitare una race sul primo boot.
if [ "${RUN_MIGRATIONS:-1}" != "0" ]; then
  echo "[entrypoint] migrazioni..."
  php artisan migrate --force
  php artisan storage:link || true
fi

echo "[entrypoint] cache config/route/view..."
php artisan config:cache
php artisan route:cache
php artisan view:cache

# permessi runtime su storage/cache (montati come volume)
chown -R www-data:www-data storage bootstrap/cache 2>/dev/null || true

echo "[entrypoint] avvio: $*"
exec "$@"
