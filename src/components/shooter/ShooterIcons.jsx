function SvgBase({ size = 16, className = "", style, children }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.85"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            style={{ display: "block", flexShrink: 0, ...style }}
            aria-hidden="true"
        >
            {children}
        </svg>
    );
}

export function CrosshairIcon({ size = 20, className, style }) {
    return (
        <SvgBase size={size} className={className} style={style}>
            <circle cx="12" cy="12" r="7.5" />
            <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
            <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3" />
        </SvgBase>
    );
}

export function DiffCoreIcon({ size = 14, color = "currentColor", className, style }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            className={className}
            style={{ display: "block", flexShrink: 0, color, ...style }}
            aria-hidden="true"
        >
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" opacity="0.45" />
            <circle cx="12" cy="12" r="4.5" fill="currentColor" />
        </svg>
    );
}

export function CrownIcon({ size = 13, className, style }) {
    return (
        <SvgBase size={size} className={className} style={style}>
            <path d="M3.5 17.5 2.5 7.5l5 4 4.5-6 4.5 6 5-4-1 10z" />
            <path d="M5 20.5h14" />
        </SvgBase>
    );
}

export function TrophyIcon({ size = 13, className, style }) {
    return (
        <SvgBase size={size} className={className} style={style}>
            <path d="M7 4h10v5a5 5 0 0 1-10 0V4z" />
            <path d="M7 6H4.5a1.5 1.5 0 0 0 0 3H7M17 6h2.5a1.5 1.5 0 0 1 0 3H17" />
            <path d="M12 14v4M8.5 20.5h7" />
        </SvgBase>
    );
}

export function PlayIcon({ size = 12, className, style }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="currentColor"
            className={className}
            style={{ display: "block", flexShrink: 0, ...style }}
            aria-hidden="true"
        >
            <path d="M7 5.2v13.6c0 .9 1 1.45 1.8.95l10.6-6.8a1.12 1.12 0 0 0 0-1.9L8.8 4.25C8 3.75 7 4.3 7 5.2z" />
        </svg>
    );
}

export function KeyboardIcon({ size = 19, className, style }) {
    return (
        <SvgBase size={size} className={className} style={style}>
            <rect x="2.5" y="5.5" width="19" height="13" rx="3" />
            <path d="M6.5 9.5h.01M10 9.5h.01M13.5 9.5h.01M17 9.5h.01" />
            <path d="M6.5 12.75h.01M10 12.75h.01M13.5 12.75h.01M17 12.75h.01" />
            <path d="M7.5 15.75h9" />
        </SvgBase>
    );
}

export function WaveIcon({ size = 14, className, style }) {
    return (
        <SvgBase size={size} className={className} style={style}>
            <path d="M2.5 12c2.2-4 4.8-4 7 0s4.8 4 7 0 2.8-2.8 5-2.8" />
        </SvgBase>
    );
}

export function HeartIcon({ size = 14, crossed = false, className, style }) {
    return (
        <SvgBase size={size} className={className} style={style}>
            <path d="M12 20s-7.5-4.7-7.5-10.2A4.3 4.3 0 0 1 12 6.8a4.3 4.3 0 0 1 7.5 3C19.5 15.3 12 20 12 20z" />
            {crossed && <path d="M4.5 4.5 19.5 19.5" />}
        </SvgBase>
    );
}

export function FreezeIcon({ size = 14, className, style }) {
    return (
        <SvgBase size={size} className={className} style={style}>
            <path d="M12 2.5v19M3.8 7.25l16.4 9.5M20.2 7.25l-16.4 9.5" />
            <path d="M12 6l2-2M12 6l-2-2M12 18l2 2M12 18l-2 2" />
        </SvgBase>
    );
}

export function BombIcon({ size = 14, className, style }) {
    return (
        <SvgBase size={size} className={className} style={style}>
            <circle cx="10.5" cy="14" r="6.5" />
            <path d="M15 9.5l2.5-2.5" />
            <path d="M19.5 3.5l.6 1.9 1.9.6-1.9.6-.6 1.9-.6-1.9-1.9-.6 1.9-.6z" strokeWidth="1.4" />
        </SvgBase>
    );
}

export function SparkIcon({ size = 14, className, style }) {
    return (
        <SvgBase size={size} className={className} style={style}>
            <path d="M12 3l2.1 6.2L20.5 11l-6.4 1.8L12 19l-2.1-6.2L3.5 11l6.4-1.8z" />
        </SvgBase>
    );
}

export function PauseIcon({ size = 18, className, style }) {
    return (
        <SvgBase size={size} className={className} style={style}>
            <rect x="6.5" y="4.5" width="3.8" height="15" rx="1.2" fill="currentColor" stroke="none" />
            <rect x="13.7" y="4.5" width="3.8" height="15" rx="1.2" fill="currentColor" stroke="none" />
        </SvgBase>
    );
}

export function RestartIcon({ size = 14, className, style }) {
    return (
        <SvgBase size={size} className={className} style={style}>
            <path d="M4 12a8 8 0 1 0 2.3-5.7L4 8.5" />
            <path d="M4 4.5v4h4" />
        </SvgBase>
    );
}