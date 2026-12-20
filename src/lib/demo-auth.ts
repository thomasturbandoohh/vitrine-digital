export type AccountType = "comprador" | "vendedor";
export type RegionCode = "AO" | "PT" | "BR";

export type DemoBusiness = {
  nomeComercial: string;
  categoria: string;
  descricao: string;
  slug: string;
  telefone?: string;
};

export type DemoUser = {
  id: string;
  tipo: AccountType;
  nome: string;
  email: string;
  regiao: RegionCode;
  avatar?: string;
  criadoEm: string;
  onboardingConcluido: boolean;
  negocio?: DemoBusiness;
  interesses: string[];
  emailVerificado: boolean;
};

type StoredUser = DemoUser & { passwordHash: string };

// Profile updates may intentionally clear the locally stored avatar.
type ProfileUpdate = Omit<
  Partial<Omit<DemoUser, "id" | "email" | "criadoEm" | "emailVerificado">>,
  "avatar"
> & {
  avatar?: string | undefined;
};

const USERS_KEY = "demo:users";
const SESSION_KEY = "demo:session";
const PENDING_EMAIL_KEY = "demo:pending-email";
const PENDING_PURPOSE_KEY = "demo:pending-purpose";
const RESET_VERIFIED_KEY = "demo:reset-verified";
const ONBOARDING_KEY = "demo:onboarding";

const wait = () =>
  new Promise<void>((resolve) => window.setTimeout(resolve, 650 + Math.floor(Math.random() * 250)));

function storage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
function readJson<T>(key: string, fallback: T): T {
  try {
    const value = storage()?.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}
function writeJson(key: string, value: unknown): void {
  storage()?.setItem(key, JSON.stringify(value));
}
function publicUser(user: StoredUser): DemoUser {
  const { passwordHash: _passwordHash, ...safe } = user;
  return safe;
}
async function hashPassword(password: string): Promise<string> {
  if (!globalThis.crypto?.subtle)
    throw new Error("Este navegador não permite criar palavras-passe de demonstração.");
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(password));
  return Array.from(new Uint8Array(digest))
    .map((value) => value.toString(16).padStart(2, "0"))
    .join("");
}
function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
}
async function ensureDemoUsers(): Promise<StoredUser[]> {
  const users = readJson<StoredUser[]>(USERS_KEY, []);
  if (users.length) return users;
  const passwordHash = await hashPassword("demo1234");
  const now = new Date().toISOString();
  const seeded: StoredUser[] = [
    {
      id: "demo-buyer",
      tipo: "comprador",
      nome: "Comprador Demo",
      email: "comprador@demo.app",
      regiao: "AO",
      criadoEm: now,
      onboardingConcluido: true,
      interesses: ["Moda", "Tecnologia", "Beleza"],
      emailVerificado: true,
      passwordHash,
    },
    {
      id: "demo-seller",
      tipo: "vendedor",
      nome: "Vendedor Demo",
      email: "vendedor@demo.app",
      regiao: "AO",
      criadoEm: now,
      onboardingConcluido: true,
      interesses: [],
      emailVerificado: true,
      negocio: {
        nomeComercial: "Atelier Mwana",
        categoria: "Moda",
        descricao: "Peças em linho e algodão, feitas em pequenas séries.",
        slug: "atelier-mwana",
        telefone: "+244 923 000 000",
      },
      passwordHash,
    },
  ];
  writeJson(USERS_KEY, seeded);
  return seeded;
}
function saveUsers(users: StoredUser[]): void {
  writeJson(USERS_KEY, users);
}

function applyProfilePatch(user: StoredUser, patch: ProfileUpdate, complete = false): StoredUser {
  const { avatar, ...fields } = patch;
  const next: StoredUser = { ...user, ...fields };
  if ("avatar" in patch) {
    if (avatar === undefined) delete next.avatar;
    else next.avatar = avatar;
  }
  if (complete) next.onboardingConcluido = true;
  return next;
}
function currentUser(users: StoredUser[]): StoredUser | null {
  const session = readJson<{ userId: string } | null>(SESSION_KEY, null);
  return session ? (users.find((user) => user.id === session.userId) ?? null) : null;
}

