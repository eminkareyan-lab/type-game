import { memo } from "react";

const NeonBackground = memo(function NeonBackground({
    dimmed = false,
    secondaryColor = null,
}) {
    return (
        <>
            <style>{`
        .neon-bg-blend {
          --neon-main: var(--accent, #f472b6);
          position: fixed;
          inset: 0;
          z-index: 0;
          pointer-events: none;
          overflow: hidden;
          mix-blend-mode: screen;
          opacity: 1;
          transition: opacity 280ms ease;
        }

        .neon-bg-blend.is-dimmed {
          opacity: 0.62;
        }

        .neon-orb-slot {
          position: absolute;
          mix-blend-mode: screen;
          will-change: transform;
          pointer-events: none;
        }

        .neon-orb-fill {
          width: 100%;
          height: 100%;
          border-radius: 999px;
          background: radial-gradient(
            circle,
            var(--orb-color, var(--neon-main)) 0%,
            var(--orb-color, var(--neon-main)) 18%,
            transparent 66%
          );
          filter: var(--orb-filter, none);
          opacity: var(--orb-opacity, 0.36);
        }

        .neon-orb-1 {
          width: 56vmax;
          height: 56vmax;
          top: -18vmax;
          left: -14vmax;
          --orb-opacity: 0.44;
          animation: neonDrift1 19s ease-in-out infinite alternate;
        }

        .neon-orb-2 {
          width: 54vmax;
          height: 54vmax;
          top: -14vmax;
          right: -16vmax;
          --orb-opacity: 0.38;
          animation: neonDrift2 23s ease-in-out infinite alternate;
        }

        .neon-orb-3 {
          width: 60vmax;
          height: 60vmax;
          bottom: -24vmax;
          right: 12vw;
          --orb-filter: hue-rotate(-55deg);
          --orb-opacity: 0.42;
          animation: neonDrift3 21s ease-in-out infinite alternate;
        }

        .neon-orb-4 {
          width: 50vmax;
          height: 50vmax;
          bottom: -20vmax;
          left: -10vmax;
          --orb-filter: hue-rotate(-95deg);
          --orb-opacity: 0.32;
          animation: neonDrift4 25s ease-in-out infinite alternate;
        }

        .neon-orb-5 {
          width: 44vmax;
          height: 44vmax;
          top: 24vh;
          left: 30vw;
          --orb-filter: hue-rotate(35deg);
          --orb-opacity: 0.22;
          animation: neonDrift5 17s ease-in-out infinite alternate;
        }

        .neon-bg-ribbon {
          position: absolute;
          inset: -20%;
          background: linear-gradient(
            125deg,
            transparent 20%,
            rgba(255, 255, 255, 0.03) 38%,
            transparent 48%,
            rgba(255, 255, 255, 0.025) 64%,
            transparent 80%
          );
          animation: neonRibbonShift 26s ease-in-out infinite alternate;
          will-change: transform;
        }

        .neon-bg-grid {
          position: fixed;
          inset: 0;
          z-index: 0;
          pointer-events: none;
          background-image:
            radial-gradient(circle at 50% 48%, transparent 30%, rgba(4, 5, 14, 0.62) 100%),
            linear-gradient(rgba(255, 255, 255, 0.032) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.032) 1px, transparent 1px);
          background-size: 100% 100%, 64px 64px, 64px 64px;
        }

        @keyframes neonDrift1 {
          0% { transform: translate3d(0, 0, 0) scale(1); }
          100% { transform: translate3d(10vw, 10vh, 0) scale(1.12); }
        }

        @keyframes neonDrift2 {
          0% { transform: translate3d(0, 0, 0) scale(1.04); }
          100% { transform: translate3d(-12vw, 12vh, 0) scale(0.94); }
        }

        @keyframes neonDrift3 {
          0% { transform: translate3d(0, 0, 0) scale(1); }
          100% { transform: translate3d(-8vw, -10vh, 0) scale(1.14); }
        }

        @keyframes neonDrift4 {
          0% { transform: translate3d(0, 0, 0) scale(1.06); }
          100% { transform: translate3d(11vw, -8vh, 0) scale(0.96); }
        }

        @keyframes neonDrift5 {
          0% { transform: translate3d(-5vw, -3vh, 0) scale(0.95); }
          100% { transform: translate3d(8vw, 6vh, 0) scale(1.12); }
        }

        @keyframes neonRibbonShift {
          0% { transform: translate3d(-4%, -2%, 0); }
          100% { transform: translate3d(4%, 2%, 0); }
        }

        @media (prefers-reduced-motion: reduce) {
          .neon-orb-slot,
          .neon-bg-ribbon {
            animation: none;
          }
        }
      `}</style>

            <div
                className={`neon-bg-blend ${dimmed ? "is-dimmed" : ""}`}
                aria-hidden="true"
            >
                <div className="neon-orb-slot neon-orb-1">
                    <div className="neon-orb-fill" />
                </div>

                <div
                    className="neon-orb-slot neon-orb-2"
                    style={
                        secondaryColor
                            ? { "--orb-color": secondaryColor, "--orb-filter": "none" }
                            : { "--orb-filter": "hue-rotate(-135deg)" }
                    }
                >
                    <div className="neon-orb-fill" />
                </div>

                <div className="neon-orb-slot neon-orb-3">
                    <div className="neon-orb-fill" />
                </div>

                <div className="neon-orb-slot neon-orb-4">
                    <div className="neon-orb-fill" />
                </div>

                <div className="neon-orb-slot neon-orb-5">
                    <div className="neon-orb-fill" />
                </div>

                <div className="neon-bg-ribbon" />
            </div>

            <div className="neon-bg-grid" aria-hidden="true" />
        </>
    );
});

export default NeonBackground;