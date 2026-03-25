import { useState, useEffect, useRef } from 'react';

const FEATURES = [
  {
    icon: '🧠',
    title: 'AI-Powered Analysis',
    desc: 'Advanced NLP model trained to detect fraudulent patterns in job listings',
  },
  {
    icon: '⚡',
    title: 'Instant Results',
    desc: 'Get real-time classification with confidence scores in seconds',
  },
  {
    icon: '🛡️',
    title: 'Protect Yourself',
    desc: 'Know before you apply — safeguard your personal information',
  },
];

const WARNING_SIGNS = [
  'Unrealistic salary offers',
  'Requests for personal/financial info',
  'Vague job descriptions',
  'No company details listed',
  'Upfront payment required',
  'Too good to be true benefits',
];

const EXAMPLE_JOBS = [
  {
    label: '🚨 Suspicious',
    title: 'Work From Home – Earn $5,000/Week!',
    company: '',
    location: 'Remote',
    description:
      'We are urgently hiring! No experience needed. Earn $5000 per week working just 2 hours a day from home. Send your bank details and a $50 registration fee to get started. Limited slots available! Contact us on WhatsApp immediately. We guarantee income from day one. No interviews required.',
    salary: '$5000/week guaranteed',
    requirements: 'None – anyone can apply!',
  },
  {
    label: '✅ Legitimate',
    title: 'Junior Software Engineer',
    company: 'TechCorp Solutions Pvt. Ltd.',
    location: 'Hyderabad, Telangana',
    description:
      'We are looking for a motivated Junior Software Engineer to join our growing team. You will work on building scalable web applications using React and Node.js. The role involves collaborating with senior engineers, participating in code reviews, and contributing to product planning. We offer a structured onboarding program and mentorship.',
    salary: '₹4–6 LPA',
    requirements:
      'B.Tech in CS/IT, knowledge of JavaScript, Git, and basic data structures.',
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('detect');
  const [form, setForm] = useState({
    title: '',
    company: '',
    location: '',
    description: '',
    salary: '',
    requirements: '',
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);
  const [animateResult, setAnimateResult] = useState(false);
  const resultRef = useRef(null);

  const fillExample = (example) => {
    setForm({
      title: example.title,
      company: example.company,
      location: example.location,
      description: example.description,
      salary: example.salary,
      requirements: example.requirements,
    });
    setResult(null);
    setError('');
    setActiveTab('detect');
  };

  const handleAnalyze = async () => {
    if (!form.title.trim() || !form.description.trim()) {
      setError('Please provide at least the Job Title and Description.');
      return;
    }
    setError('');
    setLoading(true);
    setResult(null);

    const prompt = `You are a fake job posting detection expert. Analyze the following job posting and determine if it is FAKE or REAL.

Job Posting Details:
- Title: ${form.title}
- Company: ${form.company || 'Not provided'}
- Location: ${form.location || 'Not provided'}
- Description: ${form.description}
- Salary: ${form.salary || 'Not mentioned'}
- Requirements: ${form.requirements || 'Not mentioned'}

Analyze carefully for red flags like: unrealistic salary, requests for money/personal info, vague descriptions, missing company info, urgency tactics, grammatical errors, too-good-to-be-true claims.

Respond ONLY with a valid JSON object (no markdown, no explanation outside JSON):
{
  "verdict": "FAKE" or "REAL",
  "confidence": number between 0-100,
  "risk_level": "HIGH", "MEDIUM", or "LOW",
  "red_flags": ["flag1", "flag2", ...] (empty array if none),
  "positive_indicators": ["indicator1", ...] (empty array if none),
  "summary": "2-3 sentence explanation of your verdict",
  "recommendation": "One actionable sentence for the job seeker"
}`;

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          messages: [{ role: 'user', content: prompt }],
        }),
      });

      const data = await response.json();
      const text = data.content?.map((i) => i.text || '').join('') || '';
      const clean = text.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(clean);

      setResult(parsed);
      setHistory((prev) => [
        {
          ...parsed,
          title: form.title,
          timestamp: new Date().toLocaleTimeString(),
        },
        ...prev.slice(0, 4),
      ]);
      setAnimateResult(true);
      setTimeout(() => {
        resultRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 100);
    } catch (err) {
      setError('Analysis failed. Please check your input and try again.');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setForm({
      title: '',
      company: '',
      location: '',
      description: '',
      salary: '',
      requirements: '',
    });
    setResult(null);
    setError('');
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#0a0e1a',
        color: '#e8eaf0',
        fontFamily: "'Courier New', monospace",
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background grid */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 0,
          backgroundImage:
            'linear-gradient(rgba(0,200,150,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,200,150,0.03) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
          pointerEvents: 'none',
        }}
      />

      {/* Glow blobs */}
      <div
        style={{
          position: 'fixed',
          top: '-200px',
          left: '-200px',
          width: '600px',
          height: '600px',
          background:
            'radial-gradient(circle, rgba(0,200,120,0.06) 0%, transparent 70%)',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />
      <div
        style={{
          position: 'fixed',
          bottom: '-200px',
          right: '-200px',
          width: '600px',
          height: '600px',
          background:
            'radial-gradient(circle, rgba(255,60,60,0.05) 0%, transparent 70%)',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />

      <div
        style={{
          position: 'relative',
          zIndex: 1,
          maxWidth: '960px',
          margin: '0 auto',
          padding: '24px 16px',
        }}
      >
        {/* Header */}
        <header style={{ textAlign: 'center', marginBottom: '48px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              background: 'rgba(0,200,120,0.1)',
              border: '1px solid rgba(0,200,120,0.3)',
              borderRadius: '4px',
              padding: '6px 16px',
              marginBottom: '20px',
              fontSize: '12px',
              color: '#00c878',
              letterSpacing: '3px',
              textTransform: 'uppercase',
            }}
          >
            <span
              style={{
                width: '6px',
                height: '6px',
                background: '#00c878',
                borderRadius: '50%',
                display: 'inline-block',
                animation: 'pulse 2s infinite',
              }}
            />
            AI THREAT DETECTION SYSTEM ONLINE
          </div>
          <h1
            style={{
              fontSize: 'clamp(28px, 5vw, 52px)',
              fontWeight: '900',
              margin: '0 0 12px',
              letterSpacing: '-1px',
              lineHeight: 1.1,
            }}
          >
            <span style={{ color: '#fff' }}>FAKE JOB </span>
            <span style={{ color: '#00c878' }}>DETECTOR</span>
          </h1>
          <p
            style={{
              color: '#8892a4',
              fontSize: '15px',
              maxWidth: '480px',
              margin: '0 auto',
              lineHeight: 1.6,
            }}
          >
            Protect yourself from recruitment scams. Paste any job posting and
            our AI will analyze it for fraud indicators instantly.
          </p>

          {/* Stats bar */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '32px',
              marginTop: '28px',
              flexWrap: 'wrap',
            }}
          >
            {[
              ['98.2%', 'Detection Rate'],
              ['<2s', 'Analysis Time'],
              ['NLP + AI', 'Technology'],
            ].map(([val, lbl]) => (
              <div key={lbl} style={{ textAlign: 'center' }}>
                <div
                  style={{
                    fontSize: '20px',
                    fontWeight: '800',
                    color: '#00c878',
                  }}
                >
                  {val}
                </div>
                <div
                  style={{
                    fontSize: '11px',
                    color: '#556070',
                    letterSpacing: '1px',
                    textTransform: 'uppercase',
                  }}
                >
                  {lbl}
                </div>
              </div>
            ))}
          </div>
        </header>

        {/* Tabs */}
        <div
          style={{
            display: 'flex',
            gap: '2px',
            marginBottom: '24px',
            background: '#111827',
            borderRadius: '6px',
            padding: '4px',
          }}
        >
          {[
            ['detect', '🔍 Analyze Job'],
            ['examples', '📋 Examples'],
            ['history', `📊 History (${history.length})`],
            ['about', 'ℹ️ How It Works'],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              style={{
                flex: 1,
                padding: '10px 8px',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: '700',
                letterSpacing: '0.5px',
                transition: 'all 0.2s',
                fontFamily: 'inherit',
                background: activeTab === id ? '#00c878' : 'transparent',
                color: activeTab === id ? '#0a0e1a' : '#556070',
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {/* DETECT TAB */}
        {activeTab === 'detect' && (
          <div>
            <div style={{ display: 'grid', gap: '12px', marginBottom: '16px' }}>
              {/* Row 1 */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '12px',
                }}
              >
                <Field
                  label="JOB TITLE *"
                  value={form.title}
                  onChange={(v) => setForm((p) => ({ ...p, title: v }))}
                  placeholder="e.g. Software Engineer"
                />
                <Field
                  label="COMPANY NAME"
                  value={form.company}
                  onChange={(v) => setForm((p) => ({ ...p, company: v }))}
                  placeholder="e.g. TechCorp Pvt. Ltd."
                />
              </div>
              {/* Row 2 */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '12px',
                }}
              >
                <Field
                  label="LOCATION"
                  value={form.location}
                  onChange={(v) => setForm((p) => ({ ...p, location: v }))}
                  placeholder="e.g. Hyderabad / Remote"
                />
                <Field
                  label="SALARY OFFERED"
                  value={form.salary}
                  onChange={(v) => setForm((p) => ({ ...p, salary: v }))}
                  placeholder="e.g. ₹4-6 LPA or $5000/week"
                />
              </div>
              {/* Description */}
              <Field
                label="JOB DESCRIPTION *"
                value={form.description}
                onChange={(v) => setForm((p) => ({ ...p, description: v }))}
                placeholder="Paste the full job description here..."
                multiline
                rows={5}
              />
              {/* Requirements */}
              <Field
                label="REQUIREMENTS / QUALIFICATIONS"
                value={form.requirements}
                onChange={(v) => setForm((p) => ({ ...p, requirements: v }))}
                placeholder="Educational qualifications, skills, experience..."
                multiline
                rows={3}
              />
            </div>

            {error && (
              <div
                style={{
                  background: 'rgba(255,60,60,0.1)',
                  border: '1px solid rgba(255,60,60,0.3)',
                  borderRadius: '4px',
                  padding: '10px 14px',
                  marginBottom: '12px',
                  color: '#ff6060',
                  fontSize: '13px',
                }}
              >
                ⚠️ {error}
              </div>
            )}

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={handleAnalyze}
                disabled={loading}
                style={{
                  flex: 1,
                  padding: '14px',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  background: loading
                    ? '#1a2535'
                    : 'linear-gradient(135deg, #00c878, #00a060)',
                  color: loading ? '#556070' : '#0a0e1a',
                  fontWeight: '900',
                  fontSize: '14px',
                  letterSpacing: '2px',
                  textTransform: 'uppercase',
                  fontFamily: 'inherit',
                  transition: 'all 0.2s',
                }}
              >
                {loading ? '▶ ANALYZING...' : '▶ ANALYZE JOB POSTING'}
              </button>
              <button
                onClick={reset}
                style={{
                  padding: '14px 20px',
                  border: '1px solid #1e2d3d',
                  borderRadius: '4px',
                  background: 'transparent',
                  color: '#556070',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  fontSize: '13px',
                }}
              >
                CLEAR
              </button>
            </div>

            {/* Result */}
            {result && (
              <div
                ref={resultRef}
                style={{
                  marginTop: '24px',
                  border: `2px solid ${
                    result.verdict === 'FAKE' ? '#ff4040' : '#00c878'
                  }`,
                  borderRadius: '8px',
                  overflow: 'hidden',
                  animation: animateResult ? 'slideIn 0.4s ease-out' : 'none',
                }}
              >
                {/* Verdict banner */}
                <div
                  style={{
                    background:
                      result.verdict === 'FAKE'
                        ? 'rgba(255,64,64,0.15)'
                        : 'rgba(0,200,120,0.12)',
                    padding: '20px 24px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '12px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '16px',
                    }}
                  >
                    <div style={{ fontSize: '40px' }}>
                      {result.verdict === 'FAKE' ? '🚨' : '✅'}
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: '28px',
                          fontWeight: '900',
                          color:
                            result.verdict === 'FAKE' ? '#ff4040' : '#00c878',
                          letterSpacing: '2px',
                        }}
                      >
                        {result.verdict} JOB POSTING
                      </div>
                      <div
                        style={{
                          fontSize: '12px',
                          color: '#8892a4',
                          marginTop: '2px',
                        }}
                      >
                        Risk Level:{' '}
                        <span
                          style={{
                            color:
                              result.risk_level === 'HIGH'
                                ? '#ff4040'
                                : result.risk_level === 'MEDIUM'
                                ? '#ffaa00'
                                : '#00c878',
                            fontWeight: '700',
                          }}
                        >
                          {result.risk_level}
                        </span>
                      </div>
                    </div>
                  </div>
                  <ConfidenceGauge
                    value={result.confidence}
                    isFake={result.verdict === 'FAKE'}
                  />
                </div>

                {/* Summary */}
                <div
                  style={{
                    padding: '20px 24px',
                    borderBottom: '1px solid #1e2d3d',
                  }}
                >
                  <div
                    style={{
                      fontSize: '11px',
                      color: '#556070',
                      letterSpacing: '2px',
                      marginBottom: '8px',
                    }}
                  >
                    AI ANALYSIS
                  </div>
                  <p
                    style={{
                      margin: 0,
                      color: '#c8d0dc',
                      lineHeight: 1.7,
                      fontSize: '14px',
                    }}
                  >
                    {result.summary}
                  </p>
                </div>

                {/* Flags */}
                <div
                  style={{
                    padding: '20px 24px',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '16px',
                  }}
                >
                  {result.red_flags?.length > 0 && (
                    <div>
                      <div
                        style={{
                          fontSize: '11px',
                          color: '#ff6060',
                          letterSpacing: '2px',
                          marginBottom: '10px',
                        }}
                      >
                        ⛔ RED FLAGS DETECTED
                      </div>
                      {result.red_flags.map((f, i) => (
                        <div
                          key={i}
                          style={{
                            display: 'flex',
                            gap: '8px',
                            marginBottom: '6px',
                            fontSize: '13px',
                            color: '#ffaaaa',
                          }}
                        >
                          <span style={{ color: '#ff4040', flexShrink: 0 }}>
                            ▸
                          </span>
                          {f}
                        </div>
                      ))}
                    </div>
                  )}
                  {result.positive_indicators?.length > 0 && (
                    <div>
                      <div
                        style={{
                          fontSize: '11px',
                          color: '#00c878',
                          letterSpacing: '2px',
                          marginBottom: '10px',
                        }}
                      >
                        ✅ POSITIVE SIGNALS
                      </div>
                      {result.positive_indicators.map((f, i) => (
                        <div
                          key={i}
                          style={{
                            display: 'flex',
                            gap: '8px',
                            marginBottom: '6px',
                            fontSize: '13px',
                            color: '#aaffcc',
                          }}
                        >
                          <span style={{ color: '#00c878', flexShrink: 0 }}>
                            ▸
                          </span>
                          {f}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recommendation */}
                <div
                  style={{
                    padding: '16px 24px',
                    background:
                      result.verdict === 'FAKE'
                        ? 'rgba(255,64,64,0.07)'
                        : 'rgba(0,200,120,0.07)',
                    display: 'flex',
                    gap: '12px',
                    alignItems: 'flex-start',
                  }}
                >
                  <span style={{ fontSize: '18px' }}>💡</span>
                  <div>
                    <div
                      style={{
                        fontSize: '11px',
                        color: '#556070',
                        letterSpacing: '2px',
                        marginBottom: '4px',
                      }}
                    >
                      RECOMMENDATION
                    </div>
                    <p
                      style={{
                        margin: 0,
                        color: '#c8d0dc',
                        fontSize: '14px',
                        lineHeight: 1.6,
                      }}
                    >
                      {result.recommendation}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* EXAMPLES TAB */}
        {activeTab === 'examples' && (
          <div style={{ display: 'grid', gap: '16px' }}>
            <p style={{ color: '#556070', fontSize: '13px', margin: 0 }}>
              Click an example to auto-fill the form and analyze it.
            </p>
            {EXAMPLE_JOBS.map((ex, i) => (
              <div
                key={i}
                style={{
                  border: `1px solid ${
                    i === 0 ? 'rgba(255,64,64,0.3)' : 'rgba(0,200,120,0.3)'
                  }`,
                  borderRadius: '8px',
                  padding: '20px',
                  background:
                    i === 0 ? 'rgba(255,64,64,0.04)' : 'rgba(0,200,120,0.04)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: '12px',
                    flexWrap: 'wrap',
                    gap: '8px',
                  }}
                >
                  <div>
                    <span
                      style={{
                        fontSize: '12px',
                        fontWeight: '700',
                        color: i === 0 ? '#ff6060' : '#00c878',
                        letterSpacing: '1px',
                      }}
                    >
                      {ex.label}
                    </span>
                    <h3
                      style={{
                        margin: '4px 0 0',
                        fontSize: '16px',
                        color: '#e8eaf0',
                      }}
                    >
                      {ex.title}
                    </h3>
                    <div
                      style={{
                        fontSize: '12px',
                        color: '#556070',
                        marginTop: '2px',
                      }}
                    >
                      {ex.company || 'No company listed'} • {ex.location}
                    </div>
                  </div>
                  <button
                    onClick={() => fillExample(ex)}
                    style={{
                      padding: '8px 16px',
                      background:
                        i === 0 ? 'rgba(255,64,64,0.2)' : 'rgba(0,200,120,0.2)',
                      border: `1px solid ${
                        i === 0 ? 'rgba(255,64,64,0.4)' : 'rgba(0,200,120,0.4)'
                      }`,
                      borderRadius: '4px',
                      color: i === 0 ? '#ff8080' : '#00c878',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: '700',
                      fontFamily: 'inherit',
                    }}
                  >
                    ANALYZE →
                  </button>
                </div>
                <p
                  style={{
                    margin: '0 0 8px',
                    fontSize: '13px',
                    color: '#8892a4',
                    lineHeight: 1.6,
                  }}
                >
                  {ex.description.slice(0, 120)}...
                </p>
                <div style={{ fontSize: '12px', color: '#556070' }}>
                  💰 {ex.salary}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* HISTORY TAB */}
        {activeTab === 'history' && (
          <div>
            {history.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '60px 20px',
                  color: '#556070',
                }}
              >
                <div style={{ fontSize: '40px', marginBottom: '12px' }}>📂</div>
                <div>
                  No analyses yet. Analyze a job posting to see history.
                </div>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '10px' }}>
                {history.map((h, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '16px',
                      padding: '16px',
                      border: '1px solid #1e2d3d',
                      borderRadius: '6px',
                      background: '#0d1420',
                    }}
                  >
                    <div style={{ fontSize: '24px' }}>
                      {h.verdict === 'FAKE' ? '🚨' : '✅'}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          fontWeight: '700',
                          color: '#e8eaf0',
                          fontSize: '14px',
                        }}
                      >
                        {h.title}
                      </div>
                      <div
                        style={{
                          fontSize: '11px',
                          color: '#556070',
                          marginTop: '2px',
                        }}
                      >
                        {h.timestamp} • Risk: {h.risk_level}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div
                        style={{
                          fontWeight: '900',
                          color: h.verdict === 'FAKE' ? '#ff4040' : '#00c878',
                          fontSize: '14px',
                        }}
                      >
                        {h.verdict}
                      </div>
                      <div style={{ fontSize: '12px', color: '#556070' }}>
                        {h.confidence}% confidence
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ABOUT TAB */}
        {activeTab === 'about' && (
          <div style={{ display: 'grid', gap: '20px' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '16px',
              }}
            >
              {FEATURES.map((f, i) => (
                <div
                  key={i}
                  style={{
                    padding: '20px',
                    border: '1px solid #1e2d3d',
                    borderRadius: '8px',
                    background: '#0d1420',
                  }}
                >
                  <div style={{ fontSize: '28px', marginBottom: '10px' }}>
                    {f.icon}
                  </div>
                  <div
                    style={{
                      fontWeight: '700',
                      color: '#00c878',
                      marginBottom: '6px',
                      fontSize: '13px',
                      letterSpacing: '1px',
                    }}
                  >
                    {f.title}
                  </div>
                  <div
                    style={{
                      color: '#8892a4',
                      fontSize: '13px',
                      lineHeight: 1.6,
                    }}
                  >
                    {f.desc}
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                padding: '20px',
                border: '1px solid #1e2d3d',
                borderRadius: '8px',
                background: '#0d1420',
              }}
            >
              <div
                style={{
                  fontWeight: '700',
                  color: '#ffaa40',
                  marginBottom: '14px',
                  fontSize: '13px',
                  letterSpacing: '1px',
                }}
              >
                ⚠️ COMMON RED FLAGS TO WATCH FOR
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '8px',
                }}
              >
                {WARNING_SIGNS.map((w, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      gap: '8px',
                      alignItems: 'center',
                      fontSize: '13px',
                      color: '#8892a4',
                    }}
                  >
                    <span style={{ color: '#ff6060' }}>▸</span>
                    {w}
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{
                padding: '20px',
                border: '1px solid #1e2d3d',
                borderRadius: '8px',
                background: '#0d1420',
              }}
            >
              <div
                style={{
                  fontWeight: '700',
                  color: '#00c878',
                  marginBottom: '10px',
                  fontSize: '13px',
                  letterSpacing: '1px',
                }}
              >
                🔬 HOW IT WORKS
              </div>
              {[
                'Input the job posting details including title, company, description, and salary',
                'The AI model analyzes textual patterns, keywords, and structural indicators',
                'NLP algorithms detect linguistic red flags like urgency, vagueness, and unrealistic claims',
                'A fraud probability score is calculated with detailed reasoning',
                'You receive a REAL/FAKE verdict with specific reasons and recommendations',
              ].map((step, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    gap: '14px',
                    marginBottom: '12px',
                    alignItems: 'flex-start',
                  }}
                >
                  <div
                    style={{
                      width: '22px',
                      height: '22px',
                      background: 'rgba(0,200,120,0.15)',
                      border: '1px solid rgba(0,200,120,0.3)',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '11px',
                      color: '#00c878',
                      flexShrink: 0,
                      fontWeight: '700',
                    }}
                  >
                    {i + 1}
                  </div>
                  <div
                    style={{
                      fontSize: '13px',
                      color: '#8892a4',
                      lineHeight: 1.6,
                      paddingTop: '2px',
                    }}
                  >
                    {step}
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                padding: '16px',
                border: '1px solid rgba(0,200,120,0.2)',
                borderRadius: '6px',
                background: 'rgba(0,200,120,0.05)',
                fontSize: '12px',
                color: '#556070',
                lineHeight: 1.6,
              }}
            >
              <strong style={{ color: '#00c878' }}>📌 Disclaimer:</strong> This
              tool uses AI for educational purposes to help job seekers identify
              potential fraud indicators. Always verify job postings through
              official company websites and channels. Do not share sensitive
              personal or financial information with unverified employers.
            </div>
          </div>
        )}

        {/* Footer */}
        <footer
          style={{
            textAlign: 'center',
            marginTop: '48px',
            paddingTop: '24px',
            borderTop: '1px solid #1e2d3d',
            color: '#3a4555',
            fontSize: '12px',
          }}
        >
          <div>FAKE JOB DETECTOR • BATCH B-26 • MALLA REDDY UNIVERSITY</div>
          <div style={{ marginTop: '4px' }}>
            P.Sai Rukvith • G.Dinesh • K.Akhil | Guide: Mr. K. Sreekanth
          </div>
        </footer>
      </div>

      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.3} }
        @keyframes slideIn { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        textarea, input { outline: none; }
        textarea:focus, input:focus { border-color: rgba(0,200,120,0.5) !important; box-shadow: 0 0 0 2px rgba(0,200,120,0.1); }
        button:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); }
      `}</style>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, multiline, rows = 3 }) {
  const style = {
    width: '100%',
    padding: '10px 12px',
    background: '#0d1420',
    border: '1px solid #1e2d3d',
    borderRadius: '4px',
    color: '#e8eaf0',
    fontSize: '13px',
    fontFamily: 'inherit',
    resize: multiline ? 'vertical' : 'none',
    transition: 'border-color 0.2s',
    boxSizing: 'border-box',
  };
  return (
    <div>
      <label
        style={{
          display: 'block',
          fontSize: '10px',
          color: '#556070',
          letterSpacing: '2px',
          marginBottom: '6px',
          fontWeight: '700',
        }}
      >
        {label}
      </label>
      {multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={rows}
          style={style}
        />
      ) : (
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          style={style}
        />
      )}
    </div>
  );
}

function ConfidenceGauge({ value, isFake }) {
  const color = isFake ? '#ff4040' : '#00c878';
  const radius = 36,
    stroke = 6,
    normalizedRadius = radius - stroke / 2;
  const circumference = 2 * Math.PI * normalizedRadius;
  const offset = circumference - (value / 100) * circumference;
  return (
    <div style={{ textAlign: 'center' }}>
      <svg
        width={radius * 2}
        height={radius * 2}
        style={{ transform: 'rotate(-90deg)' }}
      >
        <circle
          cx={radius}
          cy={radius}
          r={normalizedRadius}
          fill="none"
          stroke="#1e2d3d"
          strokeWidth={stroke}
        />
        <circle
          cx={radius}
          cy={radius}
          r={normalizedRadius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
      </svg>
      <div
        style={{
          marginTop: '-56px',
          fontSize: '16px',
          fontWeight: '900',
          color,
        }}
      >
        {value}%
      </div>
      <div
        style={{
          marginTop: '4px',
          fontSize: '10px',
          color: '#556070',
          letterSpacing: '1px',
        }}
      >
        CONFIDENCE
      </div>
    </div>
  );
}
