# Historias de usuario: mantenimiento de PedidosSur

Estas cinco historias salen del análisis de costos de la Actividad 2 de Mantenimiento de Software, donde se repasaron las cuatro categorías de mantenimiento del SWEBOK (correctivo, adaptativo, perfectivo y preventivo) aplicadas a PedidosSur. Cada historia tiene su *issue* en GitHub, se trabaja en una rama propia y entra a `main` con un *pull request*.

| ID | Historia | Categoría | Prioridad | Estimación | Rama |
|---|---|---|---|---|---|
| HU-01 | Aviso claro al editar un cliente con un documento repetido | Correctivo | Alta | 2 puntos | `fix/hu-01-documento-duplicado` |
| HU-02 | Validar el dígito de verificación del NIT | Adaptativo | Alta | 3 puntos | `feature/hu-02-validar-nit` |
| HU-03 | Editar los datos de un cliente desde la pantalla Clientes | Perfectivo | Media | 3 puntos | `feature/hu-03-editar-cliente` |
| HU-04 | Exportar el directorio de clientes a Excel | Perfectivo | Media | 1 punto | `feature/hu-04-exportar-clientes` |
| HU-05 | Pruebas automáticas de las reglas de negocio | Preventivo | Media | 2 puntos | `test/hu-05-pruebas-reglas` |

---

## HU-01. Aviso claro al editar un cliente con un documento repetido

**Categoría:** mantenimiento correctivo.

**Como** gerente de la distribuidora,
**quiero** que el sistema me avise cuando intento cambiar el NIT o la cédula de un cliente por uno que ya tiene otro cliente,
**para** entender qué pasó y corregir el dato sin ver un error del servidor.

**Situación actual (el defecto).** Al crear un cliente la API revisa que el documento no exista, pero al actualizarlo (`PATCH /api/clientes/:id`) no lo hace. La base de datos rechaza el cambio por la restricción `UNIQUE` y la API responde `500 Internal Server Error`.

**Criterios de aceptación**

1. Si el documento nuevo pertenece a otro cliente, la API responde `409 Conflict` con el mensaje "Ya existe un cliente con ese documento".
2. Si el cliente conserva su propio documento, la actualización se guarda sin error.
3. El caso queda documentado en Swagger como respuesta 409.

---

## HU-02. Validar el dígito de verificación del NIT

**Categoría:** mantenimiento adaptativo (exigencia externa: facturación electrónica ante la DIAN).

**Como** auxiliar de facturación,
**quiero** que al registrar un cliente con NIT el sistema compruebe el dígito de verificación,
**para** que las facturas electrónicas no sean rechazadas por un NIT mal digitado.

**Criterios de aceptación**

1. Se acepta un NIT con el formato `#########-D` (nueve dígitos, guion y dígito de verificación) solo si el dígito coincide con el cálculo de la DIAN (pesos 3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67 y 71, módulo 11).
2. Se acepta una cédula de 5 a 10 dígitos sin guion.
3. Cualquier otro valor se rechaza con `400 Bad Request` y el mensaje "El documento debe ser una cédula (5 a 10 dígitos) o un NIT con dígito de verificación válido (900123456-8)".
4. Los datos de prueba se corrigen para que todos los NIT sean válidos.

---

## HU-03. Editar los datos de un cliente desde la pantalla Clientes

**Categoría:** mantenimiento perfectivo.

**Como** vendedor o gerente,
**quiero** editar el teléfono, la dirección o la zona de un cliente desde la tabla de clientes,
**para** mantener el directorio al día sin pedir ayuda al equipo técnico.

**Situación actual.** La API ya permite actualizar clientes, pero la pantalla solo deja registrarlos.

**Criterios de aceptación**

1. Cada fila de la tabla tiene un botón "Editar" que abre una ventana con los datos del cliente.
2. Al guardar, la tabla se actualiza sin recargar la página y aparece el mensaje "Cliente … actualizado".
3. Si la API rechaza el cambio (por ejemplo, HU-01 o HU-02), el mensaje de error se muestra dentro de la ventana y los datos escritos no se pierden.

---

## HU-04. Exportar el directorio de clientes a Excel

**Categoría:** mantenimiento perfectivo.

**Como** gerente,
**quiero** descargar el directorio de clientes en un archivo que abra en Excel,
**para** compartirlo con los conductores y planear las rutas.

**Criterios de aceptación**

1. La pantalla Clientes tiene un botón "Exportar".
2. El archivo `clientes-AAAA-MM-DD.csv` incluye negocio, documento, contacto, teléfono, dirección, municipio y zona, con tildes legibles en Excel.
3. Se exportan solo los clientes que se ven con la búsqueda y el filtro de zona aplicados; si no hay ninguno, el botón queda deshabilitado.

---

## HU-05. Pruebas automáticas de las reglas de negocio

**Categoría:** mantenimiento preventivo.

**Como** desarrolladora del equipo,
**quiero** un conjunto de pruebas automáticas sobre las reglas que más se usan (dígito de verificación del NIT y cambios de estado de los pedidos),
**para** detectar a tiempo si un cambio futuro las daña.

**Criterios de aceptación**

1. `npm test` dentro de `backend/` compila el proyecto y ejecuta las pruebas con el ejecutor nativo de Node.js (`node --test`), sin librerías nuevas.
2. Hay pruebas para NIT válidos, NIT con dígito errado, cédulas y formatos inválidos.
3. Hay pruebas que confirman que un pedido no salta de PENDIENTE a ENTREGADO y que ENTREGADO y CANCELADO son estados finales.
4. El README explica cómo correr las pruebas.
