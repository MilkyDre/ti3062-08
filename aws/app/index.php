<?php
// Aplicación del caso: registro y consulta de incidentes de seguridad (web-08).
// Las credenciales se leen desde /etc/app08/db.env (fuera del código publicado).
$env = parse_ini_file('/etc/app08/db.env');
try {
    $pdo = new PDO("mysql:host={$env['DB_HOST']};dbname=ti3062_08;charset=utf8mb4", $env['DB_USER'], $env['DB_PASS'],
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_TIMEOUT => 5]);
} catch (PDOException $e) { http_response_code(500); exit('No se pudo conectar a la base de datos.'); }

$msg = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $activo = filter_input(INPUT_POST, 'activo_id', FILTER_VALIDATE_INT);
    $desc = trim($_POST['descripcion'] ?? '');
    $sev = $_POST['severidad'] ?? '';
    if ($activo && $desc !== '' && mb_strlen($desc) <= 255 && in_array($sev, ['Baja', 'Media', 'Alta'], true)) {
        $pdo->prepare('INSERT INTO incidentes (activo_id, descripcion, severidad) VALUES (?, ?, ?)')->execute([$activo, $desc, $sev]);
        $msg = 'Incidente registrado.';
    } else { $msg = 'Datos inválidos.'; }
}
$activos = $pdo->query('SELECT id, nombre FROM activos ORDER BY nombre')->fetchAll(PDO::FETCH_ASSOC);
$lista = $pdo->query('SELECT i.id, a.nombre AS activo, i.descripcion, i.severidad, i.creado FROM incidentes i JOIN activos a ON a.id = i.activo_id ORDER BY i.id DESC LIMIT 50')->fetchAll(PDO::FETCH_ASSOC);
$e = fn($s) => htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
?>
<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Registro de incidentes · web-08</title>
<style>body{font:15px system-ui;max-width:820px;margin:30px auto;padding:0 14px}input,select,button{padding:7px;margin:4px 0;width:100%}table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #ddd;padding:6px;text-align:left}</style></head><body>
<h1>Registro de incidentes de seguridad</h1><p><?= $e($msg) ?></p>
<form method="post"><label>Activo afectado<select name="activo_id"><?php foreach ($activos as $a): ?><option value="<?= (int)$a['id'] ?>"><?= $e($a['nombre']) ?></option><?php endforeach; ?></select></label>
<label>Descripción<input name="descripcion" maxlength="255" required></label>
<label>Severidad<select name="severidad"><option>Baja</option><option>Media</option><option>Alta</option></select></label><button>Registrar</button></form>
<h2>Incidentes registrados</h2><table><tr><th>#</th><th>Activo</th><th>Descripción</th><th>Severidad</th><th>Fecha</th></tr>
<?php foreach ($lista as $r): ?><tr><td><?= (int)$r['id'] ?></td><td><?= $e($r['activo']) ?></td><td><?= $e($r['descripcion']) ?></td><td><?= $e($r['severidad']) ?></td><td><?= $e($r['creado']) ?></td></tr><?php endforeach; ?></table></body></html>
