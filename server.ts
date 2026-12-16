import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MEDIA_ROOT = path.resolve(__dirname, '.campus-media');
const VIDEOS_DIR = path.join(MEDIA_ROOT, 'videos');
const META_DIR = path.join(MEDIA_ROOT, 'meta');
const ADMIN_CRED_FILE = path.join(MEDIA_ROOT, 'admin-auth.json');

fs.mkdirSync(VIDEOS_DIR, { recursive: true });
fs.mkdirSync(META_DIR, { recursive: true });

interface FirebaseAppletConfig {
  apiKey?: string;
}

let firebaseApiKey = '';
try {
  const cfgRaw = fs.readFileSync(path.join(__dirname, 'firebase-applet-config.json'), 'utf8');
  const cfg = JSON.parse(cfgRaw) as FirebaseAppletConfig;
  firebaseApiKey = cfg.apiKey || '';
} catch {
  console.warn('firebase-applet-config.json not found at startup; auth lookup disabled.');
}

const ADMIN_SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET || crypto.randomBytes(32).toString('hex');

interface AdminCredRecord {
  salt: string;
  hash: string;
  claimedByUid: string;
  claimedAt: string;
}

interface VideoMeta {
  id: string;
  ownerUid: string;
  mimeType: string;
  size: number;
  status: 'uploading' | 'ready';
  createdAt: string;
}

interface AuthenticatedRequest extends Request {
  uid?: string;
  email?: string;
}

const ALLOWED_VIDEO_MIMES = new Set([
  'video/mp4',
  'video/x-m4v',
  'video/m4v',
  'video/webm',
  'video/quicktime',
  'video/x-matroska',
  'video/ogg',
  'video/3gpp',
  'video/mpeg',
  'video/avi',
  'video/x-msvideo',
]);

function isValidVideoId(id: string): boolean {
  return typeof id === 'string' && /^[a-zA-Z0-9_-]{6,80}$/.test(id);
}

function safeResolveIn(baseDir: string, fileName: string): string | null {
  const resolved = path.resolve(baseDir, fileName);
  if (!resolved.startsWith(baseDir + path.sep)) {
    return null;
  }
  return resolved;
}

function readStoredAdminCred(): AdminCredRecord | null {
  try {
    if (!fs.existsSync(ADMIN_CRED_FILE)) return null;
    const parsed = JSON.parse(fs.readFileSync(ADMIN_CRED_FILE, 'utf8')) as AdminCredRecord;
    if (parsed?.salt && parsed?.hash) return parsed;
    return null;
  } catch {
    return null;
  }
}

function hashPasscode(passcode: string, saltHex: string): Buffer {
  return crypto.scryptSync(passcode, Buffer.from(saltHex, 'hex'), 64);
}

function constantTimeStringMatch(a: string, b: string): boolean {
  const aHash = crypto.createHash('sha256').update(a).digest();
  const bHash = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(aHash, bHash);
}

