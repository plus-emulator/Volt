/** Small drawn signs. They take their colours from CSS, so they follow the theme and stay sharp at every size. */

export const TicketIcon = ({ size = 22 }: { size?: number }) => (
    <svg className="battlepass-ticket" width={size} height={Math.round((size * 16) / 22)} viewBox="0 0 22 16" aria-hidden="true">
        <path
            className="battlepass-ticket__body"
            d="M2.5 1.5h17a1 1 0 0 1 1 1v3a2.5 2.5 0 0 0 0 5v3a1 1 0 0 1-1 1h-17a1 1 0 0 1-1-1v-3a2.5 2.5 0 0 0 0-5v-3a1 1 0 0 1 1-1z"
        />
        <path className="battlepass-ticket__star" d="M11 4.2l1.15 2.35 2.6.38-1.88 1.83.44 2.59L11 10.13l-2.31 1.22.44-2.59-1.88-1.83 2.6-.38z" />
    </svg>
);

export const TickIcon = ({ size = 12 }: { size?: number }) => (
    <svg className="battlepass-icon" width={size} height={size} viewBox="0 0 12 12" aria-hidden="true">
        <path d="M2.2 6.3l2.5 2.5 5.1-5.6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

export const PadlockIcon = () => (
    <svg className="battlepass-icon" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
        <path d="M3.5 5.5V4a2.5 2.5 0 0 1 5 0v1.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <rect x="2" y="5.5" width="8" height="6" rx="1.2" fill="currentColor" />
    </svg>
);

export const ClockIcon = () => (
    <svg className="battlepass-icon" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
        <circle cx="6" cy="6" r="4.75" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M6 3.5V6l1.75 1.25" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
);
