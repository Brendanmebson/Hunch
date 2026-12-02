import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildNativeCss, buildTailwindNativeModule, buildTokensCss } from '../src/css';

const cssDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'css');
mkdirSync(cssDir, { recursive: true });
writeFileSync(join(cssDir, 'tokens.css'), buildTokensCss());
writeFileSync(join(cssDir, 'native.css'), buildNativeCss());
writeFileSync(join(cssDir, 'tailwind-native.cjs'), buildTailwindNativeModule());
