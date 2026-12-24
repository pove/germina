// Evaluador de operaciones de clase: + - × : y paréntesis, sin eval ni Function.
// Usa fracciones exactas (BigInt), así que 1,5 + 2,5 = 4 y 7 : 2 = 3,5 son exactos.
// Acepta «−» (U+2212) además de «-», también delante de un número negativo (−3). Los espacios se ignoran.
// Con `decimales` admite además lo que se escribe en el 3.er ciclo (especificación, 4.4): coma decimal, fracciones
// de números («3/4», que atan más que × y :), porcentajes («25 %» es 25/100) y potencias («5²», «10³»).

export class ErrorOperacion extends Error {}

const mcd = (a, b) => (b === 0n ? (a < 0n ? -a : a) : mcd(b, a % b));

function fraccion(n, d = 1n) {
  if (d === 0n) throw new ErrorOperacion('división entre cero');
  if (d < 0n) [n, d] = [-n, -d];
  const g = mcd(n, d) || 1n;
  return { n: n / g, d: d / g };
}

const esEntera = (f) => f.d === 1n;

const SUPERINDICES = '⁰¹²³⁴⁵⁶⁷⁸⁹';
/** Aproximación de π para las expresiones con «≈». */
const PI = { n: 314159n, d: 100000n };

function tokenizar(texto, decimales, pi) {
  const fichas = [];
  const limpio = texto.replace(/−/g, '-');
  // Un número: grupos de tres cifras separados por un espacio (1 250 000) o cifras seguidas, y la coma decimal.
  const re = /\s*(?:((?:\d{1,3}(?:[ \u00a0\u202f]\d{3})+(?!\d)|\d+)(?:,\d+)?)|([⁰¹²³⁴-⁹]+)|(.))/gy;
  let m;
  while (re.lastIndex < limpio.length && (m = re.exec(limpio))) {
    if (m[1] !== undefined) {
      if (m[1].includes(',') && !decimales) throw new ErrorOperacion(`decimal «${m[1]}» no permitido aquí`);
      fichas.push({ t: 'num', v: m[1].replace(/\s/g, '') });
    } else if (m[2] !== undefined && decimales) {
      fichas.push({ t: 'exp', v: Number([...m[2]].map((c) => SUPERINDICES.indexOf(c)).join('')) });
    } else if (m[3] !== undefined && (/[+\-×:()]/.test(m[3]) || (decimales && /[/%]/.test(m[3])))) {
      fichas.push({ t: m[3] });
    } else if (m[3] === 'π' && pi) {
      fichas.push({ t: 'pi' });
    } else if ((m[2] ?? m[3] ?? '').trim() !== '') {
      throw new ErrorOperacion(`carácter no válido «${m[2] ?? m[3]}»`);
    }
  }
  // Los espacios finales los consume el patrón de arriba sin producir ficha.
  return fichas;
}

function numero(texto) {
  const [ent, dec = ''] = texto.split(',');
  return fraccion(BigInt(ent + dec), 10n ** BigInt(dec.length));
}

/**
 * Evalúa una operación y devuelve una fracción {n, d} (BigInt).
 * @param {string} texto
 * @param {{decimales?: boolean, soloEnteros?: boolean, pi?: boolean}} [opciones]
 *   decimales: admite coma decimal, fracciones, porcentajes y potencias. soloEnteros: cada resultado
 *   intermedio debe ser entero. pi: admite «π» (aproximado).
 */
