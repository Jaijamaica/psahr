import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — HRIS" },
      { name: "description", content: "Sign in to the HRIS employee management portal." },
      { property: "og:title", content: "Sign in — HRIS" },
      { property: "og:description", content: "Sign in to the HRIS employee management portal." },
      { property: "og:type", content: "website" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) void navigate({ to: "/" });
    });
  }, [navigate]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim()) {
      toast.error("Enter your email address");
      return;
    }
    if (!password) {
      toast.error("Enter your password");
      return;
    }
    if (!isSupabaseConfigured || !supabase) {
      toast.error("Supabase authentication is not configured");
      return;
    }

    setIsSubmitting(true);
    void supabase.auth
      .signInWithPassword({ email: email.trim(), password })
      .then(({ error }) => {
        if (error) {
          toast.error(error.message);
          return;
        }
        toast.success("Welcome back");
        void navigate({ to: "/" });
      })
      .finally(() => setIsSubmitting(false));
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f8fafc] text-slate-950">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 -top-48 size-[420px] rounded-full bg-rose-200/35 blur-3xl" />
        <div className="absolute -bottom-52 right-[-120px] size-[520px] rounded-full bg-blue-200/30 blur-3xl" />
      </div>

      <div className="relative grid min-h-screen lg:grid-cols-[1.08fr_0.92fr]">
        <section className="relative hidden overflow-hidden lg:flex lg:flex-col">
          <div className="absolute inset-5 rounded-[32px] bg-gradient-to-br from-[#bd3155] via-[#9f2948] to-[#73233f] shadow-[0_30px_80px_rgba(126,35,63,0.22)]" />
          <div className="absolute inset-5 overflow-hidden rounded-[32px]">
            <div className="absolute left-[-100px] top-[-150px] size-[420px] rounded-full border-[70px] border-white/[0.055]" />
            <div className="absolute bottom-[-220px] right-[-170px] size-[480px] rounded-full border-[70px] border-white/[0.05]" />
            <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_center,rgba(255,255,255,.14)_1px,transparent_1.5px)] [background-size:26px_26px]" />
          </div>

          <div className="relative z-10 px-16 pt-14">
            <div className="flex items-center gap-3 text-white">
              <div className="grid size-11 place-items-center rounded-xl border border-white/20 bg-white/10 backdrop-blur">
                <Users className="size-5" />
              </div>
              <div>
                <p className="font-semibold leading-none">PeopleCore</p>
                <p className="mt-1 text-xs text-white/60">Human Resource Information System</p>
              </div>
            </div>
          </div>

          <div className="absolute left-1/2 top-1/2 z-10 w-full max-w-[620px] -translate-x-1/2 -translate-y-1/2 px-14">
            <div>
              <h1 className="max-w-[520px] text-[48px] font-semibold leading-[1.08] tracking-[-0.035em] text-white">
                One place for every people decision.
              </h1>
              <p className="mt-5 max-w-md text-base leading-7 text-white/68">
                Manage employee records, organization data, and workforce insights with confidence.
              </p>
            </div>
          </div>
        </section>

        <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10 lg:px-12">
          <div className="w-full max-w-[430px]">
            <div className="mb-10 flex items-center gap-3 lg:hidden">
              <div className="grid size-11 place-items-center rounded-xl bg-[#b72f52] text-white shadow-lg shadow-rose-900/10">
                <Users className="size-5" />
              </div>
              <div>
                <p className="font-semibold text-slate-950">PeopleCore</p>
                <p className="text-xs text-slate-500">Human Resource Information System</p>
              </div>
            </div>

            <div className="mb-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#b72f52]">Secure portal</p>
              <h2 className="text-3xl font-semibold tracking-[-0.025em] text-slate-950 sm:text-[38px]">
                Welcome back
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-500">
                Sign in to continue to your employee workspace.
              </p>
            </div>

            <form onSubmit={submit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium text-slate-700">
                  Email address
                </Label>
                <div className="group relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-[#b72f52]" />
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="name@organization.gov"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="h-12 rounded-xl border-slate-200 bg-white pl-10 text-sm shadow-sm transition-all focus-visible:border-[#c44a69] focus-visible:ring-4 focus-visible:ring-rose-100"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-sm font-medium text-slate-700">
                    Password
                  </Label>
                  <button
                    type="button"
                    onClick={() => toast("Password recovery has been sent to your administrator")}
                    className="text-sm font-medium text-[#b72f52] transition-colors hover:text-[#872740]"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="group relative">
                  <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-[#b72f52]" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="h-12 rounded-xl border-slate-200 bg-white pl-10 pr-11 text-sm shadow-sm transition-all focus-visible:border-[#c44a69] focus-visible:ring-4 focus-visible:ring-rose-100"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((shown) => !shown)}
                    className="absolute right-2.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Checkbox
                  id="remember"
                  checked={remember}
                  onCheckedChange={(checked) => setRemember(checked === true)}
                  className="border-slate-300 data-[state=checked]:border-[#b72f52] data-[state=checked]:bg-[#b72f52]"
                />
                <Label htmlFor="remember" className="cursor-pointer text-sm font-normal text-slate-600">
                  Keep me signed in
                </Label>
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="group h-12 w-full rounded-xl bg-[#a82d4e] text-sm font-semibold text-white shadow-[0_12px_24px_-12px_rgba(168,45,78,0.8)] transition-all hover:-translate-y-0.5 hover:bg-[#922742] hover:shadow-[0_16px_28px_-12px_rgba(168,45,78,0.75)] disabled:translate-y-0 disabled:opacity-70"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Signing in
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    Sign in
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </span>
                )}
              </Button>
            </form>

            <div className="mt-7 flex items-center justify-center gap-2 text-xs text-slate-400">
              <ShieldCheck className="size-3.5" />
              Protected by secure organization authentication
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