export const demoAuth = {
  async signUp(input: {
    tipo: AccountType;
    nome: string;
    email: string;
    password: string;
  }): Promise<DemoUser> {
    await wait();
    const users = await ensureDemoUsers();
    const email = input.email.trim().toLowerCase();
    if (users.some((user) => user.email === email))
      throw new Error("Já existe uma conta com este e-mail.");
    const user: StoredUser = {
      id: "demo-" + crypto.randomUUID(),
      tipo: input.tipo,
      nome: input.nome.trim(),
      email,
      regiao: "AO",
      criadoEm: new Date().toISOString(),
      onboardingConcluido: false,
      interesses: [],
      emailVerificado: false,
      ...(input.tipo === "vendedor"
        ? { negocio: { nomeComercial: "", categoria: "Moda", descricao: "", slug: "" } }
        : {}),
      passwordHash: await hashPassword(input.password),
    };
    saveUsers([...users, user]);
    storage()?.setItem(PENDING_EMAIL_KEY, email);
    storage()?.setItem(PENDING_PURPOSE_KEY, "signup");
    storage()?.removeItem(RESET_VERIFIED_KEY);
    return publicUser(user);
  },

  async signIn(emailInput: string, password: string): Promise<DemoUser> {
    await wait();
    const users = await ensureDemoUsers();
    const email = emailInput.trim().toLowerCase();
    const hash = await hashPassword(password);
    const user = users.find(
      (item) => item.email === email && item.passwordHash === hash && item.emailVerificado,
    );
    if (!user) throw new Error("E-mail ou senha incorretos.");
    writeJson(SESSION_KEY, { userId: user.id, createdAt: Date.now() });
    return publicUser(user);
  },

  async signInWithGoogleDemo(email: string): Promise<DemoUser> {
    await wait();
    const users = await ensureDemoUsers();
    const user = users.find((item) => item.email === email && item.emailVerificado);
    if (!user) throw new Error("Não foi possível iniciar esta sessão de demonstração.");
    writeJson(SESSION_KEY, { userId: user.id, createdAt: Date.now(), provider: "google-demo" });
    return publicUser(user);
  },

  async signOut(): Promise<void> {
    await wait();
    storage()?.removeItem(SESSION_KEY);
  },

  async getSession(): Promise<DemoUser | null> {
    await wait();
    const user = currentUser(await ensureDemoUsers());
    return user ? publicUser(user) : null;
  },

  async requestPasswordReset(emailInput: string): Promise<void> {
    await wait();
    storage()?.setItem(PENDING_EMAIL_KEY, emailInput.trim().toLowerCase());
    storage()?.setItem(PENDING_PURPOSE_KEY, "reset");
    storage()?.removeItem(RESET_VERIFIED_KEY);
  },

  async resendVerificationCode(emailInput: string): Promise<void> {
    await wait();
    const email = emailInput.trim().toLowerCase();
    if (storage()?.getItem(PENDING_EMAIL_KEY) === email)
      storage()?.setItem(PENDING_PURPOSE_KEY, "signup");
  },

  async verifyCode(emailInput: string, code: string): Promise<DemoUser | null> {
    await wait();
    if (code !== "123456") throw new Error("O código introduzido não está correcto.");
    const local = storage();
    const email = emailInput.trim().toLowerCase();
    const pendingEmail = local?.getItem(PENDING_EMAIL_KEY) ?? "";
    const purpose = local?.getItem(PENDING_PURPOSE_KEY);
    if (pendingEmail !== email)
      throw new Error("Este código já não é válido. Peça um novo código.");

    if (purpose === "signup") {
      const users = await ensureDemoUsers();
      const index = users.findIndex((user) => user.email === email);
      if (index < 0) throw new Error("Não foi possível localizar a conta de demonstração.");
      const updated = { ...users[index]!, emailVerificado: true };
      users[index] = updated;
      saveUsers(users);
      writeJson(SESSION_KEY, { userId: updated.id, createdAt: Date.now() });
      local?.removeItem(PENDING_PURPOSE_KEY);
      local?.removeItem(PENDING_EMAIL_KEY);
      return publicUser(updated);
    }
    if (purpose === "reset") {
      local?.setItem(RESET_VERIFIED_KEY, email);
      return null;
    }
    throw new Error("Este código já não é válido. Peça um novo código.");
  },

  async resetPassword(emailInput: string, password: string): Promise<boolean> {
    await wait();
    const local = storage();
    const email = emailInput.trim().toLowerCase();
    if (local?.getItem(RESET_VERIFIED_KEY) !== email)
      throw new Error("Confirme primeiro o código de demonstração.");
    const users = await ensureDemoUsers();
    const hash = await hashPassword(password);
    const index = users.findIndex((user) => user.email === email);
    if (index >= 0) {
      users[index] = { ...users[index]!, passwordHash: hash };
      saveUsers(users);
    }
    local?.removeItem(RESET_VERIFIED_KEY);
    local?.removeItem(PENDING_EMAIL_KEY);
    local?.removeItem(PENDING_PURPOSE_KEY);
    return index >= 0;
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await wait();
    const users = await ensureDemoUsers();
    const current = currentUser(users);
    if (!current || current.passwordHash !== (await hashPassword(currentPassword)))
      throw new Error("A senha actual está incorrecta.");
    const hash = await hashPassword(newPassword);
    saveUsers(
      users.map((user) => (user.id === current.id ? { ...user, passwordHash: hash } : user)),
    );
  },

  async updateProfile(patch: ProfileUpdate): Promise<DemoUser> {
    await wait();
    const users = await ensureDemoUsers();
    const current = currentUser(users);
    if (!current) throw new Error("A sessão terminou. Entre novamente.");
    const updated = users.map((user) =>
      user.id === current.id ? applyProfilePatch(user, patch) : user,
    );
    saveUsers(updated);
    const next = updated.find((user) => user.id === current.id);
    if (!next) throw new Error("Não foi possível guardar o perfil.");
    return publicUser(next);
  },

  async completeOnboarding(patch: ProfileUpdate): Promise<DemoUser> {
    await wait();
    const users = await ensureDemoUsers();
    const current = currentUser(users);
    if (!current) throw new Error("A sessão terminou. Entre novamente.");
    const updated = users.map((user) =>
      user.id === current.id ? applyProfilePatch(user, patch, true) : user,
    );
    saveUsers(updated);
    const next = updated.find((user) => user.id === current.id);
    if (!next) throw new Error("Não foi possível concluir a configuração.");
    storage()?.removeItem(ONBOARDING_KEY + ":" + current.id);
    return publicUser(next);
  },

  async deleteAccount(): Promise<void> {
    await wait();
    const users = await ensureDemoUsers();
    const current = currentUser(users);
    if (!current) return;
    saveUsers(users.filter((user) => user.id !== current.id));
    storage()?.removeItem(SESSION_KEY);
    storage()?.removeItem(ONBOARDING_KEY + ":" + current.id);
  },

  slugify,
};
