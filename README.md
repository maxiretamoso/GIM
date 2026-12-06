# Gestión de Incidencias Municipales

Trabajo Final Integrador — Programación IV · UNER · Facultad de Ciencias de la Administración · Licenciatura en Sistemas · 2026

**Grupo 8** · Integrante: Retamoso Trotta, Maximo Felipe

Aplicación web para que el área de Sistemas de un municipio registre, asigne, resuelva y reporte incidencias sobre artículos. Un empleado municipal informa un problema, el Director lo asigna a un responsable de Sistemas, y éste lo finaliza describiendo la solución. Cada cambio de estado queda registrado en un historial y, al finalizar o cancelar una incidencia, se envía un correo de aviso.

## Demo pública

La pantalla de ingreso muestra una cuenta para cada rol de demostración. Cada cuenta usa las pantallas y los permisos de consulta de su rol, con artículos, incidencias e historial ya cargados. La única modificación disponible para visitantes es su foto de perfil. Cada foto pertenece a la cuenta demo compartida. Las tres cuentas y sus datos residen en el esquema independiente `gim_visita`. [Ver la demo](https://gestion-incidencias-municipales.vercel.app/#/demo)

## Funcionalidades

**Todos los roles**
- Inicio de sesión con token JWT.
- Mi perfil: datos del usuario, elección de un avatar predefinido o subida de una foto propia (que se puede ampliar), y un formulario de cambio de contraseña que se abre desde el encabezado «Cambiar contraseña».
- Lista de incidencias ordenada de la más reciente a la más vieja, con búsqueda en vivo, filtros por estado, prioridad y fecha (el calendario de "Desde" empieza en el año de la incidencia más vieja), y paginación de a 15 que indica cuántas cumplen el filtro sobre el total ("Mostrando 1 de 4 incidencias").
- Modo claro y oscuro, con la preferencia guardada en el navegador.
- Diseño responsivo: en el celular el menú lateral se pliega.

**Empleado Municipal**
- Listar los artículos de su área, con buscador. La consulta por ID también comprueba el área y devuelve 403 si pertenece a otra.
- Crear una incidencia sobre un artículo de su área.
- Listar sus incidencias y cancelar las que siguen pendientes.

**Empleado del área de Sistemas**
- Listar las incidencias asignadas y finalizarlas con una descripción de la resolución.
- BREAD de categorías y artículos.

**Director del área de Sistemas**
- Dashboard con totales por estado (el total lleva a la lista completa), carga de trabajo de cada empleado de Sistemas (en proceso, resueltas y canceladas), incidencias prioritarias sin resolver y totales por fecha, prioridad, área y categoría. Cada dato lleva a la lista de incidencias ya filtrada.
- Reporte de incidencias en PDF, completo o filtrado por pendientes, en proceso, resueltas o canceladas. En el detalle la prioridad y el estado van abreviados (A/M/B, P/EP/R/C) y el resumen explica cada sigla.
- Asignar (o reasignar) incidencias a empleados de Sistemas y cancelar las pendientes.
- Filtro extra en la lista: "Sin asignar".
- Administración de usuarios, áreas, categorías y artículos mediante bajas lógicas. En Usuarios, «+ Nuevo usuario» abre el alta y «Editar» despliega el formulario debajo de la fila. Las cuentas originales conservan su usuario, su rol y su estado activo.

## Alojamiento

Vercel aloja la aplicación y Neon hospeda PostgreSQL en producción. Los esquemas de gestión y de demostración están separados. Configurá las variables de conexión como secretos del entorno correspondiente y mantené la verificación TLS habilitada.

## Stack

| Capa | Tecnología |
|---|---|
| Base de datos | PostgreSQL |
| Servidor | Node.js + Express 5 |
| Autenticación | JSON Web Token + bcryptjs |
| Validación | express-validator |
| Registro de solicitudes | Morgan |
| Carga de archivos | FormData de Node.js y PostgreSQL para avatares |
| Documentación | Swagger (swagger-jsdoc + swagger-ui-express) |
| Reportes PDF | pdfkit |
| Correo | nodemailer |
| Seguridad | helmet + express-rate-limit |
| Cliente | HTML + CSS + JavaScript + Bootstrap 5 (servido con Vite) |

## Roles

Los valores salen de la tabla `usuarios` del script de la cátedra:

| rol | Quién es |
|---|---|
| 1 | Director del área de Sistemas |
| 2 | Empleado del área de Sistemas |
| 3 | Empleado Municipal |

## Acceso privado

La copia local usa las credenciales de la cátedra. Los cuatro perfiles administrativos y operativos de la web publicada usan claves independientes. En la copia local entregada, esas claves se guardan en `Accesos_privados_demo_GIM.txt`, en la carpeta raíz del proyecto. Git ignora ese archivo.

| Nombre | Rol | Área |
|---|---|---|
| Pamela Almeida | Director | Sistemas |
| Carlos Pérez | Empleado de Sistemas | Sistemas |
| Carmen Gómez | Empleado de Sistemas | Sistemas |
| Esteban Reniero | Empleado Municipal | Legales |

## Estructura

```
server/
  index.js            arranque, middlewares globales y montaje de rutas
  config/             avatares y definición de Swagger
  routes/             definición de endpoints y validaciones de entrada
  controllers/        traducen HTTP a llamadas al servicio
  services/           reglas de negocio (permisos, transiciones de estado, correo)
  datos/              consultas de la aplicación
  db/                 pool de PostgreSQL y gestión de transacciones
  middlewares/        verificación de token y de rol
  utils/              errores, validación, carga de archivos, reporte PDF y correo
  assets/             logo usado en el reporte PDF y en el correo
  publico/avatares/   fotos subidas por los usuarios y avatares predefinidos
client/
  index.html
  public/             marca de GIM, favicon y preferencias de tema
  src/
    main.js           arranque, navegación y tooltip para pedidos truncados
    api.js            cliente HTTP contra la API
    router.js         navegación y menú según el rol
    auth/
      session.js      token y datos del usuario en localStorage
      permisos.js     permisos de la interfaz
    ui/
      ui.js           helpers de presentación
      avisos.js       avisos flotantes
      confirmar.js    ventana de confirmación reutilizable
      tema.js         interruptor de modo claro y oscuro
    styles/
      styles.css      estilos propios sobre Bootstrap
    pages/            una pantalla por archivo
shared/
  constantes.js       área, roles, estados, prioridades, prefijo API y filtros de reportes compartidos
database/
  incidencias_db.sql  estructura y datos de prueba de la cátedra
```

## Decisiones de diseño

**División en capas.** El servidor separa rutas, controladores, servicios y datos. Las rutas solo declaran el endpoint y validan la entrada; los controladores traducen entre HTTP y el dominio; los servicios concentran las reglas de negocio; y la capa de datos concentra las consultas de la aplicación; `db/index.js` administra las transacciones con `BEGIN`, `COMMIT` y `ROLLBACK`. Cambiar una consulta no obliga a tocar las reglas, y al revés.

**Versionado del API.** Los recursos de la aplicación cuelgan de `/api/v1`. Swagger se sirve en `/api-docs`.

**Errores de los controladores.** Express 5 envía los errores de los controladores asíncronos al middleware central. La carga de avatares captura el error para limpiar el archivo y el chequeo de salud responde con 503 si falla la conexión a PostgreSQL.

**Acciones como recursos.** Asignar, finalizar y cancelar una incidencia son `PATCH` sobre `/incidencias/{id}/asignacion`, `/resolucion` y `/cancelacion`, en lugar de verbos en la ruta.

**Autorización en el servidor, no en la interfaz.** El cliente esconde los botones que el usuario no puede usar, pero quien decide es el middleware `verificarRol` de cada ruta y las reglas de cada servicio. Pedir un endpoint prohibido con el token de otro rol devuelve 403 aunque el botón no estuviera en pantalla.

**Estados de solo lectura.** Los cuatro estados (Pendiente, En Proceso, Resuelta, Cancelada) se consultan pero no se crean, editan ni eliminan: todo el flujo de una incidencia depende de ellos.

**Protecciones en usuarios.** El servidor protege el identificador de ingreso, el rol y la baja de las cuentas originales de la cátedra. Para las demás cuentas se conserva la validación de la baja propia y de las incidencias abiertas asignadas. El área indica dónde trabaja cada usuario y el rol define sus permisos.

**Cambios concurrentes de estado.** Asignar, finalizar y cancelar verifican el estado en el mismo `UPDATE`. Si un cambio anterior dejó la incidencia en un estado incompatible con la acción, el servidor responde 409.

**Sesión verificada en cada pedido.** Además de validar el token, el servidor comprueba que el usuario siga activo y toma su rol actual de la base: una baja o un cambio de rol se aplican de inmediato, sin esperar a que venza el token. El token dura 8 horas: vencido, el próximo pedido recibe 401 y el cliente vuelve al login con el aviso "La sesión venció".

**Soft deletes.** Ninguna baja borra filas: se marca `activo = 0` y los listados filtran por `activo = 1`. Así las incidencias viejas siguen mostrando el artículo o la categoría con la que se crearon. Lo que está en uso no se puede dar de baja (409): un área con usuarios o artículos activos, una categoría con artículos activos o un artículo con incidencias pendientes o en proceso.

**Transacciones.** Crear una incidencia, asignarla, finalizarla y cancelarla escriben en dos tablas (`incidencias` y `incidencias_estados`). Las dos escrituras van en la misma transacción: o se confirman las dos o no se confirma ninguna, y el historial nunca queda desfasado del estado actual.

**Flujo de una incidencia.** Nace en estado Pendiente y sin asignar, hasta que el Director, que es quien reparte el trabajo, elige a un empleado de Sistemas. Al asignarla pasa a En Proceso; al finalizarla, a Resuelta; y una Pendiente se puede cancelar.

**Incidencias sin asignar.** Mientras nadie de Sistemas tiene la incidencia, la lista, el dashboard, el reporte PDF y el correo la muestran como "Sin asignar", y el Director la encuentra con el filtro "Sin asignar". Una pendiente que se cancela antes de asignarse queda sin asignar.

**Rutas del cliente.** Si se escribe una dirección que no existe o que el rol no puede ver, el router lleva a la pantalla de inicio del usuario en lugar de mostrar un error. Una dirección escrita sin `#` (por ejemplo `/catalogos`) se convierte a `#/catalogos` antes de decidir.

**Correo en segundo plano.** El aviso por correo al finalizar o cancelar se envía sin esperar la respuesta del servidor de correo, para no demorar la operación. Un fallo de envío queda registrado en la consola y no afecta a la incidencia. Los estilos del correo van escritos en cada etiqueta, porque los clientes de correo descartan los CSS externos.

**Contraseñas.** Los usuarios que trae el script de la cátedra tienen la contraseña en SHA-256, así que el login acepta ese formato. Toda contraseña que se cree o se cambie desde la aplicación se guarda con bcrypt. La contraseña solo se cambia desde `PATCH /auth/contrasenia`, que exige la actual; editar un usuario no la modifica.

**Avatares.** Cada usuario puede elegir uno de los avatares predefinidos (SVG con una animación suave hecha con CSS) o subir una foto de hasta 2 MB en JPG, PNG o WebP. La imagen se valida en la API y se guarda en PostgreSQL. Seleccionar otro avatar reemplaza la imagen guardada.

Para habilitar la carga en una base local, aplicá `database/avatares-persistentes.sql` después de `database/incidencias_db.sql`. Si la base local ya existe, aplicá solo el script de avatares.

Para ver los cuatro estados en una copia de la base de la cátedra, aplicá también `database/demo-catedra.sql`. El script usa las cuentas existentes, libera las incidencias pendientes que llegaron asignadas y agrega ejemplos con historial.

Para preparar las cuentas públicas, ejecutá `database/visita.sql` con acceso administrativo después del script de avatares. En la misma conexión, configurá `gim.esquema_base` con el esquema de la aplicación y `gim.rol_visita` con el usuario PostgreSQL que usa el servidor. El esquema de origen predeterminado es `public`.

**Cliente de una sola página.** El cliente es HTML, CSS, JavaScript y Bootstrap, sin framework. La navegación la resuelve `router.js` leyendo el `hash` de la URL y montando la pantalla correspondiente, así el menú, la barra superior y el manejo de sesión viven en un solo lugar. Cada pantalla es un módulo independiente en `src/pages/`.

**Modo oscuro.** Usa el atributo `data-bs-theme` de Bootstrap 5.3 y variables CSS propias para los colores de la app. La elección se aplica antes de pintar la página para que no parpadee.

**Gráficos sin librerías.** El dashboard usa SVG y CSS para mostrar los datos de la API. Los gráficos comparten los colores por estado del resto de la aplicación.

**Middlewares de seguridad.** Además de lo que pide la consigna, el servidor usa `helmet` para las cabeceras HTTP y `express-rate-limit` para limitar los intentos de login.

## Endpoints

Todos cuelgan de `/api/v1`. La documentación completa, con cuerpos y códigos de respuesta, está en `/api-docs`.

| Método | Ruta | Quién |
|---|---|---|
| POST | `/auth/login` | público |
| PATCH | `/auth/contrasenia` | autenticado |
| GET | `/me` | autenticado |
| GET | `/health` | público |
| GET | `/incidencias` | autenticado (según el rol; filtros: buscar, estado, prioridad, desde, fecha, sin_asignar, area, categoria, asignado) |
| POST | `/incidencias` | Municipal |
| GET | `/incidencias/{id}` | autenticado (solo las que puede ver) |
| GET | `/incidencias/{id}/estados` | autenticado (solo las que puede ver) |
| PATCH | `/incidencias/{id}/asignacion` | Director |
| PATCH | `/incidencias/{id}/resolucion` | Sistemas |
| PATCH | `/incidencias/{id}/cancelacion` | Director y Municipal |
| GET | `/incidencias-estados` | Director |
| GET | `/dashboard` | Director (incluye totales por fecha) |
| GET | `/reportes/incidencias` | Director (filtro opcional: pendientes, en_proceso, resueltas, canceladas) |
| GET | `/categorias`, `/articulos`, `/areas`, `/estados` | autenticado (el Municipal recibe solo los artículos de su área) |
| POST, PUT, DELETE | `/categorias`, `/articulos` | Sistemas y Director |
| POST, PUT, DELETE | `/areas` | Director |
| GET, POST | `/usuarios` | Director |
| GET, PUT | `/usuarios/{id}` | Director o titular de la cuenta. El titular no puede cambiar su propio rol y solo el Director puede cambiar el área |
| DELETE | `/usuarios/{id}` | Director, únicamente para otras cuentas que permitan la baja |
| PATCH | `/usuarios/{id}/avatar` | el propio usuario o el Director |
| GET | `/avatares` | autenticado |

**Formularios y fotos.** Guardar usuarios bloquea el botón durante el pedido. Los catálogos admiten descripciones de hasta 250 caracteres, igual que la API. Las direcciones temporales de las vistas previas se liberan al reemplazar la imagen, cerrar su ventana o navegar a otra pantalla.
