// CSS modules in Jest: `styles.button` resolves to "button", so class names stay readable in tests.
module.exports = new Proxy({}, {get: (_target, key) => (key === '__esModule' ? false : key)});
