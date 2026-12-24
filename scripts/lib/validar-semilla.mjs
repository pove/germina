// Reglas de contenido de una semilla (especificación, apartado 11).
// Todo error o aviso lleva archivo, campo y motivo.
import { huella } from './huella.mjs';
import { ErrorOperacion, evaluar, aTexto, comprobarIgualdad, iguales } from './operaciones.mjs';
import { palabrasProhibidasEn } from './palabras.mjs';

export const IDIOMAS = ['es', 'va', 'en', 'fr', 'ar'];

/** ['preguntas', 0, 'texto'] → «preguntas[0].texto» */
export function campoDe(ruta) {
  return ruta.reduce((acc, p) => (typeof p === 'number' ? `${acc}[${p}]` : acc ? `${acc}.${p}` : String(p)), '') || '(raíz)';
}

const esTexto = (v) =>
  v && typeof v === 'object' && !Array.isArray(v) && IDIOMAS.every((i) => i in v) && Object.keys(v).length === IDIOMAS.length;

/** Recorre el JSON entregando cada valor con su ruta, sin entrar en «revision». */
function* recorrer(nodo, ruta = []) {
  yield [nodo, ruta];
  if (Array.isArray(nodo)) {
    for (let i = 0; i < nodo.length; i++) yield* recorrer(nodo[i], [...ruta, i]);
  } else if (nodo && typeof nodo === 'object') {
    for (const [k, v] of Object.entries(nodo)) {
      if (ruta.length === 0 && k === 'revision') continue;
      yield* recorrer(v, [...ruta, k]);
    }
  }
}

/** Extrae los {{…}} de un texto. Devuelve {partes, problema}. */
export function extraerMarcado(texto) {
  const partes = [];
  let i = 0;
  while (i < texto.length) {
    const abre = texto.indexOf('{{', i);
    const cierra = texto.indexOf('}}', i);
    if (abre === -1 && cierra === -1) {
      return { partes, problema: /[{}]/.test(texto.slice(i)) ? 'llave suelta fuera de «{{…}}»' : null };
    }
    if (cierra !== -1 && (abre === -1 || cierra < abre)) return { partes, problema: '«}}» sin su «{{»' };
    if (/[{}]/.test(texto.slice(i, abre))) return { partes, problema: 'llave suelta fuera de «{{…}}»' };
    const fin = texto.indexOf('}}', abre + 2);
    if (fin === -1) return { partes, problema: '«{{» sin cerrar con «}}»' };
    const dentro = texto.slice(abre + 2, fin);
    if (dentro.includes('{{')) return { partes, problema: '«{{…}}» anidado' };
    if (/[{}]/.test(dentro)) return { partes, problema: 'llave suelta dentro de «{{…}}»' };
    if (dentro.trim() === '') return { partes, problema: '«{{}}» vacío' };
    partes.push(dentro.trim());
    i = fin + 2;
  }
  return { partes, problema: null };
}

const HUECO = /(?<!\{)\{([a-z_]+)\}(?!\})/g;

/**
 * Revisa todos los textos en cinco idiomas de un documento: marcado «{{…}}» equilibrado e idéntico en los
 * cinco idiomas, igualdades que cuadran y palabras de Germina (4, 6 y 8 de la especificación, apartado 11).
 * Con `huecos`, admite huecos con llaves simples ({n}) que deben ser los mismos en los cinco idiomas.
 * @param {object} documento
 * @param {{error: (ruta: (string|number)[], motivo: string) => void, aviso: (ruta: (string|number)[], motivo: string) => void, huecos?: boolean}} salida
 */
