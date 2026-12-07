import express, { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import {
  SEED_PRODUCTS,
  INITIAL_COMMITMENTS,
  INITIAL_BANNERS,
} from './src/data/catalogSeed.ts';
import type {
  BrandCommitment,
  CartItem,
  ContactEnquiry,
  CustomerReview,
  OrderRecord,
  Product,
  PromoBanner,
} from './src/types/commerce.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

const DATA_DIR = path.resolve(__dirname, 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

interface StoredUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  savedAddress?: {
    line1: string;
    city: string;
    state: string;
    pincode: string;
  };
  createdAt: string;
}

interface DiscountCode {
  code: string;
  percentOff: number;
  active: boolean;
}

interface StoreData {
  products: Product[];
  commitments: BrandCommitment[];
  banners: PromoBanner[];
  reviews: CustomerReview[];
  enquiries: ContactEnquiry[];
  orders: OrderRecord[];
  users: StoredUser[];
  discountCodes: DiscountCode[];
  adminCredentialHash: string | null;
}

function ensureStore(): StoreData {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial: StoreData = {
      products: SEED_PRODUCTS,
      commitments: INITIAL_COMMITMENTS,
      banners: INITIAL_BANNERS,
      reviews: [],
      enquiries: [],
      orders: [],
      users: [],
      discountCodes: [],
      adminCredentialHash: null,
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    return {
      products: Array.isArray(parsed.products) && parsed.products.length > 0 ? parsed.products : SEED_PRODUCTS,
      commitments: Array.isArray(parsed.commitments) ? parsed.commitments : INITIAL_COMMITMENTS,
      banners: Array.isArray(parsed.banners) ? parsed.banners : INITIAL_BANNERS,
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
      enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      users: Array.isArray(parsed.users) ? parsed.users : [],
      discountCodes: Array.isArray(parsed.discountCodes) ? parsed.discountCodes : [],
      adminCredentialHash: typeof parsed.adminCredentialHash === 'string' ? parsed.adminCredentialHash : null,
    };
  } catch {
    const fallback: StoreData = {
      products: SEED_PRODUCTS,
      commitments: INITIAL_COMMITMENTS,
      banners: INITIAL_BANNERS,
      reviews: [],
      enquiries: [],
      orders: [],
      users: [],
      discountCodes: [],
      adminCredentialHash: null,
    };
    return fallback;
  }
}

function saveStore(data: StoreData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = path.resolve(DATA_DIR, 'store.json.tmp');
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function signToken(payload: { sub: string; role: 'customer' | 'admin'; exp: number }): string {
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifyToken(token: string): { sub: string; role: 'customer' | 'admin'; exp: number } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as {
      sub: string;
      role: 'customer' | 'admin';
      exp: number;
    };
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

interface AuthedRequest extends Request {
  auth?: { sub: string; role: 'customer' | 'admin' };
}

function requireAuth(role?: 'customer' | 'admin') {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    const token = header.slice('Bearer '.length).trim();
    const decoded = verifyToken(token);
    if (!decoded) {
      res.status(401).json({ error: 'Invalid or expired session token.' });
      return;
    }
    if (role && decoded.role !== role) {
      res.status(403).json({ error: 'Insufficient permissions.' });
      return;
    }
    req.auth = { sub: decoded.sub, role: decoded.role };
    next();
  };
}

function sanitizeText(value: unknown, maxLen = 500): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Health
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Public catalog, commitments, banners, and approved reviews
  app.get('/api/catalog', (_req, res) => {
    const store = ensureStore();
    res.json({
      products: store.products,
      commitments: store.commitments,
      banners: store.banners.filter((b) => b.active),
      reviews: store.reviews.filter((r) => r.approved),
      razorpayConfigured: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
    });
  });

  // Contact / Enquiry submission (real persistence)
  app.post('/api/contact', (req, res) => {
    const fullName = sanitizeText(req.body?.fullName, 120);
    const phoneNumber = sanitizeText(req.body?.phoneNumber, 30);
    const emailAddress = sanitizeText(req.body?.emailAddress, 150);
    const enquiryType = sanitizeText(req.body?.enquiryType, 80);
    const message = sanitizeText(req.body?.message, 2000);

    if (!fullName || fullName.length < 2) {
      res.status(400).json({ error: 'Please provide your full name.' });
      return;
    }
    if (!phoneNumber || phoneNumber.replace(/\D/g, '').length < 7) {
      res.status(400).json({ error: 'Please provide a valid phone number.' });
      return;
    }
    if (!emailAddress || !isValidEmail(emailAddress)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (!enquiryType) {
      res.status(400).json({ error: 'Please select an enquiry type.' });
      return;
    }
    if (!message || message.length < 5) {
      res.status(400).json({ error: 'Please enter a message for our team.' });
      return;
    }

    const store = ensureStore();
    const record: ContactEnquiry = {
      id: `ENQ-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      fullName,
      phoneNumber,
      emailAddress,
      enquiryType,
      message,
      createdAt: new Date().toISOString(),
    };
    store.enquiries.unshift(record);
    saveStore(store);

    res.status(201).json({ enquiry: record });
  });

  // Discount validation
  app.post('/api/discounts/validate', (req, res) => {
    const code = sanitizeText(req.body?.code, 40).toUpperCase();
    if (!code) {
      res.status(400).json({ error: 'Enter a discount code.' });
      return;
    }
    const store = ensureStore();
    const match = store.discountCodes.find((d) => d.code.toUpperCase() === code && d.active);
    if (!match) {
      res.status(404).json({ error: 'Invalid or inactive discount code.' });
      return;
    }
    res.json({ code: match.code, percentOff: match.percentOff });
  });

  // Customer Accounts
  app.post('/api/auth/register', (req, res) => {
    const name = sanitizeText(req.body?.name, 100);
    const email = sanitizeText(req.body?.email, 150).toLowerCase();
    const phone = sanitizeText(req.body?.phone, 30);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!name || !isValidEmail(email) || password.length < 6) {
      res.status(400).json({ error: 'Name, valid email, and a password (min 6 characters) are required.' });
      return;
    }

    const store = ensureStore();
    if (store.users.some((u) => u.email === email)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const user: StoredUser = {
      id: `USR-${crypto.randomBytes(6).toString('hex')}`,
      name,
      email,
      phone,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    store.users.push(user);
    saveStore(store);

    const token = signToken({
      sub: user.id,
      role: 'customer',
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
    });

    res.status(201).json({
      token,
      user: { id: user.id, name: user.name, email: user.email, phone: user.phone },
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const email = sanitizeText(req.body?.email, 150).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    const store = ensureStore();
    const user = store.users.find((u) => u.email === email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = signToken({
      sub: user.id,
      role: 'customer',
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
    });

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        savedAddress: user.savedAddress,
      },
    });
  });

  app.get('/api/account/orders', requireAuth('customer'), (req: AuthedRequest, res) => {
    const store = ensureStore();
    const user = store.users.find((u) => u.id === req.auth?.sub);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    const orders = store.orders.filter((o) => o.email.toLowerCase() === user.email.toLowerCase());
    res.json({ orders });
  });

  // Order Request / Enquiry Creation (never simulates paid status!)
  app.post('/api/orders/enquiry', (req, res) => {
    const customerName = sanitizeText(req.body?.customerName, 120);
    const phone = sanitizeText(req.body?.phone, 30);
    const email = sanitizeText(req.body?.email, 150);
    const line1 = sanitizeText(req.body?.shippingAddress?.line1, 250);
    const city = sanitizeText(req.body?.shippingAddress?.city, 80);
    const state = sanitizeText(req.body?.shippingAddress?.state, 80);
    const pincode = sanitizeText(req.body?.shippingAddress?.pincode, 12);
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    const discountCode = sanitizeText(req.body?.discountCode, 40).toUpperCase() || null;

    if (!customerName || !phone || !isValidEmail(email) || !line1 || !city || !state || !pincode) {
      res.status(400).json({ error: 'Complete name, contact, and shipping address are required.' });
      return;
    }
    if (items.length === 0) {
      res.status(400).json({ error: 'Your cart is empty.' });
      return;
    }

    const store = ensureStore();
    let subtotal = 0;
    let allPriced = true;
    const sanitizedItems: CartItem[] = [];
    for (const item of items) {
      const qty = Math.max(1, Math.min(999, Number(item?.quantity) || 1));
      let unitPrice: number | null = null;
      const prod = store.products.find((p) => p.id === item?.productId);

      if (item?.productId === 'custom-magic-dabba' && Array.isArray(item?.customBoxDetails?.contents)) {
        let boxTotal = 0;
        let boxPriced = item.customBoxDetails.contents.length > 0;
        for (const content of item.customBoxDetails.contents) {
          const matched = store.products.find(
            (p) => p.name.toLowerCase() === String(content?.name || '').toLowerCase()
          );
          const contentQty = Math.max(1, Number(content?.quantity) || 1);
          if (typeof matched?.priceInr === 'number' && matched.priceInr > 0) {
            boxTotal += matched.priceInr * contentQty;
          } else {
            boxPriced = false;
          }
        }
        unitPrice = boxPriced ? boxTotal : null;
      } else {
        const packMatch = prod?.packSizes?.find((pk) => pk.label === item?.packSize);
        unitPrice = packMatch?.priceInr ?? prod?.priceInr ?? null;
      }

      if (typeof unitPrice === 'number' && unitPrice > 0) {
        subtotal += unitPrice * qty;
      } else {
        allPriced = false;
      }

      sanitizedItems.push({
        uid: sanitizeText(item?.uid, 120) || crypto.randomUUID(),
        productId: sanitizeText(item?.productId, 80),
        slug: sanitizeText(item?.slug, 120),
        name: sanitizeText(item?.name, 140),
        category: prod?.category || 'gifts',
        packSize: sanitizeText(item?.packSize, 80),
        quantity: qty,
        priceInr: unitPrice,
        image: sanitizeText(item?.image, 300),
        visualType: prod?.visualType || 'gift-box',
        accentHex: prod?.accentHex || '#981B27',
        customBoxDetails: item?.customBoxDetails,
      });
    }

    let discountAmount = 0;
    if (discountCode && allPriced) {
      const dc = store.discountCodes.find((d) => d.code.toUpperCase() === discountCode && d.active);
      if (dc) {
        discountAmount = Math.round((subtotal * dc.percentOff) / 100);
      }
    }

    const order: OrderRecord = {
      id: crypto.randomUUID(),
      orderNumber: `TMD-${Date.now().toString().slice(-6)}`,
      customerName,
      phone,
      email,
      shippingAddress: { line1, city, state, pincode },
      items: sanitizedItems,
      subtotalInr: allPriced ? subtotal : null,
      discountCode,
      discountAmountInr: discountAmount,
      shippingInr: 0,
      totalInr: allPriced ? Math.max(0, subtotal - discountAmount) : null,
      paymentMethod: 'enquiry',
      paymentStatus: 'enquiry_submitted',
      createdAt: new Date().toISOString(),
    };

    store.orders.unshift(order);
    saveStore(store);

    res.status(201).json({ order });
  });

  // Real Razorpay Order Creation & Verification (requires RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET)
  app.post('/api/razorpay/create-order', async (req, res) => {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      res.status(503).json({
        error:
          'Online Razorpay checkout is not yet activated on this server. Please configure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET or place your order via WhatsApp.',
      });
      return;
    }

    const amountInr = Number(req.body?.amountInr);
    if (!Number.isFinite(amountInr) || amountInr <= 0) {
      res.status(400).json({ error: 'Valid payable INR amount is required.' });
      return;
    }

    try {
      const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authHeader}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: Math.round(amountInr * 100),
          currency: 'INR',
          receipt: `tmd_${Date.now()}`,
        }),
      });
      const data = await rzpRes.json();
      if (!rzpRes.ok) {
        res.status(502).json({ error: data?.error?.description || 'Failed to create Razorpay order.' });
        return;
      }
      res.json({ orderId: data.id, amount: data.amount, currency: data.currency, keyId });
    } catch {
      res.status(502).json({ error: 'Unable to reach Razorpay gateway.' });
    }
  });

  app.post('/api/razorpay/verify', (req, res) => {
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      res.status(503).json({ error: 'Razorpay secret not configured.' });
      return;
    }
    const orderId = sanitizeText(req.body?.razorpay_order_id, 100);
    const paymentId = sanitizeText(req.body?.razorpay_payment_id, 100);
    const signature = sanitizeText(req.body?.razorpay_signature, 200);
    if (!orderId || !paymentId || !signature) {
      res.status(400).json({ error: 'Missing payment verification parameters.' });
      return;
    }
    const expected = crypto
      .createHmac('sha256', keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');
    const sigBuf = Buffer.from(signature, 'utf8');
    const expBuf = Buffer.from(expected, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      res.status(400).json({ error: 'Payment signature verification failed.' });
      return;
    }
    res.json({ verified: true, paymentId, orderId });
  });

  // Admin Bootstrap & Auth
  app.get('/api/admin/status', (_req, res) => {
    const store = ensureStore();
    const envPasscodeSet = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
    res.json({
      configured: envPasscodeSet || Boolean(store.adminCredentialHash),
      usingEnvPasscode: envPasscodeSet,
    });
  });

  app.post('/api/admin/claim', (req, res) => {
    const store = ensureStore();
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode || store.adminCredentialHash) {
      res.status(409).json({ error: 'Admin passcode is already configured.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 8) {
      res.status(400).json({ error: 'Admin passcode must be at least 8 characters.' });
      return;
    }
    store.adminCredentialHash = hashPassword(passcode);
    saveStore(store);

    const token = signToken({
      sub: 'admin',
      role: 'admin',
      exp: Date.now() + 1000 * 60 * 60 * 12,
    });
    res.status(201).json({ token });
  });

  app.post('/api/admin/login', (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    const store = ensureStore();
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();

    let valid = false;
    if (envPasscode) {
      const a = Buffer.from(passcode, 'utf8');
      const b = Buffer.from(envPasscode, 'utf8');
      valid = a.length === b.length && crypto.timingSafeEqual(a, b);
    } else if (store.adminCredentialHash) {
      valid = verifyPassword(passcode, store.adminCredentialHash);
    }

    if (!valid) {
      res.status(401).json({ error: 'Invalid admin passcode.' });
      return;
    }

    const token = signToken({
      sub: 'admin',
      role: 'admin',
      exp: Date.now() + 1000 * 60 * 60 * 12,
    });
    res.json({ token });
  });

  // Protected Admin Management Routes
  app.get('/api/admin/dashboard', requireAuth('admin'), (_req, res) => {
    const store = ensureStore();
    res.json({
      products: store.products,
      orders: store.orders,
      enquiries: store.enquiries,
      reviews: store.reviews,
      banners: store.banners,
      discountCodes: store.discountCodes,
    });
  });

  app.patch('/api/admin/products/:id', requireAuth('admin'), (req, res) => {
    const store = ensureStore();
    const idx = store.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const existing = store.products[idx];
    const body = req.body || {};

    const updated: Product = {
      ...existing,
      priceInr:
        body.priceInr === null || body.priceInr === ''
          ? null
          : Number.isFinite(Number(body.priceInr))
          ? Number(body.priceInr)
          : existing.priceInr,
      stock:
        body.stock === null || body.stock === ''
          ? null
          : Number.isFinite(Number(body.stock))
          ? Number(body.stock)
          : existing.stock,
      ingredients:
        typeof body.ingredients === 'string' ? body.ingredients.trim() || null : existing.ingredients,
      allergens:
        typeof body.allergens === 'string' ? body.allergens.trim() || null : existing.allergens,
      shelfLife:
        typeof body.shelfLife === 'string' ? body.shelfLife.trim() || null : existing.shelfLife,
      storageInstructions:
        typeof body.storageInstructions === 'string'
          ? body.storageInstructions.trim() || null
          : existing.storageInstructions,
      isAvailable: typeof body.isAvailable === 'boolean' ? body.isAvailable : existing.isAvailable,
      featured: typeof body.featured === 'boolean' ? body.featured : existing.featured,
      packSizes: Array.isArray(body.packSizes) ? body.packSizes : existing.packSizes,
    };

    store.products[idx] = updated;
    saveStore(store);
    res.json({ product: updated });
  });

  app.post('/api/admin/discounts', requireAuth('admin'), (req, res) => {
    const code = sanitizeText(req.body?.code, 40).toUpperCase();
    const percentOff = Number(req.body?.percentOff);
    if (!code || !Number.isFinite(percentOff) || percentOff <= 0 || percentOff > 90) {
      res.status(400).json({ error: 'Valid code and percentOff (1-90) required.' });
      return;
    }
    const store = ensureStore();
    store.discountCodes = [
      ...store.discountCodes.filter((d) => d.code !== code),
      { code, percentOff, active: true },
    ];
    saveStore(store);
    res.status(201).json({ discountCodes: store.discountCodes });
  });

  app.post('/api/admin/banners', requireAuth('admin'), (req, res) => {
    const text = sanitizeText(req.body?.text, 200);
    const active = Boolean(req.body?.active);
    if (!text) {
      res.status(400).json({ error: 'Banner text is required.' });
      return;
    }
    const store = ensureStore();
    store.banners = [{ id: `BNR-${Date.now()}`, text, active }];
    saveStore(store);
    res.json({ banners: store.banners });
  });

  app.post('/api/admin/reviews', requireAuth('admin'), (req, res) => {
    const customerName = sanitizeText(req.body?.customerName, 80);
    const reviewText = sanitizeText(req.body?.reviewText, 600);
    const productPurchased = sanitizeText(req.body?.productPurchased, 100);
    const rating = Math.min(5, Math.max(1, Number(req.body?.rating) || 5));
    const reviewDate = sanitizeText(req.body?.reviewDate, 40) || new Date().toISOString().slice(0, 10);

    if (!customerName || !reviewText || !productPurchased) {
      res.status(400).json({ error: 'Customer name, product, and review text are required.' });
      return;
    }
    const store = ensureStore();
    const review: CustomerReview = {
      id: `REV-${Date.now()}`,
      customerName,
      reviewText,
      productPurchased,
      rating,
      reviewDate,
      approved: true,
    };
    store.reviews.unshift(review);
    saveStore(store);
    res.status(201).json({ review });
  });

  // SEO Sitemap & Robots
  app.get('/robots.txt', (_req, res) => {
    res.type('text/plain').send('User-agent: *\nAllow: /\nSitemap: /sitemap.xml\n');
  });

  app.get('/sitemap.xml', (req, res) => {
    const store = ensureStore();
    const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    const staticPaths = [
      '/',
      '/shop',
      '/sweets',
      '/savouries',
      '/podis',
      '/gifts',
      '/build-your-dabba',
      '/our-story',
      '/sustainable-packaging',
      '/contact',
      '/faq',
      '/shipping-policy',
      '/returns-refunds',
      '/privacy-policy',
      '/terms-conditions',
    ];
    const productPaths = store.products.map((p) => `/product/${p.slug}`);
    const allPaths = [...staticPaths, ...productPaths];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${allPaths
      .map((p) => `  <url><loc>${baseUrl}${p}</loc></url>`)
      .join('\n')}\n</urlset>`;
    res.type('application/xml').send(xml);
  });

  // Vite dev middleware or production static assets
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`The Magic Dabba server listening on port ${PORT}`);
  });
}

startServer();
