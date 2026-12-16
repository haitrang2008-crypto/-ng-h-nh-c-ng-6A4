import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';

interface StoredStudent {
  name: string;
  username: string;
  passwordHash: string;
  passwordSalt: string;
  createdAt: string;
}

interface StoredRecord {
  id: string;
  time: string;
  cls: string;
  student: string;
  owner: string;
  type: 'Chia sẻ' | 'Hỏi đáp';
  title: string;
  content: string;
  status: 'Chưa xử lý' | 'Đã phản hồi';
  sheetSynced?: boolean;
}

interface StoredPost {
  id: string;
  title: string;
  body: string;
  author: string;
  owner: string;
  time: string;
  mediaKind: '' | 'image' | 'video';
  mediaData: string;
  status: 'Chờ duyệt' | 'Đã duyệt' | 'Không duyệt';
  reason: string;
}

interface StoredResource {
  id: string;
  kind: 'video' | 'infographic';
  title: string;
  desc: string;
  data: string;
  owner: string;
  author: string;
  time: string;
  status: 'Chờ duyệt' | 'Đã duyệt' | 'Không duyệt';
  reason: string;
}

interface StoredSurvey {
  id: string;
  student: string;
  className: string;
  time: string;
  answers: Record<string, string[]>;
  other: string;
}

interface DriveMeta {
  folderId?: string;
  folderUrl?: string;
  bannerFileId?: string;
  backupFileId?: string;
  sheetConfig?: {
    spreadsheetId: string;
    spreadsheetUrl: string;
    spreadsheetName: string;
    sheetTitle: string;
  } | null;
  lastSyncedAt?: string;
}

interface StoreState {
  visitCount: number;
  bannerData: string;
  adminPasswordHash: string;
  adminPasswordSalt: string;
  accounts: StoredStudent[];
  records: StoredRecord[];
  posts: StoredPost[];
  resources: StoredResource[];
  surveys: StoredSurvey[];
  driveMeta: DriveMeta;
}

interface AuthSessionPayload {
  sub: string;
  role: 'student' | 'admin';
  exp: number;
}

interface AuthenticatedRequest extends Request {
  auth?: AuthSessionPayload;
}

const PORT = Number(process.env.PORT || 3000);
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'trangnt110984@gmail.com').trim();
const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_PATH = path.resolve(DATA_DIR, 'goc6a4_store.json');

if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid data storage path configuration');
}

function defaultState(): StoreState {
  return {
    visitCount: 0,
    bannerData: '',
    adminPasswordHash: '',
    adminPasswordSalt: '',
    accounts: [],
    records: [],
    posts: [],
    resources: [],
    surveys: [],
    driveMeta: {},
  };
}

function loadStore(): StoreState {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      return defaultState();
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<StoreState>;
    return {
      ...defaultState(),
      ...parsed,
      accounts: Array.isArray(parsed.accounts) ? parsed.accounts : [],
      records: Array.isArray(parsed.records) ? parsed.records : [],
      posts: Array.isArray(parsed.posts) ? parsed.posts : [],
      resources: Array.isArray(parsed.resources) ? parsed.resources : [],
      surveys: Array.isArray(parsed.surveys) ? parsed.surveys : [],
      driveMeta: parsed.driveMeta || {},
    };
  } catch {
    return defaultState();
  }
}

let store: StoreState = loadStore();

function saveStore(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tempPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(store), 'utf-8');
  fs.renameSync(tempPath, STORE_PATH);
}

function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { hash, salt: actualSalt };
}

function verifyPassword(password: string, expectedHash: string, salt: string): boolean {
  if (!expectedHash || !salt) return false;
  const computed = crypto.scryptSync(password, salt, 64);
  const target = Buffer.from(expectedHash, 'hex');
  if (computed.length !== target.length) return false;
  return crypto.timingSafeEqual(computed, target);
}

function verifyEnvSecret(input: string, envValue: string): boolean {
  const a = crypto.createHash('sha256').update(input).digest();
  const b = crypto.createHash('sha256').update(envValue).digest();
  return crypto.timingSafeEqual(a, b);
}

