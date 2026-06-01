'use client';
import { useState, useEffect } from 'react';
import { Beaker, GitBranch, Layers, CheckCircle2, Eye, Zap, Cpu, Activity } from 'lucide-react';

interface EngineData {
  state: { P_pa: number; Vdw: number; phi: number; L: number; T: number; T_sat: number };
  thermo: { rho_w: number; rho_s: number; h_w: number; h_s: number; h_fg: number; sigma: number; alpha: number; da_dphi: number; da_dP: number };
  C: number[][];
  D: number[];
  X: { dP_dt: number; dVdw_dt: number; dphi_dt: number; m_g: number };
  flows: { m_w: number; m_i: number; m_s: number; m_g: number; m_leak: number; v_rise: number; Q_loss: number };
  inputs: { Q: number; m_w: number; valve: number; water_kg: number };
  regime: string;
}

// Animated number that pulses on change
function LiveVal({ v, unit, digits = 4, color = '#fff' }: { v: number | undefined; unit?: string; digits?: number; color?: string }) {
  if (v === undefined || v === null) return <span style={{ color: 'rgba(255,255,255,0.2)' }}>—</span>;
  const formatted = typeof v === 'number' ? (Math.abs(v) < 0.0001 && v !== 0 ? v.toExponential(2) : v.toFixed(digits)) : String(v);
  return (
    <span className="num" style={{ color, fontWeight: 700, fontFamily: '"JetBrains Mono","SF Mono",monospace', fontSize: '13px' }}>
      {formatted}{unit && <span style={{ fontSize: '10px', fontWeight: 500, opacity: 0.5, marginLeft: '2px' }}>{unit}</span>}
    </span>
  );
}

