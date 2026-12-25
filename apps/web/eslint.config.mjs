import { FlatCompat } from '@eslint/eslintrc';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import noHardcodedUiString from './eslint-rules/no-hardcoded-ui-string.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const compat = new FlatCompat({ baseDirectory: __dirname });

export default [
  ...compat.extends('next/core-web-vitals'),
  {
    ignores: ['.next/**', 'node_modules/**', 'storybook-static/**', 'src/stories/**'],
  },
  {
    files: ['src/app/**/*.tsx', 'src/components/**/*.tsx'],
    plugins: {
      urjasutra: {
        rules: { 'no-hardcoded-ui-string': noHardcodedUiString },
      },
    },
    rules: {
      'urjasutra/no-hardcoded-ui-string': 'warn',
    },
  },
];
