<?php
/* TODOCOPIAS — Portal de Escuelas: guarda los datos que carga el local.

   Los datos NO están en el repositorio: viven en el servidor, en /datos-escuelas/
     escuelas.json          lo que lee la web (escuelas, ciclos y cuadernillos)
     img/<escuela>/...      portadas y logos subidos desde el portal
     privado/               contraseña cambiada, copias de seguridad e intentos de ingreso
   La publicación por FTP no toca esa carpeta (está excluida en el workflow).

   Contraseña: la inicial está guardada abajo como hash (no se puede leer la clave a partir de él).
   Cuando se cambia desde el portal, la nueva queda en privado/clave.php y manda esa. */

define('CLAVE_INICIAL_HASH', '$2y$10$YPynR3ODDGKMcxJPXjpHK.LgYtSjFdMfyxnRlviihxjVq4PJm87di');

define('RAIZ_WEB', dirname(__DIR__));
define('DATOS', RAIZ_WEB . '/datos-escuelas');
define('PRIVADO', DATOS . '/privado');
define('ARCHIVO', DATOS . '/escuelas.json');

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

session_name('tcportal');
session_set_cookie_params(0, '/portal/', '', !empty($_SERVER['HTTPS']), true);
session_start();

function responder($datos, $codigo = 200) {
  http_response_code($codigo);
  echo json_encode($datos, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  exit;
}
function error_($msg, $codigo = 400) { responder(array('ok' => false, 'error' => $msg), $codigo); }

function preparar_carpetas() {
  foreach (array(DATOS, DATOS . '/img', PRIVADO, PRIVADO . '/copias') as $d) {
    if (!is_dir($d) && !@mkdir($d, 0755, true)) error_('No se pudo crear la carpeta de datos en el servidor.', 500);
  }
  $ht = PRIVADO . '/.htaccess';
  if (!file_exists($ht)) @file_put_contents($ht, "Require all denied\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n");
  $ht2 = DATOS . '/.htaccess';
  if (!file_exists($ht2)) @file_put_contents($ht2, "Options -Indexes\n<FilesMatch \"\\.(php|phtml|phar)$\">\nRequire all denied\n</FilesMatch>\n");
}

function escribir($ruta, $contenido) {
  $tmp = $ruta . '.tmp' . mt_rand();
  if (@file_put_contents($tmp, $contenido) === false) error_('No se pudo guardar en el servidor.', 500);
  if (!@rename($tmp, $ruta)) { @unlink($ruta); if (!@rename($tmp, $ruta)) error_('No se pudo guardar en el servidor.', 500); }
}

function hash_clave() {
  $f = PRIVADO . '/clave.php';
  if (file_exists($f)) { $h = include $f; if (is_string($h) && $h) return $h; }
  return CLAVE_INICIAL_HASH;
}

function leer_datos() {
  if (!file_exists(ARCHIVO)) return null;
  $d = json_decode(file_get_contents(ARCHIVO), true);
  return is_array($d) ? $d : null;
}

/* ---------- limpieza de lo que manda el navegador ---------- */
function txt($v, $max = 120) {
  $v = is_scalar($v) ? trim(preg_replace('/\s+/u', ' ', (string)$v)) : '';
  return function_exists('mb_substr') ? mb_substr($v, 0, $max, 'UTF-8') : substr($v, 0, $max);
}
function ident($v) { $v = is_scalar($v) ? (string)$v : ''; return preg_match('/^[a-z0-9][a-z0-9-]{0,59}$/', $v) ? $v : ''; }
function ruta_img($v) {
  $v = is_scalar($v) ? (string)$v : '';
  if ($v === '') return '';
  return (preg_match('#^(img/escuelas|datos-escuelas/img)/[a-z0-9/_.-]+\.(jpg|jpeg|png|webp)$#', $v) && strpos($v, '..') === false) ? $v : '';
}
function limpiar($d) {
  $estados = array('activo', 'ejemplo', 'preparacion', 'archivado');
  $out = array('escuelas' => array());
  $ids = array();
  foreach ((isset($d['escuelas']) && is_array($d['escuelas'])) ? $d['escuelas'] : array() as $e) {
    $id = ident(isset($e['id']) ? $e['id'] : '');
    if (!$id || isset($ids[$id])) continue;
    $ids[$id] = 1;
    $ne = array('id' => $id, 'nombre' => txt(isset($e['nombre']) ? $e['nombre'] : '', 100), 'oculta' => !empty($e['oculta']),
      'logo' => ruta_img(isset($e['logo']) ? $e['logo'] : ''), 'ciclos' => array());
    foreach ((isset($e['ciclos']) && is_array($e['ciclos'])) ? $e['ciclos'] : array() as $c) {
      $cid = ident(isset($c['id']) ? $c['id'] : '');
      if (!$cid) continue;
      $est = isset($c['estado']) && in_array($c['estado'], $estados, true) ? $c['estado'] : 'preparacion';
      $nc = array('id' => $cid, 'anio' => txt(isset($c['anio']) ? $c['anio'] : '', 20), 'estado' => $est,
        'cartel' => txt(isset($c['cartel']) ? $c['cartel'] : '', 60), 'cuadernillos' => array());
      foreach ((isset($c['cuadernillos']) && is_array($c['cuadernillos'])) ? $c['cuadernillos'] : array() as $q) {
        $qid = ident(isset($q['id']) ? $q['id'] : '');
        if (!$qid) continue;
        $pag = isset($q['paginas']) ? (int)$q['paginas'] : 0;
        $nc['cuadernillos'][] = array('id' => $qid,
          'nivel' => txt(isset($q['nivel']) ? $q['nivel'] : '', 40), 'grado' => txt(isset($q['grado']) ? $q['grado'] : '', 40),
          'nombre' => txt(isset($q['nombre']) ? $q['nombre'] : '', 100),
          'paginas' => $pag > 0 && $pag < 10000 ? $pag : null,
          'precio' => max(0, min(10000000, (int)round(isset($q['precio']) ? (float)$q['precio'] : 0))),
          'portada' => ruta_img(isset($q['portada']) ? $q['portada'] : ''), 'oculto' => !empty($q['oculto']));
      }
      $ne['ciclos'][] = $nc;
    }
    $out['escuelas'][] = $ne;
  }
  return $out;
}

/* ---------- ingreso ---------- */
function intentos() {
  $f = PRIVADO . '/intentos.json';
  $d = file_exists($f) ? json_decode(file_get_contents($f), true) : null;
  return is_array($d) ? $d : array('n' => 0, 't' => 0);
}

$accion = isset($_GET['a']) ? $_GET['a'] : '';
$metodo = $_SERVER['REQUEST_METHOD'];
$cuerpo = array();
if ($metodo === 'POST') {
  $raw = file_get_contents('php://input');
  if (strlen($raw) > 12 * 1024 * 1024) error_('El archivo es demasiado grande.', 413);
  $cuerpo = json_decode($raw, true);
  if (!is_array($cuerpo)) error_('Pedido inválido.');
}

preparar_carpetas();

if ($accion === 'entrar' && $metodo === 'POST') {
  $it = intentos();
  if ($it['n'] >= 8 && time() - $it['t'] < 900) error_('Demasiados intentos. Probá de nuevo en 15 minutos.', 429);
  $clave = isset($cuerpo['clave']) ? (string)$cuerpo['clave'] : '';
  if (!password_verify($clave, hash_clave())) {
    sleep(1);
    $it = array('n' => ($it['n'] >= 8 ? 0 : $it['n']) + 1, 't' => time());
    @file_put_contents(PRIVADO . '/intentos.json', json_encode($it));
    error_('Contraseña incorrecta.', 401);
  }
  @file_put_contents(PRIVADO . '/intentos.json', json_encode(array('n' => 0, 't' => 0)));
  session_regenerate_id(true);
  $_SESSION['ok'] = true;
  $_SESSION['token'] = bin2hex(random_bytes(16));
  responder(array('ok' => true, 'token' => $_SESSION['token']));
}

if ($accion === 'sesion') {
  responder(array('ok' => true, 'dentro' => !empty($_SESSION['ok']), 'token' => !empty($_SESSION['ok']) ? $_SESSION['token'] : null));
}

if (empty($_SESSION['ok'])) error_('Tu sesión terminó. Volvé a entrar.', 401);
if ($metodo === 'POST' && (!isset($_SERVER['HTTP_X_TOKEN']) || !hash_equals($_SESSION['token'], $_SERVER['HTTP_X_TOKEN']))) {
  error_('Tu sesión terminó. Volvé a entrar.', 401);
}

switch ($accion) {
  case 'salir':
    $_SESSION = array();
    session_destroy();
    responder(array('ok' => true));

  case 'datos':
    $d = leer_datos();
    responder(array('ok' => true, 'datos' => $d, 'rev' => $d && isset($d['rev']) ? (int)$d['rev'] : 0));

  case 'guardar':
    if ($metodo !== 'POST') error_('Pedido inválido.');
    $actual = leer_datos();
    $rev = $actual && isset($actual['rev']) ? (int)$actual['rev'] : 0;
    if (!isset($cuerpo['rev']) || (int)$cuerpo['rev'] !== $rev) {
      error_('Alguien más hizo cambios mientras tanto. Recargá la página para ver lo último.', 409);
    }
    $nuevo = limpiar(isset($cuerpo['datos']) ? $cuerpo['datos'] : array());
    $nuevo['rev'] = $rev + 1;
    $nuevo['actualizado'] = date('c');
    if ($actual) {
      escribir(PRIVADO . '/copias/escuelas-' . date('Ymd-His') . '-' . $rev . '.json', json_encode($actual, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
      $copias = glob(PRIVADO . '/copias/escuelas-*.json');
      if ($copias && count($copias) > 200) { sort($copias); foreach (array_slice($copias, 0, count($copias) - 200) as $v) @unlink($v); }
    }
    escribir(ARCHIVO, json_encode($nuevo, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT));
    responder(array('ok' => true, 'rev' => $nuevo['rev']));

  case 'subir':
    if ($metodo !== 'POST') error_('Pedido inválido.');
    $esc = ident(isset($cuerpo['escuela']) ? $cuerpo['escuela'] : '');
    if (!$esc) error_('Falta la escuela.');
    $img = isset($cuerpo['imagen']) ? (string)$cuerpo['imagen'] : '';
    if (!preg_match('#^data:image/(jpeg|png);base64,#', $img, $m)) error_('La imagen no es válida.');
    $bin = base64_decode(substr($img, strpos($img, ',') + 1), true);
    if ($bin === false || strlen($bin) > 8 * 1024 * 1024) error_('La imagen no es válida o es muy pesada.');
    $info = @getimagesizefromstring($bin);
    if (!$info || !in_array($info[2], array(IMAGETYPE_JPEG, IMAGETYPE_PNG), true)) error_('La imagen no es válida.');
    $ext = $info[2] === IMAGETYPE_PNG ? 'png' : 'jpg';
    $dir = DATOS . '/img/' . $esc;
    if (!is_dir($dir) && !@mkdir($dir, 0755, true)) error_('No se pudo crear la carpeta de imágenes.', 500);
    $nombre = date('Ymd-His') . '-' . bin2hex(random_bytes(4)) . '.' . $ext;
    escribir($dir . '/' . $nombre, $bin);
    responder(array('ok' => true, 'ruta' => 'datos-escuelas/img/' . $esc . '/' . $nombre));

  case 'clave':
    if ($metodo !== 'POST') error_('Pedido inválido.');
    $actual = isset($cuerpo['actual']) ? (string)$cuerpo['actual'] : '';
    $nueva = isset($cuerpo['nueva']) ? (string)$cuerpo['nueva'] : '';
    if (!password_verify($actual, hash_clave())) { sleep(1); error_('La contraseña actual no es correcta.', 403); }
    if (strlen($nueva) < 8) error_('La contraseña nueva tiene que tener al menos 8 caracteres.');
    escribir(PRIVADO . '/clave.php', "<?php\nreturn " . var_export(password_hash($nueva, PASSWORD_DEFAULT), true) . ";\n");
    responder(array('ok' => true));
}

error_('Pedido inválido.');
