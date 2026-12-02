// The order of the CSS cascade layers. A later layer wins over an earlier one; CSS outside every
// layer (theme CSS) wins over all of them. For `!important` the order turns around: an earlier layer
// wins, and every layer wins over CSS outside the layers. So a Volt or plugin `!important` rule beats a
// theme `!important` rule outside the layers. A theme that must beat one writes its own `!important`
// rule in `volt-theme-force`.
const VOLT_LAYER = 'volt';
const TAILWIND_LAYERS = [ 'properties', 'theme', 'base', 'components', 'utilities' ];
const LAYERS = [ 'volt-theme-force', ...TAILWIND_LAYERS, VOLT_LAYER, 'volt-plugins' ];
const LAYER_ORDER = `@layer ${ LAYERS.join(', ') };`;

// These rules define names, not styles, so they stay where they are.
const OUTSIDE_LAYERS = new Set([ 'charset', 'import', 'namespace', 'layer', 'font-face', 'keyframes', 'property', 'counter-style', 'font-feature-values', 'font-palette-values' ]);

/** PostCSS plugin: moves every rule that is in no layer into the `volt` layer. Rules in a named layer (Tailwind) keep it. */
const voltLayer = () => ({
    postcssPlugin: 'volt-layer',
    OnceExit(root, { AtRule })
    {
        const nodes = root.nodes.filter(node => node.type === 'rule' || (node.type === 'atrule' && !OUTSIDE_LAYERS.has(node.name.toLowerCase())));

        if(!nodes.length) return;

        const layer = new AtRule({ name: 'layer', params: VOLT_LAYER });

        nodes[0].before(layer);
        layer.append(nodes);
    }
});
voltLayer.postcss = true;

module.exports = { LAYERS, LAYER_ORDER, VOLT_LAYER, voltLayer };
