const { writeConfig, load } = require('./support/harness');

const pluginNames = config => config.plugins.map(plugin => plugin.constructor.name);

function loadWebpackConfig({ env = 'development', config = {}, watch = false } = {}) {
    process.env.NODE_ENV = env;
    writeConfig(config);
    if (watch) global.watch = true;
    return load('src/build/webpack.config.js');
}

describe('development', () => {
    test('uses unhashed output names and inline source maps', () => {
        const webpackConfig = loadWebpackConfig();
        expect(webpackConfig.mode).toBe('development');
        expect(webpackConfig.output.filename).toBe('scripts/[name].js');
        expect(webpackConfig.output.chunkFilename).toBe('scripts/[name].bundle.js');
        expect(webpackConfig.devtool).toBe('inline-cheap-module-source-map');
        expect(webpackConfig.watch).toBe(false);
    });

    test('sourceMaps: false disables the devtool', () => {
        expect(loadWebpackConfig({ config: { sourceMaps: false } }).devtool).toBe(false);
    });

    test('does not hot reload outside watch mode', () => {
        expect(pluginNames(loadWebpackConfig())).not.toContain('HotModuleReplacementPlugin');
    });
});

describe('production', () => {
    test('uses content-hashed output names and no source maps', () => {
        const webpackConfig = loadWebpackConfig({ env: 'production' });
        expect(webpackConfig.mode).toBe('production');
        expect(webpackConfig.output.filename).toBe('scripts/[name].[contenthash].js');
        expect(webpackConfig.output.chunkFilename).toBe('scripts/[name].bundle.[contenthash].js');
        expect(webpackConfig.devtool).toBe(false);
    });
});

test('output and context come from the user config paths', () => {
    const webpackConfig = loadWebpackConfig();
    expect(webpackConfig.context).toBe(`${process.cwd()}/assets/`);
    expect(webpackConfig.output.path).toBe(`${process.cwd()}/dist`);
    expect(webpackConfig.output.publicPath).toBe('http://localhost:3000/theme/dist/');
    expect(webpackConfig.entry.app.at(-1)).toBe('./scripts/app.js');
});

test('registers the core plugins', () => {
    expect(pluginNames(loadWebpackConfig())).toEqual(
        expect.arrayContaining([
            'WebpackManifestPlugin',
            'ProvidePlugin',
            'MiniCssExtractPlugin',
            'CopyPlugin',
            'WordPressPaletteWebpackPlugin',
            'DependencyExtractionWebpackPlugin',
        ]),
    );
});

test('registers the vue loader plugin', () => {
    const { VueLoaderPlugin } = require('vue-loader');
    const webpackConfig = loadWebpackConfig();
    expect(webpackConfig.plugins.some(plugin => plugin instanceof VueLoaderPlugin)).toBe(true);
});

test('skipDependencyExtraction removes the dependency extraction plugin', () => {
    const names = pluginNames(loadWebpackConfig({ config: { skipDependencyExtraction: true } }));
    expect(names).not.toContain('DependencyExtractionWebpackPlugin');
});

test('jquery is only external when dependency extraction is active', () => {
    expect(loadWebpackConfig().externals).toHaveProperty('jQuery', 'jquery');
});

test('watch mode enables watching and hot module replacement', () => {
    const webpackConfig = loadWebpackConfig({ watch: true });
    expect(webpackConfig.watch).toBe(true);
    expect(pluginNames(webpackConfig)).toContain('HotModuleReplacementPlugin');
    expect(webpackConfig.optimization.moduleIds).toBe('deterministic');
});

test('palette plugin reads brand colours from the configured scss folder', () => {
    const palette = loadWebpackConfig({ config: { themeJsonFile: 'theme.json' } }).plugins.find(
        plugin => plugin.constructor.name === 'WordPressPaletteWebpackPlugin',
    );
    expect(palette.options).toMatchObject({
        output: 'theme.json',
        sass: { file: '_variables.scss', variable: '$brand-colors', path: `${process.cwd()}/assets/styles/01-settings/` },
    });
});

test('handles scss, images and fonts', () => {
    const tests = loadWebpackConfig().module.rules.map(rule => String(rule.test));
    expect(tests).toEqual(
        expect.arrayContaining([
            String(/\.js$/),
            String(/\.vue$/),
            String(/\.scss$/),
            String(/\.(png|jpg|gif|svg)$/i),
            String(/\.(woff|woff2|eot|ttf)$/),
        ]),
    );
});
