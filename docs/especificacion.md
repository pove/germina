# Germina: especificación técnica

Qué hay que construir y con qué reglas. Este documento manda sobre cualquier otro; si algo no está aquí, se pregunta antes de inventarlo. El orden de trabajo está en [tareas.md](tareas.md) y las reglas para agentes, en [CLAUDE.md](../CLAUDE.md).

## 1. Qué es

Germina es una web estática, sin registro ni datos personales, para las familias de los tres ciclos de Primaria (de 1.º a 6.º) de un centro público de la Comunitat Valenciana. Cada semana del curso trae una **semilla**: un reto de unos 10 minutos (hasta 15 en 5.º y 6.º) para jugar en familia, sin pantalla, y una pregunta para cada día de lunes a viernes, para la comida o la cena. Las semillas jugadas forman el **jardín** de la familia.

- Idiomas: español (por defecto), valenciano, inglés, francés y árabe (de derecha a izquierda). En el aula todo se da en español; los otros idiomas sirven para que las familias entiendan.
- Primera versión: «2.º ciclo · Matemáticas»; después, «1.er ciclo · Matemáticas» (etapa 10 de las tareas) y «3.er ciclo · Matemáticas» (etapa 12). La estructura admite otras áreas añadiendo archivos de contenido, sin reprogramar.
- Es un recurso voluntario. No hay entregas, notas ni seguimiento por parte del centro.

## 2. Principios que no se negocian

1. **Ningún dato sale del móvil.** Sin cuentas, formularios, cookies, analítica, CDN, fuentes ni scripts externos. Todo (tipografías, iconos, QR) se sirve desde el propio sitio. La única petición de red es al propio sitio.
2. **El móvil informa; la actividad se hace sin pantalla.** Nada de juegos en pantalla. La única herramienta en pantalla es un cronómetro para los juegos de rapidez.
3. **Nada suena a obligación.** Ver «Palabras de Germina» (apartado 5.4).
4. **Positivo y sin castigo.** Sin rachas, rankings, puntos ni notificaciones. El jardín nunca muestra plantas secas.
5. **Accesible y ligero.** WCAG 2.1 AA, móviles modestos y mala conexión.

## 3. Pantallas y rutas

Navegación con almohadilla (GitHub Pages solo sirve archivos estáticos). Sitio publicado en `https://pove.github.io/germina/` (en Vite, `base: '/germina/'`). El idioma no va en la ruta: se guarda en el dispositivo.

| Ruta | Pantalla |
| --- | --- |
| `#/` | Redirige a la semana actual del curso activo, o a `#/bienvenida` si no hay curso elegido |
| `#/bienvenida` | Idioma (preseleccionado el del navegador si es uno de los cinco), curso o cursos (uno o varios de 1.º a 6.º) y las tres frases de semilla y jardín (5.5) |
| `#/{ciclo}/{area}/{curso}/semana/{n}` | **Esta semana** (inicio): título, objetivo, pregunta de hoy, acceso al reto, selector ◀ semana n ▶ con los días de lunes a viernes y «Esta semana» si es la actual, «Volver a esta semana» si no lo es |
| `#/{ciclo}/{area}/{curso}/semana/{n}/pregunta/{1-5}` | **Pregunta del día**: texto, botón «Pista», botón «Ver la respuesta», «Invéntala tú», «¡Lo hemos hablado!», arriba la vuelta a la semana y abajo las cinco preguntas en fila (la actual resaltada y las habladas con ✓) |
| `#/{ciclo}/{area}/{curso}/semana/{n}/reto` | **Reto**: material, minutos, pasos con pictograma, más fácil, más difícil, para qué sirve, aviso, cronómetro si es de rapidez, «¡Lo hemos jugado!» |
| `#/{ciclo}/{area}/{curso}/verano/{n}` y `…/verano/{n}/reto` | Igual que una semana, para los retos de verano |
| `#/{ciclo}/{area}/{curso}/jardin` | **El jardín**: las 41 semanas y los 10 retos de verano; tocar una planta lleva a su semana. Botón «?» con la explicación de semilla y jardín |
| `#/{ciclo}/{area}/{curso}/aprenden` | **Qué aprenden este curso**: una entrada corta, las frases del curso por trimestre, los bloques de saberes del ciclo y las fuentes (`objetivos.json`) |
| `#/buscar` | **Buscar en las semillas**: un campo y el botón «Buscar»; salen las semanas y los retos de verano donde aparecen las palabras, agrupados por curso, con el área y el curso y sin hablar de ciclos («Matemáticas · 3.º»; primero los de la familia), cada uno con su enlace y dónde sale (lo que descubren, el reto, la pregunta n.º) |
| `#/ayuda` | **Cómo ayudar**: las ideas, «Por qué Germina» y las fuentes (`contenido/comun/como-ayudar.json`) |
| `#/ajustes` | Idioma, cursos, «Llevar el jardín a otro móvil», empezar de cero, privacidad, accesibilidad, cómo instalar |
| `#/ajustes/pasar` | «Llevar el jardín a otro móvil»: enlace, QR y texto (6.3) |
| `#/recibir/{codigo}` | Pregunta «¿Añadir este jardín al vuestro?» y lo combina (6.4) |
| `#/privacidad`, `#/accesibilidad` | Páginas legales (9) |

