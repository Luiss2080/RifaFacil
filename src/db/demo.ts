import type { SQLiteDatabase } from 'expo-sqlite';

import { sumarDias } from '../lib/fechas';
import { hoyISO } from '../lib/format';
import { aleatorio, COMPRADORES, CUENTAS_DEMO, RIFAS_DEMO, VENDEDORES_DEMO } from '../lib/demo';
import { huellaSorteo, MEDIOS, numeroComprobante, redondear } from '../lib/rifa';
import { buscarUsuario, crearUsuario } from './cuentas';

const MARCA = 'demo_sembrado';

const hora = (dia: string, h: number) => new Date(`${dia}T${String(h).padStart(2, '0')}:15:00`).toISOString();

/**
 * Crea las cuentas de demostración y, una sola vez, las rifas de Rosa con fechas relativas a hoy:
 * una rifa con ventas en curso, una pollada del día con entregas, una rifa ya sorteada y una recién
 * empezada. Diego y Lucía venden para Rosa; Andrés queda sin datos para ver los estados vacíos.
 */
export async function sembrarDemo(db: SQLiteDatabase, hoy = hoyISO()): Promise<void> {
  const ids: Record<string, number> = {};
  for (const c of CUENTAS_DEMO) {
    const existente = await buscarUsuario(db, c.usuario);
    ids[c.usuario] = existente ? existente.id : await crearUsuario(db, c);
  }
  if (await db.getFirstAsync('SELECT valor FROM sesion WHERE clave = ?', MARCA)) return;

  const azar = aleatorio(2026);
  const ahora = Date.now();
  await db.withTransactionAsync(async () => {
    const vendedores: number[] = [];
    for (const v of VENDEDORES_DEMO) {
      const r = await db.runAsync('INSERT INTO vendedores (organizador_id, nombre, telefono, usuario_id, nota) VALUES (?, ?, ?, ?, ?)', ids.rosa, v.nombre, v.telefono, v.cuenta ? ids[v.cuenta] : null, v.nota);
      vendedores.push(r.lastInsertRowId);
    }
    let comprador = 0;
    for (const [ri, d] of RIFAS_DEMO.entries()) {
      const fecha = sumarDias(hoy, d.dias);
      const r = await db.runAsync(
        'INSERT INTO rifas (organizador_id, tipo, nombre, premio, descripcion, categoria, precio_numero, total_numeros, fecha_sorteo, lugar, horas_reserva, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        ids.rosa, d.tipo, d.nombre, d.premio, d.descripcion, d.categoria, d.precio, d.total, fecha, d.lugar, d.horas, hora(sumarDias(hoy, -20 - ri), 9),
      );
      const rifaId = r.lastInsertRowId;
      await db.runAsync('WITH RECURSIVE s(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM s WHERE n < ?) INSERT INTO numeros (rifa_id, numero) SELECT ?, n FROM s', d.total, rifaId);
      for (const [vi, desde, hasta] of d.asignar) await db.runAsync('UPDATE numeros SET vendedor_id = ? WHERE rifa_id = ? AND numero BETWEEN ? AND ?', vendedores[vi], rifaId, desde, hasta);

      // Orden de venta: los números con vendedor primero (son los que más se mueven), mezclados.
      const filas = await db.getAllAsync<{ id: number; numero: number; vendedor_id: number | null }>('SELECT id, numero, vendedor_id FROM numeros WHERE rifa_id = ? ORDER BY numero', rifaId);
      const orden = filas.map((f) => ({ ...f, peso: (f.vendedor_id ? 0 : 1) + azar() * 0.9 })).sort((a, b) => a.peso - b.peso);
      const v = d.ventas;
      const pagados: { id: number; numero: number; nombre: string }[] = [];
      let i = 0;
      const siguiente = () => {
        const f = orden[i++];
        const nombre = COMPRADORES[comprador++ % COMPRADORES.length];
        const telefono = azar() < 0.8 ? `7${String(Math.floor(azar() * 9999999)).padStart(7, '0')}` : null;
        return { ...f, nombre, telefono };
      };
      const pagar = async (n: { id: number }, monto: number, dia: string, h: number) => {
        const p = await db.runAsync("INSERT INTO pagos (numero_id, monto, fecha, medio, comprobante, registrado_por) VALUES (?, ?, ?, ?, '', ?)", n.id, monto, hora(dia, h), MEDIOS[Math.floor(azar() * MEDIOS.length)].valor, ids.rosa);
        await db.runAsync('UPDATE pagos SET comprobante = ? WHERE id = ?', numeroComprobante('RF', rifaId, p.lastInsertRowId), p.lastInsertRowId);
      };
      const reservaHasta = (horas: number) => new Date(ahora + horas * 3600_000).toISOString();

      for (let k = 0; k < v.pagados; k++) {
        const n = siguiente();
        const dia = sumarDias(hoy, -Math.min(14, Math.floor(azar() * 15)) - (d.dias < 0 ? -d.dias + 1 : 0));
        await pagar(n, d.precio, dia, 9 + Math.floor(azar() * 10));
        await db.runAsync("UPDATE numeros SET estado = 'pagado', comprador = ?, telefono = ?, fecha_pago = ? WHERE id = ?", n.nombre, n.telefono, hora(dia, 12), n.id);
        pagados.push({ id: n.id, numero: n.numero, nombre: n.nombre });
      }
      for (let k = 0; k < v.abonos; k++) {
        const n = siguiente();
        const dia = sumarDias(hoy, -1 - Math.floor(azar() * 5));
        await pagar(n, redondear(d.precio / 2), dia, 15);
        await db.runAsync("UPDATE numeros SET estado = 'reservado', comprador = ?, telefono = ?, reservado_hasta = ? WHERE id = ?", n.nombre, n.telefono, reservaHasta(-6), n.id);
      }
      const reservas: [number, () => number][] = [
        [v.porVencer, () => 2 + Math.floor(azar() * 18)],
        [v.reservados, () => 30 + Math.floor(azar() * 100)],
        [v.vencidos, () => -1 - Math.floor(azar() * 10)],
      ];
      for (const [cantidad, horas] of reservas) {
        for (let k = 0; k < cantidad; k++) {
          const n = siguiente();
          await db.runAsync("UPDATE numeros SET estado = 'reservado', comprador = ?, telefono = ?, reservado_hasta = ? WHERE id = ?", n.nombre, n.telefono, reservaHasta(horas()), n.id);
        }
      }

      for (let k = 0; k < (d.entregadas ?? 0); k++) {
        await db.runAsync('INSERT INTO entregas (numero_id, fecha, sin_pago, registrado_por) VALUES (?, ?, 0, ?)', pagados[k].id, new Date(ahora - (d.entregadas! - k) * 4 * 60_000).toISOString(), ids.rosa);
      }
      for (const [vi, monto] of d.rendiciones ?? []) {
        const f = hora(sumarDias(hoy, d.dias < 0 ? d.dias : -2), 18);
        const x = await db.runAsync("INSERT INTO rendiciones (vendedor_id, rifa_id, monto, fecha, nota, comprobante) VALUES (?, ?, ?, ?, 'Entregó en efectivo', '')", vendedores[vi], rifaId, monto, f);
        await db.runAsync('UPDATE rendiciones SET comprobante = ? WHERE id = ?', numeroComprobante('RD', rifaId, x.lastInsertRowId), x.lastInsertRowId);
      }
      if (d.sorteada) {
        const ganador = pagados[Math.floor(azar() * pagados.length)];
        const f = hora(fecha, 19);
        const huella = huellaSorteo({ rifaId, fecha: f, ganador: ganador.numero, participantes: pagados.map((p) => p.numero) });
        await db.runAsync('INSERT INTO sorteos (rifa_id, numero_ganador, numero_id, ganador, fecha, participantes, huella) VALUES (?, ?, ?, ?, ?, ?, ?)', rifaId, ganador.numero, ganador.id, ganador.nombre, f, pagados.length, huella);
      }
      if (ri === 0) await db.runAsync('INSERT INTO favoritos (usuario_id, rifa_id, creado_en) VALUES (?, ?, ?)', ids.rosa, rifaId, new Date().toISOString());
    }
    const creado = hora(sumarDias(hoy, -2), 16);
    await db.runAsync(
      "INSERT INTO reclamos (vendedor_id, usuario_id, tema, detalle, estado, creado_en, actualizado_en) VALUES (?, ?, 'pago', 'Ana Gutiérrez me pagó el número por QR y en la app todavía figura como reservado.', 'en_revision', ?, ?)",
      vendedores[0], ids.diego, creado, creado,
    );
    await db.runAsync('INSERT INTO sesion (clave, valor) VALUES (?, ?)', MARCA, hoy);
  });
}
