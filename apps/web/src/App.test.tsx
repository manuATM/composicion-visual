/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { APP_TITLE, App } from './App';

test('la página principal muestra el título', () => {
  const html = renderToStaticMarkup(<App />);
  expect(APP_TITLE).toBe('Composición visual');
  expect(html).toContain('<h1>Composición visual</h1>');
});