**Cabecera:** en una fila, el nombre (lleva a «Esta semana») y, en la esquina, el botón «☰ Menú» con Qué aprenden, Buscar, Cómo ayudar y Ajustes, que abre una lista flotante y se cierra al elegir, al tocar fuera y con Escape. Debajo, siempre a la vista, las dos pestañas grandes: «Esta semana» y «El jardín».

En las pantallas de un curso, bajo el menú, una **banda del curso** a todo el ancho: el área y un botón con el curso («Matemáticas · [3.º ▾]») que abre una lista propia, igual en el móvil y en el escritorio y válida con dos cursos o con seis. Arriba van los cursos que sigue la familia y debajo los demás (sin grupos si solo hay de una clase), con ✓ en el que se está viendo. Elegir un curso lleva a la misma pantalla en ese curso: si es de los suyos, pasa a ser el curso activo; si es otro, solo se mira y los cursos de la familia no cambian (se eligen en Ajustes). Se cierra al elegir, al tocar fuera y con Escape.

Ejemplo: `#/2/matematicas/3/semana/7`. Una ruta desconocida o una semana inexistente lleva a `#/` sin error.

**Semillas que aún no existen.** El contenido se publica por tandas. Si el archivo de una semana no existe todavía, la pantalla muestra el título del mapa y «Esta semilla está en camino. Mientras tanto, podéis volver a cualquier semana anterior.», y el jardín la pinta como semilla sin enlace. Nunca hay un error ni una pantalla vacía.

- **Fin de semana:** sábado y domingo no hay pregunta del día; la pantalla de inicio destaca el reto.
- **Hoy:** lunes = pregunta 1 … viernes = pregunta 5, según la fecha local del dispositivo.
- Un único botón principal por pantalla, letra de 16 px como mínimo, iconos con texto.

**Buscar.** Se busca en el título, lo que descubren, el título del reto y las cinco preguntas de cada semilla publicada de los cursos activos, en el idioma elegido y, si es otro, también en español (en clase todo se nombra en español, así que «millar» se encuentra en cualquier idioma); en español, además, en el tema del mapa y los saberes del currículo, que solo se enseñan si no sale en la semilla. Sin mayúsculas ni tildes, y cada palabra de tres letras o más (o un número) tiene que salir en la semilla. Lo buscado no se guarda ni sale del móvil: el índice (`contenido/busqueda-{idioma}.json`, uno por idioma) lo genera la construcción a partir del contenido, y la búsqueda se hace en el propio móvil.

## 4. Contenido

### 4.1 Carpetas

```
config/
  catalogo.json            ciclos y áreas; cuáles están activos (matematicas en los tres ciclos)
  curso.json               regla de la semana 1, 41 semanas, trimestres
  idiomas.json             es, va, en, fr, ar (dir: rtl)
  curriculo/matematicas.json  saberes de los tres ciclos y criterios por ciclo
  esquemas/semilla.schema.json  esquema JSON de una semilla
contenido/
  ciclo-1/matematicas/     igual que ciclo-2, con las carpetas 1/ y 2/
  ciclo-3/matematicas/     igual que ciclo-2, con las carpetas 5/ y 6/
  ciclo-2/matematicas/
    mapa-semanas.json      tema, saberes y criterios de cada semana (fuente de verdad del orden)
    objetivos.json         qué aprenden, por curso y trimestre
    3/semana-01.json … semana-41.json, verano-01.json … verano-10.json
    4/…
  comun/
    como-ayudar.json       guía para familias
    textos-interfaz.json   textos de botones y menús, en los cinco idiomas
    glosario.json          vocabulario de clase en español y su traducción fija
scripts/                   validadores y utilidades (Node, sin dependencias de la web)
src/                       la aplicación
docs/                      especificación, tareas y documentos generados
```

### 4.2 Calendario

Sin calendario por año, sin festivos ni vacaciones.

- **Semana 1** es la primera semana completa de septiembre: la que empieza el primer lunes de septiembre (de lunes a domingo, entera dentro de septiembre). Es una regla, no una fecha: vale igual para cualquier año y no hay excepciones por año.
- **Año de curso:** el año del primer lunes de septiembre más reciente que ya ha llegado. Del 1 de enero hasta el domingo anterior al primer lunes de septiembre, el año de curso es el anterior (en 2027, hasta el 5 de septiembre: año de curso 2026).
- **Semanas 1 a 41:** curso. **Desde la 42 hasta la nueva semana 1:** verano (el inicio abre `…/verano/1` y el jardín muestra los 10 retos de verano).
- **Trimestres:** semanas 1–15, 16–28 y 29–41 (solo para «Qué aprenden» y el mapa).
- Fechas locales del dispositivo, calculadas con año, mes y día (sin horas) para evitar los saltos del horario de verano. Funciones puras y con tests.
- **Cambio de curso:** la primera vez que se abre la web en un año de curso nuevo, se pregunta por cada curso guardado si ha pasado al siguiente («¿Vuestro hijo o hija ha pasado a 2.º?»). El curso siguiente puede ser de otro ciclo: de 2.º se pasa a 3.º (de `1/matematicas/2` a `2/matematicas/3`) y de 4.º a 5.º, si el área está activa en ese ciclo. Después de 6.º no hay curso siguiente: se dice que ha terminado la Primaria y se ofrecen los retos de verano de ese curso. El progreso del año anterior se conserva.

### 4.3 Identificadores del currículo

En `config/curriculo/{area}.json`:

