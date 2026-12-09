import crypto from 'node:crypto';
import fs from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import os from 'node:os';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type Express, type NextFunction, type Request, type Response } from 'express';

dotenv.config();

const IS_PROD = process.env.NODE_ENV === 'production';
const IS_VERCEL = process.env.VERCEL === '1' || Boolean(process.env.VERCEL_URL);
const ROOT_DIR = process.cwd();

function resolveWritableStorageDir(): string {
  const candidates = IS_VERCEL
    ? [path.join(os.tmpdir(), 'wail-dico-storage')]
    : [path.resolve(ROOT_DIR, 'storage'), path.join(os.tmpdir(), 'wail-dico-storage')];
  for (const dir of candidates) {
    try {
      fs.mkdirSync(path.resolve(dir, 'uploads'), { recursive: true });
      fs.mkdirSync(path.resolve(dir, 'backups'), { recursive: true });
      fs.accessSync(dir, fs.constants.W_OK);
      return dir;
    } catch {
      // Try next writable directory candidate
    }
  }
  return path.join(os.tmpdir(), 'wail-dico-storage');
}

const STORAGE_DIR = resolveWritableStorageDir();
const UPLOADS_DIR = path.resolve(STORAGE_DIR, 'uploads');
const BACKUPS_DIR = path.resolve(STORAGE_DIR, 'backups');
const STORE_PATH = path.resolve(STORAGE_DIR, 'admin-data.json');

const ENV_ADMIN_EMAIL = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const ALLOWED_ADMIN_EMAILS = new Set(
  ['waildico58@gmail.com', ENV_ADMIN_EMAIL].filter((e) => e.length > 0),
);

function isAuthorizedAdminEmail(email: string): boolean {
  return ALLOWED_ADMIN_EMAILS.has(email.trim().toLowerCase());
}

let activeSessionSecret =
  process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.length >= 16
    ? process.env.ADMIN_SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');
let sessionKeyVersion = 1;

fs.mkdirSync(UPLOADS_DIR, { recursive: true });
fs.mkdirSync(BACKUPS_DIR, { recursive: true });

interface OrderRecord {
  id: string;
  createdAt: string;
  brandName: string;
  phone: string;
  productType: string;
  shapeStyle: string;
  shelvesCount: number;
  quantityTier: string;
  lang: string;
  status: 'new' | 'contacted' | 'in_production' | 'completed' | 'archived';
  adminNote: string;
}

interface CustomPortfolioRecord {
  id: string;
  brandLabel: string;
  category: 'food' | 'perfumes' | 'pharma' | 'automotive' | 'facades' | 'exhibitions';
  shelvesCount: number;
  maxLoadKg: number;
  shapeStyle: 'arch' | 'custom-bottle' | 'classic' | 'stepped';
  accentColor: string;
  imageSrc: string;
  createdAt: string;
  titleAr: string;
  titleFr: string;
  titleEn: string;
  dimensions: string;
  material: string;
  summaryAr: string;
  summaryFr: string;
  summaryEn: string;
}

interface CustomVideoRecord {
  id: string;
  videoSrc: string;
  posterSrc?: string;
  createdAt: string;
  titleAr: string;
  titleFr: string;
  titleEn: string;
  categoryLabelAr: string;
  categoryLabelFr: string;
  categoryLabelEn: string;
  summaryAr: string;
  summaryFr: string;
  summaryEn: string;
}

interface UploadedFileRecord {
  filename: string;
  url: string;
  kind: 'image' | 'video';
  mimeType: string;
  size: number;
  originalName: string;
  uploadedAt: string;
}

interface ContactOverrides {
  brandName?: string;
  phoneDisplay?: string;
  phoneHref?: string;
  whatsappRaw?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  tiktokUrl?: string;
  mapsUrl?: string;
  addressFr?: string;
  addressAr?: string;
  addressEn?: string;
}

interface VisitLogEntry {
  ts: string;
  page: string;
  lang: string;
  device: 'mobile' | 'desktop';
  visitorHash: string;
}

interface AnalyticsState {
  totalVisits: number;
  whatsappClicks: number;
  uniqueVisitorHashes: string[];
  byPage: Record<string, number>;
  byLang: Record<string, number>;
  byDevice: Record<string, number>;
  byDay: Record<string, number>;
  recentVisits: VisitLogEntry[];
}

interface StoreSchema {
  adminPasswordHash: string | null;
  twoFactorEnabled: boolean;
  twoFactorSecret: string | null;
  pendingTwoFactorSecret: string | null;
  twoFactorBackupHashes: string[];
  analytics: AnalyticsState;
  orders: OrderRecord[];
  customPortfolio: CustomPortfolioRecord[];
  hiddenPortfolioIds: string[];
  customVideos: CustomVideoRecord[];
  hiddenVideoIds: string[];
  uploads: UploadedFileRecord[];
  contactOverrides: ContactOverrides;
}

function createEmptyStore(): StoreSchema {
  return {
    adminPasswordHash: null,
    twoFactorEnabled: false,
    twoFactorSecret: null,
    pendingTwoFactorSecret: null,
    twoFactorBackupHashes: [],
    analytics: {
      totalVisits: 0,
      whatsappClicks: 0,
      uniqueVisitorHashes: [],
      byPage: {},
      byLang: {},
      byDevice: {},
      byDay: {},
      recentVisits: [],
    },
    orders: [],
    customPortfolio: [],
    hiddenPortfolioIds: [],
    customVideos: [],
    hiddenVideoIds: [],
    uploads: [],
    contactOverrides: {},
  };
}

function loadStore(): StoreSchema {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      const initial = createEmptyStore();
      saveStore(initial);
      return initial;
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreSchema>;
    const base = createEmptyStore();
    return {
      ...base,
      ...parsed,
      twoFactorEnabled: Boolean(parsed.twoFactorEnabled),
      twoFactorSecret: typeof parsed.twoFactorSecret === 'string' ? parsed.twoFactorSecret : null,
      pendingTwoFactorSecret:
        typeof parsed.pendingTwoFactorSecret === 'string' ? parsed.pendingTwoFactorSecret : null,
      twoFactorBackupHashes: Array.isArray(parsed.twoFactorBackupHashes)
        ? parsed.twoFactorBackupHashes
        : [],
      analytics: {
        ...base.analytics,
        ...(parsed.analytics ?? {}),
      },
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      customPortfolio: Array.isArray(parsed.customPortfolio) ? parsed.customPortfolio : [],
      hiddenPortfolioIds: Array.isArray(parsed.hiddenPortfolioIds) ? parsed.hiddenPortfolioIds : [],
      customVideos: Array.isArray(parsed.customVideos) ? parsed.customVideos : [],
      hiddenVideoIds: Array.isArray(parsed.hiddenVideoIds) ? parsed.hiddenVideoIds : [],
      uploads: Array.isArray(parsed.uploads) ? parsed.uploads : [],
      contactOverrides: parsed.contactOverrides ?? {},
    };
  } catch {
    return createEmptyStore();
  }
}

