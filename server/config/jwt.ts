// El secreto firma los JWT de sesión. Si alguien lo conoce, puede fabricar sesiones válidas:
// vive solo en variables de entorno y tiene que ser largo (especificación, sección 11.2).
const LARGO_MINIMO = 32;

export function obtenerSecretoJwt(): string {
  const secreto = process.env.JWT_SECRETO;
  if (!secreto || secreto.length < LARGO_MINIMO) {
    throw new Error(`JWT_SECRETO falta o tiene menos de ${LARGO_MINIMO} caracteres.`);
  }
  return secreto;
}
