import { conflictosAsignacion, elegirGanador, errorLiberar, estadoEfectivo, estadoSegunPagos, etiquetaNumero, huellaSorteo, leerRango, liquidar, MENSAJES, revisarEntrega, revisarSorteo, saldo, textoRango, validarPago, validarRendicion, venceReserva } from '../rifa';

describe('talonario (HU-01)', () => {
  it('lee rangos y números sueltos', () => {
    expect(leerRango('1-3, 7, 9-10', 100)).toEqual({ numeros: [1, 2, 3, 7, 9, 10] });
    expect(leerRango('5,5,4', 10)).toEqual({ numeros: [4, 5] });
    expect(leerRango('', 10)).toHaveProperty('error');
    expect(leerRango('0-5', 10)).toEqual({ error: 'Los números van del 1 al 10' });
    expect(leerRango('8-3', 10)).toHaveProperty('error');
    expect(leerRango('a', 10)).toHaveProperty('error');
  });
  it('comprime una lista en rangos', () => {
    expect(textoRango([10, 1, 2, 3, 7, 9])).toBe('1-3, 7, 9-10');
  });
  it('RP-01: un número no se asigna dos veces a otro vendedor', () => {
    const talonario = [
      { numero: 1, vendedor_id: 5 },
      { numero: 2, vendedor_id: null },
      { numero: 3, vendedor_id: 7 },
    ];
    expect(conflictosAsignacion([1, 2, 3], talonario, 5)).toEqual([3]);
    expect(conflictosAsignacion([2], talonario, 5)).toEqual([]);
  });
  it('etiqueta con ceros según el total', () => {
    expect(etiquetaNumero(7, 100)).toBe('N.º 007');
    expect(etiquetaNumero(7, 50, 'pollada')).toBe('Ración 7');
  });
});

describe('reservas (HU-02)', () => {
  const ahora = '2026-12-24T12:00:00.000Z';
  it('al vencer, una reserva sin pago vuelve a estar libre', () => {
    expect(estadoEfectivo({ estado: 'reservado', reservado_hasta: '2026-12-24T11:00:00.000Z' }, ahora)).toBe('libre');
    expect(estadoEfectivo({ estado: 'reservado', reservado_hasta: '2026-12-25T11:00:00.000Z' }, ahora)).toBe('reservado');
  });
  it('RP-02: un número pagado nunca se libera solo', () => {
    expect(estadoEfectivo({ estado: 'pagado', reservado_hasta: '2020-01-01T00:00:00.000Z' }, ahora)).toBe('pagado');
    expect(errorLiberar('pagado', 20)).toBe(MENSAJES.RP02);
    expect(errorLiberar('reservado', 0)).toBeNull();
  });
  it('una reserva con abono queda como deuda y no vence', () => {
    expect(estadoEfectivo({ estado: 'reservado', reservado_hasta: '2020-01-01T00:00:00.000Z', pagado: 5 }, ahora)).toBe('reservado');
    expect(errorLiberar('reservado', 5)).toMatch(/abonos/);
  });
  it('calcula el vencimiento en horas', () => {
    expect(venceReserva(new Date(ahora), 48)).toBe('2026-12-26T12:00:00.000Z');
  });
});

describe('pagos (HU-03)', () => {
  it('suma abonos hasta pagar el número', () => {
    expect(saldo(20, 5)).toBe(15);
    expect(estadoSegunPagos(20, 5)).toBe('reservado');
    expect(estadoSegunPagos(20, 20)).toBe('pagado');
  });
  it('no deja cobrar de más ni montos inválidos', () => {
    expect(validarPago('15', 15)).toEqual({ monto: 15 });
    expect(validarPago('7,5', 15)).toEqual({ monto: 7.5 });
    expect(validarPago('16', 15)).toHaveProperty('error');
    expect(validarPago('0', 15)).toHaveProperty('error');
    expect(validarPago('', 15)).toEqual({ error: 'Completa este campo' });
  });
});

describe('entregas de pollada (HU-04)', () => {
  it('RP-04: pide confirmar si la ración no está pagada y no entrega dos veces', () => {
    expect(revisarEntrega({ estado: 'pagado', entregadaEn: null })).toEqual({ confirmar: false });
    expect(revisarEntrega({ estado: 'reservado', entregadaEn: null })).toEqual({ confirmar: true });
    expect(revisarEntrega({ estado: 'pagado', entregadaEn: '2026-12-24T12:00:00Z' })).toHaveProperty('error');
    expect(revisarEntrega({ estado: 'libre', entregadaEn: null })).toHaveProperty('error');
  });
});

describe('liquidación (HU-05)', () => {
  it('muestra vendido, cobrado, rendido y por rendir', () => {
    const l = liquidar(10, [
      { estado: 'pagado', pagado: 10 },
      { estado: 'reservado', pagado: 4 },
      { estado: 'reservado', pagado: 0 },
      { estado: 'libre', pagado: 0 },
    ], 8);
    expect(l).toEqual({ asignados: 4, vendidos: 3, pagados: 1, vendido: 30, cobrado: 14, rendido: 8, porRendir: 6, porCobrar: 16 });
  });
  it('RP-05: no se rinde más de lo cobrado', () => {
    expect(validarRendicion('6', 6)).toEqual({ monto: 6 });
    expect(validarRendicion('7', 6)).toEqual({ error: MENSAJES.RP05 });
  });
});

describe('sorteo (HU-06)', () => {
  it('RP-06: no se repite un sorteo vigente y pide números pagados', () => {
    expect(revisarSorteo({ pagados: 10, sorteoVigente: true })).toBe(MENSAJES.RP06);
    expect(revisarSorteo({ pagados: 0, sorteoVigente: false })).toMatch(/pagados/);
    expect(revisarSorteo({ pagados: 3, sorteoVigente: false })).toBeNull();
  });
  it('elige solo entre los pagados', () => {
    expect(elegirGanador([4, 8, 15], () => 0.99)).toBe(15);
    expect(elegirGanador([4, 8, 15], () => 0)).toBe(4);
    expect(() => elegirGanador([], () => 0)).toThrow();
  });
  it('la huella no depende del orden y cambia si cambia el ganador', () => {
    const base = { rifaId: 1, fecha: '2026-12-24T12:00:00Z', ganador: 8, participantes: [4, 8, 15] };
    expect(huellaSorteo(base)).toBe(huellaSorteo({ ...base, participantes: [15, 4, 8] }));
    expect(huellaSorteo(base)).not.toBe(huellaSorteo({ ...base, ganador: 4 }));
  });
});