- Saberes: `área.bloque.saber`, p. ej. `matematicas.numeros.sistema-decimal`, con `ciclos: [1, 2]`. Un saber compartido entre ciclos tiene un único identificador.
- Criterios: `área.cN.n.m`, p. ej. `matematicas.c2.5.1`, con `ciclo` y `competencia`.
- Competencias: `área.CEn`.
- Tipos de problema: lista cerrada `tiposProblema` del archivo del área.

Una semilla solo puede citar saberes cuyo `ciclos` incluya su ciclo y criterios de su ciclo. El decreto asigna saberes por ciclo, no por curso: la web nunca dice «esto es de 3.º según la ley».

### 4.4 La semilla

Esquema: [config/esquemas/semilla.schema.json](../config/esquemas/semilla.schema.json). Ejemplo de referencia: [contenido/ciclo-2/matematicas/3/semana-07.json](../contenido/ciclo-2/matematicas/3/semana-07.json). Toda semilla nueva imita ese ejemplo en tono, longitud y estructura. En el 1.er ciclo imita la estructura y el tono, con las reglas propias de 4.5; la primera semilla de 1.º, una vez revisada por una persona, pasa a ser el ejemplo de ese ciclo. En el 3.er ciclo los ejemplos son [5/semana-01.json](../contenido/ciclo-3/matematicas/5/semana-01.json) y [6/semana-01.json](../contenido/ciclo-3/matematicas/6/semana-01.json), con la notación de aquí abajo y las reglas de 4.5.

- **Coherencia con el mapa:** `titulo.es`, `tipo`, `saberes` y `criterios` coinciden con la entrada de esa semana en `mapa-semanas.json`. El reto desarrolla la idea de reto del mapa.
- **Cinco preguntas, en este orden:** p1, p2 y p3 del tema de la semana (con «Invéntala tú»); p4 recupera una semana anterior (`recupera` < semana; en la semana 1, `recupera: 0` = curso anterior); p5 es «Explícamelo» (`rol: explicamelo`, respuesta abierta).
- En las semanas de recordar, las cinco preguntas mezclan las semanas de `recupera` del mapa, pero el papel de p4 y p5 no cambia.
- **Respuestas** (1.er y 2.º ciclo; lo que cambia en el 3.º, más abajo): las de cálculo llevan `operacion` con enteros y `+ - × :` y paréntesis, y `resultado`. Dinero en céntimos, horas en minutos, longitudes en cm o mm, masas en g y capacidades en ml cuando haga falta para trabajar con enteros. El texto mostrado (`respuesta.texto`) usa la forma de clase (1,20 €, 20:15).
- **Marcado `{{…}}`:** operaciones y expresiones con símbolos van entre `{{` y `}}` (p. ej. `{{42 − 17 = 25}}`). Se muestran aisladas de izquierda a derecha (`<bdi dir="ltr">`). Si dentro hay un `=`, el validador comprueba la igualdad. En el texto mostrado se usa `−` (U+2212) y `×`; en `operacion`, `-`.
- **Signos de clase:** `×` para multiplicar, `:` para dividir, coma decimal, hora con dos puntos. Igual en los cinco idiomas.
- **Notación del 3.er ciclo.** Solo en 5.º y 6.º, `operacion` y `{{…}}` admiten también:
  - **Decimales** con coma: `{{2,5 + 0,75 = 3,25}}`, con tres decimales como mucho.
  - **Fracciones**, con barra: `{{3/4}}` se pinta apilada. Es un número y ata más que `×` y `:`. Lleva solo dos naturales: ni `{{(1 + 2)/4}}` ni números mixtos («2 kilos y medio», o `{{2 + 1/2}}`).
  - **Porcentajes**, con un espacio: `{{25 %}}` vale 25/100. El «de» va fuera: «el `{{25 %}}` de 80». En `operacion`, `25 % × 80`.
  - **Potencias** con superíndice: `{{5² = 25}}`, `{{10³ = 1000}}`.
  - **Negativos:** `{{−3}}`, solo al principio o tras un paréntesis. Nunca `{{2 + −3}}`.
  - **Comparaciones:** `{{0,5 > 0,125}}`, `{{3/4 = 0,75 = 75 %}}` y, para lo aproximado, `≈`. El validador comprueba cada paso. `π` solo aparece junto a `≈`.
  - **Números de cinco cifras o más**, en grupos de tres con espacio: `{{1 000 000 : 200 = 5000}}`. Los de cuatro, juntos (5000). Fuera del marcado, el espacio es fijo (U+00A0) para que el número no se parta. En `operacion`, sin espacios.
  - Fracciones, porcentajes, potencias y negativos van **siempre** en `{{…}}`, también dentro de una frase, para que no se desordenen en árabe.
  - **División con resto:** `{{17 = 5 × 3 + 2}}`; en `operacion`, `(17 - 2) : 5`.
  - **`resultado`:** entero (`27`) o, si no lo es, texto como en el cuaderno: `"2,75"` o `"3/4"`. Las cantidades se dejan en su unidad natural (2,5 l, 1,20 €), sin pasarlas a céntimos o mililitros.
  - **`unidad`:** además de las otras, `km`, `cm2`, `dm2`, `m2`, `cm3`, `dm3`, `m3`, `grados` (ángulos y temperaturas) y `por-ciento`.
