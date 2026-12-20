import { createHash } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [command, task, ...args] = process.argv.slice(2);
if (!command) {
    console.error('Usage: yarn agent:check <command> [arguments...]');
    process.exit(1);
}

const directory = join(tmpdir(), 'opencode');
mkdirSync(directory, { recursive: true });
const name = [command, task].filter(Boolean).join('-').replace(/[^a-z0-9_-]/gi, '-').slice(0, 64);
const suffix = args.length ? '-' + createHash('sha256').update(JSON.stringify(args)).digest('hex').slice(0, 10) : '';
console.log(join(directory, `machine-ward-${name}${suffix}.log`));
