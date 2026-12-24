import { describe, expect, it } from 'vitest';
import catalogoJson from '../../config/catalogo.json';
import { datosVacios } from './almacen';
import { aplicarCambio, hayCambioDeAno, pendientes } from './cambio-de-curso';
import { cursoSiguiente, cursosActivos, esCursoActivo, nombreDeArea, type Catalogo } from './catalogo';
import type { Datos } from './tipos';

const catalogo = catalogoJson as Catalogo;
const c1 = { ciclo: 1, area: 'matematicas', curso: 1 };
const c2 = { ciclo: 1, area: 'matematicas', curso: 2 };
const c3 = { ciclo: 2, area: 'matematicas', curso: 3 };
const c4 = { ciclo: 2, area: 'matematicas', curso: 4 };
const c5 = { ciclo: 3, area: 'matematicas', curso: 5 };
const c6 = { ciclo: 3, area: 'matematicas', curso: 6 };
const datos = (cursos: string[], activo: string | null, ano: number | null): Datos => ({ ...datosVacios(), cursos, cursoActivo: activo, ultimoAnoCurso: ano });

describe('catálogo', () => {
  it('están activos los tres ciclos de Matemáticas: de 1.º a 6.º', () => {
    expect(cursosActivos(catalogo)).toEqual([c1, c2, c3, c4, c5, c6]);
    expect(esCursoActivo(c1, catalogo)).toBe(true);
    expect(esCursoActivo(c3, catalogo)).toBe(true);
    expect(esCursoActivo({ ciclo: 2, area: 'matematicas', curso: 1 }, catalogo)).toBe(false);
    expect(esCursoActivo(c5, catalogo)).toBe(true);
    expect(esCursoActivo({ ciclo: 3, area: 'matematicas', curso: 4 }, catalogo)).toBe(false);
    expect(esCursoActivo({ ciclo: 2, area: 'lectura', curso: 3 }, catalogo)).toBe(false);
    expect(esCursoActivo({ ciclo: 2, area: 'matematicas', curso: 5 }, catalogo)).toBe(false);
  });

  it('nombres de área', () => {
    expect(nombreDeArea('matematicas', 'ar', catalogo)).toBe('الرياضيات');
    expect(nombreDeArea('matematicas', 'en', catalogo)).toBe('Maths');
    expect(nombreDeArea('desconocida', 'es', catalogo)).toBe('desconocida');
  });

  it('el curso siguiente, dentro del ciclo o en el siguiente si el área está activa', () => {
    expect(cursoSiguiente(c1, catalogo)).toEqual(c2);
    expect(cursoSiguiente(c2, catalogo)).toEqual(c3);
    expect(cursoSiguiente(c3, catalogo)).toEqual(c4);
    expect(cursoSiguiente(c4, catalogo)).toEqual(c5);
    expect(cursoSiguiente(c5, catalogo)).toEqual(c6);
    expect(cursoSiguiente(c6, catalogo)).toBeNull(); // termina la Primaria
    expect(cursoSiguiente({ ciclo: 9, area: 'matematicas', curso: 3 }, catalogo)).toBeNull();
    expect(cursoSiguiente({ ciclo: 1, area: 'matematicas', curso: 3 }, catalogo)).toBeNull(); // 3.º no es del 1.er ciclo
    expect(cursoSiguiente({ ciclo: 1, area: 'lectura', curso: 2 }, catalogo)).toBeNull(); // área no activa en el 2.º ciclo
  });

  it('con un catálogo de un solo ciclo, 2.º termina', () => {
    const soloUno: Catalogo = { ...catalogo, ciclos: catalogo.ciclos.map((c) => (c.ciclo === 2 ? { ...c, areasActivas: [] } : c)) };
    expect(cursoSiguiente(c2, soloUno)).toBeNull();
  });
});

