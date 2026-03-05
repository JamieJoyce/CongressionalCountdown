import { useState, useEffect } from "react";

const MIDTERM_DATE = new Date("2026-11-03T00:00:00");
const TODAY = new Date("2026-03-04T00:00:00");

// Senate recess periods (from official senate.gov schedule)
const SENATE_RECESSES = [
  { start: "2026-01-01", end: "2026-01-02", label: "New Year's" },
  { start: "2026-01-19", end: "2026-01-23", label: "MLK State Work Period" },
  { start: "2026-02-16", end: "2026-02-20", label: "Presidents' Day" },
  { start: "2026-03-30", end: "2026-04-10", label: "Easter/Passover Recess" },
  { start: "2026-05-04", end: "2026-05-08", label: "State Work Period" },
  { start: "2026-05-25", end: "2026-05-29", label: "Memorial Day Recess" },
  { start: "2026-06-19", end: "2026-06-19", label: "Juneteenth" },
  { start: "2026-06-29", end: "2026-07-10", label: "Independence Day Recess" },
  { start: "2026-08-10", end: "2026-09-11", label: "August Recess" },
  { start: "2026-10-05", end: "2026-11-06", label: "Election Recess" },
  { start: "2026-11-11", end: "2026-11-13", label: "Veterans Day" },
  { start: "2026-11-23", end: "2026-11-27", label: "Thanksgiving" },
  { start: "2026-12-21", end: "2026-12-31", label: "Holiday Recess" },
];

// Major legislative session windows (both chambers together)
const SESSION_WINDOWS = [
  {
    id: 1,
    label: "Window 1",
    start: "2026-01-05",
    end: "2026-01-16",
    weeks: 2,
    note: "Senate has MLK recess Jan 19–23; House in session",
    phase: "early",
    urgency: "low",
    bothInSession: true,
  },
  {
    id: 2,
    label: "Window 2",
    start: "2026-01-26",
    end: "2026-02-13",
    weeks: 3,
    note: "Jan 30 gov't funding deadline — legislative attention split",
    phase: "early",
    urgency: "medium",
    bothInSession: true,
  },
  {
    id: 3,
    label: "Window 3",
    start: "2026-02-23",
    end: "2026-03-27",
    weeks: 5,
    note: "Longest pre-recess stretch. Best window for committee hearings.",
    phase: "prime",
    urgency: "high",
    bothInSession: true,
  },
  {
    id: 4,
    label: "Window 4",
    start: "2026-04-13",
    end: "2026-05-01",
    weeks: 3,
    note: "Post-Easter return. Good for floor action if committee work done.",
    phase: "prime",
    urgency: "high",
    bothInSession: true,
  },
  {
    id: 5,
    label: "Window 5",
    start: "2026-05-11",
    end: "2026-05-22",
    weeks: 2,
    note: "Short window before Memorial Day recess.",
    phase: "prime",
    urgency: "high",
    bothInSession: true,
  },
  {
    id: 6,
    label: "Window 6",
    start: "2026-06-01",
    end: "2026-06-26",
    weeks: 3.5,
    note: "Pre-4th of July push. Juneteenth break June 19.",
    phase: "prime",
    urgency: "high",
    bothInSession: true,
  },
  {
    id: 7,
    label: "Window 7",
    start: "2026-07-13",
    end: "2026-08-07",
    weeks: 3.5,
    note: "Senate stays in session first week of August; House goes on recess Aug 3.",
    phase: "late",
    urgency: "critical",
    bothInSession: true,
  },
  {
    id: 8,
    label: "Window 8",
    start: "2026-09-14",
    end: "2026-10-02",
    weeks: 2.5,
    note: "⚠️ LAST REAL WINDOW before election recess. Critical deadline.",
    phase: "final",
    urgency: "critical",
    bothInSession: true,
  },
  {
    id: 9,
    label: "Window 9",
    start: "2026-11-09",
    end: "2026-11-20",
    weeks: 1.5,
    note: "Post-election lame duck. Limited if majority shifts.",
    phase: "lame-duck",
    urgency: "low",
    bothInSession: false,
  },
  {
    id: 10,
    label: "Window 10",
    start: "2026-11-30",
    end: "2026-12-18",
    weeks: 2.5,
    note: "Target adjournment Dec 18. Year-end bill packaging possible.",
    phase: "lame-duck",
    urgency: "low",
    bothInSession: false,
  },
];

