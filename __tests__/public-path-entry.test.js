const { load } = require('./support/harness');

afterEach(() => {
    delete global.window;
    delete global.__webpack_public_path__;
});

test.each([
    ['basebuilder', { basebuilder: { dist: '/theme/dist/' } }, '/theme/dist/'],
    ['legacy bp_site', { bp_site: { dist: '/legacy/dist/' } }, '/legacy/dist/'],
    ['basebuilder over bp_site', { basebuilder: { dist: '/new/' }, bp_site: { dist: '/old/' } }, '/new/'],
])('sets the webpack public path from window.%s', (_, window, expected) => {
    global.window = window;
    load('src/helpers/publicpath-entry.js');
    expect(global.__webpack_public_path__).toBe(expected);
});

test('leaves the public path alone without a window global', () => {
    global.window = {};
    load('src/helpers/publicpath-entry.js');
    expect(global.__webpack_public_path__).toBeUndefined();
});
