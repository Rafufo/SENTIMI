#!/bin/sh
set -e

cd /var/www/html

# APP_KEY obbligatoria: se assente (non fornita via env), generane una a runtime.
if [ -z "$APP_KEY" ]; then
  echo "[entrypoint] APP_KEY mancante: la genero (impostala in .env per persistenza)"
  php artisan key:generate --force
fi

# Attesa del database. NB: non usare `migrate:status` come sonda: su un DB
# vuoto fallisce con "Migration table not found" perche' la tabella
# `migrations` viene creata dal primo `migrate` -> attesa infinita.
# Qui la connessione e' considerata pronta se `db:show` funziona, oppure se
# `migrate:status` fallisce proprio per tabella mancante (il che prova che la
# connessione al DB e' riuscita).
echo "[entrypoint] attendo il database..."
i=0
until php artisan db:show >/dev/null 2>&1 \
   || php artisan migrate:status 2>&1 | grep -qi 'Migration table not found'; do
  i=$((i+1))
  if [ "$i" -ge 60 ]; then
    echo "[entrypoint] ERRORE: database non raggiungibile dopo 120s. Dettaglio:"
    php artisan db:show 2>&1 | tail -20
    exit 1
  fi
  sleep 2
done
echo "[entrypoint] database raggiungibile."

# Le migrazioni le esegue SOLO il container web (RUN_MIGRATIONS!=0); il worker
# le salta per evitare una race sul primo boot.
if [ "${RUN_MIGRATIONS:-1}" != "0" ]; then
  echo "[entrypoint] migrazioni..."
  php artisan migrate --force
  php artisan storage:link || true

  # I ruoli sono struttura, non dati di esempio: il seeder e' idempotente e va
  # eseguito sempre. Senza, la tabella roles resta vuota, e il frontend --
  # che instrada in base a roles.includes('admin') -- manda tutti sulla home
  # visitatore, amministratori compresi.
  # Dentro questo blocco perche' lo esegua solo il web: il worker lo salta,
  # come per le migrazioni.
  echo "[entrypoint] ruoli applicativi..."
  php artisan db:seed --class=Database\\Seeders\\RoleSeeder --force || true
fi

echo "[entrypoint] cache config/route..."
php artisan config:cache
php artisan route:cache
# view:cache solo se esistono template Blade: questo backend e' API-only e
# senza resources/views il comando fallisce con "directory does not exist".
if [ -d resources/views ]; then
  php artisan view:cache
fi

# permessi runtime su storage/cache (montati come volume)
chown -R www-data:www-data storage bootstrap/cache 2>/dev/null || true

echo "[entrypoint] avvio: $*"
exec "$@"
