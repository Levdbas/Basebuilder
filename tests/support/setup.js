const { reset, cleanup } = require('./harness');

// Jest's module system cannot require() ESM-only packages (that needs Node 24.9+).
// The in-process tests only inspect how these are wired into the configs, so they
// get stand-ins here. The real packages run in the subprocess builds (build.test.js).
jest.mock('cssnano', () => options => ({ postcssPlugin: 'cssnano', options }));
jest.mock('webpack-manifest-plugin', () => ({
    WebpackManifestPlugin: class WebpackManifestPlugin {
        constructor(options) {
            this.options = options;
        }
    },
}));

beforeEach(reset);
afterEach(cleanup);
