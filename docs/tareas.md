# Germina: tareas por etapas

Cada etapa cabe en una sesión de trabajo y termina con su comprobación. No se empieza una etapa hasta que la anterior pasa `npm run check` (desde la etapa 1). La especificación es [especificacion.md](especificacion.md); las reglas, [CLAUDE.md](../CLAUDE.md).

## Etapa 0. Preparación (persona, no agente)

- [x] Crear el repositorio público `pove/germina` en GitHub, con licencia MIT.
- [x] `git init`, primer commit con lo que ya existe (config, contenido, docs, scripts) y subirlo. Nunca subir carpeta Inspiration.
- [x] En Settings → Pages, elegir «GitHub Actions» como origen.

## Etapa 1. Esqueleto y despliegue

**Entrega:** `package.json` (Node 22, npm), Vite + Preact + TypeScript `strict` con `base: '/germina/'`, Vitest, Playwright con un test que abre la página, y `.github/workflows/deploy.yml` que ejecuta `npm ci && npm run check` y publica `dist/` en Pages. Página mínima con el nombre y el lema. `LICENSE` (MIT) y un `README.md` corto.

**Comprobación:** `npm run check` pasa en local y en Actions, y `https://pove.github.io/germina/` muestra la página.

## Etapa 2. Validador de contenido

**Entrega:** `scripts/validar-contenido.mjs` con todas las reglas de la especificación (apartado 11), usando `ajv` con el esquema y `scripts/lib/huella.mjs`. Un evaluador de operaciones propio, sin `eval` ni `Function`. `npm run validar` ejecuta este script y `scripts/mapa-semanas.mjs`. Tests con semillas de prueba en `scripts/__tests__/` que rompen cada regla una a una.

**Comprobación:** la semilla de ejemplo (`3/semana-07.json`) pasa; cada semilla de prueba falla con un mensaje claro que dice archivo, campo y motivo.

## Etapa 3. Núcleo lógico, sin interfaz

**Entrega:** módulos puros en `src/nucleo/` con tests de unidad:
- `calendario.ts`: semana 1, año de curso, semana actual, verano, trimestre y «hoy» (pregunta 1–5 o fin de semana). Tests con fechas límite: el primer lunes de septiembre y el día anterior (con el 1 de septiembre en cada día de la semana), 31 de diciembre, semanas 41 y 42 y cambio de horario de verano.
- `rutas.ts`: interpretar y construir las rutas del apartado 3.
- `almacen.ts`: leer, escribir y migrar el formato del apartado 6.1, tolerando basura y la ausencia de `localStorage`.
- `enlace.ts`: codificar y decodificar el formato binario del apartado 6.3 (Base32 de Crockford y CRC-16/CCITT-FALSE). Tests de ida y vuelta, código dañado, versión desconocida y lectura con O/0 e I/L/1.
- `combinar.ts`: combinación del apartado 6.4.
- `operaciones.ts`: evaluador de `+ - × :` y paréntesis con enteros (compartido con el validador si es práctico).

**Comprobación:** cobertura de tests de al menos el 90 % en `src/nucleo/`.

## Etapa 4. Idiomas, textos y piezas comunes

**Entrega:**
- `contenido/comun/textos-interfaz.json` con todos los textos de interfaz en los cinco idiomas, siguiendo las «Palabras de Germina».
- `contenido/comun/glosario.json` (al menos 40 términos de clase de 3.º y 4.º), `como-ayudar.json` y `objetivos.json`.
- Un mecanismo de idioma: señal del idioma, `lang` y `dir` en `<html>`, y vuelta al español con aviso si falta un texto.
- El componente que pinta `{{…}}` como `<bdi dir="ltr">`.
- Las tipografías Atkinson Hyperlegible y Noto Sans Arabic en subconjunto, incluidas en el sitio; la árabe se carga solo con `ar`.
- Los SVG de todos los pictogramas de la lista.
- El validador comprueba también los archivos de `comun/`.

**Comprobación:** `npm run validar` pasa y una página de prueba muestra la semilla de ejemplo en los cinco idiomas, con el árabe de derecha a izquierda y las operaciones bien ordenadas.

## Etapa 5. Pantallas

**Entrega:** bienvenida, esta semana, pregunta del día, reto (con cronómetro), jardín, qué aprenden, cómo ayudar y ajustes (sin «Llevar el jardín»), según el apartado 3. Incluye la pantalla «Esta semilla está en camino», el cambio de curso con un toque, la pregunta de septiembre sobre el paso a 4.º y el fin de semana.

