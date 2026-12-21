import { useEffect, useState } from "react";
import type { ReactNode, FormEvent, CSSProperties } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Mail,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Store,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/landing/Logo";
import { ProductImage, StoreAvatar } from "@/components/landing/primitives";
import { stores } from "@/data/catalog";
import { site } from "@/config/site";
import { useAuth } from "@/lib/auth-context";
import { demoAuth } from "@/lib/demo-auth";
import type { AccountType } from "@/lib/demo-auth";
import { DemoBadge } from "@/components/account/DemoBadge";
import { cn } from "@/lib/utils";

type AuthMode = "signin" | "signup" | "verify" | "reset";
type RegisterValues = {
  tipo: AccountType;
  nome: string;
  email: string;
  password: string;
  confirm: string;
  terms: boolean;
};
const registerSchema = z
  .object({
    tipo: z.enum(["comprador", "vendedor"]),
    nome: z.string().trim().min(2, "Introduza o seu nome completo."),
    email: z.string().trim().email("Introduza um e-mail válido."),
    password: z.string().min(8, "A senha deve ter pelo menos 8 caracteres."),
    confirm: z.string(),
    terms: z.boolean().refine((value) => value, "Aceite os Termos e a Política de Privacidade."),
  })
  .refine((value) => value.password === value.confirm, {
    message: "As senhas não coincidem.",
    path: ["confirm"],
  });

