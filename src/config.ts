import type { Config } from './lib/modelo';

// Formularios y consultas propios de esta app.
export const config: Config = {
  uno: "rifa",
  resumen: {"etiqueta":"Recaudado","dinero":true,"sql":"SELECT r.precio_numero * (SELECT COUNT(*) FROM numeros n WHERE n.rifa_id = r.id AND n.estado = 'pagado') AS v FROM rifas r WHERE r.id = ?"},
  campos: [{"etiqueta":"Nombre de la rifa","tipo":"texto"},{"etiqueta":"Premio","tipo":"texto"},{"etiqueta":"Precio por número (Bs)","tipo":"positivo"},{"etiqueta":"Cantidad de números","tipo":"positivo"}],
  insertar: [{"sql":"INSERT INTO rifas (nombre, premio, precio_numero, total_numeros) VALUES (?, ?, ?, ?)","args":[0,1,2,3]}],
  listar: "SELECT id, nombre AS titulo, premio || ' · Bs ' || precio_numero AS detalle FROM rifas ORDER BY id DESC",
  secciones: [{"titulo":"Números vendidos","campos":[{"etiqueta":"Número","tipo":"positivo"},{"etiqueta":"Comprador","tipo":"texto"},{"etiqueta":"Teléfono","tipo":"texto?"}],"insertar":{"sql":"INSERT INTO numeros (rifa_id, numero, comprador, telefono, estado, fecha_pago) SELECT id, ?, ?, ?, 'pagado', ? FROM rifas WHERE id = ? AND ? BETWEEN 1 AND total_numeros","args":[0,1,2,"hoy","id",0]},"listar":"SELECT id, 'N.º ' || numero AS titulo, COALESCE(comprador,'') AS detalle FROM numeros WHERE rifa_id = ? ORDER BY numero"}],
};
