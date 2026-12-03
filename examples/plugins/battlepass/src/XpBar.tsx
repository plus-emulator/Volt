/** The bar of the points to the next tier, cut into segments. The CSS sets the number of segments with `--bp-segments`. */
export const XpBar = ({ value, max }: { value: number; max: number }) => (
    <div className="battlepass-xp">
        <div className="battlepass-xp__fill" style={{ width: `${Math.min(100, Math.max(0, (value / Math.max(1, max)) * 100))}%` }} />
    </div>
);
