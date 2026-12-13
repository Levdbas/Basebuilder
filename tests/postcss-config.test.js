const { load } = require('./support/harness');

test('development uses autoprefixer only', () => {
    process.env.NODE_ENV = 'development';
    const { plugins } = load('src/build/postcss.config.js');
    expect(plugins).toHaveLength(1);
    expect(plugins.map(plugin => plugin.postcssPlugin)).not.toContain('cssnano');
});

test('production adds cssnano without touching calc() and strips comments', () => {
    process.env.NODE_ENV = 'production';
    const { plugins } = load('src/build/postcss.config.js');
    expect(plugins).toHaveLength(2);
    expect(plugins[1]).toMatchObject({
        postcssPlugin: 'cssnano',
        options: { disable: ['calc'], options: { discardComments: { removeAll: true } } },
    });
});
