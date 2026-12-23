import { describe, expect, it } from 'vitest';
import { aTexto, comprobarIgualdad, ErrorOperacion, evaluar } from '../lib/operaciones.mjs';

const calcula = (t, o) => aTexto(evaluar(t, { decimales: true, ...o }));

describe('evaluar', () => {
  it('respeta la precedencia y los paréntesis', () => {
    expect(calcula('2 + 3 × 4')).toBe('14');
    expect(calcula('(2 + 3) × 4')).toBe('20');
    expect(calcula('20 : 4 : 5')).toBe('1');
  });

  it('acepta el signo menos tipográfico y los espacios', () => {
    expect(calcula(' 42 − 17 ')).toBe('25');
    expect(calcula('42-17')).toBe('25');
  });

  it('calcula con decimales exactos', () => {
    expect(calcula('1,5 + 2,5')).toBe('4');
    expect(calcula('7 : 2')).toBe('3,5');
    expect(calcula('0,1 + 0,2')).toBe('0,3');
  });

  it('con soloEnteros rechaza una división no exacta', () => {
    expect(() => evaluar('7 : 2', { soloEnteros: true })).toThrow(/no exacta/);
    expect(calcula('12 : 4', { soloEnteros: true })).toBe('3');
  });

  it('sin decimales rechaza la coma', () => {
    expect(() => evaluar('1,5 + 1')).toThrow(ErrorOperacion);
  });

  it.each(['', '2 +', '(1 + 2', '1 + 2)', '3 4', '2 × × 3', '5 : 0', 'abc', '2 ** 3', '1 + eval(1)'])('rechaza «%s»', (t) => {
    expect(() => evaluar(t, { decimales: true })).toThrow(ErrorOperacion);
  });
});

describe('lo que se escribe en el 3.er ciclo', () => {
  it.each([
    ['3/4 + 1/4', '1'],
    ['1/2 + 1/4', '0,75'],
    ['2 × 3/4', '1,5'],
    ['12 : 3/4', '16'], // la fracción ata más que «:»
    ['25 % × 80', '20'],
    ['100% - 25%', '0,75'],
    ['5²', '25'],
    ['2 × 3²', '18'],
    ['(2 + 1)³', '27'],
    ['10⁶', '1000000'],
    ['1 250 000 + 1', '1250001'],
    ['12\u00a0500,5 × 2', '25001'],
    ['−3', '-3'],
    ['−3 + 5', '2'],
    ['2 × (−3 + 5)', '4'],
  ])('%s = %s', (t, r) => expect(calcula(t)).toBe(r));

  it.each(['3/0', '1/2/3', '1,5/2', '(1 + 2)/3', '3/', '/4', '2 + −3', '10⁹⁹', '% 5', '12 50', 'π × 2'])('rechaza «%s»', (t) => {
    expect(() => evaluar(t, { decimales: true })).toThrow(ErrorOperacion);
  });

  it.each(['3/4', '25%', '5²'])('sin decimales, tampoco «%s»', (t) => {
    expect(() => evaluar(t, { soloEnteros: true })).toThrow(ErrorOperacion);
  });
});

describe('comprobarIgualdad', () => {
  it('comparaciones y redondeos', () => {
    expect(comprobarIgualdad('1/4 < 1/2 < 3/4').estado).toBe('cuadra');
    expect(comprobarIgualdad('−3 > 2').estado).toBe('no-cuadra');
    expect(comprobarIgualdad('6/8 = 3/4 > 1/2').estado).toBe('cuadra');
    expect(comprobarIgualdad('25 % = 25/100 = 0,25').estado).toBe('cuadra');
    expect(comprobarIgualdad('2,4 ≈ 2').estado).toBe('cuadra');
    expect(comprobarIgualdad('1580 ≈ 2000').estado).toBe('cuadra');
    expect(comprobarIgualdad('2,6 ≈ 2').estado).toBe('no-cuadra');
    expect(comprobarIgualdad('49 × 21 ≈ 50 × 20').estado).toBe('cuadra');
    expect(comprobarIgualdad('49 × 21 ≈ 50 × 30').estado).toBe('no-cuadra');
    expect(comprobarIgualdad('π × 10 ≈ 31,4').estado).toBe('cuadra');
    expect(comprobarIgualdad('π × 10 = 31,4').estado).toBe('no-evaluable');
  });

  it('cuadra, no cuadra y cadenas', () => {
    expect(comprobarIgualdad('42 − 17 = 25').estado).toBe('cuadra');
    expect(comprobarIgualdad('42 − 17 = 24').estado).toBe('no-cuadra');
    expect(comprobarIgualdad('2 + 3 = 5 = 10 : 2').estado).toBe('cuadra');
    expect(comprobarIgualdad('2 + 3 = 5 = 6').estado).toBe('no-cuadra');
  });

  it('sin igual no hay nada que comprobar', () => {
    expect(comprobarIgualdad('23 − 8').estado).toBe('sin-igualdad');
  });

  it('lo que no es una operación no se puede comprobar', () => {
    expect(comprobarIgualdad('3 m + 2 m = 5 m').estado).toBe('no-evaluable');
  });
});
