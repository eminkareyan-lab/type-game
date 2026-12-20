import { memo } from "react";

const TurretShip = memo(function TurretShip({ shipRef, muzzleColor }) {
    return (
        <div className="shooter-turret-wrap">
            <div className="shooter-turret-base" />
            <svg
                ref={shipRef}
                className="shooter-turret-ship"
                viewBox="0 0 80 80"
                style={{ transform: "rotate(0deg) translateY(0px)" }}
            >
                <defs>
                    <linearGradient id="heliosHull" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#f8fafc" />
                        <stop offset="55%" stopColor="#94a3b8" />
                        <stop offset="100%" stopColor="#334155" />
                    </linearGradient>
                    <linearGradient id="heliosCore" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#ffffff" />
                        <stop offset="100%" stopColor={muzzleColor} />
                    </linearGradient>
                </defs>

                <path
                    d="M40 16 L68 58 L54 62 L40 44 L26 62 L12 58 Z"
                    fill="#1e293b"
                    stroke={muzzleColor}
                    strokeWidth="1.5"
                />
                <path d="M22 50 L28 57" stroke={muzzleColor} strokeWidth="2.4" strokeLinecap="round" />
                <path d="M58 50 L52 57" stroke={muzzleColor} strokeWidth="2.4" strokeLinecap="round" />

                <rect x="33" y="4" width="4" height="22" rx="2" fill="#cbd5e1" />
                <rect x="43" y="4" width="4" height="22" rx="2" fill="#cbd5e1" />
                <circle cx="35" cy="5" r="2.2" fill={muzzleColor} />
                <circle cx="45" cy="5" r="2.2" fill={muzzleColor} />

                <path
                    d="M40 10 L51 44 L46 64 L34 64 L29 44 Z"
                    fill="url(#heliosHull)"
                    stroke="rgba(255,255,255,0.5)"
                    strokeWidth="1"
                />
                <ellipse cx="40" cy="36" rx="5.5" ry="11" fill="url(#heliosCore)" />
                <path d="M35 64 L40 77 L45 64 Z" fill={muzzleColor} opacity="0.82" />
            </svg>
        </div>
    );
});

export default TurretShip;