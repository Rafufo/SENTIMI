# Immagine di produzione Sentimi (Laravel 12): php-fpm + nginx via supervisor.
# Un solo container serve HTTP e PHP; il worker della coda usa la stessa
# immagine con un comando diverso (vedi docker-compose).
FROM php:8.3-fpm-alpine

# Dipendenze di sistema + estensioni PHP richieste da Laravel/Sanctum/MySQL.
RUN apk add --no-cache nginx supervisor bash icu-dev oniguruma-dev libzip-dev \
    && docker-php-ext-install pdo_mysql mbstring bcmath intl zip opcache pcntl \
    && rm -rf /var/cache/apk/*

# Composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

# Installa le dipendenze PHP sfruttando la cache dei layer.
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist --no-interaction

# Copia il resto dell'app e completa l'autoload.
# NB: le directory vanno create PRIMA di dump-autoload, perche' lo script
# post-autoload-dump esegue `artisan package:discover`, che richiede
# bootstrap/cache gia' presente e scrivibile.
COPY . .
RUN mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views storage/app/public bootstrap/cache \
    && composer dump-autoload --optimize --no-dev \
    && chown -R www-data:www-data storage bootstrap/cache

# Config nginx / php-fpm / supervisor / entrypoint
COPY docker/nginx.conf /etc/nginx/http.d/default.conf
COPY docker/supervisord.conf /etc/supervisor/conf.d/supervisord.conf
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

EXPOSE 80

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
CMD ["supervisord", "-c", "/etc/supervisor/conf.d/supervisord.conf"]
