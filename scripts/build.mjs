// Builds the web version with Expo's usage reporting switched off.
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

export function buildCommand(env = process.env) {
  const cli = createRequire(import.meta.url).resolve('expo/bin/cli');
  return { args: [cli, 'export', '--platform', 'web'], env: { ...env, EXPO_NO_TELEMETRY: '1' } };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { args, env } = buildCommand();
  const cwd = fileURLToPath(new URL('..', import.meta.url));
  process.exit(spawnSync(process.execPath, args, { cwd, env, stdio: 'inherit' }).status ?? 1);
}
