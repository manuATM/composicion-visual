/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import { existsSync } from 'node:fs';
import { expect, test } from '@playwright/test';

// la página de escucha: lista los 16 casos, suena sin errores y para

// sin SoundFont no suena; en el CI siempre está
test.skip(
  !process.env.CI && !existsSync('apps/web/public/soundfont/MuseScore_General.sf3'),
  'sin SoundFont (pnpm soundfont)',
);

test('golden.html lista los 16 casos, suena y para', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto('/golden.html');
  const cases = page.getByTestId('golden-case');
  await expect(cases).toHaveCount(16);
  await expect(cases.first().locator('.num')).toHaveText('1');
  await expect(cases.last().locator('.num')).toHaveText('13');

  const first = cases.first();
  await first.getByRole('button', { name: 'Escuchar' }).click();
  await expect(first.getByRole('button', { name: 'Sonando…' })).toBeVisible({ timeout: 60_000 });
  await expect(page.getByRole('status')).toHaveText('');
  await first.getByRole('button', { name: 'Parar' }).click();
  await expect(first.getByRole('button', { name: 'Escuchar' })).toBeVisible();
  expect(errors).toEqual([]);
});
