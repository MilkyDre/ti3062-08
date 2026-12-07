# TOTP obligatorio para el grupo administracion08 (en web-08 y bd-08)

1. `sudo apt-get install -y libpam-google-authenticator`
2. Como `adm08`: `google-authenticator -t -d -f -r 3 -R 30 -w 3` (escanear el QR en la app; **no** guardar ni subir el QR, el secreto ni los códigos de emergencia).
3. En `/etc/pam.d/sshd`: comentar `@include common-auth` y agregar al inicio:
   ```
   auth [success=1 default=ignore] pam_succeed_if.so quiet user notingroup administracion08
   auth required pam_google_authenticator.so
   ```
4. En `/etc/ssh/sshd_config.d/99-hardening.conf` poner `KbdInteractiveAuthentication yes` y agregar al final:
   ```
   Match Group administracion08
       AuthenticationMethods publickey,keyboard-interactive
   ```
5. `sudo sshd -t && sudo systemctl restart ssh`. Probar desde otra terminal antes de cerrar la actual.
