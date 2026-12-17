import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Phone,
  ShoppingBasket,
  Sprout,
  Tractor,
  UserRound,
} from "lucide-react";
import { getApiUrl } from "@/config/api";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import logo from "@/images/logo.jpeg";

type Role = "farmer" | "tractor_owner" | "buyer";

const ROLES = [
  { id: "farmer", label: "roleFarmer", Icon: Sprout },
  { id: "tractor_owner", label: "roleTractorOwner", Icon: Tractor },
  { id: "buyer", label: "roleBuyer", Icon: ShoppingBasket },
] as const;

const ACCENT: Record<Role, { color: string; soft: string }> = {
  farmer: { color: "#16834b", soft: "#eaf7ef" },
  tractor_owner: { color: "#b86b16", soft: "#fff4e5" },
  buyer: { color: "#3265bd", soft: "#edf3ff" },
};

const Signup = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [role, setRole] = useState<Role>("farmer");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setError("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (form.password !== form.confirmPassword) {
      setError(t("passwordsDoNotMatch"));
      return;
    }

    if (form.password.length < 6) {
      setError(t("minPassword"));
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(getApiUrl("/api/auth/signup"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password,
          role,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        navigate("/login");
      } else {
        setError(data.message || t("signupFailed"));
      }
    } catch {
      setError(t("networkError"));
    } finally {
      setLoading(false);
    }
  };

  const brandName = t("brandName");

  return (
    <main className="min-h-screen bg-[#f7f8f5] lg:grid lg:grid-cols-2">
      <section className="relative hidden min-h-screen overflow-hidden lg:block">
        <img
          src="https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1600&q=85"
          className="absolute inset-0 h-full w-full object-cover"
          alt=""
        />
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-950/85 via-slate-950/50 to-amber-950/45" />

        <div className="relative z-10 flex min-h-screen flex-col justify-between p-10 text-white xl:p-14">
          <div className="flex items-center gap-3">
            <img
              src={logo}
              className="h-12 w-12 rounded-2xl object-cover shadow-lg"
              alt=""
            />
            <span className="font-display text-2xl font-bold tracking-tight">
              {brandName}
            </span>
            <span className="ml-1 text-2xl" aria-hidden="true">🌱</span>
          </div>

          <div className="max-w-lg pb-8">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white/90 backdrop-blur">
              <Sprout className="h-4 w-4 text-emerald-300" aria-hidden="true" />
              {t("platformTagline")}
            </span>
            <h1 className="font-display text-5xl font-bold leading-tight tracking-tight xl:text-6xl">
              {t("createAccountTitle")}
            </h1>
            <p className="mt-5 max-w-md text-lg leading-8 text-white/80">
              {t("joinPlatform", { brandName })}
            </p>
            <div className="mt-8 h-1 w-16 rounded-full bg-emerald-400" />
          </div>

          <p className="text-sm text-white/65">
            © {new Date().getFullYear()} {brandName}
          </p>
        </div>
      </section>

      <section className="relative flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
        <div className="absolute left-5 right-5 top-5 flex items-center justify-between sm:left-8 sm:right-8 sm:top-8 lg:left-auto lg:right-8 lg:top-8">
          <div className="flex items-center gap-2 lg:hidden">
            <img src={logo} className="h-9 w-9 rounded-xl object-cover" alt="" />
            <span className="font-display text-lg font-bold text-slate-900">
              {brandName}
            </span>
          </div>
          <div className="ml-auto">
            <LanguageSwitcher />
          </div>
        </div>

        <div className="w-full max-w-lg pt-12 lg:pt-8">
          <div className="mb-6">
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-emerald-700">
              {brandName}
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              {t("createAccountTitle")}
            </h2>
            <p className="mt-2 text-base leading-7 text-slate-500">
              {t("joinPlatform", { brandName })}
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_24px_70px_-35px_rgba(15,23,42,0.28)] sm:p-8">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-slate-700" id="role-label">
                {t("iAmA")}
              </p>
              <span className="text-right text-xs text-slate-400">
                {t("roleRequired")}
              </span>
            </div>

            <div
              className="mb-5 grid grid-cols-3 gap-2"
              role="group"
              aria-labelledby="role-label"
            >
              {ROLES.map(({ id, label, Icon }) => {
                const selected = role === id;
                const colors = ACCENT[id];

                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setRole(id)}
                    className="flex min-h-[72px] flex-col items-center justify-center gap-2 rounded-2xl border px-2 py-3 text-center transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
                    style={{
                      borderColor: selected ? colors.color : "#e2e8f0",
                      backgroundColor: selected ? colors.soft : "#ffffff",
                      color: selected ? colors.color : "#64748b",
                    }}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                    <span className="text-xs font-semibold leading-4 sm:text-sm">
                      {t(label)}
                    </span>
                  </button>
                );
              })}
            </div>

            {error && (
              <div
                className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                role="alert"
              >
                <span aria-hidden="true">!</span>
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="signup-name"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  {t("fullName")}
                </label>
                <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 transition focus-within:border-emerald-600 focus-within:bg-white focus-within:ring-4 focus-within:ring-emerald-600/10">
                  <UserRound className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
                  <input
                    id="signup-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder={t("fullNamePlaceholder")}
                    value={form.name}
                    onChange={handleChange}
                    required
                    className="w-full border-0 bg-transparent px-3 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:ring-0"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-email"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  {t("email")}
                </label>
                <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 transition focus-within:border-emerald-600 focus-within:bg-white focus-within:ring-4 focus-within:ring-emerald-600/10">
                  <Mail className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
                  <input
                    id="signup-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder={t("emailPlaceholder")}
                    value={form.email}
                    onChange={handleChange}
                    required
                    className="w-full border-0 bg-transparent px-3 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:ring-0"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-phone"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  {t("phoneNumber")}
                </label>
                <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 transition focus-within:border-emerald-600 focus-within:bg-white focus-within:ring-4 focus-within:ring-emerald-600/10">
                  <Phone className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
                  <input
                    id="signup-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder={t("phonePlaceholder")}
                    value={form.phone}
                    onChange={handleChange}
                    className="w-full border-0 bg-transparent px-3 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:ring-0"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-password"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  {t("password")}
                </label>
                <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 transition focus-within:border-emerald-600 focus-within:bg-white focus-within:ring-4 focus-within:ring-emerald-600/10">
                  <LockKeyhole className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
                  <input
                    id="signup-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder={t("passwordPlaceholder")}
                    value={form.password}
                    onChange={handleChange}
                    required
                    className="w-full border-0 bg-transparent px-3 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:ring-0"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                    aria-label={showPassword ? t("hidePassword") : t("showPassword")}
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <Eye className="h-5 w-5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-confirm-password"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  {t("confirmPassword")}
                </label>
                <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 transition focus-within:border-emerald-600 focus-within:bg-white focus-within:ring-4 focus-within:ring-emerald-600/10">
                  <LockKeyhole className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
                  <input
                    id="signup-confirm-password"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder={t("confirmPasswordPlaceholder")}
                    value={form.confirmPassword}
                    onChange={handleChange}
                    required
                    className="w-full border-0 bg-transparent px-3 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:ring-0"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((visible) => !visible)}
                    className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                    aria-label={showConfirmPassword ? t("hidePassword") : t("showPassword")}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <Eye className="h-5 w-5" aria-hidden="true" />
                    )}
                  </button>
                </div>
                <p className="mt-1.5 text-xs text-slate-500">{t("passwordHint")}</p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/25 disabled:cursor-not-allowed disabled:opacity-70"
                style={{ backgroundColor: ACCENT[role].color }}
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    {t("creatingAccount")}
                  </>
                ) : (
                  <>
                    {t("createAccount")}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </form>

            <p className="mt-5 text-center text-sm text-slate-500">
              {t("haveAccount")}{" "}
              <Link
                to="/login"
                className="font-semibold text-emerald-700 transition hover:text-emerald-800"
              >
                {t("login")}
              </Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Signup;
