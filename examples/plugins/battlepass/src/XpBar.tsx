/** The bar of the points to the next tier. It has the look of the tier line, so it follows the theme like the rest of the window. */
export const XpBar = ({ value, max }: { value: number; max: number }) => (
    <div className="battlepass-xp">
        <div className="battlepass-xp__fill" style={{ width: `${Math.min(100, Math.max(0, (value / Math.max(1, max)) * 100))}%` }} />
    </div>
);