export function revisarTextos(documento, { error, aviso, huecos = false }) {
  for (const [valor, r] of recorrer(documento)) {
    if (!esTexto(valor)) continue;
    const porIdioma = {};
    const nombresDeHuecos = {};
    for (const idioma of IDIOMAS) {
      let texto = valor[idioma];
      if (huecos) {
        nombresDeHuecos[idioma] = [...texto.matchAll(HUECO)].map((m) => m[1]).sort();
        texto = texto.replace(HUECO, '');
      }
      const { partes, problema } = extraerMarcado(texto);
      if (problema) error([...r, idioma], problema);
      porIdioma[idioma] = partes;
      // 6. Palabras de Germina, en cualquier idioma.
      for (const p of palabrasProhibidasEn(valor[idioma])) error([...r, idioma], `aparece la palabra «${p}», que Germina no usa (especificación, 5.4)`);
    }
    // 4b. Las igualdades y comparaciones de «{{…}}» cuadran (se comprueba en español; el resto debe ser idéntico).
    for (const parte of porIdioma.es) {
      const res = comprobarIgualdad(parte);
      if (res.estado === 'no-cuadra') error([...r, 'es'], `«{{${parte}}}» no cuadra: ${res.detalle}`);
      else if (res.estado === 'no-evaluable') aviso([...r, 'es'], `no se puede comprobar «{{${parte}}}»: ${res.detalle}`);
    }
    // 8. Las operaciones (y los huecos) son idénticos en los cinco idiomas.
    const lista = (partes) => partes.map((x) => `{{${x}}}`).join(' ') || 'ninguna';
    for (const idioma of IDIOMAS.slice(1)) {
      const otras = porIdioma[idioma];
      if (otras.length !== porIdioma.es.length || otras.some((x, k) => x !== porIdioma.es[k])) {
        error([...r, idioma], `las operaciones «{{…}}» no son idénticas a las del español (es: ${lista(porIdioma.es)}; ${idioma}: ${lista(otras)})`);
      }
      if (huecos && nombresDeHuecos[idioma].join() !== nombresDeHuecos.es.join()) {
        error([...r, idioma], `los huecos no son los mismos que en español (es: ${nombresDeHuecos.es.map((x) => `{${x}}`).join(' ') || 'ninguno'}; ${idioma}: ${nombresDeHuecos[idioma].map((x) => `{${x}}`).join(' ') || 'ninguno'})`);
      }
    }
  }
}

/** Máximo de los números de las operaciones en el 1.er ciclo, por curso (especificación, 4.5). */
const MAXIMO_PRIMER_CICLO = { 1: 99, 2: 999 };

/**
 * Regla 10: reto de 10 minutos como mucho y 4 pasos; en `operacion` y en «{{…}}», números hasta 99 en 1.º
 * y 999 en 2.º, sin «×» en 1.º, sin «:» y sin coma decimal. El marcado es idéntico en los cinco idiomas
 * (regla 8), así que basta con mirar el español.
 */
function revisarPrimerCiclo(semilla, error) {
  if (semilla.reto.minutos > 10) error(['reto', 'minutos'], `${semilla.reto.minutos} minutos: en el 1.er ciclo el reto dura 10 como mucho`);
  if (semilla.reto.pasos.length > 4) error(['reto', 'pasos'], `${semilla.reto.pasos.length} pasos: en el 1.er ciclo son 4 como mucho`);
  const maximo = MAXIMO_PRIMER_CICLO[semilla.curso];
  const revisar = (expresion, ruta) => {
    if (/\d,\d/.test(expresion)) error(ruta, `«${expresion}» lleva un número con coma decimal, que no se usa en el 1.er ciclo`);
    if (expresion.includes(':')) error(ruta, `«${expresion}» lleva «:»: en el 1.er ciclo se reparte contando, sin dividir`);
    if (semilla.curso === 1 && expresion.includes('×')) error(ruta, `«${expresion}» lleva «×»: en 1.º se dice doble o grupos, sin multiplicar`);
    const grandes = (expresion.match(/\d+/g) ?? []).map(Number).filter((n) => maximo !== undefined && n > maximo);
    if (grandes.length) error(ruta, `«${expresion}» lleva ${grandes.join(', ')}: en ${semilla.curso}.º los números llegan hasta el ${maximo}`);
  };
  semilla.preguntas.forEach((p, i) => {
    if (p.respuesta.tipo === 'calculo') revisar(p.respuesta.operacion, ['preguntas', i, 'respuesta', 'operacion']);
  });
  for (const [nodo, ruta] of recorrer(semilla)) {
    if (!esTexto(nodo)) continue;
    for (const parte of extraerMarcado(nodo.es).partes) revisar(parte, [...ruta, 'es']);
  }
}

