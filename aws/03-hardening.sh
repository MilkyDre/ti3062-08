#!/bin/bash
# Ejecutar como root en web-08 y en bd-08. NO cerrar la sesión original hasta probar el acceso de un usuario nuevo.
# Uso: ROL=web|bd ADMIN_IP=x.x.x.x WEB_IP=10.8.1.x PUB_ADM="ssh-ed25519 ..." PUB_DES="..." PUB_AUD="..." ./03-hardening.sh
set -euo pipefail
: "${ROL:?web|bd}"; : "${PUB_ADM:?}"; : "${PUB_DES:?}"; : "${PUB_AUD:?}"
groupadd -f administracion08; groupadd -f desarrollo08; groupadd -f auditoria08
mk() { id "$1" &>/dev/null || useradd -m -s /bin/bash -g "$2" "$1"; install -d -m 700 -o "$1" -g "$2" "/home/$1/.ssh"; echo "$3" > "/home/$1/.ssh/authorized_keys"; chown "$1:$2" "/home/$1/.ssh/authorized_keys"; chmod 600 "/home/$1/.ssh/authorized_keys"; }
mk adm08 administracion08 "$PUB_ADM"; mk des08 desarrollo08 "$PUB_DES"; mk aud08 auditoria08 "$PUB_AUD"
for a in administracion desarrollo auditoria; do install -d -m 770 -o root -g "${a}08" "/srv/${a}"; done
# sudoers: comandos específicos (sin ALL para no administradores)
echo '%administracion08 ALL=(ALL) NOPASSWD: ALL' > /etc/sudoers.d/10-administracion08
if [ "$ROL" = web ]; then SVC="apache2"; else SVC="mariadb"; fi
echo "%desarrollo08 ALL=(root) NOPASSWD: /usr/bin/systemctl status ${SVC}, /usr/bin/systemctl restart ${SVC}" > /etc/sudoers.d/20-desarrollo08
echo '%auditoria08 ALL=(root) NOPASSWD: /usr/sbin/ausearch, /usr/sbin/aureport, /usr/bin/journalctl' > /etc/sudoers.d/30-auditoria08
chmod 440 /etc/sudoers.d/*; visudo -c
# SSH
cat > /etc/ssh/sshd_config.d/99-hardening.conf <<'CONF'
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
PubkeyAuthentication yes
MaxAuthTries 3
MaxSessions 2
ClientAliveInterval 300
ClientAliveCountMax 2
AllowGroups administracion08 desarrollo08 auditoria08 ubuntu
AuthenticationMethods publickey
CONF
sshd -t && systemctl restart ssh
# UFW coherente con los Security Groups
apt-get install -y ufw
ufw --force reset; ufw default deny incoming; ufw default allow outgoing
if [ "$ROL" = web ]; then : "${ADMIN_IP:?}"; ufw allow from "$ADMIN_IP" to any port 22 proto tcp; ufw allow 80/tcp; ufw allow 443/tcp
else : "${WEB_IP:?}"; ufw allow from "$WEB_IP" to any port 22 proto tcp; ufw allow from "$WEB_IP" to any port 3306 proto tcp; fi
ufw --force enable; ufw status verbose
