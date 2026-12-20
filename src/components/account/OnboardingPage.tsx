import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ImagePlus, Store, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Logo } from "@/components/landing/Logo";
import { DemoBadge } from "@/components/account/DemoBadge";
import { useAuth } from "@/lib/auth-context";
import { demoAuth } from "@/lib/demo-auth";
import type { RegionCode } from "@/lib/demo-auth";
import { useRegion } from "@/hooks/use-region";
import { stores } from "@/data/catalog";
import { site } from "@/config/site";
import { ProductImage, StoreAvatar } from "@/components/landing/primitives";
import { cn } from "@/lib/utils";

const categories = [
  "Moda",
  "Tecnologia",
  "Beleza",
  "Alimentação",
  "Acessórios",
  "Casa e decoração",
];
const regionDetails = [
  { code: "AO" as RegionCode, name: "Angola", city: "Luanda", currency: "Kz", prefix: "+244" },
  { code: "PT" as RegionCode, name: "Portugal", city: "Lisboa", currency: "€", prefix: "+351" },
  { code: "BR" as RegionCode, name: "Brasil", city: "São Paulo", currency: "R$", prefix: "+55" },
];

async function resizeAvatar(file: File): Promise<string> {
  const data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Não foi possível ler a imagem."));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onerror = () => reject(new Error("Imagem inválida."));
    image.onload = () => {
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 256 / Math.max(image.width, image.height));
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const context = canvas.getContext("2d");
      if (!context) {
        reject(new Error("Não foi possível preparar a imagem."));
        return;
      }
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    image.src = data;
  });
}

