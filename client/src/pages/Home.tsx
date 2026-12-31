import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Clock3,
  Filter,
  LayoutDashboard,
  ListFilter,
  Menu,
  Pencil,
  Plus,
  Search,
  Target,
  TrendingUp,
  X,
  XCircle,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";

type Outcome = "passed" | "failed" | "pending";

const todayKey = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const outcomeMeta: Record<
  Outcome,
  { label: string; className: string; icon: typeof Check }
> = {
  passed: { label: "Passed", className: "status-passed", icon: CheckCircle2 },
  failed: { label: "Failed", className: "status-failed", icon: XCircle },
  pending: { label: "Pending", className: "status-pending", icon: Clock3 },
};

function Logo() {
  return (
    <Link href="/" className="brand-lockup" aria-label="EvalTrack dashboard">
      <span className="brand-mark">
        <Check size={16} strokeWidth={3} />
      </span>
      <span className="brand-word">
        <strong>Eval</strong>
        <em>Track</em>
      </span>
    </Link>
  );
}

function Sidebar({
  activePath,
  onRecord,
}: {
  activePath: string;
  onRecord: () => void;
}) {
  return (
    <aside className="sidebar">
      <div>
        <Logo />
        <div className="sidebar-rule" />
        <p className="eyebrow sidebar-label">Workspace</p>
        <nav className="side-nav" aria-label="Primary navigation">
          <Link
            href="/"
            className={activePath === "/" ? "side-link active" : "side-link"}
          >
            <LayoutDashboard size={17} /> <span>Overview</span>
          </Link>
          <Link
            href="/history"
            className={
              activePath === "/history" ? "side-link active" : "side-link"
            }
          >
            <ClipboardCheck size={17} /> <span>All evaluations</span>
          </Link>
        </nav>
      </div>
      <div className="sidebar-bottom">
        <div className="sidebar-tip">
          <span className="tip-dot" />
          <div>
            <strong>Keep the queue moving.</strong>
            <p>Record each result while it is fresh.</p>
          </div>
        </div>
        <button className="sidebar-record" onClick={onRecord}>
          <Plus size={17} /> Record evaluation
        </button>
        <p className="sidebar-foot">EvalTrack · Daily operations</p>
      </div>
    </aside>
  );
}

function Topbar({
  onRecord,
  onMenu,
}: {
  onRecord: () => void;
  onMenu: () => void;
}) {
  return (
    <header className="topbar">
      <button
        className="mobile-menu"
        onClick={onMenu}
        aria-label="Open navigation"
      >
        <Menu size={20} />
      </button>
      <div className="topbar-context">
        <span className="topbar-dot" /> Live workspace{" "}
        <span className="topbar-slash">/</span> December 2026
      </div>
      <div className="topbar-actions">
        <span className="topbar-date">
          <CalendarDays size={15} />{" "}
          {new Date().toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric",
          })}
        </span>
        <Button onClick={onRecord} className="record-button">
          <Plus size={17} /> Record evaluation
        </Button>
      </div>
    </header>
  );
}

function MetricCard({
  label,
  value,
  detail,
  accent,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  detail: string;
  accent: string;
  icon: typeof Activity;
}) {
  return (
    <div className={`metric-card ${accent}`}>
      <div className="metric-top">
        <span>{label}</span>
        <span className="metric-icon">
          <Icon size={16} />
        </span>
      </div>
      <strong className="metric-value">{value}</strong>
      <span className="metric-detail">{detail}</span>
    </div>
  );
}

function StatusPill({ outcome }: { outcome: Outcome }) {
  const meta = outcomeMeta[outcome];
  const Icon = meta.icon;
  return (
    <span className={`status-pill ${meta.className}`}>
      <Icon size={13} /> {meta.label}
    </span>
  );
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function ShortDate({ value }: { value: string }) {
  return (
    <span>
      {new Date(value).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })}
    </span>
  );
}

function EmptyState({
  onRecord,
  compact = false,
}: {
  onRecord: () => void;
  compact?: boolean;
}) {
  return (
    <div className={`empty-state ${compact ? "compact" : ""}`}>
      <div className="empty-icon">
        <ClipboardCheck size={20} />
      </div>
      <strong>No evaluations yet</strong>
      <p>Start your ledger by recording the first result.</p>
      <Button onClick={onRecord} variant="outline" size="sm">
        <Plus size={15} /> Record evaluation
      </Button>
    </div>
  );
}

