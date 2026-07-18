'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import {
  Bell,
  Settings,
  User,
  ChevronLeft,
  ChevronRight,
  X,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Plus,
  LogOut,
  CalendarDays,
  LayoutDashboard,
  Inbox,
  Check,
  Ban,
  History,
  Sparkles,
} from 'lucide-react';

type Role = 'Consultant' | 'Manager' | 'RTA' | 'CCOD' | 'Admin';
type Theme = 'default' | 'light' | 'dark' | 'emerald' | 'neo';
type Tab = 'Dashboard' | 'Requests' | 'Approved' | 'Rejected' | 'History';

type Shift = {
  id: string;
  start: string;
  end: string;
  label: string;
  claimedBy?: string;
};

type SwapStatus = 'none' | 'pending' | 'approved' | 'rejected';

type DayData = {
  shifts: Shift[];
  swapStatus: SwapStatus;
  off?: boolean;
};

const ROLES: Role[] = ['Consultant', 'Manager', 'RTA', 'CCOD', 'Admin'];
const THEMES: { id: Theme; name: string }[] = [
  { id: 'default', name: 'Default' },
  { id: 'light', name: 'Light' },
  { id: 'dark', name: 'Dark' },
  { id: 'emerald', name: 'Emerald' },
  { id: 'neo', name: 'Neo' },
];
const TABS: { id: Tab; icon: typeof LayoutDashboard }[] = [
  { id: 'Dashboard', icon: LayoutDashboard },
  { id: 'Requests', icon: Inbox },
  { id: 'Approved', icon: Check },
  { id: 'Rejected', icon: Ban },
  { id: 'History', icon: History },
];

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Deterministic mock schedule generator
function getDayData(year: number, month: number, day: number): DayData {
  const seed = (year * 1000 + (month + 1) * 50 + day) % 7;
  const fullDate = new Date(year, month, day);
  const dow = fullDate.getDay();

  if (dow === 0 || dow === 6) {
    return { shifts: [], swapStatus: 'none', off: true };
  }
  if (seed === 0) {
    return { shifts: [], swapStatus: 'none', off: true };
  }
  if (seed === 1 || seed === 2) {
    return {
      shifts: [
        { id: `${day}-a`, start: '09:00', end: '17:00', label: 'Morning' },
        { id: `${day}-b`, start: '17:00', end: '23:00', label: 'Evening' },
      ],
      swapStatus: seed === 2 ? 'pending' : 'none',
    };
  }
  if (seed === 3) {
    return {
      shifts: [{ id: `${day}-a`, start: '14:00', end: '22:00', label: 'Afternoon' }],
      swapStatus: 'approved',
    };
  }
  if (seed === 4) {
    return {
      shifts: [{ id: `${day}-a`, start: '06:00', end: '14:00', label: 'Early' }],
      swapStatus: 'rejected',
    };
  }
  return {
    shifts: [{ id: `${day}-a`, start: '09:00', end: '17:00', label: 'Day' }],
    swapStatus: 'none',
  };
}

const themeWrapper: Record<Theme, string> = {
  default: 'theme-default',
  light: 'theme-light',
  dark: 'theme-dark',
  emerald: 'theme-emerald',
  neo: 'theme-neo',
};