function signAdminSession(uid: string): string {
  const payload = Buffer.from(
    JSON.stringify({ uid, exp: Date.now() + 4 * 60 * 60 * 1000 })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', ADMIN_SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminSessionToken(token: string, expectedUid: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', ADMIN_SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  if (!constantTimeStringMatch(sig, expectedSig)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      uid?: string;
      exp?: number;
    };
    return parsed.uid === expectedUid && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

interface CachedAuthUser {
  uid: string;
  email: string;
  expiresAt: number;
}

const VERIFIED_TOKEN_CACHE = new Map<string, CachedAuthUser>();
const TOKEN_CACHE_TTL_MS = 4 * 60 * 1000;
const MAX_TOKEN_CACHE_SIZE = 500;
const ACTIVE_UPLOADS = new Map<string, VideoMeta>();

function hashTokenKey(idToken: string): string {
  return crypto.createHash('sha256').update(idToken).digest('hex');
}

function getCachedVerifiedUser(tokenHash: string): CachedAuthUser | null {
  const entry = VERIFIED_TOKEN_CACHE.get(tokenHash);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    VERIFIED_TOKEN_CACHE.delete(tokenHash);
    return null;
  }
  return entry;
}

function setCachedVerifiedUser(tokenHash: string, uid: string, email: string): void {
  if (VERIFIED_TOKEN_CACHE.size >= MAX_TOKEN_CACHE_SIZE) {
    const now = Date.now();
    for (const [k, v] of VERIFIED_TOKEN_CACHE.entries()) {
      if (v.expiresAt <= now || VERIFIED_TOKEN_CACHE.size >= MAX_TOKEN_CACHE_SIZE) {
        VERIFIED_TOKEN_CACHE.delete(k);
      }
      if (VERIFIED_TOKEN_CACHE.size < MAX_TOKEN_CACHE_SIZE - 50) break;
    }
  }
  VERIFIED_TOKEN_CACHE.set(tokenHash, {
    uid,
    email,
    expiresAt: Date.now() + TOKEN_CACHE_TTL_MS,
  });
}

async function verifyFirebaseUser(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const idToken = header.slice(7).trim();
  if (!idToken || !firebaseApiKey) {
    res.status(401).json({ error: 'Invalid authentication token.' });
    return;
  }

  const tokenHash = hashTokenKey(idToken);
  const cached = getCachedVerifiedUser(tokenHash);
  if (cached) {
    req.uid = cached.uid;
    req.email = cached.email;
    next();
    return;
  }

  try {
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseApiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );

    if (!resp.ok) {
      res.status(401).json({ error: 'Invalid or expired sign-in session.' });
      return;
    }

    const data = (await resp.json()) as {
      users?: Array<{ localId?: string; email?: string; emailVerified?: boolean }>;
    };
    const user = data.users?.[0];
    if (!user?.localId || !user.emailVerified) {
      res.status(403).json({ error: 'Verified Google account required.' });
      return;
    }

    const verifiedEmail = user.email || '';
    setCachedVerifiedUser(tokenHash, user.localId, verifiedEmail);
    req.uid = user.localId;
    req.email = verifiedEmail;
    next();
  } catch {
    res.status(500).json({ error: 'Unable to verify authentication right now.' });
  }
}

function requireAdminSession(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const token = String(req.headers['x-admin-token'] || '');
  if (!req.uid || !token || !verifyAdminSessionToken(token, req.uid)) {
    res.status(403).json({ error: 'Admin session required.' });
    return;
  }
  next();
}