function ActivityTable({
  rows,
  onRecord,
  full = false,
}: {
  rows: Array<{
    id: number;
    evaluator: string;
    category: string;
    outcome: Outcome;
    notes: string | null;
    completedAt: string;
  }>;
  onRecord: () => void;
  full?: boolean;
}) {
  return (
    <div className="activity-card">
      <div className="section-heading table-heading">
        <div>
          <p className="eyebrow">
            {full ? "Evaluation ledger" : "Latest activity"}
          </p>
          <h2>{full ? "All evaluations" : "Recent evaluations"}</h2>
        </div>
        {!full && (
          <Link href="/history" className="view-all">
            View all <ArrowUpRight size={14} />
          </Link>
        )}
      </div>
      {rows.length === 0 ? (
        <EmptyState onRecord={onRecord} compact />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Evaluator</th>
                <th>Category</th>
                <th>Outcome</th>
                <th>Completed</th>
                {full && <th>Notes</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map(row => (
                <tr key={row.id}>
                  <td>
                    <div className="person-cell">
                      <span className="avatar">
                        {row.evaluator.slice(0, 1).toUpperCase()}
                      </span>
                      <span>
                        <strong>{row.evaluator}</strong>
                        <small>{row.notes || "No notes added"}</small>
                      </span>
                    </div>
                  </td>
                  <td>
                    <span className="category-cell">{row.category}</span>
                  </td>
                  <td>
                    <StatusPill outcome={row.outcome} />
                  </td>
                  <td>
                    <span className="date-cell">
                      <CalendarDays size={13} /> {formatDate(row.completedAt)}
                    </span>
                  </td>
                  {full && <td className="notes-cell">{row.notes || "—"}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function RecordModal({
  open,
  onClose,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [evaluator, setEvaluator] = useState("");
  const [category, setCategory] = useState("Quality review");
  const [outcome, setOutcome] = useState<Outcome>("passed");
  const [completedAt, setCompletedAt] = useState(todayKey());
  const [notes, setNotes] = useState("");
  const createEvaluation = trpc.evaluation.create.useMutation({
    onSuccess: () => {
      toast.success("Evaluation recorded", {
        description: "Your totals and activity ledger are up to date.",
      });
      setEvaluator("");
      setNotes("");
      setOutcome("passed");
      setCompletedAt(todayKey());
      onSaved();
      onClose();
    },
    onError: error =>
      toast.error("Could not save evaluation", { description: error.message }),
  });

  if (!open) return null;
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!evaluator.trim()) {
      toast.error("Add an evaluator name first");
      return;
    }
    createEvaluation.mutate({
      evaluator,
      category,
      outcome,
      completedAt,
      notes,
    });
  };
  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="record-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="record-title"
      >
        <div className="modal-topline">
          <div>
            <p className="eyebrow">New ledger entry</p>
            <h2 id="record-title">Record evaluation</h2>
          </div>
          <button className="close-button" onClick={onClose} aria-label="Close">
            <X size={19} />
          </button>
        </div>
        <p className="modal-intro">
          Capture the result while the context is still fresh. You can update
          the ledger again any time.
        </p>
        <form onSubmit={submit}>
          <div className="form-grid">
            <label>
              <span>
                Evaluator <b>*</b>
              </span>
              <Input
                autoFocus
                value={evaluator}
                onChange={event => setEvaluator(event.target.value)}
                placeholder="e.g. Maya Chen"
              />
            </label>
            <label>
              <span>Category</span>
              <div className="select-wrap">
                <select
                  value={category}
                  onChange={event => setCategory(event.target.value)}
                >
                  <option>Quality review</option>
                  <option>Safety check</option>
                  <option>Content accuracy</option>
                  <option>Policy alignment</option>
                  <option>Other</option>
                </select>
                <ChevronDown size={16} />
              </div>
            </label>
            <label>
              <span>Outcome</span>
              <div className="outcome-options">
                {(["passed", "failed", "pending"] as Outcome[]).map(value => (
                  <button
                    key={value}
                    type="button"
                    className={
                      outcome === value
                        ? `outcome-option selected ${value}`
                        : "outcome-option"
                    }
                    onClick={() => setOutcome(value)}
                  >
                    {value === "passed" ? (
                      <CheckCircle2 size={15} />
                    ) : value === "failed" ? (
                      <XCircle size={15} />
                    ) : (
                      <Clock3 size={15} />
                    )}{" "}
                    {outcomeMeta[value].label}
                  </button>
                ))}
              </div>
            </label>
            <label>
              <span>Completion date</span>
              <Input
                type="date"
                value={completedAt}
                onChange={event => setCompletedAt(event.target.value)}
              />
            </label>
          </div>
          <label className="notes-field">
            <span>
              Notes <em>Optional</em>
            </span>
            <textarea
              value={notes}
              onChange={event => setNotes(event.target.value)}
              placeholder="Add a short note about the result…"
              rows={3}
            />
          </label>
          <div className="modal-actions">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              className="record-button"
              disabled={createEvaluation.isPending}
            >
              {createEvaluation.isPending ? (
                "Saving…"
              ) : (
                <>
                  <Check size={16} /> Save evaluation
                </>
              )}
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}

function TargetEditor({
  target,
  onSaved,
}: {
  target: number;
  onSaved: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(String(target));
  const updateTarget = trpc.evaluation.updateTarget.useMutation({
    onSuccess: () => {
      setEditing(false);
      onSaved();
      toast.success("Target updated");
    },
    onError: error =>
      toast.error("Could not update target", { description: error.message }),
  });
  if (!editing)
    return (
      <button
        className="target-edit"
        onClick={() => {
          setValue(String(target));
          setEditing(true);
        }}
      >
        <Pencil size={13} /> Edit target
      </button>
    );
  return (
    <form
      className="target-form"
      onSubmit={event => {
        event.preventDefault();
        updateTarget.mutate({ target: Number(value) });
      }}
    >
      <Input
        type="number"
        min={1}
        max={100000}
        value={value}
        onChange={event => setValue(event.target.value)}
      />
      <Button size="sm" type="submit" disabled={updateTarget.isPending}>
        Save
      </Button>
      <button type="button" onClick={() => setEditing(false)}>
        <X size={15} />
      </button>
    </form>
  );
}

export default function Home() {
  const [location] = useLocation();
  const [recordOpen, setRecordOpen] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [search, setSearch] = useState("");
  const [outcome, setOutcome] = useState<Outcome | "all">("all");
  const utils = trpc.useUtils();
  const overview = trpc.evaluation.overview.useQuery(undefined, {
    refetchOnWindowFocus: false,
  });
  const history = trpc.evaluation.list.useQuery(
    {
      search: search || undefined,
      outcome: outcome === "all" ? undefined : outcome,
    },
    { refetchOnWindowFocus: false }
  );
  const data = overview.data;
  const isHistory = location === "/history";
  const progress = data
    ? Math.min(data.totals.completed / Math.max(data.target, 1), 1)
    : 0;
  const progressPercent = Math.round(progress * 100);
  const maxDaily = Math.max(...(data?.daily.map(day => day.value) ?? [1]), 1);
  const activeDay = new Date().getDay();
  const todayLabel =
    activeDay === 0
      ? "Sun"
      : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][activeDay - 1];
  const filteredRows = history.data ?? [];
  const refresh = () => {
    void utils.evaluation.overview.invalidate();
    void utils.evaluation.list.invalidate();
  };

  return (
    <div className="app-shell">
      <div
        className={mobileNav ? "mobile-nav-overlay open" : "mobile-nav-overlay"}
        onClick={() => setMobileNav(false)}
      >
        <div
          className="mobile-sidebar"
          onClick={event => event.stopPropagation()}
        >
          <div className="mobile-sidebar-top">
            <Logo />
            <button
              className="close-button"
              onClick={() => setMobileNav(false)}
            >
              <X size={18} />
            </button>
          </div>
          <Sidebar
            activePath={location}
            onRecord={() => {
              setRecordOpen(true);
              setMobileNav(false);
            }}
          />
        </div>
      </div>
      <Sidebar activePath={location} onRecord={() => setRecordOpen(true)} />
      <main className="main-content">
        <Topbar
          onRecord={() => setRecordOpen(true)}
          onMenu={() => setMobileNav(true)}
        />
        <div className="page-content">
          {isHistory ? (
            <>
              <div className="page-heading history-heading">
                <div>
                  <p className="eyebrow">Workspace / Ledger</p>
                  <h1>
                    All evaluations<span className="title-period">.</span>
                  </h1>
                  <p className="heading-subtitle">
                    Search, filter, and review every result in your evaluation
                    ledger.
                  </p>
                </div>
                <Button
                  onClick={() => setRecordOpen(true)}
                  className="record-button"
                >
                  <Plus size={17} /> Record evaluation
                </Button>
              </div>
              <div className="history-toolbar">
                <div className="search-field">
                  <Search size={16} />
                  <input
                    value={search}
                    onChange={event => setSearch(event.target.value)}
                    placeholder="Search evaluator, category, notes…"
                  />
                </div>
                <div className="filter-select">
                  <Filter size={15} />
                  <select
                    value={outcome}
                    onChange={event =>
                      setOutcome(event.target.value as Outcome | "all")
                    }
                  >
                    <option value="all">All outcomes</option>
                    <option value="passed">Passed</option>
                    <option value="failed">Failed</option>
                    <option value="pending">Pending</option>
                  </select>
                  <ChevronDown size={15} />
                </div>
                <span className="result-count">
                  {filteredRows.length}{" "}
                  {filteredRows.length === 1 ? "result" : "results"}
                </span>
              </div>
              <ActivityTable
                rows={filteredRows}
                onRecord={() => setRecordOpen(true)}
                full
              />
            </>
          ) : (
            <>
              <div className="page-heading">
                <div>
                  <p className="eyebrow">
                    Thursday, December 24, 2026{" "}
                    <span className="heading-live">• On track</span>
                  </p>
                  <h1>
                    Good morning, Paul<span className="title-period">.</span>
                  </h1>
                  <p className="heading-subtitle">
                    A clear view of what’s been evaluated and what’s next.
                  </p>
                </div>
                <div className="heading-mark">
                  <BarChart3 size={23} />
                  <span>
                    Ops
                    <br />
                    scorecard
                  </span>
                </div>
              </div>
              <section className="metric-grid" aria-label="Summary metrics">
                <MetricCard
                  label="Completed today"
                  value={data?.totals.today ?? "—"}
                  detail="Evaluations closed"
                  accent="metric-coral"
                  icon={CheckCircle2}
                />
                <MetricCard
                  label="This week"
                  value={data?.totals.week ?? "—"}
                  detail="Since Monday"
                  accent="metric-sage"
                  icon={TrendingUp}
                />
                <MetricCard
                  label="Passed"
                  value={data?.totals.passed ?? "—"}
                  detail={`${data?.totals.total ? Math.round((data.totals.passed / data.totals.total) * 100) : 0}% pass rate`}
                  accent="metric-ink"
                  icon={Target}
                />
                <MetricCard
                  label="Needs attention"
                  value={data?.totals.pending ?? "—"}
                  detail={`${data?.totals.failed ?? 0} failed · ${data?.totals.pending ?? 0} pending`}
                  accent="metric-amber"
                  icon={Activity}
                />
              </section>
              <section className="overview-grid">
                <div className="progress-card">
                  <div className="section-heading">
                    <div>
                      <p className="eyebrow">Completion target</p>
                      <h2>Keep the queue moving</h2>
                    </div>
                    <Target size={19} className="section-icon" />
                  </div>
                  <div className="progress-content">
                    <div
                      className="progress-ring"
                      style={
                        {
                          "--progress": `${progressPercent * 3.6}deg`,
                        } as React.CSSProperties
                      }
                    >
                      <div>
                        <strong>{progressPercent}%</strong>
                        <span>complete</span>
                      </div>
                    </div>
                    <div className="progress-copy">
                      <strong>
                        {data?.totals.completed ?? 0}{" "}
                        <span>/ {data?.target ?? 40}</span>
                      </strong>
                      <p>
                        {progressPercent >= 100
                          ? "Target reached. Nice work."
                          : `${(data?.target ?? 40) - (data?.totals.completed ?? 0)} evaluations to reach target.`}
                      </p>
                      <TargetEditor
                        target={data?.target ?? 40}
                        onSaved={refresh}
                      />
                    </div>
                  </div>
                  <div className="progress-track">
                    <span style={{ width: `${progressPercent}%` }} />
                  </div>
                </div>
                <div className="status-card">
                  <div className="section-heading">
                    <div>
                      <p className="eyebrow">Outcome mix</p>
                      <h2>At a glance</h2>
                    </div>
                    <ListFilter size={19} className="section-icon" />
                  </div>
                  <div className="status-total">
                    <strong>{data?.totals.total ?? 0}</strong>
                    <span>total evaluations</span>
                  </div>
                  <div className="status-list">
                    <div>
                      <span className="status-key passed-key" />
                      <span>Passed</span>
                      <strong>{data?.totals.passed ?? 0}</strong>
                    </div>
                    <div>
                      <span className="status-key failed-key" />
                      <span>Failed</span>
                      <strong>{data?.totals.failed ?? 0}</strong>
                    </div>
                    <div>
                      <span className="status-key pending-key" />
                      <span>Pending</span>
                      <strong>{data?.totals.pending ?? 0}</strong>
                    </div>
                  </div>
                </div>
              </section>
              <section className="chart-card">
                <div className="section-heading">
                  <div>
                    <p className="eyebrow">Weekly pulse</p>
                    <h2>Completed this week</h2>
                  </div>
                  <span className="chart-total">
                    <strong>{data?.totals.week ?? 0}</strong> completed
                  </span>
                </div>
                <div className="bar-chart">
                  {data?.daily.map(day => (
                    <div className="bar-column" key={day.date}>
                      <div className="bar-value">{day.value || ""}</div>
                      <div
                        className={
                          day.label === todayLabel ? "bar active" : "bar"
                        }
                        style={{
                          height: `${Math.max((day.value / maxDaily) * 100, day.value ? 14 : 5)}%`,
                        }}
                      />
                      <span>{day.label}</span>
                    </div>
                  ))}
                </div>
              </section>
              <ActivityTable
                rows={data?.recent ?? []}
                onRecord={() => setRecordOpen(true)}
              />
            </>
          )}
        </div>
      </main>
      <RecordModal
        open={recordOpen}
        onClose={() => setRecordOpen(false)}
        onSaved={refresh}
      />
    </div>
  );
}
