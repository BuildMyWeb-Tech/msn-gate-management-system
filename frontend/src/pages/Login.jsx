import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useResponsive } from "../hooks/useResponsive";
import { loginUser, loginSecurity, getGates } from "../services/authService";
import { Eye, EyeOff, AlertCircle, Shield, UserCog, ChevronRight, Building2, ArrowRight, LogIn, Users, Car, ClipboardList, Download, Share, Plus, RefreshCw } from "lucide-react";

const RED = "#c0392b";
const RED_DARK = "#a93226";

const COMPANIES = [
  { label: "KRG Power Solar",      companyCode: "KRGSolor", companyId: 1 },
  { label: "Amman Textiles Unit1", companyCode: "Amman1",   companyId: 2 },
  { label: "Suriya SPinners",      companyCode: "Amman2",   companyId: 3 },
  { label: "Om Textiles",          companyCode: "omtex",    companyId: 3 },
  { label: "KRG SOLAR",            companyCode: "krg",      companyId: 4 },
];

/* ── Company search / type-to-find screen ───────────────────── */
function CompanySearch({ onSelect }) {
  const [query, setQuery] = useState("");
  const [searchError, setSearchError] = useState("");
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(display-mode: standalone)").matches) { setIsInstalled(true); return; }
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
    setIsIOS(ios);
    const handler = e => { e.preventDefault(); setInstallPrompt(e); };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (isIOS || !installPrompt) { setShowHint(h => !h); return; }
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === "accepted") setIsInstalled(true);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) { setSearchError("Please enter your company name."); return; }
    const matches = COMPANIES.filter(c =>
      c.label.toLowerCase().includes(q.toLowerCase()) ||
      c.companyCode.toLowerCase().includes(q.toLowerCase())
    );
    if (matches.length === 0) {
      setSearchError(`No company found matching "${q}". Please check the name.`);
    } else if (matches.length === 1) {
      onSelect(matches[0]);
    } else {
      setSearchError("Multiple companies found. Please type a more specific name.");
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f5f5f5", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "inherit", position: "relative" }}>

      {/* Install App button — top right */}
      {!isInstalled && (
        <div style={{ position: "absolute", top: 16, right: 16 }}>
          <button onClick={handleInstall} style={{
            display: "flex", alignItems: "center", gap: 6,
            padding: "7px 14px", border: `1.5px solid ${RED}`,
            borderRadius: 20, background: "#fff0ef", color: RED,
            fontSize: 12, fontWeight: 600, cursor: "pointer",
          }}>
            {isIOS ? <><Share size={13}/> Add to Home Screen</> : <><Download size={13}/> Install App</>}
          </button>
          {showHint && (
            <div style={{
              position: "absolute", right: 0, top: 42, width: 240,
              background: "#fff", border: "1px solid #e0e0e0",
              borderRadius: 10, padding: "10px 14px", boxShadow: "0 4px 16px rgba(0,0,0,.12)",
              fontSize: 12, color: "#555", lineHeight: 1.5, zIndex: 10,
            }}>
              {isIOS
                ? <>Tap <Share size={11} style={{verticalAlign:"middle",color:RED}}/> <strong>Share</strong> → <Plus size={11} style={{verticalAlign:"middle"}}/> <strong>Add to Home Screen</strong></>
                : <>Click the <strong>install icon ⊕</strong> in your browser's address bar to install the app.</>}
            </div>
          )}
        </div>
      )}

      <div style={{ width: "100%", maxWidth: 440, padding: "0 16px" }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <img src="/msn-logo.png" alt="MSN Infotec"
            style={{ height: 48, width: "auto" }}
            onError={e => e.target.style.display = "none"} />
          <div style={{ fontSize: 22, fontWeight: 700, color: "#222", marginTop: 8 }}>MSN Gate</div>
          <div style={{ fontSize: 13, color: "#888" }}>Gate Management System</div>
        </div>

        <div style={{ background: "#fff", borderRadius: 16, padding: 32, boxShadow: "0 4px 24px rgba(0,0,0,.08)" }}>
          <h2 style={{ margin: "0 0 6px", fontSize: 20, fontWeight: 700, color: "#222" }}>Find Your Company</h2>
          <p style={{ margin: "0 0 24px", fontSize: 13, color: "#888" }}>Type your company name to continue</p>

          <form onSubmit={handleSearch}>
            <div style={{ position: "relative", marginBottom: 14 }}>
              <Building2 size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#aaa", pointerEvents: "none" }} />
              <input
                autoFocus
                value={query}
                onChange={e => { setQuery(e.target.value); setSearchError(""); }}
                placeholder="e.g. MSN"
                style={{
                  width: "100%", boxSizing: "border-box",
                  padding: "13px 14px 13px 40px",
                  border: `1.5px solid ${searchError ? "#fca5a5" : "#e0e0e0"}`,
                  borderRadius: 8, fontSize: 14, outline: "none",
                  background: "#fafafa", color: "#222",
                }}
              />
            </div>

            {searchError && (
              <div style={{ display: "flex", alignItems: "flex-start", gap: 8, padding: "10px 12px", background: "#fff5f5", border: "1px solid #fecaca", borderRadius: 8, color: RED, fontSize: 13, marginBottom: 14 }}>
                <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{searchError}</span>
              </div>
            )}

            <button type="submit"
              style={{
                width: "100%", padding: "13px 20px", background: RED, color: "#fff",
                border: "none", borderRadius: 8, fontSize: 15, fontWeight: 700,
                cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              }}>
              Continue <ArrowRight size={16} />
            </button>
          </form>
        </div>

        <div style={{ textAlign: "center", marginTop: 24, fontSize: 12, color: "#aaa" }}>
          MSN Infotec © {new Date().getFullYear()}
        </div>
      </div>
    </div>
  );
}

/* ── Shared page wrapper — white bg, full viewport ─────────── */
const pageStyle = {
  minHeight: "100vh",
  background: "#f5f5f5",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontFamily: "inherit",
};

/* ── Input field style ──────────────────────────────────────── */
const inputStyle = {
  width: "100%", boxSizing: "border-box",
  padding: "12px 14px", border: "1.5px solid #e0e0e0",
  borderRadius: 8, fontSize: 14, outline: "none",
  background: "#fafafa", color: "#222",
  transition: "border-color .15s",
};

const SAVED_COMPANY_KEY = "gms-company";

export default function Login() {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();
  const { isMobile } = useResponsive();

  const [mobileRole, setMobileRole] = useState("security");
  const [form, setForm] = useState({ username: "", password: "", companyCode: "", companyId: 0, gateId: "", gateName: "" });
  const [gates, setGates]               = useState([]);
  const [error, setError]               = useState("");
  const [loading, setLoading]           = useState(false);
  const [showPw, setShowPw]             = useState(false);
  const [gatesLoading, setGatesLoading] = useState(false);
  const [companyName, setCompanyName]   = useState("");
  const [companyResolved, setCompanyResolved] = useState(false);
  const [showCompanySearch, setShowCompanySearch] = useState(false);
  const [focusedField, setFocusedField] = useState("");
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showIOSHint, setShowIOSHint] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(display-mode: standalone)").matches) { setIsInstalled(true); return; }
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
    setIsIOS(ios);
    const handler = e => { e.preventDefault(); setInstallPrompt(e); };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstallClick = async () => {
    if (isIOS || !installPrompt) { setShowIOSHint(h => !h); return; }
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === "accepted") setIsInstalled(true);
  };

  useEffect(() => {
    if (isAuthenticated) navigate("/dashboard", { replace: true });
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const param  = params.get("company");
    if (!param) {
      try {
        const saved = JSON.parse(localStorage.getItem(SAVED_COMPANY_KEY) || "null");
        if (saved?.companyCode) {
          setForm(p => ({ ...p, companyCode: saved.companyCode, companyId: saved.companyId || 0 }));
          setCompanyName(saved.label || saved.companyCode);
          setCompanyResolved(true);
          return;
        }
      } catch {}
      setShowCompanySearch(true);
      return;
    }
    const match = COMPANIES.find(c =>
      c.label.toLowerCase() === param.toLowerCase() || c.companyCode === param
    );
    if (match) {
      setForm(p => ({ ...p, companyCode: match.companyCode }));
      setCompanyName(match.label);
      setCompanyResolved(true);
    } else {
      setShowCompanySearch(true);
    }
  }, []);

  const handleSelectCompany = (company) => {
    try { localStorage.setItem(SAVED_COMPANY_KEY, JSON.stringify(company)); } catch {}
    setForm(p => ({ ...p, companyCode: company.companyCode, companyId: company.companyId || 0 }));
    setCompanyName(company.label);
    setCompanyResolved(true);
    setShowCompanySearch(false);
  };

  useEffect(() => {
    if (!isMobile || mobileRole !== "security" || !form.companyCode || !companyResolved) return;
    setGatesLoading(true);
    setGates([]);
    getGates(form.companyCode, form.companyId)
      .then(r => { if (r.success && r.data?.length) setGates(r.data); })
      .catch(() => {})
      .finally(() => setGatesLoading(false));
  }, [isMobile, mobileRole, form.companyCode, form.companyId, companyResolved]);

  const onChange = e => {
    setError("");
    if (e.target.name === "gateId") {
      const sel = gates.find(g => String(g.id) === e.target.value);
      setForm(p => ({ ...p, gateId: e.target.value, gateName: sel?.name || "" }));
    } else {
      setForm(p => ({ ...p, [e.target.name]: e.target.value }));
    }
  };

  const isMobileSecurity = isMobile && mobileRole === "security";

  const onSubmit = async e => {
    e.preventDefault();
    if (!form.username.trim()) return setError("Username is required");
    if (!form.password)        return setError("Password is required");
    if (isMobileSecurity && !form.gateId) return setError("Please select a Gate");

    setLoading(true);
    try {
      let res;
      if (isMobileSecurity) {
        res = await loginSecurity({ username: form.username.trim(), password: form.password, companyCode: form.companyCode, companyId: form.companyId, gateId: Number(form.gateId), gateName: form.gateName });
      } else {
        res = await loginUser({ username: form.username.trim(), password: form.password, companyCode: form.companyCode, companyId: form.companyId });
      }

      if (res.success) {
        if (!res.data?.userId) { setError("Invalid credentials — check your username and password."); return; }
        if (isMobile && mobileRole === "admin") {
          res.data.loginType   = "desktop";
          res.data.gateId      = null;
          res.data.gateName    = null;
          res.data.mobileMenus = null;
        }
        res.data.companyName = companyName;
        res.data.companyCode = form.companyCode;
        login(res.data);
        navigate("/dashboard", { replace: true });
      } else {
        setError(res.message || "Invalid credentials");
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Login failed. Please check your credentials.";
      setError(msg);
    } finally { setLoading(false); }
  };

  /* ── Company selection screen ───────────────────────────── */
  if (showCompanySearch) {
    return <CompanySearch onSelect={handleSelectCompany} />;
  }

  /* ── Login screen — split layout ───────────────────────── */
  return (
    <div style={{ minHeight: "100vh", display: "flex", background: "#fff", fontFamily: "inherit" }}>

      {/* Left red panel — hidden on small mobile */}
      {!isMobile && (
        <div style={{
          width: "45%", minHeight: "100vh", background: RED,
          display: "flex", flexDirection: "column", justifyContent: "center",
          padding: "48px 40px", boxSizing: "border-box", color: "#fff",
        }}>
          {/* Logo */}
          <div style={{ marginBottom: 48 }}>
            <img src="/msn-logo.png" alt="MSN Infotec"
              style={{ height: 40, width: "auto", filter: "brightness(0) invert(1)" }}
              onError={e => e.target.style.display = "none"} />
          </div>

          <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: 1, opacity: .7, marginBottom: 8, textTransform: "uppercase" }}>
            MSN Gate
          </div>
          <h1 style={{ margin: "0 0 12px", fontSize: 32, fontWeight: 800, lineHeight: 1.2 }}>
            Streamline your<br />
            <span style={{ color: "#ffcdd2" }}>gate operations</span>
          </h1>
          <p style={{ margin: "0 0 40px", fontSize: 14, opacity: .8, lineHeight: 1.6 }}>
            Manage visitors, vehicles, and security patrols — all in one platform.
          </p>

          {/* Feature highlights */}
          {[
            { icon: <Users size={18} />,        text: "Visitor Management" },
            { icon: <Car size={18} />,           text: "Vehicle Tracking" },
            { icon: <ClipboardList size={18} />, text: "Security Patrol" },
          ].map(f => (
            <div key={f.text} style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
              <span style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(255,255,255,.15)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {f.icon}
              </span>
              <span style={{ fontSize: 14, fontWeight: 500 }}>{f.text}</span>
            </div>
          ))}
        </div>
      )}

      {/* Right white panel */}
      <div style={{
        flex: 1, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        padding: isMobile ? "32px 20px" : "48px 48px",
        background: "#fff", overflowY: "auto", position: "relative",
      }}>

        {/* PWA Install button — top right */}
        {!isInstalled && (
          <div style={{ position: "absolute", top: 16, right: 16 }}>
            <button onClick={handleInstallClick} style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "7px 14px", border: `1.5px solid ${RED}`,
              borderRadius: 20, background: "#fff0ef", color: RED,
              fontSize: 12, fontWeight: 600, cursor: "pointer",
            }}>
              {isIOS ? <><Share size={13}/> Add to Home Screen</> : <><Download size={13}/> Install App</>}
            </button>
            {showIOSHint && (
              <div style={{
                position: "absolute", right: 0, top: 42, width: 240,
                background: "#fff", border: "1px solid #e0e0e0",
                borderRadius: 10, padding: "10px 14px", boxShadow: "0 4px 16px rgba(0,0,0,.12)",
                fontSize: 12, color: "#555", lineHeight: 1.5, zIndex: 10,
              }}>
                {isIOS
                  ? <>Tap <Share size={11} style={{verticalAlign:"middle",color:RED}}/> <strong>Share</strong> → <Plus size={11} style={{verticalAlign:"middle"}}/> <strong>Add to Home Screen</strong></>
                  : <>Click the <strong>install icon ⊕</strong> in your browser's address bar to install the app.</>
                }
              </div>
            )}
          </div>
        )}

        {/* Mobile logo */}
        {isMobile && (
          <div style={{ textAlign: "center", marginBottom: 28 }}>
            <img src="/msn-logo.png" alt="MSN Infotec"
              style={{ height: 40, width: "auto" }}
              onError={e => e.target.style.display = "none"} />
            <div style={{ fontSize: 18, fontWeight: 700, color: "#222", marginTop: 6 }}>MSN Gate</div>
          </div>
        )}

        <div style={{ width: "100%", maxWidth: 400 }}>
          <h2 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 800, color: "#1a1a1a" }}>Welcome back</h2>
          <p style={{ margin: "0 0 24px", fontSize: 13, color: "#888" }}>Sign in to your account to continue</p>

          {/* Company badge */}
          <div style={{ marginBottom: 24, display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{
              display: "inline-flex", alignItems: "center", gap: 6,
              padding: "6px 14px", borderRadius: 20,
              background: "#fff0ef", color: RED, fontSize: 13, fontWeight: 600,
            }}>
              <Building2 size={13} />
              {companyName}
            </span>
            <button type="button"
              onClick={() => { try { localStorage.removeItem(SAVED_COMPANY_KEY); } catch {} setCompanyResolved(false); setGates([]); setShowCompanySearch(true); }}
              style={{ marginLeft: 10, background: "none", border: "none", color: "#888", fontSize: 12, textDecoration: "underline", cursor: "pointer" }}>
              Change
            </button>
          </div>

          {/* Mobile role selector */}
          {isMobile && (
            <div style={{ display: "flex", gap: 0, marginBottom: 20, border: "1.5px solid #e8e8e8", borderRadius: 8, overflow: "hidden" }}>
              {[{ role: "security", icon: <Shield size={13} />, label: "Security Guard" },
                { role: "admin",    icon: <UserCog size={13} />, label: "Admin / Staff" }].map(r => (
                <button key={r.role} type="button" onClick={() => { setMobileRole(r.role); setError(""); }}
                  style={{
                    flex: 1, padding: "10px 8px", border: "none", cursor: "pointer",
                    fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center",
                    justifyContent: "center", gap: 6, transition: "all .15s",
                    background: mobileRole === r.role ? RED : "#fff",
                    color: mobileRole === r.role ? "#fff" : "#666",
                  }}>
                  {r.icon}{r.label}
                </button>
              ))}
            </div>
          )}

          {/* Error */}
          {error && (
            <div style={{
              display: "flex", alignItems: "center", gap: 8, padding: "10px 14px",
              background: "#fff5f5", border: "1px solid #fecaca", borderRadius: 8,
              color: "#c0392b", fontSize: 13, marginBottom: 16,
            }}>
              <AlertCircle size={15} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={onSubmit} noValidate>
            {/* Username */}
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#555", marginBottom: 6, textTransform: "uppercase", letterSpacing: .5 }}>
                {isMobileSecurity ? "Security ID" : "User Name"} <span style={{ color: RED }}>*</span>
              </label>
              <input name="username" value={form.username} onChange={onChange}
                placeholder={isMobileSecurity ? "e.g. S001" : "Enter user name"}
                autoCapitalize="none" autoFocus
                onFocus={() => setFocusedField("username")}
                onBlur={() => setFocusedField("")}
                style={{ ...inputStyle, borderColor: focusedField === "username" ? RED : "#e0e0e0" }} />
            </div>

            {/* Password */}
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#555", marginBottom: 6, textTransform: "uppercase", letterSpacing: .5 }}>
                Password <span style={{ color: RED }}>*</span>
              </label>
              <div style={{ position: "relative" }}>
                <input name="password" type={showPw ? "text" : "password"} value={form.password} onChange={onChange}
                  placeholder="Enter password"
                  onFocus={() => setFocusedField("password")}
                  onBlur={() => setFocusedField("")}
                  style={{ ...inputStyle, borderColor: focusedField === "password" ? RED : "#e0e0e0", paddingRight: 44 }} />
                <button type="button" onClick={() => setShowPw(s => !s)}
                  style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#aaa", padding: 4 }}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Gate selector — security only */}
            {isMobileSecurity && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#555", textTransform: "uppercase", letterSpacing: .5 }}>
                    Gate <span style={{ color: RED }}>*</span>
                  </label>
                  <button type="button" onClick={() => {
                    setGatesLoading(true);
                    setGates([]);
                    getGates(form.companyCode, form.companyId)
                      .then(r => { if (r.success && r.data?.length) setGates(r.data); })
                      .catch(() => {})
                      .finally(() => setGatesLoading(false));
                  }} style={{ background: "none", border: "none", cursor: "pointer", color: RED, fontSize: 12, fontWeight: 600, padding: "2px 4px", display: "flex", alignItems: "center", gap: 4 }}>
                    <RefreshCw size={12} /> Refresh
                  </button>
                </div>
                {gatesLoading ? (
                  <div style={{ ...inputStyle, color: "#aaa", display: "flex", alignItems: "center", gap: 8 }}>
                    <span className="spin-sm" />Loading gates...
                  </div>
                ) : (
                  <select name="gateId" value={form.gateId} onChange={onChange}
                    onFocus={() => setFocusedField("gate")}
                    onBlur={() => setFocusedField("")}
                    style={{ ...inputStyle, borderColor: focusedField === "gate" ? RED : "#e0e0e0" }}>
                    <option value="">— Select Gate —</option>
                    {gates.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                  </select>
                )}
              </div>
            )}

            {/* Submit */}
            <button type="submit" disabled={loading}
              style={{
                width: "100%", padding: "13px 20px", marginTop: 8,
                background: loading ? "#e8a09a" : RED, color: "#fff",
                border: "none", borderRadius: 8, fontSize: 15, fontWeight: 700,
                cursor: loading ? "not-allowed" : "pointer", display: "flex",
                alignItems: "center", justifyContent: "center", gap: 8,
                transition: "background .15s",
              }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.background = RED_DARK; }}
              onMouseLeave={e => { if (!loading) e.currentTarget.style.background = RED; }}
            >
              {loading
                ? <><span className="spin-sm" />Signing in...</>
                : <>{!isMobile ? "Sign In" : mobileRole === "security" ? "Sign In as Security" : "Sign In as Admin"} <ArrowRight size={16} /></>}
            </button>
          </form>

          <div style={{ marginTop: 32, textAlign: "center", fontSize: 12, color: "#ccc" }}>
            MSN Infotec © {new Date().getFullYear()}
          </div>
        </div>
      </div>
    </div>
  );
}
