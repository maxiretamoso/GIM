import { ESTADOS } from "../../../shared/constantes.js";

const { PENDIENTE, EN_PROCESO, RESUELTA, CANCELADA } = ESTADOS;

export const INCIDENCIAS_DEMO = [
  {
    articulo: "Impresora", asunto: "Impresora de atención al público", area: "Atención al vecino",
    descripcion: "Atasco de papel en la bandeja principal.", prioridad: 2, id_estado: PENDIENTE,
    historial: ["Se registró el atasco y el pedido quedó pendiente de asignación."],
  },
  {
    articulo: "Monitor", asunto: "Pantalla con cortes de imagen", area: "Mesa de entradas",
    descripcion: "La imagen se corta de forma intermitente.", prioridad: 3, id_estado: EN_PROCESO,
    historial: ["Se registró la falla.", "Sistemas está revisando el cableado y la conexión."],
  },
  {
    articulo: "Punto de acceso Wi-Fi", asunto: "Conexión de red en sala de reuniones", area: "Administración",
    descripcion: "Los equipos pierden la conexión en la sala.", prioridad: 2, id_estado: RESUELTA,
    historial: ["Se informó la falla.", "Se reemplazó el cable y se verificó el servicio."],
  },
  {
    articulo: "Teclado", asunto: "Periférico sin respuesta", area: "Administración",
    descripcion: "Varias teclas dejaron de responder.", prioridad: 1, id_estado: CANCELADA,
    historial: ["Se informó la falla.", "El pedido se canceló porque ya existía una incidencia."],
  },
  {
    articulo: "Escáner",
    asunto: "El escáner deja una franja en las copias", area: "Mesa de entradas",
    descripcion: "Aparece una línea oscura al escanear varias hojas por el alimentador.",
    prioridad: 2, id_estado: PENDIENTE,
    historial: ["Se registró el pedido y quedó pendiente de asignación."],
  },
  {
    articulo: "Teléfono IP",
    asunto: "Pedido duplicado por falta de audio", area: "Atención al vecino",
    descripcion: "Las llamadas entran, pero el parlante no reproduce audio.",
    prioridad: 1, id_estado: CANCELADA,
    historial: ["Se registró el inconveniente.", "Se canceló el pedido duplicado."],
  },
  {
    articulo: "Switch de red",
    asunto: "Pérdidas intermitentes en la red", area: "Sistemas",
    descripcion: "Dos puestos pierden conectividad durante períodos breves.",
    prioridad: 3, id_estado: EN_PROCESO,
    historial: ["Se informó la falla.", "Sistemas está revisando los puertos del switch."],
  },
  {
    articulo: "UPS",
    asunto: "Batería de respaldo reemplazada", area: "Sistemas",
    descripcion: "El equipo emitía una alarma al realizar la prueba de autonomía.",
    prioridad: 2, id_estado: RESUELTA,
    historial: ["Se registró la alarma.", "Se cambió la batería y se comprobó la autonomía."],
  },
  {
    articulo: "Proyector",
    asunto: "Proyector pendiente de revisión", area: "Sala de reuniones",
    descripcion: "Dejó de reconocer la entrada HDMI antes de una capacitación.",
    prioridad: 2, id_estado: PENDIENTE,
    historial: ["Se registró el pedido y quedó pendiente de asignación."],
  },
  {
    articulo: "Lector de códigos",
    asunto: "Validar el lector de inventario", area: "Patrimonio",
    descripcion: "El lector reconoce códigos impresos grandes, pero falla con etiquetas chicas.",
    prioridad: 3, id_estado: EN_PROCESO,
    historial: ["Se registró el inconveniente.", "Se están probando etiquetas y configuraciones."],
  },
];