**Comprobación:** tests de extremo a extremo de los flujos del apartado 12 que no dependen de la etapa 6, en `es` y `ar`, a 375 × 812, y axe sin infracciones serias ni críticas.

## Etapa 6. Llevar el jardín a otro móvil

**Entrega:** `#/ajustes/pasar` (enlace, botón de compartir con `navigator.share` si existe, QR y texto en grupos de 4), `#/recibir/{codigo}` con confirmación y combinación.

**Comprobación:** test de extremo a extremo que marca cosas en un contexto del navegador, abre el enlace en otro contexto distinto y comprueba el jardín combinado. También un código dañado a mano.

## Etapa 7. Sin conexión, actualizaciones y peso

**Entrega:** `vite-plugin-pwa` con precarga de aplicación y contenido, manifiesto, iconos, aviso «Hay novedades», `navigator.storage.persist()`, instrucciones de instalación para iPhone y Android, y `scripts/peso.mjs` (presupuestos del apartado 7) en `npm run check`.

**Comprobación:** test de extremo a extremo que carga la web, corta la red y navega a otra semana; `npm run peso` dentro de presupuesto.

## Etapa 8. Páginas legales y revisión final de calidad

**Entrega:** `#/privacidad` y `#/accesibilidad` en los cinco idiomas (apartado 9). Un test de extremo a extremo que falla si hay peticiones a otro dominio. Una revisión con el lector de pantalla del sistema en las pantallas principales, anotando lo que se haya corregido.

**Comprobación:** todo el apartado 12 de la especificación se cumple.

## Etapa 9. Contenido, por tandas

Una tanda por sesión, siempre imitando la semilla de ejemplo y respetando el mapa (`mapa-semanas.json`):

1. Semanas 1 a 8 de 3.º y 4.º (la 7 de 3.º ya existe). **Hecha.**
2. Semanas 9 a 15. **Hecha.**
3. Semanas 16 a 22. **Hecha.**
4. Semanas 23 a 28. **Hecha.**
5. Semanas 29 a 35. **Hecha.**
6. Semanas 36 a 41. **Hecha.**
7. Retos de verano 1 a 10 de 3.º y 4.º. **Hecha.**

**En cada tanda:** `npm run validar` pasa; todas las traducciones quedan como `automatica` con su huella; `revision.docente.revisada` en `false`. Al final, un resumen para la persona revisora: tres semillas al azar para leer enteras y cualquier decisión dudosa tomada.

## Etapa 10. 1.er ciclo de Matemáticas (1.º y 2.º)

Abre Germina a 1.º y 2.º con el mismo formato: una semilla por semana y lo jugado en el jardín. La norma está resumida en `inspiration/extractos/matematicas-1-ciclo.md`, y la evidencia para 3 a 7 años en `evidencia-wwc-eef.md` (EEF 2020).

- [x] Criterios de evaluación del 1.er ciclo en `config/curriculo/matematicas.json` (Decreto 96/2026, punto 28). Los saberes ya estaban.
- [x] **Especificación.** Llevar el 1.er ciclo a los apartados que hoy dicen «3.º y 4.º»: alcance (1), bienvenida con los cursos de 1.º a 4.º (3), cambio de curso (4.2), `objetivos.json` (5) y reglas de la semilla para 6 a 8 años. Estas reglas son: el adulto lee en voz alta, los textos son más cortos que en el 2.º ciclo, hay pictograma en cada paso y la respuesta se dice o se señala, no se escribe. Hay que fijar también los rangos de números de cada curso y si en 1.º aparecen `×` y `:` o solo doble, mitad y repartos. **Lo aprueba una persona antes de seguir.**
- [ ] **Mapa** `contenido/ciclo-1/matematicas/mapa-semanas.json`: 41 semanas y 10 retos de verano para 1.º y 2.º, con saberes y criterios del 1.er ciclo. Es una decisión del centro (art. 22.4): Claude lo propone y una persona lo revisa antes de escribir semillas. `scripts/mapa-semanas.mjs` valida y genera el documento de cada ciclo (hoy solo lee el del 2.º ciclo y escribe `docs/mapa-semanas.md`).
- [x] **Textos del ciclo:**
  - `contenido/ciclo-1/matematicas/objetivos.json`.
  - Términos de clase de 1.º y 2.º en `glosario.json` (decena, unidad, «uno más / uno menos», doble, mitad…).
  - En `como-ayudar.json`, lo propio de estas edades según la EEF (2020): contar con los dedos, cuentos y juegos de tablero, dejar que representen a su manera. Añadir esa guía a las fuentes.