// Matrix cell
function MCell({ v, highlight }: { v: number; highlight?: boolean }) {
  const abs = Math.abs(v);
  const col = highlight ? '#FF9F0A' : (abs > 1000 ? '#0A84FF' : abs > 1 ? '#5E5CE6' : abs > 0.001 ? '#34C759' : 'rgba(255,255,255,0.25)');
  return (
    <td style={{ padding: '6px 8px', textAlign: 'right', fontFamily: 'monospace', fontSize: '11.5px', fontWeight: 600, color: col, borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
      {abs < 0.0001 && v !== 0 ? v.toExponential(2) : v.toFixed(4)}
    </td>
  );
}

function SectionHead({ icon: Icon, title, subtitle, color }: { icon: any; title: string; subtitle: string; color: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '16px' }}>
      <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: `${color}12`, border: `1px solid ${color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon size={18} color={color} />
      </div>
      <div>
        <h3 className="font-display" style={{ fontSize: '17px', fontWeight: 700, color: '#fff', margin: 0, letterSpacing: '-0.02em' }}>{title}</h3>
        <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', margin: 0 }}>{subtitle}</p>
      </div>
    </div>
  );
}

interface PhysicsModelTabProps { liveData: any; }

export default function PhysicsModelTab({ liveData }: PhysicsModelTabProps) {
  const [engine, setEngine] = useState<EngineData | null>(null);
  const connected = liveData?.connected ?? false;
  const kalman = liveData?.digital_twin?.kalman;
  const validation = liveData?.digital_twin?.validation;
  const health = liveData?.digital_twin?.health;
  const efficiency = liveData?.digital_twin?.efficiency;

  // Poll engine internals every 2s
  useEffect(() => {
    const fetchEngine = async () => {
      try {
        const res = await fetch('/api/arduino?engine=true', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data.C) setEngine(data);
        }
      } catch {}
    };
    fetchEngine();
    const iv = setInterval(fetchEngine, 2000);
    return () => clearInterval(iv);
  }, []);

  const e = engine;
  const cardBg = 'linear-gradient(165deg, rgba(39,39,42,0.8) 0%, rgba(15,15,18,0.95) 100%)';

  return (
    <div className="animate-fade-up delay-1" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div style={{ padding: '0 2px' }}>
        <h1 className="hero-greeting font-display" style={{ fontSize: '30px', fontWeight: 600, letterSpacing: '-0.04em', marginBottom: '4px' }}>Physics Engine</h1>
        <p className="hero-subtitle" style={{ fontSize: '15px', color: 'var(--t3)' }}>Live solver output — every number updates in real-time from the running physics model.</p>
      </div>

      {/* ── Regime & Pipeline ── */}
      <div className="animate-fade-up delay-2" style={{ padding: '20px 24px', borderRadius: '16px', background: cardBg, border: '1px solid rgba(255,255,255,0.08)', boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#0A84FF', letterSpacing: '0.06em', textTransform: 'uppercase' }}>Signal Pipeline</div>
          <div style={{ padding: '4px 12px', borderRadius: '99px', background: e?.regime === 'two_phase' ? 'rgba(255,59,48,0.12)' : 'rgba(52,199,89,0.12)', border: `1px solid ${e?.regime === 'two_phase' ? 'rgba(255,59,48,0.3)' : 'rgba(52,199,89,0.3)'}`, fontSize: '11px', fontWeight: 700, color: e?.regime === 'two_phase' ? '#FF3B30' : '#34C759' }}>
            {e?.regime === 'two_phase' ? '🔥 TWO-PHASE BOILING' : e?.regime === 'subcooled_boiling' ? '💧 SUBCOOLED BOILING' : '❄️ SUBCOOLED LIQUID'}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0', flexWrap: 'wrap' }}>
          {[
            { label: 'ESP32 Sensors', sub: `T=${e?.state.T?.toFixed(1) ?? '—'}°C  P=${((e?.state.P_pa ?? 101300) / 1e5).toFixed(3)}bar`, color: '#34C759' },
            { label: '4-Eq DAE Solver', sub: `dP/dt=${e?.X.dP_dt?.toFixed(1) ?? '—'} Pa/s`, color: '#0A84FF' },
            { label: 'Hybrid ML', sub: `ε correction`, color: '#FF9F0A' },
            { label: 'EKF Fusion', sub: `K_T=${kalman?.gain_T?.toFixed(2) ?? '—'}`, color: '#AF52DE' },
            { label: 'Dashboard', sub: 'Fused output', color: '#5E5CE6' },
          ].map((step, i, arr) => (
            <div key={step.label} style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{ padding: '10px 14px', borderRadius: '12px', background: `${step.color}08`, border: `1px solid ${step.color}25`, minWidth: '130px' }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: step.color, marginBottom: '2px' }}>{step.label}</div>
                <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)', fontFamily: 'monospace' }}>{step.sub}</div>
              </div>
              {i < arr.length - 1 && <div style={{ padding: '0 6px', color: 'rgba(255,255,255,0.15)', fontSize: '14px' }}>→</div>}
            </div>
          ))}
        </div>
      </div>

      {/* ── SOLVER OUTPUT X ── */}
      <div className="animate-fade-up delay-2">
        <SectionHead icon={Zap} title="Solver Output X = C⁻¹D" subtitle="The 4 unknowns computed every timestep — these drive all predictions" color="#FF9F0A" />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
          {[
            { label: 'dP/dt', value: e?.X.dP_dt, unit: 'Pa/s', desc: 'Pressure rate of change', color: '#0A84FF' },
            { label: 'dV_dw/dt', value: e?.X.dVdw_dt, unit: 'm³/s', desc: 'Water volume rate', color: '#5E5CE6' },
            { label: 'dφ/dt', value: e?.X.dphi_dt, unit: '/s', desc: 'Steam quality rate', color: '#FF9F0A' },
            { label: 'ṁ_g', value: e?.X.m_g, unit: 'kg/s', desc: 'Steam generation rate', color: '#34C759' },
          ].map(item => (
            <div key={item.label} style={{ padding: '18px 16px', borderRadius: '14px', background: cardBg, border: `1px solid ${item.color}20`, position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: '-15px', right: '-15px', width: '60px', height: '60px', background: `radial-gradient(circle, ${item.color}08, transparent 70%)`, filter: 'blur(10px)' }} />
              <div style={{ fontSize: '10px', fontWeight: 700, color: item.color, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '8px' }}>{item.label}</div>
              <div style={{ marginBottom: '6px' }}><LiveVal v={item.value} unit={item.unit} digits={6} color="#fff" /></div>
              <div style={{ fontSize: '10.5px', color: 'rgba(255,255,255,0.35)' }}>{item.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── MASS FLOW RATES ── */}
      <div className="animate-fade-up delay-2">
        <SectionHead icon={GitBranch} title="Mass Flow Rates" subtitle="ṁ_w (feedwater in), ṁ_i (bubble transfer), ṁ_s (steam out), ṁ_g (generation)" color="#34C759" />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
          {[
            { label: 'ṁ_w', value: (e as any)?.flows?.m_w, unit: 'kg/s', desc: 'Feedwater inlet', color: '#0A84FF', eq: 'D₁ = ṁ_w' },
            { label: 'ṁ_i', value: (e as any)?.flows?.m_i, unit: 'kg/s', desc: 'Bubble rise transfer', color: '#AF52DE', eq: 'A·α_exit·ρ_s·v_rise' },
            { label: 'ṁ_s', value: (e as any)?.flows?.m_s, unit: 'kg/s', desc: 'Steam outflow (valve+leak)', color: '#FF3B30', eq: 'C_d·A·√(2ρP·Δ) + leak' },
            { label: 'ṁ_g', value: (e as any)?.flows?.m_g, unit: 'kg/s', desc: 'Steam generation (solved)', color: '#34C759', eq: 'X[3] from CX=D' },
          ].map(item => (
            <div key={item.label} style={{ padding: '18px 16px', borderRadius: '14px', background: cardBg, border: `1px solid ${item.color}20`, position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: '-15px', right: '-15px', width: '60px', height: '60px', background: `radial-gradient(circle, ${item.color}08, transparent 70%)`, filter: 'blur(10px)' }} />
              <div style={{ fontSize: '10px', fontWeight: 700, color: item.color, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '8px' }}>{item.label}</div>
              <div style={{ marginBottom: '6px' }}><LiveVal v={item.value} unit={item.unit} digits={6} color="#fff" /></div>
              <div style={{ fontSize: '10.5px', color: 'rgba(255,255,255,0.35)', marginBottom: '4px' }}>{item.desc}</div>
              <div style={{ fontSize: '9px', fontFamily: 'monospace', color: `${item.color}80`, padding: '3px 6px', background: `${item.color}08`, borderRadius: '4px', display: 'inline-block' }}>{item.eq}</div>
            </div>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginTop: '12px' }}>
          {[
            { label: 'v_rise (bubble velocity)', value: (e as any)?.flows?.v_rise, unit: 'm/s', color: '#AF52DE' },
            { label: 'ṁ_leak (parasitic)', value: (e as any)?.flows?.m_leak, unit: 'kg/s', color: '#FF9F0A' },
            { label: 'Q_loss (environmental)', value: (e as any)?.flows?.Q_loss, unit: 'W', color: '#FF3B30' },
          ].map(item => (
            <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', borderRadius: '10px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.45)', fontWeight: 500 }}>{item.label}</span>
              <LiveVal v={item.value} unit={item.unit} digits={6} color={item.color} />
            </div>
          ))}
        </div>
      </div>

      {/* ── C MATRIX & D VECTOR ── */}
      <div className="animate-fade-up delay-3">
        <SectionHead icon={Layers} title="Live C Matrix & D Vector" subtitle="The 4×4 accumulation matrix and source vector — CX = D" color="#0A84FF" />
        <div style={{ display: 'grid', gridTemplateColumns: '3fr 1fr', gap: '12px' }}>
          {/* C Matrix */}
          <div style={{ padding: '16px', borderRadius: '14px', background: cardBg, border: '1px solid rgba(10,132,255,0.2)', overflow: 'auto' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#0A84FF', letterSpacing: '0.05em', marginBottom: '10px' }}>C MATRIX (4×4)</div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ padding: '4px 8px', fontSize: '9px', color: 'rgba(255,255,255,0.3)', fontWeight: 600, letterSpacing: '0.06em' }}></th>
                  {['dP/dt', 'dV/dt', 'dφ/dt', 'ṁ_g'].map(h => (
                    <th key={h} style={{ padding: '4px 8px', fontSize: '9px', color: 'rgba(255,255,255,0.3)', fontWeight: 600, letterSpacing: '0.06em', textAlign: 'right' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {['Liquid Mass', 'Steam Below', 'Energy', 'Steam Above'].map((label, i) => (
                  <tr key={label}>
                    <td style={{ padding: '6px 8px', fontSize: '10px', color: 'rgba(255,255,255,0.5)', fontWeight: 600, whiteSpace: 'nowrap' }}>{label}</td>
                    {e?.C?.[i]?.map((v, j) => <MCell key={j} v={v} />) ?? [0,0,0,0].map((v, j) => <MCell key={j} v={v} />)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* D Vector */}
          <div style={{ padding: '16px', borderRadius: '14px', background: cardBg, border: '1px solid rgba(94,92,230,0.2)' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#5E5CE6', letterSpacing: '0.05em', marginBottom: '10px' }}>D VECTOR</div>
            {['D₁ (ṁ_fw)', 'D₂ (−transfer)', 'D₃ (Energy)', 'D₄ (transfer−ṁ_s)'].map((label, i) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: i < 3 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>{label}</span>
                <LiveVal v={e?.D?.[i]} digits={4} color="#5E5CE6" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── THERMODYNAMIC PROPERTIES ── */}
      <div className="animate-fade-up delay-3">
        <SectionHead icon={Beaker} title="Live Thermodynamic Properties" subtitle="IAPWS-97 steam table lookups at current pressure — via CubicSpline interpolation" color="#FF9F0A" />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
          {[
            { label: 'ρ_w (liquid)', value: e?.thermo.rho_w, unit: 'kg/m³', color: '#0A84FF' },
            { label: 'ρ_s (steam)', value: e?.thermo.rho_s, unit: 'kg/m³', color: '#FF3B30' },
            { label: 'h_w (liquid enthalpy)', value: e?.thermo.h_w, unit: 'J/kg', color: '#0A84FF' },
            { label: 'h_s (steam enthalpy)', value: e?.thermo.h_s, unit: 'J/kg', color: '#FF3B30' },
            { label: 'h_fg (latent heat)', value: e?.thermo.h_fg, unit: 'J/kg', color: '#FF9F0A' },
            { label: 'σ (surface tension)', value: e?.thermo.sigma, unit: 'N/m', color: '#34C759' },
            { label: 'α (void fraction)', value: e?.thermo.alpha, unit: '', color: '#AF52DE' },
            { label: 'dα/dφ', value: e?.thermo.da_dphi, unit: '', color: '#AF52DE' },
            { label: 'dα/dP', value: e?.thermo.da_dP, unit: '1/Pa', color: '#AF52DE' },
          ].map(item => (
            <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', borderRadius: '10px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.45)', fontWeight: 500 }}>{item.label}</span>
              <LiveVal v={item.value} unit={item.unit} digits={item.label.includes('dα') ? 8 : 2} color={item.color} />
            </div>
          ))}
        </div>
      </div>

      {/* ── STATE VARIABLES ── */}
      <div className="animate-fade-up delay-3">
        <SectionHead icon={Activity} title="Current State Variables" subtitle="ODE initial conditions derived from live sensors + flow integration" color="#34C759" />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
          {[
            { label: 'P (absolute)', value: e?.state.P_pa ? e.state.P_pa / 1e5 : undefined, unit: 'bar', color: '#0A84FF' },
            { label: 'T_water', value: e?.state.T, unit: '°C', color: '#FF9F0A' },
            { label: 'T_sat(P)', value: e?.state.T_sat, unit: '°C', color: '#FF3B30' },
            { label: 'V_dw (mixture vol)', value: e?.state.Vdw ? e.state.Vdw * 1000 : undefined, unit: 'L', color: '#5E5CE6' },
            { label: 'φ (steam quality)', value: e?.state.phi, unit: '', color: '#AF52DE' },
            { label: 'L (water level)', value: e?.state.L ? e.state.L * 100 : undefined, unit: 'cm', color: '#34C759' },
            { label: 'Q (heater)', value: e?.inputs.Q, unit: 'W', color: '#FF9F0A' },
            { label: 'ṁ_w (feed flow)', value: e?.inputs.m_w, unit: 'kg/s', color: '#0A84FF' },
            { label: 'Water mass', value: e?.inputs.water_kg, unit: 'kg', color: '#5E5CE6' },
          ].map(item => (
            <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', borderRadius: '10px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.45)', fontWeight: 500 }}>{item.label}</span>
              <LiveVal v={item.value} unit={item.unit} digits={item.label.includes('φ') ? 6 : 3} color={item.color} />
            </div>
          ))}
        </div>
      </div>

      {/* ── EKF Live ── */}
      <div className="animate-fade-up delay-4">
        <SectionHead icon={Eye} title="Extended Kalman Filter (EKF)" subtitle="x̂ = x̂⁻ + K·(z − H·x̂⁻) — Kalman gain auto-balances model vs sensor trust" color="#AF52DE" />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
          {[
            { label: 'Fused T', value: kalman?.fused_T, unit: '°C', color: '#FF9F0A' },
            { label: 'Fused P', value: kalman?.fused_P, unit: 'bar', color: '#0A84FF' },
            { label: 'Fused V', value: kalman?.fused_V, unit: 'L', color: '#5E5CE6' },
            { label: 'K_T (gain)', value: kalman?.gain_T, unit: '', color: '#AF52DE' },
            { label: 'K_P (gain)', value: kalman?.gain_P, unit: '', color: '#AF52DE' },
            { label: 'K_V (gain)', value: kalman?.gain_V, unit: '', color: '#AF52DE' },
            { label: 'Innovation ΔT', value: kalman?.innovation_T, unit: '°C', color: '#FF9F0A' },
            { label: 'Innovation ΔP', value: kalman?.innovation_P, unit: 'bar', color: '#0A84FF' },
            { label: 'σ_T (uncertainty)', value: kalman?.uncertainty_T, unit: '°C', color: '#FF3B30' },
          ].map(item => (
            <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', borderRadius: '10px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.45)', fontWeight: 500 }}>{item.label}</span>
              <LiveVal v={item.value} unit={item.unit} digits={4} color={item.color} />
            </div>
          ))}
        </div>
      </div>

      {/* ── Validation ── */}
      <div className="animate-fade-up delay-4">
        <SectionHead icon={CheckCircle2} title="Model Validation & Health" subtitle="Real-time accuracy metrics and thermodynamic consistency" color="#34C759" />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
          {[
            { label: 'RMSE T', value: validation?.rmse_T, unit: '°C', color: '#FF9F0A' },
            { label: 'RMSE P', value: validation?.rmse_P, unit: 'bar', color: '#0A84FF' },
            { label: 'Health Score', value: health?.health_score, unit: '/100', color: '#34C759' },
            { label: 'η (efficiency)', value: efficiency?.eta_instant, unit: '%', color: '#FF9F0A' },
          ].map(item => (
            <div key={item.label} style={{ padding: '14px', borderRadius: '12px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', textAlign: 'center' }}>
              <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.35)', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '6px' }}>{item.label}</div>
              <LiveVal v={item.value} unit={item.unit} digits={2} color={item.color} />
            </div>
          ))}
        </div>
      </div>

      {/* ── Governing Equations Reference ── */}
      <div className="animate-fade-up delay-5" style={{ padding: '20px 24px', borderRadius: '16px', background: cardBg, border: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ fontSize: '11px', fontWeight: 700, color: '#5E5CE6', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '14px' }}>Governing Equations (Reference)</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
          {[
            { title: 'Row 1: Liquid Mass', eq: 'd/dt[ρ_w·V_dw·(1−α)] = ṁ_fw − ṁ_g', color: '#0A84FF' },
            { title: 'Row 2: Steam Below', eq: 'd/dt[ρ_s·V_dw·α] = ṁ_g − ṁ_transfer', color: '#5E5CE6' },
            { title: 'Row 3: Energy (1st Law)', eq: 'dU/dt = Q − Q_loss + ṁ_fw·h_feed − ṁ_s·h_s', color: '#FF9F0A' },
            { title: 'Row 4: Steam Above', eq: 'd/dt[ρ_s·(V_T−V_dw)] = ṁ_transfer − ṁ_s', color: '#34C759' },
          ].map(r => (
            <div key={r.title} style={{ padding: '12px 14px', borderRadius: '10px', background: 'rgba(0,0,0,0.2)', border: `1px solid ${r.color}15` }}>
              <div style={{ fontSize: '10px', fontWeight: 700, color: r.color, marginBottom: '6px', letterSpacing: '0.04em' }}>{r.title}</div>
              <div style={{ fontFamily: '"JetBrains Mono",monospace', fontSize: '12px', color: 'rgba(255,255,255,0.7)', lineHeight: 1.5 }}>{r.eq}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Hardware Constants */}
      <div className="animate-fade-up delay-5" style={{ padding: '18px 24px', borderRadius: '14px', background: cardBg, border: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '12px' }}>Hardware Constants</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '6px' }}>
          {[
            { l: 'D_drum', v: '18 cm' }, { l: 'H_drum', v: '24 cm' }, { l: 'V_total', v: '6.1 L' },
            { l: 'M_metal', v: '3.0 kg' }, { l: 'C_metal', v: '480 J/kg·K' }, { l: 'Solver', v: 'Radau IIA' },
          ].map(c => (
            <div key={c.l} style={{ padding: '8px', borderRadius: '8px', background: 'rgba(255,255,255,0.02)' }}>
              <div style={{ fontSize: '9px', color: 'rgba(255,255,255,0.25)', fontWeight: 600, letterSpacing: '0.04em', marginBottom: '2px' }}>{c.l}</div>
              <div className="num" style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>{c.v}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
