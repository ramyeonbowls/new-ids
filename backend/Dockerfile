FROM dunglas/frankenphp:1.14.1-php8.5.13-trixie

COPY --from=composer:2.9.3 /usr/bin/composer /usr/bin/composer

RUN install-php-extensions bcmath intl pcntl pgsql pdo_pgsql sqlsrv pdo_sqlsrv zip

WORKDIR /app

COPY composer.json composer.lock ./
RUN composer install --no-dev --no-interaction --prefer-dist --no-scripts

COPY . .

RUN composer dump-autoload --optimize --no-dev --no-scripts \
    && mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views bootstrap/cache \
    && chmod -R ug+rwX storage bootstrap/cache

COPY Caddyfile /etc/caddy/Caddyfile

RUN chmod 0755 /app/docker-entrypoint.sh

EXPOSE 80 443

ENTRYPOINT ["/app/docker-entrypoint.sh"]