/** Lo que se puede comprobar de los números del 3.er ciclo, por curso (especificación, 4.5). */
const TERCER_CICLO = {
  5: {
    maximo: 1_000_000,
    potenciaDe10: 6,
    potenciaDe2: 3,
    denominador: (d) => d <= 12 || [20, 25, 50, 100, 1000].includes(d),
    denominadores: 'hasta 12, 20, 25, 50, 100 o 1000',
    porcentaje: (p) => p === 1 || (p % 5 === 0 && p <= 100),
    porcentajes: 'el 1 % o de 5 en 5 hasta el 100 %',
  },
  6: {
    maximo: 1_000_000_000,
    potenciaDe10: 9,
    potenciaDe2: 10,
    denominador: (d) => d <= 100 || d === 1000,
    denominadores: 'hasta 100, o 1000',
    porcentaje: () => true,
    porcentajes: '',
  },
};
/** Palabras como mucho en español: por encima, el texto no se entiende al leerlo en voz alta. */
const MAX_PALABRAS = { pregunta: 45, pista: 35, paso: 55 };

/** Lo que fuera de «{{…}}» se desordena en árabe o no se escribe como en el cuaderno. */
const FUERA_DEL_MARCADO = [
  [/\d\s*\/\s*\d/, 'una fracción', '{{3/4}}'],
  [/[¼½¾⅐-⅞]/, 'una fracción de un solo carácter', '{{1/2}}'],
  [/\d\s*[%٪]|[%٪]\s*\d/, 'un porcentaje', '{{25 %}}'],
  [/(?<![\p{L}\p{N}])[−-]\d/u, 'un número negativo', '{{−3}}'],
  [/\d[⁰¹²³⁴-⁹]/, 'una potencia', '{{5²}}'],
  [/(?<![\d,])\d{1,3}(?: \d{3})+(?![\d,])/, 'un número grande con espacios', '{{1 250 000}}'],
  [/\d\.\d/, 'un número con punto', '2,5 o {{1 250 000}}'],
  [/[٠-٩]/, 'cifras que no son 0–9', '25'],
];

/**
 * Regla 11: reto de 10 a 15 minutos; en `operacion` y en «{{…}}», los números de cada curso; en el texto de fuera,
 * ninguna fracción, porcentaje, número negativo ni potencia sin su «{{…}}»; y textos que se puedan leer en voz alta.
 */
