// Synthetic evaluation fixture.
export function isReported(documentNumber, register) {
  return register.has(documentNumber);
}