const BILL_STAGES = [
  {
    stage: "Introduction & Referral",
    normalDays: "1–7",
    withPressureDays: "1–3",
    desc: "Bill is drafted, introduced, and referred to committee.",
  },
  {
    stage: "Committee Hearing",
    normalDays: "30–90",
    withPressureDays: "14–30",
    desc: "Subcommittee/committee holds hearings, marks up the bill.",
  },
  {
    stage: "Committee Vote",
    normalDays: "14–60",
    withPressureDays: "7–21",
    desc: "Full committee votes to report the bill to the floor.",
  },
  {
    stage: "Floor Scheduling",
    normalDays: "14–120",
    withPressureDays: "7–30",
    desc: "Leadership schedules floor time (House Rules, Senate unanimous consent).",
  },
  {
    stage: "Floor Debate & Vote",
    normalDays: "1–14",
    withPressureDays: "1–7",
    desc: "Full chamber debate, amendments, and passage vote.",
  },
  {
    stage: "Conference / Bicameral Reconciliation",
    normalDays: "14–60",
    withPressureDays: "7–21",
    desc: "If House & Senate pass different versions, differences are reconciled.",
  },
  {
    stage: "Presidential Signature",
    normalDays: "1–10",
    withPressureDays: "1–5",
    desc: "President signs or vetoes. Bill becomes law.",
  },
];

const phaseColors = {
  early: { bg: "#1e293b", border: "#334155", badge: "#3b82f6", text: "#93c5fd" },
  prime: { bg: "#14532d", border: "#166534", badge: "#22c55e", text: "#86efac" },
  late: { bg: "#7c2d12", border: "#9a3412", badge: "#f97316", text: "#fed7aa" },
  final: { bg: "#7f1d1d", border: "#991b1b", badge: "#ef4444", text: "#fca5a5" },
  "lame-duck": { bg: "#1e1b4b", border: "#312e81", badge: "#8b5cf6", text: "#c4b5fd" },
};

function getCountdown(from, to) {
  const diff = to - from;
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, total: 0 };
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);
  return { days, hours, minutes, seconds, total: diff };
}

function isWindowPast(end) {
  return new Date(end) < TODAY;
}
function isWindowCurrent(start, end) {
  const s = new Date(start);
  const e = new Date(end);
  return s <= TODAY && TODAY <= e;
}
function isWindowFuture(start) {
  return new Date(start) > TODAY;
}

