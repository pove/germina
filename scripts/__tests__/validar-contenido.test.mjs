// Cada test parte de la semilla de ejemplo (3.º, semana 7), rompe una regla y comprueba
// que el validador dice archivo, campo y motivo.
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { huella } from '../lib/huella.mjs';
import { validarContenido } from '../validar-contenido.mjs';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const EJEMPLO = JSON.parse(readFileSync(join(RAIZ, 'contenido/ciclo-2/matematicas/3/semana-07.json'), 'utf8'));
const temporales = [];

const clonar = () => structuredClone(EJEMPLO);

/** Monta un contenido mínimo con la semilla dada y la valida. */
function validar(semilla, archivo = 'semana-07.json', { cambiarMapa, preparar } = {}) {
  const raiz = mkdtempSync(join(tmpdir(), 'germina-'));
  temporales.push(raiz);
  cpSync(join(RAIZ, 'config'), join(raiz, 'config'), { recursive: true });
  cpSync(join(RAIZ, 'src/assets/pictos'), join(raiz, 'src/assets/pictos'), { recursive: true });
  cpSync(join(RAIZ, 'contenido/comun'), join(raiz, 'contenido/comun'), { recursive: true });
  cpSync(join(RAIZ, 'contenido/ciclo-2/matematicas/objetivos.json'), join(raiz, 'contenido/ciclo-2/matematicas/objetivos.json'));
  const dirMapa = join(raiz, 'contenido/ciclo-2/matematicas');
  mkdirSync(join(dirMapa, '3'), { recursive: true });
  const mapa = JSON.parse(readFileSync(join(RAIZ, 'contenido/ciclo-2/matematicas/mapa-semanas.json'), 'utf8'));
  cambiarMapa?.(mapa);
  writeFileSync(join(dirMapa, 'mapa-semanas.json'), JSON.stringify(mapa));
  writeFileSync(join(dirMapa, '3', archivo), typeof semilla === 'string' ? semilla : JSON.stringify(semilla));
  preparar?.(raiz);
  return validarContenido({ raiz });
}

/** Re-calcula las huellas para que un cambio en el español no dispare avisos ajenos al test. */
function conHuellas(semilla) {
  const h = huella(semilla);
  for (const i of ['va', 'en', 'fr', 'ar']) semilla.revision.traducciones[i].huella = h;
  return semilla;
}

const unError = (r, parte) => {
  expect(r.errores.length, JSON.stringify(r.errores, null, 1)).toBeGreaterThan(0);
  const e = r.errores.find((x) => `${x.campo} ${x.motivo}`.includes(parte));
  expect(e, `ningún error contiene «${parte}»: ${JSON.stringify(r.errores, null, 1)}`).toBeDefined();
  expect(e.archivo).toBe('contenido/ciclo-2/matematicas/3/semana-07.json');
  return e;
};

afterAll(() => temporales.forEach((t) => rmSync(t, { recursive: true, force: true })));

describe('la semilla de ejemplo', () => {
  it('pasa sin errores ni avisos', () => {
    const r = validar(clonar());
    expect(r.errores).toEqual([]);
    expect(r.avisos).toEqual([]);
    expect(r.semillas).toBe(1);
  });

  it('pasa también en el repositorio real', () => {
    expect(validarContenido().errores).toEqual([]);
  });
});

describe('regla 1: esquema e identidad', () => {
  it('un campo obligatorio ausente', () => {
    const s = clonar();
    delete s.objetivo;
    const e = unError(validar(s), 'objetivo');
    expect(e.motivo).toMatch(/falta/);
  });

  it('un texto sin uno de los idiomas', () => {
    const s = clonar();
    delete s.titulo.fr;
    unError(validar(s), 'titulo');
  });

  it('una propiedad desconocida', () => {
    const s = clonar();
    s.preguntas[0].extra = 1;
    const e = unError(validar(s), 'extra');
    expect(e.campo).toBe('preguntas[0]');
  });

  it('un JSON roto', () => {
    unError(validar('{ "version": 1,'), 'JSON');
  });

  it('el id no coincide con la ruta', () => {
    const s = clonar();
    s.id = '2.matematicas.3.s08';
    const e = unError(validar(s), 'ruta del archivo');
    expect(e.campo).toBe('id');
  });

  it('la semana no coincide con el nombre del archivo', () => {
    const s = clonar();
    s.semana = 8;
    unError(validar(s), 'el archivo es la semana 7');
  });

  it('un nombre de archivo que no es de semilla', () => {
    const r = validar(clonar(), 'semana-7.json');
    expect(r.errores[0].motivo).toMatch(/semana-NN/);
  });
});