- **Un tono:** a la familia, en plural (`vosotros`, «Meted», «preguntad»); al niño o niña, en las preguntas y pistas, de tú. En árabe se prefieren formas en plural («لنـ») para no marcar género.

### 4.5 Reglas de contenido

- Números sencillos cuando la idea es nueva: la dificultad está en la idea, no en el cálculo.
- De lo concreto a lo simbólico: objetos, luego dibujo, luego operación escrita.
- Fracciones y decimales de 4.º, siempre sobre la recta (cinta métrica, metro de costura).
- Cada pregunta lleva su tipo de problema, con el vocabulario de clase del glosario.
- Seguridad: nada de fuego, cuchillos ni salir sin compañía; en la cocina, con una persona adulta; si hay objetos pequeños, `aviso` sobre hermanos o hermanas pequeños.
- Reparto equilibrado de niños y niñas y de familias diversas en los ejemplos (madre, padre, abuelas, una sola persona adulta…). Ver 5.3.
- Juegos de rapidez (`reto.rapidez`): 1 a 3 minutos, sobre contenido ya trabajado, y lo que cuenta es acertar, no solo correr.

#### 1.er ciclo (1.º y 2.º)

Los niños y niñas de 6 a 8 años aún leen poco y escriben despacio, y en el 1.er ciclo el aula evalúa observando y escuchando, sin pruebas escritas (Decreto 106/2022, art. 26.6). Además de lo anterior:

- **Lo lee una persona adulta en voz alta.** Las preguntas y pistas siguen hablando al niño o niña de tú, pero son cortas: la pregunta, unas 25 palabras como mucho, en frases cortas (dato, dato y pregunta se lee mejor que una frase larga); la pista, una frase.
- **La respuesta se dice, se señala o se hace con objetos**, nunca se escribe. Nada de «apunta» o «escribe» en las preguntas; en los retos, como mucho dibujar o hacer marcas (rayitas, flechas).
- **Reto de 5 a 10 minutos**, con 3 o 4 pasos de una o dos frases cortas, cada uno con su pictograma. Material de casa y fácil de manejar con las manos.
- **Material y dedos.** Contar con los dedos está bien y se dice así. Primero objetos (legumbres, pinzas, cucharas), luego dibujos y marcas y al final la operación: es el paso de lo manipulativo a lo numérico que pide el anexo III (CE5).
- **Cuentos, canciones y juegos de tablero** como contexto (EEF, 2020), por ejemplo la oca o un recorrido de casillas iguales numeradas para «seguir contando».
- **Números:** en 1.º, hasta el 99; en 2.º, hasta el 999. Suma y resta: en 1.º sin llevada y, en el tercer trimestre, con llevada; en 2.º, con llevada.
- **Multiplicar y dividir, solo como iniciación** (el decreto habla de doble y mitad, suma reiterada, reparto y agrupación). En 1.º no aparecen `×` ni `:`: se dice doble, mitad, repartir y hacer grupos, y la operación es una suma o una resta. En 2.º aparece `×` como suma repetida (tablas del 2, del 5 y del 10, y la del 4 como doble de la del 2); `:` todavía no aparece y el reparto se cuenta.
- **Medida:** primero con el cuerpo y con objetos (palmos, pasos, vasos); después metro, kilo y litro, sin pasar de una unidad a otra (en las respuestas, `unidad` `m`, `kg` o `l`). **Dinero en euros enteros**, sin céntimos (`operacion` en euros). **Hora:** en punto y y media en 1.º; también y cuarto y menos cuarto en 2.º, en el reloj de agujas y con la forma de clase (8:30).
- **Sin fracciones ni decimales:** en el 1.er ciclo no hay saberes de ese bloque que trabajar.
- **Rapidez:** como arriba, pero de 1 minuto y mejor en equipo con la persona adulta que contra ella.
- **p5, «Explícamelo»,** pesa más aquí: contar cómo lo ha hecho es un criterio del ciclo (`matematicas.c1.1.4`, `matematicas.c1.6.3`).

#### 3.er ciclo (5.º y 6.º)

A los 10, 11 y 12 años ya leen solos y pueden con problemas de varios pasos. El decreto añade a las cuentas razonar, comprobar y comunicar, y la guía de la EEF para 7 a 14 años (KS2-3, 2017) aconseja representaciones que ayuden a entender, enseñar a planear los problemas y tratar las fracciones y los decimales como números en una recta. También avisa de que la ayuda directa de la familia en Matemáticas no siempre mejora el aprendizaje a estas edades. Por eso, además de las reglas generales:

**Quién hace qué**

- **La familia pregunta y escucha; el niño o niña explica y decide.** `comoAyudar` nunca pide a la persona adulta que enseñe un método ni que sepa la respuesta: le da una pregunta que hacer («¿cómo lo sabes?», «¿tiene sentido?», «¿hay otra manera?»).
- **Tono de 10 a 12 años.** De tú, sin diminutivos ni aire infantil. Contextos suyos: noticias, vídeos, deporte, viajes, compras, cocina, música, mapas. Nada de hablar de peso, talla o calorías de las personas ni de comparar dinero o notas entre familias.
- **Estimar antes y comprobar después.** Al menos una pregunta o un paso de cada semilla pide una estimación o si el resultado tiene sentido.
- **La regla llega al final.** Primero se manipula o se dibuja, después se ve el patrón y al final se nombra la regla. Nada de trucos sin su porqué.

**Medidas de los textos**

