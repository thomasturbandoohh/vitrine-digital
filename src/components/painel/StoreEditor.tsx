import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ExternalLink,
  GripVertical,
  ImagePlus,
  Laptop,
  Sparkles,
  Package,
  Clock3,
  Share2,
  Link2,
  Monitor,
  Smartphone,
  Store,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useMyStore } from "@/hooks/use-my-store";
import { demoStore, storeDays } from "@/lib/demo-store";
import type { DemoStorefront, StoreAccent, StoreSectionId } from "@/lib/demo-store";
import { StorefrontPage } from "@/components/storefront/StorefrontPage";
import { PainelLayout } from "@/components/painel/PainelLayout";
import { useRegion } from "@/hooks/use-region";
import { cn } from "@/lib/utils";
import { site } from "@/config/site";

type StorePatch = Partial<Omit<DemoStorefront, "aparencia" | "informacoes" | "seccoes">> & {
  aparencia?: Partial<DemoStorefront["aparencia"]>;
  informacoes?: Partial<Omit<DemoStorefront["informacoes"], "horario" | "redes">> & {
    horario?: Partial<DemoStorefront["informacoes"]["horario"]>;
    redes?: Partial<DemoStorefront["informacoes"]["redes"]>;
  };
  seccoes?: DemoStorefront["seccoes"];
};
type EditorTab = "identidade" | "aparencia" | "informacoes" | "seccoes" | "publicacao";
const tabs: Array<{ id: EditorTab; label: string }> = [
  { id: "identidade", label: "Identidade" },
  { id: "aparencia", label: "Aparência" },
  { id: "informacoes", label: "Informações" },
  { id: "seccoes", label: "Secções" },
  { id: "publicacao", label: "Publicação" },
];
const categories = [
  "Moda",
  "Tecnologia",
  "Beleza",
  "Alimentação",
  "Acessórios",
  "Casa e decoração",
];
const accentOptions: Array<{ id: StoreAccent; label: string; color: string }> = [
  { id: "salvia", label: "Sálvia", color: "oklch(0.53 0.045 146)" },
  { id: "oliva", label: "Oliva", color: "oklch(0.5 0.06 115)" },
  { id: "terracota", label: "Terracota", color: "oklch(0.58 0.11 45)" },
  { id: "areia", label: "Areia", color: "oklch(0.72 0.06 80)" },
  { id: "grafite", label: "Grafite", color: "oklch(0.3 0.008 60)" },
  { id: "vinho", label: "Vinho", color: "oklch(0.42 0.09 15)" },
];
const sectionNames: Record<StoreSectionId, string> = {
  destaques: "Destaques",
  produtos: "Todos os produtos",
  sobre: "Sobre a loja",
  horario: "Horário e localização",
  contactos: "Contactos e redes",
};
const sectionIcons: Record<StoreSectionId, typeof Store> = {
  destaques: Sparkles,
  produtos: Package,
  sobre: Store,
  horario: Clock3,
  contactos: Share2,
};

