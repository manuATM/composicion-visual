/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import { expect, test } from '@playwright/test';

test('la página tiene el título «Composición visual»', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Composición visual');
  await expect(page.getByRole('heading', { name: 'Composición visual' })).toBeVisible();
});
