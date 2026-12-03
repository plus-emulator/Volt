/** Drawn signs. They take their colours from CSS, so a theme can change them and they stay sharp at every size. */

/** The small ticket beside a text. */
export const TicketIcon = ({ size = 22 }: { size?: number }) => (
    <svg className="battlepass-ticket-icon" width={size} height={Math.round((size * 16) / 22)} viewBox="0 0 22 16" aria-hidden="true">
        <path
            className="battlepass-ticket-icon__body"
            d="M2.5 1.5h17a1 1 0 0 1 1 1v3a2.5 2.5 0 0 0 0 5v3a1 1 0 0 1-1 1h-17a1 1 0 0 1-1-1v-3a2.5 2.5 0 0 0 0-5v-3a1 1 0 0 1 1-1z"
        />
        <path className="battlepass-ticket-icon__star" d="M11 4.2l1.15 2.35 2.6.38-1.88 1.83.44 2.59L11 10.13l-2.31 1.22.44-2.59-1.88-1.83 2.6-.38z" />
    </svg>
);

/** The ticket under the name of a track: 92 x 56, with a notch in each side. */
export const TicketShape = () => (
    <svg className="battlepass-ticket__shape" width="92" height="56" viewBox="0 0 92 56" aria-hidden="true">
        <path className="battlepass-ticket__body" d="M8 2h76a6 6 0 0 1 6 6v13a7 7 0 0 0 0 14v13a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6V35a7 7 0 0 0 0-14V8a6 6 0 0 1 6-6z" />
        <path className="battlepass-ticket__shine" d="M9 5h74a4 4 0 0 1 4 4v10.2a9.6 9.6 0 0 0-2.6 8.8H7.6A9.6 9.6 0 0 0 5 19.2V9a4 4 0 0 1 4-4z" />
        <path className="battlepass-ticket__stitch" d="M12 9.5h68M12 46.5h68" />
    </svg>
);

/** The emblem of the tier of the player: a block with six corners. */
export const EmblemShape = ({ size = 40 }: { size?: number }) => (
    <svg className="battlepass-emblem__shape" width={size} height={(size * 44) / 40} viewBox="0 0 40 44" aria-hidden="true">
        <path className="battlepass-emblem__body" d="M20 2l17 9.5v21L20 42 3 32.5v-21z" />
        <path className="battlepass-emblem__shine" d="M20 5.4l14 7.9V22H6v-8.7z" />
        <path className="battlepass-emblem__rim" d="M20 5.4l14 7.9v17.4l-14 7.9-14-7.9V13.3z" />
    </svg>
);

/** The large tick on a claimed card. */
export const TickMark = () => (
    <svg className="battlepass-tick" width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
        <path className="battlepass-tick__edge" d="M9 21l8 8 14-17" />
        <path className="battlepass-tick__fill" d="M9 21l8 8 14-17" />
    </svg>
);

export const PadlockIcon = () => (
    <svg className="battlepass-padlock" width="18" height="20" viewBox="0 0 18 20" aria-hidden="true">
        <path className="battlepass-padlock__edge" d="M5 9V7a4 4 0 0 1 8 0v2" />
        <path className="battlepass-padlock__shackle" d="M5 9V7a4 4 0 0 1 8 0v2" />
        <rect className="battlepass-padlock__body" x="2" y="9" width="14" height="10" rx="2" />
        <path className="battlepass-padlock__hole" d="M8 12h2v4H8z" />
    </svg>
);

export const ClockIcon = () => (
    <svg className="battlepass-icon" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
        <circle cx="6" cy="6" r="4.75" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M6 3.5V6l1.75 1.25" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
);