function SectionTitle({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6">
      <p className="text-xs font-semibold uppercase tracking-[.14em] text-sage-deep">{eyebrow}</p>
      <h2 className="mt-2 font-display text-2xl font-bold">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
    </div>
  );
}
function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <div className="space-y-2">
      <Label className="text-sm font-semibold">{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
function ChoiceTile({
  label,
  selected,
  onClick,
  children,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={cn(
        "relative flex min-h-24 flex-col items-start justify-between rounded-2xl border p-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        selected ? "border-sage bg-sage-soft" : "border-border bg-card hover:border-foreground/25",
      )}
    >
      {children}
      <span className="mt-3 text-xs font-semibold">{label}</span>
      {selected && <Check className="absolute right-2 top-2 size-4 text-sage-deep" />}
    </button>
  );
}
async function resizeImage(file: File, kind: "logo" | "cover"): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Escolha uma imagem PNG ou JPG.");
  if (file.size > 16 * 1024 * 1024)
    throw new Error("A imagem é demasiado grande. Escolha um ficheiro até 16 MB.");
  if (file.type !== "image/png" && file.type !== "image/jpeg")
    throw new Error("Escolha uma imagem PNG ou JPG.");
  const bitmap = await createImageBitmap(file);
  const target = kind === "logo" ? 256 : 1600;
  const width = kind === "logo" ? 256 : Math.min(target, bitmap.width);
  const height =
    kind === "logo" ? 256 : Math.max(1, Math.round(bitmap.height * (width / bitmap.width)));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Não foi possível processar esta imagem.");
  if (kind === "logo") {
    const side = Math.min(bitmap.width, bitmap.height);
    const sourceX = (bitmap.width - side) / 2;
    const sourceY = (bitmap.height - side) / 2;
    context.drawImage(bitmap, sourceX, sourceY, side, side, 0, 0, width, height);
  } else {
    context.drawImage(bitmap, 0, 0, width, height);
  }
  bitmap.close();
  return canvas.toDataURL(kind === "logo" ? "image/png" : "image/jpeg", 0.82);
}
function ImageDropzone({
  title,
  value,
  kind,
  onChange,
  onProcessingChange,
}: {
  title: string;
  value: string | undefined;
  kind: "logo" | "cover";
  onChange: (value?: string) => void;
  onProcessingChange?: (processing: boolean) => void;
}) {
  const [processing, setProcessing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const process = async (file?: File) => {
    if (!file) return;
    setProcessing(true);
    onProcessingChange?.(true);
    try {
      const image = await resizeImage(file, kind);
      onChange(image);
      toast(kind === "logo" ? "Logo actualizado" : "Capa actualizada");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível carregar a imagem.");
    } finally {
      setProcessing(false);
      onProcessingChange?.(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };
  return (
    <div className="space-y-2">
      <Label className="text-sm font-semibold">{title}</Label>
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          void process(event.dataTransfer.files[0]);
        }}
        className={cn(
          "relative overflow-hidden rounded-2xl border border-dashed bg-card transition-colors",
          dragging ? "border-sage bg-sage-soft" : "border-border",
          kind === "logo" ? "aspect-square max-w-44" : "aspect-[16/6]",
        )}
      >
        {value ? (
          <img src={value} alt={title} className="size-full object-cover" />
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex size-full flex-col items-center justify-center gap-2 p-3 text-center text-muted-foreground hover:text-foreground"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-sage-soft text-sage-deep">
              <ImagePlus className="size-5" />
            </span>
            <span className="text-xs font-semibold">
              {kind === "logo" ? "Carregar logo" : "Carregar capa"} · PNG ou JPG
            </span>
            <span className="text-[10px]">Arraste a imagem para aqui</span>
          </button>
        )}
        {value && (
          <div className="absolute inset-x-2 bottom-2 flex gap-2">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              className="flex-1 bg-card/90"
              onClick={() => inputRef.current?.click()}
            >
              Trocar
            </Button>
            <Button
              type="button"
              size="icon-sm"
              variant="secondary"
              className="bg-card/90"
              aria-label="Remover imagem"
              onClick={() => onChange(undefined)}
            >
              <Trash2 />
            </Button>
          </div>
        )}
        {processing && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/80 text-xs font-semibold">
            A processar…
          </div>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg"
        className="sr-only"
        onChange={(event) => void process(event.target.files?.[0])}
      />
    </div>
  );
}
function isValidSocialInput(value: string): boolean {
  const input = value.trim();
  if (!input) return true;
  if (/^@[a-z0-9._]{2,}$/i.test(input)) return true;
  try {
    const url = new URL(/^https?:\/\//i.test(input) ? input : "https://" + input);
    return Boolean(url.hostname.includes("."));
  } catch {
    return false;
  }
}
function normalizedSlug(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/--+/g, "-")
    .slice(0, 40);
}
function comparable(value: DemoStorefront): string {
  const { atualizadaEm: _updated, publicadaEm: _published, estado: _state, ...rest } = value;
  return JSON.stringify(rest);
}

export function StoreEditor() {
  const {
    draft: loadedDraft,
    published,
    loading,
    error,
    saveDraft,
    publish,
    unpublish,
    discard,
  } = useMyStore();
  const { region } = useRegion();
  const [draft, setDraft] = useState<DemoStorefront | null>(null);
  const [activeTab, setActiveTab] = useState<EditorTab>(() => {
    if (typeof window === "undefined") return "identidade";
    const tab = new URLSearchParams(window.location.search).get("tab");
    return tabs.some((item) => item.id === tab) ? (tab as EditorTab) : "identidade";
  });
  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">("desktop");
  const [mobilePreview, setMobilePreview] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "error">("saved");
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [processingImage, setProcessingImage] = useState(false);
  const [publishMissing, setPublishMissing] = useState<string[]>([]);
  const [slugStatus, setSlugStatus] = useState<
    "idle" | "checking" | "available" | "used" | "invalid"
  >("idle");
  const [slugSuggestions, setSlugSuggestions] = useState<string[]>([]);
  const revision = useRef(0);

  useEffect(() => {
    if (!processingImage) return;
    const warnBeforeLeaving = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warnBeforeLeaving);
    return () => window.removeEventListener("beforeunload", warnBeforeLeaving);
  }, [processingImage]);

  useEffect(() => {
    if (loadedDraft && !draft) setDraft(loadedDraft);
  }, [loadedDraft, draft]);

  const update = (patch: StorePatch) => {
    revision.current += 1;
    setDraft((current) =>
      current
        ? {
            ...current,
            ...patch,
            aparencia: { ...current.aparencia, ...(patch.aparencia || {}) },
            informacoes: {
              ...current.informacoes,
              ...(patch.informacoes || {}),
              horario: { ...current.informacoes.horario, ...(patch.informacoes?.horario || {}) },
              redes: { ...current.informacoes.redes, ...(patch.informacoes?.redes || {}) },
            },
            seccoes: patch.seccoes || current.seccoes,
            atualizadaEm: new Date().toISOString(),
          }
        : current,
    );
    setDirty(true);
    setPublishMissing([]);
  };

  useEffect(() => {
    if (!draft || !dirty) return;
    const token = revision.current;
    setSaveStatus("saving");
    const timer = window.setTimeout(() => {
      void saveDraft(draft)
        .then(() => {
          if (revision.current === token) {
            setDirty(false);
            setSaveStatus("saved");
          }
        })
        .catch((reason: unknown) => {
          setSaveStatus("error");
          toast.error(
            reason instanceof Error ? reason.message : "Não foi possível guardar o rascunho.",
          );
        });
    }, 800);
    return () => window.clearTimeout(timer);
  }, [draft, dirty, saveDraft]);

  useEffect(() => {
    if (!draft) return;
    if (!/^[a-z0-9-]{3,40}$/.test(draft.slug)) {
      setSlugStatus("invalid");
      setSlugSuggestions([]);
      return;
    }
    setSlugStatus("checking");
    let active = true;
    const timer = window.setTimeout(() => {
      void demoStore
        .checkSlugAvailability(draft.slug)
        .then((result) => {
          if (!active) return;
          setSlugStatus(result.available ? "available" : "used");
          setSlugSuggestions(result.suggestions);
        })
        .catch(() => {
          if (active) setSlugStatus("idle");
        });
    }, 500);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [draft?.slug]);

  const publishNow = async () => {
    if (!draft) return;
    const missing = [
      !draft.nomeComercial.trim() ? "nome comercial" : "",
      !draft.categoria.trim() ? "categoria" : "",
      !draft.descricaoCurta.trim() ? "descrição curta" : "",
    ].filter(Boolean);
    if (missing.length) {
      setPublishMissing(missing);
      setActiveTab("identidade");
      toast.error("Complete antes de publicar: " + missing.join(", ") + ".");
      return;
    }
    setPublishMissing([]);
    setBusy(true);
    try {
      await demoStore.saveDraft(draft);
      const result = await publish();
      setDraft(result.draft);
      setDirty(false);
      setSaveStatus("saved");
      toast.success("A sua vitrine está online");
    } catch (reason) {
      toast.error(
        reason instanceof Error ? reason.message : "Não foi possível publicar a vitrine.",
      );
    } finally {
      setBusy(false);
    }
  };
  const unpublishNow = async () => {
    setBusy(true);
    try {
      const result = await unpublish();
      setDraft(result.draft);
      setDirty(false);
      toast("Vitrine despublicada", {
        description: "A página deixa de estar visível para os compradores.",
      });
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Não foi possível despublicar.");
    } finally {
      setBusy(false);
    }
  };
  const discardChanges = async () => {
    setBusy(true);
    try {
      const result = await discard();
      setDraft(result.draft);
      setDirty(false);
      setSaveStatus("saved");
      toast("Alterações descartadas");
    } catch (reason) {
      toast.error(
        reason instanceof Error ? reason.message : "Não foi possível descartar as alterações.",
      );
    } finally {
      setBusy(false);
    }
  };
  const copyLink = async () => {
    if (!draft) return;
    try {
      await navigator.clipboard.writeText(window.location.origin + "/loja/" + draft.slug);
      toast("Link copiado");
    } catch {
      toast.error("Não foi possível copiar o link.");
    }
  };

  const pendingPublishedChanges = Boolean(
    published && draft && comparable(published) !== comparable(draft),
  );
  const payments =
    region === "AO"
      ? ["Multicaixa Express", "Transferência bancária", "Numerário"]
      : region === "PT"
        ? ["MB Way", "Transferência bancária", "Numerário"]
        : ["Pix", "Transferência bancária", "Dinheiro"];
  const deliveryOptions: Array<{
    value: DemoStorefront["informacoes"]["entregas"][number];
    label: string;
  }> = [
    { value: "entrega-local", label: "Entrega local" },
    { value: "levantamento", label: "Levantamento na loja" },
    { value: "envio-nacional", label: "Envio nacional" },
  ];

  if (loading || !draft) {
    return (
      <PainelLayout currentPage="vitrine">
        <div className="animate-pulse space-y-5">
          <div className="h-14 rounded-2xl bg-secondary" />
          <div className="h-[38rem] rounded-3xl bg-secondary" />
        </div>
      </PainelLayout>
    );
  }
  if (error) {
    return (
      <PainelLayout currentPage="vitrine">
        <div className="rounded-3xl border border-border bg-card p-8 text-center">
          <h1 className="font-display text-2xl font-bold">A vitrine não está disponível</h1>
          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
        </div>
      </PainelLayout>
    );
  }

  return (
    <PainelLayout currentPage="vitrine">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.14em] text-sage-deep">
            Personalização
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold">A sua vitrine</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Edite a identidade da sua loja e acompanhe a pré-visualização em tempo real.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-2 text-xs font-medium text-muted-foreground">
          <span
            className={cn(
              "size-2 rounded-full",
              saveStatus === "saved"
                ? "bg-sage"
                : saveStatus === "saving"
                  ? "bg-amber-500"
                  : "bg-destructive",
            )}
          />
          {saveStatus === "saved"
            ? "Rascunho guardado"
            : saveStatus === "saving"
              ? "A guardar…"
              : "Erro ao guardar"}
        </span>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[420px_minmax(0,1fr)]">
        <section className="min-w-0 rounded-3xl border border-border bg-card p-4 shadow-soft sm:p-5">
          <div
            role="tablist"
            aria-label="Secções do editor"
            className="mb-5 flex gap-1 overflow-x-auto rounded-full bg-secondary p-1"
          >
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "shrink-0 rounded-full px-3 py-2 text-xs font-semibold transition-all",
                  activeTab === tab.id
                    ? "bg-card text-foreground shadow-soft"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {publishMissing.length > 0 && (
            <div role="alert" className="mb-5 rounded-2xl border border-sand-deep bg-sand/60 p-4">
              <p className="text-sm font-semibold">Antes de publicar, complete estes campos:</p>
              <ul className="mt-2 space-y-1">
                {publishMissing.map((field) => (
                  <li key={field} className="text-sm text-muted-foreground">
                    • {field}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => setActiveTab("identidade")}
                className="mt-3 text-xs font-semibold text-sage-deep underline underline-offset-4"
              >
                Editar identidade da vitrine
              </button>
            </div>
          )}

          {activeTab === "identidade" && (
            <div className="swap-in space-y-6">
              <SectionTitle
                eyebrow="01 · Identidade"
                title="Apresente a sua loja"
                description="Use imagens claras e um texto curto para que os compradores reconheçam o seu negócio."
              />
              <div className="grid gap-5 sm:grid-cols-[180px_1fr]">
                <ImageDropzone
                  title="Logo"
                  kind="logo"
                  value={draft.logo}
                  onChange={(value) => update({ logo: value })}
                />
                <div className="space-y-2">
                  <ImageDropzone
                    title="Capa da vitrine"
                    kind="cover"
                    value={draft.capa}
                    onChange={(value) => update({ capa: value })}
                  />
                  <div className="space-y-2">
                    <Label className="text-xs">Ajustar enquadramento</Label>
                    <Slider
                      value={[draft.capaPosicao]}
                      min={0}
                      max={100}
                      step={1}
                      onValueChange={(value) => update({ capaPosicao: value[0] ?? 50 })}
                    />
                    <div className="flex justify-between text-[10px] text-muted-foreground">
                      <span>Topo</span>
                      <span>Centro</span>
                      <span>Base</span>
                    </div>
                  </div>
                </div>
              </div>
              <Field label="Nome comercial">
                <Input
                  value={draft.nomeComercial}
                  maxLength={80}
                  onChange={(event) => update({ nomeComercial: event.target.value })}
                  placeholder="Ex.: Atelier Mwana"
                />
              </Field>
              <Field label="Categoria">
                <div
                  role="radiogroup"
                  aria-label="Categoria da loja"
                  className="flex flex-wrap gap-2"
                >
                  {categories.map((category) => (
                    <button
                      type="button"
                      role="radio"
                      aria-checked={draft.categoria === category}
                      key={category}
                      onClick={() => update({ categoria: category })}
                      className={cn(
                        "rounded-full border px-3 py-2 text-xs font-medium",
                        draft.categoria === category
                          ? "border-sage bg-sage-soft text-sage-deep"
                          : "border-border hover:bg-secondary",
                      )}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </Field>
              <Field
                label="Descrição curta"
                hint={
                  draft.descricaoCurta.length +
                  "/160 caracteres · Aparece junto ao nome da sua loja."
                }
              >
                <Textarea
                  value={draft.descricaoCurta}
                  maxLength={160}
                  rows={3}
                  onChange={(event) => update({ descricaoCurta: event.target.value })}
                  placeholder="Conte, numa frase, o que torna a sua loja especial."
                  className="min-h-24 rounded-xl"
                />
              </Field>
              <Field label="Sobre a loja" hint={draft.sobre.length + "/600 caracteres"}>
                <Textarea
                  value={draft.sobre}
                  maxLength={600}
                  rows={5}
                  onChange={(event) => update({ sobre: event.target.value })}
                  placeholder="Apresente a história, os valores ou os materiais da sua loja."
                  className="min-h-32 rounded-xl"
                />
              </Field>
            </div>
          )}

          {activeTab === "aparencia" && (
            <div className="swap-in space-y-6">
              <SectionTitle
                eyebrow="02 · Aparência"
                title="Dê personalidade à vitrine"
                description="As escolhas abaixo afectam apenas a página pública da loja, não o painel da plataforma."
              />
              <Field label="Cor de destaque">
                <div
                  role="radiogroup"
                  aria-label="Cor de destaque"
                  className="grid grid-cols-3 gap-3"
                >
                  {accentOptions.map((option) => (
                    <button
                      type="button"
                      role="radio"
                      aria-checked={draft.aparencia.corDestaque === option.id}
                      key={option.id}
                      onClick={() => update({ aparencia: { corDestaque: option.id } })}
                      className="flex flex-col items-center gap-2 rounded-xl p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span
                        className={cn(
                          "flex size-11 items-center justify-center rounded-full border-2",
                          draft.aparencia.corDestaque === option.id
                            ? "border-foreground"
                            : "border-transparent",
                        )}
                        style={{ backgroundColor: option.color }}
                      >
                        {draft.aparencia.corDestaque === option.id && (
                          <Check className="size-4 text-white" />
                        )}
                      </span>
                      <span className="text-xs font-medium">{option.label}</span>
                    </button>
                  ))}
                </div>
              </Field>
              <Field label="Estilo da capa">
                <div role="radiogroup" className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "larga", label: "Larga" },
                      { id: "compacta", label: "Compacta" },
                      { id: "sem-capa", label: "Sem capa" },
                    ] as const
                  ).map((item) => (
                    <ChoiceTile
                      key={item.id}
                      label={item.label}
                      selected={draft.aparencia.estiloCapa === item.id}
                      onClick={() => update({ aparencia: { estiloCapa: item.id } })}
                    >
                      <div className="w-full space-y-1">
                        <div
                          className={cn(
                            "rounded-md bg-sand",
                            item.id === "larga" ? "h-10" : item.id === "compacta" ? "h-6" : "h-2",
                          )}
                        />
                        <div className="mx-auto h-2 w-1/2 rounded-full bg-foreground/15" />
                      </div>
                    </ChoiceTile>
                  ))}
                </div>
              </Field>
              <Field label="Disposição dos produtos">
                <div role="radiogroup" className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "grelha", label: "Grelha", cols: 3 },
                      { id: "grelha-grande", label: "Grelha grande", cols: 2 },
                      { id: "lista", label: "Lista editorial", cols: 1 },
                    ] as const
                  ).map((item) => (
                    <ChoiceTile
                      key={item.id}
                      label={item.label}
                      selected={draft.aparencia.layoutProdutos === item.id}
                      onClick={() => update({ aparencia: { layoutProdutos: item.id } })}
                    >
                      <div
                        className="grid w-full gap-1"
                        style={{ gridTemplateColumns: "repeat(" + item.cols + ", minmax(0,1fr))" }}
                      >
                        {Array.from({ length: item.cols === 1 ? 2 : item.cols * 2 }).map((_, i) => (
                          <span
                            key={i}
                            className={cn(
                              "rounded-sm bg-sand",
                              item.cols === 1 ? "h-5" : "aspect-square",
                            )}
                          />
                        ))}
                      </div>
                    </ChoiceTile>
                  ))}
                </div>
              </Field>
              <Field label="Fundo da página">
                <div role="radiogroup" className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "off-white", label: "Off-white", color: "oklch(0.981 0.003 85)" },
                      { id: "branco", label: "Branco", color: "#ffffff" },
                      { id: "areia", label: "Areia", color: "oklch(0.948 0.026 92)" },
                    ] as const
                  ).map((item) => (
                    <ChoiceTile
                      key={item.id}
                      label={item.label}
                      selected={draft.aparencia.fundo === item.id}
                      onClick={() => update({ aparencia: { fundo: item.id } })}
                    >
                      <span
                        className="h-12 w-full rounded-lg border border-border"
                        style={{ backgroundColor: item.color }}
                      />
                    </ChoiceTile>
                  ))}
                </div>
              </Field>
              <Field label="Cantos dos cartões">
                <div role="radiogroup" className="grid grid-cols-2 gap-2">
                  <ChoiceTile
                    label="Suaves"
                    selected={draft.aparencia.cantos === "suaves"}
                    onClick={() => update({ aparencia: { cantos: "suaves" } })}
                  >
                    <span className="size-12 rounded-2xl border-2 border-sage bg-sage-soft" />
                  </ChoiceTile>
                  <ChoiceTile
                    label="Discretos"
                    selected={draft.aparencia.cantos === "discretos"}
                    onClick={() => update({ aparencia: { cantos: "discretos" } })}
                  >
                    <span className="size-12 rounded-md border-2 border-sage bg-sage-soft" />
                  </ChoiceTile>
                </div>
              </Field>
            </div>
          )}

          {activeTab === "informacoes" && (
            <div className="swap-in space-y-6">
              <SectionTitle
                eyebrow="03 · Informações"
                title="Ajude os clientes a encontrar a loja"
                description="Indique onde está, quando está aberta e como os compradores podem receber as encomendas."
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Cidade">
                  <Input
                    value={draft.informacoes.cidade}
                    onChange={(event) => update({ informacoes: { cidade: event.target.value } })}
                    placeholder="Luanda"
                  />
                </Field>
                <Field label="Bairro (opcional)">
                  <Input
                    value={draft.informacoes.bairro || ""}
                    onChange={(event) => update({ informacoes: { bairro: event.target.value } })}
                    placeholder="Maianga"
                  />
                </Field>
              </div>
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold">Horário de funcionamento</h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const monday = draft.informacoes.horario.segunda;
                      update({
                        informacoes: {
                          horario: {
                            segunda: { ...monday },
                            terca: { ...monday },
                            quarta: { ...monday },
                            quinta: { ...monday },
                            sexta: { ...monday },
                          },
                        },
                      });
                      toast("Horário aplicado aos dias úteis");
                    }}
                  >
                    Aplicar aos dias úteis
                  </Button>
                </div>
                <div className="mt-3 space-y-2">
                  {storeDays.map((day) => {
                    const hours = draft.informacoes.horario[day.key];
                    return (
                      <div
                        key={day.key}
                        className="grid grid-cols-[1fr_auto_auto] items-center gap-2 rounded-xl bg-secondary/60 p-3"
                      >
                        <span className="text-xs font-medium">{day.label}</span>
                        <Switch
                          checked={hours.aberto}
                          onCheckedChange={(checked) =>
                            update({
                              informacoes: {
                                horario: { [day.key]: { ...hours, aberto: checked } },
                              },
                            })
                          }
                          aria-label={day.label + " aberto"}
                        />
                        <div className="flex items-center gap-1">
                          {hours.aberto ? (
                            <>
                              <Input
                                type="time"
                                aria-label={day.label + " abertura"}
                                value={hours.abertura}
                                onChange={(event) =>
                                  update({
                                    informacoes: {
                                      horario: {
                                        [day.key]: { ...hours, abertura: event.target.value },
                                      },
                                    },
                                  })
                                }
                                className="h-8 w-[88px] px-2 text-xs"
                              />
                              <span className="text-xs text-muted-foreground">—</span>
                              <Input
                                type="time"
                                aria-label={day.label + " fecho"}
                                value={hours.fecho}
                                onChange={(event) =>
                                  update({
                                    informacoes: {
                                      horario: {
                                        [day.key]: { ...hours, fecho: event.target.value },
                                      },
                                    },
                                  })
                                }
                                className="h-8 w-[88px] px-2 text-xs"
                              />
                            </>
                          ) : (
                            <span className="w-[188px] text-right text-xs text-muted-foreground">
                              Fechado
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <Field label="Formas de entrega">
                <div className="flex flex-wrap gap-2">
                  {deliveryOptions.map((item) => {
                    const active = draft.informacoes.entregas.includes(item.value);
                    return (
                      <button
                        type="button"
                        key={item.value}
                        aria-pressed={active}
                        onClick={() =>
                          update({
                            informacoes: {
                              entregas: active
                                ? draft.informacoes.entregas.filter((value) => value !== item.value)
                                : [...draft.informacoes.entregas, item.value],
                            },
                          })
                        }
                        className={cn(
                          "rounded-full border px-3 py-2 text-xs font-medium",
                          active
                            ? "border-sage bg-sage-soft text-sage-deep"
                            : "border-border hover:bg-secondary",
                        )}
                      >
                        {active && <Check className="mr-1 inline size-3" />}
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </Field>
              <Field label="Pagamentos aceites">
                <div className="flex flex-wrap gap-2">
                  {payments.map((item) => (
                    <span key={item} className="rounded-full bg-secondary px-3 py-2 text-xs">
                      {item}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  Os pagamentos são combinados directamente com o comprador através do chat.
                </p>
              </Field>
              <div className="space-y-4">
                <h3 className="text-sm font-semibold">Redes sociais e site</h3>
                <Field label="Instagram">
                  <Input
                    value={draft.informacoes.redes.instagram || ""}
                    onChange={(event) =>
                      update({ informacoes: { redes: { instagram: event.target.value } } })
                    }
                    onBlur={(event) => {
                      if (!isValidSocialInput(event.target.value)) {
                        toast.error("Introduza um endereço ou @utilizador válido para Instagram.");
                      }
                    }}
                    placeholder="@utilizador ou URL"
                  />
                </Field>
                <Field label="Facebook">
                  <Input
                    value={draft.informacoes.redes.facebook || ""}
                    onChange={(event) =>
                      update({ informacoes: { redes: { facebook: event.target.value } } })
                    }
                    onBlur={(event) => {
                      if (!isValidSocialInput(event.target.value)) {
                        toast.error("Introduza um endereço ou @utilizador válido para Facebook.");
                      }
                    }}
                    placeholder="https://facebook.com/..."
                  />
                </Field>
                <Field label="TikTok">
                  <Input
                    value={draft.informacoes.redes.tiktok || ""}
                    onChange={(event) =>
                      update({ informacoes: { redes: { tiktok: event.target.value } } })
                    }
                    onBlur={(event) => {
                      if (!isValidSocialInput(event.target.value)) {
                        toast.error("Introduza um endereço ou @utilizador válido para TikTok.");
                      }
                    }}
                    placeholder="@utilizador ou URL"
                  />
                </Field>
                <Field label="Site">
                  <Input
                    value={draft.informacoes.redes.site || ""}
                    onChange={(event) =>
                      update({ informacoes: { redes: { site: event.target.value } } })
                    }
                    onBlur={(event) => {
                      if (!isValidSocialInput(event.target.value)) {
                        toast.error("Introduza um endereço ou @utilizador válido para Site.");
                      }
                    }}
                    placeholder="https://..."
                  />
                </Field>
              </div>
            </div>
          )}

          {activeTab === "seccoes" && (
            <div className="swap-in space-y-6">
              <SectionTitle
                eyebrow="04 · Secções"
                title="Organize a página pública"
                description="Escolha o que aparece e ajuste a ordem pela qual os compradores encontram cada informação."
              />
              <div className="space-y-2">
                {draft.seccoes.map((section, index) => {
                  const SectionIcon = sectionIcons[section.id];
                  return (
                    <div
                      key={section.id}
                      className="flex items-center gap-2 rounded-2xl border border-border bg-card p-3"
                    >
                      <GripVertical
                        className="size-4 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <span className="flex size-8 items-center justify-center rounded-lg bg-secondary">
                        <SectionIcon className="size-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1 text-sm font-medium">
                        {sectionNames[section.id]}
                      </span>
                      <div className="flex gap-1">
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          aria-label={"Subir " + sectionNames[section.id]}
                          disabled={index === 0}
                          onClick={() => {
                            const next = [...draft.seccoes];
                            [next[index - 1], next[index]] = [next[index]!, next[index - 1]!];
                            update({ seccoes: next });
                          }}
                        >
                          <ArrowUp />
                        </Button>
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          aria-label={"Descer " + sectionNames[section.id]}
                          disabled={index === draft.seccoes.length - 1}
                          onClick={() => {
                            const next = [...draft.seccoes];
                            [next[index + 1], next[index]] = [next[index]!, next[index + 1]!];
                            update({ seccoes: next });
                          }}
                        >
                          <ArrowDown />
                        </Button>
                      </div>
                      <Switch
                        checked={section.visivel}
                        onCheckedChange={(checked) =>
                          update({
                            seccoes: draft.seccoes.map((item) =>
                              item.id === section.id ? { ...item, visivel: checked } : item,
                            ),
                          })
                        }
                        aria-label={"Mostrar " + sectionNames[section.id]}
                      />
                    </div>
                  );
                })}
              </div>
              <Field
                label="Mensagem de boas-vindas"
                hint={(draft.mensagemBoasVindas || "").length + "/120 caracteres"}
              >
                <Input
                  maxLength={120}
                  value={draft.mensagemBoasVindas || ""}
                  onChange={(event) => update({ mensagemBoasVindas: event.target.value })}
                  placeholder="Bem-vindo à nossa loja."
                />
              </Field>
            </div>
          )}

          {activeTab === "publicacao" && (
            <div className="swap-in space-y-6">
              <SectionTitle
                eyebrow="05 · Publicação"
                title="O seu endereço exclusivo"
                description="Escolha um link simples para partilhar a vitrine com os seus clientes."
              />
              <Field label="Link exclusivo">
                <div className="flex items-center overflow-hidden rounded-xl border border-input bg-background focus-within:ring-2 focus-within:ring-ring">
                  <span className="whitespace-nowrap bg-secondary px-3 py-3 text-xs text-muted-foreground">
                    {site.storeUrlBase}/loja/
                  </span>
                  <input
                    value={draft.slug}
                    maxLength={40}
                    onChange={(event) => update({ slug: normalizedSlug(event.target.value) })}
                    aria-label="Endereço exclusivo da vitrine"
                    className="h-11 min-w-0 flex-1 bg-transparent px-3 text-sm outline-none"
                  />
                </div>
                <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                  {slugStatus === "checking" && (
                    <span className="text-muted-foreground">A verificar disponibilidade…</span>
                  )}
                  {slugStatus === "available" && (
                    <span className="font-medium text-sage-deep">✓ Disponível</span>
                  )}
                  {slugStatus === "used" && (
                    <span className="font-medium text-destructive">Já está em uso</span>
                  )}
                  {slugStatus === "invalid" && (
                    <span className="text-destructive">
                      Use 3–40 caracteres, letras minúsculas, números e hífenes.
                    </span>
                  )}
                  {slugStatus === "idle" && (
                    <span className="text-muted-foreground">O endereço deve ser único.</span>
                  )}
                  <span className="text-muted-foreground">{draft.slug.length}/40</span>
                </div>
                {slugSuggestions.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {slugSuggestions.map((suggestion) => (
                      <button
                        type="button"
                        key={suggestion}
                        onClick={() => update({ slug: suggestion })}
                        className="rounded-full bg-secondary px-3 py-1.5 text-xs hover:bg-sage-soft"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}
              </Field>
              <Button variant="outline" onClick={() => void copyLink()}>
                <Link2 /> Copiar link
              </Button>
              <section className="rounded-2xl border border-border bg-secondary/50 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-sage-deep">
                      Estado da vitrine
                    </p>
                    <h3 className="mt-2 font-display text-xl font-bold">
                      {published ? "A sua vitrine está online" : "Ainda em rascunho"}
                    </h3>
                  </div>
                  <span
                    className={
                      published
                        ? "rounded-full bg-sage-soft px-3 py-1.5 text-xs font-semibold text-sage-deep"
                        : "rounded-full bg-sand px-3 py-1.5 text-xs font-semibold"
                    }
                  >
                    {published ? "Publicada" : "Rascunho"}
                  </span>
                </div>
                {published ? (
                  <>
                    <p className="mt-3 text-sm text-muted-foreground">
                      Publicada em{" "}
                      {published.publicadaEm
                        ? new Intl.DateTimeFormat("pt-PT", { dateStyle: "long" }).format(
                            new Date(published.publicadaEm),
                          )
                        : "data não disponível"}
                      .
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Button
                        onClick={() =>
                          window.open("/loja/" + draft.slug, "_blank", "noopener,noreferrer")
                        }
                      >
                        <ExternalLink /> Ver vitrine pública
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" disabled={busy}>
                            Despublicar
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="rounded-3xl">
                          <AlertDialogHeader>
                            <AlertDialogTitle>Despublicar a vitrine?</AlertDialogTitle>
                            <AlertDialogDescription>
                              A vitrine deixa de estar visível para os compradores. Pode voltar a
                              publicá-la mais tarde.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => void unpublishNow()}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Despublicar
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="mt-3 text-sm text-muted-foreground">
                      A sua vitrine ainda não está visível para os compradores. Complete os campos
                      obrigatórios para publicar.
                    </p>
                    <Button
                      className="mt-4 w-full"
                      size="xl"
                      disabled={busy || slugStatus !== "available"}
                      onClick={() => void publishNow()}
                    >
                      {busy ? "A publicar…" : "Publicar vitrine"}
                    </Button>
                  </>
                )}
              </section>
              {published && (
                <div className="flex items-start gap-3 rounded-2xl bg-sage-soft p-4 text-sm text-sage-deep">
                  <Check className="mt-0.5 size-5 shrink-0" />
                  <div>
                    <b>A sua vitrine está online.</b>
                    <p className="mt-1 text-xs">
                      O link já pode ser partilhado com os compradores.
                    </p>
                    <button
                      onClick={() => void copyLink()}
                      className="mt-2 text-xs font-semibold underline"
                    >
                      Copiar endereço público
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        <section className="hidden min-w-0 rounded-3xl bg-sand p-4 xl:sticky xl:top-20 xl:block">
          <div className="mb-4 flex items-center justify-between gap-3">
            <span className="text-sm font-semibold">Pré-visualização ao vivo</span>
            <div className="flex rounded-full bg-card/80 p-1">
              <button
                type="button"
                aria-pressed={previewMode === "desktop"}
                onClick={() => setPreviewMode("desktop")}
                className={cn(
                  "rounded-full px-3 py-2 text-xs",
                  previewMode === "desktop" ? "bg-card shadow-soft" : "text-muted-foreground",
                )}
              >
                <Monitor className="mr-1 inline size-3.5" /> Computador
              </button>
              <button
                type="button"
                aria-pressed={previewMode === "mobile"}
                onClick={() => setPreviewMode("mobile")}
                className={cn(
                  "rounded-full px-3 py-2 text-xs",
                  previewMode === "mobile" ? "bg-card shadow-soft" : "text-muted-foreground",
                )}
              >
                <Smartphone className="mr-1 inline size-3.5" /> Telemóvel
              </button>
            </div>
          </div>
          <div
            className={cn(
              "mx-auto overflow-hidden rounded-3xl border border-border bg-background shadow-float transition-all",
              previewMode === "mobile" ? "max-w-[390px]" : "w-full",
            )}
          >
            <div
              className={cn(
                "max-h-[calc(100vh-190px)] overflow-y-auto",
                previewMode === "mobile" && "min-h-[650px]",
              )}
            >
              <StorefrontPage store={draft} preview />
            </div>
          </div>
        </section>
      </div>

      {pendingPublishedChanges && (
        <div className="glass fixed inset-x-3 bottom-[5.5rem] z-30 mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 rounded-2xl p-3 shadow-float lg:bottom-5">
          <span className="text-sm font-semibold">Alterações por publicar</span>
          <div className="flex flex-wrap gap-2">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button size="sm" variant="ghost" disabled={busy}>
                  Descartar alterações
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="rounded-3xl">
                <AlertDialogHeader>
                  <AlertDialogTitle>Descartar alterações?</AlertDialogTitle>
                  <AlertDialogDescription>
                    O rascunho será substituído pela versão que está actualmente publicada.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Continuar a editar</AlertDialogCancel>
                  <AlertDialogAction onClick={() => void discardChanges()}>
                    Descartar alterações
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <Button
              size="sm"
              disabled={busy || dirty || slugStatus === "used" || slugStatus === "invalid"}
              onClick={() => void publishNow()}
            >
              {busy ? "A publicar…" : "Publicar alterações"}
            </Button>
          </div>
        </div>
      )}

      <Button
        className="glass fixed bottom-[5.5rem] right-4 z-30 rounded-full border border-border shadow-float xl:hidden"
        variant="outline"
        onClick={() => setMobilePreview(true)}
      >
        <Laptop className="size-4" /> Pré-visualizar
      </Button>
      <Sheet open={mobilePreview} onOpenChange={setMobilePreview}>
        <SheetContent side="bottom" className="h-[100dvh] max-h-[100dvh] rounded-t-3xl p-0">
          <SheetHeader className="flex-row items-center justify-between border-b border-border px-5 py-4 pr-14">
            <div>
              <SheetTitle>Pré-visualização</SheetTitle>
              <SheetDescription>Assim é como a sua vitrine será apresentada.</SheetDescription>
            </div>
            <Button size="sm" variant="outline" onClick={() => setMobilePreview(false)}>
              <X /> Fechar
            </Button>
          </SheetHeader>
          <div className="h-[calc(100dvh-88px)] overflow-y-auto">
            <StorefrontPage store={draft} preview />
          </div>
        </SheetContent>
      </Sheet>
    </PainelLayout>
  );
}
