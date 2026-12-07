#!/bin/bash
# Ejecutar como root en bd-08 (requiere salida temporal a Internet para apt; retirarla al terminar).
# Uso: WEB_IP=10.8.1.x APP_DB_PASS='...' ./01-bd-08.sh
set -euo pipefail
: "${WEB_IP:?IP privada de web-08}"; : "${APP_DB_PASS:?contraseña del usuario app_08}"
apt-get update && apt-get install -y mariadb-server
BIND=$(hostname -I | awk '{print $1}')
sed -i "s/^bind-address.*/bind-address = ${BIND}/" /etc/mysql/mariadb.conf.d/50-server.cnf
printf "[mysqld]\nskip-name-resolve\n" > /etc/mysql/mariadb.conf.d/60-hardening.cnf
systemctl restart mariadb
mysql < "$(dirname "$0")/sql/schema.sql"
mysql -e "CREATE USER IF NOT EXISTS 'app_08'@'${WEB_IP}' IDENTIFIED BY '${APP_DB_PASS}'; GRANT SELECT, INSERT ON ti3062_08.* TO 'app_08'@'${WEB_IP}'; FLUSH PRIVILEGES; SHOW GRANTS FOR 'app_08'@'${WEB_IP}';"