export function OnboardingPage() {
  const { user, status, completeOnboarding } = useAuth();
  const { setRegion } = useRegion();
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [region, setSelectedRegion] = useState<RegionCode>("AO");
  const [displayName, setDisplayName] = useState("");
  const [avatar, setAvatar] = useState("");
  const [phone, setPhone] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [category, setCategory] = useState("Moda");
  const [description, setDescription] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [slugAvailable, setSlugAvailable] = useState<boolean | null>(null);
  const [interests, setInterests] = useState<string[]>([]);
  const steps = user?.tipo === "vendedor" ? 4 : 3;
  useEffect(() => {
    if (status === "guest") window.location.replace("/entrar");
    if (user) {
      setSelectedRegion(user.regiao);
      setDisplayName(user.nome);
      setAvatar(user.avatar || "");
      setPhone(user.negocio?.telefone || "");
      setBusinessName(user.negocio?.nomeComercial || "");
      setCategory(user.negocio?.categoria || "Moda");
      setDescription(user.negocio?.descricao || "");
      setSlug(user.negocio?.slug || "");
      setInterests(user.interesses || []);
      setStep(Number(window.localStorage.getItem("demo:onboarding:" + user.id) || "1"));
    }
  }, [status, user]);
  useEffect(() => {
    if (user) window.localStorage.setItem("demo:onboarding:" + user.id, String(step));
  }, [step, user]);
  const generatedSlug = useMemo(() => demoAuth.slugify(businessName), [businessName]);
  useEffect(() => {
    if (!slugEdited) setSlug(generatedSlug);
  }, [generatedSlug, slugEdited]);
  useEffect(() => {
    if (user?.tipo !== "vendedor" || !slug) {
      setSlugAvailable(null);
      return;
    }
    setSlugAvailable(null);
    const timer = window.setTimeout(() => {
      setSlugAvailable(slug !== "atelier-mwana" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug));
    }, 500);
    return () => window.clearTimeout(timer);
  }, [slug, user?.tipo]);
  if (status === "loading" || !user)
    return (
      <div className="min-h-screen p-6">
        <div className="mx-auto max-w-xl animate-pulse rounded-3xl bg-card p-10">
          <div className="h-6 w-32 rounded bg-secondary" />
          <div className="mt-8 h-48 rounded-2xl bg-secondary" />
        </div>
      </div>
    );
  if (user.onboardingConcluido) {
    window.location.replace("/conta");
    return null;
  }
  const setPhoto = async (file?: File) => {
    if (!file) return;
    try {
      setAvatar(await resizeAvatar(file));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erro na imagem.");
    }
  };
  const next = () => {
    if (step === 2 && !displayName.trim()) {
      toast.error("Introduza o nome que pretende apresentar.");
      return;
    }
    if (user.tipo === "vendedor" && step === 3) {
      if (!businessName.trim() || !slug || slugAvailable !== true) {
        toast.error("Preencha o nome comercial e escolha um link disponível.");
        return;
      }
    }
    if (user.tipo === "comprador" && step === 3 && interests.length === 0) {
      toast.error("Escolha pelo menos um interesse.");
      return;
    }
    if (step < steps) {
      setStep(step + 1);
      return;
    }
    void finish();
  };
  const finish = async () => {
    setBusy(true);
    try {
      await completeOnboarding({
        regiao: region,
        nome: displayName.trim(),
        ...(avatar ? { avatar } : { avatar: undefined }),
        interesses: interests,
        ...(user.tipo === "vendedor"
          ? {
              negocio: {
                nomeComercial: businessName.trim(),
                categoria: category,
                descricao: description,
                slug,
                telefone: phone,
              },
            }
          : {}),
      });
      setRegion(region);
      toast("Conta pronta. Bem-vindo, " + displayName.split(" ")[0] + "!");
      window.location.assign("/conta");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível concluir a configuração.");
    } finally {
      setBusy(false);
    }
  };
  const title =
    user.tipo === "vendedor"
      ? ["Escolha a sua região", "O seu perfil", "O seu negócio", "Confirme os seus dados"][
          step - 1
        ]
      : ["Escolha a sua região", "O seu perfil", "Os seus interesses"][step - 1];
  const selectedRegion = regionDetails.find((r) => r.code === region) || regionDetails[0]!;
  const toggleInterest = (item: string) =>
    setInterests((current) =>
      current.includes(item) ? current.filter((v) => v !== item) : [...current, item],
    );
  return (
    <main className="onboarding-shell min-h-screen bg-background px-3 pb-28 pt-5 sm:px-6 sm:pb-10">
      <div className="mx-auto max-w-2xl">
        <header className="flex items-center justify-between">
          <a href="/">
            <Logo />
          </a>
          <DemoBadge />
        </header>
        <div className="mt-8 rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-9">
          <div className="mb-7">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Configuração inicial</span>
              <span>
                Passo {step} de {steps}
              </span>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-sage transition-all duration-300"
                style={{ width: (step / steps) * 100 + "%" }}
              />
            </div>
          </div>
          <div key={step} className="swap-in">
            <p className="text-xs font-semibold uppercase tracking-[.14em] text-sage-deep">
              Vamos preparar a sua conta
            </p>
            <h1 className="mt-3 font-display text-3xl font-semibold">{title}</h1>
            {step === 1 ? (
              <>
                <p className="mt-2 text-muted-foreground">
                  Escolha a região onde vai utilizar a plataforma.
                </p>
                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  {regionDetails.map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => setSelectedRegion(item.code)}
                      aria-pressed={region === item.code}
                      className={cn(
                        "relative rounded-2xl border p-4 text-left transition-colors",
                        region === item.code
                          ? "border-sage bg-sage-soft"
                          : "border-border hover:border-sage/60",
                      )}
                    >
                      <b className="block">{item.name}</b>
                      <span className="mt-1 block text-sm text-muted-foreground">{item.city}</span>
                      <span className="mt-3 inline-flex rounded-full bg-card px-2.5 py-1 text-xs font-semibold">
                        {item.currency}
                      </span>
                      {region === item.code ? (
                        <Check className="absolute right-3 top-3 size-4 text-sage" />
                      ) : null}
                    </button>
                  ))}
                </div>
              </>
            ) : step === 2 ? (
              <>
                <p className="mt-2 text-muted-foreground">
                  Como quer ser apresentado na plataforma?
                </p>
                <div className="mt-6 flex items-center gap-4">
                  <div className="relative">
                    <div className="flex size-20 items-center justify-center overflow-hidden rounded-full bg-sage-soft text-lg font-bold text-sage-deep">
                      {avatar ? (
                        <img
                          src={avatar}
                          alt="Pré-visualização do avatar"
                          className="size-full object-cover"
                        />
                      ) : (
                        displayName
                          .split(/\s+/)
                          .slice(0, 2)
                          .map((x) => x[0])
                          .join("")
                          .toUpperCase() || "?"
                      )}
                    </div>
                    <label className="absolute -bottom-1 -right-1 flex size-8 cursor-pointer items-center justify-center rounded-full border border-border bg-card">
                      <ImagePlus className="size-4" />
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => void setPhoto(e.target.files?.[0])}
                      />
                    </label>
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Fotografia de perfil</p>
                    <p className="text-xs text-muted-foreground">Opcional · máximo 256 px</p>
                    {avatar ? (
                      <button onClick={() => setAvatar("")} className="mt-1 text-xs text-sage-deep">
                        Remover fotografia
                      </button>
                    ) : null}
                  </div>
                </div>
                <div className="mt-6 space-y-2">
                  <Label htmlFor="display-name">Nome a apresentar</Label>
                  <Input
                    id="display-name"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="O seu nome"
                    className="h-12 rounded-xl bg-card text-base"
                  />
                </div>
                {user.tipo === "vendedor" ? (
                  <div className="mt-4 space-y-2">
                    <Label htmlFor="phone">Telemóvel (opcional)</Label>
                    <div className="flex gap-2">
                      <div className="flex h-12 items-center rounded-xl border border-border bg-secondary px-3 text-sm">
                        {selectedRegion.prefix}
                      </div>
                      <Input
                        id="phone"
                        value={phone.replace(/^\+\d+\s?/, "")}
                        onChange={(e) => setPhone(selectedRegion.prefix + " " + e.target.value)}
                        placeholder="923 000 000"
                        className="h-12 rounded-xl bg-card text-base"
                      />
                    </div>
                  </div>
                ) : null}
              </>
            ) : user.tipo === "vendedor" && step === 3 ? (
              <>
                <p className="mt-2 text-muted-foreground">
                  Estes dados vão aparecer na sua vitrine.
                </p>
                <div className="mt-6 space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="business-name">Nome comercial</Label>
                    <Input
                      id="business-name"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="Ex.: Atelier Mwana"
                      className="h-12 rounded-xl bg-card text-base"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Categoria</Label>
                    <div className="flex flex-wrap gap-2">
                      {categories.map((item) => (
                        <button
                          key={item}
                          type="button"
                          aria-pressed={category === item}
                          onClick={() => setCategory(item)}
                          className={cn(
                            "rounded-full border px-3.5 py-2 text-sm transition-colors",
                            category === item
                              ? "border-sage bg-sage-soft text-sage-deep"
                              : "border-border hover:border-sage/60",
                          )}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="description">Descrição curta</Label>
                      <span className="text-xs text-muted-foreground">
                        {description.length}/160
                      </span>
                    </div>
                    <Textarea
                      id="description"
                      value={description}
                      maxLength={160}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Conte brevemente o que torna o seu negócio especial."
                      className="min-h-24 rounded-xl bg-card"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="slug">Link exclusivo</Label>
                    <div className="flex items-center overflow-hidden rounded-xl border border-border bg-card">
                      <span className="whitespace-nowrap border-r border-border bg-secondary px-3 py-3 text-xs text-muted-foreground">
                        {site.storeUrlBase}/
                      </span>
                      <Input
                        id="slug"
                        value={slug}
                        onChange={(e) => {
                          setSlugEdited(true);
                          setSlug(demoAuth.slugify(e.target.value));
                        }}
                        className="h-12 rounded-none border-0 bg-transparent text-base focus-visible:ring-0"
                      />
                    </div>
                    {slug ? (
                      <p
                        className={cn(
                          "text-xs",
                          slugAvailable === true ? "text-sage-deep" : "text-destructive",
                        )}
                      >
                        {slugAvailable === true
                          ? "✓ Disponível"
                          : slugAvailable === false
                            ? "Já está em uso ou não é válido"
                            : "A verificar disponibilidade…"}
                      </p>
                    ) : null}
                  </div>
                </div>
                <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
                  <ProductImage
                    src={stores[0].cover}
                    alt="Capa de pré-visualização"
                    className="aspect-[16/7] rounded-none"
                  />
                  <div className="flex items-center gap-3 p-4">
                    <StoreAvatar
                      initials={
                        businessName
                          .split(/\s+/)
                          .slice(0, 2)
                          .map((x) => x[0])
                          .join("")
                          .toUpperCase() || "?"
                      }
                      tone={stores[0].tone}
                    />
                    <div className="min-w-0">
                      <b className="block truncate">{businessName || "Nome da sua loja"}</b>
                      <p className="text-xs text-muted-foreground">
                        {category} · {selectedRegion.city}
                      </p>
                    </div>
                  </div>
                  <p className="px-4 pb-4 text-sm text-muted-foreground">
                    {description || "A descrição da sua loja aparece aqui."}
                  </p>
                </div>
              </>
            ) : user.tipo === "comprador" ? (
              <>
                <p className="mt-2 text-muted-foreground">
                  Escolha pelo menos uma categoria para personalizar as sugestões de lojas.
                </p>
                <div className="mt-6 flex flex-wrap gap-2.5">
                  {categories.map((item) => (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={interests.includes(item)}
                      onClick={() => toggleInterest(item)}
                      className={cn(
                        "rounded-full border px-4 py-2.5 text-sm",
                        interests.includes(item)
                          ? "border-sage bg-sage-soft text-sage-deep"
                          : "border-border hover:border-sage/60",
                      )}
                    >
                      {interests.includes(item) ? "✓ " : ""}
                      {item}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <p className="mt-2 text-muted-foreground">Confirme os dados antes de começar.</p>
                <div className="mt-6 space-y-3">
                  {[
                    ["Região", selectedRegion.name],
                    ["Nome", displayName],
                    ["Telemóvel", phone || "Não indicado"],
                    ["Negócio", businessName],
                    ["Categoria", category],
                    ["Descrição", description || "—"],
                    ["Link", site.storeUrlBase + "/" + slug],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="flex items-start justify-between gap-3 border-b border-border py-3 text-sm"
                    >
                      <span className="text-muted-foreground">{label}</span>
                      <span className="max-w-[65%] text-right font-medium">
                        {value}
                        <button
                          className="ml-2 text-xs text-sage-deep"
                          onClick={() =>
                            setStep(
                              label === "Região"
                                ? 1
                                : label === "Nome" || label === "Telemóvel"
                                  ? 2
                                  : 3,
                            )
                          }
                        >
                          Editar
                        </button>
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
          <div className="mt-9 hidden items-center justify-between sm:flex">
            <Button variant="ghost" disabled={step === 1} onClick={() => setStep(step - 1)}>
              <ArrowLeft /> Voltar
            </Button>
            <Button size="lg" onClick={next} disabled={busy}>
              {busy ? "A guardar…" : step === steps ? "Concluir" : "Continuar"}
              <ArrowRight />
            </Button>
          </div>
        </div>
        <div className="mt-4 hidden text-center text-xs text-muted-foreground sm:block">
          Pode alterar estes dados mais tarde no seu perfil.
        </div>
      </div>
      <div className="glass fixed inset-x-3 bottom-3 z-30 flex items-center justify-between rounded-full p-2 shadow-float sm:hidden">
        <Button variant="ghost" disabled={step === 1 || busy} onClick={() => setStep(step - 1)}>
          <ArrowLeft /> Voltar
        </Button>
        <Button onClick={next} disabled={busy}>
          {busy ? "A guardar…" : step === steps ? "Concluir" : "Continuar"}
          <ArrowRight />
        </Button>
      </div>
    </main>
  );
}
