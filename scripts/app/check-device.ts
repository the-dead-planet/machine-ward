import { spawnSync } from 'node:child_process';

const serial = process.argv[2];
if (!serial || !/^[a-zA-Z0-9][a-zA-Z0-9._:-]*$/.test(serial)) {
    console.error('Provide a serial from yarn devices:mobile.');
    process.exit(1);
}

// Check the selected target before starting an expensive Android build.
const result = spawnSync('adb', ['-s', serial, 'get-state'], {
    encoding: 'utf8',
});
if (result.stderr?.includes('unauthorized') || result.stdout?.trim() === 'unauthorized') {
    console.error(`Device ${serial} is unauthorized. Unlock the phone and allow USB debugging for this computer. Reconnect USB if the prompt is missing.`);
    process.exit(1);
}
if (result.status !== 0 || result.stdout.trim() !== 'device') {
    console.error(result.error?.message || result.stderr.trim() || `Device ${serial} is not ready.`);
    process.exit(1);
}
