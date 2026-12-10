export interface DemoUser {
  name: string;
  email: string;
  role: "freelancer";
  isDemo: true;
}

export interface DemoSession {
  sessionId: string;
  startedAt: string;
  expiresAt: string;
  user: DemoUser;
}

const SESSION_KEY = "brieflens_demo_session";
const DEFAULT_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

let memorySession: DemoSession | null = null;

function isValidSession(candidate: DemoSession | null): DemoSession | null {
  if (!candidate?.sessionId || !candidate?.expiresAt || !candidate?.user) {
    return null;
  }
  if (Date.now() > new Date(candidate.expiresAt).getTime()) {
    return null;
  }
  return candidate;
}

export function startDemoSession(
  customUser?: Partial<DemoUser>,
  ttlMs: number = DEFAULT_TTL_MS
): DemoSession {
  const now = Date.now();
  const session: DemoSession = {
    sessionId: `demo-sess-${now}-${Math.random().toString(36).slice(2, 8)}`,
    startedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + ttlMs).toISOString(),
    user: {
      name: customUser?.name ?? "Demo User",
      email: customUser?.email ?? "demo@brieflens.com",
      role: "freelancer",
      isDemo: true,
    },
  };

  memorySession = session;

  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Fallback to memorySession if sessionStorage is unavailable
  }

  return session;
}

export function getDemoSession(): DemoSession | null {
  const validMemory = isValidSession(memorySession);
  if (validMemory) return validMemory;

  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as DemoSession;
    const valid = isValidSession(parsed);
    if (!valid) {
      clearDemoSession();
      return null;
    }

    memorySession = valid;
    return valid;
  } catch {
    return null;
  }
}

export function isDemoSessionActive(): boolean {
  return getDemoSession() !== null;
}

export function getDemoUser(): DemoUser {
  return (
    getDemoSession()?.user ?? {
      name: "Demo User",
      email: "demo@brieflens.com",
      role: "freelancer",
      isDemo: true,
    }
  );
}

export function clearDemoSession(): void {
  memorySession = null;
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}