describe('regla 2: currículo', () => {
  it('un saber que no existe', () => {
    const s = clonar();
    s.saberes[0] = 'matematicas.numeros.no-existe';
    const e = unError(validar(s), 'no existe en el currículo');
    expect(e.campo).toBe('saberes[0]');
  });

  it('un saber de otro ciclo', () => {
    const s = clonar();
    s.saberes[0] = 'matematicas.numeros.recuento'; // solo del 1.er ciclo
    unError(validar(s), 'no es del 2.º ciclo');
  });

  it('un criterio de otro ciclo', () => {
    const s = clonar();
    s.criterios[0] = 'matematicas.c1.1.1';
    unError(validar(s), 'criterio');
  });

  it('un tipo de problema desconocido', () => {
    const s = clonar();
    s.preguntas[0].tipoProblema = 'inventado';
    const e = unError(validar(s), 'inventado');
    expect(e.campo).toBe('preguntas[0].tipoProblema');
  });
});

describe('regla 3: coincide con el mapa', () => {
  it('el título en español distinto', () => {
    const s = clonar();
    s.titulo.es = 'Otro título';
    unError(validar(conHuellas(s)), 'título del mapa');
  });

  it('el tipo distinto', () => {
    const s = clonar();
    s.tipo = 'recordar';
    unError(validar(s), 'tipo del mapa');
  });

  it('saberes de más y de menos', () => {
    const s = clonar();
    s.saberes = [s.saberes[0], 'matematicas.numeros.millar'];
    const r = validar(s);
    unError(r, 'faltan los del mapa');
    unError(r, 'sobran respecto al mapa');
  });

  it('criterios distintos', () => {
    const s = clonar();
    s.criterios = ['matematicas.c2.5.1'];
    unError(validar(s), 'faltan los del mapa');
  });

  it('el mapa marca rapidez y la semilla no la tiene', () => {
    const r = validar(clonar(), 'semana-07.json', { cambiarMapa: (m) => { m.cursos['3'][6].rapidez = true; } });
    unError(r, 'juego de rapidez');
  });

  it('la semilla tiene cronómetro y el mapa no', () => {
    const s = clonar();
    s.reto.rapidez = { segundos: 60 };
    unError(validar(s), 'cronómetro');
  });
});

describe('regla 4: operaciones', () => {
  it('una operación que no da su resultado', () => {
    const s = clonar();
    s.preguntas[0].respuesta.resultado = 28;
    const e = unError(validar(s), 'da 27, no 28');
    expect(e.campo).toBe('preguntas[0].respuesta.resultado');
  });

  it('una operación mal escrita', () => {
    const s = clonar();
    s.preguntas[1].respuesta.operacion = '41 - (26';
    unError(validar(s), 'no se puede calcular');
  });

  it('una división no exacta', () => {
    const s = clonar();
    s.preguntas[1].respuesta.operacion = '41 : 2';
    s.preguntas[1].respuesta.resultado = 20;
    unError(validar(s), 'no exacta');
  });

  it('una igualdad de «{{…}}» que no cuadra', () => {
    const s = clonar();
    for (const i of ['es', 'va', 'en', 'fr', 'ar']) {
      s.reto.pasos[3].texto[i] = s.reto.pasos[3].texto[i].replace('42 − 17 = 25', '42 − 17 = 26');
    }
    const e = unError(validar(s), 'no cuadra');
    expect(e.campo).toBe('reto.pasos[3].texto.es');
  });

  it('un «{{…}}» sin cerrar', () => {
    const s = clonar();
    s.reto.masFacil.es = 'Empezad con {{23 − 8.';
    unError(validar(s), 'sin cerrar');
  });

  it('un «}}» de más', () => {
    const s = clonar();
    s.reto.masFacil.es = 'Empezad con 23 − 8}}.';
    unError(validar(s), 'sin su «{{»');
  });
});

