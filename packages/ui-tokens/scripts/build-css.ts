import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildTokensCss } from '../src/css';

const outputPath = join(dirname(fileURLToPath(import.meta.url)), '..', 'css', 'tokens.css');
mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, buildTokensCss());
