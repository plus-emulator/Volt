import { GetLocalizationManager } from '@volt/renderer';

/**
 * Pass `isRaw` for a text that the client compares, parses, opens or sends: it gives the hotel's own text, never the
 * replacement of a plugin.
 */
export function LocalizeText(key: string, parameters: string[] = null, replacements: string[] = null, isRaw: boolean = false): string {
    const localization = GetLocalizationManager();

    if (isRaw && localization.getRawValueWithParameters) return localization.getRawValueWithParameters(key, parameters, replacements);

    return localization.getValueWithParameters(key, parameters, replacements);
}
