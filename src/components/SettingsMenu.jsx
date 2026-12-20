import { useEffect, useRef, useState } from "react";
import { THEME_LIST } from "../data/themes";

function ToggleRow({ label, sublabel, checked, onChange }) {
    return (
        <button
            type="button"
            onClick={() => onChange(!checked)}
            style={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                padding: "8px 10px",
                borderRadius: 10,
                border: "1px solid var(--border-subtle)",
                background: "var(--bg-input)",
                color: "var(--text-main)",
                cursor: "pointer",
                textAlign: "left",
                fontFamily: "inherit",
            }}
        >
            <div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{label}</div>
                {sublabel && (
                    <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>
                        {sublabel}
                    </div>
                )}
            </div>

            <span
                style={{
                    width: 36,
                    height: 20,
                    borderRadius: 999,
                    background: checked ? "var(--accent)" : "var(--bg-key)",
                    border: "1px solid var(--border-subtle)",
                    position: "relative",
                    flexShrink: 0,
                    transition: "background 160ms ease",
                }}
            >
                <span
                    style={{
                        position: "absolute",
                        top: 2,
                        left: checked ? 17 : 2,
                        width: 14,
                        height: 14,
                        borderRadius: "50%",
                        background: checked ? "var(--accent-text)" : "var(--text-muted)",
                        transition: "left 160ms ease",
                    }}
                />
            </span>
        </button>
    );
}

export default function SettingsMenu({
    currentTheme,
    onSelectTheme,
    soundEnabled,
    onToggleSound,
    phoneticInput,
    onTogglePhonetic,
    lang,
}) {
    const [open, setOpen] = useState(false);
    const wrapRef = useRef(null);

    useEffect(() => {
        if (!open) return;
        const handleOutside = (e) => {
            if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
        };
        const handleEsc = (e) => {
            if (e.key === "Escape") setOpen(false);
        };
        document.addEventListener("mousedown", handleOutside);
        document.addEventListener("keydown", handleEsc);
        return () => {
            document.removeEventListener("mousedown", handleOutside);
            document.removeEventListener("keydown", handleEsc);
        };
    }, [open]);

    return (
        <div ref={wrapRef} style={{ position: "relative" }}>
            <button
                type="button"
                className={`helios-btn ${open ? "active" : ""}`}
                onClick={() => setOpen((v) => !v)}
                aria-label="Կարգավորումներ"
                title="Կարգավորումներ"
                style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            >
                <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <circle cx="12" cy="12" r="3" />
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                </svg>
                Կարգավորումներ
            </button>

            {open && (
                <div
                    className="glass-panel"
                    style={{
                        position: "absolute",
                        top: "calc(100% + 8px)",
                        right: 0,
                        width: 256,
                        padding: 12,
                        display: "flex",
                        flexDirection: "column",
                        gap: 10,
                        zIndex: 40,
                        boxShadow: "0 18px 42px rgba(0, 0, 0, 0.45)",
                    }}
                >
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        <div style={{ fontSize: 11.5, color: "var(--text-muted)", fontWeight: 600, paddingLeft: 2 }}>
                            ԳՈՒՅՆԵՐ
                        </div>
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                padding: "8px 10px",
                                borderRadius: 10,
                                background: "var(--bg-input)",
                                border: "1px solid var(--border-subtle)",
                            }}
                        >
                            {THEME_LIST.map((t) => {
                                const active = t.id === currentTheme;
                                return (
                                    <button
                                        key={t.id}
                                        type="button"
                                        onClick={() => onSelectTheme(t.id)}
                                        title={t.name}
                                        aria-label={t.name}
                                        style={{
                                            width: 22,
                                            height: 22,
                                            borderRadius: "50%",
                                            border: active ? "2px solid var(--text-main)" : "1px solid rgba(255,255,255,0.22)",
                                            background: t.dot,
                                            cursor: "pointer",
                                            padding: 0,
                                            transform: active ? "scale(1.18)" : "scale(1)",
                                            boxShadow: active ? `0 0 12px ${t.dot}` : "none",
                                            transition: "transform 140ms ease, box-shadow 140ms ease",
                                        }}
                                    />
                                );
                            })}
                        </div>
                    </div>

                    <ToggleRow
                        label="Ձայներ"
                        sublabel="Ստեղների և էֆեկտների ձայն"
                        checked={soundEnabled}
                        onChange={onToggleSound}
                    />

                    {lang === "hy" && (
                        <ToggleRow
                            label="Ֆոնետիկ բուֆեր"
                            sublabel="sh, ch, gh, dz, ev"
                            checked={phoneticInput}
                            onChange={onTogglePhonetic}
                        />
                    )}
                </div>
            )}
        </div>
    );
}