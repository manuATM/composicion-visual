/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

// mide navegador frente a WAV en los 16 casos (ADR 0002); tarda, así que solo con COMPARE=1

test.skip(!process.env.COMPARE, 'solo con COMPARE=1');

test('compara spessasynth_lib con spessasynth_core en los 16 casos', async ({ page }) => {
  test.setTimeout(600_000);
  await page.goto('/golden.html');
  await page.getByRole('button', { name: 'Comparar los 16 casos' }).click();
  await expect(page.getByTestId('compare-table').locator('tbody tr')).toHaveCount(16, {
    timeout: 600_000,
  });
  const results = (await page.evaluate(
    () => (globalThis as unknown as { __compare: unknown }).__compare,
  )) as {
    name: string;
    maxDiffBlock: number;
    shiftMaxMs: number;
    coreHash: string;
  }[];
  mkdirSync('standard/golden/wav', { recursive: true });
  writeFileSync('standard/golden/wav/compare.json', `${JSON.stringify(results, null, 2)}\n`);
  for (const r of results) {
    // mismo motor: quitado el reparto por bloques, la señal es la misma
    expect(r.maxDiffBlock, r.name).toBeLessThan(1e-4);
    expect(r.shiftMaxMs, r.name).toBeLessThanOrEqual(2.91);
  }
  // y core en el navegador da el mismo WAV que en Node (si antes se ha hecho pnpm golden:wav)
  const hashesPath = 'standard/golden/wav/hashes.json';
  if (existsSync(hashesPath)) {
    const node = JSON.parse(readFileSync(hashesPath, 'utf8')) as Record<string, string>;
    for (const r of results) expect(r.coreHash, r.name).toBe(node[r.name]);
  }
});
