const fs = require('fs');
const path = require('path');
const { version } = require('../package.json');
const { root, createProject, writeConfig, runCli } = require('./support/harness');

jest.setTimeout(120000);

const read = file => fs.readFileSync(path.join(root(), file), 'utf8');
const exists = file => fs.existsSync(path.join(root(), file));
const manifest = () => JSON.parse(read('dist/manifest.json'));

describe('production build', () => {
    test('compiles the sample assets into hashed files with a manifest', () => {
        createProject();
        const result = runCli(['production']);

        expect(result.status).toBe(0);
        expect(result.stdout).toContain(`Running Basebuilder ${version}`);
        expect(result.stdout).toContain('Compiled successfully');
        expect(result.stdout).not.toContain('Compiled with warnings');
        expect(result.stdout).toContain('Total size:');

        const files = manifest();
        expect(files['app.js']).toMatch(/^scripts\/app\.[0-9a-f]+\.js$/);
        expect(files['app.css']).toMatch(/^styles\/app\.[0-9a-f]+\.css$/);
        expect(files['images/logo.svg']).toMatch(/^images\/logo\.[0-9a-f]+\.svg$/);
        for (const file of Object.values(files)) expect(exists(`dist/${file}`)).toBe(true);
    });

    test('minifies scripts and styles', () => {
        createProject();
        runCli(['production']);
        const { 'app.js': js, 'app.css': css } = manifest();

        expect(read(`dist/${js}`).split('\n').length).toBeLessThan(5);
        expect(read(`dist/${css}`)).not.toMatch(/\/\*[^!]/);
    });

    test('writes the dependency manifest and the colour palette', () => {
        createProject();
        runCli(['production']);

        const assetFile = fs.readdirSync(path.join(root(), 'dist/scripts')).find(file => file.endsWith('.asset.json'));
        expect(JSON.parse(read(`dist/scripts/${assetFile}`))).toHaveProperty('dependencies');

        const palette = JSON.parse(read('palette.json'));
        expect(JSON.stringify(palette)).toContain('#');
    });

    test('skipDependencyExtraction omits the asset file', () => {
        // Without externals jquery must be installed, so build a script that does not use it.
        createProject({ skipDependencyExtraction: true });
        fs.writeFileSync(path.join(root(), 'assets/scripts/app.js'), "import '../styles/app.scss';\nconsole.log('ready');\n");
        const result = runCli(['production']);
        expect(result.stdout).toContain('Compiled successfully');
        const files = fs.readdirSync(path.join(root(), 'dist/scripts'));
        expect(files.some(file => file.endsWith('.asset.json'))).toBe(false);
    });

    test('reports compile errors', () => {
        createProject();
        fs.appendFileSync(path.join(root(), 'assets/scripts/app.js'), "\nimport './does-not-exist';\n");
        const result = runCli(['production']);

        expect(result.stdout).toContain('Failed to compile build');
        expect(result.stdout).toContain('does-not-exist');
    });
});

describe('development build', () => {
    test('emits unhashed files', () => {
        createProject();
        const result = runCli(['development']);

        expect(result.status).toBe(0);
        expect(result.stdout).toContain('Compiled successfully');
        expect(result.stdout).toContain('Note that the development build is not optimized');
        expect(manifest()).toMatchObject({ 'app.js': 'scripts/app.js', 'app.css': 'styles/app.css' });
        expect(exists('dist/scripts/app.js')).toBe(true);
        expect(exists('dist/styles/app.css')).toBe(true);
    });

    test('inlines source maps only when enabled', () => {
        createProject();
        runCli(['development']);
        expect(read('dist/scripts/app.js')).toMatch(/sourceMappingURL=data:/);

        writeConfig({ sourceMaps: false });
        runCli(['development']);
        expect(read('dist/scripts/app.js')).not.toMatch(/sourceMappingURL=data:/);
    });
});

describe('invalid setup', () => {
    test('fails with a hint when config.json is missing', () => {
        const result = runCli(['production']);
        expect(result.status).toBe(1);
        expect(result.stderr).toContain('Error locating "/assets/config.json"');
        expect(exists('dist')).toBe(false);
    });

    test('fails when scssSettingsFolder is not configured', () => {
        createProject({ scssSettingsFolder: undefined });
        const result = runCli(['production']);
        expect(result.status).toBe(1);
        expect(result.stderr).toContain('scssSettingsFolder not set');
    });
});
