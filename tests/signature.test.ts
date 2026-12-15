/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

// archivos de código y de configuración que admiten comentarios
const WITH_HEADER = /\.(ts|tsx|js|mjs|css|html|py|toml|yml)$|(^|\/)\.(gitignore|gitattributes)$/;
// los YAML del estándar son datos; los locks los genera la herramienta
const SKIP = /^(standard\/|pnpm-lock\.yaml|uv\.lock)/;

const norm = (text: string) =>
  text
    .replace(/\r\n/g, '\n')
    .replace(/^#( |$)/gm, '')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n');

const signature = norm(readFileSync('assets/firma-mha.txt', 'utf8')).trim();

const files = execSync('git ls-files --cached --others --exclude-standard', { encoding: 'utf8' })
  .split('\n')
  .filter((f) => f && WITH_HEADER.test(f) && !SKIP.test(f));

test('hay archivos de código que revisar', () => {
  expect(files.length).toBeGreaterThan(10);
});

test.each(files)('%s lleva el logo y la firma', (file) => {
  const head = norm(readFileSync(file, 'utf8')).slice(0, signature.length + 200);
  expect(head).toContain(signature);
});