- **Reto de 10 a 15 minutos**, 3 o 4 pasos, cada uno con su pictograma. Se puede usar papel y lápiz. Material de casa: ni tablet, ni ordenador, ni calculadora. La programación, los datos y las coordenadas se trabajan en papel.
- **Pregunta:** unas 25 o 35 palabras, 45 como mucho. **Pista:** una idea para arrancar, 35 como mucho, y nunca la respuesta. **Paso:** 55 como mucho.
- Las preguntas se piensan de cabeza o con cuatro trazos en una servilleta, en unos 2 o 3 minutos, con dos operaciones como mucho. Si la cuenta es larga, se cambian los números.

**Números de cada curso**

| | 5.º | 6.º |
| --- | --- | --- |
| Naturales | hasta el millón | hasta mil millones |
| Multiplicar | por una, dos o tres cifras | igual |
| Dividir | divisor de una o dos cifras; en el resto se piensa qué hacer con lo que sobra | igual, y sacando decimales |
| Orden de las operaciones | paréntesis; `×` y `:` antes que `+` y `−` | también con potencias |
| Potencias | cuadrados y cubos; potencias de 10 hasta `{{10⁶}}` | potencias de 10 hasta `{{10⁹}}` y de 2 hasta `{{2¹⁰}}` |
| Fracciones | mayores que 1, equivalentes, de una cantidad; sumar y restar con el mismo denominador | comparar, sumar y restar con distinto denominador |
| Denominadores | hasta 12, y 20, 25, 50, 100 o 1000 | hasta 100, y 1000; el denominador común, sencillo |
| Decimales | hasta las milésimas: leer, ordenar, redondear, sumar y restar; multiplicar o dividir por un natural | también multiplicar y dividir decimal por decimal |
| Porcentajes | 50 %, 25 %, 10 % y sus múltiplos sencillos (de 5 en 5), y el 1 % | cualquiera entero; descuentos y aumentos |
| Proporcionalidad | dobles, mitades y tablas (recetas), sin regla de tres | pasando por la unidad; escalas |
| Negativos | leerlos, compararlos y ordenarlos en la recta (temperaturas, plantas) | también en los cuatro cuadrantes y distancias en la recta |
| Longitud, masa y capacidad | de km a mm, de t a mg y de kl a ml, sin pasar de los tres decimales | igual, y el litro como 1 dm³ |
| Superficie y volumen | cm², dm² y m²; rectángulo, paralelogramo y triángulo | figuras partidas y círculo; volumen en cm³, dm³ y m³ |
| Ángulos | medir en grados; agudo, recto y obtuso | la suma de los del triángulo |
| Datos | media, mediana, moda y gráficos de sectores | elegir entre media y mediana, población y muestra, datos por tramos |
| Azar | de imposible (0) a seguro (1), y repetir para comparar | casos favorables entre posibles; dos dados o dos monedas |

- **No se trabaja en ningún curso:** multiplicar o dividir fracciones entre sí, sumar, restar, multiplicar o dividir con negativos (se cuenta en la recta), ecuaciones con letras, raíces ni notación científica.
- **La dificultad está en la idea:** estos son topes. Al presentar una idea, los números son los más fáciles que la dejen ver.
- **Más de un recorrido.** Cuando se pueda, la pista abre un camino sin decir que es el único.
- **Proporciones, sin caer en sumar.** De 4 a 10 personas no se suma 6 a cada ingrediente: se busca cuánto es para 2, o para 1.
- **Media:** se presenta como «igualar» o «repartir a partes iguales», antes que como suma y división.
- **π:** se descubre midiendo y se escribe siempre con «≈» (`{{3,14 × 10 ≈ 31,4}}`).
- **Azar sin apuestas:** nada de dinero, loterías ni casas de apuestas.
- **Seguridad:** compás y tijeras, con cuidado; el sol nunca se mira; agua y cocina, con una persona adulta. Se usan medidas de casa, no pedidos de compra reales.
- **p5, «Explícamelo»,** pide un porqué, una comparación o convencer a alguien, no solo contar lo hecho (`matematicas.c3.6.4`).

### 4.6 Pictogramas

SVG propios en `src/assets/pictos/{nombre}.svg`, de un solo trazo, sin personas, que hereden `currentColor` y lleven `aria-hidden` (el texto del paso ya dice lo que muestran). La lista cerrada está en el esquema (`$defs.pictograma`). Añadir uno significa añadirlo al esquema y crear su SVG. Para el 3.er ciclo están además `cubo` (volumen), `cuadricula` (porcentajes, áreas), `sectores` (gráficos y fracciones de un círculo), `compas` y `ejes` (coordenadas); quien escribe semillas usa los que hay.

### 4.7 Otros archivos de contenido