function saveStore(data: StoreSchema): void {
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

const SAFE_BACKUP_NAME_RE = /^backup-[a-z0-9_-]{10,80}\.json$/i;

function createBackupSnapshot(reason: string): string {
  const safeReason = reason.replace(/[^a-z0-9_-]/gi, '').slice(0, 24) || 'manual';
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `backup-${stamp}-${safeReason}.json`;
  const targetPath = path.resolve(BACKUPS_DIR, filename);
  if (!targetPath.startsWith(BACKUPS_DIR + path.sep)) {
    throw new Error('Invalid backup path');
  }

  const redactedSnapshot = {
    exportedAt: new Date().toISOString(),
    reason: safeReason,
    analytics: store.analytics,
    orders: store.orders,
    customPortfolio: store.customPortfolio,
    hiddenPortfolioIds: store.hiddenPortfolioIds,
    customVideos: store.customVideos,
    hiddenVideoIds: store.hiddenVideoIds,
    uploads: store.uploads,
    contactOverrides: store.contactOverrides,
  };
  fs.writeFileSync(targetPath, JSON.stringify(redactedSnapshot, null, 2), 'utf8');

  const files = fs
    .readdirSync(BACKUPS_DIR)
    .filter((f) => SAFE_BACKUP_NAME_RE.test(f))
    .sort()
    .reverse();
  for (const oldFile of files.slice(10)) {
    const oldPath = path.resolve(BACKUPS_DIR, oldFile);
    if (oldPath.startsWith(BACKUPS_DIR + path.sep) && fs.existsSync(oldPath)) {
      fs.unlinkSync(oldPath);
    }
  }
  return filename;
}

const store: StoreSchema = loadStore();

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derivedBuf.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, keyBuf);
}