describe('regla 5: recupera', () => {
  it('recupera la misma semana', () => {
    const s = clonar();
    s.preguntas[3].recupera = 7;
    const e = unError(validar(s), 'no es una semana anterior');
    expect(e.campo).toBe('preguntas[3].recupera');
  });

  it('recupera 0 fuera de la semana 1', () => {
    const s = clonar();
    s.preguntas[3].recupera = 0;
    unError(validar(s), 'no es una semana anterior');
  });
});

describe('regla 6: palabras de Germina', () => {
  it.each([
    ['es', 'Esto no es un ejercicio.'],
    ['va', 'Això no és una tasca.'],
    ['en', 'This is not homework.'],
    ['fr', 'Ce ne sont pas des devoirs.'],
    ['ar', 'هذا ليس واجب.'],
  ])('en %s', (idioma, frase) => {
    const s = clonar();
    s.objetivo[idioma] = frase;
    const e = unError(validar(s), 'que Germina no usa');
    expect(e.campo).toBe(`objetivo.${idioma}`);
  });

  it.each([
    ['es', 'Hay que abrir un vaso.'],
    ['es', 'Una en la que haya que abrir un paquete.'],
    ['es', 'Tenéis que acabarlo.'],
    ['va', 'Cal obrir un got.'],
    ['en', 'You need to open a cup.'],
    ['en', 'You have to win.'],
    ['fr', 'Il faut ouvrir un verre.'],
    ['ar', 'يجب فتح كوب.'],
  ])('la obligación en %s: «%s»', (idioma, frase) => {
    const s = clonar();
    s.objetivo[idioma] = frase;
    unError(validar(s), 'que Germina no usa');
  });

  it('quitar presión no es obligar: «no cal», «doesn\'t need to»', () => {
    const s = clonar();
    s.objetivo.va = 'No cal que ho diga perfecte.';
    s.objetivo.en = "It doesn't need to be perfect.";
    expect(validar(s).errores.filter((x) => x.motivo.includes('Germina'))).toEqual([]);
  });

  it('no distingue mayúsculas ni se confunde con palabras que la contienen', () => {
    const s = clonar();
    s.comoAyudar.es = 'EXAMEN.';
    unError(validar(s), 'examen');
    const t = clonar();
    t.comoAyudar.es = 'Probad a notar cómo suena.';
    expect(validar(t).errores.filter((x) => x.motivo.includes('Germina'))).toEqual([]);
  });
});

describe('regla 7: huellas', () => {
  it('una traducción revisada con huella vieja es un aviso, no un error', () => {
    const s = clonar();
    s.revision.traducciones.fr = { estado: 'revisada', huella: '000000000000' };
    const r = validar(s);
    expect(r.errores).toEqual([]);
    const a = r.avisos.find((x) => x.campo === 'revision.traducciones.fr.huella');
    expect(a.motivo).toMatch(/cuenta como automática/);
  });

  it('el español cambia y las traducciones se quedan con la huella vieja', () => {
    const s = clonar();
    s.objetivo.es += ' Más texto.';
    const r = validar(s);
    expect(r.errores).toEqual([]);
    expect(r.avisos).toHaveLength(4);
  });

  it('una fecha de revisión docente que no es fecha', () => {
    const s = clonar();
    s.revision.docente.fecha = '31/12/2026';
    unError(validar(s), 'AAAA-MM-DD');
  });
});

describe('regla 8: idiomas y marcado', () => {
  it('un texto vacío en un idioma', () => {
    const s = clonar();
    s.reto.titulo.en = '';
    unError(validar(s), 'reto.titulo.en');
  });

  it('operaciones distintas entre idiomas', () => {
    const s = clonar();
    s.reto.masFacil.fr = s.reto.masFacil.fr.replace('23 − 8', '23 − 9');
    const e = unError(validar(s), 'no son idénticas');
    expect(e.campo).toBe('reto.masFacil.fr');
  });

  it('una operación que falta en un idioma', () => {
    const s = clonar();
    s.reto.masFacil.ar = 'ابدؤوا بعمليات طرح سهلة.';
    unError(validar(s), 'no son idénticas');
  });
});

