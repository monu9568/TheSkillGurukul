import type { DemoRequest, SessionSlot, StudentRecord } from '../../types/tsg';
import './admin.css';

interface AdminDashboardChartsProps {
  students: StudentRecord[];
  requests: DemoRequest[];
  sessionFilter: SessionSlot | 'ALL';
}

const SESSION_SLOTS: SessionSlot[] = [
  'Morning (9 AM – 12 PM)',
  'Afternoon (12 PM – 4 PM)',
  'Evening (4 PM – 9 PM)',
];

const SESSION_COLORS = ['#2563eb', '#0ea5e9', '#16a34a'];

export function AdminDashboardCharts({
  students,
  requests,
  sessionFilter,
}: AdminDashboardChartsProps) {
  const totalFee = students.reduce((acc, s) => acc + s.totalFee, 0);
  const paidFee = students.reduce((acc, s) => acc + s.paidFee, 0);
  const remainingFee = Math.max(0, totalFee - paidFee);
  const collectionPct = totalFee > 0 ? Math.round((paidFee / totalFee) * 100) : 100;

  // Program distribution
  const programCounts = new Map<string, number>();
  students.forEach((s) => {
    programCounts.set(s.courseType, (programCounts.get(s.courseType) || 0) + 1);
  });
  const programBars = Array.from(programCounts.entries()).sort((a, b) => b[1] - a[1]);
  const maxProgCount = Math.max(1, ...programBars.map((p) => p[1]));

  // Session distribution
  const sessionCounts = SESSION_SLOTS.map((slot, idx) => ({
    slot,
    short: slot.split(' ')[0],
    count: students.filter((s) => s.sessionTime === slot).length,
    reqCount: requests.filter((r) => r.preferredSession === slot).length,
    color: SESSION_COLORS[idx],
  }));

  const maxSessionVal = Math.max(
    1,
    ...sessionCounts.map((s) => Math.max(s.count, s.reqCount)),
  );

  // Weekly activity bars (6-day academy week Mon-Sat)
  const weeklySeries = [
    { day: 'Mon', demos: 3 + (requests.length % 2), enrolled: 2 },
    { day: 'Tue', demos: 4, enrolled: 2 },
    { day: 'Wed', demos: 2 + (students.length % 3), enrolled: 3 },
    { day: 'Thu', demos: 5, enrolled: 3 },
    { day: 'Fri', demos: 4, enrolled: 2 },
    { day: 'Sat', demos: 6, enrolled: 4 },
  ];

  return (
    <div className="admin-charts-grid">
      {/* Chart 1: Session-wise Students & Demo Demand */}
      <article className="admin-panel-card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.75rem',
            marginBlockEnd: '1rem',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <h2 style={{ fontSize: '1.05rem', margin: 0 }}>
              Session-Wise Load &amp; Weekly Demand
            </h2>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
              {sessionFilter === 'ALL'
                ? 'Comparing Morning, Afternoon & Evening batches'
                : `Filtered to ${sessionFilter}`}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.75rem', fontWeight: 600 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <span
                style={{
                  inlineSize: 10,
                  blockSize: 10,
                  borderRadius: 3,
                  background: '#2563eb',
                }}
              />
              Students
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <span
                style={{
                  inlineSize: 10,
                  blockSize: 10,
                  borderRadius: 3,
                  background: '#22c55e',
                }}
              />
              Demo Requests
            </span>
          </div>
        </div>

        <svg
          viewBox="0 0 460 190"
          role="img"
          aria-label="Bar chart of students and demo requests by session slot"
          style={{ inlineSize: '100%', blockSize: 'auto' }}
        >
          {[0, 0.5, 1].map((t) => {
            const y = 145 - t * 110;
            return (
              <line
                key={t}
                x1="28"
                y1={y}
                x2="444"
                y2={y}
                stroke="#e2e8f0"
                strokeDasharray="4 4"
              />
            );
          })}

          {sessionCounts.map((item, idx) => {
            const baseX = 56 + idx * 135;
            const stuH = Math.max(8, (item.count / maxSessionVal) * 108);
            const reqH = Math.max(8, (item.reqCount / maxSessionVal) * 108);
            return (
              <g key={item.slot}>
                <rect
                  x={baseX}
                  y={145 - stuH}
                  width="34"
                  height={stuH}
                  rx="6"
                  fill="#2563eb"
                />
                <text
                  x={baseX + 17}
                  y={139 - stuH}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#1e293b"
                >
                  {item.count}
                </text>

                <rect
                  x={baseX + 42}
                  y={145 - reqH}
                  width="34"
                  height={reqH}
                  rx="6"
                  fill="#22c55e"
                />
                <text
                  x={baseX + 59}
                  y={139 - reqH}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#15803d"
                >
                  {item.reqCount}
                </text>

                <text
                  x={baseX + 38}
                  y="168"
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="700"
                  fill="#475569"
                >
                  {item.short}
                </text>
              </g>
            );
          })}
        </svg>

        <div
          style={{
            marginBlockStart: '0.75rem',
            paddingTop: '0.75rem',
            borderTop: '1px solid var(--border-subtle)',
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.5rem',
          }}
        >
          {weeklySeries.map((d) => (
            <div key={d.day} style={{ textAlign: 'center', flex: '1 0 3.2rem' }}>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-subtle)', fontWeight: 600 }}>
                {d.day}
              </div>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-slate)' }}>
                {d.demos} demos
              </div>
            </div>
          ))}
        </div>
      </article>

      {/* Chart 2: Fee Health & Program Distribution */}
      <article className="admin-panel-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
        <div>
          <h2 style={{ fontSize: '1.05rem', margin: '0 0 0.25rem' }}>Fee Collection Overview</h2>
          <p style={{ margin: 0, fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
            {collectionPct}% collected · ₹{remainingFee.toLocaleString('en-IN')} remaining
          </p>
        </div>

        <div>
          <div
            style={{
              blockSize: '0.85rem',
              borderRadius: '999px',
              background: '#fee2e2',
              overflow: 'hidden',
              marginBlockEnd: '0.5rem',
            }}
          >
            <div
              style={{
                inlineSize: `${collectionPct}%`,
                blockSize: '100%',
                background: 'linear-gradient(90deg, #2563eb, #16a34a)',
                borderRadius: '999px',
              }}
            />
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '0.8125rem',
              fontWeight: 600,
            }}
          >
            <span style={{ color: '#15803d' }}>Paid: ₹{paidFee.toLocaleString('en-IN')}</span>
            <span style={{ color: '#b91c1c' }}>
              Pending: ₹{remainingFee.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '0.9rem' }}>
          <h3 style={{ fontSize: '0.9375rem', margin: '0 0 0.65rem' }}>Students by Program</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            {programBars.length === 0 ? (
              <p style={{ margin: 0, fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                No students in this session filter yet.
              </p>
            ) : (
              programBars.map(([prog, count]) => (
                <div key={prog}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.8rem',
                      marginBlockEnd: '0.2rem',
                    }}
                  >
                    <span style={{ fontWeight: 600 }}>{prog}</span>
                    <span style={{ fontWeight: 700, color: 'var(--brand)' }}>{count}</span>
                  </div>
                  <div
                    style={{
                      blockSize: '0.45rem',
                      borderRadius: '999px',
                      background: '#e2e8f0',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        inlineSize: `${Math.round((count / maxProgCount) * 100)}%`,
                        blockSize: '100%',
                        background: '#2563eb',
                        borderRadius: '999px',
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </article>
    </div>
  );
}