function verifyPlainConstantTime(provided: string, expected: string): boolean {
  const hashA = crypto.createHash('sha256').update(provided).digest();
  const hashB = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function base32Encode(buf: Buffer): string {
  let bits = 0;
  let value = 0;
  let output = '';
  for (let i = 0; i < buf.length; i += 1) {
    value = (value << 8) | buf[i];
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  return output;
}

function base32Decode(str: string): Buffer {
  const cleaned = str.toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (let i = 0; i < cleaned.length; i += 1) {
    const idx = BASE32_ALPHABET.indexOf(cleaned[i]);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

function generateTotpCode(secretBase32: string, stepOffset = 0): string {
  const key = base32Decode(secretBase32);
  const counter = Math.floor(Date.now() / 30000) + stepOffset;
  const counterBuf = Buffer.alloc(8);
  counterBuf.writeBigUInt64BE(BigInt(counter));
  const hmac = crypto.createHmac('sha1', key).update(counterBuf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const codeInt =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return String(codeInt % 1000000).padStart(6, '0');
}

function verifyTotpCode(secretBase32: string, submitted: string): boolean {
  const normalized = submitted.replace(/\s+/g, '');
  if (!/^\d{6}$/.test(normalized)) return false;
  for (let offset = -1; offset <= 1; offset += 1) {
    const expected = generateTotpCode(secretBase32, offset);
    if (verifyPlainConstantTime(normalized, expected)) {
      return true;
    }
  }
  return false;
}

type AdminRole = 'admin';

interface AdminSessionPayload {
  sub: string;
  role: AdminRole;
  jti: string;
  kv: number;
  exp: number;
}

interface AdminRequest extends Request {
  adminSession?: AdminSessionPayload;
}

const revokedTokens = new Map<string, number>();

function revokeTokenJti(jti: string, exp: number): void {
  const now = Date.now();
  if (revokedTokens.size > 1000) {
    for (const [id, expiresAt] of revokedTokens.entries()) {
      if (expiresAt < now) {
        revokedTokens.delete(id);
      }
    }
  }
  revokedTokens.set(jti, exp);
}

function signToken(email: string, role: AdminRole = 'admin'): string {
  const jti = crypto.randomUUID();
  const payload = Buffer.from(
    JSON.stringify({
      sub: email,
      role,
      jti,
      kv: sessionKeyVersion,
      iat: Date.now(),
      exp: Date.now() + 24 * 60 * 60 * 1000,
    }),
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', activeSessionSecret)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): AdminSessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;
  const expectedSig = crypto
    .createHmac('sha256', activeSessionSecret)
    .update(payloadB64)
    .digest('base64url');
  const sigBuf = Buffer.from(sigB64);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;
  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8'),
    ) as Partial<AdminSessionPayload>;
    if (
      !parsed.sub ||
      parsed.role !== 'admin' ||
      !parsed.jti ||
      parsed.kv !== sessionKeyVersion ||
      typeof parsed.exp !== 'number' ||
      parsed.exp < Date.now()
    ) {
      return null;
    }
    if (revokedTokens.has(parsed.jti)) {
      return null;
    }
    if (!isAuthorizedAdminEmail(parsed.sub)) {
      return null;
    }
    return {
      sub: parsed.sub,
      role: parsed.role,
      jti: parsed.jti,
      kv: parsed.kv,
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || entry.resetAt < now) {
    return true;
  }
  return entry.count < 8;
}

function recordFailedAttempt(ip: string): void {
  const now = Date.now();
  if (loginAttempts.size > 1000) {
    for (const [k, v] of loginAttempts.entries()) {
      if (v.resetAt < now) {
        loginAttempts.delete(k);
      }
    }
  }
  const entry = loginAttempts.get(ip);
  if (!entry || entry.resetAt < now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
  } else {
    entry.count += 1;
  }
}

function clearRateLimit(ip: string): void {
  loginAttempts.delete(ip);
}

const apiRateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkWindowRateLimit(bucketKey: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  if (apiRateBuckets.size > 4000) {
    for (const [k, v] of apiRateBuckets.entries()) {
      if (v.resetAt < now) {
        apiRateBuckets.delete(k);
      }
    }
  }
  const entry = apiRateBuckets.get(bucketKey);
  if (!entry || entry.resetAt < now) {
    apiRateBuckets.set(bucketKey, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) {
    return false;
  }
  entry.count += 1;
  return true;
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const token = authHeader.slice(7).trim();
  const verified = verifyToken(token);
  if (!verified || verified.role !== 'admin') {
    res.status(401).json({ error: 'Invalid or expired session token' });
    return;
  }
  (req as AdminRequest).adminSession = verified;
  next();
}

const SAFE_RESOURCE_ID_RE = /^[a-z0-9_-]{3,80}$/i;

function cleanStr(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[\0\r\n]/g, '').trim().slice(0, maxLen);
}

const FORBIDDEN_OBJECT_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function sanitizeUntrustedInput(val: unknown, depth = 0): unknown {
  if (depth > 8 || val === null || val === undefined) return val;
  if (typeof val === 'string') {
    return val.replace(/\0/g, '');
  }
  if (Array.isArray(val)) {
    return val.slice(0, 200).map((item) => sanitizeUntrustedInput(item, depth + 1));
  }
  if (typeof val === 'object') {
    const cleanObj: Record<string, unknown> = Object.create(null);
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (FORBIDDEN_OBJECT_KEYS.has(k)) continue;
      cleanObj[k] = sanitizeUntrustedInput(v, depth + 1);
    }
    return cleanObj;
  }
  return val;
}

const ALLOWED_MIME_MAP: Record<string, { ext: string; kind: 'image' | 'video' }> = {
  'image/jpeg': { ext: '.jpg', kind: 'image' },
  'image/jpg': { ext: '.jpg', kind: 'image' },
  'image/png': { ext: '.png', kind: 'image' },
  'image/webp': { ext: '.webp', kind: 'image' },
  'image/gif': { ext: '.gif', kind: 'image' },
  'video/mp4': { ext: '.mp4', kind: 'video' },
  'video/webm': { ext: '.webm', kind: 'video' },
  'video/quicktime': { ext: '.mov', kind: 'video' },
};

const SAFE_UPLOAD_NAME_RE = /^[a-f0-9-]{8,64}\.(jpg|png|webp|gif|mp4|webm|mov)$/i;

function isSafeLocalMediaPath(val: string): boolean {
  if (!val || val.includes('..') || val.startsWith('//')) return false;
  if (val.startsWith('/uploads/') || val.startsWith('/assets/')) return true;
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function verifyMagicBytes(buf: Buffer, mime: string): boolean {
  if (buf.length < 12) return false;
  switch (mime) {
    case 'image/jpeg':
    case 'image/jpg':
      return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    case 'image/png':
      return (
        buf[0] === 0x89 &&
        buf[1] === 0x50 &&
        buf[2] === 0x4e &&
        buf[3] === 0x47 &&
        buf[4] === 0x0d &&
        buf[5] === 0x0a &&
        buf[6] === 0x1a &&
        buf[7] === 0x0a
      );
    case 'image/gif': {
      const hdr = buf.subarray(0, 6).toString('ascii');
      return hdr === 'GIF87a' || hdr === 'GIF89a';
    }
    case 'image/webp':
      return (
        buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buf.subarray(8, 12).toString('ascii') === 'WEBP'
      );
    case 'video/mp4':
    case 'video/quicktime':
      return buf.subarray(4, 8).toString('ascii') === 'ftyp';
    case 'video/webm':
      return buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3;
    default:
      return false;
  }
}

export function attachSafeErrorHandler(app: Express): void {
  app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
    const status =
      typeof err === 'object' &&
      err !== null &&
      'status' in err &&
      typeof (err as { status?: unknown }).status === 'number'
        ? (err as { status: number }).status
        : 500;
    const isJsonSyntax = err instanceof SyntaxError && status === 400;
    const safeStatus = isJsonSyntax ? 400 : status === 413 ? 413 : 500;
    const safeMsg = isJsonSyntax
      ? 'Invalid JSON payload'
      : safeStatus === 413
        ? 'Payload too large'
        : 'Internal server error';

    if (req.path.startsWith('/api/')) {
      res.status(safeStatus).json({ error: safeMsg });
      return;
    }
    res.status(safeStatus).send(safeMsg);
  });
}

export function createApiApp(options: { includeErrorHandler?: boolean } = {}): Express {
  const { includeErrorHandler = true } = options;
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  const BLOCKED_PATH_SEGMENTS = [
    '/.git',
    '/.env',
    '/.htaccess',
    '/.well-known/security',
    '/storage',
    '/server.ts',
    '/package.json',
    '/package-lock.json',
    '/bun.lock',
    '/tsconfig.json',
    '/vite.config',
  ];

  // Handle pre-parsed serverless bodies (Vercel drains req stream and pre-populates req.body)
  app.use((req, _res, next) => {
    const mutableReq = req as Request & { _body?: boolean; body?: unknown };
    if (mutableReq.body !== undefined && !mutableReq._body) {
      if (req.path === '/api/admin/upload') {
        if (typeof mutableReq.body === 'string') {
          mutableReq.body = Buffer.from(mutableReq.body, 'binary');
        }
        mutableReq._body = true;
      } else {
        if (typeof mutableReq.body === 'string') {
          const ct = (req.headers['content-type'] || '').toLowerCase();
          if (ct.includes('application/json') && mutableReq.body.trim().length > 0) {
            try {
              mutableReq.body = JSON.parse(mutableReq.body);
            } catch {
              // Keep string so downstream validation rejects cleanly
            }
          }
        }
        mutableReq._body = true;
      }
    }
    next();
  });

  // HTTPS redirect (production behind proxy), baseline headers, CSP, framing & cross-origin guard
  app.use((req, res, next) => {
    const rawPath = (req.path || '/').toLowerCase();
    const isViteDevDep = !IS_PROD && rawPath.startsWith('/node_modules/.vite/');
    const hasDotSegment = rawPath.includes('/.') && !isViteDevDep;
    if (
      rawPath.includes('\0') ||
      hasDotSegment ||
      BLOCKED_PATH_SEGMENTS.some((seg) => rawPath.startsWith(seg)) ||
      (IS_PROD && rawPath.endsWith('.map'))
    ) {
      res.status(404).send('Not found');
      return;
    }

    const proto = (req.headers['x-forwarded-proto'] || '').toString().split(',')[0].trim().toLowerCase();
    const hostHeader = (req.headers['x-forwarded-host'] || req.headers.host || '')
      .toString()
      .split(',')[0]
      .trim();
    const isLocalHost = /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(hostHeader);

    if (
      IS_PROD &&
      proto === 'http' &&
      hostHeader &&
      !isLocalHost &&
      !rawPath.startsWith('/api/') &&
      (req.method === 'GET' || req.method === 'HEAD')
    ) {
      res.redirect(301, `https://${hostHeader}${req.originalUrl}`);
      return;
    }

    if (req.secure || proto === 'https') {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }

    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=(self), payment=(), usb=()',
    );
    res.setHeader('X-DNS-Prefetch-Control', 'off');

    const isUploadMediaRoute =
      req.path.startsWith('/uploads/') || req.path.startsWith('/api/uploads/');

    if (req.path.startsWith('/api/') && !isUploadMediaRoute) {
      res.setHeader('X-Frame-Options', 'DENY');
      res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
      res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
      if (req.path.startsWith('/api/admin/')) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
        res.setHeader('Pragma', 'no-cache');
      }
      const ip = req.ip || 'unknown';
      if (!checkWindowRateLimit(`api:${ip}`, 200, 60 * 1000)) {
        res.setHeader('Retry-After', '60');
        res.status(429).json({ error: 'Rate limit exceeded. Please retry shortly.' });
        return;
      }
    } else if (!isUploadMediaRoute) {
      const scriptPolicy = IS_PROD
        ? "'self' https://maps.googleapis.com https://maps.gstatic.com"
        : "'self' 'unsafe-inline' https://maps.googleapis.com https://maps.gstatic.com";
      res.setHeader(
        'Content-Security-Policy',
        [
          "default-src 'self'",
          `script-src ${scriptPolicy}`,
          "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
          "font-src 'self' https://fonts.gstatic.com data:",
          "img-src 'self' data: blob: https:",
          "media-src 'self' blob: https:",
          "connect-src 'self' ws: wss: https://maps.googleapis.com",
          "frame-src 'self'",
          "object-src 'none'",
          "base-uri 'self'",
          "form-action 'self'",
          "frame-ancestors 'self' https://aistudio.google.com https://*.google.com https://*.googleusercontent.com",
        ].join('; '),
      );
    }

    if (
      req.path.startsWith('/api/') &&
      ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)
    ) {
      const origin = req.headers.origin;
      if (origin) {
        let appUrlHost = '';
        let sharedAppHost = '';
        if (process.env.APP_URL) {
          try {
            appUrlHost = new URL(process.env.APP_URL).host.toLowerCase();
            if (appUrlHost.startsWith('ais-dev-')) {
              sharedAppHost = appUrlHost.replace(/^ais-dev-/, 'ais-pre-');
            }
          } catch {
            // Ignore malformed APP_URL
          }
        }
        const allowedHosts = new Set(
          [
            (req.headers['x-forwarded-host'] || '').toString().split(',')[0].trim().toLowerCase(),
            (req.headers.host || '').toString().split(',')[0].trim().toLowerCase(),
            (process.env.VERCEL_URL || '').trim().toLowerCase(),
            (process.env.VERCEL_BRANCH_URL || '').trim().toLowerCase(),
            (process.env.VERCEL_PROJECT_PRODUCTION_URL || '').trim().toLowerCase(),
            appUrlHost,
            sharedAppHost,
          ].filter(Boolean),
        );
        try {
          const originHost = new URL(origin).host.toLowerCase();
          if (allowedHosts.size > 0 && !allowedHosts.has(originHost)) {
            res.status(403).json({ error: 'Cross-origin request blocked' });
            return;
          }
        } catch {
          res.status(403).json({ error: 'Invalid Origin header' });
          return;
        }
      }
    }
    next();
  });

  const serveUploadedFile = (req: Request, res: Response): void => {
    const filename = cleanStr(req.params.filename, 128);
    if (!SAFE_UPLOAD_NAME_RE.test(filename)) {
      res.status(400).send('Invalid file name');
      return;
    }
    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(403).send('Forbidden');
      return;
    }
    if (!fs.existsSync(targetPath)) {
      res.status(404).send('Not found');
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'none'; img-src 'self'; media-src 'self'; sandbox",
    );
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(targetPath);
  };

  app.get('/uploads/:filename', serveUploadedFile);
  app.get('/api/uploads/:filename', serveUploadedFile);

  // Binary media upload endpoint (kept before json parser)
  app.post(
    '/api/admin/upload',
    requireAdminAuth,
    express.raw({
      type: [
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/webp',
        'image/gif',
        'video/mp4',
        'video/webm',
        'video/quicktime',
      ],
      limit: '65mb',
    }),
    (req, res) => {
      const contentType = (req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
      const spec = ALLOWED_MIME_MAP[contentType];
      if (!spec) {
        res.status(400).json({
          error: 'Unsupported file type. Allowed: JPG, PNG, WebP, GIF, MP4, WebM, MOV.',
        });
        return;
      }
      if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
        res.status(400).json({ error: 'Empty upload payload' });
        return;
      }
      if (!verifyMagicBytes(req.body, contentType)) {
        res.status(400).json({ error: 'File contents do not match declared media type' });
        return;
      }

      const rawHeaderName = req.headers['x-upload-filename'];
      const originalName =
        typeof rawHeaderName === 'string'
          ? decodeURIComponent(rawHeaderName).slice(0, 120)
          : `media${spec.ext}`;

      const filename = `${crypto.randomUUID()}${spec.ext}`;
      const targetPath = path.resolve(UPLOADS_DIR, filename);
      if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
        res.status(500).json({ error: 'Invalid upload path' });
        return;
      }

      fs.writeFileSync(targetPath, req.body);

      const entry: UploadedFileRecord = {
        filename,
        url: `/uploads/${filename}`,
        kind: spec.kind,
        mimeType: contentType,
        size: req.body.length,
        originalName,
        uploadedAt: new Date().toISOString(),
      };

      store.uploads = [entry, ...store.uploads].slice(0, 250);
      saveStore(store);

      res.status(201).json(entry);
    },
  );

  app.use(express.json({ limit: '2mb' }));

  app.use((req, _res, next) => {
    if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
      req.body = sanitizeUntrustedInput(req.body);
    }
    if (req.query && typeof req.query === 'object') {
      for (const [k, v] of Object.entries(req.query)) {
        if (FORBIDDEN_OBJECT_KEYS.has(k)) {
          delete req.query[k];
        } else if (typeof v === 'string') {
          req.query[k] = v.replace(/\0/g, '').slice(0, 256);
        }
      }
    }
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/site-state', (_req, res) => {
    res.json({
      customPortfolio: store.customPortfolio,
      hiddenPortfolioIds: store.hiddenPortfolioIds,
      customVideos: store.customVideos,
      hiddenVideoIds: store.hiddenVideoIds,
      contactOverrides: store.contactOverrides,
    });
  });

  const ALLOWED_VISIT_PAGES = new Set(['home', 'works', 'process', 'faq', 'contact']);
  const ALLOWED_VISIT_LANGS = new Set(['fr', 'ar', 'en']);

  app.post('/api/analytics/visit', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkWindowRateLimit(`visit:${ip}`, 120, 60 * 1000)) {
      res.status(204).end();
      return;
    }
    const body = (req.body ?? {}) as Record<string, unknown>;
    const rawPage = cleanStr(body.page, 24);
    const rawLang = cleanStr(body.lang, 8);
    const page = ALLOWED_VISIT_PAGES.has(rawPage) ? rawPage : 'home';
    const lang = ALLOWED_VISIT_LANGS.has(rawLang) ? rawLang : 'fr';
    const deviceRaw = cleanStr(body.device, 16);
    const device: 'mobile' | 'desktop' = deviceRaw === 'desktop' ? 'desktop' : 'mobile';
    const visitorSeed = cleanStr(body.visitorId, 64) || `${ip}-${lang}`;
    const visitorHash = crypto
      .createHash('sha256')
      .update(visitorSeed)
      .digest('hex')
      .slice(0, 16);

    const today = new Date().toISOString().slice(0, 10);

    store.analytics.totalVisits += 1;
    store.analytics.byPage[page] = (store.analytics.byPage[page] ?? 0) + 1;
    store.analytics.byLang[lang] = (store.analytics.byLang[lang] ?? 0) + 1;
    store.analytics.byDevice[device] = (store.analytics.byDevice[device] ?? 0) + 1;
    store.analytics.byDay[today] = (store.analytics.byDay[today] ?? 0) + 1;

    if (!store.analytics.uniqueVisitorHashes.includes(visitorHash)) {
      store.analytics.uniqueVisitorHashes = [
        visitorHash,
        ...store.analytics.uniqueVisitorHashes,
      ].slice(0, 2000);
    }

    store.analytics.recentVisits = [
      {
        ts: new Date().toISOString(),
        page,
        lang,
        device,
        visitorHash,
      },
      ...store.analytics.recentVisits,
    ].slice(0, 80);

    saveStore(store);
    res.status(204).end();
  });

  app.post('/api/analytics/event', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkWindowRateLimit(`evt:${ip}`, 60, 60 * 1000)) {
      res.status(204).end();
      return;
    }
    const body = (req.body ?? {}) as Record<string, unknown>;
    const eventType = cleanStr(body.type, 32);
    if (eventType === 'whatsapp_click') {
      store.analytics.whatsappClicks += 1;
      saveStore(store);
    }
    res.status(204).end();
  });

  app.post('/api/orders', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkWindowRateLimit(`orders:${ip}`, 20, 10 * 60 * 1000)) {
      res.setHeader('Retry-After', '600');
      res.status(429).json({ error: 'Too many quote requests. Please wait a few minutes.' });
      return;
    }
    const body = (req.body ?? {}) as Record<string, unknown>;
    const brandName = cleanStr(body.brandName, 100);
    const phone = cleanStr(body.phone, 32);
    const productType = cleanStr(body.productType, 100);
    const shapeStyle = cleanStr(body.shapeStyle, 80);
    const quantityTier = cleanStr(body.quantityTier, 80);
    const lang = cleanStr(body.lang, 8) || 'fr';
    const shelvesCount = Number(body.shelvesCount) || 4;

    if (!brandName || phone.replace(/\D/g, '').length < 9) {
      res.status(400).json({ error: 'Valid brand name and phone number are required' });
      return;
    }

    const order: OrderRecord = {
      id: `ord_${crypto.randomUUID().slice(0, 8)}`,
      createdAt: new Date().toISOString(),
      brandName,
      phone,
      productType,
      shapeStyle,
      shelvesCount: Math.min(8, Math.max(1, shelvesCount)),
      quantityTier,
      lang,
      status: 'new',
      adminNote: '',
    };

    store.orders = [order, ...store.orders].slice(0, 500);
    saveStore(store);
    res.status(201).json({ id: order.id });
  });

  app.get('/api/admin/auth-status', (_req, res) => {
    const envPassSet = Boolean(
      process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length > 0,
    );
    const allowBrowserSetup = !IS_PROD && !IS_VERCEL;
    const needsSetup = allowBrowserSetup && !envPassSet && !store.adminPasswordHash;
    const setupLockedInProd = !allowBrowserSetup && !envPassSet && !store.adminPasswordHash;
    res.json({
      needsSetup,
      envManaged: envPassSet,
      setupLockedInProd,
    });
  });

  app.post('/api/admin/setup', (req, res) => {
    if (IS_PROD || IS_VERCEL) {
      res.status(403).json({
        error: 'Initial browser setup is disabled in production. Configure ADMIN_PASSWORD in environment variables.',
      });
      return;
    }

    const ip = req.ip || 'unknown';
    if (!checkRateLimit(ip)) {
      res.status(429).json({ error: 'Too many attempts. Please wait a few minutes.' });
      return;
    }

    const envPassSet = Boolean(
      process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length > 0,
    );
    if (envPassSet || store.adminPasswordHash) {
      res.status(403).json({ error: 'Admin setup is locked' });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const email = cleanStr(body.email, 120).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';

    if (!isAuthorizedAdminEmail(email) || password.length < 6 || password.length > 128) {
      recordFailedAttempt(ip);
      res.status(403).json({ error: 'Invalid credentials or password length (min 6 chars)' });
      return;
    }

    store.adminPasswordHash = hashPassword(password);
    saveStore(store);
    clearRateLimit(ip);

    const token = signToken(email);
    res.status(201).json({ token, email });
  });

  app.post('/api/admin/login', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(ip)) {
      res.setHeader('Retry-After', '900');
      res.status(429).json({ error: 'Too many login attempts. Please wait a few minutes.' });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const email = cleanStr(body.email, 120).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    const totpCode = cleanStr(body.totpCode, 32);

    const envPassword = (process.env.ADMIN_PASSWORD || '').trim();
    const emailMatched = isAuthorizedAdminEmail(email);
    let passMatched = false;

    if (envPassword.length > 0) {
      passMatched = verifyPlainConstantTime(password, envPassword);
    } else if (store.adminPasswordHash) {
      passMatched = verifyPasswordHash(password, store.adminPasswordHash);
    } else if (IS_PROD || IS_VERCEL) {
      res.status(503).json({
        error: 'Admin login is locked until ADMIN_PASSWORD is configured in server environment variables.',
      });
      return;
    } else {
      res.status(409).json({ error: 'Initial admin password setup required' });
      return;
    }

    if (!emailMatched || !passMatched) {
      recordFailedAttempt(ip);
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    if (store.twoFactorEnabled && store.twoFactorSecret) {
      if (!totpCode) {
        res.status(200).json({ requires2fa: true });
        return;
      }
      let twoFactorOk = verifyTotpCode(store.twoFactorSecret, totpCode);
      if (!twoFactorOk && store.twoFactorBackupHashes.length > 0) {
        const codeHash = crypto
          .createHash('sha256')
          .update(totpCode.toUpperCase())
          .digest('hex');
        const idx = store.twoFactorBackupHashes.indexOf(codeHash);
        if (idx !== -1) {
          twoFactorOk = true;
          store.twoFactorBackupHashes = store.twoFactorBackupHashes.filter((_, i) => i !== idx);
          saveStore(store);
        }
      }
      if (!twoFactorOk) {
        recordFailedAttempt(ip);
        res.status(401).json({ error: 'Invalid 2FA verification code', requires2fa: true });
        return;
      }
    }

    clearRateLimit(ip);
    const token = signToken(email, 'admin');
    res.json({ token, email, role: 'admin' });
  });

  app.post('/api/admin/logout', requireAdminAuth, (req, res) => {
    const token = (req.headers.authorization || '').slice(7).trim();
    const verified = verifyToken(token);
    if (verified) {
      revokeTokenJti(verified.jti, verified.exp);
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/rotate-keys', requireAdminAuth, (req, res) => {
    const session = (req as AdminRequest).adminSession;
    if (!session) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    activeSessionSecret = crypto.randomBytes(32).toString('hex');
    sessionKeyVersion += 1;
    revokedTokens.clear();
    const freshToken = signToken(session.sub, session.role);
    res.json({ ok: true, keyVersion: sessionKeyVersion, token: freshToken });
  });

  app.post('/api/admin/2fa/setup', requireAdminAuth, (req, res) => {
    const session = (req as AdminRequest).adminSession;
    const secret = base32Encode(crypto.randomBytes(20));
    store.pendingTwoFactorSecret = secret;
    saveStore(store);
    const label = encodeURIComponent(`WAIL DICO:${session?.sub || 'admin'}`);
    const otpauthUri = `otpauth://totp/${label}?secret=${secret}&issuer=${encodeURIComponent('WAIL DICO')}&digits=6&period=30`;
    res.json({ secret, otpauthUri });
  });

  app.post('/api/admin/2fa/enable', requireAdminAuth, (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const code = cleanStr(body.code, 16);
    if (!store.pendingTwoFactorSecret) {
      res.status(400).json({ error: 'Start 2FA setup first' });
      return;
    }
    if (!verifyTotpCode(store.pendingTwoFactorSecret, code)) {
      res.status(400).json({ error: 'Invalid 6-digit authenticator code' });
      return;
    }
    const backupCodes: string[] = [];
    const backupHashes: string[] = [];
    for (let i = 0; i < 6; i += 1) {
      const raw = crypto.randomBytes(4).toString('hex').toUpperCase();
      backupCodes.push(raw);
      backupHashes.push(crypto.createHash('sha256').update(raw).digest('hex'));
    }
    store.twoFactorSecret = store.pendingTwoFactorSecret;
    store.pendingTwoFactorSecret = null;
    store.twoFactorEnabled = true;
    store.twoFactorBackupHashes = backupHashes;
    saveStore(store);
    createBackupSnapshot('2fa-enable');
    res.json({ ok: true, backupCodes });
  });

  app.post('/api/admin/2fa/disable', requireAdminAuth, (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const code = cleanStr(body.code, 32);
    if (!store.twoFactorEnabled || !store.twoFactorSecret) {
      res.json({ ok: true });
      return;
    }
    if (!verifyTotpCode(store.twoFactorSecret, code)) {
      res.status(401).json({ error: 'Valid 6-digit 2FA code required to disable 2FA' });
      return;
    }
    store.twoFactorEnabled = false;
    store.twoFactorSecret = null;
    store.pendingTwoFactorSecret = null;
    store.twoFactorBackupHashes = [];
    saveStore(store);
    res.json({ ok: true });
  });

  app.post('/api/admin/change-password', requireAdminAuth, (req, res) => {
    const envPassword = (process.env.ADMIN_PASSWORD || '').trim();
    if (envPassword.length > 0) {
      res.status(400).json({ error: 'Password is managed by server environment variables' });
      return;
    }
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(ip)) {
      res.status(429).json({ error: 'Too many attempts. Please wait a few minutes.' });
      return;
    }
    const body = (req.body ?? {}) as Record<string, unknown>;
    const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';

    if (!store.adminPasswordHash || !verifyPasswordHash(currentPassword, store.adminPasswordHash)) {
      recordFailedAttempt(ip);
      res.status(401).json({ error: 'Current password is incorrect' });
      return;
    }
    if (newPassword.length < 6 || newPassword.length > 128) {
      res.status(400).json({ error: 'New password must be 6-128 characters' });
      return;
    }

    clearRateLimit(ip);
    store.adminPasswordHash = hashPassword(newPassword);
    saveStore(store);
    res.json({ ok: true });
  });

  app.get('/api/admin/dashboard', requireAdminAuth, (_req, res) => {
    const backupFiles = fs
      .readdirSync(BACKUPS_DIR)
      .filter((f) => SAFE_BACKUP_NAME_RE.test(f))
      .sort()
      .reverse()
      .map((filename) => {
        const st = fs.statSync(path.resolve(BACKUPS_DIR, filename));
        return { filename, size: st.size, createdAt: st.mtime.toISOString() };
      });

    res.json({
      analytics: {
        totalVisits: store.analytics.totalVisits,
        uniqueVisitors: store.analytics.uniqueVisitorHashes.length,
        whatsappClicks: store.analytics.whatsappClicks,
        byPage: store.analytics.byPage,
        byLang: store.analytics.byLang,
        byDevice: store.analytics.byDevice,
        byDay: store.analytics.byDay,
        recentVisits: store.analytics.recentVisits,
      },
      orders: store.orders,
      uploads: store.uploads,
      customPortfolio: store.customPortfolio,
      hiddenPortfolioIds: store.hiddenPortfolioIds,
      customVideos: store.customVideos,
      hiddenVideoIds: store.hiddenVideoIds,
      contactOverrides: store.contactOverrides,
      envManagedPassword: Boolean(
        process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length > 0,
      ),
      security: {
        twoFactorEnabled: store.twoFactorEnabled,
        keyVersion: sessionKeyVersion,
        backups: backupFiles,
      },
    });
  });

  app.post('/api/admin/backups', requireAdminAuth, (_req, res) => {
    const filename = createBackupSnapshot('manual');
    res.status(201).json({ filename });
  });

  app.get('/api/admin/backups/:filename', requireAdminAuth, (req, res) => {
    const filename = cleanStr(req.params.filename, 128);
    if (!SAFE_BACKUP_NAME_RE.test(filename)) {
      res.status(400).json({ error: 'Invalid backup filename' });
      return;
    }
    const targetPath = path.resolve(BACKUPS_DIR, filename);
    if (!targetPath.startsWith(BACKUPS_DIR + path.sep) || !fs.existsSync(targetPath)) {
      res.status(404).json({ error: 'Backup not found' });
      return;
    }
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Type', 'application/json');
    res.sendFile(targetPath);
  });

  app.post('/api/admin/analytics/reset', requireAdminAuth, (_req, res) => {
    createBackupSnapshot('pre-reset');
    store.analytics = {
      totalVisits: 0,
      whatsappClicks: 0,
      uniqueVisitorHashes: [],
      byPage: {},
      byLang: {},
      byDevice: {},
      byDay: {},
      recentVisits: [],
    };
    saveStore(store);
    res.json({ ok: true });
  });

  app.patch('/api/admin/orders/:id', requireAdminAuth, (req, res) => {
    const id = cleanStr(req.params.id, 64);
    if (!SAFE_RESOURCE_ID_RE.test(id)) {
      res.status(400).json({ error: 'Invalid order identifier' });
      return;
    }
    const body = (req.body ?? {}) as Record<string, unknown>;
    const status = cleanStr(body.status, 32) as OrderRecord['status'];
    const adminNote = cleanStr(body.adminNote, 500);
    const allowedStatuses = new Set(['new', 'contacted', 'in_production', 'completed', 'archived']);

    const idx = store.orders.findIndex((o) => o.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    if (allowedStatuses.has(status)) {
      store.orders[idx].status = status;
    }
    if (typeof body.adminNote === 'string') {
      store.orders[idx].adminNote = adminNote;
    }
    saveStore(store);
    res.json(store.orders[idx]);
  });

  app.delete('/api/admin/orders/:id', requireAdminAuth, (req, res) => {
    const id = cleanStr(req.params.id, 64);
    if (!SAFE_RESOURCE_ID_RE.test(id)) {
      res.status(400).json({ error: 'Invalid order identifier' });
      return;
    }
    const exists = store.orders.some((o) => o.id === id);
    if (!exists) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }
    createBackupSnapshot('pre-order-del');
    store.orders = store.orders.filter((o) => o.id !== id);
    saveStore(store);
    res.json({ ok: true });
  });

  app.delete('/api/admin/uploads/:filename', requireAdminAuth, (req, res) => {
    const filename = cleanStr(req.params.filename, 128);
    if (!SAFE_UPLOAD_NAME_RE.test(filename)) {
      res.status(400).json({ error: 'Invalid filename' });
      return;
    }
    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    if (fs.existsSync(targetPath)) {
      fs.unlinkSync(targetPath);
    }
    createBackupSnapshot('pre-upload-del');
    const url = `/uploads/${filename}`;
    store.uploads = store.uploads.filter((u) => u.filename !== filename);
    store.customPortfolio = store.customPortfolio.filter((p) => p.imageSrc !== url);
    store.customVideos = store.customVideos.filter((v) => v.videoSrc !== url && v.posterSrc !== url);
    saveStore(store);
    res.json({ ok: true });
  });

  app.post('/api/admin/portfolio', requireAdminAuth, (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const titleAr = cleanStr(body.titleAr, 140) || cleanStr(body.titleFr, 140);
    const titleFr = cleanStr(body.titleFr, 140) || titleAr;
    const titleEn = cleanStr(body.titleEn, 140) || titleFr;
    const brandLabel = cleanStr(body.brandLabel, 60) || 'WAIL DICO';
    const imageSrc = cleanStr(body.imageSrc, 400);
    const category = cleanStr(body.category, 32) as CustomPortfolioRecord['category'];
    const validCats = new Set(['food', 'perfumes', 'pharma', 'automotive', 'facades', 'exhibitions']);

    if (!titleAr || !isSafeLocalMediaPath(imageSrc)) {
      res.status(400).json({ error: 'Valid title and uploaded image URL are required' });
      return;
    }

    const item: CustomPortfolioRecord = {
      id: `custom-${crypto.randomUUID().slice(0, 8)}`,
      brandLabel,
      category: validCats.has(category) ? category : 'perfumes',
      shelvesCount: Math.max(0, Math.min(8, Number(body.shelvesCount) || 4)),
      maxLoadKg: Math.max(10, Math.min(250, Number(body.maxLoadKg) || 55)),
      shapeStyle: 'custom-bottle',
      accentColor: '#F59E0B',
      imageSrc,
      createdAt: new Date().toISOString(),
      titleAr,
      titleFr,
      titleEn,
      dimensions: cleanStr(body.dimensions, 60) || '180 × 60 × 40 سم',
      material: cleanStr(body.material, 80) || 'Forex PVC 10mm + UV HD',
      summaryAr: cleanStr(body.summaryAr, 360) || 'تصميم وتنفيذ مخصص في ورشة WAIL DICO.',
      summaryFr:
        cleanStr(body.summaryFr, 360) || 'Fabrication sur mesure dans notre atelier WAIL DICO.',
      summaryEn:
        cleanStr(body.summaryEn, 360) || 'Custom display fabricated in our WAIL DICO workshop.',
    };

    store.customPortfolio = [item, ...store.customPortfolio];
    saveStore(store);
    res.status(201).json(item);
  });

  app.patch('/api/admin/portfolio/:id/visibility', requireAdminAuth, (req, res) => {
    const id = cleanStr(req.params.id, 80);
    if (!SAFE_RESOURCE_ID_RE.test(id)) {
      res.status(400).json({ error: 'Invalid portfolio identifier' });
      return;
    }
    const hidden = Boolean((req.body as Record<string, unknown>)?.hidden);
    if (hidden) {
      if (!store.hiddenPortfolioIds.includes(id)) {
        store.hiddenPortfolioIds = [...store.hiddenPortfolioIds, id];
      }
    } else {
      store.hiddenPortfolioIds = store.hiddenPortfolioIds.filter((item) => item !== id);
    }
    saveStore(store);
    res.json({ hiddenPortfolioIds: store.hiddenPortfolioIds });
  });

  app.delete('/api/admin/portfolio/:id', requireAdminAuth, (req, res) => {
    const id = cleanStr(req.params.id, 80);
    if (!SAFE_RESOURCE_ID_RE.test(id)) {
      res.status(400).json({ error: 'Invalid portfolio identifier' });
      return;
    }
    const exists = store.customPortfolio.some((item) => item.id === id);
    if (!exists) {
      res.status(404).json({ error: 'Portfolio item not found' });
      return;
    }
    createBackupSnapshot('pre-portf-del');
    store.customPortfolio = store.customPortfolio.filter((item) => item.id !== id);
    saveStore(store);
    res.json({ ok: true });
  });

  app.post('/api/admin/videos', requireAdminAuth, (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const titleAr = cleanStr(body.titleAr, 140) || cleanStr(body.titleFr, 140);
    const titleFr = cleanStr(body.titleFr, 140) || titleAr;
    const titleEn = cleanStr(body.titleEn, 140) || titleFr;
    const videoSrc = cleanStr(body.videoSrc, 400);
    const posterSrc = cleanStr(body.posterSrc, 400);

    if (!titleAr || !isSafeLocalMediaPath(videoSrc)) {
      res.status(400).json({ error: 'Valid title and uploaded video URL are required' });
      return;
    }
    if (posterSrc && !isSafeLocalMediaPath(posterSrc)) {
      res.status(400).json({ error: 'Invalid poster URL' });
      return;
    }

    const video: CustomVideoRecord = {
      id: `vid-${crypto.randomUUID().slice(0, 8)}`,
      videoSrc,
      posterSrc: posterSrc || undefined,
      createdAt: new Date().toISOString(),
      titleAr,
      titleFr,
      titleEn,
      categoryLabelAr: cleanStr(body.categoryLabel, 80) || 'فيديو من الورشة',
      categoryLabelFr: cleanStr(body.categoryLabel, 80) || 'Vidéo Atelier WAIL DICO',
      categoryLabelEn: cleanStr(body.categoryLabel, 80) || 'Workshop Reel',
      summaryAr: cleanStr(body.summaryAr, 360) || 'مقطع مباشر من تصنيع وتركيب مشاريع WAIL DICO.',
      summaryFr: cleanStr(body.summaryFr, 360) || 'Aperçu vidéo de notre atelier WAIL DICO.',
      summaryEn: cleanStr(body.summaryEn, 360) || 'Video showcase from WAIL DICO workshop.',
    };

    store.customVideos = [video, ...store.customVideos];
    saveStore(store);
    res.status(201).json(video);
  });

  app.patch('/api/admin/videos/:id/visibility', requireAdminAuth, (req, res) => {
    const id = cleanStr(req.params.id, 80);
    if (!SAFE_RESOURCE_ID_RE.test(id)) {
      res.status(400).json({ error: 'Invalid video identifier' });
      return;
    }
    const hidden = Boolean((req.body as Record<string, unknown>)?.hidden);
    if (hidden) {
      if (!store.hiddenVideoIds.includes(id)) {
        store.hiddenVideoIds = [...store.hiddenVideoIds, id];
      }
    } else {
      store.hiddenVideoIds = store.hiddenVideoIds.filter((item) => item !== id);
    }
    saveStore(store);
    res.json({ hiddenVideoIds: store.hiddenVideoIds });
  });

  app.delete('/api/admin/videos/:id', requireAdminAuth, (req, res) => {
    const id = cleanStr(req.params.id, 80);
    if (!SAFE_RESOURCE_ID_RE.test(id)) {
      res.status(400).json({ error: 'Invalid video identifier' });
      return;
    }
    const exists = store.customVideos.some((v) => v.id === id);
    if (!exists) {
      res.status(404).json({ error: 'Video not found' });
      return;
    }
    createBackupSnapshot('pre-vid-del');
    store.customVideos = store.customVideos.filter((v) => v.id !== id);
    saveStore(store);
    res.json({ ok: true });
  });

  app.patch('/api/admin/contact', requireAdminAuth, (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const next: ContactOverrides = { ...store.contactOverrides };
    const fields: (keyof ContactOverrides)[] = [
      'brandName',
      'phoneDisplay',
      'phoneHref',
      'whatsappRaw',
      'facebookUrl',
      'instagramUrl',
      'tiktokUrl',
      'mapsUrl',
      'addressFr',
      'addressAr',
      'addressEn',
    ];
    for (const key of fields) {
      if (typeof body[key] === 'string') {
        const cleaned = cleanStr(body[key], 300);
        if ((key.endsWith('Url') || key === 'mapsUrl') && cleaned) {
          try {
            const parsedUrl = new URL(cleaned);
            if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
              continue;
            }
          } catch {
            continue;
          }
        }
        if (key === 'phoneHref' && cleaned && !/^tel:[+\d]+$/.test(cleaned)) {
          continue;
        }
        if (key === 'whatsappRaw' && cleaned) {
          next[key] = cleaned.replace(/\D/g, '');
          continue;
        }
        next[key] = cleaned;
      }
    }
    if (next.phoneDisplay && !body.phoneHref) {
      const strippedPhone = next.phoneDisplay.replace(/[^+\d]/g, '');
      if (strippedPhone.length >= 9) {
        next.phoneHref = `tel:${strippedPhone}`;
      }
    }
    store.contactOverrides = next;
    saveStore(store);
    res.json(store.contactOverrides);
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found' });
  });

  if (includeErrorHandler) {
    attachSafeErrorHandler(app);
  }

  return app;
}