async function startServer(): Promise<void> {
  const app = express();
  const httpServer = http.createServer(app);
  app.set('trust proxy', 1);

  // Admin passcode status
  app.get('/api/admin/status', verifyFirebaseUser, (_req: AuthenticatedRequest, res: Response) => {
    const envPass = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPass) {
      res.json({ mode: 'env', configured: true });
      return;
    }
    const stored = readStoredAdminCred();
    if (stored) {
      res.json({ mode: 'claimed', configured: true });
      return;
    }
    res.json({ mode: 'needs_setup', configured: false });
  });

  // One-time bootstrap when ADMIN_PASSCODE is unset
  app.post(
    '/api/admin/bootstrap',
    express.json({ limit: '4kb' }),
    verifyFirebaseUser,
    async (req: AuthenticatedRequest, res: Response): Promise<void> => {
      try {
        const envPass = (process.env.ADMIN_PASSCODE || '').trim();
        if (envPass || readStoredAdminCred()) {
          res.status(409).json({ error: 'Admin passcode is already configured.' });
          return;
        }
        const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
        if (passcode.length < 3 || passcode.length > 64) {
          res.status(400).json({ error: 'Passcode must be between 3 and 64 characters.' });
          return;
        }
        const saltHex = crypto.randomBytes(16).toString('hex');
        const hashHex = hashPasscode(passcode, saltHex).toString('hex');
        const record: AdminCredRecord = {
          salt: saltHex,
          hash: hashHex,
          claimedByUid: req.uid!,
          claimedAt: new Date().toISOString(),
        };
        await fs.promises.writeFile(ADMIN_CRED_FILE, JSON.stringify(record), 'utf8');
        const adminToken = signAdminSession(req.uid!);
        res.json({ adminToken });
      } catch (err) {
        console.error('Admin bootstrap error:', err);
        res.status(500).json({ error: 'Unable to initialize admin passcode.' });
      }
    }
  );

  // Verify admin passcode on the server and return signed session token
  app.post(
    '/api/admin/unlock',
    express.json({ limit: '4kb' }),
    verifyFirebaseUser,
    (req: AuthenticatedRequest, res: Response): void => {
      const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
      if (!passcode) {
        res.status(400).json({ error: 'Please enter the admin passcode.' });
        return;
      }

      const envPass = (process.env.ADMIN_PASSCODE || '').trim();
      if (envPass) {
        if (!constantTimeStringMatch(passcode, envPass)) {
          res.status(401).json({ error: 'Incorrect admin passcode.' });
          return;
        }
        res.json({ adminToken: signAdminSession(req.uid!) });
        return;
      }

      const stored = readStoredAdminCred();
      if (!stored) {
        res.status(409).json({ error: 'Admin passcode needs initial setup.' });
        return;
      }

      const candidate = hashPasscode(passcode, stored.salt);
      const expected = Buffer.from(stored.hash, 'hex');
      if (candidate.length !== expected.length || !crypto.timingSafeEqual(candidate, expected)) {
        res.status(401).json({ error: 'Incorrect admin passcode.' });
        return;
      }

      res.json({ adminToken: signAdminSession(req.uid!) });
    }
  );

  // Admin: list uploaded server videos and storage usage
  app.get(
    '/api/admin/videos',
    verifyFirebaseUser,
    requireAdminSession,
    async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
      try {
        const files = await fs.promises.readdir(META_DIR);
        const videos: VideoMeta[] = [];
        for (const f of files) {
          if (!f.endsWith('.json')) continue;
          const filePath = safeResolveIn(META_DIR, f);
          if (!filePath) continue;
          try {
            const meta = JSON.parse(await fs.promises.readFile(filePath, 'utf8')) as VideoMeta;
            videos.push(meta);
          } catch {
            // Skip unreadable meta file
          }
        }
        videos.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
        const totalBytes = videos.reduce((acc, v) => acc + (v.size || 0), 0);
        res.json({ videos, totalBytes });
      } catch (err) {
        console.error('Admin videos list error:', err);
        res.status(500).json({ error: 'Unable to load server videos.' });
      }
    }
  );

  // Admin: delete any uploaded video file from server storage
  app.delete(
    '/api/admin/videos/:videoId',
    verifyFirebaseUser,
    requireAdminSession,
    async (req: AuthenticatedRequest, res: Response): Promise<void> => {
      try {
        const videoId = String(req.params.videoId || '');
        if (!isValidVideoId(videoId)) {
          res.status(400).json({ error: 'Invalid video ID.' });
          return;
        }
        const metaPath = safeResolveIn(META_DIR, `${videoId}.json`);
        const binPath = safeResolveIn(VIDEOS_DIR, `${videoId}.bin`);
        if (!metaPath || !binPath) {
          res.status(400).json({ error: 'Invalid video path.' });
          return;
        }
        await fs.promises.rm(metaPath, { force: true });
        await fs.promises.rm(binPath, { force: true });
        res.json({ deleted: true });
      } catch (err) {
        console.error('Admin video delete error:', err);
        res.status(500).json({ error: 'Could not delete video file.' });
      }
    }
  );

  // Fast single-request upload for videos up to 14 MB
  app.post(
    '/api/videos/fast-upload',
    verifyFirebaseUser,
    express.raw({ type: () => true, limit: '14mb' }),
    async (req: AuthenticatedRequest, res: Response): Promise<void> => {
      try {
        const mimeType = String(req.headers['x-video-mime'] || '')
          .toLowerCase()
          .split(';')[0]
          .trim();
        if (!ALLOWED_VIDEO_MIMES.has(mimeType)) {
          res.status(400).json({
            error: 'Unsupported video format. Please upload MP4, WebM, MOV, MKV, or OGG.',
          });
          return;
        }

        const videoBuffer = Buffer.isBuffer(req.body) ? req.body : Buffer.from(req.body || '');
        if (videoBuffer.length === 0) {
          res.status(400).json({ error: 'Empty video file.' });
          return;
        }

        const videoId = `vid_${Date.now().toString(36)}_${crypto.randomBytes(6).toString('hex')}`;
        const metaPath = safeResolveIn(META_DIR, `${videoId}.json`);
        const binPath = safeResolveIn(VIDEOS_DIR, `${videoId}.bin`);
        if (!metaPath || !binPath) {
          res.status(400).json({ error: 'Invalid video identifier.' });
          return;
        }

        const meta: VideoMeta = {
          id: videoId,
          ownerUid: req.uid!,
          mimeType,
          size: videoBuffer.length,
          status: 'ready',
          createdAt: new Date().toISOString(),
        };

        await Promise.all([
          fs.promises.writeFile(binPath, videoBuffer),
          fs.promises.writeFile(metaPath, JSON.stringify(meta), 'utf8'),
        ]);

        res.json({
          videoId,
          streamUrl: `/api/videos/${videoId}`,
          size: meta.size,
        });
      } catch (err) {
        console.error('Fast video upload error:', err);
        res.status(500).json({ error: 'Could not upload video.' });
      }
    }
  );

  // Initialize a new unlimited-size chunked video upload
  app.post(
    '/api/videos/init',
    verifyFirebaseUser,
    express.json({ limit: '16kb' }),
    async (req: AuthenticatedRequest, res: Response): Promise<void> => {
      try {
        const mimeType =
          typeof req.body?.mimeType === 'string'
            ? req.body.mimeType.toLowerCase().split(';')[0].trim()
            : '';
        if (!ALLOWED_VIDEO_MIMES.has(mimeType)) {
          res.status(400).json({
            error: 'Unsupported video format. Please upload MP4, WebM, MOV, MKV, or OGG.',
          });
          return;
        }

        const videoId = `vid_${Date.now().toString(36)}_${crypto.randomBytes(6).toString('hex')}`;
        const metaPath = safeResolveIn(META_DIR, `${videoId}.json`);
        const binPath = safeResolveIn(VIDEOS_DIR, `${videoId}.bin`);

        if (!metaPath || !binPath) {
          res.status(400).json({ error: 'Invalid video identifier.' });
          return;
        }

        const meta: VideoMeta = {
          id: videoId,
          ownerUid: req.uid!,
          mimeType,
          size: 0,
          status: 'uploading',
          createdAt: new Date().toISOString(),
        };

        ACTIVE_UPLOADS.set(videoId, meta);
        await Promise.all([
          fs.promises.writeFile(metaPath, JSON.stringify(meta), 'utf8'),
          fs.promises.writeFile(binPath, Buffer.alloc(0)),
        ]);

        res.json({ videoId });
      } catch (err) {
        console.error('Video init error:', err);
        res.status(500).json({ error: 'Could not initialize video upload.' });
      }
    }
  );

  // Append a binary chunk
  app.put(
    '/api/videos/chunk/:videoId',
    verifyFirebaseUser,
    express.raw({ type: () => true, limit: '12mb' }),
    async (req: AuthenticatedRequest, res: Response): Promise<void> => {
      try {
        const videoId = String(req.params.videoId || '');
        if (!isValidVideoId(videoId)) {
          res.status(400).json({ error: 'Invalid video ID.' });
          return;
        }

        const metaPath = safeResolveIn(META_DIR, `${videoId}.json`);
        const binPath = safeResolveIn(VIDEOS_DIR, `${videoId}.bin`);
        if (!metaPath || !binPath) {
          res.status(400).json({ error: 'Invalid video path.' });
          return;
        }

        let meta = ACTIVE_UPLOADS.get(videoId);
        if (!meta) {
          if (!fs.existsSync(metaPath)) {
            res.status(404).json({ error: 'Upload session not found.' });
            return;
          }
          meta = JSON.parse(await fs.promises.readFile(metaPath, 'utf8')) as VideoMeta;
          ACTIVE_UPLOADS.set(videoId, meta);
        }

        if (meta.ownerUid !== req.uid) {
          res.status(403).json({ error: 'You do not own this upload.' });
          return;
        }
        if (meta.status !== 'uploading') {
          res.status(400).json({ error: 'Upload already finalized.' });
          return;
        }

        const chunkBuffer = Buffer.isBuffer(req.body) ? req.body : Buffer.from(req.body || '');
        if (chunkBuffer.length === 0) {
          res.status(400).json({ error: 'Empty video chunk.' });
          return;
        }

        await fs.promises.appendFile(binPath, chunkBuffer);
        meta.size += chunkBuffer.length;

        res.json({ receivedBytes: meta.size });
      } catch (err) {
        console.error('Video chunk error:', err);
        res.status(500).json({ error: 'Failed while uploading video chunk.' });
      }
    }
  );

  // Finalize upload and return streaming URL
  app.post(
    '/api/videos/complete/:videoId',
    verifyFirebaseUser,
    express.json({ limit: '4kb' }),
    async (req: AuthenticatedRequest, res: Response): Promise<void> => {
      try {
        const videoId = String(req.params.videoId || '');
        if (!isValidVideoId(videoId)) {
          res.status(400).json({ error: 'Invalid video ID.' });
          return;
        }

        const metaPath = safeResolveIn(META_DIR, `${videoId}.json`);
        const binPath = safeResolveIn(VIDEOS_DIR, `${videoId}.bin`);
        if (!metaPath || !binPath || !fs.existsSync(metaPath)) {
          res.status(404).json({ error: 'Upload session not found.' });
          return;
        }

        const cachedMeta = ACTIVE_UPLOADS.get(videoId);
        const meta =
          cachedMeta || (JSON.parse(await fs.promises.readFile(metaPath, 'utf8')) as VideoMeta);
        if (meta.ownerUid !== req.uid) {
          res.status(403).json({ error: 'Forbidden.' });
          return;
        }

        const stat = await fs.promises.stat(binPath);
        meta.size = stat.size;
        meta.status = 'ready';
        ACTIVE_UPLOADS.delete(videoId);
        await fs.promises.writeFile(metaPath, JSON.stringify(meta), 'utf8');

        res.json({
          videoId,
          streamUrl: `/api/videos/${videoId}`,
          size: meta.size,
        });
      } catch (err) {
        console.error('Video complete error:', err);
        res.status(500).json({ error: 'Could not finalize video upload.' });
      }
    }
  );

  // Stream video with HTTP Range (206 Partial Content) support
  app.get('/api/videos/:videoId', async (req: Request, res: Response): Promise<void> => {
    try {
      const videoId = String(req.params.videoId || '');
      if (!isValidVideoId(videoId)) {
        res.status(400).send('Invalid video ID.');
        return;
      }

      const metaPath = safeResolveIn(META_DIR, `${videoId}.json`);
      const binPath = safeResolveIn(VIDEOS_DIR, `${videoId}.bin`);
      if (!metaPath || !binPath || !fs.existsSync(metaPath) || !fs.existsSync(binPath)) {
        res.status(404).send('Video not found.');
        return;
      }

      const meta = JSON.parse(await fs.promises.readFile(metaPath, 'utf8')) as VideoMeta;
      const stat = await fs.promises.stat(binPath);
      const fileSize = stat.size;
      const rangeHeader = req.headers.range;

      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Content-Type', meta.mimeType || 'video/mp4');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');

      if (rangeHeader) {
        const match = rangeHeader.match(/bytes=(\d+)-(\d*)/);
        if (!match) {
          res.status(416).setHeader('Content-Range', `bytes */${fileSize}`).end();
          return;
        }
        const start = Number(match[1]);
        const end = match[2]
          ? Math.min(Number(match[2]), fileSize - 1)
          : Math.min(start + 2 * 1024 * 1024 - 1, fileSize - 1);

        if (start >= fileSize || start > end) {
          res.status(416).setHeader('Content-Range', `bytes */${fileSize}`).end();
          return;
        }

        const chunkSize = end - start + 1;
        res.status(206);
        res.setHeader('Content-Range', `bytes ${start}-${end}/${fileSize}`);
        res.setHeader('Content-Length', String(chunkSize));
        fs.createReadStream(binPath, { start, end }).pipe(res);
      } else {
        res.status(200);
        res.setHeader('Content-Length', String(fileSize));
        fs.createReadStream(binPath).pipe(res);
      }
    } catch (err) {
      console.error('Video stream error:', err);
      if (!res.headersSent) {
        res.status(500).send('Error streaming video.');
      }
    }
  });

  // Delete video file when author deletes their reel
  app.delete(
    '/api/videos/:videoId',
    verifyFirebaseUser,
    async (req: AuthenticatedRequest, res: Response): Promise<void> => {
      try {
        const videoId = String(req.params.videoId || '');
        if (!isValidVideoId(videoId)) {
          res.status(400).json({ error: 'Invalid video ID.' });
          return;
        }
        const metaPath = safeResolveIn(META_DIR, `${videoId}.json`);
        const binPath = safeResolveIn(VIDEOS_DIR, `${videoId}.bin`);
        if (!metaPath || !binPath || !fs.existsSync(metaPath)) {
          res.status(404).json({ error: 'Video not found.' });
          return;
        }
        const meta = JSON.parse(await fs.promises.readFile(metaPath, 'utf8')) as VideoMeta;
        if (meta.ownerUid !== req.uid) {
          res.status(403).json({ error: 'Forbidden.' });
          return;
        }
        await fs.promises.rm(metaPath, { force: true });
        await fs.promises.rm(binPath, { force: true });
        res.json({ deleted: true });
      } catch (err) {
        console.error('Video delete error:', err);
        res.status(500).json({ error: 'Could not delete video.' });
      }
    }
  );

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`MISC Students Book server running on http://localhost:${PORT}`);
  });
}

void startServer();
