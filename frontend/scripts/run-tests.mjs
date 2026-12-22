// Zero-dependency TypeScript test runner using local tsc + Node's built-in node:test
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDir = path.resolve(__dirname, '..');
const tscBin = path.join(frontendDir, 'node_modules', 'typescript', 'bin', 'tsc');
const testEntry = path.join(frontendDir, 'src', 'audio', 'audioEngine.test.ts');
const uiTestEntry = path.join(frontendDir, 'src', 'components', 'uiComponents.test.tsx');
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sa11-tests-'));

try {
  // 1. Compile TypeScript test entrypoints and their imported modules to CommonJS in tmpDir
  const compile = spawnSync(
    process.execPath,
    [
      '--preserve-symlinks',
      '--preserve-symlinks-main',
      tscBin,
      testEntry,
      uiTestEntry,
      '--outDir',
      tmpDir,
      '--module',
      'commonjs',
      '--moduleResolution',
      'node',
      '--target',
      'ES2022',
      '--jsx',
      'react-jsx',
      '--esModuleInterop',
      '--skipLibCheck',
      '--strict',
    ],
    { encoding: 'utf8' }
  );

  if (compile.status !== 0) {
    console.error('TypeScript test compilation failed:');
    console.error(compile.stdout || compile.stderr);
    process.exit(compile.status ?? 1);
  }

  // 2. Write a tiny node:test driver script inside tmpDir and execute it with node --test
  const compiledTestPath = path.join(tmpDir, 'audio', 'audioEngine.test.js');
  const compiledUiTestPath = path.join(tmpDir, 'components', 'uiComponents.test.js');
  const driverPath = path.join(tmpDir, 'driver.test.cjs');
  const driverSource = `
const test = require('node:test');
const { AUDIO_ENGINE_TEST_CASES } = require(${JSON.stringify(compiledTestPath)});
const { UI_COMPONENT_TEST_CASES } = require(${JSON.stringify(compiledUiTestPath)});

for (const tc of [...AUDIO_ENGINE_TEST_CASES, ...UI_COMPONENT_TEST_CASES]) {
  test(tc.name, async () => {
    await tc.run();
  });
}
`;
  fs.writeFileSync(driverPath, driverSource, 'utf8');

  const run = spawnSync(
    process.execPath,
    ['--preserve-symlinks', '--preserve-symlinks-main', '--test', driverPath],
    {
      stdio: 'inherit',
      env: {
        ...process.env,
        NODE_PATH: path.join(frontendDir, 'node_modules'),
      },
    }
  );

  process.exit(run.status ?? 1);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
