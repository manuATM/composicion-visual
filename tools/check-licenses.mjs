/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import { execSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

// licencias que valen en todo
const ALLOWED = new Set([
  'MIT',
  'ISC',
  'Apache-2.0',
  'BSD',
  'BSD-2-Clause',
  'BSD-3-Clause',
  '0BSD',
  'BlueOak-1.0.0',
  'CC0-1.0',
  'Python-2.0',
]);

// CC-BY-4.0 solo vale para paquetes que son datos, no código
export const DATA_PACKAGES = new Set(['caniuse-lite']);

/**
 * Dice si una licencia (o expresión SPDX sencilla) pasa la regla.
 * @param {string} license
 * @param {{ name: string, prod: boolean }} ctx
 * @returns {boolean}
 */
export function isAllowed(license, ctx) {
  const expr = license.trim().replace(/^\((.*)\)$/, '$1');
  // OR: basta con que valga una opción
  const options = expr.split(/\s+OR\s+/);
  return options.some((option) =>
    // AND: tienen que valer todas
    option
      .replace(/[()]/g, '')
      .split(/\s+AND\s+/)
      .every((id) => isSingleAllowed(id.trim(), ctx)),
  );
}

/** @param {string} id @param {{ name: string, prod: boolean }} ctx */
function isSingleAllowed(id, ctx) {
  if (ALLOWED.has(id)) return true;
  if (id === 'CC-BY-4.0') return DATA_PACKAGES.has(ctx.name);
  // MPL solo en herramientas de desarrollo o construcción, nunca en lo que va al bundle
  if (id === 'MPL-2.0') return !ctx.prod;
  return false;
}

/** @param {string} cmd */
function list(cmd) {
  /** @type {Record<string, { name: string, versions: string[] }[]>} */
  const byLicense = JSON.parse(execSync(cmd, { encoding: 'utf8', maxBuffer: 1 << 28 }));
  return Object.entries(byLicense).flatMap(([license, pkgs]) =>
    pkgs.flatMap((p) => p.versions.map((version) => ({ license, name: p.name, version }))),
  );
}

/** @returns {string[]} los paquetes que incumplen la regla */
export function findViolations() {
  // -r para que cuente también lo que declaran las apps y los paquetes, no solo la raíz
  const prod = new Set(
    list('pnpm -r licenses list --prod --json').map((p) => `${p.name}@${p.version}`),
  );
  // si no sale nada, el comando no está viendo el workspace y la regla de MPL no vale
  if (prod.size === 0) throw new Error('pnpm no devuelve dependencias de producción');
  return list('pnpm -r licenses list --json')
    .filter(
      (p) => !isAllowed(p.license, { name: p.name, prod: prod.has(`${p.name}@${p.version}`) }),
    )
    .map((p) => `${p.name}@${p.version}: ${p.license}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const bad = findViolations();
  if (bad.length > 0) {
    console.error('Licencias fuera de la regla (CLAUDE.md):');
    for (const line of bad) console.error(`  ${line}`);
    process.exit(1);
  }
  console.log('Licencias de Node: todas dentro de la regla.');
}
