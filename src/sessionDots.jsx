/**
 * Session circles on a Home treatment card.
 * Packages fill one slot per session in the pack (used / next / remaining).
 * Per visit has no total, so it shows one filled circle per logged visit,
 * capped at LOGGED_DOT_CAP, with a +N overflow for the rest.
 */
import { FIGURE_INK, Numeral, pendingDotPaint } from "./figureType";

export const LOGGED_DOT_CAP = 10;

export function loggedDotWindow(used, cap = LOGGED_DOT_CAP) {
  const count = Math.max(0, Number(used) || 0);
  const limit = Number(cap) > 0 ? Number(cap) : LOGGED_DOT_CAP;
  const visible = Math.min(count, limit);
  return { used: count, visible, overflow: Math.max(0, count - visible) };
}

function homeDotSize(isDone, isNext) {
  if (isDone) return 34;
  if (isNext) return 28;
  return 22;
}

export function SessionDot({ index, session, isDone, isNext, palette, onOpen }) {
  const p = palette || {};
  const dot = pendingDotPaint(p);
  const size = homeDotSize(isDone, isNext);
  return (
    <button
      type="button"
      data-testid={isDone ? "session-dot-done" : isNext ? "session-dot-next" : "session-dot-future"}
      data-session-index={index}
      onClick={(e) => {
        e.stopPropagation();
        if (onOpen) onOpen(index, session);
      }}
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        border: isDone ? "none" : isNext ? dot.nextBorder : dot.futureBorder,
        background: isDone
          ? `linear-gradient(135deg,${p.soft},${p.accent})`
          : isNext
            ? `${p.accent}0D`
            : "transparent",
        cursor: isDone || isNext ? "pointer" : "default",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: isDone ? `0 3px 10px ${p.accent}35` : "none",
        transition: "all 0.18s",
        padding: 0,
        flexShrink: 0,
      }}
    >
      {isDone && session && session.photo ? (
        <img src={session.photo} style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }} alt="" />
      ) : isDone ? (
        <Numeral size={12} color="#FFFFFF">{index + 1}</Numeral>
      ) : isNext ? (
        <span style={{ fontSize: 14, color: dot.ink, fontWeight: 600, lineHeight: 1 }}>+</span>
      ) : (
        <Numeral size={11} color={dot.ink}>{index + 1}</Numeral>
      )}
    </button>
  );
}

export function SessionDots({ total, used, sessions, palette, onOpen, countText, overflow = 0 }) {
  const list = Array.isArray(sessions) ? sessions : [];
  const loggedOnly = total == null;
  const usedCount = used != null ? used : list.length;
  const logged = loggedOnly ? loggedDotWindow(usedCount) : null;
  const slots = loggedOnly ? logged.visible : Number(total) || 0;
  const extra = loggedOnly ? logged.overflow : overflow;

  return (
    <div data-testid="session-dots" style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
      {Array.from({ length: slots }).map((_, idx) => {
        const sess = list[idx];
        const isDone = loggedOnly ? true : idx < usedCount;
        const isNext = loggedOnly ? false : idx === usedCount;
        return (
          <SessionDot
            key={idx}
            index={idx}
            session={sess}
            isDone={isDone}
            isNext={isNext}
            palette={palette}
            onOpen={onOpen}
          />
        );
      })}
      {extra > 0 ? (
        <span data-testid="session-dots-overflow" className="num" style={{ fontSize: 12, marginLeft: 4, color: FIGURE_INK, fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontVariantNumeric: "lining-nums tabular-nums" }}>
          +{extra}
        </span>
      ) : null}
      {countText != null && countText !== "" ? (
        <span data-testid="session-dots-count" className="num" style={{ fontSize: 12, marginLeft: 4, color: FIGURE_INK }}>{countText}</span>
      ) : null}
    </div>
  );
}