describe('regla 9: pictogramas', () => {
  it('un pictograma sin su SVG', () => {
    const s = clonar();
    s.reto.pasos[0].pictograma = 'brujula';
    const r = validar(s, 'semana-07.json', { preparar: (raiz) => rmSync(join(raiz, 'src/assets/pictos/brujula.svg')) });
    const e = unError(r, 'falta el SVG');
    expect(e.campo).toBe('reto.pasos[0].pictograma');
  });

  it('un pictograma fuera de la lista cerrada', () => {
    const s = clonar();
    s.reto.pasos[0].pictograma = 'dragon';
    unError(validar(s), 'pictograma');
  });
});

describe('regla 10: 1.er ciclo', () => {
  const RUTA_1 = 'contenido/ciclo-1/matematicas/1/semana-01.json';
  const EJEMPLO_1 = JSON.parse(readFileSync(join(RAIZ, RUTA_1), 'utf8'));

  /** Monta un contenido con la semilla de 1.º (semana 1), como `validar` hace con la de 3.º. */
  function validar1(cambiar, { curso = 1 } = {}) {
    const raiz = mkdtempSync(join(tmpdir(), 'germina-'));
    temporales.push(raiz);
    for (const dir of ['config', 'src/assets/pictos', 'contenido/comun']) cpSync(join(RAIZ, dir), join(raiz, dir), { recursive: true });
    for (const f of ['mapa-semanas.json', 'objetivos.json']) {
      cpSync(join(RAIZ, 'contenido/ciclo-1/matematicas', f), join(raiz, 'contenido/ciclo-1/matematicas', f));
    }
    const s = structuredClone(EJEMPLO_1);
    if (curso === 2) {
      // La misma semilla como si fuera la semana 1 de 2.º, con lo del mapa de 2.º.
      const mapa = JSON.parse(readFileSync(join(RAIZ, 'contenido/ciclo-1/matematicas/mapa-semanas.json'), 'utf8'));
      const e = mapa.cursos['2'][0];
      Object.assign(s, { id: '1.matematicas.2.s01', curso: 2, saberes: e.saberes, criterios: e.criterios });
      s.titulo.es = e.titulo;
    }
    cambiar(s);
    conHuellas(s);
    const dir = join(raiz, `contenido/ciclo-1/matematicas/${curso}`);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'semana-01.json'), JSON.stringify(s));
    return validarContenido({ raiz });
  }
  const error1 = (r, parte) => {
    const e = r.errores.find((x) => `${x.campo} ${x.motivo}`.includes(parte));
    expect(e, `ningún error contiene «${parte}»: ${JSON.stringify(r.errores, null, 1)}`).toBeDefined();
    return e;
  };

  it('la semilla real de 1.º pasa', () => {
    const r = validar1(() => {});
    expect(r.errores).toEqual([]);
  });

  it('reto de más de 10 minutos', () => {
    error1(validar1((s) => (s.reto.minutos = 12)), '10 como mucho');
  });

  it('un número mayor que 99 en 1.º, en la operación o en «{{…}}»', () => {
    const r = validar1((s) => {
      s.preguntas[0].respuesta.operacion = '100 + 2';
      s.preguntas[0].respuesta.resultado = 102;
    });
    expect(error1(r, 'hasta el 99').campo).toBe('preguntas[0].respuesta.operacion');
    const r2 = validar1((s) => {
      for (const i of ['es', 'va', 'en', 'fr', 'ar']) s.reto.masDificil[i] += ' {{120 + 5 = 125}}';
    });
    expect(error1(r2, 'hasta el 99').campo).toBe('reto.masDificil.es');
  });

  it('en 2.º se llega al 999 y aparece «×», pero no «:»', () => {
    const r = validar1((s) => {
      s.preguntas[0].respuesta.operacion = '4 × 2 + 900';
      s.preguntas[0].respuesta.resultado = 908;
    }, { curso: 2 });
    expect(r.errores).toEqual([]);
    error1(validar1((s) => {
      s.preguntas[0].respuesta.operacion = '1000 - 1';
      s.preguntas[0].respuesta.resultado = 999;
    }, { curso: 2 }), 'hasta el 999');
    error1(validar1((s) => {
      s.preguntas[0].respuesta.operacion = '10 : 2';
      s.preguntas[0].respuesta.resultado = 5;
    }, { curso: 2 }), '«:»');
  });

  it('«×» en 1.º', () => {
    const r = validar1((s) => {
      s.preguntas[0].respuesta.operacion = '2 × 3';
      s.preguntas[0].respuesta.resultado = 6;
    });
    error1(r, '«×»');
  });

  it('un número con coma decimal', () => {
    const r = validar1((s) => {
      for (const i of ['es', 'va', 'en', 'fr', 'ar']) s.reto.masFacil[i] += ' {{1,5 + 1,5 = 3}}';
    });
    error1(r, 'coma decimal');
  });
});

