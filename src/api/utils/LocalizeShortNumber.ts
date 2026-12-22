/** The short form of a number, such as 1.2M. It is cut off, not rounded, so a balance never shows more than the player has. */
export function LocalizeShortNumber(number: number, decimals: number = 1): string {
    if (!number || isNaN(number)) return '0';

    const abs = Math.abs(number);
    const factor = Math.pow(10, decimals);
    const powers = [
        { key: 'Q', value: Math.pow(10, 15) },
        { key: 'T', value: Math.pow(10, 12) },
        { key: 'B', value: Math.pow(10, 9) },
        { key: 'M', value: Math.pow(10, 6) },
        { key: 'K', value: 1000 }
    ];
    const power = powers.find(({ value }) => abs >= value);
    const short = power ? Math.floor((abs * factor) / power.value) / factor + power.key : abs.toString();

    return (number < 0 ? '-' : '') + short;
}
