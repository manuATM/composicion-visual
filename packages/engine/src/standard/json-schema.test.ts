/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import { expect, test } from 'vitest';
import { overlayJsonSchema, standardJsonSchema } from './json-schema';

// si cambia el esquema: pnpm standard:schema
const asFile = (schema: object) => `${JSON.stringify(schema, null, 2)}\n`;

test('el JSON Schema del estándar está al día', async () => {
  await expect(asFile(standardJsonSchema())).toMatchFileSnapshot(
    '../../../../standard/standard.schema.json',
  );
});

test('el JSON Schema de los estándares que heredan está al día', async () => {
  await expect(asFile(overlayJsonSchema())).toMatchFileSnapshot(
    '../../../../standard/overlay.schema.json',
  );
});
