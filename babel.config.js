// Used by Jest only (@vitejs/plugin-react ignores Babel config files).

// Jest runs CommonJS, where `import.meta` is a syntax error. react-router reads
// `import.meta.hot` (Vite HMR); in tests an empty object is the right answer.
const importMetaToObject = ({types: t}) => ({
  visitor: {
    MetaProperty(path) {
      if (path.node.meta.name === 'import' && path.node.property.name === 'meta') {
        path.replaceWith(t.objectExpression([]));
      }
    },
  },
});

module.exports = (api) => ({
  plugins: ['babel-plugin-react-compiler', ...(api.env('test') ? [importMetaToObject] : [])],
  presets: [
    ['@babel/preset-env', {targets: {node: 'current'}}],
    '@babel/preset-typescript',
    ['@babel/preset-react', {runtime: 'automatic'}],
  ],
});
