CREATE SCHEMA IF NOT EXISTS gim_visita;
REVOKE ALL ON SCHEMA gim_visita FROM PUBLIC;

DO $visita$
DECLARE
  tabla text;
  origen text := COALESCE(NULLIF(current_setting('gim.esquema_base', true), ''), 'public');
BEGIN
  FOREACH tabla IN ARRAY ARRAY['areas','categorias','articulos','estados','usuarios','incidencias','incidencias_estados']
  LOOP
    EXECUTE format('CREATE TABLE IF NOT EXISTS gim_visita.%I (LIKE %I.%I INCLUDING CONSTRAINTS INCLUDING INDEXES)', tabla, origen, tabla);
  END LOOP;
END
$visita$;

INSERT INTO gim_visita.areas (id_area, descripcion, activo) VALUES
  (1,'Atención al vecino',1),(2,'Administración',1),(3,'Sistemas',1)
ON CONFLICT DO NOTHING;
INSERT INTO gim_visita.categorias (id_categoria, descripcion, activo) VALUES
  (1,'Periféricos',1),(2,'Informática',1),(3,'Red y telefonía',1),(4,'Energía',1)
ON CONFLICT DO NOTHING;
INSERT INTO gim_visita.estados (id_estado, descripcion, activo) VALUES
  (1,'Pendiente',1),(2,'En Proceso',1),(3,'Resuelta',1),(4,'Cancelada',1)
ON CONFLICT DO NOTHING;
INSERT INTO gim_visita.usuarios (id_usuario,id_area,nombres,apellidos,usuario,contrasenia,avatar,rol,activo) VALUES
  (101,3,'Lucía','Acosta','direccion@demo.gim','$2a$10$fegoelyqc4q6X0RE556JeOay9d7A9sg3llN90wf8ToBIldbIq5B5K','',1,1),
  (102,3,'Martín','Vega','sistemas@demo.gim','$2a$10$fegoelyqc4q6X0RE556JeOay9d7A9sg3llN90wf8ToBIldbIq5B5K','',2,1),
  (103,1,'Sofía','Molina','municipal@demo.gim','$2a$10$fegoelyqc4q6X0RE556JeOay9d7A9sg3llN90wf8ToBIldbIq5B5K','',3,1)
ON CONFLICT DO NOTHING;
INSERT INTO gim_visita.articulos (id_articulo,id_area,id_categoria,descripcion,activo) VALUES
  (1,1,1,'Impresora láser',1),(2,1,2,'Monitor de recepción',1),
  (3,1,3,'Punto de acceso Wi-Fi',1),(4,1,1,'Teclado USB',1),
  (5,1,1,'Escáner de documentos',1),(6,1,3,'Teléfono IP',1),
  (7,3,3,'Switch de red',1),(8,3,4,'UPS de respaldo',1),
  (9,2,2,'Proyector de reuniones',1),(10,1,1,'Lector de códigos',1)
ON CONFLICT DO NOTHING;
INSERT INTO gim_visita.incidencias (id_incidencia,id_articulo,id_estado,creado_por,asignado_a,creado,prioridad,descripcion_pedido,descripcion_resolucion) VALUES
  (1,1,1,103,NULL,'2026-11-26 13:00Z',2,'Se atasca el papel en la bandeja principal.',NULL),
  (2,2,2,103,102,'2026-11-27 14:00Z',3,'La imagen se corta de forma intermitente.',NULL),
  (3,3,3,103,102,'2026-11-24 15:00Z',2,'Los equipos pierden la conexión.','Se reemplazó el cable y se verificó el servicio.'),
  (4,4,4,103,NULL,'2026-11-25 12:00Z',1,'Varias teclas dejaron de responder.','El pedido estaba duplicado.'),
  (5,5,1,103,NULL,'2026-11-28 13:00Z',2,'Aparece una franja al utilizar el alimentador.',NULL),
  (6,6,4,103,NULL,'2026-11-28 14:00Z',1,'El parlante no reproduce audio.','El área retiró el pedido.'),
  (7,7,2,102,102,'2026-11-29 14:00Z',3,'Dos puestos pierden conectividad por intervalos.',NULL),
  (8,8,3,102,102,'2026-11-23 13:00Z',2,'La UPS emitía una alarma en la prueba.','Se cambió la batería y se verificó la autonomía.'),
  (9,9,1,101,NULL,'2026-11-30 12:00Z',3,'El proyector dejó de reconocer la entrada HDMI.',NULL),
  (10,10,2,103,102,'2026-11-30 15:00Z',1,'El lector no reconoce etiquetas chicas.',NULL)
ON CONFLICT DO NOTHING;

INSERT INTO gim_visita.incidencias_estados (id_pedidos_estados,id_incidencia,id_estado,fecha_hora_estado)
SELECT id_incidencia * 10, id_incidencia, 1, creado FROM gim_visita.incidencias
UNION ALL
SELECT id_incidencia * 10 + 1, id_incidencia, 2, creado + interval '30 minutes'
FROM gim_visita.incidencias WHERE id_estado IN (2,3)
UNION ALL
SELECT id_incidencia * 10 + 2, id_incidencia, id_estado, creado + interval '2 hours'
FROM gim_visita.incidencias WHERE id_estado IN (3,4)
ON CONFLICT DO NOTHING;

DO $visita$
DECLARE
  rol text := NULLIF(current_setting('gim.rol_visita', true), '');
BEGIN
  IF rol IS NOT NULL THEN
    EXECUTE format('GRANT USAGE ON SCHEMA gim_visita TO %I', rol);
    EXECUTE format('GRANT SELECT ON ALL TABLES IN SCHEMA gim_visita TO %I', rol);
    EXECUTE format('GRANT UPDATE (avatar, avatar_imagen, avatar_tipo) ON gim_visita.usuarios TO %I', rol);
  END IF;
END
$visita$;
