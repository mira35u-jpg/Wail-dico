import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';

type Language = 'fr' | 'ar' | 'en';
type PortfolioCategory =
  | 'food'
  | 'perfumes'
  | 'pharma'
  | 'automotive'
  | 'facades'
  | 'exhibitions';
type ShapeStyle = 'arch' | 'custom-bottle' | 'classic' | 'stepped';

interface LocalizedPortfolioFields {
  title: string;
  categoryLabel: string;
  summary: string;
  dimensions: string;
  material: string;
  highlights: string[];
}

interface StoredPortfolioRecord {
  id: string;
  brandLabel: string;
  category: PortfolioCategory;
  shelvesCount: number;
  maxLoadKg: number;
  shapeStyle: ShapeStyle;
  accentColor: string;
  imageSrc: string;
  locales: Record<Language, LocalizedPortfolioFields>;
}

interface StoredPortfolioVideo {
  id: string;
  videoSrc: string;
  posterSrc?: string;
  locales: Record<
    Language,
    {
      title: string;
      categoryLabel: string;
      summary: string;
      highlights: string[];
    }
  >;
}

interface ContactOverrides {
  brandName?: string;
  whatsappDisplay?: string;
  whatsappRaw?: string;
  phoneDisplay?: string;
  phoneHref?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  instagramHandle?: string;
  tiktokUrl?: string;
  tiktokHandle?: string;
  mapsUrl?: string;
  locationCoords?: { lat: number; lng: number };
  locationLabels?: Partial<Record<Language, string>>;
  logoSrc?: string;
  heroSrc?: string;
}

interface SiteOverrides {
  contact: ContactOverrides;
  hoursBody: Partial<Record<Language, string>>;
  hero: Partial<Record<Language, { kicker?: string; title?: string; subtitle?: string }>>;
  customItems: StoredPortfolioRecord[];
  editedItems: Record<string, StoredPortfolioRecord>;
  deletedItemIds: string[];
  customVideos: StoredPortfolioVideo[];
  deletedVideoIds: string[];
}

interface PersistedStore {
  adminPasswordHash: string | null;
  overrides: SiteOverrides;
}

const DEFAULT_ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'waildico58@gmail.com')
  .trim()
  .toLowerCase();
const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

const DATA_DIR = path.resolve(process.cwd(), 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const STORE_PATH = path.resolve(DATA_DIR, 'site-data.json');
const ANALYTICS_PATH = path.resolve(DATA_DIR, 'analytics.json');

type TrackedPage = 'home' | 'works' | 'process' | 'faq' | 'contact';
type DeviceType = 'mobile' | 'desktop' | 'tablet';

interface DailyBucket {
  views: number;
  uniqueHashes: string[];
  pages: Record<TrackedPage, number>;
  langs: Record<Language, number>;
  devices: Record<DeviceType, number>;
}

interface AnalyticsStore {
  totalViews: number;
  knownVisitorHashes: string[];
  daily: Record<string, DailyBucket>;
  hourlyToday: {
    date: string;
    hours: number[];
  };
  pageTotals: Record<TrackedPage, number>;
  langTotals: Record<Language, number>;
  deviceTotals: Record<DeviceType, number>;
}

const VALID_TRACKED_PAGES: TrackedPage[] = ['home', 'works', 'process', 'faq', 'contact'];
const activeVisitorSessions = new Map<string, number>();
const analyticsRateWindow: Record<string, { count: number; resetAt: number }> = {};

function getAlgiersDateParts(date = new Date()): { dateStr: string; hour: number } {
  const dateStr = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Algiers',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
  const hourStr = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Algiers',
    hour: '2-digit',
    hour12: false,
  }).format(date);
  const hourNum = Math.max(0, Math.min(23, Number.parseInt(hourStr, 10) || 0));
  return { dateStr, hour: hourNum };
}

function createEmptyAnalyticsStore(): AnalyticsStore {
  const { dateStr } = getAlgiersDateParts();
  return {
    totalViews: 0,
    knownVisitorHashes: [],
    daily: {},
    hourlyToday: {
      date: dateStr,
      hours: Array.from({ length: 24 }, () => 0),
    },
    pageTotals: { home: 0, works: 0, process: 0, faq: 0, contact: 0 },
    langTotals: { ar: 0, fr: 0, en: 0 },
    deviceTotals: { mobile: 0, desktop: 0, tablet: 0 },
  };
}

