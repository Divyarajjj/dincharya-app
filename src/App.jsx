import { useState, useEffect, useCallback } from "react";

// ─── HAIR ROUTINE DATA ──────────────────────────────────────────────────────
const HAIR_DATA = [
  { morning: "Nothing", evening: "Nothing",              night: "Minoxidil 5% – 1 ml", note: "Apply on dry scalp. No massage." },
  { morning: "Nothing", evening: "Nothing",              night: "Minoxidil 5% – 1 ml", note: "Normal day." },
  { morning: "Nothing", evening: "Nothing",              night: "Minoxidil 5% – 1 ml", note: "Leave 3–5 min." },
  { morning: "Nothing", evening: "Nothing",              night: "Minoxidil 5% – 1 ml", note: "Normal day." },
  { morning: "Nothing", evening: "Ketoconazole Shampoo", night: "Minoxidil 5% – 1 ml", note: "Normal day." },
  { morning: "Nothing", evening: "Dermaroller 0.5 mm",   night: "NO Minoxidil",         note: "Roll gently." },
  { morning: "Nothing", evening: "Nothing",              night: "NO Minoxidil",         note: "24-hr recovery." },
  { morning: "Nothing", evening: "Mild Shampoo",         night: "Minoxidil 5% – 1 ml", note: "Resume." },
  { morning: "Nothing", evening: "Nothing",              night: "Minoxidil 5% – 1 ml", note: "Normal day." },
  { morning: "Nothing", evening: "Nothing",              night: "Minoxidil 5% – 1 ml", note: "Normal day." },
];

const DEFAULT_TASKS = [
  { id: "breakfast",  label: "🍳 Breakfast",         time: "7:15 AM",       tag: "Meal 1",   color: "#C4733A" },
  { id: "lunch",      label: "🥗 Lunch",             time: "11:30 AM",      tag: "Meal 2",   color: "#C4733A" },
  { id: "med-lunch",  label: "💊 Medicine (Lunch)",  time: "~12:00 PM",     tag: "Meds",     color: "#4A7C59" },
  { id: "snack",      label: "🍎 Evening Snack",     time: "After 4:00 PM", tag: "Meal 3",   color: "#C4733A" },
  { id: "dinner",     label: "🌙 Dinner (Light)",    time: "After 8:00 PM", tag: "Meal 4",   color: "#C4733A" },
  { id: "med-dinner", label: "💊 Medicine (Dinner)", time: "After 8:00 PM", tag: "Meds",     color: "#4A7C59" },
  { id: "workout",    label: "💪 Workout",           time: "Mon–Sat",       tag: "Fitness",  color: "#9C5B8A" },
  { id: "shower1",    label: "🚿 Shower #1",         time: "Morning",       tag: "Hygiene",  color: "#5B6FA3" },
  { id: "shower2",    label: "🚿 Shower #2",         time: "Evening",       tag: "Hygiene",  color: "#5B6FA3" },
  { id: "hair",       label: "💈 Hair Routine",      time: "Before Bed",    tag: "Hair",     color: "#5B6FA3" },
];

