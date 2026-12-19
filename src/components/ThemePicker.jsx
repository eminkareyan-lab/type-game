import { THEME_LIST } from "../data/themes";

export default function ThemePicker({ currentTheme, onSelect }) {
    return (
        <div
            style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "4px 8px",
                borderRadius: 999,
                background: "var(--bg-panel)",
                border: "1px solid var(--border-subtle)",
            }}
            title="Ընտրիր գունային թեման"
        >
            {THEME_LIST.map((t) => {
                const active = t.id === currentTheme;
                return (
                    <button
                        key={t.id}
                        type="button"
                        onClick={() => onSelect(t.id)}
                        aria-label={t.name}
                        title={t.name}
                        style={{
                            width: 16,
                            height: 16,
                            borderRadius: "50%",
                            border: active ? "2px solid var(--text-main)" : "1px solid rgba(255,255,255,0.25)",
                            background: t.dot,
                            cursor: "pointer",
                            padding: 0,
                            transform: active ? "scale(1.18)" : "scale(1)",
                            boxShadow: active ? `0 0 10px ${t.dot}` : "none",
                            transition: "transform 140ms ease, box-shadow 140ms ease",
                        }}
                    />
                );
            })}
        </div>
    );
}