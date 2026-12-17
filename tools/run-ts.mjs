/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import { createServer, createServerModuleRunner } from 'vite';

// ejecuto un módulo TS del monorepo con Vite, para que funcionen los imports ?raw del motor
// uso: node tools/run-ts.mjs <módulo> <función>

const [modulePath, fnName] = process.argv.slice(2);
if (!modulePath || !fnName) throw new Error('uso: node tools/run-ts.mjs <módulo> <función>');
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  logLevel: 'error',
});
try {
  const runner = createServerModuleRunner(server.environments.ssr, { hmr: false });
  const mod = await runner.import(modulePath);
  const result = await mod[fnName]();
  if (result !== undefined) console.log(result);
} finally {
  await server.close();
}
