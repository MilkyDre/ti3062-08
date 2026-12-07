#!/bin/bash
# Ejecutar como root en web-08. Uso: DB_HOST=10.8.2.x APP_DB_PASS='...' ./02-web-08.sh
set -euo pipefail
: "${DB_HOST:?IP privada de bd-08}"; : "${APP_DB_PASS:?}"
apt-get update && apt-get install -y apache2 php libapache2-mod-php php-mysql php-mbstring
install -d -m 750 -o root -g www-data /etc/app08
printf 'DB_HOST="%s"\nDB_USER="app_08"\nDB_PASS="%s"\n' "$DB_HOST" "$APP_DB_PASS" > /etc/app08/db.env
chown root:www-data /etc/app08/db.env; chmod 640 /etc/app08/db.env
rm -f /var/www/html/index.html; cp "$(dirname "$0")/app/index.php" /var/www/html/index.php
systemctl enable --now apache2 && systemctl restart apache2
printf "ServerTokens Prod\nServerSignature Off\n" > /etc/apache2/conf-available/zz-hardening.conf; a2enconf -q zz-hardening; systemctl reload apache2
