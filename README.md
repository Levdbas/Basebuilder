# BaseBuilder

[![npm version](https://img.shields.io/npm/v/basebuilder-config.svg)](https://www.npmjs.com/package/basebuilder-config)

BaseBuilder is a Webpack config in the form of an NPM module that can handle most WP projects.
Works best in combination with [BasePlate](https://github.com/Levdbas/BasePlate 'Check out BasePlate') WP starter theme

## How to install

### 1. Remove old devDependencies from your projects `package.json` file.

### 2. Add basebuilder

```bash
yarn add basebuilder-config
```

### 3. Add following scripts to package.json

```json
"scripts": {
    "dev": "npm run development",
    "development": "basebuilder-config development",
    "watch": "basebuilder-config watch",
    "production": "basebuilder-config production"
},
```

### 4. Make sure the following file exists: `assets/config.json`

BaseBuilder looks for `assets/config.json` relative to the folder you run it from (the folder with your `package.json`). See [Overwrite config.json file location](#overwrite-configjson-file-location) to use another path.

An example config file is located in `node_modules/basebuilder-config/example/config.json`

## How to eject

There is no eject command. To run the webpack config without the `basebuilder-config` CLI, do the following steps:

1. add the `dependencies` from `basebuilder-config/package.json` to your own `package.json`.

2. copy these files from `node_modules/basebuilder-config/src` into a folder in your project root, for example `basebuilder/`. Keep the same folder layout, because the files require each other by relative path:

```
basebuilder/
├── build/                      (from src/build: webpack.config.js, postcss.config.js)
├── config.js                   (from src/config.js)
└── helpers/
    └── publicpath-entry.js     (from src/helpers/publicpath-entry.js)
```

3. add the following scripts to your `package.json`.

```json
    "scripts": {
        "dev": "npm run development",
        "development": "NODE_ENV=development webpack --mode development --config basebuilder/build/webpack.config.js",
        "watch": "NODE_ENV=development webpack --mode development --watch --config basebuilder/build/webpack.config.js",
        "production": "NODE_ENV=production webpack --mode production --config basebuilder/build/webpack.config.js"
    },
```

Note: the `watch` script above only rebuilds on changes. The BrowserSync proxy and hot reloading of `basebuilder-config watch` live in `src/tasks/watch.js` and are not part of the webpack config.

## Overwrite config.json file location

Normally BaseBuilder checks for the config.json in the assets folder in the root of the project dir.
If you want to overwrite it you can set

```json
   "config": {
        "userConfig": "/web/app/themes/yourtheme/resources/assets/config.json"
    },
```

in the package.json.

## Running tests

```bash
yarn install
yarn test
yarn test:coverage
yarn test --testNamePattern="production build"
```

The Jest suite in `__tests__/` runs serially because the config reads `process.cwd()` when it loads. Each test gets a temporary directory, so the sample theme in `tests/` and the files in your working tree are never written to.

- `config`, `webpack-config`, `postcss-config`, `file-size` and `public-path-entry` load the modules in-process and check the resulting configuration, including the error paths that call `process.exit`.
- `cli` runs `src/index.js` in a subprocess for `--version`, help output and parser errors.
- `build` copies the sample assets from `tests/assets` into a temporary project and runs real `development` and `production` builds, then checks the generated files, manifest, palette and error output.

The `watch` task starts BrowserSync and is not covered by automated tests.
