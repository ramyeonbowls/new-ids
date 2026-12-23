#!/bin/sh
set -e

cd /app

composer install --no-interaction --prefer-dist

mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views bootstrap/cache
chmod -R ug+rwX storage bootstrap/cache

if [ ! -f .env ]; then
	cp .env.example .env
fi

if ! grep -q '^APP_KEY=.\+' .env; then
	php artisan key:generate --force --no-interaction
fi

php artisan config:clear --no-interaction

if [ "${AUTO_MIGRATE:-true}" = "true" ]; then
	php artisan migrate --force --no-interaction
fi

if [ "${SKIP_PASSPORT_SETUP:-false}" != "true" ]; then
	if [ ! -f storage/oauth-private.key ] || [ ! -f storage/oauth-public.key ]; then
		php artisan passport:keys --no-interaction
	fi
	if ! php artisan tinker --execute='echo Laravel\Passport\Client::where("provider", "users")->where("revoked", false)->whereJsonContains("grant_types", ["personal_access"])->exists() ? "yes" : "no";' | grep -q yes; then
		php artisan tinker --execute='app(Laravel\Passport\ClientRepository::class)->createPersonalAccessGrantClient("Frontend", "users");'
	fi
fi

exec frankenphp run --config /etc/caddy/Caddyfile
