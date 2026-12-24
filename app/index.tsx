import { router } from 'expo-router';

import { useSesion } from '../src/auth';
import { AvatarUsuario } from '../src/components/AvatarUsuario';
import { InicioOrganizador } from '../src/components/inicio/InicioOrganizador';
import { InicioVendedor } from '../src/components/inicio/InicioVendedor';
import { BotonRedondo, EncabezadoApp, Pulsa, useDialogos } from '../src/components/ui';
import { useAvisos } from '../src/components/useAvisos';
import { saludo } from '../src/lib/fechas';

export default function Inicio() {
  const { usuario, salir, nombreRol } = useSesion();
  const { confirmar } = useDialogos();
  const { sinLeer } = useAvisos();
  if (!usuario) return null;

  async function confirmarSalida() {
    if (await confirmar({ titulo: 'Cerrar sesión', mensaje: '¿Quieres salir de RifaFácil? Tus datos quedan guardados en el teléfono.', icono: 'log-out-outline', textoAceptar: 'Salir' })) void salir();
  }

  const encabezado = () => (
    <EncabezadoApp
      titulo={usuario.nombre.split(' ')[0]}
      subtitulo={`${saludo()} · ${nombreRol}`}
      solape={36}
      altoMinimo={150}
      izquierda={
        <Pulsa onPress={() => router.push('/ajustes')} accessibilityLabel="Mi perfil">
          <AvatarUsuario nombre={usuario.nombre} avatar={usuario.avatar} />
        </Pulsa>
      }
      acciones={
        <>
          <BotonRedondo icono="notifications-outline" etiqueta="Avisos" contador={sinLeer || undefined} onPress={() => router.push('/notificaciones')} />
          <BotonRedondo icono="log-out-outline" etiqueta="Cerrar sesión" onPress={confirmarSalida} />
        </>
      }
    />
  );

  return usuario.rol === 'organizador' ? <InicioOrganizador usuarioId={usuario.id} encabezado={encabezado} /> : <InicioVendedor usuarioId={usuario.id} encabezado={encabezado} />;
}
