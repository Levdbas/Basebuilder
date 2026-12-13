const path = require('path');
const { root, writeConfig, load, trapExit, ExitSignal } = require('./support/harness');

const publicPathEntry = path.join(__dirname, '../src/helpers/publicpath-entry.js');

test('derives paths from the working directory and assets/config.json', () => {
    writeConfig();
    const config = load('src/config.js');

    expect(config.path.theme).toBe(path.join(root(), '/'));
    expect(config.path.dist).toBe(path.join(root(), 'dist'));
    expect(config.path.assets).toBe(path.join(root(), 'assets/'));
    expect(config.path.scssSettingsFolder).toBe(path.join(root(), 'assets/styles/01-settings/'));
    expect(config.path.urlLoaderAssets).toEqual([path.join(root(), 'assets/')]);
    expect(config.themeJsonFile).toBe('palette.json');
    expect(config.skipDependencyExtraction).toBe(false);
});

test('prepends the public path entry to the app entry', () => {
    writeConfig({ entry: { app: ['./scripts/app.js'] } });
    const config = load('src/config.js');
    expect(config.entry.app).toEqual([publicPathEntry, './scripts/app.js']);
});

test('npm_package_config_userConfig overrides the config location', () => {
    writeConfig({ assetsPath: '/custom/' }, 'custom/config.json');
    process.env.npm_package_config_userConfig = '/custom/config.json';
    const config = load('src/config.js');
    expect(config.path.assets).toBe(path.join(root(), 'custom/'));
});

test.each([
    ['/tests/', 'http://localhost:3000/tests/dist/'],
    ['/app/themes/foo/', 'http://localhost:3000/app/themes/foo/dist/'],
    ['wp-content//themes/foo', 'http://localhost:3000/wp-content/themes/foo/dist/'],
])('builds the dev server public path from rootToThemePath %p', (rootToThemePath, expected) => {
    writeConfig({ rootToThemePath });
    expect(load('src/config.js').path.public).toBe(expected);
});

test('themePath and themeJsonFile can be overridden', () => {
    writeConfig({ themePath: '/web/theme/', themeJsonFile: 'theme.json' });
    const config = load('src/config.js');
    expect(config.path.theme).toBe(path.join(root(), '/web/theme/'));
    expect(config.path.dist).toBe(path.join(root(), '/web/theme/', 'dist'));
    expect(config.themeJsonFile).toBe('theme.json');
});

test('registers jquery as external unless skipDependencyExtraction is set', () => {
    writeConfig();
    expect(load('src/config.js').externals).toEqual({
        $: 'jquery',
        jQuery: 'jquery',
        'window.jQuery': 'jquery',
    });

    jest.resetModules();
    writeConfig({ skipDependencyExtraction: true });
    expect(load('src/config.js').externals).toEqual({});
});

test('parent theme adds parent paths and asset directory', () => {
    writeConfig({ parentTheme: 'parent' });
    const config = load('src/config.js');
    expect(config.path.parentTheme).toBe(path.join(root(), '../parent'));
    expect(config.path.parentThemeAssets).toBe(path.join(root(), '../parent/assets/'));
    expect(config.path.urlLoaderAssets).toEqual([path.join(root(), 'assets/'), config.path.parentThemeAssets]);
});

test('watch mode adds the hot middleware client to the entry', () => {
    writeConfig();
    global.watch = true;
    const config = load('src/config.js');
    expect(config.entry.app).toEqual([publicPathEntry, './scripts/app.js', 'webpack-hot-middleware/client']);
});

describe('invalid configuration', () => {
    test('missing config file reports the expected location and exits', () => {
        const consoleError = trapExit();
        expect(() => load('src/config.js')).toThrow(ExitSignal);
        expect(process.exit).toHaveBeenCalledWith(1);
        expect(consoleError.mock.calls.flat().join('\n')).toContain('/assets/config.json');
    });

    test('missing config file honours the custom location in the message', () => {
        const consoleError = trapExit();
        process.env.npm_package_config_userConfig = '/missing/config.json';
        expect(() => load('src/config.js')).toThrow(ExitSignal);
        expect(consoleError.mock.calls.flat().join('\n')).toContain('/missing/config.json');
    });

    test('scssSettingsFolder is required', () => {
        const consoleError = trapExit();
        writeConfig({ scssSettingsFolder: undefined });
        expect(() => load('src/config.js')).toThrow(ExitSignal);
        expect(consoleError.mock.calls.flat().join('\n')).toContain('scssSettingsFolder');
    });

    test('rootToThemePath is required', () => {
        const consoleError = trapExit();
        writeConfig({ rootToThemePath: undefined });
        expect(() => load('src/config.js')).toThrow(ExitSignal);
        expect(consoleError.mock.calls.flat().join('\n')).toContain('rootToThemePath');
    });
});