function revisarTercerCiclo(semilla, error) {
  if (semilla.reto.minutos < 10) error(['reto', 'minutos'], `${semilla.reto.minutos} minutos: en el 3.er ciclo el reto dura de 10 a 15`);
  const limites = TERCER_CICLO[semilla.curso];
  const revisar = (expresion, ruta) => {
    const mal = (que) => error(ruta, `«${expresion}» lleva ${que}`);
    if (limites) {
      const sinEspacios = expresion.replace(/(\d)[ \u00a0\u202f](?=\d{3}(?!\d))/g, '$1');
      for (const [n] of sinEspacios.matchAll(/(?<!,\d*)\d+/g)) if (Number(n) > limites.maximo) mal(`${n}: en ${semilla.curso}.º los números llegan hasta el ${limites.maximo}`);
      for (const [, d] of sinEspacios.matchAll(/\/\s*(\d+)/g)) if (!limites.denominador(Number(d))) mal(`el denominador ${d}: en ${semilla.curso}.º son ${limites.denominadores}`);
      for (const [, p] of sinEspacios.matchAll(/(\d+)\s*%/g)) if (!limites.porcentaje(Number(p))) mal(`el ${p} %: en ${semilla.curso}.º son ${limites.porcentajes}`);
      for (const [, base, e] of sinEspacios.matchAll(/(\d+|\))([⁰¹²³⁴-⁹]+)/g)) {
        const n = Number([...e].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join(''));
        const mayor = base === '10' ? limites.potenciaDe10 : base === '2' ? limites.potenciaDe2 : 3;
        if (n > mayor) mal(`${base} elevado a ${n}: en ${semilla.curso}.º el exponente de ${base} llega hasta ${mayor}`);
      }
    }
    if (/,\d{4,}/.test(expresion)) mal('más de tres decimales: se llega hasta las milésimas');
  };
  const largo = (texto, tipo, ruta) => {
    const n = texto.es.replace(/\{\{.*?\}\}/g, 'x').split(/\s+/).filter(Boolean).length;
    if (n > MAX_PALABRAS[tipo]) error([...ruta, 'es'], `${n} palabras: en el 3.er ciclo ${tipo === 'pregunta' ? 'la pregunta' : tipo === 'pista' ? 'la pista' : 'el paso'} tiene ${MAX_PALABRAS[tipo]} como mucho`);
  };
  semilla.preguntas.forEach((p, i) => {
    if (p.respuesta.tipo === 'calculo') revisar(p.respuesta.operacion, ['preguntas', i, 'respuesta', 'operacion']);
    largo(p.texto, 'pregunta', ['preguntas', i, 'texto']);
    largo(p.pista, 'pista', ['preguntas', i, 'pista']);
  });
  semilla.reto.pasos.forEach((paso, i) => largo(paso.texto, 'paso', ['reto', 'pasos', i, 'texto']));
  for (const [nodo, ruta] of recorrer(semilla)) {
    if (!esTexto(nodo)) continue;
    for (const parte of extraerMarcado(nodo.es).partes) revisar(parte, [...ruta, 'es']);
    for (const idioma of IDIOMAS) {
      const fuera = nodo[idioma].replace(/\{\{.*?\}\}/g, '◦');
      for (const [regla, que, ejemplo] of FUERA_DEL_MARCADO) {
        const m = regla.exec(fuera);
        if (m) error([...ruta, idioma], `«${m[0]}» es ${que} fuera de «{{…}}»: se escribe ${ejemplo}`);
      }
    }
  }
}

/**
 * Valida una semilla ya leída.
 * @param {object} semilla
 * @param {string} archivo ruta relativa que se muestra en los mensajes
 * @param {object} ctx
 *   esquema: (semilla) => [{ruta, motivo}] · curriculo · mapa · existePicto(nombre)
 *   ruta: {ciclo, area, curso, id, semana?, verano?} deducida del nombre del archivo
 */
