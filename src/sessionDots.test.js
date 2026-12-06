import { renderToStaticMarkup } from "react-dom/server";
import { LOGGED_DOT_CAP, loggedDotWindow, SessionDots } from "./sessionDots";

const palette = { bg: "#FDF4EE", soft: "#F5D8C0", accent: "#D49068", text: "#A05830" };

function dots(props) {
  return renderToStaticMarkup(
    <SessionDots
      palette={palette}
      sessions={[{ id: 1, date: "2026-08-01" }, { id: 2, date: "2026-09-12" }]}
      used={2}
      total={6}
      countText="2/6"
      {...props}
    />
  );
}

describe("loggedDotWindow", () => {
  it("shows one slot per logged visit until the cap, then a leftover count", () => {
    expect(loggedDotWindow(0)).toEqual({ used: 0, visible: 0, overflow: 0 });
    expect(loggedDotWindow(1)).toEqual({ used: 1, visible: 1, overflow: 0 });
    expect(loggedDotWindow(10)).toEqual({ used: 10, visible: 10, overflow: 0 });
    expect(loggedDotWindow(11)).toEqual({ used: 11, visible: LOGGED_DOT_CAP, overflow: 1 });
    expect(loggedDotWindow(15)).toEqual({ used: 15, visible: 10, overflow: 5 });
  });
});

describe("package session dots", () => {
  it("fills used circles, marks the next slot, and shows used/total in lining figures", () => {
    const html = dots();
    expect(html).toContain('data-testid="session-dots"');
    expect((html.match(/data-testid="session-dot-done"/g) || []).length).toBe(2);
    expect((html.match(/data-testid="session-dot-next"/g) || []).length).toBe(1);
    expect((html.match(/data-testid="session-dot-future"/g) || []).length).toBe(3);
    expect(html).toContain(">2/6<");
    expect(html).toContain("DM Sans");
    expect(html).toContain("lining-nums");
    expect(html).not.toContain("Cormorant");
  });
});

describe("per-visit session dots", () => {
  it("shows only filled circles and a visit count, with no leftover slots", () => {
    const html = dots({
      total: null,
      used: 3,
      sessions: [
        { id: 1, date: "2026-08-01" },
        { id: 2, date: "2026-09-12" },
        { id: 3, date: "2026-10-16" },
      ],
      countText: "3",
    });
    expect((html.match(/data-testid="session-dot-done"/g) || []).length).toBe(3);
    expect(html).not.toContain('data-testid="session-dot-next"');
    expect(html).not.toContain('data-testid="session-dot-future"');
    expect(html).not.toContain("+1");
    expect(html).toContain('data-testid="session-dots-count"');
    expect(html).toContain(">3<");
  });

  it("caps visible circles at 10 and shows a +N overflow", () => {
    const sessions = Array.from({ length: 12 }, (_, i) => ({ id: i + 1, date: `2026-01-${String(i + 1).padStart(2, "0")}` }));
    const html = dots({ total: null, used: 12, sessions, countText: "12" });
    expect((html.match(/data-testid="session-dot-done"/g) || []).length).toBe(10);
    expect(html).toContain('data-testid="session-dots-overflow"');
    expect(html).toContain(">+2<");
    expect(html).toContain(">12<");
  });
});
