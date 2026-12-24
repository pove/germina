import { describe, expect, it } from 'vitest';
import { partirMarcado, partirOperacion, sinMarcado } from './marcado';

describe('partirMarcado', () => {
  it('un texto sin marcado es un solo trozo', () => {
    expect(partirMarcado('Hola')).toEqual([{ tipo: 'texto', valor: 'Hola' }]);
    expect(partirMarcado('')).toEqual([]);
  });

  it('separa las operaciones', () => {
    expect(partirMarcado('Escribid la resta: {{42 − 17 = 25}}.')).toEqual([
      { tipo: 'texto', valor: 'Escribid la resta: ' },
      { tipo: 'operacion', valor: '42 − 17 = 25' },
      { tipo: 'texto', valor: '.' },
    ]);
  });

  it('varias operaciones, también pegadas, al principio y al final', () => {
    expect(partirMarcado('{{3 × 4}}{{4 × 3}}')).toEqual([
      { tipo: 'operacion', valor: '3 × 4' },
      { tipo: 'operacion', valor: '4 × 3' },
    ]);
    expect(partirMarcado('{{1}} y {{2}}')).toEqual([
      { tipo: 'operacion', valor: '1' },
      { tipo: 'texto', valor: ' y ' },
      { tipo: 'operacion', valor: '2' },
    ]);
  });

  it('quita los espacios de dentro', () => {
    expect(partirMarcado('{{  2 + 2  }}')).toEqual([{ tipo: 'operacion', valor: '2 + 2' }]);
  });

  it.each([
    ['sin cerrar', 'a {{2 + 2'],
    ['un cierre suelto', 'a 2 + 2}} b'],
    ['vacío', 'a {{}} b'],
    ['solo espacios', 'a {{  }} b'],
    ['anidado', 'a {{ {{2}} }} b'],
  ])('lo roto se queda como texto (%s)', (_nombre, texto) => {
    expect(partirMarcado(texto).every((s) => s.tipo === 'texto' || s.valor === '2')).toBe(true);
    expect(sinMarcado(texto).replace(/\s+/g, ' ')).toContain('a');
  });

  it('lo que queda tras un «{{» roto sigue pudiendo traer operaciones', () => {
    expect(partirMarcado('a {{ y luego {{2 + 2}}')).toEqual([
      { tipo: 'texto', valor: 'a {{ y luego ' },
      { tipo: 'operacion', valor: '2 + 2' },
    ]);
  });

  it('el árabe y las cifras se respetan', () => {
    expect(partirMarcado('اكتبوا: {{42 − 17 = 25}}.')).toEqual([
      { tipo: 'texto', valor: 'اكتبوا: ' },
      { tipo: 'operacion', valor: '42 − 17 = 25' },
      { tipo: 'texto', valor: '.' },
    ]);
  });
});

describe('sinMarcado', () => {
  it('quita las llaves y deja la operación', () => {
    expect(sinMarcado('Es {{3 × 4}}.')).toBe('Es 3 × 4.');
  });
});

describe('partirOperacion', () => {
  it('sin fracciones, un solo trozo', () => {
    expect(partirOperacion('42 − 17 = 25')).toEqual([{ tipo: 'texto', valor: '42 − 17 = 25' }]);
  });

  it('separa las fracciones', () => {
    expect(partirOperacion('1/2 + 1/4 = 3/4')).toEqual([
      { tipo: 'fraccion', numerador: '1', denominador: '2' },
      { tipo: 'texto', valor: ' + ' },
      { tipo: 'fraccion', numerador: '1', denominador: '4' },
      { tipo: 'texto', valor: ' = ' },
      { tipo: 'fraccion', numerador: '3', denominador: '4' },
    ]);
  });

  it('los números grandes y los porcentajes no se cortan', () => {
    expect(partirOperacion('1 250 000 + 25 %')).toEqual([{ tipo: 'texto', valor: '1\u00a0250\u00a0000 + 25\u00a0%' }]);
    expect(partirOperacion('3 × 100')).toEqual([{ tipo: 'texto', valor: '3 × 100' }]);
  });

  it('las coordenadas no se cortan; las operaciones largas, sí', () => {
    expect(partirOperacion('(−4, −3)')).toEqual([{ tipo: 'texto', valor: '(−4,\u00a0−3)' }]);
    expect(partirOperacion('(0, 0)')).toEqual([{ tipo: 'texto', valor: '(0,\u00a00)' }]);
    expect(partirOperacion('(3 + 4) : 7 = 1')).toEqual([{ tipo: 'texto', valor: '(3 + 4) : 7 = 1' }]);
  });
});