let cachedServerlessApp: Express | null = null;

export default function handler(req: IncomingMessage, res: ServerResponse) {
  if (!cachedServerlessApp) {
    cachedServerlessApp = createApiApp({ includeErrorHandler: true });
  }
  const parsedUrl = new URL(req.url || '/', 'http://localhost');
  const routeOverride = parsedUrl.searchParams.get('__route');
  if (routeOverride !== null) {
    parsedUrl.searchParams.delete('__route');
  }

  let targetPath = parsedUrl.pathname;
  if (
    routeOverride &&
    !routeOverride.includes('\0') &&
    !routeOverride.includes('..') &&
    !routeOverride.includes('\\') &&
    !routeOverride.startsWith('//')
  ) {
    if (
      routeOverride === '/api' ||
      routeOverride.startsWith('/api/') ||
      routeOverride.startsWith('/uploads/')
    ) {
      targetPath = routeOverride;
    } else if (routeOverride.startsWith('/')) {
      targetPath = `/api${routeOverride}`;
    } else {
      targetPath = `/api/${routeOverride}`;
    }
  } else if (
    targetPath !== '/' &&
    targetPath !== '/api' &&
    !targetPath.startsWith('/api/') &&
    !targetPath.startsWith('/uploads/')
  ) {
    targetPath = targetPath.startsWith('/') ? `/api${targetPath}` : `/api/${targetPath}`;
  }

  const remainingQuery = parsedUrl.searchParams.toString();
  req.url = remainingQuery ? `${targetPath}?${remainingQuery}` : targetPath;

  const mutableReq = req as IncomingMessage & { query?: Record<string, unknown> };
  if (mutableReq.query && typeof mutableReq.query === 'object' && '__route' in mutableReq.query) {
    delete mutableReq.query.__route;
  }

  return cachedServerlessApp(
    req as Parameters<Express>[0],
    res as Parameters<Express>[1],
  );
}