export function validarSemilla(semilla, archivo, ctx) {
  const errores = [];
  const avisos = [];
  const error = (ruta, motivo) => errores.push({ archivo, campo: campoDe(ruta), motivo });
  const aviso = (ruta, motivo) => avisos.push({ archivo, campo: campoDe(ruta), motivo });

  // 1. Esquema.
  const fallosEsquema = ctx.esquema(semilla);
  for (const f of fallosEsquema) error(f.ruta, f.motivo);
  if (fallosEsquema.length) return { errores, avisos }; // el resto de reglas supone la forma correcta

  const { ruta } = ctx;
  // 1b. Coincide con su ruta.
  if (semilla.id !== ruta.id) error(['id'], `«${semilla.id}» no coincide con la ruta del archivo (debería ser «${ruta.id}»)`);
  if (semilla.ciclo !== ruta.ciclo) error(['ciclo'], `es ${semilla.ciclo}, pero el archivo está en el ciclo ${ruta.ciclo}`);
  if (semilla.area !== ruta.area) error(['area'], `es «${semilla.area}», pero el archivo está en «${ruta.area}»`);
  if (semilla.curso !== ruta.curso) error(['curso'], `es ${semilla.curso}, pero el archivo está en la carpeta del curso ${ruta.curso}`);
  if (ruta.semana !== undefined && semilla.semana !== ruta.semana) error(['semana'], `es ${semilla.semana}, pero el archivo es la semana ${ruta.semana}`);
  if (ruta.verano !== undefined && semilla.verano !== ruta.verano) error(['verano'], `es ${semilla.verano}, pero el archivo es el verano ${ruta.verano}`);
  const esVerano = ruta.verano !== undefined;
  if (esVerano && semilla.tipo !== 'verano') error(['tipo'], 'un archivo de verano debe tener tipo «verano»');
  if (!esVerano && semilla.tipo === 'verano') error(['tipo'], 'una semana del curso no puede tener tipo «verano»');

  // 2. Saberes, criterios y tipos de problema del currículo, y de su ciclo.
  const { curriculo } = ctx;
  const saberes = new Map(curriculo.saberes.map((s) => [s.id, s]));
  const criterios = new Map(curriculo.criterios.map((c) => [c.id, c]));
  const tipos = new Set(curriculo.tiposProblema.map((t) => t.id));
  semilla.saberes.forEach((s, i) => {
    if (!saberes.has(s)) error(['saberes', i], `el saber «${s}» no existe en el currículo`);
    else if (!saberes.get(s).ciclos.includes(semilla.ciclo)) error(['saberes', i], `el saber «${s}» no es del ${semilla.ciclo}.º ciclo`);
  });
  semilla.criterios.forEach((c, i) => {
    if (!criterios.has(c)) error(['criterios', i], `el criterio «${c}» no existe en el currículo`);
    else if (criterios.get(c).ciclo !== semilla.ciclo) error(['criterios', i], `el criterio «${c}» no es del ${semilla.ciclo}.º ciclo`);
  });
  semilla.preguntas.forEach((p, i) => {
    if (!tipos.has(p.tipoProblema)) error(['preguntas', i, 'tipoProblema'], `el tipo de problema «${p.tipoProblema}» no existe en el currículo`);
  });

  // 3. Coincide con su semana del mapa.
  const delCurso = ctx.mapa && (esVerano ? ctx.mapa.verano?.[String(semilla.curso)] : ctx.mapa.cursos?.[String(semilla.curso)]);
  const entrada = delCurso?.[(esVerano ? semilla.verano : semilla.semana) - 1];
  if (!entrada) {
    error([esVerano ? 'verano' : 'semana'], 'no hay entrada para esta semilla en mapa-semanas.json');
  } else {
    const tipoMapa = esVerano ? 'verano' : entrada.tipo;
    if (semilla.titulo.es !== entrada.titulo) error(['titulo', 'es'], `«${semilla.titulo.es}» no coincide con el título del mapa «${entrada.titulo}»`);
    if (semilla.tipo !== tipoMapa) error(['tipo'], `«${semilla.tipo}» no coincide con el tipo del mapa «${tipoMapa}»`);
    for (const campo of ['saberes', 'criterios']) {
      const falta = entrada[campo].filter((x) => !semilla[campo].includes(x));
      const sobra = semilla[campo].filter((x) => !entrada[campo].includes(x));
      if (falta.length) error([campo], `faltan los del mapa: ${falta.join(', ')}`);
      if (sobra.length) error([campo], `sobran respecto al mapa: ${sobra.join(', ')}`);
    }
    const rapidezMapa = entrada.rapidez === true;
    const rapidezSemilla = Boolean(semilla.reto.rapidez);
    if (rapidezMapa && !rapidezSemilla) error(['reto', 'rapidez'], 'el mapa marca un juego de rapidez y el reto no lo tiene');
    if (!rapidezMapa && rapidezSemilla) error(['reto', 'rapidez'], 'el reto tiene cronómetro, pero el mapa no lo marca como juego de rapidez');
    const recupera = semilla.preguntas[3].recupera;
    if (semilla.tipo === 'recordar' && entrada.recupera && !entrada.recupera.includes(recupera)) {
      aviso(['preguntas', 3, 'recupera'], `la semana ${recupera} no está entre las que recupera el mapa (${entrada.recupera.join(', ')})`);
    }
  }

  // 5. «recupera» es una semana anterior.
  const recupera = semilla.preguntas[3].recupera;
  if (!esVerano) {
    const n = semilla.semana;
    if (n === 1 && recupera !== 0) error(['preguntas', 3, 'recupera'], 'en la semana 1 debe ser 0 (el curso anterior)');
    if (n > 1 && !(recupera >= 1 && recupera < n)) error(['preguntas', 3, 'recupera'], `${recupera} no es una semana anterior a la ${n}`);
  } else if (recupera < 1) {
    error(['preguntas', 3, 'recupera'], 'en verano debe ser una semana del curso (1 a 41)');
  }

  // 4. Operaciones, resultados e igualdades.
  semilla.preguntas.forEach((p, i) => {
    if (p.respuesta.tipo !== 'calculo') return;
    try {
      // Decimales, fracciones, porcentajes y potencias, solo en el 3.er ciclo; antes, todo con enteros.
      const { operacion, resultado } = p.respuesta;
      if (semilla.ciclo < 3 && typeof resultado !== 'number') {
        error(['preguntas', i, 'respuesta', 'resultado'], `«${resultado}» no es entero: los decimales y las fracciones llegan en el 3.er ciclo`);
        return;
      }
      const v = evaluar(operacion, semilla.ciclo < 3 ? { soloEnteros: true } : { decimales: true });
      if (!iguales(v, evaluar(String(resultado), { decimales: true }))) {
        error(['preguntas', i, 'respuesta', 'resultado'], `«${p.respuesta.operacion}» da ${aTexto(v)}, no ${p.respuesta.resultado}`);
      }
    } catch (e) {
      if (!(e instanceof ErrorOperacion)) throw e;
      error(['preguntas', i, 'respuesta', 'operacion'], `no se puede calcular «${p.respuesta.operacion}»: ${e.message}`);
    }
  });

  // 4b, 6 y 8. Marcado «{{…}}», igualdades y palabras de Germina en todos los textos.
  revisarTextos(semilla, { error, aviso });

  // 9. Cada pictograma tiene su SVG.
  semilla.reto.pasos.forEach((paso, i) => {
    if (!ctx.existePicto(paso.pictograma)) {
      error(['reto', 'pasos', i, 'pictograma'], `falta el SVG del pictograma «${paso.pictograma}» (src/assets/pictos/${paso.pictograma}.svg)`);
    }
  });

  // 10. Lo que se puede comprobar de las reglas del 1.er ciclo (especificación, 4.5).
  if (semilla.ciclo === 1) revisarPrimerCiclo(semilla, error);

  // 11. Lo mismo, del 3.er ciclo.
  if (semilla.ciclo === 3) revisarTercerCiclo(semilla, error);

  // 7. Huellas de las traducciones (avisos, no errores).
  const actual = huella(semilla);
  for (const idioma of IDIOMAS.slice(1)) {
    const t = semilla.revision.traducciones[idioma];
    if (t.huella === actual) continue;
    const donde = ['revision', 'traducciones', idioma, 'huella'];
    if (t.estado === 'revisada') aviso(donde, `la traducción está revisada, pero el español ha cambiado desde entonces (huella ${t.huella}, ahora ${actual}); cuenta como automática`);
    else aviso(donde, `la huella (${t.huella}) no es la del español actual (${actual}): hay que volver a generar la traducción`);
  }
  const fecha = semilla.revision.docente.fecha;
  if (fecha !== undefined && !(/^\d{4}-\d{2}-\d{2}$/.test(fecha) && !Number.isNaN(Date.parse(fecha)))) {
    error(['revision', 'docente', 'fecha'], `«${fecha}» no es una fecha AAAA-MM-DD`);
  }

  return { errores, avisos };
}
