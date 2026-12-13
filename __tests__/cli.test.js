const { version } = require('../package.json');
const { runCli } = require('./support/harness');

test('--version prints the package version', () => {
    const result = runCli(['--version']);
    expect(result.status).toBe(0);
    expect(result.stdout.trim()).toBe(version);
});

test.each([['--help'], ['-h']])('%s lists the available commands', flag => {
    const result = runCli([flag]);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('Usage: Basebuilder');
    expect(result.stdout).toMatch(/development\s+Build assets once for development/);
    expect(result.stdout).toMatch(/production\s+Build assets optimized for production/);
    expect(result.stdout).toMatch(/watch\s+Serve assets and proxy website with browsersync/);
});

test.each(['development', 'production'])('%s --help does not start a build', command => {
    const result = runCli([command, '--help']);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain(`Usage: Basebuilder ${command}`);
    expect(result.stdout).not.toContain('Running Basebuilder');
});

test('rejects unknown options', () => {
    const result = runCli(['--unknown']);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("unknown option '--unknown'");
});
