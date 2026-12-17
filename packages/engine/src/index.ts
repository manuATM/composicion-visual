/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

export const PACKAGE_NAME = '@cv/engine';

export * from './color/lab';
export { designToScore } from './engine/designToScore';
export { GOLDEN, type GoldenCase } from './engine/golden';
export type * from './engine/score';
export type * from './model/project';
export { StandardError } from './standard/errors';
export { overlayJsonSchema, standardJsonSchema } from './standard/json-schema';
export {
  type DeepReadonly,
  loadStandard,
  parseOverlayFile,
  parseStandard,
  parseStandardFile,
  type Standard,
  type StandardName,
} from './standard/load';
export type { Rule, RuleFn } from './standard/schema';
export { FN_TYPES, LEVELS } from './standard/schema';
