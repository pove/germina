import { partirMarcado, partirOperacion } from '../nucleo/marcado';

/** Una fracción, con la barra en horizontal. La «/» sigue en el texto, para quien escucha o copia. */
function Fraccion({ numerador, denominador }: { numerador: string; denominador: string }) {
  return (
    <span class="fraccion">
      <span>{numerador}</span>
      <span class="fraccion-barra">/</span>
      <span class="fraccion-denominador">{denominador}</span>
    </span>
  );
}

/** Un texto de contenido: lo que va entre {{…}} se pinta aislado de izquierda a derecha (operaciones en árabe). */
export function Marcado({ texto }: { texto: string }) {
  return (
    <>
      {partirMarcado(texto).map((s, i) =>
        s.tipo === 'operacion' ? (
          <bdi key={i} dir="ltr">
            {partirOperacion(s.valor).map((t, j) => (t.tipo === 'fraccion' ? <Fraccion key={j} {...t} /> : t.valor))}
          </bdi>
        ) : (
          s.valor
        ),
      )}
    </>
  );
}