export default function Home() {
  const [role, setRole] = useState<Role>('Consultant');
  const [theme, setTheme] = useState<Theme>('default');
  const [activeTab, setActiveTab] = useState<Tab>('Dashboard');
  const [viewDate, setViewDate] = useState(new Date(2026, 6, 1)); // July 2026
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [raisedSwaps, setRaisedSwaps] = useState<Set<string>>(new Set());

  const settingsRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function onDoc(e: MouseEvent) {
      const t = e.target as Node;
      if (settingsRef.current && !settingsRef.current.contains(t)) setSettingsOpen(false);
      if (profileRef.current && !profileRef.current.contains(t)) setProfileOpen(false);
      if (notifRef.current && !notifRef.current.contains(t)) setNotifOpen(false);
    }
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarCells = useMemo(() => {
    const cells: (number | null)[] = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [firstDay, daysInMonth]);

  function prevMonth() {
    setViewDate(new Date(year, month - 1, 1));
  }
  function nextMonth() {
    setViewDate(new Date(year, month + 1, 1));
  }
  function today() {
    setViewDate(new Date(2026, 6, 1));
  }

  function raiseSwap(day: number) {
    const key = `${year}-${month}-${day}`;
    setRaisedSwaps((prev) => new Set(prev).add(key));
  }

  function isRaised(day: number) {
    return raisedSwaps.has(`${year}-${month}-${day}`);
  }

  const selectedData = selectedDay !== null ? getDayData(year, month, selectedDay) : null;
  const selectedRaised = selectedDay !== null ? isRaised(selectedDay) : false;

  return (
    <div className={`${themeWrapper[theme]} min-h-screen`}>
      {/* HEADER */}
      <header className="hdr sticky top-0 z-50">
        <div className="hdr-inner">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="logo-badge">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="logo-text">ShiftSwap</div>
          </div>

          {/* Center nav */}
          <nav className="hidden md:flex items-center gap-1">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`nav-item ${active ? 'nav-active' : ''}`}
                >
                  <Icon className="h-4 w-4" />
                  {t.id}
                </button>
              );
            })}
          </nav>

          {/* Right cluster */}
          <div className="flex items-center gap-1.5">
            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button className="icon-btn" onClick={() => setNotifOpen((v) => !v)}>
                <Bell className="h-5 w-5" />
                <span className="notif-dot" />
              </button>
              {notifOpen && (
                <div className="dropdown w-80">
                  <div className="dropdown-title">Notifications</div>
                  <div className="notif-item">
                    <AlertCircle className="h-4 w-4 text-amber-500" />
                    <div>
                      <div className="text-sm font-medium">Swap request pending</div>
                      <div className="text-xs opacity-70">Jul 14 — awaiting Manager approval</div>
                    </div>
                  </div>
                  <div className="notif-item">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    <div>
                      <div className="text-sm font-medium">Swap approved</div>
                      <div className="text-xs opacity-70">Jul 09 — have a great day off</div>
                    </div>
                  </div>
                  <div className="notif-item">
                    <XCircle className="h-4 w-4 text-rose-500" />
                    <div>
                      <div className="text-sm font-medium">Swap rejected</div>
                      <div className="text-xs opacity-70">Jul 12 — coverage required</div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Settings */}
            <div className="relative" ref={settingsRef}>
              <button className="icon-btn" onClick={() => setSettingsOpen((v) => !v)}>
                <Settings className="h-5 w-5" />
              </button>
              {settingsOpen && (
                <div className="dropdown w-64">
                  <div className="dropdown-title">Settings</div>
                  <div className="px-3 py-2">
                    <div className="text-xs uppercase tracking-wider opacity-60 mb-2">Theme</div>
                    <div className="grid grid-cols-1 gap-1">
                      {THEMES.map((t) => (
                        <button
                          key={t.id}
                          onClick={() => setTheme(t.id)}
                          className={`theme-opt ${theme === t.id ? 'theme-opt-active' : ''}`}
                        >
                          <span className={`theme-swatch sw-${t.id}`} />
                          {t.name}
                          {theme === t.id && <Check className="h-4 w-4 ml-auto" />}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="dropdown-divider" />
                  <div className="px-3 py-2 text-xs opacity-60 flex items-center justify-between">
                    <span>Version</span>
                    <span className="font-mono">v1.0.0</span>
                  </div>
                </div>
              )}
            </div>

            {/* Profile */}
            <div className="relative" ref={profileRef}>
              <button className="avatar-btn" onClick={() => setProfileOpen((v) => !v)}>
                <div className="avatar">
                  <User className="h-4 w-4" />
                </div>
              </button>
              {profileOpen && (
                <div className="dropdown w-64">
                  <div className="px-3 py-3">
                    <div className="font-semibold">Avery Mitchell</div>
                    <div className="text-xs opacity-70 mt-0.5">{role}</div>
                  </div>
                  <div className="dropdown-divider" />
                  <button className="dropdown-row">
                    <User className="h-4 w-4" /> Profile
                  </button>
                  <button className="dropdown-row text-rose-500">
                    <LogOut className="h-4 w-4" /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* MAIN */}
      <main className="main-wrap">
        <div className="main-inner">
          {activeTab === 'Dashboard' && (
            <>
              {/* Title row */}
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
                <div>
                  <h1 className="page-title">Schedule Dashboard</h1>
                  <p className="page-sub">
                    Viewing <span className="font-medium">{MONTH_NAMES[month]} {year}</span> · Role: <span className="font-medium">{role}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={prevMonth} className="ghost-btn"><ChevronLeft className="h-4 w-4" /></button>
                  <button onClick={today} className="ghost-btn px-3 text-sm">Today</button>
                  <button onClick={nextMonth} className="ghost-btn"><ChevronRight className="h-4 w-4" /></button>
                </div>
              </div>

              {/* Legend */}
              <div className="legend-bar">
                <span className="legend-item"><span className="dot dot-day" /> Day shift</span>
                <span className="legend-item"><span className="dot dot-split" /> Split shift</span>
                <span className="legend-item"><span className="dot dot-off" /> Off</span>
                <span className="legend-item"><span className="dot dot-pending" /> Swap pending</span>
                <span className="legend-item"><span className="dot dot-approved" /> Swap approved</span>
                <span className="legend-item"><span className="dot dot-rejected" /> Swap rejected</span>
              </div>

              {/* Calendar */}
              <div className="cal-card">
                <div className="cal-grid-7">
                  {DAY_NAMES.map((d) => (
                    <div key={d} className="cal-dow">{d}</div>
                  ))}
                </div>
                <div className="cal-grid-7">
                  {calendarCells.map((day, idx) => {
                    if (day === null) return <div key={`e-${idx}`} className="cal-empty" />;
                    const data = getDayData(year, month, day);
                    const raised = isRaised(day);
                    return (
                      <button
                        key={day}
                        onClick={() => setSelectedDay(day)}
                        className="cal-cell"
                      >
                        <div className="cal-date">{day}</div>
                        <div className="cal-body">
                          {data.off ? (
                            <span className="badge-off">OFF</span>
                          ) : (
                            <div className="shift-stack">
                              {data.shifts.map((s) => (
                                <span key={s.id} className="badge-shift">
                                  {s.start} – {s.end}
                                </span>
                              ))}
                            </div>
                          )}
                          {raised && !data.off && <span className="mini-pending">Swap raised</span>}
                          {!raised && data.swapStatus === 'pending' && (
                            <span className="mini-pending">Pending</span>
                          )}
                          {data.swapStatus === 'approved' && (
                            <span className="mini-approved">Approved</span>
                          )}
                          {data.swapStatus === 'rejected' && (
                            <span className="mini-rejected">Rejected</span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {activeTab !== 'Dashboard' && (
            <div className="empty-state">
              <div className="empty-icon">
                {activeTab === 'Requests' && <Inbox className="h-8 w-8" />}
                {activeTab === 'Approved' && <Check className="h-8 w-8" />}
                {activeTab === 'Rejected' && <Ban className="h-8 w-8" />}
                {activeTab === 'History' && <History className="h-8 w-8" />}
              </div>
              <h2 className="empty-title">{activeTab}</h2>
              <p className="empty-sub">This screen is part of Phase 2. The prototype focuses on the Dashboard + calendar popup flow.</p>
            </div>
          )}
        </div>
      </main>

      {/* MODAL */}
      {selectedDay !== null && selectedData && (
        <div className="modal-overlay" onClick={() => setSelectedDay(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <div className="modal-date">
                  {MONTH_NAMES[month]} {selectedDay}, {year}
                </div>
                <div className="modal-sub">
                  {selectedData.off
                    ? 'Day off — no shifts scheduled'
                    : `${selectedData.shifts.length} shift${selectedData.shifts.length > 1 ? 's' : ''} scheduled`}
                </div>
              </div>
              <button className="icon-btn" onClick={() => setSelectedDay(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="modal-body">
              {/* Existing swap status */}
              <div className="modal-section">
                <div className="section-label">Swap status</div>
                {selectedRaised ? (
                  <div className="status-pill status-pending">
                    <AlertCircle className="h-4 w-4" /> Pending — raised by you, awaiting approval
                  </div>
                ) : selectedData.swapStatus === 'approved' ? (
                  <div className="status-pill status-approved">
                    <CheckCircle2 className="h-4 w-4" /> Approved — swap confirmed
                  </div>
                ) : selectedData.swapStatus === 'rejected' ? (
                  <div className="status-pill status-rejected">
                    <XCircle className="h-4 w-4" /> Rejected — coverage required
                  </div>
                ) : selectedData.swapStatus === 'pending' ? (
                  <div className="status-pill status-pending">
                    <AlertCircle className="h-4 w-4" /> Pending — awaiting Manager approval
                  </div>
                ) : (
                  <div className="status-pill status-none">
                    <Clock className="h-4 w-4" /> No swap request for this day
                  </div>
                )}
              </div>

              {/* Split shifts */}
              {!selectedData.off && (
                <div className="modal-section">
                  <div className="section-label">
                    Split shifts {selectedData.shifts.length > 1 && <span className="opacity-60">(claimable)</span>}
                  </div>
                  <div className="shift-list">
                    {selectedData.shifts.map((s) => (
                      <div key={s.id} className="shift-row">
                        <div className="shift-time">
                          <Clock className="h-4 w-4 opacity-60" />
                          <div>
                            <div className="font-medium">{s.start} – {s.end}</div>
                            <div className="text-xs opacity-60">{s.label}</div>
                          </div>
                        </div>
                        <button className="claim-btn">Claim</button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action */}
              <div className="modal-section">
                {!selectedRaised && selectedData.swapStatus === 'none' && !selectedData.off && (
                  <button className="raise-btn" onClick={() => raiseSwap(selectedDay)}>
                    <Plus className="h-5 w-5" />
                    Raise Swap Request
                  </button>
                )}
                {selectedRaised && (
                  <div className="raise-info">
                    Request raised. You can cancel it from the Requests tab.
                  </div>
                )}
                {selectedData.swapStatus !== 'none' && !selectedRaised && (
                  <div className="raise-info">
                    A swap is already processed for this day.
                  </div>
                )}
                {selectedData.off && (
                  <div className="raise-info">
                    No shifts to swap on an off day.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ROLE SELECTOR */}
      <div className="role-selector">
        <div className="role-label">Role</div>
        <div className="role-pills">
          {ROLES.map((r) => (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={`role-pill ${role === r ? 'role-pill-active' : ''}`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