function passwordStrength(value: string): number {
  return [
    value.length >= 8,
    /[A-Z]/.test(value) && /[a-z]/.test(value),
    /\d/.test(value),
    /[^A-Za-z0-9]/.test(value),
  ].filter(Boolean).length;
}
function PasswordStrength({ value }: { value: string }) {
  const score = passwordStrength(value);
  const labels = ["", "Fraca", "Razoável", "Boa", "Forte"];
  return (
    <div className="mt-2" aria-live="polite">
      <div className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((n) => (
          <span key={n} className={cn("h-1 rounded-full", score >= n ? "bg-sage" : "bg-border")} />
        ))}
      </div>
      {value ? <p className="mt-1 text-xs text-muted-foreground">{labels[score]}</p> : null}
    </div>
  );
}
function PasswordField({
  id,
  label,
  value,
  onChange,
  error,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string | undefined;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          autoComplete="new-password"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Pelo menos 8 caracteres"
          className="h-12 rounded-xl bg-card pr-12 text-base"
          aria-invalid={!!error}
        />
        <button
          type="button"
          aria-label={visible ? "Ocultar senha" : "Mostrar senha"}
          onClick={() => setVisible((current) => !current)}
          className="absolute right-3 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
      {error ? (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
function GoogleDemoDialog({
  open,
  onOpenChange,
  onSelect,
}: {
  open: boolean;
  onOpenChange: (value: boolean) => void;
  onSelect: (email: string) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Simulação de login com Google</DialogTitle>
          <DialogDescription>
            Nenhuma ligação ao Google é feita nesta versão. Escolha uma conta de demonstração.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          {[
            { email: "comprador@demo.app", name: "Comprador Demo" },
            { email: "vendedor@demo.app", name: "Vendedor Demo" },
          ].map((item) => (
            <button
              key={item.email}
              type="button"
              onClick={() => onSelect(item.email)}
              className="flex w-full items-center gap-3 rounded-2xl border border-border p-4 text-left transition-colors hover:border-sage hover:bg-sage-soft"
            >
              <span className="flex size-10 items-center justify-center rounded-full bg-secondary font-semibold">
                G
              </span>
              <span>
                <b className="block text-sm">{item.name}</b>
                <small className="text-muted-foreground">{item.email}</small>
              </span>
              <ArrowRight className="ml-auto size-4" />
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
function AccountVisual({
  mode,
  accountType,
  storeName,
}: {
  mode: AuthMode;
  accountType: AccountType;
  storeName?: string | undefined;
}) {
  const store = stores[0];
  const buyer = mode === "signup" && accountType === "comprador";
  const name = storeName?.trim() || store.name;
  const initials =
    name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "AM";
  return (
    <aside className="relative hidden min-h-[calc(100vh-2rem)] flex-col justify-center overflow-hidden rounded-3xl bg-linear-to-br from-sand to-sage-soft p-8 lg:flex xl:p-12">
      <div className="absolute -left-20 top-12 size-64 rounded-full bg-sage-light/30 blur-3xl" />
      <div className="absolute -bottom-20 right-0 size-80 rounded-full bg-card/70 blur-3xl" />
      <div className="relative mx-auto w-full max-w-xl">
        {mode === "reset" || mode === "verify" ? (
          <div className="mx-auto flex max-w-sm flex-col items-center rounded-3xl border border-white/70 bg-card/80 p-10 text-center shadow-soft">
            <span className="flex size-16 items-center justify-center rounded-2xl bg-sage-soft text-sage-deep">
              <ShieldCheck className="size-8" />
            </span>
            <h2 className="mt-6 font-display text-2xl font-semibold">
              A sua conta, sempre protegida.
            </h2>
          </div>
        ) : mode === "signin" ? (
          <div className="mx-auto max-w-sm rounded-3xl border border-white/70 bg-card p-5 shadow-float">
            <div className="flex items-center gap-3">
              <StoreAvatar initials="AM" tone={store.tone} />
              <div>
                <p className="text-sm font-semibold">Nova mensagem de Ana</p>
                <p className="text-xs text-muted-foreground">agora mesmo</p>
              </div>
            </div>
            <div className="mt-4 rounded-2xl bg-sage-soft p-4 text-sm text-sage-deep">
              Ainda tem o vestido em M?
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
              <div>
                <p className="font-display text-2xl font-semibold">3</p>
                <p className="text-xs text-muted-foreground">visitas hoje</p>
              </div>
              <span className="flex size-10 items-center justify-center rounded-full bg-sage-soft text-sage">
                <MessageCircle className="size-5" />
              </span>
            </div>
          </div>
        ) : buyer ? (
          <div className="mx-auto max-w-md">
            <div className="grid grid-cols-3 gap-3">
              {store.products.map((product) => (
                <div
                  key={product.id}
                  className="rounded-2xl border border-white/70 bg-card p-2 shadow-soft"
                >
                  <ProductImage src={product.image} alt={product.name} className="rounded-xl" />
                  <p className="mt-2 truncate text-xs font-medium">{product.name}</p>
                </div>
              ))}
            </div>
            <div className="float-slow glass ml-auto mt-5 w-fit rounded-2xl p-4">
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-full bg-sage-soft text-sage">
                  <Check className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold">Guardado nos favoritos</p>
                  <p className="text-xs text-muted-foreground">Lojas que quer acompanhar</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="relative mx-auto max-w-md">
            <div className="overflow-hidden rounded-3xl border border-white/70 bg-card shadow-float">
              <div className="flex items-center gap-2 border-b border-border px-4 py-3">
                <span className="size-2 rounded-full bg-sand-deep" />
                <span className="size-2 rounded-full bg-sand-deep" />
                <span className="size-2 rounded-full bg-sand-deep" />
                <span className="ml-auto rounded-full bg-secondary px-3 py-1 text-[11px] text-muted-foreground">
                  {site.storeUrlBase}/{demoAuth.slugify(name) || "a-sua-loja"}
                </span>
              </div>
              <ProductImage src={store.cover} alt="" className="aspect-[16/8] rounded-none" />
              <div className="flex items-center gap-3 px-5 pb-5">
                <StoreAvatar
                  initials={initials}
                  tone={store.tone}
                  className="-mt-7 size-14 text-sm ring-4 ring-card"
                />
                <div className="min-w-0 pt-3">
                  <p className="truncate font-display text-lg font-bold">{name}</p>
                  <p className="text-xs text-muted-foreground">A sua vitrine · Moda</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 px-5 pb-5">
                {store.products.map((product) => (
                  <ProductImage
                    key={product.id}
                    src={product.image}
                    alt={product.name}
                    className="rounded-xl"
                  />
                ))}
              </div>
            </div>
            <div className="float-slow glass absolute -right-8 top-10 rounded-2xl p-4">
              <p className="text-xs font-semibold">A sua loja</p>
              <p className="text-[11px] text-muted-foreground">a ganhar forma</p>
            </div>
            <div
              className="float-slow glass absolute -bottom-8 -left-8 rounded-2xl p-3"
              style={{ "--float-delay": "-4s" } as CSSProperties}
            >
              <p className="text-xs font-medium">Link exclusivo pronto</p>
            </div>
          </div>
        )}
        <p className="mx-auto mt-12 max-w-md text-center font-display text-2xl font-semibold leading-snug">
          {mode === "signin"
            ? "Bem-vindo de volta. Os seus clientes estão à espera."
            : mode === "signup"
              ? buyer
                ? "Descubra lojas e fale directamente com quem vende."
                : "A sua vitrine começa a ganhar forma."
              : "A sua conta, sempre protegida."}
        </p>
      </div>
    </aside>
  );
}
function AuthShell({
  mode,
  children,
  accountType = "vendedor",
  storeName,
}: {
  mode: AuthMode;
  children: ReactNode;
  accountType?: AccountType;
  storeName?: string | undefined;
}) {
  return (
    <main className="min-h-screen bg-background p-3 sm:p-5">
      <div className="mx-auto grid min-h-[calc(100vh-1.5rem)] max-w-[90rem] gap-3 lg:grid-cols-[minmax(400px,.85fr)_minmax(0,1.15fr)]">
        <section className="flex min-w-0 flex-col px-2 py-3 sm:px-8 sm:py-6 xl:px-14">
          <div className="flex items-center justify-between gap-3">
            <a href="/" aria-label="Voltar ao início">
              <Logo />
            </a>
            <DemoBadge compact />
          </div>
          <div className="my-5 flex h-28 items-center justify-between rounded-2xl bg-sand p-4 lg:hidden">
            <div>
              <p className="text-xs font-semibold text-sage-deep">Vitrines digitais</p>
              <p className="mt-1 max-w-48 font-display text-lg font-semibold">
                Tudo começa com uma boa ligação.
              </p>
            </div>
            <span className="flex size-12 items-center justify-center rounded-2xl bg-sage-soft text-sage-deep">
              <Store className="size-6" />
            </span>
          </div>
          <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-5">
            {children}
          </div>
          <div className="mx-auto flex w-full max-w-[420px] flex-wrap items-center justify-between gap-3 border-t border-border pt-5 text-xs text-muted-foreground">
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => toast("Termos", { description: "Disponível nas próximas fases." })}
              >
                Termos
              </button>
              <button
                type="button"
                onClick={() =>
                  toast("Privacidade", { description: "Disponível nas próximas fases." })
                }
              >
                Privacidade
              </button>
            </div>
            <span>Angola · Kz</span>
          </div>
        </section>
        <AccountVisual mode={mode} accountType={accountType} storeName={storeName} />
      </div>
    </main>
  );
}
function FieldError({ children }: { children?: ReactNode }) {
  return children ? (
    <p className="text-xs text-destructive" role="alert">
      {children}
    </p>
  ) : null;
}

function SignInPage() {
  const { signIn, signInWithGoogleDemo, status, user } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [googleOpen, setGoogleOpen] = useState(false);
  const [remember, setRemember] = useState(true);
  useEffect(() => {
    if (status === "authenticated" && user)
      window.location.replace(localStorage.getItem("demo:favorites:pending") ? "/conta/favoritos" : user.onboardingConcluido ? "/conta" : "/onboarding");
  }, [status, user]);
  async function enter(account: string, passwordOverride?: string, googleMode = false) {
    setBusy(true);
    setError("");
    try {
      const current = googleMode
        ? await signInWithGoogleDemo(account)
        : await signIn(account, passwordOverride ?? password);
      toast(googleMode ? "Sessão de demonstração iniciada." : "Sessão iniciada.");
      window.location.assign(localStorage.getItem("demo:favorites:pending") ? "/conta/favoritos" : current.onboardingConcluido ? "/conta" : "/onboarding");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível entrar.");
    } finally {
      setBusy(false);
      setGoogleOpen(false);
    }
  }
  if (status === "loading")
    return (
      <AuthShell mode="signin">
        <div className="space-y-4">
          <div className="h-8 w-48 animate-pulse rounded bg-secondary" />
          <div className="h-28 animate-pulse rounded-2xl bg-secondary" />
        </div>
      </AuthShell>
    );
  return (
    <AuthShell mode="signin">
      <div className="mb-7">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[.14em] text-sage-deep">
          A sua área de trabalho
        </p>
        <h1 className="font-display text-3xl font-semibold leading-[1.1] sm:text-4xl">
          Entrar na sua conta
        </h1>
        <p className="mt-3 text-muted-foreground">
          Gira a sua vitrine e as suas conversas num só lugar.
        </p>
      </div>
      {error ? (
        <div
          className="mb-4 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
          role="alert"
        >
          {error}
        </div>
      ) : null}
      <form
        onSubmit={(event: FormEvent) => {
          event.preventDefault();
          void enter(email);
        }}
        className="space-y-5"
      >
        <div className="space-y-2">
          <Label htmlFor="login-email">E-mail</Label>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="nome@exemplo.com"
            className="h-12 rounded-xl bg-card text-base"
          />
        </div>
        <PasswordField id="login-password" label="Senha" value={password} onChange={setPassword} />
        <div className="flex items-center justify-between gap-3 text-sm">
          <label className="flex cursor-pointer items-center gap-2 text-muted-foreground">
            <Checkbox checked={remember} onCheckedChange={(value) => setRemember(value === true)} />
            Manter sessão iniciada
          </label>
          <a href="/recuperar-senha" className="font-medium text-sage-deep hover:underline">
            Esqueceu-se da senha?
          </a>
        </div>
        <Button type="submit" size="xl" className="w-full" disabled={busy || !email || !password}>
          {busy ? "A entrar…" : "Entrar"}
        </Button>
      </form>
      <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        ou
        <span className="h-px flex-1 bg-border" />
      </div>
      <Button
        size="xl"
        variant="outline"
        className="w-full"
        onClick={() => setGoogleOpen(true)}
        disabled={busy}
      >
        <span className="font-semibold">G</span> Continuar com Google
      </Button>
      <div className="mt-7 rounded-2xl bg-sand/80 p-4">
        <p className="text-sm font-semibold">Experimentar sem registo</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Contas preparadas para explorar a demonstração.
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => void enter("comprador@demo.app", "demo1234")}
            disabled={busy}
          >
            Entrar como comprador demo
          </Button>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => void enter("vendedor@demo.app", "demo1234")}
            disabled={busy}
          >
            Entrar como vendedor demo
          </Button>
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">Senha das contas demo: demo1234</p>
      </div>
      <p className="mt-7 text-center text-sm text-muted-foreground">
        Ainda não tem conta?{" "}
        <a href="/criar-conta" className="font-semibold text-sage-deep hover:underline">
          Criar conta
        </a>
      </p>
      <GoogleDemoDialog
        open={googleOpen}
        onOpenChange={setGoogleOpen}
        onSelect={(value) => void enter(value, undefined, true)}
      />
    </AuthShell>
  );
}

function SignUpPage() {
  const { signUp, signInWithGoogleDemo, status, user } = useAuth();
  const params =
    typeof window === "undefined"
      ? new URLSearchParams()
      : new URLSearchParams(window.location.search);
  const [kind, setKind] = useState<AccountType>(
    params.get("tipo") === "comprador" ? "comprador" : "vendedor",
  );
  const [busy, setBusy] = useState(false);
  const [googleOpen, setGoogleOpen] = useState(false);
  const [error, setError] = useState("");
  const plan = params.get("plano");
  const plans: Record<string, string> = {
    essencial: "Essencial",
    profissional: "Profissional",
    business: "Business",
  };
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, touchedFields, isSubmitted },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    mode: "onTouched",
    defaultValues: { tipo: kind, nome: "", email: "", password: "", confirm: "", terms: false },
  });
  const password = watch("password");
  useEffect(() => {
    if (status === "authenticated" && user)
      window.location.replace(user.onboardingConcluido ? "/conta" : "/onboarding");
  }, [status, user]);
  const submit = handleSubmit(async (values) => {
    setBusy(true);
    setError("");
    try {
      await signUp(values);
      toast("Conta criada. Confirme o seu e-mail.");
      window.location.assign(
        "/verificar-email?email=" + encodeURIComponent(values.email.trim().toLowerCase()),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível criar a conta.");
    } finally {
      setBusy(false);
    }
  });
  async function googleLogin(email: string) {
    setBusy(true);
    setError("");
    try {
      const current = await signInWithGoogleDemo(email);
      toast("Sessão de demonstração iniciada.");
      window.location.assign(current.onboardingConcluido ? "/conta" : "/onboarding");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível entrar.");
    } finally {
      setBusy(false);
      setGoogleOpen(false);
    }
  }
  const shouldShow = (field: keyof RegisterValues): boolean =>
    isSubmitted || !!touchedFields[field];
  if (status === "loading")
    return (
      <AuthShell mode="signup" accountType={kind}>
        <div className="h-64 animate-pulse rounded-2xl bg-secondary" />
      </AuthShell>
    );
  return (
    <AuthShell mode="signup" accountType={kind} storeName={watch("nome")}>
      <div className="mb-5">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[.14em] text-sage-deep">
          Comece gratuitamente
        </p>
        <h1 className="font-display text-3xl font-semibold leading-[1.1] sm:text-4xl">
          Criar conta
        </h1>
        <p className="mt-3 text-muted-foreground">Escolha como pretende utilizar a plataforma.</p>
      </div>
      <form onSubmit={submit} noValidate className="space-y-4">
        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Tipo de conta">
          {(
            [
              {
                value: "vendedor",
                label: "Quero vender",
                description: "Crie a sua vitrine e receba clientes.",
                icon: Store,
              },
              {
                value: "comprador",
                label: "Quero comprar",
                description: "Explore lojas e converse com vendedores.",
                icon: ShoppingBag,
              },
            ] as const
          ).map((item) => (
            <button
              key={item.value}
              type="button"
              role="radio"
              aria-checked={kind === item.value}
              onClick={() => {
                setKind(item.value);
                setValue("tipo", item.value, { shouldValidate: true });
              }}
              className={cn(
                "relative rounded-2xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                kind === item.value
                  ? "border-sage bg-sage-soft"
                  : "border-border bg-card hover:border-sage/60",
              )}
            >
              <item.icon className="size-5 text-sage-deep" />
              <b className="mt-2 block text-sm">{item.label}</b>
              <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                {item.description}
              </span>
              {kind === item.value ? (
                <Check className="absolute right-3 top-3 size-4 text-sage" />
              ) : null}
            </button>
          ))}
        </div>
        {plans[plan || ""] ? (
          <p className="inline-flex rounded-full bg-sage-soft px-3 py-1.5 text-xs font-medium text-sage-deep">
            Plano escolhido: {plans[plan || ""]} · disponível em breve
          </p>
        ) : null}
        <div className="space-y-1.5">
          <Label htmlFor="signup-name">Nome completo</Label>
          <Input
            id="signup-name"
            {...register("nome")}
            autoComplete="name"
            placeholder="O seu nome"
            className="h-11 rounded-xl bg-card text-base"
            aria-invalid={!!errors.nome}
          />
          <FieldError>{shouldShow("nome") ? errors.nome?.message : undefined}</FieldError>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="signup-email">E-mail</Label>
          <Input
            id="signup-email"
            {...register("email")}
            type="email"
            autoComplete="email"
            placeholder="nome@exemplo.com"
            className="h-11 rounded-xl bg-card text-base"
            aria-invalid={!!errors.email}
          />
          <FieldError>{shouldShow("email") ? errors.email?.message : undefined}</FieldError>
        </div>
        <div>
          <PasswordField
            id="signup-password"
            label="Senha"
            value={password}
            onChange={(value) =>
              setValue("password", value, { shouldValidate: shouldShow("password") })
            }
            error={shouldShow("password") ? errors.password?.message : undefined}
          />
          <input type="hidden" {...register("password")} />
          <PasswordStrength value={password} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="signup-confirm">Confirmar senha</Label>
          <Input
            id="signup-confirm"
            {...register("confirm")}
            type="password"
            autoComplete="new-password"
            placeholder="Repita a sua senha"
            className="h-11 rounded-xl bg-card text-base"
            aria-invalid={!!errors.confirm}
          />
          <FieldError>{shouldShow("confirm") ? errors.confirm?.message : undefined}</FieldError>
        </div>
        <div className="space-y-1">
          <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-muted-foreground">
            <Checkbox
              checked={watch("terms")}
              onCheckedChange={(value) =>
                setValue("terms", value === true, { shouldValidate: true })
              }
              className="mt-0.5"
            />
            <span>
              Aceito os{" "}
              <button
                type="button"
                className="font-semibold text-sage-deep"
                onClick={() => toast("Termos", { description: "Disponível nas próximas fases." })}
              >
                Termos
              </button>{" "}
              e a{" "}
              <button
                type="button"
                className="font-semibold text-sage-deep"
                onClick={() =>
                  toast("Privacidade", { description: "Disponível nas próximas fases." })
                }
              >
                Política de Privacidade
              </button>
              .
            </span>
          </label>
          <FieldError>{shouldShow("terms") ? errors.terms?.message : undefined}</FieldError>
        </div>
        {error ? (
          <div
            className="rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-xs text-destructive"
            role="alert"
          >
            {error}
            {error.includes("Já existe") ? (
              <a href="/entrar" className="ml-1 font-semibold underline">
                Entrar?
              </a>
            ) : null}
          </div>
        ) : null}
        <Button type="submit" size="xl" className="w-full" disabled={busy}>
          {busy ? "A criar conta…" : "Criar conta"}
        </Button>
      </form>
      <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        ou
        <span className="h-px flex-1 bg-border" />
      </div>
      <Button
        size="xl"
        variant="outline"
        className="w-full"
        onClick={() => setGoogleOpen(true)}
        disabled={busy}
      >
        <span className="font-semibold">G</span> Continuar com Google
      </Button>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Já tem conta?{" "}
        <a href="/entrar" className="font-semibold text-sage-deep hover:underline">
          Entrar
        </a>
      </p>
      <GoogleDemoDialog
        open={googleOpen}
        onOpenChange={setGoogleOpen}
        onSelect={(email) => void googleLogin(email)}
      />
    </AuthShell>
  );
}

function VerifyPage() {
  const { refreshSession } = useAuth();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [seconds, setSeconds] = useState(30);
  const [verified, setVerified] = useState(false);
  useEffect(() => {
    setEmail(
      new URLSearchParams(window.location.search).get("email") ||
        window.localStorage.getItem("demo:pending-email") ||
        "",
    );
  }, []);
  useEffect(() => {
    if (seconds <= 0) return;
    const timer = window.setTimeout(() => setSeconds((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);
  async function verify() {
    setBusy(true);
    setError("");
    try {
      await demoAuth.verifyCode(email, code);
      await refreshSession();
      setVerified(true);
      window.setTimeout(() => {
        toast("E-mail confirmado.");
        window.location.assign(localStorage.getItem("demo:favorites:pending") ? "/conta/favoritos" : "/onboarding");
      }, 800);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Código inválido.");
      setCode("");
    } finally {
      setBusy(false);
    }
  }
  async function resend() {
    await demoAuth.resendVerificationCode(email);
    setSeconds(30);
    toast("Código de demonstração renovado.", { description: "Utilize 123456." });
  }
  return (
    <AuthShell mode="verify">
      <div className="mb-7">
        <span className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-sage-soft text-sage-deep">
          <Mail className="size-6" />
        </span>
        <h1 className="font-display text-3xl font-semibold sm:text-4xl">Confirme o seu e-mail</h1>
        <p className="mt-3 text-muted-foreground">
          Introduza o código de 6 dígitos para{" "}
          <b className="font-medium text-foreground">{email || "o seu e-mail"}</b>.
        </p>
      </div>
      <div className="rounded-2xl bg-sage-soft px-4 py-3 text-sm text-sage-deep">
        Modo demonstração: utilize o código <b>123456</b>. Nada é enviado.
      </div>
      <div className={cn("mt-6", error && "animate-[nudge_.3s_ease-in-out]")}>
        <InputOTP maxLength={6} value={code} onChange={setCode} disabled={verified}>
          <InputOTPGroup className="w-full justify-between gap-2">
            {[0, 1, 2, 3, 4, 5].map((n) => (
              <InputOTPSlot
                key={n}
                index={n}
                className="h-12 w-12 rounded-xl border bg-card text-lg first:rounded-xl last:rounded-xl sm:h-14 sm:w-14"
              />
            ))}
          </InputOTPGroup>
        </InputOTP>
        {error ? (
          <p className="mt-3 text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}
      </div>
      {verified ? (
        <div className="mt-6 flex items-center gap-3 text-sage-deep">
          <span className="flex size-10 items-center justify-center rounded-full bg-sage-soft">
            <Check className="size-5" />
          </span>
          <b>E-mail confirmado</b>
        </div>
      ) : (
        <Button
          size="xl"
          className="mt-6 w-full"
          onClick={() => void verify()}
          disabled={busy || code.length !== 6}
        >
          {busy ? "A confirmar…" : "Confirmar e-mail"}
        </Button>
      )}
      <p className="mt-5 text-center text-sm text-muted-foreground">
        {seconds > 0 ? (
          "Pode pedir outro código em " + seconds + "s"
        ) : (
          <button onClick={() => void resend()} className="font-semibold text-sage-deep">
            Reenviar código
          </button>
        )}
      </p>
      <p className="mt-8 text-center text-sm">
        <a href="/entrar" className="text-sage-deep">
          <ArrowLeft className="mr-1 inline size-4" />
          Voltar ao início de sessão
        </a>
      </p>
    </AuthShell>
  );
}

function ResetPage() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  async function request() {
    setBusy(true);
    setError("");
    try {
      await demoAuth.requestPasswordReset(email);
      setStep(2);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível pedir o código.");
    } finally {
      setBusy(false);
    }
  }
  async function verify() {
    setBusy(true);
    setError("");
    try {
      await demoAuth.verifyCode(email, code);
      setStep(3);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Código inválido.");
      setCode("");
    } finally {
      setBusy(false);
    }
  }
  async function save() {
    if (password.length < 8) {
      setError("A senha deve ter pelo menos 8 caracteres.");
      return;
    }
    if (password !== confirm) {
      setError("As senhas não coincidem.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await demoAuth.resetPassword(email, password);
      setDone(true);
      toast("Senha actualizada.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível actualizar a senha.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <AuthShell mode="reset">
      {done ? (
        <div className="text-center">
          <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-sage-soft text-sage">
            <Check className="size-8" />
          </span>
          <h1 className="mt-5 font-display text-3xl font-semibold">Senha actualizada</h1>
          <p className="mt-3 text-muted-foreground">Já pode entrar com a sua nova senha.</p>
          <Button
            size="xl"
            className="mt-7 w-full"
            onClick={() => window.location.assign("/entrar")}
          >
            Entrar
          </Button>
        </div>
      ) : (
        <>
          <div className="mb-7">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[.14em] text-sage-deep">
              Recuperação de acesso
            </p>
            <h1 className="font-display text-3xl font-semibold sm:text-4xl">Recuperar senha</h1>
            <p className="mt-3 text-muted-foreground">
              {step === 1
                ? "Introduza o e-mail da sua conta."
                : step === 2
                  ? "Introduza o código de demonstração."
                  : "Escolha uma nova senha para a sua conta."}
            </p>
          </div>
          <div className="mb-7 flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Passo {step} de 3</span>
            <div className="grid flex-1 grid-cols-3 gap-1.5">
              {[1, 2, 3].map((n) => (
                <span
                  key={n}
                  className={cn("h-1 rounded-full", step >= n ? "bg-sage" : "bg-border")}
                />
              ))}
            </div>
          </div>
          {step === 1 ? (
            <div className="space-y-4">
              <Label htmlFor="reset-email">E-mail</Label>
              <Input
                id="reset-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="nome@exemplo.com"
                className="h-12 rounded-xl bg-card text-base"
              />
              <Button
                size="xl"
                className="w-full"
                disabled={busy || !email.includes("@")}
                onClick={() => void request()}
              >
                {busy ? "A enviar…" : "Enviar código"}
              </Button>
            </div>
          ) : step === 2 ? (
            <div className="space-y-5">
              <div className="rounded-2xl bg-sage-soft p-3 text-sm text-sage-deep">
                Modo demonstração: código <b>123456</b>
              </div>
              <InputOTP maxLength={6} value={code} onChange={setCode}>
                <InputOTPGroup className="w-full justify-between gap-2">
                  {[0, 1, 2, 3, 4, 5].map((n) => (
                    <InputOTPSlot
                      key={n}
                      index={n}
                      className="h-12 w-11 rounded-xl border bg-card text-lg first:rounded-xl last:rounded-xl"
                    />
                  ))}
                </InputOTPGroup>
              </InputOTP>
              <Button
                size="xl"
                className="w-full"
                disabled={busy || code.length !== 6}
                onClick={() => void verify()}
              >
                {busy ? "A verificar…" : "Confirmar código"}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <PasswordField
                id="reset-password"
                label="Nova senha"
                value={password}
                onChange={setPassword}
              />
              <PasswordStrength value={password} />
              <PasswordField
                id="reset-confirm"
                label="Confirmar nova senha"
                value={confirm}
                onChange={setConfirm}
              />
              <Button size="xl" className="w-full" disabled={busy} onClick={() => void save()}>
                {busy ? "A guardar…" : "Guardar nova senha"}
              </Button>
            </div>
          )}
          {error ? (
            <p className="mt-3 text-sm text-destructive" role="alert">
              {error}
            </p>
          ) : null}
          <div className="mt-7 flex items-center justify-between text-sm">
            <button
              type="button"
              onClick={() => {
                setStep(Math.max(1, step - 1));
                setError("");
              }}
              className="text-muted-foreground"
            >
              Voltar
            </button>
            <a href="/entrar" className="font-medium text-sage-deep">
              Voltar a entrar
            </a>
          </div>
        </>
      )}
    </AuthShell>
  );
}

export function AccountPage({ mode }: { mode: AuthMode }) {
  if (mode === "signin") return <SignInPage />;
  if (mode === "signup") return <SignUpPage />;
  if (mode === "verify") return <VerifyPage />;
  return <ResetPage />;
}
