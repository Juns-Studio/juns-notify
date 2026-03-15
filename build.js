const esbuild = require('esbuild');

const isDev = process.env.NODE_ENV !== 'production';

const shared = {
  bundle: true,
  platform: 'node',
  target: 'es2022',
  format: 'cjs',
  minify: !isDev,
  sourcemap: isDev ? 'inline' : false,
  logLevel: 'info',
  charset: 'utf8',
};

Promise.all([
  esbuild.build({
    ...shared,
    entryPoints: ['src/server/index.ts'],
    outfile: 'dist/server.js',
  }),
  esbuild.build({
    ...shared,
    entryPoints: ['src/client/index.ts'],
    outfile: 'dist/client.js',
  }),
]).catch(() => process.exit(1));