// --- Archivos comunes y pictogramas ---

/** Valida el contenido con una modificación en un archivo común (o en un pictograma). */
function validarComun(archivoRelativo, cambiar) {
  return validar(clonar(), 'semana-07.json', {
    preparar: (raiz) => {
      const ruta = join(raiz, archivoRelativo);
      writeFileSync(ruta, cambiar(readFileSync(ruta, 'utf8')));
    },
  });
}

const comunError = (r, archivo, parte) => {
  const e = r.errores.find((x) => x.archivo === archivo && `${x.campo} ${x.motivo}`.includes(parte));
  expect(e, `ningún error de ${archivo} contiene «${parte}»: ${JSON.stringify(r.errores, null, 1)}`).toBeDefined();
  return e;
};

/** Convierte una función que cambia el JSON en una que cambia el texto del archivo. */
const sobreJson = (f) => (txt) => {
  const j = JSON.parse(txt);
  f(j);
  return JSON.stringify(j);
};

describe('regla 11: 3.er ciclo', () => {
  const MAPA_3 = JSON.parse(readFileSync(join(RAIZ, 'contenido/ciclo-3/matematicas/mapa-semanas.json'), 'utf8'));
  const real = (curso) => JSON.parse(readFileSync(join(RAIZ, `contenido/ciclo-3/matematicas/${curso}/semana-01.json`), 'utf8'));
  const IDIOMAS = ['es', 'va', 'en', 'fr', 'ar'];

  /** Monta un contenido con la semilla modelo de 5.º o de 6.º. */
  function validar3(cambiar, { curso = 5 } = {}) {
    const raiz = mkdtempSync(join(tmpdir(), 'germina-'));
    temporales.push(raiz);
    for (const dir of ['config', 'src/assets/pictos', 'contenido/comun']) cpSync(join(RAIZ, dir), join(raiz, dir), { recursive: true });
    for (const f of ['mapa-semanas.json', 'objetivos.json']) {
      cpSync(join(RAIZ, 'contenido/ciclo-3/matematicas', f), join(raiz, 'contenido/ciclo-3/matematicas', f));
    }
    const s = real(curso);
    cambiar(s);
    conHuellas(s);
    const dir = join(raiz, `contenido/ciclo-3/matematicas/${curso}`);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'semana-01.json'), JSON.stringify(s));
    return validarContenido({ raiz });
  }
  const error3 = (r, parte) => {
    const e = r.errores.find((x) => `${x.campo} ${x.motivo}`.includes(parte));
    expect(e, `ningún error contiene «${parte}»: ${JSON.stringify(r.errores, null, 1)}`).toBeDefined();
    return e;
  };
  const operacion = (op, resultado, curso) =>
    validar3((s) => Object.assign(s.preguntas[0].respuesta, { operacion: op, resultado }), { curso });
  const enTodos = (texto, curso) =>
    validar3((s) => { for (const i of IDIOMAS) s.reto.masDificil[i] += ` ${texto}`; }, { curso });

  it.each([5, 6])('la semilla modelo de %i.º pasa y coincide con el mapa', (curso) => {
    expect(validar3(() => {}, { curso }).errores).toEqual([]);
    expect(real(curso).titulo.es).toBe(MAPA_3.cursos[curso][0].titulo);
  });

  it('reto de menos de 10 minutos', () => {
    error3(validar3((s) => (s.reto.minutos = 8)), 'de 10 a 15');
  });

  it('decimales, fracciones, porcentajes y potencias en la operación, con resultado entero o en texto', () => {
    for (const [op, resultado] of [['1,25 + 1,5', '2,75'], ['3/8 + 2/8', '5/8'], ['25 % × 80', 20], ['3/4 × 24', 18], ['5² + 1', 26]]) {
      expect(operacion(op, resultado, 5).errores, op).toEqual([]);
    }
    expect(operacion('1/2 + 1/3', '5/6', 6).errores).toEqual([]);
    error3(operacion('1,25 + 1,5', '2,8', 5), 'preguntas[0].respuesta');
  });

  it('en 5.º, hasta el millón; en 6.º, hasta mil millones', () => {
    error3(operacion('1000001 - 1', 1000000, 5), 'llegan hasta el 1000000');
    expect(operacion('1000001 - 1', 1000000, 6).errores).toEqual([]);
    error3(operacion('1000000001 - 1', 1000000000, 6), 'llegan hasta el 1000000000');
  });

  it('denominadores, porcentajes, exponentes y decimales de cada curso', () => {
    error3(enTodos('{{3/16}}', 5), 'denominador 16');
    expect(enTodos('{{3/16}}', 6).errores).toEqual([]);
    error3(enTodos('{{12 %}}', 5), 'el 12 %');
    expect(enTodos('{{12 %}}', 6).errores).toEqual([]);
    error3(enTodos('{{2⁴ = 16}}', 5), 'elevado a 4');
    expect(enTodos('{{2⁴ = 16}}', 6).errores).toEqual([]);
    error3(enTodos('{{0,1234}}', 6), 'tres decimales');
  });

  it('fracciones, porcentajes, negativos y potencias van siempre dentro de «{{…}}», en cualquier idioma', () => {
    for (const mal of ['1/2', '½', '25 %', '−3', '5²', '45 000', '2.5']) {
      const r = validar3((s) => (s.reto.masFacil.fr += ` ${mal}`));
      expect(unErrorFuera(r), mal).toBe('reto.masFacil.fr');
    }
    expect(enTodos('{{1/2}} {{25 %}} {{−3}} {{5²}} 45\u00a0000 2,5', 5).errores).toEqual([]);
  });

  it('pregunta, pista y paso que se puedan leer en voz alta', () => {
    const largo = (n) => Array(n).fill('pan').join(' ');
    error3(validar3((s) => (s.preguntas[0].texto.es = largo(46))), '45 como mucho');
    error3(validar3((s) => (s.preguntas[0].pista.es = largo(36))), '35 como mucho');
    error3(validar3((s) => (s.reto.pasos[0].texto.es = largo(56))), '55 como mucho');
  });

  it('los otros ciclos siguen con enteros', () => {
    const s = structuredClone(EJEMPLO);
    s.preguntas[0].respuesta.operacion = '1,5 + 1';
    s.preguntas[0].respuesta.resultado = '2,5';
    expect(validar(conHuellas(s)).errores.length).toBeGreaterThan(0);
  });

  function unErrorFuera(r) {
    return r.errores.find((e) => e.motivo.includes('fuera de «{{…}}»'))?.campo;
  }
});

