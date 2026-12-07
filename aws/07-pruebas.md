# Pruebas P1 a P8 (registrar comando, resultado y captura en el sistema)
Mostrar el hostname (web-08 / bd-08) en cada captura. Ocultar parcialmente las IP públicas.

| ID | Dónde | Comando | Resultado esperado |
|---|---|---|---|
| P1 | Equipo propio | `curl -I http://<IP-pública-web-08>/` y usar formulario y listado | 200; inserta y lista |
| P2 | Equipo propio | `nmap -Pn <IP-privada-bd-08>` (no enrutable) y comprobar que bd-08 no tiene IP pública | Sin acceso |
| P3 | web-08 | `mysql -h <IP-privada-bd-08> -u app_08 -p ti3062_08 -e 'SELECT COUNT(*) FROM incidentes;'` | Conecta solo desde web-08 |
| P4 | bd-08 | `ping -c3 8.8.8.8; curl -m5 https://example.com` | Falla |
| P5 | Equipo propio | `ssh root@<IP>`; `ssh -o PubkeyAuthentication=no adm08@<IP>` | Rechazado |
| P6 | Equipo propio | `ssh adm08@<IP>` sin ingresar el código | Rechazado |
| P7 | web-08 | como `des08`: `sudo cat /etc/shadow`; luego `sudo ausearch -k uso_sudo` | Denegado y registrado |
| P8 | bd-08 | `umount /respaldos; cryptsetup close respaldos; file -s /var/lib/respaldos.img` | Datos ilegibles (LUKS) |
