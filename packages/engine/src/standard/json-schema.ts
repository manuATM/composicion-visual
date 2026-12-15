/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import { z } from 'zod';
import { overlaySchema, standardSchema } from './schema';

// las comprobaciones entre bloques (superRefine) no caben en JSON Schema: esas solo las hace zod
export function standardJsonSchema() {
  return z.toJSONSchema(standardSchema, { io: 'input' });
}

export function overlayJsonSchema() {
  return z.toJSONSchema(overlaySchema, { io: 'input' });
}
