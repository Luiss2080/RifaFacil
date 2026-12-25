import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Image, View } from 'react-native';

import { useSesion } from '../src/auth';
import { CampoFecha } from '../src/components/rifa/piezas';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, FilaCampos, Hoja, Pantalla, Pulsa, Rejilla, TituloSeccion, useDialogos } from '../src/components/ui';
import { volver } from '../src/components/useCarga';
import { usePaleta } from '../src/components/vista';
import { crearRifa, editarRifa, numeroMasAltoUsado, obtenerRifa } from '../src/db/rifas';
import { sumarDias } from '../src/lib/fechas';
import { formatearMonto, hoyISO } from '../src/lib/format';
import { validarRifa, type ErroresRifa } from '../src/lib/formularios';
import { PLAZOS_RESERVA, type Tipo } from '../src/lib/rifa';
import { CATEGORIAS } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

/** Alta y edición de una rifa o pollada (F1-T4): tipo, premio o plato, precio, talonario, fecha y plazo de reserva. */
export default function FormRifa() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { avisar } = useDialogos();
  const pal = usePaleta();
  const { id, tipo: tipoInicial } = useLocalSearchParams<{ id?: string; tipo?: string }>();
  const editando = id ? Number(id) : null;
  const hoy = hoyISO();

  const [cargado, setCargado] = useState(!editando);
  const [tope, setTope] = useState(0);
  const [tipo, setTipo] = useState<Tipo>(tipoInicial === 'pollada' ? 'pollada' : 'rifa');
  const [nombre, setNombre] = useState('');
  const [premio, setPremio] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [categoria, setCategoria] = useState<string>('club');
  const [precio, setPrecio] = useState('');
  const [total, setTotal] = useState('100');
  const [fecha, setFecha] = useState(sumarDias(hoy, 14));
  const [lugar, setLugar] = useState('');
  const [horas, setHoras] = useState(48);
  const [errores, setErrores] = useState<ErroresRifa>({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!editando) return;
    (async () => {
      const r = await obtenerRifa(db, editando);
      if (!r || r.organizador_id !== usuario?.id) {
        await avisar({ titulo: 'La rifa ya no existe', tipo: 'error' });
        volver(router)();
        return;
      }
      setTipo(r.tipo);
      setNombre(r.nombre);
      setPremio(r.premio);
      setDescripcion(r.descripcion ?? '');
      setCategoria(r.categoria);
      setPrecio(String(r.precio_numero).replace('.', ','));
      setTotal(String(r.total_numeros));
      setFecha(r.fecha_sorteo ?? '');
      setLugar(r.lugar ?? '');
      setHoras(r.horas_reserva);
      setTope(await numeroMasAltoUsado(db, editando));
      setCargado(true);
    })();
  }, [db, editando, avisar]);

  async function guardar() {
    const v = validarRifa({ tipo, nombre, premio, precio, total, fecha, lugar }, hoy, tope, !!editando);
    setErrores(v.errores);
    if (Object.keys(v.errores).length) return;
    setGuardando(true);
    try {
      const datos = { tipo, nombre, premio, descripcion, categoria, precio: v.precio, total: v.total, fecha: fecha.trim(), lugar, horasReserva: horas };
      if (editando) {
        await editarRifa(db, usuario!.id, editando, datos);
        await avisar({ titulo: 'Guardado correctamente.', tipo: 'exito' });
        volver(router)();
      } else {
        const nuevo = await crearRifa(db, usuario!.id, datos);
        await avisar({ titulo: tipo === 'pollada' ? 'Pollada creada' : 'Rifa creada', mensaje: `El talonario del 1 al ${v.total} está listo. Ahora reparte números a tus vendedores o empieza a vender.`, tipo: 'exito', textoAceptar: 'Ver talonario' });
        router.replace(`/rifa/${nuevo}`);
        router.push(`/talonario/${nuevo}`);
      }
    } catch (e) {
      void avisar({ titulo: 'No se pudo guardar. Intenta de nuevo.', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  const precioNumero = Number(precio.replace(',', '.'));
  const totalNumero = Number(total);
  const pollada = tipo === 'pollada';

  // Solo el organizador crea y edita rifas: el vendedor que llega por URL ve un aviso.
  if (usuario?.rol !== 'organizador') return <Pantalla encabezado={<EncabezadoApp titulo="Rifa" onAtras={volver(router)} />}><Aviso titulo="Solo el organizador crea rifas" mensaje="Pídele al organizador que te asigne números para vender." icono="lock-closed-outline" accion="Volver" onAccion={volver(router)} /></Pantalla>;

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo={editando ? 'Editar' : pollada ? 'Nueva pollada' : 'Nueva rifa'} subtitulo={editando ? nombre : 'Premio, precio y talonario'} onAtras={volver(router)} />}
      pie={<BotonDegradado texto={editando ? 'Guardar cambios' : pollada ? 'Crear pollada' : 'Crear rifa'} icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} deshabilitado={!cargado} />}
    >
      {!cargado ? (
        <Cargando filas={4} />
      ) : (
        <Rejilla gap={espacios.l}>
          <Aparece>
            <Hoja relleno={espacios.xl} className="gap-[16px]">
              <TituloSeccion titulo="Qué vas a vender" />
              <Chips<Tipo>
                etiqueta="Tipo"
                valor={tipo}
                onCambiar={(t) => !tope && setTipo(t)}
                opciones={[
                  { valor: 'rifa', texto: 'Rifa con sorteo', icono: 'ticket' },
                  { valor: 'pollada', texto: 'Pollada', icono: 'restaurant' },
                ]}
              />
              <Campo etiqueta={pollada ? 'Nombre de la pollada' : 'Nombre de la rifa'} icono="pricetag" placeholder={pollada ? 'Por ejemplo, Pollada pro techo' : 'Por ejemplo, Gran rifa pro uniformes'} value={nombre} onChangeText={setNombre} error={errores.nombre} maxLength={60} />
              <Campo etiqueta={pollada ? 'Qué lleva el plato' : 'Premio'} icono={pollada ? 'restaurant' : 'gift'} placeholder={pollada ? 'Pollo frito con papa y yuca' : 'Televisor de 50 pulgadas'} value={premio} onChangeText={setPremio} error={errores.premio} maxLength={80} />
              <View className="gap-[8px]">
                <Text className="text-[13px] font-negrita text-tinta dark:text-noche-tinta ml-[4px]">Quién organiza</Text>
                <View className="flex-row flex-wrap gap-[8px]" accessibilityRole="radiogroup" accessibilityLabel="Categoría">
                  {CATEGORIAS.map((c) => {
                    const activa = c.valor === categoria;
                    return (
                      <Pulsa key={c.valor} accessibilityRole="radio" accessibilityState={{ selected: activa }} accessibilityLabel={`${c.texto}, ${c.detalle}`} onPress={() => setCategoria(c.valor)} className={`w-[31%] grow items-center rounded-boton border-[1.5px] py-[8px] ${activa ? 'border-primario bg-crema dark:bg-noche-suave' : 'border-linea dark:border-noche-linea bg-white dark:bg-noche-superficie'}`}>
                        <Image source={c.imagen} style={{ width: 54, height: 54 }} accessibilityIgnoresInvertColors />
                        <Text className="text-[13.5px] font-extra text-tinta dark:text-noche-tinta" style={activa && { color: pal.marca }}>
                          {c.texto}
                        </Text>
                        <Text className="text-[11px] text-gris dark:text-noche-gris" numberOfLines={1}>
                          {c.detalle}
                        </Text>
                      </Pulsa>
                    );
                  })}
                </View>
              </View>
              <Campo etiqueta="Para qué es (opcional)" icono="chatbubble-ellipses" placeholder="Cuéntales a los compradores la causa" value={descripcion} onChangeText={setDescripcion} multiline maxLength={200} />
            </Hoja>
          </Aparece>

          <Aparece indice={1}>
            <Hoja relleno={espacios.xl} className="gap-[16px]">
              <TituloSeccion titulo="Talonario y fecha" subtitulo={tope ? `Ya hay ventas hasta el ${tope}: el talonario no puede bajar de ahí` : 'Se crean todos los números del 1 al total'} />
              <FilaCampos>
                <Campo etiqueta={pollada ? 'Precio por plato' : 'Precio por número'} icono="cash" placeholder="20" sufijo="Bs" value={precio} onChangeText={setPrecio} error={errores.precio} keyboardType="decimal-pad" />
                <Campo etiqueta={pollada ? 'Platos a vender' : 'Cantidad de números'} icono="grid" placeholder="100" value={total} onChangeText={setTotal} error={errores.total} keyboardType="number-pad" maxLength={4} />
              </FilaCampos>
              <Chips<string> etiqueta="Tamaños comunes" valor={['50', '100', '200', '500'].includes(total) ? total : null} onCambiar={setTotal} opciones={['50', '100', '200', '500'].map((n) => ({ valor: n, texto: n }))} />
              <CampoFecha etiqueta={pollada ? 'Fecha de la pollada' : 'Fecha del sorteo'} valor={fecha} onCambiar={setFecha} error={errores.fecha} atajos="futuro" />
              <Campo etiqueta="Lugar (opcional)" icono="location" placeholder="Cancha del club, patio de la parroquia…" value={lugar} onChangeText={setLugar} error={errores.lugar} maxLength={80} />
              <View className="gap-[8px]">
                <Text className="text-[13px] font-negrita text-tinta dark:text-noche-tinta ml-[4px]">Una reserva sin pago se libera a las</Text>
                <Chips<number> etiqueta="Plazo de reserva" valor={horas} onCambiar={setHoras} opciones={PLAZOS_RESERVA.map((p) => ({ valor: p.valor, texto: p.texto, icono: 'time-outline' }))} />
              </View>
              {precioNumero > 0 && totalNumero > 1 ? (
                <View className="bg-crema dark:bg-noche-suave rounded-campo p-[12px]">
                  <Text className="text-marca dark:text-noche-marca text-[13.5px] font-negrita">Si vendes todo, recaudas {formatearMonto(precioNumero * totalNumero)}.</Text>
                </View>
              ) : null}
            </Hoja>
          </Aparece>
        </Rejilla>
      )}
    </Pantalla>
  );
}