- `textos-interfaz.json`: `{ "clave": { "es": …, "va": …, "en": …, "fr": …, "ar": … } }`. Claves en español sin tildes (`boton.lo_hemos_jugado`).
- `como-ayudar.json`: `ideas`, 5 a 9 ideas cortas (preguntar «¿cómo lo has pensado?», el error es parte de aprender, no resolverlo por el niño o niña, objetos y dibujos cuando se atasca, si no sale se da la pista y se sigue, no hace falta saber enseñar; con los más pequeños, contar con los dedos está bien y los cuentos y juegos de tablero también son matemáticas; con los de 5.º y 6.º, preguntar y escuchar vale más que explicar); `porque`, 3 a 8 párrafos sobre por qué Germina (qué es, que no sustituye al cole y que solo acompaña en familia lo que se trabaja en clase, en qué estudios se apoya y con qué cautelas); y `fuentes`. Mismo formato de texto.
- `objetivos.json`: `entrada` (1 a 3 párrafos: quién fija el currículo y que el reparto entre los dos cursos del ciclo lo decide el centro), `cursos` (por curso y trimestre, 3 a 5 frases en lenguaje de familia), `bloques` (los bloques de saberes del ciclo, una frase cada uno) y `fuentes`.
- `fuentes` (en los dos anteriores): `[{ "cita": …, "idioma": "en", "url": "https://…", "apoya": { "es": …, … } }]`. La cita va tal cual, en su idioma, y sin palabras de Germina; `apoya` dice en los cinco idiomas qué respalda. Solo fuentes que se puedan comprobar (DOI, BOE, DOGV, guía oficial), y en el texto no se afirma más de lo que dicen. Los enlaces son navegación que decide la persona, no peticiones del sitio (2), y van con `rel="noreferrer"`.
- `glosario.json`: `[{ "es": "llevada", "va": …, "en": …, "fr": …, "ar": …, "nota": … }]`. Es el vocabulario de clase; las traducciones usan estas equivalencias.

## 5. Idiomas, escritura y lenguaje

### 5.1 Idiomas

- Todo texto existe en `es`, `va`, `en`, `fr` y `ar`. Si falta uno en tiempo de ejecución, se muestra el español con el aviso de traducción.
- Las traducciones las genera Claude al escribir el contenido y quedan en los JSON. La web no traduce nada ni llama a ningún servicio.
- `revision.traducciones.{idioma}`: `estado` (`automatica` | `revisada`) y `huella` del español cuando se tradujo ([scripts/lib/huella.mjs](../scripts/lib/huella.mjs)). Si `estado` es `revisada` pero la huella no coincide con la actual, cuenta como automática.
- Aviso discreto «Traducción automática» en la semilla cuando cuente como automática para el idioma elegido.
- **Palabras de clase:** en `va`, `en`, `fr` y `ar`, el término de clase va seguido del español entre paréntesis la primera vez que sale en cada semilla («une dizaine (decena)»).

### 5.2 Árabe y escritura de derecha a izquierda

- Al elegir `ar`: `<html lang="ar" dir="rtl">`. CSS con propiedades lógicas (`margin-inline-start`, `inset-inline-end`…), nunca `left`/`right` para la maquetación. Las flechas del selector de semana y de volver se reflejan, y la fila de las cinco preguntas va de derecha a izquierda.
- Cifras 0–9 siempre. Cualquier número que pinte la interfaz usa `Intl.NumberFormat(locale, { numberingSystem: 'latn' })` o directamente `String(n)`.
- El marcado `{{…}}` se pinta como `<bdi dir="ltr">` para que las operaciones no se desordenen.
- Tipografía árabe propia (Noto Sans Arabic, OFL, solo los glifos necesarios), cargada solo cuando el idioma es `ar`.

### 5.3 Lenguaje inclusivo

