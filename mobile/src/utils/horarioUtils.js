export function formatarHorario(valor) {

  const numeros = String(valor ?? '')
    .replace(/\D/g, '')
    .slice(0, 4);

  if (numeros.length <= 2) {
    return numeros;
  }

  return (
    numeros.slice(0, 2) +
    ':' +
    numeros.slice(2)
  );

}


export function horarioValido(valor) {

  return /^([01]\d|2[0-3]):[0-5]\d$/.test(valor);

}