const DAYS_LABEL = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
function formatDisplay(dateStr) {
  const d = new Date(dateStr + "T12:00:00");
  return `${DAYS_LABEL[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}
function hairDayFor(dateStr, startStr) {
  const a = new Date(startStr + "T12:00:00");
  const b = new Date(dateStr + "T12:00:00");
  const diff = Math.round((b - a) / 86400000);
  return (((diff % 10) + 10) % 10) + 1;
}

// ─── STORAGE HELPERS ─────────────────────────────────────────────────────────
async function storageGet(key) {
  try { return JSON.parse(localStorage.getItem(key)); }
  catch { return null; }
}

function storageSet(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

function storageList(prefix) {
  const keys = Object.keys(localStorage);
  return keys.filter(k => k.startsWith(prefix));
}

// ─── COMPONENTS ──────────────────────────────────────────────────────────────

function CheckItem({ task, checked, onToggle }) {
  return (
    <div
      onClick={() => onToggle(task.id)}
      style={{
        display: "flex", alignItems: "center", gap: 12, padding: "13px 16px",
        borderBottom: "1px solid #E8E3DB", cursor: "pointer",
        background: checked ? "#F5F3F0" : "white",
        transition: "background 0.15s",
      }}
    >
      <div style={{
        width: 20, height: 20, borderRadius: 6, flexShrink: 0,
        border: `2px solid ${checked ? task.color : "#D8D3CB"}`,
        background: checked ? task.color : "transparent",
        display: "flex", alignItems: "center", justifyContent: "center",
        transition: "all 0.2s",
      }}>
        {checked && <svg width="11" height="9" viewBox="0 0 12 10" fill="none"><path d="M1 5l3.5 3.5L11 1" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{
          fontSize: 14, fontWeight: 500,
          color: checked ? "#A09890" : "#1A1714",
          textDecoration: checked ? "line-through" : "none",
          transition: "all 0.2s",
        }}>{task.label}</div>
        <div style={{ fontSize: 11, color: "#A09890", marginTop: 1 }}>{task.time}</div>
      </div>
      <span style={{
        fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 99,
        background: task.color + "18", color: task.color,
        letterSpacing: 0.3,
      }}>{task.tag}</span>
    </div>
  );
}

function WaterTracker({ value, onChange }) {
  return (
    <div style={{ background: "white", borderRadius: 14, padding: 16, border: "1px solid #E8E3DB", marginBottom: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <div style={{ fontSize: 14, fontWeight: 500 }}>💧 4 Litres Daily Goal</div>
        <div style={{ fontSize: 12, fontWeight: 600, color: "#5B6FA3" }}>{value}/8 glasses</div>
      </div>
      <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
        {[...Array(8)].map((_, i) => (
          <div key={i} onClick={() => onChange(i < value ? i : i + 1)}
            style={{
              width: 36, height: 44, borderRadius: "4px 4px 8px 8px",
              border: `2px solid ${i < value ? "#5B6FA3" : "#E0DBD3"}`,
              cursor: "pointer", position: "relative", overflow: "hidden",
              transition: "border-color 0.2s",
            }}>
            <div style={{
              position: "absolute", bottom: 0, left: 0, right: 0,
              height: i < value ? "100%" : "0%",
              background: "#5B6FA320", transition: "height 0.3s ease",
            }}/>
            <div style={{ position: "absolute", bottom: "50%", left: "50%", transform: "translate(-50%, 50%)", fontSize: 15, zIndex: 1 }}>💧</div>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 11, color: "#A09890", marginTop: 8 }}>Each glass = 500 ml · Tap to fill</div>
    </div>
  );
}

function HairCard({ dateStr, hairStartStr }) {
  const day = hairDayFor(dateStr, hairStartStr);
  const h = HAIR_DATA[day - 1];
  return (
    <div style={{
      background: "#1A1714", borderRadius: 14, padding: 18, marginBottom: 10, color: "#F7F4EF",
      position: "relative", overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", right: -20, top: -20, width: 120, height: 120,
        borderRadius: "50%", background: "rgba(91,111,163,0.2)", pointerEvents: "none",
      }}/>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <div style={{ fontFamily: "Georgia, serif", fontSize: 17, fontStyle: "italic" }}>Tonight's Hair Protocol</div>
        <div style={{ background: "#5B6FA3", color: "white", fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 99 }}>Day {day} / 10</div>
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
        {[["Morning", h.morning], ["Evening", h.evening], ["Night", h.night]].map(([label, val]) => (
          <div key={label} style={{ flex: 1, background: "rgba(255,255,255,0.08)", borderRadius: 8, padding: "10px 12px" }}>
            <div style={{ fontSize: 9, letterSpacing: 2, textTransform: "uppercase", color: "rgba(247,244,239,0.5)", marginBottom: 4 }}>{label}</div>
            <div style={{ fontSize: 12, fontWeight: 500 }}>{val}</div>
          </div>
        ))}
      </div>
      <div style={{ background: "rgba(196,115,58,0.2)", borderRadius: 8, padding: "8px 12px", fontSize: 12, color: "rgba(247,244,239,0.8)" }}>
        <span style={{ color: "#C4733A", fontWeight: 600 }}>📝 Note: </span>{h.note}
      </div>
    </div>
  );
}

function ActivityModal({ onAdd, onClose }) {
  const [name, setName] = useState("");
  const [time, setTime] = useState("");
  const [tag, setTag] = useState("Custom");
  const [color, setColor] = useState("#C4733A");
  const COLORS = ["#C4733A","#4A7C59","#5B6FA3","#9C5B8A","#1A1714","#8A5A2B"];
  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 100,
      display: "flex", alignItems: "flex-end", justifyContent: "center",
    }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        background: "white", borderRadius: "20px 20px 0 0", padding: 24, width: "100%", maxWidth: 480,
        animation: "slideUp 0.25s ease",
      }}>
        <style>{`@keyframes slideUp { from { transform: translateY(100%); opacity:0; } to { transform: translateY(0); opacity:1; } }`}</style>
        <div style={{ fontFamily: "Georgia, serif", fontSize: 20, marginBottom: 20, fontStyle: "italic" }}>Add Custom Activity</div>
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 11, fontWeight: 600, letterSpacing: 1.5, textTransform: "uppercase", color: "#8A857D", display: "block", marginBottom: 6 }}>Activity Name</label>
          <input value={name} onChange={e => setName(e.target.value)}
            placeholder="e.g. 🧘 Meditation, 📚 Reading..."
            style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: "1.5px solid #E8E3DB", fontSize: 14, fontFamily: "inherit", outline: "none" }}/>
        </div>
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 11, fontWeight: 600, letterSpacing: 1.5, textTransform: "uppercase", color: "#8A857D", display: "block", marginBottom: 6 }}>Time / Note</label>
          <input value={time} onChange={e => setTime(e.target.value)}
            placeholder="e.g. 6:00 AM, After workout..."
            style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: "1.5px solid #E8E3DB", fontSize: 14, fontFamily: "inherit", outline: "none" }}/>
        </div>
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 11, fontWeight: 600, letterSpacing: 1.5, textTransform: "uppercase", color: "#8A857D", display: "block", marginBottom: 6 }}>Tag Label</label>
          <input value={tag} onChange={e => setTag(e.target.value)}
            placeholder="Custom"
            style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: "1.5px solid #E8E3DB", fontSize: 14, fontFamily: "inherit", outline: "none" }}/>
        </div>
        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 11, fontWeight: 600, letterSpacing: 1.5, textTransform: "uppercase", color: "#8A857D", display: "block", marginBottom: 8 }}>Color</label>
          <div style={{ display: "flex", gap: 8 }}>
            {COLORS.map(c => (
              <div key={c} onClick={() => setColor(c)} style={{
                width: 28, height: 28, borderRadius: "50%", background: c, cursor: "pointer",
                border: color === c ? `3px solid ${c}` : "3px solid transparent",
                boxShadow: color === c ? `0 0 0 2px white, 0 0 0 4px ${c}` : "none",
                transition: "all 0.15s",
              }}/>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onClose} style={{ flex: 1, padding: "12px", borderRadius: 10, border: "1.5px solid #E8E3DB", background: "transparent", fontSize: 14, cursor: "pointer", fontFamily: "inherit" }}>Cancel</button>
          <button onClick={() => { if (name.trim()) onAdd({ id: `custom-${Date.now()}`, label: name.trim(), time: time || "Any time", tag, color, custom: true }); }}
            style={{ flex: 2, padding: "12px", borderRadius: 10, border: "none", background: "#1A1714", color: "white", fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
            + Add Activity
          </button>
        </div>
      </div>
    </div>
  );
}

function HistoryView({ history, onClose }) {
  const dates = Object.keys(history).sort().reverse();
  return (
    <div style={{ position: "fixed", inset: 0, background: "#F7F4EF", zIndex: 200, overflowY: "auto" }}>
      <div style={{ background: "#1A1714", padding: "24px 20px 20px", position: "sticky", top: 0, zIndex: 1 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "#C4733A", marginBottom: 4 }}>100-Day Log</div>
            <div style={{ fontFamily: "Georgia, serif", fontSize: 24, color: "#F7F4EF", fontStyle: "italic" }}>History</div>
          </div>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.1)", border: "none", color: "white", borderRadius: 10, padding: "8px 16px", cursor: "pointer", fontSize: 13, fontFamily: "inherit" }}>← Back</button>
        </div>
      </div>
      <div style={{ padding: "16px 20px" }}>
        {dates.length === 0 && <div style={{ textAlign: "center", color: "#A09890", padding: 40 }}>No history yet. Start checking off today!</div>}
        {dates.map(date => {
          const d = history[date];
          const total = (d.tasks?.length || 0);
          const done  = (d.checks ? Object.values(d.checks).filter(Boolean).length : 0);
          const pct   = total > 0 ? Math.round((done / total) * 100) : 0;
          const water = d.water || 0;
          return (
            <div key={date} style={{ background: "white", borderRadius: 14, padding: 16, marginBottom: 10, border: "1px solid #E8E3DB" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{formatDisplay(date)}</div>
                  <div style={{ fontSize: 11, color: "#A09890", marginTop: 2 }}>Hair Day {hairDayFor(date, d.hairStart || date)}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 18, fontWeight: 700, color: pct >= 80 ? "#4A7C59" : pct >= 50 ? "#C4733A" : "#9C5B8A" }}>{pct}%</div>
                  <div style={{ fontSize: 10, color: "#A09890" }}>{done}/{total} tasks</div>
                </div>
              </div>
              {/* Progress bar */}
              <div style={{ height: 5, background: "#E8E3DB", borderRadius: 99, marginBottom: 10, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${pct}%`, background: pct >= 80 ? "#4A7C59" : "#C4733A", borderRadius: 99, transition: "width 0.5s" }}/>
              </div>
              {/* Checks */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                {d.tasks?.map(t => (
                  <span key={t.id} style={{
                    fontSize: 10, padding: "3px 8px", borderRadius: 99,
                    background: (d.checks?.[t.id] ? t.color + "20" : "#F0EDE8"),
                    color: d.checks?.[t.id] ? t.color : "#A09890",
                    textDecoration: !d.checks?.[t.id] ? "line-through" : "none",
                    fontWeight: 500,
                  }}>{t.label}</span>
                ))}
                <span style={{ fontSize: 10, padding: "3px 8px", borderRadius: 99, background: water >= 8 ? "#5B6FA320" : "#F0EDE8", color: water >= 8 ? "#5B6FA3" : "#A09890", fontWeight: 500 }}>
                  💧 {water}/8
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [loaded, setLoaded]         = useState(false);
  const [tasks, setTasks]           = useState(DEFAULT_TASKS);
  const [checks, setChecks]         = useState({});
  const [water, setWater]           = useState(0);
  const [hairStart, setHairStart]   = useState(todayStr());
  const [history, setHistory]       = useState({});
  const [showModal, setShowModal]   = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [view, setView]             = useState("today"); // today | history

  const today = todayStr();

  // ── LOAD ────────────────────────────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      // Load settings (custom tasks, hair start)
      const settings = await storageGet("settings");
      const customTasks = settings?.customTasks || [];
      const allTasks = [...DEFAULT_TASKS, ...customTasks];
      setTasks(allTasks);
      if (settings?.hairStart) setHairStart(settings.hairStart);

      // Load today's data
      const todayData = await storageGet(`day:${today}`);
      if (todayData) {
        setChecks(todayData.checks || {});
        setWater(todayData.water || 0);
      }

      // Load history (last 100 days)
      const keys = await storageList("day:");
      const hist = {};
      for (const key of keys) {
        const data = await storageGet(key);
        if (data) hist[key.replace("day:", "")] = data;
      }
      setHistory(hist);
      setLoaded(true);
    })();
  }, []);

  // ── SAVE TODAY ──────────────────────────────────────────────────────────────
  const saveToday = useCallback(async (newChecks, newWater, newTasks) => {
    const data = { checks: newChecks, water: newWater, tasks: newTasks, hairStart };
    await storageSet(`day:${today}`, data);
    setHistory(prev => ({ ...prev, [today]: data }));
  }, [today, hairStart]);

  // ── TOGGLE ──────────────────────────────────────────────────────────────────
  const handleToggle = (id) => {
    const newChecks = { ...checks, [id]: !checks[id] };
    setChecks(newChecks);
    saveToday(newChecks, water, tasks);
  };

  // ── WATER ───────────────────────────────────────────────────────────────────
  const handleWater = (val) => {
    setWater(val);
    saveToday(checks, val, tasks);
  };

  // ── ADD ACTIVITY ────────────────────────────────────────────────────────────
  const handleAddActivity = async (task) => {
    const newTasks = [...tasks, task];
    setTasks(newTasks);
    setShowModal(false);
    const customTasks = newTasks.filter(t => t.custom);
    const settings = await storageGet("settings") || {};
    await storageSet("settings", { ...settings, customTasks, hairStart });
    saveToday(checks, water, newTasks);
  };

  // ── PROGRESS ────────────────────────────────────────────────────────────────
  const totalItems = tasks.length + 1; // +1 for water
  const doneItems  = tasks.filter(t => checks[t.id]).length + (water >= 8 ? 1 : 0);
  const pct = Math.round((doneItems / totalItems) * 100);

  const isSunday = new Date().getDay() === 0;

  if (!loaded) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", background: "#F7F4EF" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 32, marginBottom: 12 }}>💈</div>
        <div style={{ fontSize: 13, color: "#A09890" }}>Loading your routine...</div>
      </div>
    </div>
  );

  return (
    <div style={{ background: "#F7F4EF", minHeight: "100vh", fontFamily: "'DM Sans', -apple-system, sans-serif", color: "#1A1714" }}>

      {showHistory && <HistoryView history={history} onClose={() => setShowHistory(false)} />}
      {showModal && <ActivityModal onAdd={handleAddActivity} onClose={() => setShowModal(false)} />}

      {/* HEADER */}
      <div style={{ background: "#1A1714", padding: "28px 20px 22px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", right: -30, top: -30, width: 180, height: 180, borderRadius: "50%", background: "rgba(196,115,58,0.12)", pointerEvents: "none" }}/>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div style={{ fontSize: 10, letterSpacing: 2.5, textTransform: "uppercase", color: "#C4733A", marginBottom: 5, fontWeight: 600 }}>
              {formatDisplay(today)}
            </div>
            <div style={{ fontFamily: "Georgia, serif", fontSize: 28, color: "#F7F4EF", fontStyle: "italic", lineHeight: 1.1 }}>Daily Routine</div>
            <div style={{ fontSize: 12, color: "rgba(247,244,239,0.45)", marginTop: 4 }}>
              {isSunday ? "🛋 Rest day — you've earned it!" : "Stay consistent, stay strong 💪"}
            </div>
          </div>
          <button onClick={() => setShowHistory(true)} style={{
            background: "rgba(255,255,255,0.1)", border: "none", color: "rgba(247,244,239,0.7)",
            borderRadius: 10, padding: "8px 13px", cursor: "pointer", fontSize: 11, fontFamily: "inherit", fontWeight: 600, letterSpacing: 0.5,
          }}>📊 History</button>
        </div>
        {/* Mini hair day badge */}
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#5B6FA3", color: "white", fontSize: 10, fontWeight: 600, padding: "3px 11px", borderRadius: 99, marginTop: 12, letterSpacing: 0.5 }}>
          💈 Hair Routine — Day {hairDayFor(today, hairStart)} / 10
        </div>
      </div>

      {/* PROGRESS */}
      <div style={{ background: "white", padding: "13px 20px", borderBottom: "1px solid #E8E3DB", display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ fontSize: 12, fontWeight: 500, color: "#8A857D", whiteSpace: "nowrap" }}>Today's Progress</div>
        <div style={{ flex: 1, height: 6, background: "#E8E3DB", borderRadius: 99, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${pct}%`, background: pct >= 80 ? "#4A7C59" : "#C4733A", borderRadius: 99, transition: "width 0.5s cubic-bezier(.4,0,.2,1)" }}/>
        </div>
        <div style={{ fontSize: 12, fontWeight: 700, color: pct >= 80 ? "#4A7C59" : "#C4733A", width: 32, textAlign: "right" }}>{pct}%</div>
      </div>

      <div style={{ padding: "16px 20px 0" }}>

        {/* TASKS */}
        {[
          { label: "🍽 Meals & Medicine", ids: ["breakfast","lunch","med-lunch","snack","dinner","med-dinner"] },
          { label: "🏃 Health & Hygiene", ids: ["workout","shower1","shower2"] },
        ].map(section => {
          const sectionTasks = tasks.filter(t => section.ids.includes(t.id));
          return (
            <div key={section.label} style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: 2.5, textTransform: "uppercase", color: "#8A857D", marginBottom: 8, display: "flex", alignItems: "center", gap: 8 }}>
                {section.label}
                <div style={{ flex: 1, height: 1, background: "#E8E3DB" }}/>
              </div>
              <div style={{ background: "white", borderRadius: 14, overflow: "hidden", border: "1px solid #E8E3DB" }}>
                {sectionTasks.map(t => <CheckItem key={t.id} task={t} checked={!!checks[t.id]} onToggle={handleToggle}/>)}
              </div>
            </div>
          );
        })}

        {/* CUSTOM ACTIVITIES */}
        {tasks.filter(t => t.custom).length > 0 && (
          <div style={{ marginBottom: 10 }}>
            <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: 2.5, textTransform: "uppercase", color: "#8A857D", marginBottom: 8, display: "flex", alignItems: "center", gap: 8 }}>
              ⭐ Custom Activities
              <div style={{ flex: 1, height: 1, background: "#E8E3DB" }}/>
            </div>
            <div style={{ background: "white", borderRadius: 14, overflow: "hidden", border: "1px solid #E8E3DB" }}>
              {tasks.filter(t => t.custom).map(t => <CheckItem key={t.id} task={t} checked={!!checks[t.id]} onToggle={handleToggle}/>)}
            </div>
          </div>
        )}

        {/* WATER */}
        <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: 2.5, textTransform: "uppercase", color: "#8A857D", marginBottom: 8, display: "flex", alignItems: "center", gap: 8 }}>
          💧 Water Intake
          <div style={{ flex: 1, height: 1, background: "#E8E3DB" }}/>
        </div>
        <WaterTracker value={water} onChange={handleWater}/>

        {/* HAIR ROUTINE */}
        <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: 2.5, textTransform: "uppercase", color: "#8A857D", marginBottom: 8, display: "flex", alignItems: "center", gap: 8 }}>
          💈 Hair Routine
          <div style={{ flex: 1, height: 1, background: "#E8E3DB" }}/>
        </div>
        <HairCard dateStr={today} hairStartStr={hairStart}/>
        <div style={{ background: "white", borderRadius: 14, overflow: "hidden", border: "1px solid #E8E3DB", marginBottom: 10 }}>
          <CheckItem task={{ id: "hair", label: "💈 Hair Routine Done", time: "Before Bed", tag: "Hair", color: "#5B6FA3" }} checked={!!checks["hair"]} onToggle={handleToggle}/>
        </div>

        {/* ADD ACTIVITY */}
        <button onClick={() => setShowModal(true)} style={{
          width: "100%", padding: "14px", borderRadius: 14, border: "2px dashed #D0CBC2",
          background: "transparent", color: "#8A857D", fontSize: 13, fontWeight: 500,
          cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s", marginBottom: 10,
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
        }}>
          <span style={{ fontSize: 18 }}>+</span> Add Custom Activity
        </button>

        {/* ADJUST HAIR DAY */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <button onClick={async () => {
            const d = prompt("Enter your current hair routine day (1–10):");
            const n = parseInt(d);
            if (n >= 1 && n <= 10) {
              const base = new Date(today + "T12:00:00");
              base.setDate(base.getDate() - (n - 1));
              const newStart = base.toISOString().slice(0,10);
              setHairStart(newStart);
              const settings = await storageGet("settings") || {};
              await storageSet("settings", { ...settings, hairStart: newStart });
            }
          }} style={{
            background: "transparent", border: "1.5px solid #E0DBD3", color: "#8A857D",
            fontFamily: "inherit", fontSize: 11, fontWeight: 500, padding: "7px 18px",
            borderRadius: 99, cursor: "pointer", letterSpacing: 0.5,
          }}>
            ✏️ Adjust Hair Day · Currently Day {hairDayFor(today, hairStart)}
          </button>
        </div>

      </div>
    </div>
  );
}