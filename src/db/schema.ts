// Cada elemento es una migración. Para cambiar el esquema, AGREGA uno nuevo al final;
// nunca edites uno ya publicado.
export const MIGRACIONES: string[] = [
  `CREATE TABLE rifas (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, premio TEXT NOT NULL, precio_numero REAL NOT NULL, total_numeros INTEGER NOT NULL, fecha_sorteo TEXT);
CREATE TABLE vendedores (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, telefono TEXT);
CREATE TABLE numeros (id INTEGER PRIMARY KEY AUTOINCREMENT, rifa_id INTEGER NOT NULL REFERENCES rifas(id) ON DELETE CASCADE, numero INTEGER NOT NULL, comprador TEXT, telefono TEXT, vendedor_id INTEGER REFERENCES vendedores(id) ON DELETE SET NULL, estado TEXT NOT NULL DEFAULT 'libre', fecha_pago TEXT, UNIQUE (rifa_id, numero));
CREATE TABLE sorteos (id INTEGER PRIMARY KEY AUTOINCREMENT, rifa_id INTEGER NOT NULL REFERENCES rifas(id) ON DELETE CASCADE, numero_ganador INTEGER NOT NULL, fecha TEXT NOT NULL);`,
  // v2: cuentas con rol (organizador y vendedor), rifas y polladas por organizador, talonario con
  // reservas que vencen (HU-02), pagos con anulación (HU-03), entregas de pollada (HU-04),
  // rendiciones del vendedor (HU-05) y sorteo con huella y anulación con motivo (HU-06).
  `CREATE TABLE usuarios (id INTEGER PRIMARY KEY AUTOINCREMENT, usuario TEXT NOT NULL UNIQUE COLLATE NOCASE, nombre TEXT NOT NULL, telefono TEXT, rol TEXT NOT NULL CHECK (rol IN ('organizador', 'vendedor')), sal TEXT NOT NULL, clave_hash TEXT NOT NULL, activo INTEGER NOT NULL DEFAULT 1, avatar TEXT, creado_en TEXT NOT NULL);
CREATE TABLE sesion (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);
ALTER TABLE rifas ADD COLUMN organizador_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE;
ALTER TABLE rifas ADD COLUMN tipo TEXT NOT NULL DEFAULT 'rifa';
ALTER TABLE rifas ADD COLUMN descripcion TEXT;
ALTER TABLE rifas ADD COLUMN categoria TEXT NOT NULL DEFAULT 'club';
ALTER TABLE rifas ADD COLUMN horas_reserva INTEGER NOT NULL DEFAULT 48;
ALTER TABLE rifas ADD COLUMN lugar TEXT;
ALTER TABLE rifas ADD COLUMN creado_en TEXT;
ALTER TABLE vendedores ADD COLUMN organizador_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE;
ALTER TABLE vendedores ADD COLUMN usuario_id INTEGER REFERENCES usuarios(id) ON DELETE SET NULL;
ALTER TABLE vendedores ADD COLUMN nota TEXT;
ALTER TABLE numeros ADD COLUMN reservado_hasta TEXT;
ALTER TABLE numeros ADD COLUMN actualizado_en TEXT;
CREATE TABLE pagos (id INTEGER PRIMARY KEY AUTOINCREMENT, numero_id INTEGER NOT NULL REFERENCES numeros(id) ON DELETE CASCADE, monto REAL NOT NULL CHECK (monto >= 0), fecha TEXT NOT NULL, medio TEXT NOT NULL DEFAULT 'efectivo', comprobante TEXT NOT NULL, registrado_por INTEGER REFERENCES usuarios(id) ON DELETE SET NULL, anulado_en TEXT, motivo_anulacion TEXT);
CREATE TABLE entregas (id INTEGER PRIMARY KEY AUTOINCREMENT, numero_id INTEGER NOT NULL UNIQUE REFERENCES numeros(id) ON DELETE CASCADE, fecha TEXT NOT NULL, sin_pago INTEGER NOT NULL DEFAULT 0, registrado_por INTEGER REFERENCES usuarios(id) ON DELETE SET NULL);
CREATE TABLE rendiciones (id INTEGER PRIMARY KEY AUTOINCREMENT, vendedor_id INTEGER NOT NULL REFERENCES vendedores(id) ON DELETE CASCADE, rifa_id INTEGER NOT NULL REFERENCES rifas(id) ON DELETE CASCADE, monto REAL NOT NULL CHECK (monto > 0), fecha TEXT NOT NULL, nota TEXT, comprobante TEXT NOT NULL);
ALTER TABLE sorteos ADD COLUMN numero_id INTEGER REFERENCES numeros(id) ON DELETE SET NULL;
ALTER TABLE sorteos ADD COLUMN ganador TEXT;
ALTER TABLE sorteos ADD COLUMN participantes INTEGER NOT NULL DEFAULT 0;
ALTER TABLE sorteos ADD COLUMN huella TEXT;
ALTER TABLE sorteos ADD COLUMN anulado_en TEXT;
ALTER TABLE sorteos ADD COLUMN motivo_anulacion TEXT;
CREATE INDEX idx_rifas_organizador ON rifas (organizador_id);
CREATE INDEX idx_vendedores_organizador ON vendedores (organizador_id);
CREATE INDEX idx_vendedores_usuario ON vendedores (usuario_id);
CREATE INDEX idx_numeros_vendedor ON numeros (vendedor_id);
CREATE INDEX idx_numeros_reserva ON numeros (estado, reservado_hasta);
CREATE INDEX idx_pagos_numero ON pagos (numero_id);
CREATE INDEX idx_pagos_fecha ON pagos (fecha);
CREATE INDEX idx_rendiciones_vendedor ON rendiciones (vendedor_id, rifa_id);
CREATE INDEX idx_sorteos_rifa ON sorteos (rifa_id);`,
  // v3: avisos con leído y archivado, preferencias por cuenta, favoritos y reclamos del vendedor.
  `CREATE TABLE IF NOT EXISTS avisos (id INTEGER PRIMARY KEY AUTOINCREMENT, usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE, clave TEXT NOT NULL, tipo TEXT NOT NULL, titulo TEXT NOT NULL, mensaje TEXT NOT NULL, ruta TEXT, creado_en TEXT NOT NULL, leido_en TEXT, archivado INTEGER NOT NULL DEFAULT 0, UNIQUE (usuario_id, clave));
CREATE INDEX IF NOT EXISTS idx_avisos_usuario ON avisos (usuario_id, archivado, creado_en);
CREATE TABLE IF NOT EXISTS preferencias (usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE, clave TEXT NOT NULL, valor TEXT NOT NULL, PRIMARY KEY (usuario_id, clave));
CREATE TABLE IF NOT EXISTS favoritos (usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE, rifa_id INTEGER NOT NULL REFERENCES rifas(id) ON DELETE CASCADE, creado_en TEXT NOT NULL, PRIMARY KEY (usuario_id, rifa_id));
CREATE TABLE IF NOT EXISTS reclamos (id INTEGER PRIMARY KEY AUTOINCREMENT, vendedor_id INTEGER NOT NULL REFERENCES vendedores(id) ON DELETE CASCADE, usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE, tema TEXT NOT NULL, detalle TEXT NOT NULL, estado TEXT NOT NULL DEFAULT 'abierto' CHECK (estado IN ('abierto', 'en_revision', 'resuelto')), respuesta TEXT, creado_en TEXT NOT NULL, actualizado_en TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS idx_reclamos_vendedor ON reclamos (vendedor_id);`,
  // v4: el ganador registrado es inmutable (RP-06): solo se puede marcar como anulado, con motivo.
  `CREATE TRIGGER IF NOT EXISTS sorteo_inmutable BEFORE UPDATE OF rifa_id, numero_ganador, numero_id, ganador, fecha, participantes, huella ON sorteos BEGIN SELECT RAISE(ABORT, 'El sorteo registrado no se puede modificar'); END;
CREATE TRIGGER IF NOT EXISTS sorteo_anulacion_unica BEFORE UPDATE OF anulado_en, motivo_anulacion ON sorteos WHEN OLD.anulado_en IS NOT NULL BEGIN SELECT RAISE(ABORT, 'Ese sorteo ya estaba anulado'); END;`,
];

/** Tablas de datos de un organizador, en orden de inserción (respaldo y restauración). */
export const TABLAS = ['rifas', 'vendedores', 'numeros', 'pagos', 'entregas', 'rendiciones', 'sorteos'] as const;