function signToken(sub: string, role: 'student' | 'admin'): string {
  const payload: AuthSessionPayload = {
    sub,
    role,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): AuthSessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf-8')
    ) as AuthSessionPayload;
    if (!payload.sub || !payload.role || Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function extractBearer(req: Request): AuthSessionPayload | null {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  return verifyToken(header.slice(7).trim());
}

function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const auth = extractBearer(req);
  if (!auth) {
    res.status(401).json({ error: 'Vui lòng đăng nhập để tiếp tục.' });
    return;
  }
  req.auth = auth;
  next();
}

function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const auth = extractBearer(req);
  if (!auth || auth.role !== 'admin') {
    res.status(403).json({ error: 'Chỉ quản trị viên mới có quyền thực hiện.' });
    return;
  }
  req.auth = auth;
  next();
}

function isSafeImageSource(value: string): boolean {
  if (!value) return true;
  if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(value)) {
    return true;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function isSafeMediaSource(value: string, kind: '' | 'image' | 'video'): boolean {
  if (!value) return kind === '';
  if (kind === 'image') {
    return isSafeImageSource(value);
  }
  if (kind === 'video') {
    if (/^data:video\/(mp4|webm);base64,[A-Za-z0-9+/=]+$/.test(value)) {
      return true;
    }
    try {
      const parsed = new URL(value);
      return parsed.protocol === 'https:';
    } catch {
      return false;
    }
  }
  return false;
}

function isAdminConfigured(): boolean {
  const envPass = process.env.ADMIN_PASSWORD || '';
  return Boolean(envPass) || Boolean(store.adminPasswordHash);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '6mb' }));

  // Public state for all visitors on any device
  app.get('/api/public', (_req: Request, res: Response) => {
    res.json({
      visitCount: store.visitCount,
      bannerData: store.bannerData,
      approvedPosts: store.posts.filter((p) => p.status === 'Đã duyệt'),
      approvedResources: store.resources.filter((r) => r.status === 'Đã duyệt'),
      surveys: store.surveys,
      driveMeta: {
        folderUrl: store.driveMeta.folderUrl || '',
        lastSyncedAt: store.driveMeta.lastSyncedAt || '',
      },
    });
  });

  app.post('/api/visits', (_req: Request, res: Response) => {
    store.visitCount += 1;
    saveStore();
    res.json({ visitCount: store.visitCount });
  });

  // Auth status & claim/login/register
  app.get('/api/auth/admin-status', (_req: Request, res: Response) => {
    res.json({
      configured: isAdminConfigured(),
      adminEmail: ADMIN_EMAIL,
    });
  });

  app.post('/api/auth/claim-admin', (req: Request, res: Response) => {
    if (isAdminConfigured()) {
      res.status(409).json({
        error: 'Mật khẩu quản trị đã được thiết lập trước đó.',
      });
      return;
    }
    const email = String(req.body?.username || '').trim();
    const password = String(req.body?.password || '');
    if (email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
      res.status(400).json({
        error: `Tài khoản quản trị phải là ${ADMIN_EMAIL}.`,
      });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({
        error: 'Mật khẩu quản trị cần từ 6 đến 128 ký tự.',
      });
      return;
    }
    const { hash, salt } = hashPassword(password);
    store.adminPasswordHash = hash;
    store.adminPasswordSalt = salt;
    saveStore();
    const token = signToken(ADMIN_EMAIL, 'admin');
    res.json({ token, role: 'admin', user: ADMIN_EMAIL });
  });

  app.post('/api/auth/register', (req: Request, res: Response) => {
    const name = String(req.body?.name || '').trim();
    const username = String(req.body?.username || '').trim();
    const password = String(req.body?.password || '');

    if (!name || name.length > 80) {
      res.status(400).json({ error: 'Họ và tên không hợp lệ.' });
      return;
    }
    if (username.length < 4 || username.length > 40) {
      res.status(400).json({ error: 'Tên tài khoản cần từ 4 đến 40 ký tự.' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Mật khẩu cần từ 6 đến 128 ký tự.' });
      return;
    }
    if (
      username.toLowerCase() === ADMIN_EMAIL.toLowerCase() ||
      store.accounts.some(
        (a) => a.username.toLowerCase() === username.toLowerCase()
      )
    ) {
      res.status(409).json({ error: 'Tên tài khoản này đã được sử dụng.' });
      return;
    }

    const { hash, salt } = hashPassword(password);
    store.accounts.push({
      name,
      username,
      passwordHash: hash,
      passwordSalt: salt,
      createdAt: new Date().toISOString(),
    });
    saveStore();
    res.status(201).json({ username });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const role = req.body?.role === 'admin' ? 'admin' : 'student';
    const username = String(req.body?.username || '').trim();
    const password = String(req.body?.password || '');

    if (role === 'admin') {
      if (username.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
        res.status(401).json({ error: 'Thông tin đăng nhập quản trị không đúng.' });
        return;
      }
      const envPass = process.env.ADMIN_PASSWORD || '';
      const valid = envPass
        ? verifyEnvSecret(password, envPass)
        : verifyPassword(
            password,
            store.adminPasswordHash,
            store.adminPasswordSalt
          );
      if (!valid) {
        res.status(401).json({ error: 'Thông tin đăng nhập quản trị không đúng.' });
        return;
      }
      const token = signToken(ADMIN_EMAIL, 'admin');
      res.json({ token, role: 'admin', user: ADMIN_EMAIL });
      return;
    }

    const account = store.accounts.find(
      (a) => a.username.toLowerCase() === username.toLowerCase()
    );
    if (
      !account ||
      !verifyPassword(password, account.passwordHash, account.passwordSalt)
    ) {
      res.status(401).json({
        error:
          'Tài khoản hoặc mật khẩu chưa đúng. Nếu chưa có tài khoản, hãy chọn Đăng ký tài khoản.',
      });
      return;
    }
    const token = signToken(account.username, 'student');
    res.json({ token, role: 'student', user: account.username });
  });

  // Activity Posts
  app.get('/api/posts/mine', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.auth!.sub;
    res.json({
      posts: store.posts.filter((p) => p.owner === user),
    });
  });

  app.post('/api/posts', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const title = String(req.body?.title || '').trim();
    const body = String(req.body?.body || '').trim();
    const mediaKind =
      req.body?.mediaKind === 'image' || req.body?.mediaKind === 'video'
        ? req.body.mediaKind
        : '';
    const mediaData = String(req.body?.mediaData || '');

    if (!title || title.length > 120 || !body || body.length > 2000) {
      res.status(400).json({ error: 'Tiêu đề hoặc nội dung bài đăng không hợp lệ.' });
      return;
    }
    if (!isSafeMediaSource(mediaData, mediaKind)) {
      res.status(400).json({ error: 'Định dạng ảnh hoặc video không hợp lệ.' });
      return;
    }
    if (mediaData.length > 2 * 1024 * 1024) {
      res.status(400).json({ error: 'Tệp đính kèm vượt quá dung lượng cho phép.' });
      return;
    }

    const post: StoredPost = {
      id: String(Date.now() + Math.random()),
      title,
      body,
      author: req.auth!.sub,
      owner: req.auth!.sub,
      time: new Date().toLocaleString('vi-VN'),
      mediaKind,
      mediaData,
      status: req.auth!.role === 'admin' ? 'Đã duyệt' : 'Chờ duyệt',
      reason: '',
    };
    store.posts.unshift(post);
    saveStore();
    res.status(201).json({ post });
  });

  // Library Resources
  app.get('/api/resources/mine', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.auth!.sub;
    res.json({
      resources: store.resources.filter((r) => r.owner === user),
    });
  });

  app.post('/api/resources', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const kind = req.body?.kind === 'video' ? 'video' : 'infographic';
    const title = String(req.body?.title || '').trim();
    const desc = String(req.body?.desc || '').trim();
    const data = String(req.body?.data || '');

    if (!title || title.length > 120 || desc.length > 1000) {
      res.status(400).json({ error: 'Thông tin tài liệu không hợp lệ.' });
      return;
    }
    if (!data || !isSafeMediaSource(data, kind === 'video' ? 'video' : 'image')) {
      res.status(400).json({ error: 'Tệp tài liệu không hợp lệ.' });
      return;
    }
    if (data.length > 2.4 * 1024 * 1024) {
      res.status(400).json({ error: 'Tệp vượt quá giới hạn 1,5 MB.' });
      return;
    }

    const resource: StoredResource = {
      id: String(Date.now() + Math.random()),
      kind,
      title,
      desc,
      data,
      owner: req.auth!.sub,
      author: req.auth!.sub,
      time: new Date().toLocaleString('vi-VN'),
      status: req.auth!.role === 'admin' ? 'Đã duyệt' : 'Chờ duyệt',
      reason: '',
    };
    store.resources.unshift(resource);
    saveStore();
    res.status(201).json({ resource });
  });

  // Student Shares & Questions
  app.get('/api/records/mine', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.auth!.sub;
    res.json({
      records: store.records.filter(
        (r) => r.owner === user || r.student === user
      ),
    });
  });

  app.post('/api/records', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const cls = String(req.body?.cls || '6A4').slice(0, 20);
    const student = String(req.body?.student || req.auth!.sub).trim().slice(0, 60);
    const type = req.body?.type === 'Chia sẻ' ? 'Chia sẻ' : 'Hỏi đáp';
    const title = String(req.body?.title || '').trim();
    const content = String(req.body?.content || '').trim();

    if (!title || title.length > 120 || !content || content.length > 3000) {
      res.status(400).json({ error: 'Tiêu đề hoặc nội dung không hợp lệ.' });
      return;
    }

    const record: StoredRecord = {
      id: String(Date.now() + Math.random()),
      time: new Date().toLocaleString('vi-VN'),
      cls,
      student,
      owner: req.auth!.sub,
      type,
      title,
      content,
      status: 'Chưa xử lý',
      sheetSynced: false,
    };
    store.records.unshift(record);
    saveStore();
    res.status(201).json({ record });
  });

  // Surveys
  app.post('/api/surveys', (req: Request, res: Response) => {
    const student = String(req.body?.student || '').trim();
    const className = String(req.body?.className || '6A4').trim();
    const other = String(req.body?.other || '').trim().slice(0, 1000);
    const rawAnswers = req.body?.answers;

    if (!student || student.length > 60 || !className || className.length > 20) {
      res.status(400).json({ error: 'Thông tin học sinh không hợp lệ.' });
      return;
    }
    if (!rawAnswers || typeof rawAnswers !== 'object') {
      res.status(400).json({ error: 'Dữ liệu khảo sát không hợp lệ.' });
      return;
    }

    const answers: Record<string, string[]> = {};
    for (const [key, val] of Object.entries(rawAnswers)) {
      if (Array.isArray(val)) {
        answers[String(key)] = val.map((item) => String(item).slice(0, 200));
      }
    }

    const survey: StoredSurvey = {
      id: String(Date.now() + Math.random()),
      student,
      className,
      time: new Date().toLocaleString('vi-VN'),
      answers,
      other,
    };
    store.surveys.push(survey);
    saveStore();
    res.status(201).json({ survey });
  });

  // Admin endpoints
  app.get('/api/admin/data', requireAdmin, (_req: AuthenticatedRequest, res: Response) => {
    res.json({
      bannerData: store.bannerData,
      records: store.records,
      posts: store.posts,
      resources: store.resources,
      surveys: store.surveys,
      visitCount: store.visitCount,
      driveMeta: store.driveMeta,
    });
  });

  app.post('/api/admin/banner', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const bannerData = String(req.body?.bannerData || '');
    if (!isSafeImageSource(bannerData)) {
      res.status(400).json({ error: 'Định dạng ảnh banner không hợp lệ.' });
      return;
    }
    if (bannerData.length > 3 * 1024 * 1024) {
      res.status(400).json({ error: 'Ảnh banner vượt quá dung lượng cho phép.' });
      return;
    }
    store.bannerData = bannerData;
    if (typeof req.body?.bannerFileId === 'string') {
      store.driveMeta.bannerFileId = req.body.bannerFileId;
    }
    saveStore();
    res.json({ bannerData: store.bannerData });
  });

  app.post('/api/admin/posts/:id/status', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = String(req.params.id);
    const status = req.body?.status === 'Đã duyệt' ? 'Đã duyệt' : 'Không duyệt';
    const reason = String(req.body?.reason || '').slice(0, 500);
    const target = store.posts.find((p) => p.id === id);
    if (!target) {
      res.status(404).json({ error: 'Không tìm thấy bài đăng.' });
      return;
    }
    target.status = status;
    target.reason = status === 'Đã duyệt' ? '' : reason;
    saveStore();
    res.json({ post: target });
  });

  app.post('/api/admin/resources/:id/status', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = String(req.params.id);
    const status = req.body?.status === 'Đã duyệt' ? 'Đã duyệt' : 'Không duyệt';
    const reason = String(req.body?.reason || '').slice(0, 500);
    const target = store.resources.find((r) => r.id === id);
    if (!target) {
      res.status(404).json({ error: 'Không tìm thấy tài liệu.' });
      return;
    }
    target.status = status;
    target.reason = status === 'Đã duyệt' ? '' : reason;
    saveStore();
    res.json({ resource: target });
  });

  app.post('/api/admin/records/:id/status', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = String(req.params.id);
    const target = store.records.find((r) => r.id === id);
    if (!target) {
      res.status(404).json({ error: 'Không tìm thấy bản ghi.' });
      return;
    }
    if (req.body?.status === 'Đã phản hồi' || req.body?.status === 'Chưa xử lý') {
      target.status = req.body.status;
    }
    if (typeof req.body?.sheetSynced === 'boolean') {
      target.sheetSynced = req.body.sheetSynced;
    }
    saveStore();
    res.json({ record: target });
  });

  app.post('/api/admin/records/mark-synced', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const ids = Array.isArray(req.body?.ids)
      ? new Set(req.body.ids.map((x: unknown) => String(x)))
      : new Set<string>();
    for (const r of store.records) {
      if (ids.has(r.id)) {
        r.sheetSynced = true;
      }
    }
    saveStore();
    res.json({ ok: true });
  });

  app.post('/api/admin/drive-meta', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const incoming = req.body?.driveMeta;
    if (incoming && typeof incoming === 'object') {
      store.driveMeta = {
        ...store.driveMeta,
        ...incoming,
      };
      saveStore();
    }
    res.json({ driveMeta: store.driveMeta });
  });

  app.post('/api/admin/restore-from-drive', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const backup = req.body?.backup;
    if (!backup || typeof backup !== 'object') {
      res.status(400).json({ error: 'Dữ liệu sao lưu không hợp lệ.' });
      return;
    }
    if (typeof backup.bannerData === 'string' && isSafeImageSource(backup.bannerData)) {
      store.bannerData = backup.bannerData;
    }
    if (Array.isArray(backup.posts)) {
      store.posts = backup.posts;
    }
    if (Array.isArray(backup.resources)) {
      store.resources = backup.resources;
    }
    if (Array.isArray(backup.records)) {
      store.records = backup.records;
    }
    if (Array.isArray(backup.surveys)) {
      store.surveys = backup.surveys;
    }
    if (typeof backup.visitCount === 'number' && backup.visitCount > store.visitCount) {
      store.visitCount = backup.visitCount;
    }
    if (backup.sheetConfig) {
      store.driveMeta.sheetConfig = backup.sheetConfig;
    }
    store.driveMeta.lastSyncedAt = new Date().toLocaleString('vi-VN');
    saveStore();
    res.json({
      bannerData: store.bannerData,
      posts: store.posts,
      resources: store.resources,
      records: store.records,
      surveys: store.surveys,
      visitCount: store.visitCount,
      driveMeta: store.driveMeta,
    });
  });

  // Frontend serving (Vite middleware in dev, dist in production)
  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
