import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Image, View } from 'react-native';

import { useSesion } from '../../src/auth';
import { Text } from '../../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, Cargando, EncabezadoApp, FilaDato, Hoja, Insignia, Pantalla, useDialogos } from '../../src/components/ui';
import { useCarga, volver } from '../../src/components/useCarga';
import { obtenerComprobante } from '../../src/db/comprobantes';
import { compartirPdf } from '../../src/lib/archivos';
import { abrirWhatsapp } from '../../src/lib/compartir';
import { htmlComprobante } from '../../src/lib/comprobantePdf';
import { formatearMonto } from '../../src/lib/format';
import { textoComprobante } from '../../src/lib/mensajes';
import { textoMedio, unidad } from '../../src/lib/rifa';
import { imagenes } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

const fechaHora = (iso: string) => new Date(iso).toLocaleString('es-BO', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

/** Comprobante de pago (HU-03): número, monto, saldo y medio; se manda por WhatsApp o se guarda en PDF. */
export default function Comprobante() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { avisar } = useDialogos();
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const [compartiendo, setCompartiendo] = useState(false);
  const { datos, error, recargar } = useCarga(() => obtenerComprobante(db, { usuarioId: usuario!.id, rol: usuario!.rol }, id));

  if (datos === null) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Comprobante" onAtras={volver(router)} />}>
        <Aviso titulo="Comprobante no disponible" mensaje="El pago ya no existe o no es de un número a tu cargo." imagen={imagenes.vacios.cobros} accion="Volver" onAccion={volver(router)} />
      </Pantalla>
    );
  }

  async function pdf() {
    if (!datos) return;
    setCompartiendo(true);
    try {
      await compartirPdf(htmlComprobante(datos), `Comprobante ${datos.comprobante}`);
    } catch (e) {
      void avisar({ titulo: 'No se pudo generar el PDF', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    } finally {
      setCompartiendo(false);
    }
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Comprobante" subtitulo={datos?.comprobante} onAtras={volver(router)} />}>
      {error ? (
        <Aviso titulo="No se pudo cargar" icono="alert-circle-outline" accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <Cargando />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} curva className="gap-[8px]">
              <Image source={imagenes.ilustraciones.comprobante} style={{ width: '100%', height: 130 }} resizeMode="contain" accessibilityIgnoresInvertColors />
              <Text className="text-[16px] font-negrita text-gris dark:text-noche-gris text-center">{datos.numero}</Text>
              <Text className={`text-[40px] font-extra text-marca dark:text-noche-marca text-center -tracking-[1px] ${datos.anulado ? 'line-through opacity-[0.6]' : ''}`}>{formatearMonto(datos.monto)}</Text>
              <View className="self-center">
                <Insignia texto={datos.anulado ? 'Pago anulado' : datos.saldo > 0 ? `Saldo ${formatearMonto(datos.saldo)}` : `${unidad(datos.tipo, false, true)} pagado`} tono={datos.anulado ? 'peligro' : datos.saldo > 0 ? 'aviso' : 'exito'} icono={datos.anulado ? 'close-circle' : datos.saldo > 0 ? 'time' : 'checkmark-circle'} />
              </View>
              <View className="border-b-[2px] border-dashed border-linea dark:border-noche-linea my-[8px]" />
              <FilaDato etiqueta={datos.tipo === 'pollada' ? 'Pollada' : 'Rifa'} valor={datos.rifa} />
              <FilaDato etiqueta="Comprador" valor={datos.comprador} />
              <FilaDato etiqueta="Fecha" valor={fechaHora(datos.fecha)} />
              <FilaDato etiqueta="Medio" valor={textoMedio(datos.medio)} />
              <FilaDato etiqueta="Vendedor" valor={datos.vendedor ?? 'El organizador'} />
              <FilaDato etiqueta="Organiza" valor={datos.organizador} separador={datos.anulado} />
              {datos.anulado ? <FilaDato etiqueta="Motivo de la anulación" valor={datos.motivo ?? ''} separador={false} /> : null}
            </Hoja>
          </Aparece>
          <Aparece indice={1} className="gap-[12px]">
            <BotonDegradado texto={datos.telefono ? `Enviar a ${datos.comprador.split(' ')[0]} por WhatsApp` : 'Compartir por WhatsApp'} icono="logo-whatsapp" onPress={() => void abrirWhatsapp(datos.telefono, textoComprobante(datos))} />
            <BotonDegradado texto="Guardar o compartir PDF" icono="document-outline" variante="contorno" onPress={pdf} cargando={compartiendo} />
            <BotonDegradado texto="Ver el número" icono="grid-outline" variante="contorno" onPress={() => router.push(`/numero/${datos.numeroId}`)} />
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}