export function evaluar(texto, { decimales = false, soloEnteros = false, pi = false } = {}) {
  const fichas = tokenizar(texto, decimales, pi);
  if (!fichas.length) throw new ErrorOperacion('operación vacía');
  let pos = 0;
  const ver = () => fichas[pos]?.t;
  const comprobar = (f) => {
    if (soloEnteros && !esEntera(f)) throw new ErrorOperacion('división no exacta');
    return f;
  };

  /** Un número, π, un paréntesis o una fracción de dos naturales. */
  function base() {
    const f = fichas[pos++];
    if (!f) throw new ErrorOperacion('la operación termina de forma inesperada');
    if (f.t === 'pi') return PI;
    if (f.t === 'num') {
      if (ver() !== '/') return numero(f.v);
      pos++;
      const d = fichas[pos++];
      if (d?.t !== 'num' || f.v.includes(',') || d.v.includes(',') || ver() === '/') {
        throw new ErrorOperacion('«/» solo separa los dos números naturales de una fracción');
      }
      return fraccion(BigInt(f.v), BigInt(d.v));
    }
    if (f.t === '(') {
      const v = expresion();
      if (fichas[pos++]?.t !== ')') throw new ErrorOperacion('paréntesis sin cerrar');
      return v;
    }
    throw new ErrorOperacion(`no se esperaba «${f.t}»`);
  }

  /** Con su potencia o su «%» detrás. */
  function factor() {
    const v = base();
    if (ver() === 'exp') {
      const e = fichas[pos++].v;
      if (e > 12) throw new ErrorOperacion(`exponente ${e}, demasiado grande`);
      return { n: v.n ** BigInt(e), d: v.d ** BigInt(e) };
    }
    if (ver() === '%') {
      pos++;
      return fraccion(v.n, v.d * 100n);
    }
    return v;
  }

  function termino() {
    let v = factor();
    while (ver() === '×' || ver() === ':') {
      const op = fichas[pos++].t;
      const w = factor();
      v = op === '×' ? fraccion(v.n * w.n, v.d * w.d) : fraccion(v.n * w.d, v.d * w.n);
      comprobar(v);
    }
    return v;
  }

  function expresion() {
    // Un signo delante: un número negativo (−3), nunca detrás de otra operación.
    const negativo = ver() === '-';
    if (negativo) pos++;
    let v = termino();
    if (negativo) v = { n: -v.n, d: v.d };
    while (ver() === '+' || ver() === '-') {
      const op = fichas[pos++].t;
      const w = termino();
      const nn = op === '+' ? v.n * w.d + w.n * v.d : v.n * w.d - w.n * v.d;
      v = fraccion(nn, v.d * w.d);
    }
    return v;
  }

  const resultado = expresion();
  if (pos < fichas.length) throw new ErrorOperacion(pos < fichas.length && fichas[pos].t === ')' ? 'paréntesis de más' : `no se esperaba «${fichas[pos].t}»`);
  return resultado;
}

export const iguales = (a, b) => a.n === b.n && a.d === b.d;

/** Texto legible de una fracción: entero o decimal con coma (si no es exacto, «n/d»). */
export function aTexto(f) {
  if (esEntera(f)) return String(f.n);
  let d = f.d;
  let dos = 0;
  let cinco = 0;
  while (d % 2n === 0n) { d /= 2n; dos++; }
  while (d % 5n === 0n) { d /= 5n; cinco++; }
  if (d !== 1n) return `${f.n}/${f.d}`;
  const cifras = Math.max(dos, cinco);
  const escala = 10n ** BigInt(cifras);
  const total = (f.n * escala) / f.d;
  const neg = total < 0n;
  const s = (neg ? -total : total).toString().padStart(cifras + 1, '0');
  return `${neg ? '-' : ''}${s.slice(0, -cifras)},${s.slice(-cifras)}`;
}

/** ¿Es `b` (escrito como `texto`) un redondeo razonable de `a`? A menos de un 10 % o de media unidad de su última cifra. */
function aproximados(a, b, texto) {
  const abs = (x) => (x < 0n ? -x : x);
  const dif = { n: abs(a.n * b.d - b.n * a.d), d: a.d * b.d };
  if (dif.n * b.d * 10n <= abs(b.n) * dif.d) return true;
  const limpio = texto.replace(/[\s\u2212-]/g, '');
  if (!/^\d+(,\d+)?$/.test(limpio)) return false;
  const [ent, dec] = limpio.split(',');
  const ceros = /0*$/.exec(ent)[0].length;
  const paso = dec ? fraccion(1n, 10n ** BigInt(dec.length)) : fraccion(10n ** BigInt(ceros === ent.length ? 0 : ceros));
  return dif.n * paso.d * 2n <= paso.n * dif.d;
}

/**
 * Comprueba las relaciones de una expresión con «=», «<», «>» o «≈» (admite cadenas: a = b = c, 1/4 < 1/2 < 3/4).
 * «π» solo se admite junto a un «≈».
 * @returns {{estado: 'sin-igualdad'|'cuadra'|'no-cuadra'|'no-evaluable', detalle?: string}}
 */
export function comprobarIgualdad(texto) {
  const partes = texto.split(/[=<>≈]/);
  if (partes.length < 2) return { estado: 'sin-igualdad' };
  const signos = texto.match(/[=<>≈]/g);
  let valores;
  try {
    valores = partes.map((p) => evaluar(p, { decimales: true, pi: signos.includes('≈') }));
  } catch (e) {
    if (e instanceof ErrorOperacion) return { estado: 'no-evaluable', detalle: e.message };
    throw e;
  }
  for (let i = 1; i < valores.length; i++) {
    const [a, b, signo] = [valores[i - 1], valores[i], signos[i - 1]];
    const dif = a.n * b.d - b.n * a.d;
    const bien = signo === '=' ? dif === 0n : signo === '<' ? dif < 0n : signo === '>' ? dif > 0n : aproximados(a, b, partes[i]);
    if (!bien) {
      const izquierda = `${partes[i - 1].trim()} da ${aTexto(a)}`;
      return { estado: 'no-cuadra', detalle: signo === '=' ? `${izquierda}, no ${partes[i].trim()}` : `${izquierda}, que no es ${signo} ${aTexto(b)}` };
    }
  }
  return { estado: 'cuadra' };
}
