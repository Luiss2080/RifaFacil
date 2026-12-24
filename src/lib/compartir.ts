import { Linking } from 'react-native';

import { enlaceWhatsapp } from './mensajes';

/** Abre WhatsApp con el mensaje listo (al número indicado o para elegir el chat). */
export async function abrirWhatsapp(telefono: string | null | undefined, texto: string): Promise<void> {
  await Linking.openURL(enlaceWhatsapp(telefono, texto));
}
