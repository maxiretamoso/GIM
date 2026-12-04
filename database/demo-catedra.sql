-- Aplicar sobre una copia de los datos de la cátedra. No crea usuarios.
UPDATE incidencias
SET asignado_a = NULL
WHERE id_incidencia IN (1, 2, 3, 4) AND id_estado = 1;

WITH ejemplos (articulo, estado, prioridad, responsable, antiguedad, descripcion, resolucion) AS (
  VALUES
    (2, 2, 3, 1, 3, 'El monitor parpadea al conectar la notebook.', ''),
    (3, 3, 2, 2, 5, 'La notebook no reconoce el cargador.', 'Se reemplazó el cargador y se verificó la carga.'),
    (1, 4, 1, NULL, 2, 'El mouse presenta saltos durante el uso.', 'Pedido duplicado.')
), creadas AS (
  INSERT INTO incidencias (
    id_articulo, id_estado, creado_por, asignado_a, creado, prioridad,
    descripcion_pedido, descripcion_resolucion
  )
  SELECT articulo, estado, 4, responsable, now() - antiguedad * interval '1 day', prioridad, descripcion, resolucion
  FROM ejemplos
  WHERE NOT EXISTS (SELECT 1 FROM incidencias WHERE descripcion_pedido = ejemplos.descripcion)
  RETURNING id_incidencia, id_estado, creado
)
INSERT INTO incidencias_estados (id_incidencia, id_estado, fecha_hora_estado)
SELECT id_incidencia, historial.estado, creado + historial.paso * interval '1 hour'
FROM creadas
CROSS JOIN LATERAL unnest(
  CASE id_estado WHEN 3 THEN ARRAY[1, 2, 3] ELSE ARRAY[1, id_estado] END
) WITH ORDINALITY AS historial(estado, paso)
ORDER BY id_incidencia, historial.paso;