describe('contenido/comun/textos-interfaz.json', () => {
  const archivo = 'contenido/comun/textos-interfaz.json';

  it('el real no tiene errores ni avisos', () => {
    const r = validarContenido();
    expect(r.errores).toEqual([]);
    expect(r.avisos.filter((e) => e.archivo.startsWith('contenido/comun'))).toEqual([]);
  });

  it('falta un idioma', () => {
    const r = validarComun(archivo, sobreJson((j) => delete j['boton.cancelar'].fr));
    expect(comunError(r, archivo, 'boton.cancelar').motivo).toMatch(/falta «fr»/);
  });

  it('un texto vacío', () => {
    const r = validarComun(archivo, sobreJson((j) => (j['boton.cancelar'].ar = '')));
    comunError(r, archivo, 'boton.cancelar.ar');
  });

  it('una clave con tilde o mayúsculas', () => {
    const r = validarComun(archivo, sobreJson((j) => (j['boton.Cancelación'] = j['boton.cancelar'])));
    comunError(r, archivo, 'formato esperado');
  });

  it('una palabra de Germina en un idioma', () => {
    const r = validarComun(archivo, sobreJson((j) => (j['boton.cancelar'].en = 'Do the homework')));
    comunError(r, archivo, 'homework');
  });

  it('un hueco que cambia entre idiomas', () => {
    const r = validarComun(archivo, sobreJson((j) => (j['semana.titulo'].va = 'Setmana {m}')));
    comunError(r, archivo, 'huecos');
  });

  it('un hueco que falta en un idioma', () => {
    const r = validarComun(archivo, sobreJson((j) => (j['semana.titulo'].fr = 'Semaine')));
    comunError(r, archivo, 'huecos');
  });

  it('una llave suelta', () => {
    const r = validarComun(archivo, sobreJson((j) => (j['semana.titulo'].es = 'Semana {n')));
    comunError(r, archivo, 'llave suelta');
  });

  it('JSON roto y archivo ausente', () => {
    comunError(validarComun(archivo, () => '{'), archivo, 'JSON');
    const r = validar(clonar(), 'semana-07.json', { preparar: (raiz) => rmSync(join(raiz, archivo)) });
    expect(comunError(r, archivo, 'no existe').campo).toBe('(archivo)');
  });
});

