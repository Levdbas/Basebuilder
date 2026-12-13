const postcss = require('postcss');
const { load } = require('./support/harness');

const process_ = (plugins, css) => postcss(plugins).process(css, { from: undefined });

test('development uses autoprefixer only and keeps comments', async () => {
    process.env.NODE_ENV = 'development';
    const { plugins } = load('src/build/postcss.config.js');
    expect(plugins).toHaveLength(1);

    const { css } = await process_(plugins, '/* note */ a { width: calc(1px + 2px); }');
    expect(css).toContain('note');
});

test('production adds cssnano, strips comments and keeps calc() untouched', async () => {
    process.env.NODE_ENV = 'production';
    const { plugins } = load('src/build/postcss.config.js');
    expect(plugins).toHaveLength(2);

    const { css } = await process_(plugins, '/* note */ a { width: calc(1px + 2px); }');
    expect(css).not.toContain('note');
    expect(css).toContain('calc(1px + 2px)');
});
