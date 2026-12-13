export const exampleSignal = '00111010';

export function countSignal(samples = exampleSignal) {
  return {
    high: samples.match(/1/g)?.length ?? 0,
    edges: samples.match(/1+/g)?.length ?? 0,
  };
}
