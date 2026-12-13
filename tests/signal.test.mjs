import assert from 'node:assert/strict';
import test from 'node:test';

import { countSignal, exampleSignal } from '../src/lib/signal.mjs';

test('o exemplo registra duas bordas de subida em quatro leituras altas', () => {
  assert.deepEqual(countSignal(exampleSignal), { high: 4, edges: 2 });
});

test('cada sequência contínua de leituras altas conta uma vez, com sinal inicial baixo', () => {
  for (const [samples, high, edges] of [
    ['00000000', 0, 0],
    ['11111111', 8, 1],
    ['10101010', 4, 4],
    ['01010101', 4, 4],
    ['00000001', 1, 1],
    ['00111110', 5, 1],
  ])
    assert.deepEqual(countSignal(samples), { high, edges }, samples);
});