function readAnalyticsStore(): AnalyticsStore {
  ensureDirs();
  if (!fs.existsSync(ANALYTICS_PATH)) {
    const initial = createEmptyAnalyticsStore();
    fs.writeFileSync(ANALYTICS_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(ANALYTICS_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<AnalyticsStore>;
    const base = createEmptyAnalyticsStore();
    return {
      totalViews: typeof parsed.totalViews === 'number' ? parsed.totalViews : 0,
      knownVisitorHashes: Array.isArray(parsed.knownVisitorHashes)
        ? parsed.knownVisitorHashes.slice(-50000)
        : [],
      daily: parsed.daily && typeof parsed.daily === 'object' ? parsed.daily : {},
      hourlyToday:
        parsed.hourlyToday &&
        typeof parsed.hourlyToday.date === 'string' &&
        Array.isArray(parsed.hourlyToday.hours) &&
        parsed.hourlyToday.hours.length === 24
          ? parsed.hourlyToday
          : base.hourlyToday,
      pageTotals: { ...base.pageTotals, ...(parsed.pageTotals ?? {}) },
      langTotals: { ...base.langTotals, ...(parsed.langTotals ?? {}) },
      deviceTotals: { ...base.deviceTotals, ...(parsed.deviceTotals ?? {}) },
    };
  } catch {
    return createEmptyAnalyticsStore();
  }
}

function writeAnalyticsStore(store: AnalyticsStore): void {
  ensureDirs();
  const tmpPath = `${ANALYTICS_PATH}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store), 'utf8');
  fs.renameSync(tmpPath, ANALYTICS_PATH);
}

function detectDevice(userAgent: string): DeviceType {
  const ua = userAgent.toLowerCase();
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(ua)) {
    return 'tablet';
  }
  if (/mobile|iphone|ipod|android|blackberry|iemobile|opera mini/i.test(ua)) {
    return 'mobile';
  }
  return 'desktop';
}

function checkAnalyticsRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = analyticsRateWindow[ip];
  if (!entry || entry.resetAt < now) {
    analyticsRateWindow[ip] = { count: 1, resetAt: now + 60_000 };
    return true;
  }
  entry.count += 1;
  return entry.count <= 90;
}

const DEFAULT_OVERRIDES: SiteOverrides = {
  contact: {},
  hoursBody: {},
  hero: {},
  customItems: [],
  editedItems: {},
  deletedItemIds: [],
  customVideos: [],
  deletedVideoIds: [],
};

function ensureDirs(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function readStore(): PersistedStore {
  ensureDirs();
  if (!fs.existsSync(STORE_PATH)) {
    const initial: PersistedStore = {
      adminPasswordHash: null,
      overrides: structuredClone(DEFAULT_OVERRIDES),
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }

  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PersistedStore>;
    return {
      adminPasswordHash:
        typeof parsed.adminPasswordHash === 'string' ? parsed.adminPasswordHash : null,
      overrides: {
        contact: parsed.overrides?.contact ?? {},
        hoursBody: parsed.overrides?.hoursBody ?? {},
        hero: parsed.overrides?.hero ?? {},
        customItems: Array.isArray(parsed.overrides?.customItems)
          ? parsed.overrides.customItems
          : [],
        editedItems:
          parsed.overrides?.editedItems && typeof parsed.overrides.editedItems === 'object'
            ? parsed.overrides.editedItems
            : {},
        deletedItemIds: Array.isArray(parsed.overrides?.deletedItemIds)
          ? parsed.overrides.deletedItemIds
          : [],
        customVideos: Array.isArray(parsed.overrides?.customVideos)
          ? parsed.overrides.customVideos
          : [],
        deletedVideoIds: Array.isArray(parsed.overrides?.deletedVideoIds)
          ? parsed.overrides.deletedVideoIds
          : [],
      },
    };
  } catch {
    return {
      adminPasswordHash: null,
      overrides: structuredClone(DEFAULT_OVERRIDES),
    };
  }
}

function writeStore(store: PersistedStore): void {
  ensureDirs();
  const tmpPath = `${STORE_PATH}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyScryptPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, hexHash] = parts;
  if (!salt || !hexHash) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(hexHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function verifyEnvPassword(input: string, envPass: string): boolean {
  const a = Buffer.from(input, 'utf8');
  const b = Buffer.from(envPass, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function createToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      email,
      exp: Date.now() + TOKEN_TTL_MS,
      nonce: crypto.randomBytes(8).toString('hex'),
    }),
    'utf8',
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): { email: string } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8'),
    ) as { email?: string; exp?: number };
    if (
      typeof decoded.email !== 'string' ||
      decoded.email.toLowerCase() !== DEFAULT_ADMIN_EMAIL ||
      typeof decoded.exp !== 'number' ||
      decoded.exp < Date.now()
    ) {
      return null;
    }
    return { email: decoded.email };
  } catch {
    return null;
  }
}

// Simple in-memory rate limiter for auth endpoints
const authAttempts: Record<string, { count: number; resetAt: number }> = {};

function checkAuthRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = authAttempts[ip];
  if (!entry || entry.resetAt < now) {
    authAttempts[ip] = { count: 1, resetAt: now + 60_000 };
    return true;
  }
  entry.count += 1;
  return entry.count <= 20;
}

function sanitizeSafeUrl(value: unknown, allowRelative = false): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (allowRelative && trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function cleanText(value: unknown, maxLen = 500): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

const VALID_CATEGORIES = new Set<PortfolioCategory>([
  'food',
  'perfumes',
  'pharma',
  'automotive',
  'facades',
  'exhibitions',
]);
const VALID_SHAPES = new Set<ShapeStyle>([
  'arch',
  'custom-bottle',
  'classic',
  'stepped',
]);

function normalizePortfolioPayload(
  body: Record<string, unknown>,
  forcedId?: string,
): StoredPortfolioRecord | null {
  const imageSrc = sanitizeSafeUrl(body.imageSrc, true);
  if (!imageSrc) return null;

  const category = VALID_CATEGORIES.has(body.category as PortfolioCategory)
    ? (body.category as PortfolioCategory)
    : 'facades';
  const shapeStyle = VALID_SHAPES.has(body.shapeStyle as ShapeStyle)
    ? (body.shapeStyle as ShapeStyle)
    : 'classic';

  const brandLabel = cleanText(body.brandLabel, 80) || 'WAIL DICO';
  const shelvesRaw = Number(body.shelvesCount);
  const shelvesCount = Number.isFinite(shelvesRaw)
    ? Math.max(1, Math.min(12, Math.round(shelvesRaw)))
    : 4;
  const loadRaw = Number(body.maxLoadKg);
  const maxLoadKg = Number.isFinite(loadRaw)
    ? Math.max(5, Math.min(500, Math.round(loadRaw)))
    : 50;

  const accentRaw = cleanText(body.accentColor, 20);
  const accentColor = /^#[0-9a-fA-F]{3,8}$/.test(accentRaw) ? accentRaw : '#DC2626';

  const rawLocales =
    body.locales && typeof body.locales === 'object'
      ? (body.locales as Partial<Record<Language, Partial<LocalizedPortfolioFields>>>)
      : {};

  const fallbackTitle =
    cleanText(rawLocales.ar?.title, 180) ||
    cleanText(rawLocales.fr?.title, 180) ||
    cleanText(rawLocales.en?.title, 180) ||
    cleanText(body.title, 180);

  if (!fallbackTitle) return null;

  const fallbackSummary =
    cleanText(rawLocales.ar?.summary, 1200) ||
    cleanText(rawLocales.fr?.summary, 1200) ||
    cleanText(rawLocales.en?.summary, 1200) ||
    cleanText(body.summary, 1200) ||
    fallbackTitle;

  const fallbackDimensions =
    cleanText(rawLocales.ar?.dimensions, 80) ||
    cleanText(rawLocales.fr?.dimensions, 80) ||
    cleanText(rawLocales.en?.dimensions, 80) ||
    cleanText(body.dimensions, 80) ||
    '60 × 40 × 180 cm';

  const fallbackMaterial =
    cleanText(rawLocales.ar?.material, 240) ||
    cleanText(rawLocales.fr?.material, 240) ||
    cleanText(rawLocales.en?.material, 240) ||
    cleanText(body.material, 240) ||
    'Forex PVC + UV Print';

  const defaultCatLabels: Record<Language, Record<PortfolioCategory, string>> = {
    fr: {
      food: 'Alimentation & Confiserie',
      perfumes: 'Parfums, Détergents & Soin',
      pharma: 'Pharmacie & Parapharmacie',
      automotive: 'Auto, Sprays & Lubrifiants',
      facades: 'Magasins, Façades & Mural 3D',
      exhibitions: 'Stands, Foires & Événements',
    },
    ar: {
      food: 'مواد غذائية وحلويات',
      perfumes: 'عطور ومنظفات وعناية',
      pharma: 'صيدليات وشبه صيدلية',
      automotive: 'السيارات، البخاخات والزيوت',
      facades: 'واجهات المحلات، المدارس والجداريات 3D',
      exhibitions: 'المعارض والفعاليات',
    },
    en: {
      food: 'Food & Confectionery',
      perfumes: 'Perfumes, Care & Detergents',
      pharma: 'Pharmacy & Parapharmacy',
      automotive: 'Auto, Sprays & Lubricants',
      facades: 'Storefronts, Academies & 3D Murals',
      exhibitions: 'Trade Shows & Event Booths',
    },
  };

  const buildLocale = (lang: Language): LocalizedPortfolioFields => {
    const loc = rawLocales[lang] ?? {};
    const highlightsArr = Array.isArray(loc.highlights)
      ? loc.highlights.map((h) => cleanText(h, 240)).filter(Boolean).slice(0, 8)
      : Array.isArray(body.highlights)
        ? body.highlights.map((h) => cleanText(h, 240)).filter(Boolean).slice(0, 8)
        : [];
    return {
      title: cleanText(loc.title, 180) || fallbackTitle,
      categoryLabel:
        cleanText(loc.categoryLabel, 100) || defaultCatLabels[lang][category],
      summary: cleanText(loc.summary, 1200) || fallbackSummary,
      dimensions: cleanText(loc.dimensions, 80) || fallbackDimensions,
      material: cleanText(loc.material, 240) || fallbackMaterial,
      highlights: highlightsArr.length > 0 ? highlightsArr : [fallbackMaterial],
    };
  };

  const id =
    forcedId ||
    cleanText(body.id, 80).replace(/[^a-zA-Z0-9_-]/g, '') ||
    `custom-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;

  return {
    id,
    brandLabel,
    category,
    shelvesCount,
    maxLoadKg,
    shapeStyle,
    accentColor,
    imageSrc,
    locales: {
      fr: buildLocale('fr'),
      ar: buildLocale('ar'),
      en: buildLocale('en'),
    },
  };
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  const token = header.slice(7).trim();
  const verified = verifyToken(token);
  if (!verified) {
    res.status(401).json({ error: 'Invalid or expired session' });
    return;
  }
  next();
}

function tryDeleteLocalUpload(imageSrc: string, overrides: SiteOverrides): void {
  if (!imageSrc.startsWith('/uploads/')) return;
  const stillReferenced =
    overrides.customItems.some((i) => i.imageSrc === imageSrc) ||
    Object.values(overrides.editedItems).some((i) => i.imageSrc === imageSrc) ||
    overrides.contact.logoSrc === imageSrc ||
    overrides.contact.heroSrc === imageSrc;
  if (stillReferenced) return;

  const filename = path.basename(imageSrc);
  const resolved = path.resolve(UPLOADS_DIR, filename);
  if (resolved.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(resolved)) {
    try {
      fs.unlinkSync(resolved);
    } catch {
      // Ignore cleanup failure
    }
  }
}

async function startServer(): Promise<void> {
  ensureDirs();
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '10mb' }));

  // Serve uploaded photos
  app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '7d' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/analytics/visit', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkAnalyticsRateLimit(ip)) {
      res.status(429).json({ ok: false });
      return;
    }

    const ua = cleanText(req.headers['user-agent'], 300);
    // Skip headless health probes / obvious bots
    if (/bot|crawler|spider|curl|wget/i.test(ua)) {
      res.json({ ok: true, ignored: true });
      return;
    }

    const rawPage = cleanText(req.body?.page, 30) as TrackedPage;
    const page: TrackedPage = VALID_TRACKED_PAGES.includes(rawPage) ? rawPage : 'home';

    const rawLang = cleanText(req.body?.lang, 10) as Language;
    const lang: Language =
      rawLang === 'ar' || rawLang === 'fr' || rawLang === 'en' ? rawLang : 'fr';

    const rawVid = cleanText(req.body?.visitorId, 80).replace(/[^a-zA-Z0-9_-]/g, '');
    const visitorSeed = rawVid.length >= 8 ? rawVid : `${ip}|${ua}`;
    const visitorHash = crypto
      .createHmac('sha256', SESSION_SECRET)
      .update(visitorSeed)
      .digest('hex')
      .slice(0, 24);

    const device = detectDevice(ua);
    const { dateStr, hour } = getAlgiersDateParts();
    const now = Date.now();

    // Update live 5-minute active sessions map
    activeVisitorSessions.set(visitorHash, now);
    for (const [k, seenAt] of activeVisitorSessions.entries()) {
      if (now - seenAt > 5 * 60_000) {
        activeVisitorSessions.delete(k);
      }
    }

    const store = readAnalyticsStore();
    store.totalViews += 1;
    if (!store.knownVisitorHashes.includes(visitorHash)) {
      store.knownVisitorHashes.push(visitorHash);
      if (store.knownVisitorHashes.length > 50000) {
        store.knownVisitorHashes = store.knownVisitorHashes.slice(-50000);
      }
    }

    if (store.hourlyToday.date !== dateStr) {
      store.hourlyToday = {
        date: dateStr,
        hours: Array.from({ length: 24 }, () => 0),
      };
    }
    store.hourlyToday.hours[hour] = (store.hourlyToday.hours[hour] || 0) + 1;

    if (!store.daily[dateStr]) {
      store.daily[dateStr] = {
        views: 0,
        uniqueHashes: [],
        pages: { home: 0, works: 0, process: 0, faq: 0, contact: 0 },
        langs: { ar: 0, fr: 0, en: 0 },
        devices: { mobile: 0, desktop: 0, tablet: 0 },
      };
    }

    const dayBucket = store.daily[dateStr];
    dayBucket.views += 1;
    if (!dayBucket.uniqueHashes.includes(visitorHash)) {
      dayBucket.uniqueHashes.push(visitorHash);
    }
    dayBucket.pages[page] = (dayBucket.pages[page] || 0) + 1;
    dayBucket.langs[lang] = (dayBucket.langs[lang] || 0) + 1;
    dayBucket.devices[device] = (dayBucket.devices[device] || 0) + 1;

    store.pageTotals[page] = (store.pageTotals[page] || 0) + 1;
    store.langTotals[lang] = (store.langTotals[lang] || 0) + 1;
    store.deviceTotals[device] = (store.deviceTotals[device] || 0) + 1;

    // Retain up to last 90 days cleanly
    const sortedDays = Object.keys(store.daily).sort();
    if (sortedDays.length > 90) {
      for (const oldDay of sortedDays.slice(0, sortedDays.length - 90)) {
        delete store.daily[oldDay];
      }
    }

    writeAnalyticsStore(store);
    res.json({ ok: true });
  });

  app.get('/api/site-data', (_req: Request, res: Response) => {
    const store = readStore();
    res.json({ overrides: store.overrides });
  });

  app.get('/api/admin/status', (_req: Request, res: Response) => {
    const envPass = process.env.ADMIN_PASSWORD?.trim();
    const store = readStore();
    res.json({
      envPasswordActive: Boolean(envPass),
      setupRequired: !envPass && !store.adminPasswordHash,
    });
  });

  app.post('/api/admin/setup', (req: Request, res: Response) => {
    if (!checkAuthRateLimit(req.ip || 'unknown')) {
      res.status(429).json({ error: 'Too many attempts. Try again shortly.' });
      return;
    }

    const envPass = process.env.ADMIN_PASSWORD?.trim();
    const store = readStore();
    if (envPass || store.adminPasswordHash) {
      res.status(409).json({ error: 'Admin password is already configured.' });
      return;
    }

    const email = cleanText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (email !== DEFAULT_ADMIN_EMAIL) {
      res.status(403).json({ error: 'Invalid admin email address.' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res
        .status(400)
        .json({ error: 'Password must be between 6 and 128 characters.' });
      return;
    }

    store.adminPasswordHash = hashPassword(password);
    writeStore(store);

    const token = createToken(DEFAULT_ADMIN_EMAIL);
    res.json({ token, email: DEFAULT_ADMIN_EMAIL });
  });

  app.post('/api/admin/login', (req: Request, res: Response) => {
    if (!checkAuthRateLimit(req.ip || 'unknown')) {
      res.status(429).json({ error: 'Too many login attempts. Wait a minute.' });
      return;
    }

    const email = cleanText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (email !== DEFAULT_ADMIN_EMAIL || !password) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const envPass = process.env.ADMIN_PASSWORD?.trim();
    const store = readStore();

    if (envPass) {
      if (!verifyEnvPassword(password, envPass)) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }
    } else if (store.adminPasswordHash) {
      if (!verifyScryptPassword(password, store.adminPasswordHash)) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }
    } else {
      res.status(400).json({ error: 'Admin password has not been claimed yet.' });
      return;
    }

    const token = createToken(DEFAULT_ADMIN_EMAIL);
    res.json({ token, email: DEFAULT_ADMIN_EMAIL });
  });

  app.get('/api/admin/verify', requireAdmin, (_req: Request, res: Response) => {
    res.json({ ok: true, email: DEFAULT_ADMIN_EMAIL });
  });

  app.post('/api/admin/change-password', requireAdmin, (req: Request, res: Response) => {
    const envPass = process.env.ADMIN_PASSWORD?.trim();
    if (envPass) {
      res.status(400).json({
        error: 'Password is managed by server environment secret ADMIN_PASSWORD.',
      });
      return;
    }
    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword =
      typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    const store = readStore();

    if (
      !store.adminPasswordHash ||
      !verifyScryptPassword(currentPassword, store.adminPasswordHash)
    ) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }
    if (newPassword.length < 6 || newPassword.length > 128) {
      res
        .status(400)
        .json({ error: 'New password must be between 6 and 128 characters.' });
      return;
    }
    store.adminPasswordHash = hashPassword(newPassword);
    writeStore(store);
    res.json({ ok: true });
  });

  app.post('/api/admin/upload', requireAdmin, (req: Request, res: Response) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = /^data:(image\/(?:jpeg|jpg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/.exec(
      dataUrl,
    );
    if (!match) {
      res.status(400).json({ error: 'Unsupported or invalid image file.' });
      return;
    }

    const mime = match[1];
    const base64Body = match[2];
    const buffer = Buffer.from(base64Body, 'base64');
    if (buffer.length === 0 || buffer.length > 6 * 1024 * 1024) {
      res.status(400).json({ error: 'Image size must be under 6 MB.' });
      return;
    }

    const extMap: Record<string, string> = {
      'image/jpeg': '.jpg',
      'image/jpg': '.jpg',
      'image/png': '.png',
      'image/webp': '.webp',
      'image/gif': '.gif',
    };
    const ext = extMap[mime] || '.jpg';
    const filename = `wail_${Date.now()}_${crypto.randomBytes(6).toString('hex')}${ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, filename);

    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload path.' });
      return;
    }

    fs.writeFileSync(targetPath, buffer);
    res.json({ url: `/uploads/${filename}` });
  });

  app.put('/api/admin/contact', requireAdmin, (req: Request, res: Response) => {
    const store = readStore();
    const rawContact =
      req.body?.contact && typeof req.body.contact === 'object'
        ? (req.body.contact as Record<string, unknown>)
        : {};

    const nextContact: ContactOverrides = {};
    const brandName = cleanText(rawContact.brandName, 80);
    if (brandName) nextContact.brandName = brandName;

    const whatsappDisplay = cleanText(rawContact.whatsappDisplay, 40);
    if (whatsappDisplay) nextContact.whatsappDisplay = whatsappDisplay;

    const whatsappRaw = cleanText(rawContact.whatsappRaw, 30).replace(/\D/g, '');
    if (whatsappRaw) nextContact.whatsappRaw = whatsappRaw;

    const phoneDisplay = cleanText(rawContact.phoneDisplay, 40);
    if (phoneDisplay) nextContact.phoneDisplay = phoneDisplay;

    const phoneHrefRaw = cleanText(rawContact.phoneHref, 50);
    if (phoneHrefRaw && /^tel:\+?[0-9\s-]+$/.test(phoneHrefRaw)) {
      nextContact.phoneHref = phoneHrefRaw;
    } else if (phoneDisplay) {
      const digits = phoneDisplay.replace(/\D/g, '');
      if (digits.startsWith('0') && digits.length >= 9) {
        nextContact.phoneHref = `tel:+213${digits.slice(1)}`;
      } else if (digits.length >= 8) {
        nextContact.phoneHref = `tel:+${digits}`;
      }
    }

    const fb = sanitizeSafeUrl(rawContact.facebookUrl);
    if (fb) nextContact.facebookUrl = fb;

    const ig = sanitizeSafeUrl(rawContact.instagramUrl);
    if (ig) nextContact.instagramUrl = ig;
    const igHandle = cleanText(rawContact.instagramHandle, 80);
    if (igHandle) nextContact.instagramHandle = igHandle;

    const tt = sanitizeSafeUrl(rawContact.tiktokUrl);
    if (tt) nextContact.tiktokUrl = tt;
    const ttHandle = cleanText(rawContact.tiktokHandle, 80);
    if (ttHandle) nextContact.tiktokHandle = ttHandle;

    const mapsUrl = sanitizeSafeUrl(rawContact.mapsUrl);
    if (mapsUrl) nextContact.mapsUrl = mapsUrl;

    if (
      rawContact.locationCoords &&
      typeof rawContact.locationCoords === 'object'
    ) {
      const coords = rawContact.locationCoords as { lat?: unknown; lng?: unknown };
      const lat = Number(coords.lat);
      const lng = Number(coords.lng);
      if (
        Number.isFinite(lat) &&
        Number.isFinite(lng) &&
        lat >= -90 &&
        lat <= 90 &&
        lng >= -180 &&
        lng <= 180
      ) {
        nextContact.locationCoords = { lat, lng };
      }
    }

    if (
      rawContact.locationLabels &&
      typeof rawContact.locationLabels === 'object'
    ) {
      const lbls = rawContact.locationLabels as Partial<Record<Language, unknown>>;
      const cleanedLabels: Partial<Record<Language, string>> = {};
      (['fr', 'ar', 'en'] as const).forEach((l) => {
        const val = cleanText(lbls[l], 120);
        if (val) cleanedLabels[l] = val;
      });
      if (Object.keys(cleanedLabels).length > 0) {
        nextContact.locationLabels = cleanedLabels;
      }
    }

    const logoSrc = sanitizeSafeUrl(rawContact.logoSrc, true);
    if (logoSrc) nextContact.logoSrc = logoSrc;

    const heroSrc = sanitizeSafeUrl(rawContact.heroSrc, true);
    if (heroSrc) nextContact.heroSrc = heroSrc;

    store.overrides.contact = nextContact;

    if (req.body?.hoursBody && typeof req.body.hoursBody === 'object') {
      const hb = req.body.hoursBody as Partial<Record<Language, unknown>>;
      const nextHours: Partial<Record<Language, string>> = {};
      (['fr', 'ar', 'en'] as const).forEach((l) => {
        const val = cleanText(hb[l], 600);
        if (val) nextHours[l] = val;
      });
      store.overrides.hoursBody = nextHours;
    }

    if (req.body?.hero && typeof req.body.hero === 'object') {
      const hr = req.body.hero as Partial<
        Record<Language, { kicker?: unknown; title?: unknown; subtitle?: unknown }>
      >;
      const nextHero: SiteOverrides['hero'] = {};
      (['fr', 'ar', 'en'] as const).forEach((l) => {
        const entry = hr[l];
        if (entry && typeof entry === 'object') {
          const kicker = cleanText(entry.kicker, 180);
          const title = cleanText(entry.title, 200);
          const subtitle = cleanText(entry.subtitle, 600);
          if (kicker || title || subtitle) {
            nextHero[l] = {
              ...(kicker ? { kicker } : {}),
              ...(title ? { title } : {}),
              ...(subtitle ? { subtitle } : {}),
            };
          }
        }
      });
      store.overrides.hero = nextHero;
    }

    writeStore(store);
    res.json({ overrides: store.overrides });
  });

  app.post('/api/admin/portfolio', requireAdmin, (req: Request, res: Response) => {
    const body =
      req.body && typeof req.body === 'object'
        ? (req.body as Record<string, unknown>)
        : {};
    const record = normalizePortfolioPayload(body);
    if (!record) {
      res.status(400).json({ error: 'Valid image and title are required.' });
      return;
    }

    const store = readStore();
    store.overrides.customItems = [
      record,
      ...store.overrides.customItems.filter((i) => i.id !== record.id),
    ];
    store.overrides.deletedItemIds = store.overrides.deletedItemIds.filter(
      (d) => d !== record.id,
    );
    writeStore(store);
    res.status(201).json({ item: record, overrides: store.overrides });
  });

  app.put('/api/admin/portfolio/:id', requireAdmin, (req: Request, res: Response) => {
    const id = cleanText(req.params.id, 80);
    if (!id) {
      res.status(400).json({ error: 'Invalid item id.' });
      return;
    }

    const body =
      req.body && typeof req.body === 'object'
        ? (req.body as Record<string, unknown>)
        : {};
    const record = normalizePortfolioPayload(body, id);
    if (!record) {
      res.status(400).json({ error: 'Valid image and title are required.' });
      return;
    }

    const store = readStore();
    const customIdx = store.overrides.customItems.findIndex((i) => i.id === id);
    if (customIdx >= 0) {
      const oldImg = store.overrides.customItems[customIdx].imageSrc;
      store.overrides.customItems[customIdx] = record;
      if (oldImg !== record.imageSrc) {
        tryDeleteLocalUpload(oldImg, store.overrides);
      }
    } else {
      const oldEditedImg = store.overrides.editedItems[id]?.imageSrc;
      store.overrides.editedItems[id] = record;
      if (oldEditedImg && oldEditedImg !== record.imageSrc) {
        tryDeleteLocalUpload(oldEditedImg, store.overrides);
      }
    }

    store.overrides.deletedItemIds = store.overrides.deletedItemIds.filter(
      (d) => d !== id,
    );
    writeStore(store);
    res.json({ item: record, overrides: store.overrides });
  });

  app.delete('/api/admin/portfolio/:id', requireAdmin, (req: Request, res: Response) => {
    const id = cleanText(req.params.id, 80);
    if (!id) {
      res.status(400).json({ error: 'Invalid item id.' });
      return;
    }

    const store = readStore();
    const customItem = store.overrides.customItems.find((i) => i.id === id);
    if (customItem) {
      store.overrides.customItems = store.overrides.customItems.filter(
        (i) => i.id !== id,
      );
      tryDeleteLocalUpload(customItem.imageSrc, store.overrides);
    } else {
      const editedImg = store.overrides.editedItems[id]?.imageSrc;
      delete store.overrides.editedItems[id];
      if (!store.overrides.deletedItemIds.includes(id)) {
        store.overrides.deletedItemIds.push(id);
      }
      if (editedImg) {
        tryDeleteLocalUpload(editedImg, store.overrides);
      }
    }

    writeStore(store);
    res.json({ overrides: store.overrides });
  });

  app.post(
    '/api/admin/portfolio/:id/restore',
    requireAdmin,
    (req: Request, res: Response) => {
      const id = cleanText(req.params.id, 80);
      const store = readStore();
      store.overrides.deletedItemIds = store.overrides.deletedItemIds.filter(
        (d) => d !== id,
      );
      writeStore(store);
      res.json({ overrides: store.overrides });
    },
  );

  app.post('/api/admin/videos', requireAdmin, (req: Request, res: Response) => {
    const body =
      req.body && typeof req.body === 'object'
        ? (req.body as Record<string, unknown>)
        : {};
    const videoSrc = sanitizeSafeUrl(body.videoSrc, true);
    const posterSrc = sanitizeSafeUrl(body.posterSrc, true);
    const title = cleanText(body.title, 180);
    const categoryLabel = cleanText(body.categoryLabel, 100) || 'WAIL DICO Video';
    const summary = cleanText(body.summary, 800) || title;

    if (!videoSrc || !title) {
      res.status(400).json({ error: 'Valid video URL and title are required.' });
      return;
    }

    const video: StoredPortfolioVideo = {
      id: `video-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      videoSrc,
      ...(posterSrc ? { posterSrc } : {}),
      locales: {
        fr: { title, categoryLabel, summary, highlights: [summary] },
        ar: { title, categoryLabel, summary, highlights: [summary] },
        en: { title, categoryLabel, summary, highlights: [summary] },
      },
    };

    const store = readStore();
    store.overrides.customVideos = [video, ...store.overrides.customVideos];
    writeStore(store);
    res.status(201).json({ video, overrides: store.overrides });
  });

  app.delete('/api/admin/videos/:id', requireAdmin, (req: Request, res: Response) => {
    const id = cleanText(req.params.id, 80);
    const store = readStore();
    const isCustom = store.overrides.customVideos.some((v) => v.id === id);
    if (isCustom) {
      store.overrides.customVideos = store.overrides.customVideos.filter(
        (v) => v.id !== id,
      );
    } else if (!store.overrides.deletedVideoIds.includes(id)) {
      store.overrides.deletedVideoIds.push(id);
    }
    writeStore(store);
    res.json({ overrides: store.overrides });
  });

  app.post('/api/admin/reset', requireAdmin, (_req: Request, res: Response) => {
    const store = readStore();
    store.overrides = structuredClone(DEFAULT_OVERRIDES);
    writeStore(store);
    res.json({ overrides: store.overrides });
  });

  app.get('/api/admin/analytics', requireAdmin, (_req: Request, res: Response) => {
    const store = readAnalyticsStore();
    const now = new Date();
    const nowMs = now.getTime();
    const { dateStr: todayStr } = getAlgiersDateParts(now);

    for (const [k, seenAt] of activeVisitorSessions.entries()) {
      if (nowMs - seenAt > 5 * 60_000) {
        activeVisitorSessions.delete(k);
      }
    }

    // Build continuous 30-day chronological series
    const dailySeries: { date: string; views: number; unique: number }[] = [];
    for (let offset = 29; offset >= 0; offset -= 1) {
      const d = new Date(nowMs - offset * 86_400_000);
      const { dateStr } = getAlgiersDateParts(d);
      const bucket = store.daily[dateStr];
      dailySeries.push({
        date: dateStr,
        views: bucket ? bucket.views : 0,
        unique: bucket ? bucket.uniqueHashes.length : 0,
      });
    }

    const last7Set = dailySeries.slice(-7);
    const prev7Set = dailySeries.slice(-14, -7);

    const last7UniqueSet = new Set<string>();
    for (const pt of last7Set) {
      for (const h of store.daily[pt.date]?.uniqueHashes ?? []) {
        last7UniqueSet.add(h);
      }
    }

    const todayBucket = store.daily[todayStr];
    const hourlyList =
      store.hourlyToday.date === todayStr
        ? store.hourlyToday.hours.map((views, hour) => ({ hour, views }))
        : Array.from({ length: 24 }, (_, hour) => ({ hour, views: 0 }));

    const pageBreakdown = VALID_TRACKED_PAGES.map((page) => ({
      page,
      views: store.pageTotals[page] || 0,
    })).sort((a, b) => b.views - a.views);

    res.json({
      liveVisitorsNow: activeVisitorSessions.size,
      todayViews: todayBucket ? todayBucket.views : 0,
      todayUnique: todayBucket ? todayBucket.uniqueHashes.length : 0,
      last7DaysViews: last7Set.reduce((acc, d) => acc + d.views, 0),
      last7DaysUnique: last7UniqueSet.size,
      prev7DaysViews: prev7Set.reduce((acc, d) => acc + d.views, 0),
      last30DaysViews: dailySeries.reduce((acc, d) => acc + d.views, 0),
      totalViews: store.totalViews,
      totalUnique: store.knownVisitorHashes.length,
      dailySeries,
      hourlyToday: hourlyList,
      pageBreakdown,
      langBreakdown: store.langTotals,
      deviceBreakdown: store.deviceTotals,
    });
  });

  app.post('/api/admin/analytics/reset', requireAdmin, (_req: Request, res: Response) => {
    const fresh = createEmptyAnalyticsStore();
    writeAnalyticsStore(fresh);
    activeVisitorSessions.clear();
    res.json({ ok: true });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`WAIL DICO server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
