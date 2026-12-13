const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const repoRoot = path.join(__dirname, '../..');
const cli = path.join(repoRoot, 'src/index.js');
const sourceAssets = path.join(repoRoot, 'tests/assets');
const originalCwd = process.cwd();
const originalEnv = { ...process.env };
const originalArgv = [...process.argv];

let fixtureRoot;

const defaultConfig = {
    entry: { app: ['./scripts/app.js'] },
    sourceMaps: true,
    assetsPath: '/assets/',
    rootToThemePath: '/theme/',
    scssSettingsFolder: '01-settings/',
};

// yarn/npm expose package.json "config" as env vars, which would
// otherwise point config.js at the repository's own tests/ fixture.
function cleanEnv(extra = {}) {
    const env = { ...process.env, NO_UPDATE_NOTIFIER: '1', ...extra };
    for (const key of Object.keys(env)) {
        if (key.startsWith('npm_package_config_')) delete env[key];
    }
    return env;
}

function reset() {
    jest.resetModules();
    fixtureRoot = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'basebuilder-test-')));
    process.chdir(fixtureRoot);
    process.env = cleanEnv();
    delete global.watch;
}

function cleanup() {
    process.chdir(originalCwd);
    process.env = { ...originalEnv };
    process.argv = [...originalArgv];
    delete global.watch;
    if (fixtureRoot) fs.rmSync(fixtureRoot, { recursive: true, force: true });
    fixtureRoot = undefined;
}

function root() {
    return fixtureRoot;
}

function writeConfig(overrides = {}, location = 'assets/config.json') {
    const target = path.join(fixtureRoot, location);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    const config = { ...defaultConfig, ...overrides };
    for (const [key, value] of Object.entries(config)) {
        if (value === undefined) delete config[key];
    }
    fs.writeFileSync(target, JSON.stringify(config));
    return target;
}

// Copies the shipped sample assets into the fixture and links the
// repository's node_modules so webpack can resolve loaders and bootstrap.
function createProject(overrides = {}) {
    fs.cpSync(sourceAssets, path.join(fixtureRoot, 'assets'), {
        recursive: true,
        filter: source => path.basename(source) !== 'config.json',
    });
    fs.symlinkSync(path.join(repoRoot, 'node_modules'), path.join(fixtureRoot, 'node_modules'), 'dir');
    writeConfig(overrides);
    return fixtureRoot;
}

const clean = text => text.replace(/\x1b\[[0-9;]*m/g, '');

function runCli(args, { cwd = fixtureRoot, env = {}, timeout = 90000 } = {}) {
    const result = spawnSync(process.execPath, [cli, ...args], {
        cwd,
        env: cleanEnv(env),
        encoding: 'utf8',
        timeout,
    });
    expect(result.error).toBeUndefined();
    expect(result.signal).toBeNull();
    return { ...result, stdout: clean(result.stdout), stderr: clean(result.stderr) };
}

// Loads a fresh copy of a module from the repository (jest.resetModules runs before each test).
function load(relativePath) {
    return require(path.join(repoRoot, relativePath));
}

class ExitSignal extends Error {
    constructor(code) {
        super(`process.exit(${code})`);
        this.code = code;
    }
}

function trapExit() {
    jest.spyOn(process, 'exit').mockImplementation(code => {
        throw new ExitSignal(code);
    });
    return jest.spyOn(console, 'error').mockImplementation(() => {});
}

module.exports = { reset, cleanup, root, writeConfig, createProject, runCli, load, trapExit, ExitSignal, repoRoot };
