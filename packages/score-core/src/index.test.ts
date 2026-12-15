/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import { expect, test } from 'vitest';
import { PACKAGE_NAME } from './index';

test('el paquete se llama como toca', () => {
  expect(PACKAGE_NAME).toBe('@cv/score-core');
});
