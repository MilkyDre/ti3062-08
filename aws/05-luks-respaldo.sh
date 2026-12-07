#!/bin/bash
# Ejecutar como root en bd-08. Crea un volumen LUKS en /respaldos y el respaldo diario de la BD.
# DEVICE puede ser un disco EBS adicional (ej. /dev/nvme1n1); por defecto usa un archivo de 2 GiB.
set -euo pipefail
DEVICE=${DEVICE:-/var/lib/respaldos.img}
apt-get install -y cryptsetup
if [ ! -b "$DEVICE" ] && [ ! -f "$DEVICE" ]; then fallocate -l 2G "$DEVICE"; fi
install -m 400 /dev/null /root/.luks-key; head -c 64 /dev/urandom | base64 > /root/.luks-key
cryptsetup luksFormat --batch-mode "$DEVICE" /root/.luks-key
cryptsetup open "$DEVICE" respaldos --key-file /root/.luks-key
mkfs.ext4 -q /dev/mapper/respaldos; install -d -m 700 /respaldos; mount /dev/mapper/respaldos /respaldos
cat > /usr/local/sbin/backup-db-08.sh <<'B'
#!/bin/bash
set -euo pipefail
mountpoint -q /respaldos || { cryptsetup open "${DEVICE:-/var/lib/respaldos.img}" respaldos --key-file /root/.luks-key; mount /dev/mapper/respaldos /respaldos; }
mysqldump --single-transaction ti3062_08 | gzip > "/respaldos/ti3062_08-$(date +%F).sql.gz"
B
chmod 700 /usr/local/sbin/backup-db-08.sh
echo "0 2 * * * root DEVICE=$DEVICE /usr/local/sbin/backup-db-08.sh" > /etc/cron.d/backup-db-08
/usr/local/sbin/backup-db-08.sh && ls -l /respaldos
# Restauración probada: crear BD temporal y cargar el respaldo más reciente
mysql -e "DROP DATABASE IF EXISTS ti3062_08_restore; CREATE DATABASE ti3062_08_restore;"
zcat "$(ls -t /respaldos/*.sql.gz | head -1)" | mysql ti3062_08_restore
mysql -e "SELECT COUNT(*) AS activos FROM ti3062_08_restore.activos;"