function formatDate(str) {
  const d = new Date(str + "T12:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function WindowCard({ w, index }) {
  const past = isWindowPast(w.end);
  const current = isWindowCurrent(w.start, w.end);
  const colors = phaseColors[w.phase];
  const daysUntil = Math.max(0, Math.floor((new Date(w.start) - TODAY) / 86400000));
  const daysLeft = current
    ? Math.max(0, Math.floor((new Date(w.end) - TODAY) / 86400000))
    : null;

  return (
    <div
      style={{
        background: past ? "#0f172a" : colors.bg,
        border: `1px solid ${past ? "#1e293b" : colors.border}`,
        borderRadius: 12,
        padding: "16px 20px",
        opacity: past ? 0.45 : 1,
        position: "relative",
        transition: "transform 0.2s",
      }}
    >
      {current && (
        <div
          style={{
            position: "absolute",
            top: -1,
            left: -1,
            right: -1,
            bottom: -1,
            borderRadius: 12,
            border: "2px solid #facc15",
            pointerEvents: "none",
            boxShadow: "0 0 16px rgba(250,204,21,0.3)",
          }}
        />
      )}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <span
              style={{
                background: past ? "#1e293b" : colors.badge,
                color: past ? "#64748b" : "#fff",
                fontSize: 11,
                fontWeight: 700,
                padding: "2px 8px",
                borderRadius: 99,
                fontFamily: "monospace",
                letterSpacing: "0.05em",
              }}
            >
              {w.label}
            </span>
            {current && (
              <span style={{ background: "#facc15", color: "#000", fontSize: 11, fontWeight: 800, padding: "2px 8px", borderRadius: 99 }}>
                ● ACTIVE NOW
              </span>
            )}
            {!current && !past && (
              <span style={{ color: "#64748b", fontSize: 11 }}>in {daysUntil}d</span>
            )}
            {past && <span style={{ color: "#475569", fontSize: 11 }}>PASSED</span>}
          </div>
          <div style={{ color: past ? "#475569" : "#f1f5f9", fontWeight: 600, fontSize: 15, marginBottom: 4 }}>
            {formatDate(w.start)} – {formatDate(w.end)}
            <span style={{ color: past ? "#475569" : colors.text, marginLeft: 8, fontSize: 13, fontWeight: 400 }}>
              ({w.weeks} wks)
            </span>
          </div>
          <div style={{ color: past ? "#475569" : "#94a3b8", fontSize: 13 }}>{w.note}</div>
        </div>
        <div style={{ textAlign: "right", flexShrink: 0 }}>
          <div
            style={{
              background: past ? "#1e293b" : `${colors.badge}22`,
              border: `1px solid ${past ? "#334155" : colors.border}`,
              borderRadius: 8,
              padding: "6px 10px",
              fontSize: 11,
              color: past ? "#475569" : colors.text,
              fontWeight: 600,
            }}
          >
            {w.urgency.toUpperCase()}
          </div>
          {current && daysLeft !== null && (
            <div style={{ color: "#facc15", fontSize: 12, marginTop: 4, fontWeight: 700 }}>
              {daysLeft}d left
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [now, setNow] = useState(new Date());
  const [tab, setTab] = useState("schedule");

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const cd = getCountdown(now, MIDTERM_DATE);
  const totalDays = Math.floor((MIDTERM_DATE - TODAY) / 86400000);
  const elapsed = Math.floor((now - TODAY) / 86400000);
  const progress = Math.min(1, elapsed / totalDays);

  const futureWindows = SESSION_WINDOWS.filter((w) => !isWindowPast(w.end));
  const preMidtermWindows = futureWindows.filter((w) => new Date(w.start) < MIDTERM_DATE);

  const totalPreMidtermWeeks = preMidtermWindows.reduce((s, w) => s + w.weeks, 0);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#020817",
        color: "#e2e8f0",
        fontFamily: "'Georgia', serif",
        padding: "0 0 60px",
      }}
    >
      {/* Header */}
      <div
        style={{
          background: "linear-gradient(180deg, #0f172a 0%, #020817 100%)",
          borderBottom: "1px solid #1e293b",
          padding: "32px 24px 24px",
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: 11, letterSpacing: "0.2em", color: "#64748b", marginBottom: 8, textTransform: "uppercase", fontFamily: "monospace" }}>
          119th Congress · 2nd Session · 2026
        </div>
        <h1
          style={{
            fontSize: "clamp(22px, 4vw, 36px)",
            fontWeight: 700,
            color: "#f8fafc",
            margin: "0 0 6px",
            letterSpacing: "-0.02em",
          }}
        >
          Legislative Strategy Dashboard
        </h1>
        <p style={{ color: "#64748b", fontSize: 14, margin: 0 }}>
          Your roadmap to passing a bill before the 2026 midterms
        </p>
      </div>

      {/* Countdown */}
      <div
        style={{
          background: "#0f172a",
          borderBottom: "1px solid #1e293b",
          padding: "28px 24px",
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: 11, letterSpacing: "0.15em", color: "#ef4444", marginBottom: 12, textTransform: "uppercase", fontFamily: "monospace" }}>
          ⚡ Countdown to Midterm Election Day · November 3, 2026
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "clamp(12px, 3vw, 32px)",
            flexWrap: "wrap",
          }}
        >
          {[
            { val: cd.days, label: "Days" },
            { val: cd.hours, label: "Hours" },
            { val: cd.minutes, label: "Min" },
            { val: cd.seconds, label: "Sec" },
          ].map(({ val, label }) => (
            <div key={label} style={{ textAlign: "center" }}>
              <div
                style={{
                  fontSize: "clamp(32px, 7vw, 64px)",
                  fontWeight: 800,
                  color: "#f8fafc",
                  fontFamily: "monospace",
                  lineHeight: 1,
                  minWidth: "2ch",
                }}
              >
                {String(val).padStart(2, "0")}
              </div>
              <div style={{ fontSize: 11, color: "#64748b", marginTop: 4, letterSpacing: "0.1em" }}>{label}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 20, maxWidth: 480, margin: "20px auto 0" }}>
          <div style={{ height: 4, background: "#1e293b", borderRadius: 2, overflow: "hidden" }}>
            <div
              style={{
                height: "100%",
                width: `${progress * 100}%`,
                background: "linear-gradient(90deg, #ef4444, #f97316)",
                borderRadius: 2,
                transition: "width 1s",
              }}
            />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#475569", marginTop: 6 }}>
            <span>Today</span>
            <span>Election Day</span>
          </div>
        </div>
        <div
          style={{
            marginTop: 16,
            display: "inline-flex",
            gap: 24,
            background: "#1e293b",
            borderRadius: 10,
            padding: "10px 24px",
            fontSize: 13,
            color: "#94a3b8",
          }}
        >
          <span>
            <strong style={{ color: "#f8fafc" }}>{preMidtermWindows.length}</strong> session windows remaining
          </span>
          <span>
            <strong style={{ color: "#22c55e" }}>~{totalPreMidtermWeeks} weeks</strong> of floor time
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 2, padding: "16px 24px 0", maxWidth: 900, margin: "0 auto", borderBottom: "1px solid #1e293b" }}>
        {[
          { id: "schedule", label: "📅 Session Schedule" },
          { id: "strategy", label: "🗺 Bill Strategy" },
          { id: "timeline", label: "⏱ Timeline Estimates" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              background: tab === t.id ? "#1e293b" : "transparent",
              border: "none",
              color: tab === t.id ? "#f8fafc" : "#64748b",
              padding: "10px 16px",
              borderRadius: "8px 8px 0 0",
              cursor: "pointer",
              fontSize: 13,
              fontWeight: tab === t.id ? 700 : 400,
              fontFamily: "Georgia, serif",
              borderBottom: tab === t.id ? "2px solid #3b82f6" : "2px solid transparent",
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "24px" }}>

        {/* SESSION SCHEDULE TAB */}
        {tab === "schedule" && (
          <div>
            <p style={{ color: "#94a3b8", fontSize: 14, marginBottom: 20 }}>
              Source: Official Senate.gov 2026 Legislative Calendar & House Majority Leader's Office. Dates are tentative and subject to change. Windows marked <span style={{ color: "#facc15" }}>●</span> are currently active.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {SESSION_WINDOWS.map((w, i) => (
                <WindowCard key={w.id} w={w} index={i} />
              ))}
            </div>

            <div style={{ marginTop: 28, background: "#0f172a", border: "1px solid #1e293b", borderRadius: 12, padding: 20 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#f8fafc", marginBottom: 12 }}>📋 Key Recess Dates (Senate)</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 8 }}>
                {SENATE_RECESSES.map((r) => (
                  <div key={r.label} style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#64748b", padding: "6px 0", borderBottom: "1px solid #1e293b" }}>
                    <span style={{ color: "#94a3b8" }}>{r.label}</span>
                    <span style={{ fontFamily: "monospace" }}>{formatDate(r.start)}{r.start !== r.end ? ` – ${formatDate(r.end)}` : ""}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STRATEGY TAB */}
        {tab === "strategy" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 12, padding: 20 }}>
              <div style={{ fontSize: 16, fontWeight: 700, color: "#f8fafc", marginBottom: 4 }}>⚠️ The Hard Deadline</div>
              <p style={{ color: "#94a3b8", fontSize: 14, lineHeight: 1.7, margin: 0 }}>
                Congress goes on election recess around <strong style={{ color: "#ef4444" }}>October 5, 2026</strong> and doesn't return until after Election Day. 
                This means <strong style={{ color: "#f8fafc" }}>Window 8 (Sept 14 – Oct 2)</strong> is your absolute last realistic opportunity for passage before the midterms. 
                That's only about <strong style={{ color: "#ef4444" }}>2.5 weeks</strong> of floor time. Everything before it is setup.
              </p>
            </div>

            {[
              {
                phase: "NOW – Window 3 (Feb 23–Mar 27)",
                color: "#22c55e",
                label: "Committee Phase",
                actions: [
                  "Introduce the bill and get it referred to the right committee — ideally the one where you have the most friendly members.",
                  "Request a committee hearing immediately. The 5-week Window 3 (Feb–Mar) is the longest pre-recess stretch in the calendar.",
                  "Build a coalition of co-sponsors from both parties. Bipartisan support is the #1 factor in accelerating floor scheduling.",
                  "Engage advocacy groups and media during recesses — members in their home districts are more accessible and responsive to public pressure.",
                ],
              },
              {
                phase: "Window 4–5 (Apr 13 – May 22)",
                color: "#f97316",
                label: "Markup & Committee Vote",
                actions: [
                  "Push for a full committee markup session. This is where your bill gets amended and voted out of committee.",
                  "Public pressure campaigns are highly effective here — member town halls during the April recess are prime opportunities.",
                  "Coordinate constituent calls, op-eds, and grassroots action. Aim for coverage in local district media (more effective than national media for individual members).",
                  "Get the bill scored by CBO if it involves spending — unscored bills get deprioritized by leadership.",
                ],
              },
              {
                phase: "Window 6–7 (Jun 1 – Aug 7)",
                color: "#ef4444",
                label: "Floor Positioning",
                actions: [
                  "Lobby House Rules Committee (if House bill) to grant a rule for floor consideration.",
                  "For the Senate: secure a commitment from the Majority Leader for floor time, or target attaching the bill as an amendment to a must-pass vehicle (appropriations, NDAA).",
                  "The pre-August stretch is when leadership makes final decisions about what gets floor time before election season. This is the lobbying crunch.",
                  "A high-profile public event, petition milestone, or news hook right before the August recess can keep your bill visible during the work period.",
                ],
              },
              {
                phase: "Window 8 (Sept 14 – Oct 2) — THE FINAL WINDOW",
                color: "#ef4444",
                label: "Floor Vote — Last Chance",
                actions: [
                  "This is a 2.5-week window and your absolute last realistic shot before the election recess begins Oct 5.",
                  "September is typically high-pressure with budget deadlines — consider attaching your bill as a rider to spending legislation if standalone passage looks unlikely.",
                  "Massive constituent pressure campaigns should peak here. Phone banks, in-district demonstrations, and earned media all count.",
                  "If the bill has passed one chamber, concentrate all energy on the other. A same-day Senate/House push is possible but requires extraordinary coordination.",
                ],
              },
            ].map((s) => (
              <div key={s.phase} style={{ background: "#0f172a", border: `1px solid #1e293b`, borderRadius: 12, padding: 20 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                  <div style={{ width: 3, height: 32, background: s.color, borderRadius: 2 }} />
                  <div>
                    <div style={{ fontSize: 11, color: s.color, fontFamily: "monospace", letterSpacing: "0.05em", textTransform: "uppercase" }}>{s.phase}</div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: "#f8fafc" }}>{s.label}</div>
                  </div>
                </div>
                <ul style={{ margin: 0, padding: "0 0 0 18px", display: "flex", flexDirection: "column", gap: 8 }}>
                  {s.actions.map((a, i) => (
                    <li key={i} style={{ color: "#94a3b8", fontSize: 14, lineHeight: 1.6 }}>{a}</li>
                  ))}
                </ul>
              </div>
            ))}

            <div style={{ background: "#1e1b4b", border: "1px solid #312e81", borderRadius: 12, padding: 20 }}>
              <div style={{ fontSize: 16, fontWeight: 700, color: "#a5b4fc", marginBottom: 10 }}>💡 Public Pressure Multipliers</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 12 }}>
                {[
                  { tactic: "District constituent calls", impact: "Very High", note: "Members track calls by zip code" },
                  { tactic: "Local newspaper op-eds", impact: "High", note: "More effective than national press" },
                  { tactic: "Town hall appearances", impact: "High", note: "Best during recess periods" },
                  { tactic: "Coalition endorsements", impact: "High", note: "Especially cross-partisan groups" },
                  { tactic: "National petition campaigns", impact: "Medium", note: "Volume signals grassroots depth" },
                  { tactic: "Social media trending", impact: "Medium", note: "More useful for awareness" },
                ].map((t) => (
                  <div key={t.tactic} style={{ background: "#0f172a", borderRadius: 8, padding: 12 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#f8fafc", marginBottom: 2 }}>{t.tactic}</div>
                    <div style={{ fontSize: 11, color: t.impact === "Very High" ? "#22c55e" : t.impact === "High" ? "#f97316" : "#64748b", fontWeight: 700, marginBottom: 2 }}>{t.impact} Impact</div>
                    <div style={{ fontSize: 12, color: "#64748b" }}>{t.note}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TIMELINE TAB */}
        {tab === "timeline" && (
          <div>
            <p style={{ color: "#94a3b8", fontSize: 14, marginBottom: 20 }}>
              Estimates assume a non-controversial bill with moderate bipartisan support. "With Public Pressure" reflects active constituent campaigns, coalition mobilization, and media attention.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {BILL_STAGES.map((s, i) => (
                <div
                  key={s.stage}
                  style={{
                    background: "#0f172a",
                    border: "1px solid #1e293b",
                    borderRadius: i === 0 ? "12px 12px 4px 4px" : i === BILL_STAGES.length - 1 ? "4px 4px 12px 12px" : "4px",
                    padding: "14px 18px",
                    display: "grid",
                    gridTemplateColumns: "28px 1fr 120px 160px",
                    gap: 16,
                    alignItems: "center",
                  }}
                >
                  <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#1e293b", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: "#64748b", fontFamily: "monospace" }}>{i + 1}</div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#f8fafc", marginBottom: 2 }}>{s.stage}</div>
                    <div style={{ fontSize: 12, color: "#64748b" }}>{s.desc}</div>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 11, color: "#475569", marginBottom: 2 }}>Normal</div>
                    <div style={{ fontSize: 13, fontFamily: "monospace", color: "#94a3b8", fontWeight: 600 }}>{s.normalDays}d</div>
                  </div>
                  <div style={{ textAlign: "center", background: "#14532d22", border: "1px solid #166534", borderRadius: 8, padding: "6px 0" }}>
                    <div style={{ fontSize: 11, color: "#4ade80", marginBottom: 2 }}>With Pressure</div>
                    <div style={{ fontSize: 14, fontFamily: "monospace", color: "#86efac", fontWeight: 700 }}>{s.withPressureDays}d</div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 20, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 12, padding: 18 }}>
                <div style={{ fontSize: 13, color: "#64748b", marginBottom: 6 }}>Normal Legislative Timeline</div>
                <div style={{ fontSize: 28, fontWeight: 800, color: "#94a3b8", fontFamily: "monospace" }}>6–18 months</div>
                <div style={{ fontSize: 12, color: "#475569", marginTop: 4 }}>Most bills take 1–2 sessions</div>
              </div>
              <div style={{ background: "#14532d", border: "1px solid #166534", borderRadius: 12, padding: 18 }}>
                <div style={{ fontSize: 13, color: "#4ade80", marginBottom: 6 }}>With Strong Public Pressure</div>
                <div style={{ fontSize: 28, fontWeight: 800, color: "#86efac", fontFamily: "monospace" }}>3–5 months</div>
                <div style={{ fontSize: 12, color: "#4ade80", marginTop: 4 }}>Achievable with sustained campaigns</div>
              </div>
            </div>

            <div style={{ marginTop: 16, background: "#7c2d12", border: "1px solid #9a3412", borderRadius: 12, padding: 18 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#fed7aa", marginBottom: 8 }}>🎯 Your Realistic Window</div>
              <p style={{ color: "#fca5a5", fontSize: 14, lineHeight: 1.7, margin: 0 }}>
                Starting today (March 4), you have roughly <strong>7 months</strong> until the election recess (Oct 5). With sustained public pressure, a 3–5 month timeline is achievable — meaning if your bill enters committee <strong>now</strong>, passage before the election is genuinely possible. 
                The critical path: <strong>committee hearing in Window 3 → markup in Window 4 → floor vote in Window 6–8.</strong> Any slippage past September closes the door until after the election.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
