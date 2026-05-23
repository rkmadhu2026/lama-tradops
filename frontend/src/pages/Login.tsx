import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Shield, ArrowRight, Lock } from "lucide-react";

export function Login() {
  const { isAuthenticated, login } = useAuth();
  const [pass, setPass] = useState("");
  const [error, setError] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!login(pass)) {
      setError(true);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--le-bg)] bg-[image:var(--le-mesh)] relative overflow-hidden p-6">
      <div className="le-grid-overlay absolute inset-0 z-0 opacity-[0.65]" />
      
      <div className="relative z-10 w-full max-w-md p-8 sm:p-12 rounded-[2.5rem] border border-[var(--le-border-strong)] bg-[var(--le-card)] shadow-[var(--le-glass-shadow)] backdrop-blur-xl">
        <div className="flex flex-col items-center mb-10">
          <div className="h-20 w-20 bg-[#1a6b4a]/10 rounded-3xl flex items-center justify-center border border-[#1a6b4a]/20 shadow-inner mb-6">
            <Shield className="size-10 text-[#1a6b4a]" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--le-text)] text-center">IT Service <span className="text-[#1a6b4a]">Management</span></h1>
          <p className="text-xs font-black uppercase tracking-[0.25em] text-[var(--le-muted)] mt-3 text-center">Enterprise Platform</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="le-label text-center block mb-4">Security Clearance Required</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-[var(--le-muted)]" />
              <input
                type="password"
                placeholder="Enter passphrase (admin123)"
                className="le-input pl-12 h-14 text-lg font-bold tracking-widest text-center !rounded-2xl"
                value={pass}
                onChange={(e) => {
                  setPass(e.target.value);
                  setError(false);
                }}
                autoFocus
              />
            </div>
            {error && <p className="text-red-500 text-xs font-black uppercase tracking-widest mt-3 text-center animate-pulse">Access Denied</p>}
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-3 h-14 rounded-2xl text-white font-black uppercase tracking-widest transition-all shadow-lg hover:brightness-110 active:scale-[0.98]"
            style={{ background: "linear-gradient(135deg, #1a6b4a, #135a3c)" }}
          >
            Authenticate <ArrowRight className="size-5" />
          </button>
        </form>
      </div>
    </div>
  );
}
