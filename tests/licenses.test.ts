/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import { describe, expect, test } from 'vitest';
import { isAllowed } from '../tools/check-licenses.mjs';

const dev = { name: 'algo', prod: false };
const prod = { name: 'algo', prod: true };

describe('regla de licencias', () => {
  test.each([
    'MIT',
    'BSD-3-Clause',
    'Apache-2.0',
    'ISC',
    '0BSD',
    'BlueOak-1.0.0',
    'CC0-1.0',
    'Python-2.0',
  ])('%s vale en todo', (license) => {
    expect(isAllowed(license, prod)).toBe(true);
    expect(isAllowed(license, dev)).toBe(true);
  });

  test('MPL-2.0 solo vale fuera del bundle', () => {
    expect(isAllowed('MPL-2.0', dev)).toBe(true);
    expect(isAllowed('MPL-2.0', prod)).toBe(false);
  });

  test('CC-BY-4.0 solo vale para paquetes de datos', () => {
    expect(isAllowed('CC-BY-4.0', { name: 'caniuse-lite', prod: false })).toBe(true);
    expect(isAllowed('CC-BY-4.0', dev)).toBe(false);
  });

  test.each(['GPL-3.0', 'AGPL-3.0', 'LGPL-3.0', 'UNLICENSED', 'SEE LICENSE IN x'])(
    '%s se rechaza',
    (license) => {
      expect(isAllowed(license, dev)).toBe(false);
    },
  );

  test('las expresiones OR y AND se evalúan', () => {
    expect(isAllowed('(MIT OR GPL-3.0)', prod)).toBe(true);
    expect(isAllowed('MIT AND GPL-3.0', prod)).toBe(false);
    expect(isAllowed('MIT AND CC0-1.0', prod)).toBe(true);
    expect(isAllowed('MIT OR Apache-2.0', prod)).toBe(true);
  });
});
