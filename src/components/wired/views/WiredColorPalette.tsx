import { FC } from 'react';

/** Colour squares, ten on a row. */
export const WiredColorPalette: FC<{ colors: readonly number[]; value: number; disabled?: boolean; onChange: (color: number) => void }> = ({
    colors,
    value,
    disabled = false,
    onChange
}) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 18px)', gap: 3, width: 'max-content' }}>
        {colors.map((swatch) => {
            const hex = `#${swatch.toString(16).padStart(6, '0')}`;

            return (
                <button
                    key={swatch}
                    type="button"
                    disabled={disabled}
                    aria-label={hex}
                    aria-pressed={value === swatch}
                    style={{
                        width: 18,
                        height: 18,
                        padding: 0,
                        border: `1px solid ${value === swatch ? '#ffffff' : '#555555'}`,
                        boxShadow: value === swatch ? 'inset 0 0 0 1px #000000' : undefined,
                        backgroundColor: hex
                    }}
                    onClick={() => onChange(swatch)}
                />
            );
        })}
    </div>
);