describe('contenido/comun/glosario.json', () => {
  const archivo = 'contenido/comun/glosario.json';

  it('tiene al menos 40 términos', () => {
    comunError(validarComun(archivo, sobreJson((j) => j.splice(10))), archivo, 'al menos 40');
  });

  it('un término sin traducción', () => {
    const r = validarComun(archivo, sobreJson((j) => delete j[3].ar));
    expect(comunError(r, archivo, '[3]').motivo).toMatch(/falta «ar»/);
  });

  it('un término repetido', () => {
    comunError(validarComun(archivo, sobreJson((j) => (j[5].es = j[4].es))), archivo, 'ya está');
  });

  it('una palabra de Germina en una traducción o en la nota', () => {
    comunError(validarComun(archivo, sobreJson((j) => (j[2].fr = 'devoirs'))), archivo, 'devoirs');
    comunError(validarComun(archivo, sobreJson((j) => (j[2].nota = 'Es un ejercicio.'))), archivo, 'ejercicio');
  });
});

describe('contenido/comun/como-ayudar.json', () => {
  const archivo = 'contenido/comun/como-ayudar.json';

  it('entre 5 y 9 ideas', () => {
    comunError(validarComun(archivo, sobreJson((j) => (j.ideas = j.ideas.slice(0, 4)))), archivo, 'al menos 5');
    comunError(validarComun(archivo, sobreJson((j) => (j.ideas = [...j.ideas, ...j.ideas]))), archivo, 'como mucho 9');
  });

  it('una idea con obligación', () => {
    const r = validarComun(archivo, sobreJson((j) => (j.ideas[0].es = 'Hay que preguntar siempre.')));
    comunError(r, archivo, 'hay que');
  });

  it('falta el porqué o las fuentes', () => {
    comunError(validarComun(archivo, sobreJson((j) => delete j.porque)), archivo, 'falta «porque»');
    comunError(validarComun(archivo, sobreJson((j) => (j.fuentes = []))), archivo, 'al menos 1');
  });

  it('una fuente sin https, sin traducción o con una palabra de Germina en la cita', () => {
    comunError(validarComun(archivo, sobreJson((j) => (j.fuentes[0].url = 'http://ejemplo.org'))), archivo, 'formato esperado');
    comunError(validarComun(archivo, sobreJson((j) => delete j.fuentes[0].apoya.ar)), archivo, 'falta «ar»');
    comunError(validarComun(archivo, sobreJson((j) => (j.fuentes[0].cita = 'Parent involvement in homework.'))), archivo, 'homework');
  });
});

