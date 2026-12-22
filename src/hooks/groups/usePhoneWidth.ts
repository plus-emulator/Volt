import { IsPhoneLayout, useVoltLayout } from '../../api/touch';

/** The width of a wrapped text: its layout width, or on a phone at most the screen width without `inset`. */
export const usePhoneWidth = (width: number, inset: number): number => (IsPhoneLayout(useVoltLayout()) ? Math.min(width, window.innerWidth - inset) : width);
