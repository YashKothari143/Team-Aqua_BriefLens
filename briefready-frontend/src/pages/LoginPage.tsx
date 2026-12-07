import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Aperture, ArrowRight, Loader2, Lock, Mail } from "lucide-react";

export default function LoginPage() {
  const navigate = useNavigate();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;

    setLoading(true);
    await new Promise((res) => setTimeout(res, 500));
    localStorage.setItem(
      "brieflens_user",
      JSON.stringify({ email: email.trim(), name: email.split("@")[0] })
    );
    setLoading(false);
    navigate("/");
  };

  const handleDemoLogin = () => {
    localStorage.setItem(
      "brieflens_user",
      JSON.stringify({ email: "demo@brieflens.com", name: "Demo User" })
    );
    navigate("/");
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-navy-bg px-4 text-slate-100">
      <div className="w-full max-w-md space-y-6 rounded-2xl border border-navy-border bg-navy-sidebar p-8 shadow-2xl">
        {/* Brand Header */}
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-navy-border bg-navy-surface text-slate-200">
            <Aperture className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            {isSignUp ? "Create your account" : "Welcome to Brief Lens"}
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            {isSignUp
              ? "Start clarifying client requirements in minutes."
              : "Sign in to access your project briefs and history."}
          </p>
        </div>

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full rounded-lg border border-navy-border bg-navy-surface py-2 pl-9 pr-3 text-sm text-slate-100 placeholder-slate-500 focus:border-slate-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-navy-border bg-navy-surface py-2 pl-9 pr-3 text-sm text-slate-100 placeholder-slate-500 focus:border-slate-400 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-navy-accent px-4 py-2.5 text-sm font-medium text-white transition hover:bg-navy-accent-hover disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                {isSignUp ? "Create Account" : "Sign In"}
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-navy-border" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-navy-sidebar px-2 text-slate-500">or</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDemoLogin}
          className="w-full rounded-lg border border-navy-border bg-navy-surface px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-navy-elevated"
        >
          Continue with Demo Account
        </button>

        <p className="text-center text-sm text-slate-400">
          {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
          <button
            type="button"
            onClick={() => setIsSignUp((prev) => !prev)}
            className="font-medium text-slate-200 hover:underline"
          >
            {isSignUp ? "Sign in" : "Sign up"}
          </button>
        </p>
      </div>
    </div>
  );
}