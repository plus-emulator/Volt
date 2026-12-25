/** The colours of a message that only some users can see, by the colour id the server saves and sends. */
export const SPEECH_INDICATOR_COLORS: readonly number[] = [0x64b5f6, 0x66cdaa, 0xf3c447, 0xb39ddb, 0xef8f8f, 0xf3a261, 0xdd88bc, 0x4fcbd3, 0xe5e9ef];

export const isSpeechIndicatorColor = (id: number) => Number.isInteger(id) && id >= 0 && id < SPEECH_INDICATOR_COLORS.length;