describe('cambio de año de curso', () => {
  it('solo pregunta cuando el año de curso es posterior al último', () => {
    expect(hayCambioDeAno(datos(['2/matematicas/3'], '2/matematicas/3', 2026), 2027)).toBe(true);
    expect(hayCambioDeAno(datos(['2/matematicas/3'], '2/matematicas/3', 2026), 2026)).toBe(false);
    expect(hayCambioDeAno(datos(['2/matematicas/3'], '2/matematicas/3', null), 2027)).toBe(false);
    expect(hayCambioDeAno(datos([], null, 2026), 2027)).toBe(false);
  });

  it('una pregunta por curso guardado, con su siguiente', () => {
    expect(pendientes(datos(['2/matematicas/3', '3/matematicas/6', 'basura'], null, 2026), catalogo)).toEqual([
      { curso: c3, siguiente: c4 },
      { curso: c6, siguiente: null },
    ]);
  });

  it('3.º pasa a 4.º y el curso activo lo sigue', () => {
    const d = datos(['2/matematicas/3'], '2/matematicas/3', 2026);
    const r = aplicarCambio(d, pendientes(d, catalogo), new Set(['2/matematicas/3']), 2027);
    expect(r.cursos).toEqual(['2/matematicas/4']);
    expect(r.cursoActivo).toBe('2/matematicas/4');
    expect(r.ultimoAnoCurso).toBe(2027);
  });

  it('3.º que no pasa se queda como estaba', () => {
    const d = datos(['2/matematicas/3'], '2/matematicas/3', 2026);
    const r = aplicarCambio(d, pendientes(d, catalogo), new Set(), 2027);
    expect(r.cursos).toEqual(['2/matematicas/3']);
    expect(r.cursoActivo).toBe('2/matematicas/3');
  });

  it('6.º termina la Primaria: sale de los cursos y no queda curso activo', () => {
    const d = datos(['3/matematicas/6'], '3/matematicas/6', 2026);
    const r = aplicarCambio(d, pendientes(d, catalogo), new Set(), 2027);
    expect(r.cursos).toEqual([]);
    expect(r.cursoActivo).toBeNull();
    expect(r.ultimoAnoCurso).toBe(2027);
  });

  it('hermanos: 5.º pasa a 6.º y 6.º termina; no se repite el 6.º', () => {
    const d = datos(['3/matematicas/5', '3/matematicas/6'], '3/matematicas/6', 2026);
    const r = aplicarCambio(d, pendientes(d, catalogo), new Set(['3/matematicas/5']), 2027);
    expect(r.cursos).toEqual(['3/matematicas/6']);
    expect(r.cursoActivo).toBe('3/matematicas/6');
  });

  it('hermanos: 3.º pasa a 4.º y 4.º no pasa a 5.º; no se repite el 4.º', () => {
    const d = datos(['2/matematicas/3', '2/matematicas/4'], '2/matematicas/4', 2026);
    const r = aplicarCambio(d, pendientes(d, catalogo), new Set(['2/matematicas/3']), 2027);
    expect(r.cursos).toEqual(['2/matematicas/4']);
    expect(r.cursoActivo).toBe('2/matematicas/4');
  });

  it('hermanos: si el activo era el 3.º que pasa, sigue activo (ahora 4.º)', () => {
    const d = datos(['2/matematicas/3', '2/matematicas/4'], '2/matematicas/3', 2026);
    const r = aplicarCambio(d, pendientes(d, catalogo), new Set(['2/matematicas/3']), 2027);
    expect(r.cursoActivo).toBe('2/matematicas/4');
  });

  it('2.º pasa a 3.º, que es del 2.º ciclo', () => {
    const d = datos(['1/matematicas/2'], '1/matematicas/2', 2026);
    expect(pendientes(d, catalogo)).toEqual([{ curso: c2, siguiente: c3 }]);
    const r = aplicarCambio(d, pendientes(d, catalogo), new Set(['1/matematicas/2']), 2027);
    expect(r.cursos).toEqual(['2/matematicas/3']);
    expect(r.cursoActivo).toBe('2/matematicas/3');
  });

  it('4.º pasa a 5.º, que es del 3.er ciclo', () => {
    const d = datos(['2/matematicas/4'], '2/matematicas/4', 2026);
    expect(pendientes(d, catalogo)).toEqual([{ curso: c4, siguiente: c5 }]);
    const r = aplicarCambio(d, pendientes(d, catalogo), new Set(['2/matematicas/4']), 2027);
    expect(r.cursos).toEqual(['3/matematicas/5']);
    expect(r.cursoActivo).toBe('3/matematicas/5');
  });

  it('hermanos de 2.º y 3.º que pasan: 3.º y 4.º, sin repetir', () => {
    const d = datos(['1/matematicas/2', '2/matematicas/3'], '1/matematicas/2', 2026);
    const r = aplicarCambio(d, pendientes(d, catalogo), new Set(['1/matematicas/2', '2/matematicas/3']), 2027);
    expect(r.cursos).toEqual(['2/matematicas/3', '2/matematicas/4']);
    expect(r.cursoActivo).toBe('2/matematicas/3');
  });

  it('el progreso del año anterior se conserva', () => {
    const d: Datos = { ...datos(['2/matematicas/3'], '2/matematicas/3', 2026), progreso: { '2026/2/matematicas/3': { s01: { hecho: ['reto'] } } } };
    const r = aplicarCambio(d, pendientes(d, catalogo), new Set(['2/matematicas/3']), 2027);
    expect(r.progreso).toEqual(d.progreso);
  });
});