- Español: forma neutra cuando existe («vuestro hijo o hija», «quien juega», «la familia»); si no, barra («el niño/a», «cada jugador/a»).
- Valenciano: igual («el xiquet/a», «el vostre fill o filla»).
- Inglés: «your child», «they».
- Francés: «votre enfant»; si hay que concordar, doble forma («s'il ou elle»).
- Árabe: formas en plural cuando se puede; si no, se nombran los dos («ابنكم أو ابنتكم»). Una persona revisora fijará la fórmula final.

### 5.4 Palabras de Germina

Nada de lo que lee la familia suena a colegio de antes ni a obligación. Estas palabras no aparecen en la interfaz ni en el contenido, ni siquiera para negarlas:

| En vez de… | Germina dice… |
| --- | --- |
| deberes, tarea, ficha, ejercicio | semilla, reto, pregunta, juego |
| repaso, repasar | semana de recordar, volver a… |
| examen, prueba, nota, evaluar | jugar, probar, ver qué sale |
| corregir, está mal | «¿cómo lo has pensado?», «probemos otra vez», «casi» |
| solución | respuesta |
| marcar como hecho, completar | «¡Lo hemos jugado!», «¡Lo hemos hablado!» |
| obligatorio, hay que, debes | «si os apetece», «cuando os venga bien», «podéis» |
| progreso, rendimiento, nivel | el jardín, lo que va brotando |
| guerra, batalla | carrera, duelo amistoso, juego |

Equivalentes que tampoco se usan: *homework, worksheet, test, exercise* · *devoirs, fiche, exercice, contrôle* · *deures, fitxa, tasca, exercici* · *واجب, تمرين, امتحان*. El vocabulario matemático de clase («llevada», «tabla del 7», «repartir») sí se usa.

### 5.5 Explicación de semilla y jardín

En la bienvenida, con un pictograma cada una y sin más texto:

1. «Cada semana os llega una **semilla**: una pregunta para cada día y un reto para jugar en familia, unos 10 minutos.»
2. «Cuando la jugáis, la semilla brota. Todas juntas forman vuestro **jardín**.»
3. «Sin prisa: si una semana no puede ser, la semilla espera.»

La misma explicación está en el botón «?» del jardín y en Ajustes.

## 6. Progreso

### 6.1 Qué se guarda

Solo en el dispositivo, en `localStorage`, clave `germina`, con este formato (versión 1):

```json
{
  "v": 1,
  "idioma": "es",
  "cursos": ["2/matematicas/3", "2/matematicas/4"],
  "cursoActivo": "2/matematicas/3",
  "ultimoAnoCurso": 2026,
  "progreso": {
    "2026/2/matematicas/3": {
      "s07": { "hecho": ["reto", "p1", "p2"] },
      "v03": { "hecho": ["reto"] }
    }
  }
}
```

- Claves de semana `sNN` y de verano `vNN`. Elementos posibles: `reto`, `p1` … `p5`. Son posiciones fijas: corregir el texto de una semilla no borra lo marcado.
- Al leer, cualquier cosa que no encaje con el formato se ignora sin romper la web. Una versión futura del formato convierte la anterior (`v`).
- Si `localStorage` no está disponible (navegación privada), la web funciona igual y avisa una vez de que no se guardará lo marcado.
- Al marcar algo por primera vez, se llama a `navigator.storage.persist()` si existe.
- **Riesgo de Safari:** en iPhone, los datos de una web que no se abre en 7 días se borran salvo que esté en la pantalla de inicio. Ajustes y el primer «¡Lo hemos jugado!» invitan a instalarla, con instrucciones para iPhone y Android.

### 6.2 El jardín

Una planta por semana, en tres estados: semilla (nada marcado), brote (alguna pregunta hablada) y planta en flor (el reto jugado). Lo que se ve depende solo de lo marcado. Ningún estado se pierde con el tiempo: no hay plantas secas.

### 6.3 Enlace de progreso

Lleva todos los cursos y años guardados; un curso guardado sin nada marcado viaja como un bloque vacío del último año de curso. Formato binario, versión 1:

```
byte  versión (1)
byte  número de bloques
por bloque:
  byte  año de curso − 2000
  byte  ciclo
  byte  área (código fijo: 1 = matematicas; los siguientes se añaden al final, nunca se reordenan)
  byte  curso
  6 bytes  semanas 1–41 marcadas (bit a 1 si hay algo; 41 bits y 7 de relleno a 0)
  por cada semana marcada, en orden: 1 byte con 6 bits (reto, p1…p5, de mayor a menor peso)
  10 bits en 2 bytes  veranos 1–10 marcados, y 1 byte por verano marcado como arriba
2 bytes  CRC-16/CCITT-FALSE de todo lo anterior
```

- Se codifica en **Base32 de Crockford** (sin I, L, O ni U; mayúsculas y minúsculas valen lo mismo; al leer, O = 0 e I/L = 1).
- Enlace: `https://pove.github.io/germina/#/recibir/{codigo}`. Va detrás de `#`, así que el navegador no lo envía a ningún servidor.
- Como texto para copiar a mano: el mismo código en grupos de 4 separados por guiones.
- QR del enlace generado en el propio móvil (`qrcode-generator`, MIT, incluido en el paquete).
- Si la versión no se conoce o el CRC no cuadra: «Este código no se ha copiado bien. ¿Probáis a enviarlo otra vez?».

### 6.4 Combinar al recibir

- Las casillas marcadas se **suman** (unión).
- Los cursos que no existían en este móvil se añaden a `cursos`.
- Lo que se desmarcó en un móvil no se desmarca en el otro.
- El idioma y el curso activo del móvil que recibe no cambian.

## 7. Funcionamiento sin conexión y rendimiento

- PWA instalable (`vite-plugin-pwa`, Workbox `generateSW`), con manifiesto en los cinco idiomas (nombre «Germina», el lema como descripción) e iconos propios.
- **Precarga:** la aplicación y el contenido común (textos, configuración, mapas, objetivos y el índice de semillas). Las semillas no se precargan: el service worker las guarda en su caché (`germina-semillas`) al pedirlas, y la aplicación pide en segundo plano las de los cursos que sigue la familia al abrir la web y cada vez que cambian sus cursos. Así funciona sin conexión desde la primera visita completa para los cursos de la familia; las de otros cursos, en cuanto se han mirado una vez.
- **Índices para buscar:** no se precargan; el service worker los guarda en su caché (`germina-busqueda`) la primera vez que se busca y los renueva por detrás.
- **Semillas con versión:** `contenido/indice.json` lleva la huella de cada semilla y la aplicación las pide como `…/semana-07.json?v=<huella>`, de modo que una semilla corregida nunca se sirve vieja desde la caché.
- **Actualizaciones:** modo `prompt`. Si hay versión nueva, aviso discreto «Hay novedades · Ver ahora»; si no se pulsa, se aplica la próxima vez que se abra la web.
- **Presupuesto:** la primera carga de la página de inicio pesa como mucho 200 KB comprimidos (JS + CSS + HTML + fuente latina), y el conjunto precargado, 1,5 MB comprimidos como mucho. Lo comprueba un script en la integración continua.
- Navegadores: Safari iOS 16.4 o superior y Chrome Android de los últimos tres años.

## 8. Accesibilidad

- WCAG 2.1 AA: contraste, foco visible, orden lógico, todo usable con teclado y lector de pantalla, objetivos táctiles de 44 × 44 px o más, respeto a `prefers-reduced-motion`.
- Letra de 16 px como mínimo (Atkinson Hyperlegible, OFL, incluida en el sitio) y textos que aguantan el zoom al 200 %.
- `lang` y `dir` correctos en cada cambio de idioma.
- Botones con texto, no solo iconos. Respuestas y pistas en `<details>` o botones con `aria-expanded`.
- El cronómetro anuncia el final con texto (región `aria-live`) y no solo con sonido.

## 9. Privacidad y páginas legales

- **Privacidad**, en los cinco idiomas: la web no recoge ningún dato; no hay formularios, cuentas, cookies ni analítica; lo marcado se queda en el móvil y se borra con «Empezar de cero» o al borrar los datos del navegador. Por transparencia, se dice que GitHub, el alojamiento, registra la dirección IP de las visitas por motivos de seguridad.
- **Accesibilidad**: declaración breve (objetivo WCAG 2.1 AA y limitaciones conocidas).
- No hay aviso de cookies porque no hay cookies.

## 10. Tecnología

| Pieza | Elección |
| --- | --- |
| Lenguaje | TypeScript en modo `strict` |
| Construcción | Vite, `base: '/germina/'` |
| Interfaz | Preact y `@preact/signals` |
| Rutas | Un enrutador propio de almohadilla, pequeño y con tests (sin dependencia) |
| PWA | `vite-plugin-pwa` |
| QR | `qrcode-generator` |
| Tests | Vitest (unidad) y Playwright con `@axe-core/playwright` (extremo a extremo y accesibilidad) |
| Validación de contenido | Node con `ajv` (esquema JSON 2020-12) |
| Paquetes | npm, Node 22 |
| Despliegue | GitHub Actions → GitHub Pages en cada cambio en `main` que pase `npm run check` |

No se añaden otras dependencias de ejecución sin justificarlo; cada una debe tener licencia compatible con MIT y no hacer peticiones de red.

**Scripts de npm:** `dev`, `build`, `preview`, `test`, `test:e2e`, `validar` (mapa + contenido), `peso` (presupuesto del apartado 7) y `check` (todo lo anterior salvo `dev` y `preview`).

**Carga del contenido:** el paso de construcción valida el contenido y lo copia a `dist/contenido/…`. La aplicación lo pide con `fetch` relativo a la base, y el service worker lo tiene precargado.

## 11. Validación del contenido

`npm run validar` falla si:

1. Una semilla no cumple el esquema o su `id` no coincide con su ruta.
2. Cita un saber, criterio o tipo de problema que no existe o que no es de su ciclo.
3. No coincide con su semana del mapa (título en español, tipo, saberes, criterios).
4. Una `operacion` no da su `resultado`, o una igualdad dentro de `{{…}}` no cuadra.
5. `recupera` no es una semana anterior.
6. Aparece una palabra de la lista de 5.4 en cualquier idioma (sin distinguir mayúsculas, por palabra completa).
7. Una traducción `revisada` tiene una huella que no coincide (en este caso es un **aviso**, no un error).
8. Falta algún texto en algún idioma, o algún `{{…}}` está desequilibrado o difiere entre idiomas (las operaciones deben ser idénticas en los cinco).
9. Un pictograma no tiene su SVG.
10. Una semilla del 1.er ciclo se sale de lo que se puede comprobar de sus reglas (4.5): más de 10 minutos de reto, más de 4 pasos, un número mayor que 99 en 1.º o que 999 en 2.º dentro de `operacion` o de `{{…}}`, `×` en 1.º, `:` en cualquiera de los dos cursos o un número con coma decimal.
11. Una semilla del 3.er ciclo se sale de lo que se puede comprobar de sus reglas (4.4 y 4.5): menos de 10 minutos de reto; dentro de `operacion` o de `{{…}}`, un número, denominador, porcentaje o exponente mayor que los de su curso, o más de tres decimales; en español, una pregunta de más de 45 palabras, una pista de más de 35 o un paso de más de 55; y, fuera de `{{…}}` en cualquier idioma, una fracción, un porcentaje con cifra, un número negativo, una potencia, un número grande con espacios normales, un punto decimal o cifras que no sean 0–9.

En los ciclos 1 y 2, `operacion` y `resultado` siguen siendo solo de enteros.

También se ejecuta `node scripts/mapa-semanas.mjs`, que valida el mapa de cada ciclo activo y genera `docs/mapa-semanas.md`, con un apartado por ciclo.

## 12. Cuándo está terminado

Una tarea está terminada cuando:

- `npm run check` pasa: tipos, tests de unidad, validación, construcción, presupuesto de peso y tests de extremo a extremo.
- Las funciones con lógica tienen tests de unidad: cálculo de la semana y del año de curso (incluido el cambio de año y los límites 41/42), «hoy» y fin de semana, rutas, lectura y escritura del almacenamiento, codificación y decodificación del enlace (ida y vuelta, código dañado, versión desconocida), combinación de progresos y evaluación de operaciones.
- Los tests de extremo a extremo cubren, en móvil (375 × 812) y en `es` y `ar`: bienvenida → semana actual (con un curso de cada ciclo); el cambio de curso de 2.º a 3.º y de 4.º a 5.º; marcar una pregunta y el reto y verlos en el jardín; ir a otra semana y volver; enviar el progreso y recibirlo en otro contexto del navegador; funcionar sin conexión tras la primera visita; y axe sin infracciones serias ni críticas en cada pantalla.
- No hay peticiones a otros dominios (lo comprueba un test de extremo a extremo).
- Ningún texto nuevo de interfaz falta en ningún idioma.