describe('objetivos.json', () => {
  const archivo = 'contenido/ciclo-2/matematicas/objetivos.json';

  it('el real está completo: 2 cursos × 3 trimestres', () => {
    const j = JSON.parse(readFileSync(join(RAIZ, archivo), 'utf8'));
    expect(Object.keys(j.cursos)).toEqual(['3', '4']);
    for (const curso of Object.values(j.cursos)) expect(Object.keys(curso)).toEqual(['1', '2', '3']);
  });

  it('falta un trimestre', () => {
    const r = validarComun(archivo, sobreJson((j) => delete j.cursos['4']['2']));
    expect(comunError(r, archivo, '4').motivo).toMatch(/falta «2»/);
  });

  it('cursos que no son los del ciclo', () => {
    const r = validarComun(archivo, sobreJson((j) => {
      j.cursos['1'] = j.cursos['3'];
      delete j.cursos['4'];
    }));
    comunError(r, archivo, 'deben ser 3 y 4');
  });

  it('pocas frases', () => {
    const r = validarComun(archivo, sobreJson((j) => (j.cursos['3']['1'] = j.cursos['3']['1'].slice(0, 2))));
    comunError(r, archivo, 'al menos 3');
  });

  it('faltan los bloques del ciclo o las fuentes', () => {
    comunError(validarComun(archivo, sobreJson((j) => delete j.bloques)), archivo, 'falta «bloques»');
    comunError(validarComun(archivo, sobreJson((j) => delete j.fuentes)), archivo, 'falta «fuentes»');
  });

  it('una operación que no cuadra o que cambia entre idiomas', () => {
    const r = validarComun(archivo, (txt) => txt.replace('{{3 × 4}} es igual que {{4 × 3}}', '{{3 × 4 = 13}} es igual que {{4 × 3}}'));
    comunError(r, archivo, 'no cuadra');
    const r2 = validarComun(archivo, (txt) => txt.replace('{{3 × 4}} is the same', '{{3 × 5}} is the same'));
    comunError(r2, archivo, 'no son idénticas');
  });
});

describe('pictogramas', () => {
  const ruta = (n) => `src/assets/pictos/${n}.svg`;
  const esquema = JSON.parse(readFileSync(join(RAIZ, 'config/esquemas/semilla.schema.json'), 'utf8'));

  it('los 61 de la lista del esquema existen y están bien hechos', () => {
    expect(esquema.$defs.pictograma.enum).toHaveLength(61);
    expect(validarContenido().errores.filter((e) => e.archivo.startsWith('src/assets/pictos'))).toEqual([]);
  });

  it('falta uno', () => {
    const r = validar(clonar(), 'semana-07.json', { preparar: (raiz) => rmSync(join(raiz, ruta('dado'))) });
    comunError(r, ruta('dado'), 'falta el SVG');
  });

  it('sobra uno que no está en el esquema', () => {
    const r = validar(clonar(), 'semana-07.json', {
      preparar: (raiz) => writeFileSync(join(raiz, ruta('dragon')), readFileSync(join(RAIZ, ruta('dado')))),
    });
    comunError(r, ruta('dragon'), 'no está en la lista');
  });

  it.each([
    ['sin aria-hidden', (s) => s.replace(' aria-hidden="true"', ''), 'aria-hidden'],
    ['con color fijo', (s) => s.replace('stroke="currentColor"', 'stroke="#2f6b3a"'), 'currentColor'],
    ['con un color escondido', (s) => s.replace('<rect', '<rect fill="#f00"'), 'colores fijos'],
    ['con un script', (s) => s.replace('</svg>', '<script>alert(1)</script></svg>'), 'no permitido'],
    ['con un enlace externo', (s) => s.replace('<rect', '<image href="https://ejemplo.org/x.png"/><rect'), 'no permitido'],
    ['con otra dirección', (s) => s.replace('</svg>', '<!-- https://ejemplo.org --></svg>'), 'otras direcciones'],
    ['que no es un SVG', () => 'hola', 'no empieza con <svg>'],
  ])('un SVG %s', (_nombre, cambiar, parte) => {
    const r = validar(clonar(), 'semana-07.json', {
      preparar: (raiz) => writeFileSync(join(raiz, ruta('dado')), cambiar(readFileSync(join(RAIZ, ruta('dado')), 'utf8'))),
    });
    comunError(r, ruta('dado'), parte);
  });
});