- [x] **Aplicación:**
  - `matematicas` activa en el ciclo 1 de `config/catalogo.json`.
  - Bienvenida y Ajustes con los cuatro cursos.
  - Cambio de curso de un ciclo al siguiente: al acabar 2.º, «¿ha pasado a 3.º?» en vez de «el ciclo ha terminado», con `cursoSiguiente` y sus tests.
  - Comprobar que el enlace del jardín (6.3) lleva bien los cursos del ciclo 1.
- [x] **Contenido, por tandas**, como en la etapa 9 y con las mismas condiciones en cada tanda: semanas 1-8, 9-15, 16-22, 23-28, 29-35 y 36-41 de 1.º y 2.º, y retos de verano 1-10. La primera semilla de 1.º la revisa una persona antes de seguir, porque fija el tono para estas edades.

**Comprobación:** `npm run check` pasa. Los tests de extremo a extremo cubren, en `es` y `ar`: bienvenida con 1.º → semana actual; marcar algo y verlo en el jardín; el cambio de 2.º a 3.º. axe sin infracciones serias ni críticas.

## Etapa 11. Buscar en las semillas

Una opción «Buscar» en el menú para saber en qué semanas y cursos sale un tema (por ejemplo, el millar).

- [x] **Especificación:** la ruta `#/buscar`, el menú, qué se busca y la caché de los índices (3 y 7).
- [x] **Índices:** `scripts/lib/busqueda.mjs` genera `contenido/busqueda-{idioma}.json` al construir y en desarrollo, con sus tests.
- [x] **Aplicación:** `src/nucleo/buscar.ts` (normalizar, palabras, buscar y agrupar por curso, con tests), la pantalla `src/pantallas/Buscar.tsx` y sus textos en los cinco idiomas.

**Comprobación:** `npm run check` pasa. Los tests de extremo a extremo cubren, en `es` y `ar`: abrir Buscar desde el menú, encontrar el millar en 3.º y no en el 1.er ciclo, ir a la semana y volver con la búsqueda intacta, y una búsqueda sin nada. axe sin infracciones serias ni críticas.

## Etapa 12. 3.er ciclo de Matemáticas (5.º y 6.º)

Abre Germina a 5.º y 6.º, con lo que quedan cubiertos los seis cursos de Primaria.

- [x] **Criterios** de evaluación del 3.er ciclo en `config/curriculo/matematicas.json` y tipos de problema `fraccion`, `porcentaje`, `proporcionalidad` y `probabilidad`.
- [x] **Notación y validador:** decimales, fracciones, porcentajes, potencias, negativos y comparaciones (4.4), y la regla 11, con sus tests.
- [x] **Especificación.** Alcance (1), bienvenida (3), cambio de curso (4.2), notación (4.4) y reglas para 10 a 12 años (4.5). Revisada por Claude el 23-12-2026, por encargo de la persona responsable del proyecto.
- [x] **Mapa** `contenido/ciclo-3/matematicas/mapa-semanas.json`: 41 semanas y 10 retos de verano para 5.º y 6.º. Revisado por Claude el 23-12-2026, por encargo de la persona responsable del proyecto. El reparto entre los dos cursos es decisión del centro (art. 22.4), que lo puede cambiar.
- [x] **Textos del ciclo:** `objetivos.json`, términos de clase en `glosario.json`, una idea para 5.º y 6.º en `como-ayudar.json` y textos de la interfaz.
- [x] **Aplicación:** `matematicas` activa en el ciclo 3, bienvenida, Ajustes y banda hasta 6.º, cambio de 4.º a 5.º, final de la Primaria después de 6.º y enlace del jardín con cursos del ciclo 3.
- [x] **Pictogramas:** `cubo`, `cuadricula`, `sectores`, `compas` y `ejes`.
- [x] **Semillas modelo:** la semana 1 de 5.º y la de 6.º, que fijan el tono del ciclo. El español lo ha revisado Claude; la revisión docente y la de las traducciones siguen pendientes.
- [x] **Contenido, por tandas**, con las mismas condiciones que en la etapa 9: semanas 2-8, 9-15, 16-22, 23-28, 29-35 y 36-41 de 5.º y 6.º, y retos de verano 1-10.

**Comprobación:** `npm run check` pasa. Los tests de extremo a extremo cubren, en `es` y `ar`, la bienvenida con 5.º → semana actual; y, en `es`, el cambio de 4.º a 5.º, el final de 6.º y el enlace del jardín con 5.º.

## Fuera de la primera versión

Audio y otras áreas (la estructura sí está preparada), notificaciones, cuentas o sincronización automática, y cualquier juego en pantalla aparte del cronómetro.
