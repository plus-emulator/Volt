/** @type {import("postcss-load-config").Config} */

const { voltLayer } = require('./scripts/css-layers.cjs');

module.exports = {
    plugins: [
        require('@tailwindcss/postcss')(),
        voltLayer()
    ]
}
