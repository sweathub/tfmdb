/* ==========================================================================
   Tagumpay FishMart - Pure Vanilla JavaScript + localStorage Engine
   Runs directly in any web browser (Chrome, Edge, Firefox) without a database
   or external server/extensions.
   ========================================================================== */

const STORAGE_KEY = 'tagumpay_fishmart_local_html_v2';
const DEFAULT_DELIVERY_FEE = 85;
const DEFAULT_COLD_CHAIN_FEE = 35;
// Optional: Paste your deployed Google Apps Script Web App URL (.../exec) below
// so anyone opening this HTML file connects to your Google Sheet automatically with zero login.
const DEFAULT_GOOGLE_SHEETS_BRIDGE_URL = '';

function makeQrSvgDataUri(label) {
  const safe = String(label).replace(/[<>&"']/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120"><rect width="120" height="120" fill="#ffffff"/><rect x="8" y="8" width="28" height="28" fill="none" stroke="#0f172a" stroke-width="5"/><rect x="16" y="16" width="12" height="12" fill="#0f172a"/><rect x="84" y="8" width="28" height="28" fill="none" stroke="#0f172a" stroke-width="5"/><rect x="92" y="16" width="12" height="12" fill="#0f172a"/><rect x="8" y="84" width="28" height="28" fill="none" stroke="#0f172a" stroke-width="5"/><rect x="16" y="92" width="12" height="12" fill="#0f172a"/><rect x="44" y="12" width="8" height="8" fill="#0f172a"/><rect x="60" y="12" width="12" height="8" fill="#0f172a"/><rect x="48" y="28" width="8" height="16" fill="#0f172a"/><rect x="64" y="28" width="8" height="8" fill="#0f172a"/><rect x="12" y="46" width="16" height="8" fill="#0f172a"/><rect x="36" y="48" width="16" height="16" fill="#0f172a"/><rect x="60" y="44" width="12" height="12" fill="#0f172a"/><rect x="84" y="48" width="24" height="8" fill="#0f172a"/><rect x="16" y="64" width="12" height="12" fill="#0f172a"/><rect x="48" y="70" width="12" height="12" fill="#0f172a"/><rect x="68" y="66" width="16" height="8" fill="#0f172a"/><rect x="92" y="64" width="16" height="16" fill="#0f172a"/><rect x="44" y="88" width="8" height="20" fill="#0f172a"/><rect x="60" y="86" width="16" height="10" fill="#0f172a"/><rect x="84" y="88" width="24" height="12" fill="#0f172a"/><text x="60" y="117" text-anchor="middle" font-family="monospace" font-size="7" fill="#475569">${safe}</text></svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

/* ---------- 1. INITIAL SEED DATA (Kept in backend JS; hidden from UI) ---------- */
function getSeedData() {
  return {
    currentUserId: null,
    categories: [
      'Freshwater Fish',
      'Marine Fish',
      'Crustaceans & Shellfish',
      'Specialty Catch',
    ],
    users: [
      {
        id: 'usr_buyer_1',
        name: 'Maria Santos',
        email: 'buyer@tagumpayfishmart.ph',
        phone: '+63 917 555 0184',
        password: 'password123',
        role: 'buyer',
        locationLabel: 'Quezon City, Metro Manila',
        lat: 14.676,
        lng: 121.0437,
        registrationStatus: 'Approved',
      },
      {
        id: 'usr_seller_1',
        name: 'Navotas Harbor Catch',
        email: 'seller@tagumpayfishmart.ph',
        phone: '+63 917 842 1190',
        password: 'password123',
        role: 'seller',
        locationLabel: 'Navotas Fish Port Complex',
        lat: 14.6476,
        lng: 120.9462,
        registrationStatus: 'Approved',
      },
      {
        id: 'usr_seller_2',
        name: 'Davao Tuna Direct',
        email: 'tuna@tagumpayfishmart.ph',
        phone: '+63 918 503 4421',
        password: 'password123',
        role: 'seller',
        locationLabel: 'Toril Fish Port, Davao',
        lat: 7.0188,
        lng: 125.4956,
        registrationStatus: 'Approved',
      },
      {
        id: 'usr_admin_1',
        name: 'Dir. Mateo Reyes',
        email: 'admin@tagumpayfishmart.ph',
        phone: '+63 917 200 8890',
        password: 'password123',
        role: 'admin',
        locationLabel: 'BFAR / DTI Price Desk, Manila',
        lat: 14.5995,
        lng: 120.9842,
        registrationStatus: 'Approved',
      },
    ],
    sellerSettings: {
      usr_seller_1: {
        deliveryFee: 85,
        coldChainFee: 35,
        paymentGateways: [
          {
            id: 'gw_1_gcash',
            type: 'E-Wallet',
            providerName: 'GCash',
            accountName: 'Navotas Harbor Catch',
            accountNumber: '0917-842-1190',
            qrCodeUrl: makeQrSvgDataUri('GCASH-NAVOTAS'),
            instructions: 'Scan the GCash QR code, enter the exact Total Amount, then click Yes — Payment Confirmed.',
          },
          {
            id: 'gw_1_bpi',
            type: 'Bank',
            providerName: 'BPI InstaPay',
            accountName: 'Navotas Harbor Catch Corp.',
            accountNumber: '3091-4420-88',
            qrCodeUrl: makeQrSvgDataUri('BPI-INSTAPAY'),
            instructions: 'Transfer via BPI QR Ph / InstaPay and verify the account name before confirming.',
          },
        ],
      },
      usr_seller_2: {
        deliveryFee: 85,
        coldChainFee: 35,
        paymentGateways: [
          {
            id: 'gw_2_maya',
            type: 'E-Wallet',
            providerName: 'Maya Wallet',
            accountName: 'Davao Tuna Direct',
            accountNumber: '0918-503-4421',
            qrCodeUrl: makeQrSvgDataUri('MAYA-DAVAO'),
            instructions: 'Scan the Maya QR code, send exact amount, and click Yes — Payment Confirmed.',
          },
        ],
      },
    },
    priceLimits: [
      { id: 'lim_bangus', speciesKey: 'bangus', speciesLabel: 'Milkfish (Bangus)', category: 'Freshwater Fish', minPrice: 150, maxPrice: 215 },
      { id: 'lim_tilapia', speciesKey: 'tilapia', speciesLabel: 'Nile Tilapia', category: 'Freshwater Fish', minPrice: 115, maxPrice: 165 },
      { id: 'lim_tuna', speciesKey: 'tuna', speciesLabel: 'Yellowfin Tuna', category: 'Marine Fish', minPrice: 320, maxPrice: 460 },
      { id: 'lim_lapulapu', speciesKey: 'lapulapu', speciesLabel: 'Coral Grouper (Lapu-Lapu)', category: 'Specialty Catch', minPrice: 480, maxPrice: 680 },
      { id: 'lim_prawns', speciesKey: 'prawns', speciesLabel: 'Black Tiger Prawns & Crabs', category: 'Crustaceans & Shellfish', minPrice: 420, maxPrice: 620 },
      { id: 'lim_galunggong', speciesKey: 'galunggong', speciesLabel: 'Round Scad (Galunggong)', category: 'Marine Fish', minPrice: 140, maxPrice: 200 },
    ],
    listings: [
      {
        id: 'lst_1',
        sellerId: 'usr_seller_1',
        sellerName: 'Navotas Harbor Catch',
        sellerLocation: 'Navotas Fish Port Complex',
        sellerLat: 14.6476,
        sellerLng: 120.9462,
        title: 'Dagupan Silver Milkfish (Bangus) — Morning Catch',
        speciesKey: 'bangus',
        category: 'Freshwater Fish',
        pricePerKg: 195,
        stockKg: 85,
        freshnessGrade: 'Grade A (Prime)',
        photoUrl: './images/bangus.jpg',
        description: 'Whole unsplit Dagupan milkfish packed in food-grade flake ice immediately after landing.',
        active: true,
      },
      {
        id: 'lst_2',
        sellerId: 'usr_seller_1',
        sellerName: 'Navotas Harbor Catch',
        sellerLocation: 'Navotas Fish Port Complex',
        sellerLat: 14.6476,
        sellerLng: 120.9462,
        title: 'Fresh Taal & Laguna Nile Tilapia',
        speciesKey: 'tilapia',
        category: 'Freshwater Fish',
        pricePerKg: 145,
        stockKg: 120,
        freshnessGrade: 'Grade A (Prime)',
        photoUrl: './images/tilapia.jpg',
        description: 'Live-harvested freshwater Nile tilapia chilled on clean crushed ice.',
        active: true,
      },
      {
        id: 'lst_3',
        sellerId: 'usr_seller_2',
        sellerName: 'Davao Tuna Direct',
        sellerLocation: 'Toril Fish Port, Davao',
        sellerLat: 7.0188,
        sellerLng: 125.4956,
        title: 'Sashimi-Grade Yellowfin Tuna Loin & Steaks',
        speciesKey: 'tuna',
        category: 'Marine Fish',
        pricePerKg: 420,
        stockKg: 42,
        freshnessGrade: 'Grade A (Prime)',
        photoUrl: './images/tuna.jpg',
        description: 'Handline-caught yellowfin tuna center loin trimmed and vacuum-chilled at 0–2°C.',
        active: true,
      },
      {
        id: 'lst_4',
        sellerId: 'usr_seller_1',
        sellerName: 'Navotas Harbor Catch',
        sellerLocation: 'Navotas Fish Port Complex',
        sellerLat: 14.6476,
        sellerLng: 120.9462,
        title: 'Whole Red Coral Grouper (Lapu-Lapu)',
        speciesKey: 'lapulapu',
        category: 'Specialty Catch',
        pricePerKg: 640,
        stockKg: 24,
        freshnessGrade: 'Grade A (Prime)',
        photoUrl: './images/lapulapu.jpg',
        description: 'Wild-caught Palawan coral grouper landed via cold-chain vessel at Navotas Pier 2.',
        active: true,
      },
      {
        id: 'lst_5',
        sellerId: 'usr_seller_1',
        sellerName: 'Navotas Harbor Catch',
        sellerLocation: 'Navotas Fish Port Complex',
        sellerLat: 14.6476,
        sellerLng: 120.9462,
        title: 'Black Tiger Prawns & Blue Crabs Combo',
        speciesKey: 'prawns',
        category: 'Crustaceans & Shellfish',
        pricePerKg: 580,
        stockKg: 35,
        freshnessGrade: 'Grade A (Prime)',
        photoUrl: './images/prawns.jpg',
        description: 'Jumbo coastal black tiger prawns paired with heavy-clawed blue swimming crabs.',
        active: true,
      },
      {
        id: 'lst_6',
        sellerId: 'usr_seller_2',
        sellerName: 'Davao Tuna Direct',
        sellerLocation: 'Toril Fish Port, Davao',
        sellerLat: 7.0188,
        sellerLng: 125.4956,
        title: 'Round Scad (Galunggong) — Commercial Crate Lot',
        speciesKey: 'galunggong',
        category: 'Marine Fish',
        pricePerKg: 215,
        stockKg: 150,
        freshnessGrade: 'Grade B (Standard)',
        photoUrl: './images/hero.jpg',
        description: 'Bulk marine round scad catch currently under price ceiling review.',
        active: true,
      },
    ],
    orders: [
      {
        id: 'ORD-2026-1041',
        listingId: 'lst_1',
        fishTitle: 'Dagupan Silver Milkfish (Bangus) — Morning Catch',
        speciesKey: 'bangus',
        sellerId: 'usr_seller_1',
        sellerName: 'Navotas Harbor Catch',
        buyerId: 'usr_buyer_1',
        buyerName: 'Maria Santos',
        buyerPhone: '+63 917 555 0184',
        quantityKg: 5,
        unitPrice: 195,
        deliveryFee: 85,
        coldChainFee: 35,
        totalAmount: 1095,
        paymentMethod: 'Online Payment (E-Wallet / Bank)',
        paymentGatewayName: 'GCash (E-Wallet)',
        paymentStatus: 'Confirmed',
        orderStatus: 'In Transit',
        deliveryAddress: '48 Katipunan Ave, Quezon City',
        originLabel: 'Navotas Fish Port Complex',
        originLat: 14.6476,
        originLng: 120.9462,
        currentLat: 14.6618,
        currentLng: 120.9949,
        destLat: 14.676,
        destLng: 121.0437,
        progressPct: 50,
        checkpoints: [
          { label: 'Port Ice Packing', lat: 14.6476, lng: 120.9462, timestamp: new Date().toISOString(), note: 'Packed with flake ice.' },
          { label: 'C-3 Cold-Chain Hub', lat: 14.6618, lng: 120.9949, timestamp: new Date().toISOString(), note: 'Courier GPS ping verified.' },
        ],
        createdAt: new Date().toISOString(),
      },
      {
        id: 'ORD-2026-1042',
        listingId: 'lst_3',
        fishTitle: 'Sashimi-Grade Yellowfin Tuna Loin & Steaks',
        speciesKey: 'tuna',
        sellerId: 'usr_seller_2',
        sellerName: 'Davao Tuna Direct',
        buyerId: 'usr_buyer_1',
        buyerName: 'Maria Santos',
        buyerPhone: '+63 917 555 0184',
        quantityKg: 3,
        unitPrice: 420,
        deliveryFee: 85,
        coldChainFee: 35,
        totalAmount: 1380,
        paymentMethod: 'Cash on Delivery (COD)',
        paymentStatus: 'Pending',
        orderStatus: 'Pending Payment',
        deliveryAddress: '48 Katipunan Ave, Quezon City',
        originLabel: 'Toril Fish Port, Davao',
        originLat: 14.5547,
        originLng: 121.0244,
        currentLat: 14.5547,
        currentLng: 121.0244,
        destLat: 14.676,
        destLng: 121.0437,
        progressPct: 10,
        checkpoints: [
          { label: 'Order Placed · GPS Initialized', lat: 14.5547, lng: 121.0244, timestamp: new Date().toISOString(), note: 'COD verification queued before dispatch.' },
        ],
        createdAt: new Date().toISOString(),
      },
    ],
    transactions: [
      {
        id: 'TXN-9001',
        orderId: 'ORD-2026-1041',
        fishTitle: 'Dagupan Silver Milkfish (Bangus) — Morning Catch',
        quantityKg: 5,
        totalAmount: 1095,
        paymentMethod: 'Online Payment (E-Wallet / Bank)',
        paymentStatus: 'Confirmed',
        locationLabel: 'Navotas Port -> Quezon City',
        coordinates: '14.6618° N, 120.9949° E',
        timestamp: new Date().toISOString(),
      },
      {
        id: 'TXN-9002',
        orderId: 'ORD-2026-1042',
        fishTitle: 'Sashimi-Grade Yellowfin Tuna Loin & Steaks',
        quantityKg: 3,
        totalAmount: 1380,
        paymentMethod: 'Cash on Delivery (COD)',
        paymentStatus: 'Pending',
        locationLabel: 'Toril Fish Port, Davao -> Quezon City',
        coordinates: '14.5547° N, 121.0244° E',
        timestamp: new Date().toISOString(),
      },
    ],
    notifications: [
      {
        id: 'ntf_1',
        targetRole: 'buyer',
        targetUserId: 'usr_buyer_1',
        title: 'Order ORD-2026-1041 In Transit',
        message: 'Navotas Harbor Catch dispatched 5 kg Bangus. GPS transit active.',
        createdAt: new Date().toISOString(),
        read: false,
      },
      {
        id: 'ntf_2',
        targetRole: 'admin',
        title: 'Price Ceiling Alert: Round Scad (Galunggong)',
        message: 'Davao Tuna Direct listed Galunggong at ₱215/kg (Cap: ₱200/kg).',
        createdAt: new Date().toISOString(),
        read: false,
      },
    ],
    violations: [
      {
        id: 'VIO-301',
        sellerId: 'usr_seller_2',
        sellerName: 'Davao Tuna Direct',
        listingId: 'lst_6',
        listingTitle: 'Round Scad (Galunggong) — Commercial Crate Lot',
        type: 'Price Ceiling Exceeded',
        severity: 'High',
        details: 'Listed at ₱215/kg against regulated ceiling of ₱200/kg.',
        status: 'Open',
      },
    ],
  };
}

/* ---------- 2. LOCALSTORAGE HELPERS ---------- */
function loadState() {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ||
      localStorage.getItem('dagatmart_local_html_v1');
    if (!raw) {
      const seed = getSeedData();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    const seed = getSeedData();
    if (!parsed || typeof parsed !== 'object') return seed;
    const rawOrders = Array.isArray(parsed.orders) ? parsed.orders : seed.orders;
    return {
      ...seed,
      ...parsed,
      categories: Array.isArray(parsed.categories) && parsed.categories.length ? parsed.categories : seed.categories,
      priceLimits: Array.isArray(parsed.priceLimits) && parsed.priceLimits.length ? parsed.priceLimits : seed.priceLimits,
      listings: Array.isArray(parsed.listings) ? parsed.listings : seed.listings,
      orders: rawOrders.map((o) => ({
        ...o,
        checkpoints: Array.isArray(o.checkpoints) ? o.checkpoints : [],
      })),
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : seed.transactions,
      notifications: (Array.isArray(parsed.notifications) ? parsed.notifications : seed.notifications).map((n) => ({
        ...n,
        read: Boolean(n.read),
      })),
      violations: Array.isArray(parsed.violations) ? parsed.violations : seed.violations,
      sellerSettings: { ...seed.sellerSettings, ...(parsed.sellerSettings || {}) },
      users: (Array.isArray(parsed.users) && parsed.users.length ? parsed.users : seed.users).map((u) => ({
        ...u,
        phone: u.phone || '',
        registrationStatus: u.registrationStatus || 'Approved',
      })),
    };
  } catch (e) {
    return getSeedData();
  }
}

let sheetConfig = null;
let hasPendingSheetChanges = false;
let isApplyingRemoteState = false;

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    // Ignore storage quota issues
  }
  if (sheetConfig && !isApplyingRemoteState) {
    hasPendingSheetChanges = true;
    if (sheetConfig.mode === 'bridge' && sheetConfig.bridgeUrl && typeof scheduleBridgeAutoSyncLocal === 'function') {
      scheduleBridgeAutoSyncLocal();
    }
  }
  updateHeaderUser();
  if (typeof renderSheetBanner === 'function') {
    renderSheetBanner();
  }
}

let state = loadState();
let selectedCategory = 'All';
let selectedOrderFilter = 'All';
let selectedOrderId = null;
let buyerOrderDropdownValue = 'all';
let txnDropdownValue = 'all';
let sellerOrderDropdownValue = 'all';
let sellerInventoryDropdownValue = 'all';
let selectedNotifFilter = 'all';
let selectedProfileNotifFilter = 'all';
let selectedAdminOrderId = null;
let authMode = 'login';
let sellerUploadedPhoto = '';
let editingListingId = null;
let inlineEditPhotoUrl = '';
let editingViolationId = null;
let gatewayUploadedQr = '';
let cameraStream = null;
let stagedSellerPin = null;

/* ---------- 3. ROLE NAVIGATION & UTILITIES ---------- */
const DUMMY_EMAIL_DOMAINS_LOCAL = new Set([
  'example.com',
  'example.org',
  'example.net',
  'test.com',
  'test.org',
  'test.net',
  'testing.com',
  'dummy.com',
  'fake.com',
  'fakeemail.com',
  'fakemail.com',
  'noemail.com',
  'none.com',
  'null.com',
  'asdf.com',
  'qwerty.com',
  '123.com',
  'abc.com',
  'xyz.com',
  'temp.com',
  'tempmail.com',
  'temp-mail.org',
  'mailinator.com',
  'guerrillamail.com',
  'guerrillamailblock.com',
  '10minutemail.com',
  'yopmail.com',
  'trashmail.com',
  'throwawaymail.com',
  'dispostable.com',
  'sharklasers.com',
  'getnada.com',
  'maildrop.cc',
  'mintemail.com',
  'mohmal.com',
  'emailondeck.com',
  'burnermail.io',
  'localhost',
]);

const DUMMY_EMAIL_LOCAL_PARTS_LOCAL = new Set([
  'test',
  'test1',
  'test123',
  'testing',
  'dummy',
  'fake',
  'fakeuser',
  'sample',
  'example',
  'asdf',
  'qwerty',
  'abc',
  'xyz',
  '123',
  '1234',
  '12345',
  '123456',
  'noreply',
  'no-reply',
  'null',
  'none',
  'anonymous',
  'anon',
  'demo',
  'placeholder',
  'temp',
  'spam',
]);

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim());
}

function validateEmailNotDummyLocal(email) {
  const trimmed = String(email || '').trim().toLowerCase();
  if (!isValidEmail(trimmed)) {
    return {
      ok: false,
      reason: 'Please enter a valid email address (e.g., name@gmail.com).',
    };
  }
  const atIndex = trimmed.lastIndexOf('@');
  const local = trimmed.slice(0, atIndex);
  const domain = trimmed.slice(atIndex + 1);

  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(domain) || domain.includes('..')) {
    return {
      ok: false,
      reason: 'Email domain format is invalid. Please use an active email address.',
    };
  }

  if (
    domain.endsWith('.local') ||
    domain.endsWith('.test') ||
    domain.endsWith('.invalid') ||
    domain.endsWith('.example') ||
    DUMMY_EMAIL_DOMAINS_LOCAL.has(domain)
  ) {
    return {
      ok: false,
      reason: `Dummy or disposable email domain (@${domain}) is not allowed. Use an active email address.`,
    };
  }

  const localCore = local.split('+')[0];
  if (DUMMY_EMAIL_LOCAL_PARTS_LOCAL.has(localCore) || /(.)\1{4,}/.test(localCore)) {
    return {
      ok: false,
      reason: 'Dummy or test email names are not allowed. Please enter your real active email.',
    };
  }

  return { ok: true };
}

async function verifyActiveEmailLocal(email) {
  const basic = validateEmailNotDummyLocal(email);
  if (!basic.ok) return basic;
  const domain = String(email).trim().toLowerCase().split('@')[1];
  if (!domain || typeof fetch !== 'function') return { ok: true };

  try {
    const res = await fetch(
      `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=MX`,
      { method: 'GET' }
    );
    if (!res.ok) return { ok: true };
    const data = await res.json().catch(() => null);
    if (!data || typeof data.Status !== 'number') return { ok: true };
    if (data.Status !== 0) {
      return {
        ok: false,
        reason: `Email domain (@${domain}) does not exist or is not active.`,
      };
    }
    const hasMx = Array.isArray(data.Answer) && data.Answer.some((a) => a.type === 15);
    if (hasMx) return { ok: true };

    const aRes = await fetch(
      `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=A`,
      { method: 'GET' }
    );
    if (aRes.ok) {
      const aData = await aRes.json().catch(() => null);
      const hasA = aData && aData.Status === 0 && Array.isArray(aData.Answer) && aData.Answer.length > 0;
      if (hasA) return { ok: true };
    }
    return {
      ok: false,
      reason: `Email domain (@${domain}) has no active mail server to receive emails.`,
    };
  } catch (e) {
    // Offline fallback keeps local dummy/format checks active
    return { ok: true };
  }
}

function isValidContactNumber(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

function getAllowedTabs(role) {
  if (role === 'seller') return ['seller', 'orders', 'profile', 'flowchart'];
  if (role === 'admin') return ['admin', 'marketplace', 'orders', 'profile', 'flowchart'];
  if (role === 'buyer') return ['marketplace', 'orders', 'profile', 'flowchart'];
  return ['marketplace', 'orders', 'flowchart'];
}

function getDefaultTab(role) {
  if (role === 'seller') return 'seller';
  if (role === 'admin') return 'admin';
  return 'marketplace';
}

function getCurrentUser() {
  return state.users.find((u) => u.id === state.currentUserId) || null;
}

function getSellerConfig(sellerId) {
  return (
    state.sellerSettings[sellerId] || {
      deliveryFee: DEFAULT_DELIVERY_FEE,
      coldChainFee: DEFAULT_COLD_CHAIN_FEE,
      paymentGateways: [],
    }
  );
}

function php(amount) {
  return '₱' + (Number(amount) || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatTimeSafe(ts) {
  const d = new Date(ts);
  return Number.isNaN(d.getTime()) ? '--' : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatDateTimeSafe(ts) {
  const d = new Date(ts);
  return Number.isNaN(d.getTime()) ? '--' : d.toLocaleString();
}

function csvCell(val) {
  return '"' + String(val == null ? '' : val).replace(/"/g, '""') + '"';
}

function escapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => el.classList.remove('show'), 4200);
}

function addNotification(targetRole, title, message, targetUserId) {
  state.notifications.unshift({
    id: 'ntf_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
    targetRole,
    targetUserId: targetUserId || undefined,
    title,
    message,
    createdAt: new Date().toISOString(),
    read: false,
  });
}

function notifyOrderDelivered(order) {
  const gpsCoords = `${Number(order.currentLat).toFixed(4)}° N, ${Number(order.currentLng).toFixed(4)}° E`;
  addNotification(
    'buyer',
    `Order ${order.id} Delivered`,
    `Your order of ${order.quantityKg} kg ${order.fishTitle} from ${order.sellerName} has been delivered at ${gpsCoords}.`,
    order.buyerId
  );
  addNotification(
    'seller',
    `Order ${order.id} Delivered`,
    `Delivery completed for ${order.buyerName} (${order.quantityKg} kg ${order.fishTitle}, ${php(order.totalAmount)}) at ${gpsCoords}.`,
    order.sellerId
  );
  addNotification(
    'admin',
    `Order ${order.id} Delivered`,
    `${order.sellerName} completed delivery to ${order.buyerName} (${php(order.totalAmount)}) at GPS ${gpsCoords}.`
  );
}

function checkCompliance(pricePerKg, speciesKey) {
  const lim = state.priceLimits.find((l) => l.speciesKey === speciesKey);
  if (!lim) return { ok: true, lim: null, reason: '' };
  if (pricePerKg > lim.maxPrice) {
    return { ok: false, lim, reason: `₱${pricePerKg - lim.maxPrice}/kg over ₱${lim.maxPrice}/kg cap` };
  }
  if (pricePerKg < lim.minPrice) {
    return { ok: false, lim, reason: `₱${lim.minPrice - pricePerKg}/kg below ₱${lim.minPrice}/kg floor` };
  }
  return { ok: true, lim, reason: '' };
}

/* ---------- 4. NAVIGATION & HEADER ---------- */
function syncNavVisibility() {
  const user = getCurrentUser();
  const role = user ? user.role : 'guest';
  const allowed = getAllowedTabs(role);
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.style.display = allowed.includes(btn.dataset.tab) ? 'inline-block' : 'none';
  });
  const activeBtn = document.querySelector('.nav-btn.active');
  if (!activeBtn || !allowed.includes(activeBtn.dataset.tab)) {
    switchTab(getDefaultTab(role));
  }
}

function navigateHome() {
  const user = getCurrentUser();
  switchTab(getDefaultTab(user ? user.role : 'guest'));
}

function resetTransientUiState() {
  selectedOrderFilter = 'All';
  selectedOrderId = null;
  selectedAdminOrderId = null;
  selectedProfileNotifFilter = 'all';
  buyerOrderDropdownValue = 'all';
  txnDropdownValue = 'all';
  sellerOrderDropdownValue = 'all';
  sellerInventoryDropdownValue = 'all';
  editingListingId = null;
  inlineEditPhotoUrl = '';
  editingViolationId = null;
  stagedSellerPin = null;
  const orderFilterSeg = document.querySelector('#tab-orders .segmented');
  if (orderFilterSeg) {
    orderFilterSeg.querySelectorAll('.seg-btn').forEach((b, idx) => {
      b.classList.toggle('active', idx === 0);
    });
  }
}

function switchTab(tabName) {
  const user = getCurrentUser();
  const allowed = getAllowedTabs(user ? user.role : 'guest');
  const safeTab = allowed.includes(tabName) ? tabName : getDefaultTab(user ? user.role : 'guest');

  if (safeTab !== 'seller') {
    stopSellerCamera();
  }

  ['marketplace', 'orders', 'seller', 'admin', 'profile', 'flowchart'].forEach((t) => {
    const sec = document.getElementById('tab-' + t);
    if (sec) sec.style.display = t === safeTab ? 'block' : 'none';
  });
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === safeTab);
  });
  renderAll();
}

function updateHeaderUser() {
  const user = getCurrentUser();
  const topBtn = document.getElementById('topAuthBtn');
  const badgeBtn = document.getElementById('roleBadgeBtn');
  const topSheetBtn = document.getElementById('topSheetBtn');
  const flowSheetBtn = document.getElementById('flowchartSheetBtn');
  if (topBtn) topBtn.textContent = user ? user.name : 'Login / Sign Up';
  if (badgeBtn) {
    const storeMode = sheetConfig ? 'Google Sheet' : 'localStorage';
    badgeBtn.textContent = user ? `Role: ${user.role.toUpperCase()}` : `Guest Visitor (${storeMode})`;
  }
  if (topSheetBtn) {
    topSheetBtn.textContent = sheetConfig
      ? (hasPendingSheetChanges ? 'Sync Sheet*' : 'Sheet DB')
      : 'Google Sheet';
    topSheetBtn.className = sheetConfig
      ? (hasPendingSheetChanges ? 'btn btn-primary btn-sm' : 'btn btn-teal btn-sm')
      : 'btn btn-outline btn-sm';
  }
  if (flowSheetBtn) {
    flowSheetBtn.textContent = sheetConfig ? 'Manage Google Sheet DB' : 'Connect Google Sheet';
  }
}

/* ---------- 5. AUTHENTICATION (No Demo Account Buttons or Password Hints) ---------- */
function openAuthModal() {
  document.getElementById('authModal').classList.add('open');
  document.getElementById('authError').style.display = 'none';
  document.getElementById('authSuccess').style.display = 'none';
  const user = getCurrentUser();
  const box = document.getElementById('currentSessionBox');
  if (user) {
    box.innerHTML = `
      <div class="notice notice-teal" style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
        <div><strong>Signed in as:</strong> ${escapeHtml(user.name)} (${escapeHtml(user.role.toUpperCase())}) · ${escapeHtml(user.locationLabel)}</div>
        <button type="button" class="btn btn-outline btn-sm" onclick="logoutToGuest()">Sign Out</button>
      </div>`;
  } else {
    box.innerHTML = `<div class="notice notice-amber">Currently browsing as <strong>Unregistered Guest Visitor</strong> (${sheetConfig ? 'synced with Google Sheet' : 'using browser localStorage'}).</div>`;
  }
  if (typeof renderAuthGoogleBox === 'function') {
    renderAuthGoogleBox();
  }
}

function closeAuthModal() {
  document.getElementById('authModal').classList.remove('open');
}

function setAuthMode(mode) {
  authMode = mode;
  document.getElementById('authTabLogin').classList.toggle('active', mode === 'login');
  document.getElementById('authTabSignup').classList.toggle('active', mode === 'signup');
  document.getElementById('signupFields').style.display = mode === 'signup' ? 'grid' : 'none';
  document.getElementById('authSubmitBtn').textContent = mode === 'login' ? 'Sign In' : 'Create Account';
  document.getElementById('authError').style.display = 'none';
  document.getElementById('authSuccess').style.display = 'none';
}

function logoutToGuest() {
  isApplyingRemoteState = true;
  state.currentUserId = null;
  resetTransientUiState();
  saveState();
  isApplyingRemoteState = false;
  closeAuthModal();
  syncNavVisibility();
  switchTab('marketplace');
  showToast('Signed out to Guest Visitor mode.');
}

async function handleAuthSubmit(e) {
  e.preventDefault();
  const email = document.getElementById('authEmail').value.trim();
  const passwordEl = document.getElementById('authPassword');
  const password = passwordEl.value;
  const errEl = document.getElementById('authError');
  const okEl = document.getElementById('authSuccess');
  const submitBtn = document.getElementById('authSubmitBtn');
  errEl.style.display = 'none';
  okEl.style.display = 'none';

  if (!isValidEmail(email)) {
    errEl.textContent = 'Please enter a valid email address (e.g., name@gmail.com).';
    errEl.style.display = 'block';
    return;
  }

  if (authMode === 'login') {
    const found = state.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!found || found.password !== password) {
      errEl.textContent = 'Invalid email or password.';
      errEl.style.display = 'block';
      return;
    }
    if (found.registrationStatus === 'Pending') {
      errEl.textContent = 'Your account registration is pending Admin approval.';
      errEl.style.display = 'block';
      return;
    }
    if (found.registrationStatus === 'Rejected') {
      errEl.textContent = 'Your account registration was rejected by an Admin.';
      errEl.style.display = 'block';
      return;
    }
    isApplyingRemoteState = true;
    state.currentUserId = found.id;
    passwordEl.value = '';
    resetTransientUiState();
    saveState();
    isApplyingRemoteState = false;
    closeAuthModal();
    syncNavVisibility();
    switchTab(getDefaultTab(found.role));
    showToast(`Signed in as ${found.name} (${found.role}).`);
  } else {
    const dummyCheck = validateEmailNotDummyLocal(email);
    if (!dummyCheck.ok) {
      errEl.textContent = dummyCheck.reason || 'Dummy or inactive emails are not allowed.';
      errEl.style.display = 'block';
      return;
    }
    const role = document.getElementById('signupRole').value;
    const name = document.getElementById('signupName').value.trim();
    const phone = document.getElementById('signupPhone').value.trim();
    const loc = document.getElementById('signupLocation').value.trim() || 'Metro Manila';
    if (!name || password.length < 4) {
      errEl.textContent = 'Enter a name and password (at least 4 characters).';
      errEl.style.display = 'block';
      return;
    }
    if (!isValidContactNumber(phone)) {
      errEl.textContent = 'Please enter a valid contact number (7 to 15 digits).';
      errEl.style.display = 'block';
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Verifying Active Email...';
    }
    try {
      const mxCheck = await verifyActiveEmailLocal(email);
      if (!mxCheck.ok) {
        errEl.textContent = mxCheck.reason || 'Email domain is not active or cannot receive emails.';
        errEl.style.display = 'block';
        return;
      }

      if (sheetConfig && sheetConfig.mode === 'bridge' && sheetConfig.bridgeUrl) {
        await pullLatestFromSheetLocal(true);
      }

      const existingUser = state.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (existingUser) {
        if (existingUser.registrationStatus === 'Pending') {
          errEl.textContent = 'This email address is already registered and awaiting Admin approval.';
        } else if (existingUser.registrationStatus === 'Rejected') {
          errEl.textContent = 'This email registration was previously rejected. Please contact an Admin.';
        } else {
          errEl.textContent = 'This email address is already registered and active. Please sign in instead.';
        }
        errEl.style.display = 'block';
        return;
      }

      const requiresApproval = role === 'buyer' || role === 'seller';
      const newUser = {
        id: 'usr_' + Date.now(),
        name,
        email,
        phone,
        password,
        role,
        locationLabel: loc,
        lat: 14.5995,
        lng: 120.9842,
        registrationStatus: requiresApproval ? 'Pending' : 'Approved',
      };
      state.users.push(newUser);
      passwordEl.value = '';
      if (requiresApproval) {
        addNotification('admin', `New ${role} Registration Pending`, `${name} (${email} · ${phone}) awaits Admin approval.`);
        saveState();
        renderAll();
        okEl.textContent = 'Registration submitted! An Admin must approve your account before you can sign in.';
        okEl.style.display = 'block';
        showToast('Registration submitted for Admin approval.');
        return;
      }
      state.currentUserId = newUser.id;
      resetTransientUiState();
      saveState();
      closeAuthModal();
      syncNavVisibility();
      switchTab('admin');
      showToast(`Created admin account for ${name}.`);
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = authMode === 'login' ? 'Sign In' : 'Create Account';
      }
    }
  }
}

/* ---------- 6. MARKETPLACE RENDERING ---------- */
function setCategory(cat) {
  selectedCategory = cat;
  renderMarketplace();
}

function renderMarketplace() {
  const catWrap = document.getElementById('categoryButtons');
  const cats = ['All', ...state.categories];
  catWrap.innerHTML = cats
    .map(
      (c) =>
        `<button type="button" class="seg-btn ${selectedCategory === c ? 'active' : ''}" onclick="setCategory('${escapeHtml(c).replace(/'/g, "\\'")}')">${escapeHtml(c)}</button>`
    )
    .join('');

  const q = document.getElementById('searchInput').value.trim().toLowerCase();
  const activeListings = state.listings.filter((l) => l.active);
  const filtered = activeListings.filter((item) => {
    const catOk = selectedCategory === 'All' || item.category === selectedCategory;
    const qOk =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.sellerName.toLowerCase().includes(q) ||
      item.sellerLocation.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return catOk && qOk;
  });

  const totalStock = activeListings.reduce((s, l) => s + l.stockKg, 0);
  const sellerCount = new Set(activeListings.map((l) => l.sellerId)).size;
  const activeOrders = state.orders.filter((o) => o.orderStatus !== 'Cancelled' && o.orderStatus !== 'Rejected').length;

  document.getElementById('heroKpis').innerHTML = `
    <div class="kpi-cell"><div class="muted">Available Catch Stock</div><div class="kpi-value mono">${totalStock} kg</div></div>
    <div class="kpi-cell"><div class="muted">Verified Sellers</div><div class="kpi-value mono">${sellerCount} Ports</div></div>
    <div class="kpi-cell"><div class="muted">Regulated Species</div><div class="kpi-value mono">${state.priceLimits.length} Caps</div></div>
    <div class="kpi-cell"><div class="muted">Active GPS Orders</div><div class="kpi-value mono">${activeOrders} Orders</div></div>
  `;

  document.getElementById('catalogCountText').textContent = `Showing ${filtered.length} active fish listings`;

  const grid = document.getElementById('catalogGrid');
  if (filtered.length === 0) {
    grid.innerHTML = `<div class="panel panel-body">No fish listings matched your search.</div>`;
    return;
  }

  grid.innerHTML = filtered
    .map((item) => {
      const comp = checkCompliance(item.pricePerKg, item.speciesKey);
      const capHtml = comp.ok
        ? `<span style="color:#0f766e; font-size:12px; font-weight:600">Within ₱${comp.lim ? comp.lim.maxPrice : '--'}/kg cap</span>`
        : `<span style="color:#b91c1c; font-size:12px; font-weight:600">Over cap (${escapeHtml(comp.reason)})</span>`;

      return `
        <article class="product-card">
          <div class="product-img-wrap">
            <img src="${escapeHtml(item.photoUrl || './images/hero.jpg')}" alt="${escapeHtml(item.title)}" />
          </div>
          <div class="product-body">
            <div>
              <div class="muted" style="font-size:12px">${escapeHtml(item.category)} · ${escapeHtml(item.freshnessGrade)}</div>
              <h3 style="font-size:16px; margin:4px 0 6px">${escapeHtml(item.title)}</h3>
              <div class="muted" style="font-size:12px">${escapeHtml(item.sellerName)} · ${escapeHtml(item.sellerLocation)}</div>
              <p class="muted" style="font-size:12px; margin:8px 0 0">${escapeHtml(item.description)}</p>
            </div>
            <div>
              <div class="price-row">
                <div><span class="price-tag mono">${php(item.pricePerKg)}</span> <span class="muted">/ kg</span></div>
                <span class="muted mono">${item.stockKg} kg left</span>
              </div>
              <div style="margin:8px 0 12px">${capHtml}</div>
              <button type="button" class="btn btn-dark" style="width:100%" ${item.stockKg <= 0 ? 'disabled' : ''} onclick="openOrderModal('${item.id}')">
                ${item.stockKg > 0 ? 'View Details &amp; Order' : 'Out of Stock'}
              </button>
            </div>
          </div>
        </article>`;
    })
    .join('');
}

/* ---------- 7. BUYER ORDER + QR GATEWAYS + COD VS ONLINE CONFIRMATION ---------- */
let currentOrderListingId = null;

function openOrderModal(listingId) {
  currentOrderListingId = listingId;
  const item = state.listings.find((l) => l.id === listingId);
  if (!item) return;
  const user = getCurrentUser();
  const sellerCfg = getSellerConfig(item.sellerId);

  document.getElementById('orderModalTitle').textContent = item.title;
  document.getElementById('orderModalSeller').textContent = `${item.sellerName} · ${item.sellerLocation}`;
  document.getElementById('orderModal').classList.add('open');

  const defaultQty = Math.min(3, item.stockKg);
  const defaultAddr = user ? user.locationLabel : '48 Katipunan Ave, Quezon City';
  const defaultPhone = user && user.phone ? user.phone : '+63 917 555 0184';

  document.getElementById('orderModalBody').innerHTML = `
    <form onsubmit="submitBuyerOrder(event)" style="display:grid; gap:14px">
      <div class="form-grid-2">
        <div>
          <label for="ordQty">Quantity (kg) · Max ${item.stockKg} kg</label>
          <input type="number" id="ordQty" min="1" max="${item.stockKg}" value="${defaultQty}" oninput="recalcOrderPreview('${item.id}')" />
        </div>
        <div>
          <label for="ordPhone">Contact Number</label>
          <input type="text" id="ordPhone" value="${escapeHtml(defaultPhone)}" required />
        </div>
      </div>

      <div>
        <div style="display:flex; justify-content:space-between; align-items:center">
          <label for="ordAddr">Delivery Address &amp; GPS Pin</label>
          <button type="button" class="btn btn-outline btn-sm" onclick="captureBuyerGps()">Use Browser GPS</button>
        </div>
        <input type="text" id="ordAddr" value="${escapeHtml(defaultAddr)}" required style="margin-top:4px" />
        <div class="muted mono" id="ordGpsPreview" style="margin-top:4px">Destination GPS: 14.6760° N, 121.0437° E</div>
        <input type="hidden" id="ordLat" value="14.6760" />
        <input type="hidden" id="ordLng" value="121.0437" />
      </div>

      <div>
        <label for="ordPayMethod">Payment Method</label>
        <select id="ordPayMethod" onchange="toggleGatewaySection('${item.id}')">
          <option value="Online Payment (E-Wallet / Bank)">Online Payment (E-Wallet / Bank)</option>
          <option value="Cash on Delivery (COD)">Cash on Delivery (COD)</option>
        </select>
      </div>

      <div id="ordGatewayBox"></div>

      <div class="notice" style="background: var(--surface-muted)" id="ordComputationBox"></div>

      <div style="display:flex; justify-content:flex-end; gap:8px">
        <button type="button" class="btn btn-outline" onclick="closeOrderModal()">Cancel</button>
        <button type="submit" id="ordSubmitBtn" class="btn btn-primary">Place Order</button>
      </div>
    </form>
  `;
  toggleGatewaySection(item.id);
  recalcOrderPreview(item.id);
}

function toggleGatewaySection(listingId) {
  const item = state.listings.find((l) => l.id === listingId);
  if (!item) return;
  const sellerCfg = getSellerConfig(item.sellerId);
  const method = document.getElementById('ordPayMethod').value;
  const box = document.getElementById('ordGatewayBox');
  const submitBtn = document.getElementById('ordSubmitBtn');

  if (method === 'Cash on Delivery (COD)') {
    box.innerHTML = `<div class="notice notice-amber">Cash on Delivery selected. Continue to Place Order and confirm with <strong>Order Confirmed</strong>.</div>`;
    submitBtn.textContent = 'Place Order';
    return;
  }

  submitBtn.textContent = 'Place Order & Pay Online';
  const gws = sellerCfg.paymentGateways || [];
  if (gws.length === 0) {
    box.innerHTML = `<div class="notice notice-amber">Seller has not configured QR channels yet; standard online confirmation applies.</div>`;
    return;
  }

  box.innerHTML = `
    <div class="panel" style="margin-bottom:0">
      <div class="panel-body" style="padding:14px; display:grid; gap:10px">
        <div>
          <label for="ordGatewaySelect">Select Seller E-Wallet or Bank Channel</label>
          <select id="ordGatewaySelect" onchange="renderSelectedGatewayDetails('${item.sellerId}')">
            ${gws.map((g) => `<option value="${escapeHtml(g.id)}">${escapeHtml(g.providerName)} (${escapeHtml(g.type)})</option>`).join('')}
          </select>
        </div>
        <div id="ordGatewayDetail"></div>
      </div>
    </div>
  `;
  renderSelectedGatewayDetails(item.sellerId);
}

function renderSelectedGatewayDetails(sellerId) {
  const sellerCfg = getSellerConfig(sellerId);
  const sel = document.getElementById('ordGatewaySelect');
  const gw = (sellerCfg.paymentGateways || []).find((g) => g.id === (sel ? sel.value : ''));
  const target = document.getElementById('ordGatewayDetail');
  if (!gw || !target) return;
  target.innerHTML = `
    <div style="display:flex; gap:14px; align-items:flex-start; flex-wrap:wrap">
      <img src="${escapeHtml(gw.qrCodeUrl)}" alt="Payment QR" class="qr-preview" />
      <div style="flex:1; min-width:180px; font-size:12px">
        <div><strong>${escapeHtml(gw.providerName)}</strong> (${escapeHtml(gw.type)})</div>
        <div class="muted">Account Name: <strong>${escapeHtml(gw.accountName)}</strong></div>
        <div class="muted mono">Account / Mobile: ${escapeHtml(gw.accountNumber)}</div>
        <p style="margin:6px 0 0">${escapeHtml(gw.instructions)}</p>
      </div>
    </div>
  `;
}

function recalcOrderPreview(listingId) {
  const item = state.listings.find((l) => l.id === listingId);
  if (!item) return;
  const sellerCfg = getSellerConfig(item.sellerId);
  const qty = Math.max(1, Number(document.getElementById('ordQty').value) || 1);
  const sub = item.pricePerKg * qty;
  const total = sub + sellerCfg.deliveryFee + sellerCfg.coldChainFee;
  document.getElementById('ordComputationBox').innerHTML = `
    <strong>Automatic Price Computation:</strong><br/>
    Subtotal (${qty} kg × ${php(item.pricePerKg)}): <span class="mono">${php(sub)}</span><br/>
    Delivery Fee: <span class="mono">${php(sellerCfg.deliveryFee)}</span> · Cold-Chain Ice Fee: <span class="mono">${php(sellerCfg.coldChainFee)}</span><br/>
    <div style="margin-top:6px; font-size:15px"><strong>Total Amount: <span class="mono" style="color:var(--accent)">${php(total)}</span></strong></div>
  `;
}

function captureBuyerGps() {
  if (!navigator.geolocation) {
    showToast('Browser geolocation unavailable; using default coordinates.');
    return;
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const lat = pos.coords.latitude.toFixed(4);
      const lng = pos.coords.longitude.toFixed(4);
      document.getElementById('ordLat').value = lat;
      document.getElementById('ordLng').value = lng;
      document.getElementById('ordGpsPreview').textContent = `Destination GPS: ${lat}° N, ${lng}° E`;
    },
    () => showToast('GPS permission denied; keeping metro coordinates.')
  );
}

function submitBuyerOrder(e) {
  e.preventDefault();
  const item = state.listings.find((l) => l.id === currentOrderListingId);
  if (!item || item.stockKg <= 0) {
    showToast('This catch listing is currently out of stock.');
    return;
  }
  const sellerCfg = getSellerConfig(item.sellerId);

  const qty = Math.min(item.stockKg, Math.max(1, Math.round(Number(document.getElementById('ordQty').value) || 1)));
  const phone = document.getElementById('ordPhone').value.trim() || '+63 917 000 0000';
  const addr = document.getElementById('ordAddr').value.trim() || 'Metro Manila Delivery Hub';
  const payMethod = document.getElementById('ordPayMethod').value;
  const gwSel = document.getElementById('ordGatewaySelect');
  const gwObj = gwSel ? (sellerCfg.paymentGateways || []).find((g) => g.id === gwSel.value) : null;
  const parsedLat = Number(document.getElementById('ordLat').value);
  const parsedLng = Number(document.getElementById('ordLng').value);
  const destLat = Number.isFinite(parsedLat) ? parsedLat : 14.676;
  const destLng = Number.isFinite(parsedLng) ? parsedLng : 121.0437;

  const user = getCurrentUser();
  const buyerName = user ? user.name : 'Guest Visitor Buyer';
  const buyerId = user ? user.id : 'guest_buyer';

  const totalAmount = item.pricePerKg * qty + sellerCfg.deliveryFee + sellerCfg.coldChainFee;
  const orderId = 'ORD-2026-' + Math.floor(1050 + Math.random() * 8900);
  const now = new Date().toISOString();

  item.stockKg = Math.max(0, item.stockKg - qty);

  const newOrder = {
    id: orderId,
    listingId: item.id,
    fishTitle: item.title,
    speciesKey: item.speciesKey,
    sellerId: item.sellerId,
    sellerName: item.sellerName,
    buyerId,
    buyerName,
    buyerPhone: phone,
    quantityKg: qty,
    unitPrice: item.pricePerKg,
    deliveryFee: sellerCfg.deliveryFee,
    coldChainFee: sellerCfg.coldChainFee,
    totalAmount,
    paymentMethod: payMethod,
    paymentGatewayName: gwObj ? `${gwObj.providerName} (${gwObj.type})` : undefined,
    paymentStatus: 'Pending',
    orderStatus: 'Pending Payment',
    deliveryAddress: addr,
    originLabel: item.sellerLocation,
    originLat: item.sellerLat,
    originLng: item.sellerLng,
    currentLat: item.sellerLat,
    currentLng: item.sellerLng,
    destLat,
    destLng,
    progressPct: 10,
    checkpoints: [
      {
        label: 'Order Placed · GPS Initialized',
        lat: item.sellerLat,
        lng: item.sellerLng,
        timestamp: now,
        note: `Created via ${payMethod}`,
      },
    ],
    createdAt: now,
  };

  state.orders.unshift(newOrder);
  state.transactions.unshift({
    id: 'TXN-' + Math.floor(9010 + Math.random() * 900),
    orderId,
    fishTitle: item.title,
    quantityKg: qty,
    totalAmount,
    paymentMethod: payMethod,
    paymentStatus: 'Pending',
    locationLabel: `${item.sellerLocation} -> ${addr}`,
    coordinates: `${destLat.toFixed(4)}° N, ${destLng.toFixed(4)}° E`,
    timestamp: now,
  });

  addNotification(
    'buyer',
    `New Order ${orderId} Placed`,
    `Order for ${qty} kg ${item.title} (${php(totalAmount)}) from ${item.sellerName} has been placed.`,
    buyerId
  );
  addNotification(
    'seller',
    `New Order ${orderId}`,
    `${buyerName} ordered ${qty} kg of ${item.title} (${php(totalAmount)}).`,
    item.sellerId
  );
  addNotification(
    'admin',
    `New Order ${orderId} Logged`,
    `${buyerName} placed an order with ${item.sellerName} (${qty} kg · ${php(totalAmount)}). GPS tracking started.`
  );

  selectedOrderId = orderId;
  saveState();
  renderAll();

  const isCod = payMethod === 'Cash on Delivery (COD)';
  document.getElementById('orderModalBody').innerHTML = `
    <div class="notice notice-amber" style="margin-bottom:14px">
      <strong>${isCod ? 'Cash on Delivery (COD) Confirmation:' : 'Online Payment Confirmation Required:'}</strong><br/>
      System calculated <strong class="mono">${php(totalAmount)}</strong>, initialized GPS, saved transaction record, and logged notifications.
    </div>
    <p style="font-size:14px">${isCod ? `Confirm COD order <strong>${orderId}</strong>?` : `Have you completed online payment for <strong>${orderId}</strong>?`}</p>
    <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:16px">
      <button type="button" class="btn btn-danger-soft" onclick="confirmPaymentDecision('${orderId}', false)">No — Cancel Order</button>
      <button type="button" class="btn btn-teal" onclick="confirmPaymentDecision('${orderId}', true)">
        ${isCod ? 'Order Confirmed' : 'Yes — Payment Confirmed'}
      </button>
    </div>
  `;
}

function confirmPaymentDecision(orderId, isConfirmed) {
  const order = state.orders.find((o) => o.id === orderId);
  if (!order || order.paymentStatus !== 'Pending') return;
  const now = new Date().toISOString();
  const isCod = order.paymentMethod === 'Cash on Delivery (COD)';

  if (isConfirmed) {
    order.paymentStatus = 'Confirmed';
    order.orderStatus = 'Confirmed';
    order.progressPct = 25;
    order.checkpoints.push({
      label: isCod ? 'Order Confirmed (COD)' : 'Payment Confirmed (Online)',
      lat: order.currentLat,
      lng: order.currentLng,
      timestamp: now,
      note: isCod ? 'COD order confirmed.' : `Online payment confirmed via ${order.paymentGatewayName || order.paymentMethod}.`,
    });
    state.transactions.forEach((t) => {
      if (t.orderId === orderId) t.paymentStatus = 'Confirmed';
    });
    if (isCod) {
      addNotification('buyer', `Order ${orderId} Confirmed`, `COD order confirmed (${php(order.totalAmount)}). Seller is preparing your catch.`, order.buyerId);
      addNotification('seller', `Confirmed COD Order ${orderId}`, `Proceed to prepare and deliver ${order.quantityKg} kg.`, order.sellerId);
      showToast(`Order ${orderId} confirmed (COD)!`);
    } else {
      addNotification('buyer', `Order ${orderId} Confirmed`, `Online payment confirmed. Seller has been notified.`, order.buyerId);
      addNotification(
        'seller',
        `Online Payment Received for ${orderId}`,
        `Buyer confirmed online payment of ${php(order.totalAmount)} via ${order.paymentGatewayName || order.paymentMethod}. Ready to prepare & ship.`,
        order.sellerId
      );
      showToast(`Online payment confirmed! Seller notified of payment for ${orderId}.`);
    }
  } else {
    order.paymentStatus = 'Cancelled';
    order.orderStatus = 'Cancelled';
    order.checkpoints.push({
      label: 'Order Cancelled (Not Confirmed)',
      lat: order.currentLat,
      lng: order.currentLng,
      timestamp: now,
      note: 'Stock restored to seller inventory.',
    });
    const listing = state.listings.find((l) => l.id === order.listingId);
    if (listing) listing.stockKg += order.quantityKg;
    state.transactions.forEach((t) => {
      if (t.orderId === orderId) t.paymentStatus = 'Cancelled';
    });
    addNotification('buyer', `Order ${orderId} Cancelled`, `Order not confirmed and cancelled.`, order.buyerId);
    addNotification('seller', `Order ${orderId} Cancelled`, `${order.quantityKg} kg returned to inventory.`, order.sellerId);
    showToast(`Order ${orderId} cancelled and stock restored.`);
  }

  saveState();
  closeOrderModal();
  renderAll();
}

function closeOrderModal() {
  document.getElementById('orderModal').classList.remove('open');
}

/* ---------- 8. ORDERS, GPS TRACKER (SELLER PIN VS BUYER VIEW-ONLY) & TRANSACTIONS ---------- */
function setOrderFilter(filter, btn) {
  selectedOrderFilter = filter;
  btn.parentElement.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('active'));
  btn.classList.add('active');
  renderOrdersAndGps();
}

function handleOrderDropdownChange(val) {
  buyerOrderDropdownValue = val;
  if (val !== 'all') selectedOrderId = val;
  renderOrdersAndGps();
}

function handleTxnDropdownChange(val) {
  txnDropdownValue = val;
  renderOrdersAndGps();
}

function selectOrder(orderId) {
  selectedOrderId = orderId;
  stagedSellerPin = null;
  renderOrdersAndGps();
  renderSellerHub();
}

function getScopedOrders() {
  const user = getCurrentUser();
  if (!user) return state.orders.filter((o) => o.buyerId === 'guest_buyer');
  if (user.role === 'admin') return state.orders;
  if (user.role === 'seller') return state.orders.filter((o) => o.sellerId === user.id);
  return state.orders.filter((o) => o.buyerId === user.id);
}

function getScopedTransactions() {
  const user = getCurrentUser();
  if (user && user.role === 'admin') return state.transactions;
  const orderIds = new Set(getScopedOrders().map((o) => o.id));
  return state.transactions.filter((t) => orderIds.has(t.orderId));
}

function advanceGps(orderId) {
  const user = getCurrentUser();
  if (!user || (user.role !== 'seller' && user.role !== 'admin')) return;
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) return;
  if (user.role === 'seller' && order.sellerId !== user.id) return;
  order.progressPct = Math.min(100, (Number(order.progressPct) || 0) + 25);
  order.orderStatus = order.progressPct >= 100 ? 'Delivered' : 'In Transit';
  const ratio = order.progressPct / 100;
  order.currentLat = Number((order.originLat + (order.destLat - order.originLat) * ratio).toFixed(4));
  order.currentLng = Number((order.originLng + (order.destLng - order.originLng) * ratio).toFixed(4));
  order.checkpoints.push({
    label: order.orderStatus === 'Delivered' ? 'Arrived at Buyer Destination' : `GPS Transit (${order.progressPct}%)`,
    lat: order.currentLat,
    lng: order.currentLng,
    timestamp: new Date().toISOString(),
    note: 'Cold-chain crate monitored.',
  });
  if (order.orderStatus === 'Delivered') {
    notifyOrderDelivered(order);
  } else {
    addNotification('buyer', `GPS Update: ${order.id}`, `Shipment at ${order.progressPct}% (${order.currentLat}° N, ${order.currentLng}° E).`, order.buyerId);
  }
  saveState();
  renderAll();
}

function handleSvgMapClick(ev, orderId) {
  const user = getCurrentUser();
  if (!user || (user.role !== 'seller' && user.role !== 'admin')) return;
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) return;
  if (user.role === 'seller' && order.sellerId !== user.id) return;

  const rect = ev.currentTarget.getBoundingClientRect();
  const ratio = rect.width > 0 ? Math.min(1, Math.max(0, (ev.clientX - rect.left) / rect.width)) : 0.5;
  const lat = Number((order.originLat + (order.destLat - order.originLat) * ratio).toFixed(4));
  const lng = Number((order.originLng + (order.destLng - order.originLng) * ratio).toFixed(4));
  stagedSellerPin = { lat, lng };
  const latInput = document.getElementById('pinLatInput_' + orderId);
  const lngInput = document.getElementById('pinLngInput_' + orderId);
  if (latInput) latInput.value = lat;
  if (lngInput) lngInput.value = lng;
  showToast(`Pinned GPS on map: ${lat}° N, ${lng}° E`);
}

function useDeviceGpsForOrder(orderId) {
  if (!navigator.geolocation) {
    showToast('Browser geolocation unavailable.');
    return;
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const lat = Number(pos.coords.latitude.toFixed(4));
      const lng = Number(pos.coords.longitude.toFixed(4));
      stagedSellerPin = { lat, lng };
      const latInput = document.getElementById('pinLatInput_' + orderId);
      const lngInput = document.getElementById('pinLngInput_' + orderId);
      if (latInput) latInput.value = lat;
      if (lngInput) lngInput.value = lng;
      showToast(`Captured device GPS (${lat}° N, ${lng}° E).`);
    },
    () => showToast('Location permission denied. Click map or enter lat/lng manually.')
  );
}

function submitSellerPinUpdate(e, orderId) {
  e.preventDefault();
  const user = getCurrentUser();
  if (!user || (user.role !== 'seller' && user.role !== 'admin')) return;
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) return;
  if (user.role === 'seller' && order.sellerId !== user.id) return;
  const rawLat = Number(document.getElementById('pinLatInput_' + orderId).value);
  const rawLng = Number(document.getElementById('pinLngInput_' + orderId).value);
  const lat = Number.isFinite(rawLat) ? rawLat : Number(order.currentLat) || 14.6476;
  const lng = Number.isFinite(rawLng) ? rawLng : Number(order.currentLng) || 120.9462;
  const status = document.getElementById('pinStatusSelect_' + orderId).value;
  const note = document.getElementById('pinNoteInput_' + orderId).value.trim() || `Seller pinned GPS (${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E)`;

  order.currentLat = lat;
  order.currentLng = lng;
  order.orderStatus = status;
  if (status === 'Confirmed') order.progressPct = 25;
  if (status === 'Preparing') order.progressPct = 40;
  if (status === 'In Transit') order.progressPct = Math.max(65, Math.min(90, (Number(order.progressPct) || 0) + 15));
  if (status === 'Delivered') order.progressPct = 100;

  order.checkpoints.push({
    label: `GPS Pin · ${status}`,
    lat,
    lng,
    timestamp: new Date().toISOString(),
    note,
  });

  if (status === 'Delivered') {
    notifyOrderDelivered(order);
  } else {
    addNotification('buyer', `Live GPS Pin · ${orderId}: ${status}`, `Seller pinned ${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E.`, order.buyerId);
  }
  stagedSellerPin = null;
  saveState();
  renderAll();
  showToast(`Pinned GPS and updated ${orderId} to ${status}.`);
}

function buildGpsMonitorHtml(active, canEditGps) {
  if (!active) {
    return `<div class="panel panel-body muted">Select an order to monitor GPS coordinates.</div>`;
  }
  const curLat = Number(active.currentLat) || 14.6476;
  const curLng = Number(active.currentLng) || 120.9462;
  const progress = Number(active.progressPct) || 0;
  const t = Math.min(1, Math.max(0, progress / 100));
  const sx = 60, sy = 150, mx = 240, my = 70, ex = 420, ey = 55;
  const cx = (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * mx + t * t * ex;
  const cy = (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * my + t * t * ey;
  const curPin = stagedSellerPin || { lat: curLat, lng: curLng };
  const checkpoints = Array.isArray(active.checkpoints) ? active.checkpoints : [];

  return `
    <div class="panel">
      <div class="panel-header">
        <div>
          <h3>${canEditGps ? `Seller Live GPS Monitor — ${escapeHtml(active.id)}` : `Delivery Hop Monitor (View-Only) — ${escapeHtml(active.id)}`}</h3>
          <p class="muted">${escapeHtml(active.originLabel)} → ${escapeHtml(active.deliveryAddress)}</p>
        </div>
        <div class="toolbar-group">
          ${
            canEditGps
              ? `<button type="button" class="btn btn-outline btn-sm" onclick="useDeviceGpsForOrder('${escapeHtml(active.id)}')">Use Device GPS</button>`
              : `<span class="muted" style="font-weight:600">View-only buyer tracking</span>`
          }
          ${
            canEditGps && active.paymentStatus === 'Confirmed' && active.orderStatus !== 'Delivered'
              ? `<button type="button" class="btn btn-teal btn-sm" onclick="advanceGps('${escapeHtml(active.id)}')">Advance Hop</button>`
              : ''
          }
        </div>
      </div>
      <div class="panel-body">
        <svg viewBox="0 0 480 200" ${canEditGps ? `onclick="handleSvgMapClick(event, '${escapeHtml(active.id)}')" style="width:100%; height:190px; background:#0f172a; border-radius:8px; display:block; cursor:crosshair"` : `style="width:100%; height:190px; background:#0f172a; border-radius:8px; display:block"`}>
          <path d="M ${sx} ${sy} Q ${mx} ${my} ${ex} ${ey}" fill="none" stroke="rgba(148,163,184,0.45)" stroke-width="2.5" stroke-dasharray="6 6" />
          <line x1="${sx}" y1="${sy}" x2="${cx}" y2="${cy}" stroke="#ea580c" stroke-width="3" />
          <circle cx="${sx}" cy="${sy}" r="6" fill="#0f766e" stroke="#fff" stroke-width="2" />
          <circle cx="${ex}" cy="${ey}" r="6" fill="#334155" stroke="#fff" stroke-width="2" />
          <circle cx="${cx}" cy="${cy}" r="11" fill="rgba(234,88,12,0.3)" />
          <circle cx="${cx}" cy="${cy}" r="6" fill="#ea580c" stroke="#fff" stroke-width="2" />
          <text x="${sx}" y="${sy + 20}" fill="#cbd5e1" font-size="10" text-anchor="middle">PORT</text>
          <text x="${ex - 10}" y="${ey - 12}" fill="#cbd5e1" font-size="10" text-anchor="middle">BUYER</text>
        </svg>

        <div style="display:flex; justify-content:space-between; font-size:12px; margin-top:10px" class="mono">
          <span>GPS Fix: ${curLat.toFixed(4)}° N, ${curLng.toFixed(4)}° E</span>
          <span>Progress: ${progress}% (${escapeHtml(active.orderStatus)})</span>
        </div>

        ${
          canEditGps
            ? `<form onsubmit="submitSellerPinUpdate(event, '${escapeHtml(active.id)}')" style="margin-top:14px; padding:12px; background:var(--surface-muted); border:1px solid var(--border); border-radius:8px; display:grid; gap:10px">
                 <strong style="font-size:12px">Click map above or enter coordinates to pin GPS &amp; update order status:</strong>
                 <div class="form-grid-3">
                   <div>
                     <label>Latitude</label>
                     <input type="number" step="0.0001" id="pinLatInput_${escapeHtml(active.id)}" value="${curPin.lat}" />
                   </div>
                   <div>
                     <label>Longitude</label>
                     <input type="number" step="0.0001" id="pinLngInput_${escapeHtml(active.id)}" value="${curPin.lng}" />
                   </div>
                   <div>
                     <label>Order Status</label>
                     <select id="pinStatusSelect_${escapeHtml(active.id)}">
                       ${['Confirmed', 'Preparing', 'In Transit', 'Delivered'].map((st) => `<option value="${st}" ${active.orderStatus === st ? 'selected' : ''}>${st}</option>`).join('')}
                     </select>
                   </div>
                 </div>
                 <div class="toolbar-group">
                   <input type="text" id="pinNoteInput_${escapeHtml(active.id)}" placeholder="Waypoint note (e.g., Passed tollgate · 1.5°C)" style="flex:1" />
                   <button type="submit" class="btn btn-primary btn-sm">Pin &amp; Update</button>
                 </div>
               </form>`
            : ''
        }

        <div style="margin-top:14px">
          <strong style="font-size:12px">Vertical Status &amp; GPS Waypoint Timeline (Click to Open Google Maps):</strong>
          <ul class="timeline">
            ${checkpoints
              .map((cp) => {
                const cpLat = Number(cp.lat) || 0;
                const cpLng = Number(cp.lng) || 0;
                return `
              <li class="timeline-item">
                <span class="timeline-dot"></span>
                <a
                  class="timeline-card"
                  href="https://www.google.com/maps/search/?api=1&query=${cpLat},${cpLng}"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Open pinned GPS (${cpLat.toFixed(4)}° N, ${cpLng.toFixed(4)}° E) in Google Maps"
                >
                  <div style="display:flex; justify-content:space-between; gap:8px">
                    <strong>${escapeHtml(cp.label)}</strong>
                    <span class="mono muted">${formatTimeSafe(cp.timestamp)}</span>
                  </div>
                  ${cp.note ? `<div class="muted" style="margin-top:2px">${escapeHtml(cp.note)}</div>` : ''}
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-top:4px; flex-wrap:wrap">
                    <span class="mono" style="color:var(--teal)">GPS: ${cpLat.toFixed(4)}° N, ${cpLng.toFixed(4)}° E</span>
                    <span style="color:var(--accent); font-weight:600">Open in Google Maps ↗</span>
                  </div>
                </a>
              </li>`;
              })
              .join('')}
          </ul>
        </div>
      </div>
    </div>`;
}

function renderOrdersAndGps() {
  const user = getCurrentUser();
  const role = user ? user.role : 'guest';
  const canEditGps = role === 'seller' || role === 'admin';
  const scopedOrders = getScopedOrders();
  const scopedTxns = getScopedTransactions();

  if (buyerOrderDropdownValue !== 'all' && !scopedOrders.some((o) => o.id === buyerOrderDropdownValue)) {
    buyerOrderDropdownValue = 'all';
  }
  if (txnDropdownValue !== 'all' && !scopedTxns.some((t) => t.id === txnDropdownValue)) {
    txnDropdownValue = 'all';
  }
  if (scopedOrders.length === 0) {
    selectedOrderId = null;
  } else if (!scopedOrders.some((o) => o.id === selectedOrderId)) {
    selectedOrderId = scopedOrders[0].id;
  }

  document.getElementById('ordersGpsSubtitle').textContent =
    role === 'admin'
      ? 'Regulatory oversight across all orders · Pin live GPS coordinates to update delivery hops'
      : role === 'seller'
        ? 'Showing only orders placed by buyers for your listings · Pin live GPS coordinates to update delivery hops'
        : role === 'buyer'
          ? 'Showing only orders associated with your account · View-only delivery hop monitor and transaction records'
          : 'Showing guest orders saved in localStorage · View-only delivery hop monitor and transaction records';

  const orderDropdown = document.getElementById('buyerOrderDropdown');
  orderDropdown.innerHTML =
    `<option value="all">All Orders (${scopedOrders.length})</option>` +
    scopedOrders.map((o) => `<option value="${escapeHtml(o.id)}" ${buyerOrderDropdownValue === o.id ? 'selected' : ''}>${escapeHtml(o.id)} · ${escapeHtml(o.fishTitle)}</option>`).join('');

  const statusFiltered = scopedOrders.filter((o) => {
    if (selectedOrderFilter === 'Pending') return o.paymentStatus === 'Pending';
    if (selectedOrderFilter === 'Active') return ['Confirmed', 'Preparing', 'In Transit'].includes(o.orderStatus);
    if (selectedOrderFilter === 'Completed') return ['Delivered', 'Cancelled', 'Rejected'].includes(o.orderStatus);
    return true;
  });

  const filtered = buyerOrderDropdownValue === 'all' ? statusFiltered : statusFiltered.filter((o) => o.id === buyerOrderDropdownValue);

  const emptyOrdersText =
    scopedOrders.length === 0
      ? role === 'seller'
        ? 'No buyer orders have been placed for your catch listings yet.'
        : role === 'buyer'
          ? 'You have not placed any orders on this account yet.'
          : role === 'guest'
            ? 'No guest orders placed in this browser yet. Browse the Marketplace to place an order or sign in.'
            : 'No orders recorded yet.'
      : 'No orders in this filter.';

  const listEl = document.getElementById('ordersListContainer');
  if (filtered.length === 0) {
    listEl.innerHTML = `<div class="panel panel-body muted">${emptyOrdersText}</div>`;
  } else {
    listEl.innerHTML = filtered
      .map((o) => {
        const isSel = o.id === selectedOrderId;
        const isCod = o.paymentMethod === 'Cash on Delivery (COD)';
        const decisionBtns =
          role !== 'seller' && o.paymentStatus === 'Pending'
            ? `<div style="display:flex; gap:8px; margin-top:10px" onclick="event.stopPropagation()">
                 <button type="button" class="btn btn-teal btn-sm" onclick="confirmPaymentDecision('${escapeHtml(o.id)}', true)">${isCod ? 'Order Confirmed' : 'Yes — Payment Confirmed'}</button>
                 <button type="button" class="btn btn-danger-soft btn-sm" onclick="confirmPaymentDecision('${escapeHtml(o.id)}', false)">Cancel (No)</button>
               </div>`
            : '';
        return `
          <div class="panel" style="cursor:pointer; border-color:${isSel ? 'var(--accent)' : 'var(--border)'}" onclick="selectOrder('${escapeHtml(o.id)}')">
            <div class="panel-body">
              <div style="display:flex; justify-content:space-between; gap:8px">
                <div>
                  <div class="muted mono" style="font-size:11px">${escapeHtml(o.id)} · ${escapeHtml(o.paymentMethod)}</div>
                  <strong style="font-size:14px">${escapeHtml(o.fishTitle)}</strong>
                  <div class="muted">${escapeHtml(o.buyerName)} → ${escapeHtml(o.deliveryAddress)} (Seller: ${escapeHtml(o.sellerName)})</div>
                </div>
                <strong class="mono" style="color:var(--accent)">${php(o.totalAmount)}</strong>
              </div>
              <div style="margin-top:8px; display:flex; justify-content:space-between; font-size:12px">
                <span>Status: <strong>${escapeHtml(o.orderStatus)}</strong></span>
                <span>Payment: <strong>${escapeHtml(o.paymentStatus)}</strong></span>
              </div>
              ${decisionBtns}
            </div>
          </div>`;
      })
      .join('');
  }

  const active = filtered.find((o) => o.id === selectedOrderId) || filtered[0] || null;
  document.getElementById('gpsMonitorContainer').innerHTML = buildGpsMonitorHtml(active, canEditGps);

  const txnDropdown = document.getElementById('txnDropdown');
  txnDropdown.innerHTML =
    `<option value="all">All Transactions (${scopedTxns.length})</option>` +
    scopedTxns.map((t) => `<option value="${escapeHtml(t.id)}" ${txnDropdownValue === t.id ? 'selected' : ''}>${escapeHtml(t.id)} · ${escapeHtml(t.orderId)}</option>`).join('');

  const filteredTxns = txnDropdownValue === 'all' ? scopedTxns : scopedTxns.filter((t) => t.id === txnDropdownValue);
  document.getElementById('transactionsTableBody').innerHTML =
    filteredTxns.length === 0
      ? `<tr><td colspan="7" class="muted" style="text-align:center; padding:24px">No transaction records found for this account.</td></tr>`
      : filteredTxns
          .map(
            (t) => `
      <tr>
        <td class="mono">${escapeHtml(t.id)} · ${escapeHtml(t.orderId)}</td>
        <td>${escapeHtml(t.fishTitle)}</td>
        <td class="text-right mono">${t.quantityKg} kg</td>
        <td class="text-right mono"><strong>${php(t.totalAmount)}</strong></td>
        <td>${escapeHtml(t.locationLabel)}<br/><span class="muted mono">${escapeHtml(t.coordinates)}</span></td>
        <td><strong>${escapeHtml(t.paymentStatus)}</strong></td>
        <td class="text-right mono muted">${formatDateTimeSafe(t.timestamp)}</td>
      </tr>`
          )
          .join('');
}

function exportTransactionsCsv() {
  const scopedTxns = getScopedTransactions();
  const list = txnDropdownValue === 'all' ? scopedTxns : scopedTxns.filter((t) => t.id === txnDropdownValue);
  const rows = [
    ['Transaction ID', 'Order ID', 'Fish', 'Qty (kg)', 'Total (PHP)', 'Payment Method', 'Location', 'GPS Coordinates', 'Status', 'Time'],
    ...list.map((t) => [
      csvCell(t.id),
      csvCell(t.orderId),
      csvCell(t.fishTitle),
      t.quantityKg,
      Number(t.totalAmount || 0).toFixed(2),
      csvCell(t.paymentMethod),
      csvCell(t.locationLabel),
      csvCell(t.coordinates),
      csvCell(t.paymentStatus),
      csvCell(t.timestamp),
    ]),
  ];
  downloadCsv('tagumpay-fishmart-transactions.csv', rows);
}

/* ---------- 9. SELLER HUB (CAMERA, FEES, QR GATEWAYS, EDIT/REMOVE, GPS PIN) ---------- */
function compressDataUrlToFit(rawDataUrl, maxDim, onDone) {
  const img = new Image();
  img.onload = () => {
    const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round((img.width || maxDim) * scale));
    canvas.height = Math.max(1, Math.round((img.height || maxDim) * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      onDone(rawDataUrl);
      return;
    }
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const out = canvas.toDataURL('image/jpeg', 0.72);
    onDone(out.length <= 42000 ? out : canvas.toDataURL('image/jpeg', 0.52));
  };
  img.onerror = () => onDone(rawDataUrl);
  img.src = rawDataUrl;
}

function handleSellerPhotoUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    compressDataUrlToFit(reader.result, 420, (compressed) => {
      sellerUploadedPhoto = compressed;
      const img = document.getElementById('sellerPhotoPreview');
      img.src = sellerUploadedPhoto;
      img.style.display = 'block';
    });
  };
  reader.readAsDataURL(file);
}

function startSellerCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showToast('Device camera API unavailable. Please use Choose File instead.');
    return;
  }
  navigator.mediaDevices
    .getUserMedia({ video: { facingMode: 'environment' } })
    .then((stream) => {
      cameraStream = stream;
      const video = document.getElementById('cameraVideo');
      video.srcObject = stream;
      document.getElementById('cameraBox').style.display = 'block';
    })
    .catch(() => showToast('Camera permission denied or unavailable.'));
}

function captureCameraPhoto() {
  const video = document.getElementById('cameraVideo');
  if (!video || !video.videoWidth) return;
  const scale = Math.min(1, 420 / Math.max(video.videoWidth, video.videoHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
  canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
  canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
  sellerUploadedPhoto = canvas.toDataURL('image/jpeg', 0.72);
  const img = document.getElementById('sellerPhotoPreview');
  img.src = sellerUploadedPhoto;
  img.style.display = 'block';
  stopSellerCamera();
  showToast('Captured catch photo from device camera.');
}

function stopSellerCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach((t) => t.stop());
    cameraStream = null;
  }
  const box = document.getElementById('cameraBox');
  if (box) box.style.display = 'none';
}

function updateSellerComplianceHint() {
  const speciesEl = document.getElementById('sellerSpecies');
  if (!speciesEl || !speciesEl.value) return;
  const price = Number(document.getElementById('sellerPrice').value) || 0;
  const comp = checkCompliance(price, speciesEl.value);
  const el = document.getElementById('sellerComplianceHint');
  if (!comp.lim) {
    el.className = 'notice notice-teal';
    el.textContent = 'Ready to publish listing.';
    return;
  }
  if (comp.ok) {
    el.className = 'notice notice-teal';
    el.textContent = `Compliant with Admin price range: ₱${comp.lim.minPrice}–₱${comp.lim.maxPrice}/kg`;
  } else {
    el.className = 'notice notice-danger';
    el.textContent = `Warning: ${comp.reason}. Admin will receive a violation alert.`;
  }
}

function startEditListing(listingId) {
  const user = getCurrentUser();
  const item = state.listings.find((l) => l.id === listingId);
  if (!item) return;
  if (user && user.role === 'seller' && item.sellerId !== user.id) return;
  editingListingId = editingListingId === listingId ? null : listingId;
  inlineEditPhotoUrl = editingListingId ? item.photoUrl || '' : '';
  renderSellerHub();
}

function cancelEditListing() {
  editingListingId = null;
  inlineEditPhotoUrl = '';
  renderSellerHub();
}

function handleInlineListingPhotoUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    compressDataUrlToFit(reader.result, 420, (compressed) => {
      inlineEditPhotoUrl = compressed;
      const prevImg = document.getElementById('inlineEditPhotoPreview');
      if (prevImg) {
        prevImg.src = inlineEditPhotoUrl;
        prevImg.style.display = 'block';
      }
    });
  };
  reader.readAsDataURL(file);
}

function clearInlineEditPhoto() {
  inlineEditPhotoUrl = '';
  const prevImg = document.getElementById('inlineEditPhotoPreview');
  if (prevImg) {
    prevImg.src = '';
    prevImg.style.display = 'none';
  }
}

function saveInlineEditListing(e, listingId) {
  e.preventDefault();
  const user = getCurrentUser();
  const target = state.listings.find((l) => l.id === listingId);
  if (!target) return;
  if (user && user.role === 'seller' && target.sellerId !== user.id) return;

  const title = (document.getElementById('editTitle_' + listingId).value || '').trim() || target.title;
  const speciesKey = document.getElementById('editSpecies_' + listingId).value || target.speciesKey;
  const freshnessGrade = (document.getElementById('editGrade_' + listingId).value || '').trim() || target.freshnessGrade;
  const pricePerKg = Math.max(1, Number(document.getElementById('editPrice_' + listingId).value) || target.pricePerKg);
  const rawStock = Number(document.getElementById('editStock_' + listingId).value);
  const stockKg = Number.isFinite(rawStock) ? Math.max(0, rawStock) : target.stockKg;
  const description = (document.getElementById('editDesc_' + listingId).value || '').trim() || target.description;
  const active = document.getElementById('editActive_' + listingId).value === 'true';
  const lim = state.priceLimits.find((l) => l.speciesKey === speciesKey);

  target.title = title;
  target.speciesKey = speciesKey;
  target.category = lim ? lim.category : target.category;
  target.freshnessGrade = freshnessGrade;
  target.pricePerKg = pricePerKg;
  target.stockKg = stockKg;
  target.description = description;
  target.active = active;
  target.photoUrl = inlineEditPhotoUrl || target.photoUrl;

  const comp = checkCompliance(pricePerKg, speciesKey);
  if (!comp.ok) {
    const alreadyOpen = state.violations.some((v) => v.listingId === target.id && v.status === 'Open');
    if (!alreadyOpen) {
      state.violations.unshift({
        id: 'VIO-' + Math.floor(310 + Math.random() * 600),
        sellerId: target.sellerId,
        sellerName: target.sellerName,
        listingId: target.id,
        listingTitle: target.title,
        type: 'Price Ceiling Exceeded',
        severity: 'High',
        details: `Updated price ₱${pricePerKg}/kg (${comp.reason}).`,
        status: 'Open',
      });
    }
    addNotification('admin', `Price Cap Breach: ${title}`, `${target.sellerName} updated price to ₱${pricePerKg}/kg.`);
  }

  editingListingId = null;
  inlineEditPhotoUrl = '';
  saveState();
  renderAll();
  showToast(`Updated "${title}".`);
}

function removeListing(listingId) {
  const user = getCurrentUser();
  const target = state.listings.find((l) => l.id === listingId);
  if (!target) return;
  if (user && user.role === 'seller' && target.sellerId !== user.id) return;
  if (editingListingId === listingId) {
    editingListingId = null;
    inlineEditPhotoUrl = '';
  }
  if (sellerInventoryDropdownValue === listingId) {
    sellerInventoryDropdownValue = 'all';
  }
  state.listings = state.listings.filter((l) => l.id !== listingId);
  saveState();
  renderAll();
  showToast('Catch listing removed.');
}

function handleCreateOrUpdateListing(e) {
  e.preventDefault();
  const title = document.getElementById('sellerTitle').value.trim();
  const speciesKey = document.getElementById('sellerSpecies').value;
  const pricePerKg = Math.max(1, Number(document.getElementById('sellerPrice').value) || 150);
  const stockKg = Math.max(1, Number(document.getElementById('sellerStock').value) || 10);
  const freshnessGrade = document.getElementById('sellerGrade').value.trim();
  const description = document.getElementById('sellerDesc').value.trim() || 'Fresh daily fish catch packed in crushed ice.';
  const lim = state.priceLimits.find((l) => l.speciesKey === speciesKey);

  const user = getCurrentUser();
  const seller = user && user.role === 'seller' ? user : state.users.find((u) => u.role === 'seller') || state.users[0];

  const newListing = {
    id: 'lst_' + Date.now(),
    sellerId: seller.id,
    sellerName: seller.name,
    sellerLocation: seller.locationLabel,
    sellerLat: seller.lat,
    sellerLng: seller.lng,
    title,
    speciesKey,
    category: lim ? lim.category : state.categories[0] || 'Marine Fish',
    pricePerKg,
    stockKg,
    freshnessGrade,
    photoUrl: sellerUploadedPhoto || './images/bangus.jpg',
    description,
    active: true,
  };
  state.listings.unshift(newListing);

  const comp = checkCompliance(pricePerKg, speciesKey);
  if (!comp.ok) {
    state.violations.unshift({
      id: 'VIO-' + Math.floor(310 + Math.random() * 600),
      sellerId: seller.id,
      sellerName: seller.name,
      listingId: newListing.id,
      listingTitle: newListing.title,
      type: 'Price Ceiling Exceeded',
      severity: 'High',
      details: `Listed at ₱${pricePerKg}/kg (${comp.reason}).`,
      status: 'Open',
    });
    addNotification('admin', `Price Cap Breach: ${title}`, `${seller.name} posted ₱${pricePerKg}/kg.`);
  }

  document.getElementById('sellerTitle').value = '';
  document.getElementById('sellerDesc').value = '';
  const photoFileEl = document.getElementById('sellerPhotoFile');
  if (photoFileEl) photoFileEl.value = '';
  sellerUploadedPhoto = '';
  document.getElementById('sellerPhotoPreview').style.display = 'none';
  saveState();
  renderAll();
  showToast(`Published ${title} to Marketplace.`);
}

function handleSaveSellerFees(e) {
  e.preventDefault();
  const user = getCurrentUser();
  const sellerId = user && user.role === 'seller' ? user.id : 'usr_seller_1';
  const existing = getSellerConfig(sellerId);
  state.sellerSettings[sellerId] = {
    ...existing,
    deliveryFee: Math.max(0, Number(document.getElementById('sellerDeliveryFeeInput').value) || 0),
    coldChainFee: Math.max(0, Number(document.getElementById('sellerColdChainFeeInput').value) || 0),
  };
  saveState();
  renderAll();
  showToast('Saved Seller Delivery Fee & Cold-Chain Ice Fee.');
}

function handleGatewayQrUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    compressDataUrlToFit(reader.result, 260, (compressed) => {
      gatewayUploadedQr = compressed;
    });
  };
  reader.readAsDataURL(file);
}

function handleAddPaymentGateway(e) {
  e.preventDefault();
  const user = getCurrentUser();
  const sellerId = user && user.role === 'seller' ? user.id : 'usr_seller_1';
  const existing = getSellerConfig(sellerId);
  const providerName = document.getElementById('gwProvider').value.trim();
  const newGw = {
    id: 'gw_' + Date.now(),
    type: document.getElementById('gwType').value,
    providerName,
    accountName: document.getElementById('gwAcctName').value.trim(),
    accountNumber: document.getElementById('gwAcctNumber').value.trim(),
    qrCodeUrl: gatewayUploadedQr || makeQrSvgDataUri(providerName),
    instructions: document.getElementById('gwInstructions').value.trim() || 'Scan QR code and confirm payment.',
  };
  state.sellerSettings[sellerId] = {
    ...existing,
    paymentGateways: [...(existing.paymentGateways || []), newGw],
  };
  gatewayUploadedQr = '';
  document.getElementById('gwProvider').value = '';
  document.getElementById('gwAcctName').value = '';
  document.getElementById('gwAcctNumber').value = '';
  document.getElementById('gwInstructions').value = '';
  const qrFileEl = document.getElementById('gwQrFile');
  if (qrFileEl) qrFileEl.value = '';
  saveState();
  renderAll();
  showToast(`Added ${providerName} payment channel.`);
}

function removePaymentGateway(gwId) {
  const user = getCurrentUser();
  const sellerId = user && user.role === 'seller' ? user.id : 'usr_seller_1';
  const existing = getSellerConfig(sellerId);
  state.sellerSettings[sellerId] = {
    ...existing,
    paymentGateways: (existing.paymentGateways || []).filter((g) => g.id !== gwId),
  };
  saveState();
  renderAll();
  showToast('Removed payment channel.');
}

function handleSellerOrderDropdown(val) {
  sellerOrderDropdownValue = val;
  if (val !== 'all') selectedOrderId = val;
  renderSellerHub();
}

function handleSellerInventoryDropdown(val) {
  sellerInventoryDropdownValue = val;
  renderSellerHub();
}

function updateSellerOrderStatus(orderId, status) {
  const user = getCurrentUser();
  if (!user || (user.role !== 'seller' && user.role !== 'admin')) return;
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) return;
  if (user.role === 'seller' && order.sellerId !== user.id) return;
  if (order.orderStatus === 'Rejected' || order.orderStatus === 'Cancelled') return;
  order.orderStatus = status;
  if (status === 'Preparing') order.progressPct = 40;
  if (status === 'In Transit') order.progressPct = 65;
  if (status === 'Delivered') order.progressPct = 100;
  if (status === 'Rejected') {
    const l = state.listings.find((item) => item.id === order.listingId);
    if (l) l.stockKg += order.quantityKg;
  }
  order.checkpoints.push({
    label: `Seller Status: ${status}`,
    lat: order.currentLat,
    lng: order.currentLng,
    timestamp: new Date().toISOString(),
    note: `Updated by ${order.sellerName}`,
  });
  if (status === 'Delivered') {
    notifyOrderDelivered(order);
  } else {
    addNotification('buyer', `Order ${orderId} Update: ${status}`, `Seller updated your order to ${status}.`, order.buyerId);
  }
  saveState();
  renderAll();
  showToast(`Order ${orderId} updated to ${status}.`);
}

function deleteSellerOrder(orderId) {
  const user = getCurrentUser();
  if (!user || (user.role !== 'seller' && user.role !== 'admin')) return;
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) return;
  if (user.role === 'seller' && order.sellerId !== user.id) return;

  if (!['Cancelled', 'Rejected', 'Delivered'].includes(order.orderStatus)) {
    const l = state.listings.find((item) => item.id === order.listingId);
    if (l) l.stockKg += order.quantityKg;
  }

  state.orders = state.orders.filter((o) => o.id !== orderId);
  state.transactions = state.transactions.filter((t) => t.orderId !== orderId);
  if (sellerOrderDropdownValue === orderId) sellerOrderDropdownValue = 'all';
  if (selectedOrderId === orderId) selectedOrderId = null;

  saveState();
  renderAll();
  showToast(`Removed order ${orderId}.`);
}

function renderSellerHub() {
  const speciesSel = document.getElementById('sellerSpecies');
  const prevSpecies = speciesSel.value;
  speciesSel.innerHTML = state.priceLimits
    .map((l) => `<option value="${escapeHtml(l.speciesKey)}">${escapeHtml(l.speciesLabel)}</option>`)
    .join('');
  if (prevSpecies && state.priceLimits.some((l) => l.speciesKey === prevSpecies)) {
    speciesSel.value = prevSpecies;
  }
  updateSellerComplianceHint();

  const user = getCurrentUser();
  const activeSellerId = user && user.role === 'seller' ? user.id : 'usr_seller_1';
  const sellerCfg = getSellerConfig(activeSellerId);
  document.getElementById('sellerDeliveryFeeInput').value = sellerCfg.deliveryFee;
  document.getElementById('sellerColdChainFeeInput').value = sellerCfg.coldChainFee;

  document.getElementById('sellerGatewaysList').innerHTML =
    (sellerCfg.paymentGateways || []).length === 0
      ? '<p class="muted">No online payment channels added yet.</p>'
      : (sellerCfg.paymentGateways || [])
          .map(
            (g) => `
        <div style="display:flex; gap:12px; align-items:flex-start; padding:10px; border:1px solid var(--border); border-radius:8px; background:var(--surface-muted)">
          <img src="${escapeHtml(g.qrCodeUrl)}" alt="QR" class="qr-preview" style="width:72px; height:72px" />
          <div style="flex:1; font-size:12px">
            <strong>${escapeHtml(g.providerName)}</strong> (${escapeHtml(g.type)})<br/>
            <span class="muted">${escapeHtml(g.accountName)} · <span class="mono">${escapeHtml(g.accountNumber)}</span></span>
            <div class="muted" style="margin-top:4px">${escapeHtml(g.instructions)}</div>
          </div>
          <button type="button" class="btn btn-danger-soft btn-sm" onclick="removePaymentGateway('${g.id}')">Remove</button>
        </div>`
          )
          .join('');

  const sellerOrders = state.orders.filter((o) => o.sellerId === activeSellerId || (user && user.role === 'admin'));
  if (sellerOrderDropdownValue !== 'all' && !sellerOrders.some((o) => o.id === sellerOrderDropdownValue)) {
    sellerOrderDropdownValue = 'all';
  }
  const orderDrop = document.getElementById('sellerOrderDropdown');
  orderDrop.innerHTML =
    `<option value="all">All Incoming Orders (${sellerOrders.length})</option>` +
    sellerOrders.map((o) => `<option value="${escapeHtml(o.id)}" ${sellerOrderDropdownValue === o.id ? 'selected' : ''}>${escapeHtml(o.id)} · ${escapeHtml(o.fishTitle)}</option>`).join('');
  const filteredOrders = sellerOrderDropdownValue === 'all' ? sellerOrders : sellerOrders.filter((o) => o.id === sellerOrderDropdownValue);

  document.getElementById('sellerOrdersContainer').innerHTML =
    filteredOrders.length === 0
      ? '<p class="muted">No orders in selection.</p>'
      : filteredOrders
          .map(
            (o) => `
        <div style="padding:10px 0; border-bottom:1px solid var(--border)">
          <div style="display:flex; justify-content:space-between">
            <strong>${escapeHtml(o.id)} — ${escapeHtml(o.fishTitle)} (${o.quantityKg} kg)</strong>
            <span class="mono" style="color:var(--accent)">${php(o.totalAmount)}</span>
          </div>
          <div class="muted">Buyer: ${escapeHtml(o.buyerName)} · Status: ${escapeHtml(o.orderStatus)} · Payment: ${escapeHtml(o.paymentStatus)}</div>
          <div style="display:flex; gap:8px; margin-top:8px; flex-wrap:wrap">
            <button type="button" class="btn btn-outline btn-sm" onclick="selectOrder('${escapeHtml(o.id)}')">Track / Pin GPS</button>
            ${
              o.paymentStatus === 'Confirmed' && o.orderStatus === 'Confirmed'
                ? `<button type="button" class="btn btn-teal btn-sm" onclick="updateSellerOrderStatus('${escapeHtml(o.id)}', 'Preparing')">Accept &amp; Prepare</button>
                   <button type="button" class="btn btn-danger-soft btn-sm" onclick="updateSellerOrderStatus('${escapeHtml(o.id)}', 'Rejected')">Reject</button>`
                : ''
            }
            ${
              o.orderStatus === 'Preparing'
                ? `<button type="button" class="btn btn-primary btn-sm" onclick="updateSellerOrderStatus('${escapeHtml(o.id)}', 'In Transit')">Dispatch &amp; Start GPS</button>`
                : ''
            }
            ${
              o.orderStatus === 'In Transit'
                ? `<button type="button" class="btn btn-teal btn-sm" onclick="updateSellerOrderStatus('${escapeHtml(o.id)}', 'Delivered')">Mark Delivered</button>`
                : ''
            }
            <button type="button" class="btn btn-danger-soft btn-sm" onclick="deleteSellerOrder('${escapeHtml(o.id)}')">Remove</button>
          </div>
        </div>`
          )
          .join('');

  const activeOrder = filteredOrders.find((o) => o.id === selectedOrderId) || filteredOrders[0] || null;
  document.getElementById('sellerGpsMonitorContainer').innerHTML = buildGpsMonitorHtml(activeOrder, true);

  const sellerListings = state.listings.filter((l) => l.sellerId === activeSellerId || (user && user.role === 'admin'));
  if (sellerInventoryDropdownValue !== 'all' && !sellerListings.some((l) => l.id === sellerInventoryDropdownValue)) {
    sellerInventoryDropdownValue = 'all';
  }
  const invDrop = document.getElementById('sellerInventoryDropdown');
  invDrop.innerHTML =
    `<option value="all">All Catch Inventory (${sellerListings.length})</option>` +
    sellerListings.map((l) => `<option value="${l.id}" ${sellerInventoryDropdownValue === l.id ? 'selected' : ''}>${escapeHtml(l.title)}</option>`).join('');
  const filteredListings = sellerInventoryDropdownValue === 'all' ? sellerListings : sellerListings.filter((l) => l.id === sellerInventoryDropdownValue);

  document.getElementById('sellerInventoryContainer').innerHTML =
    filteredListings.length === 0
      ? '<p class="muted">No catch inventory items.</p>'
      : filteredListings
          .map((l) => {
            const isEditing = editingListingId === l.id;
            const previewSrc = inlineEditPhotoUrl || l.photoUrl || '';
            return `
      <div style="padding:10px 0; border-bottom:1px solid var(--border)">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap">
          <div>
            <strong>${escapeHtml(l.title)}</strong>
            <div class="muted">${escapeHtml(l.category)} · ${l.active ? 'Active' : 'Paused'} · <span class="mono">${php(l.pricePerKg)}/kg · ${l.stockKg} kg</span></div>
          </div>
          <div class="toolbar-group">
            <button type="button" class="btn btn-outline btn-sm" onclick="startEditListing('${l.id}')">${isEditing ? 'Close' : 'Edit'}</button>
            <button type="button" class="btn btn-danger-soft btn-sm" onclick="removeListing('${l.id}')">Remove</button>
          </div>
        </div>
        ${
          isEditing
            ? `<form onsubmit="saveInlineEditListing(event, '${l.id}')" style="margin-top:10px; padding:12px; background:var(--surface-muted); border:1px solid var(--border); border-radius:8px; display:grid; gap:10px">
                 <div class="form-grid-2">
                   <div>
                     <label>Fish Listing Title</label>
                     <input type="text" id="editTitle_${l.id}" required value="${escapeHtml(l.title)}" />
                   </div>
                   <div>
                     <label>Freshness Grade</label>
                     <input type="text" id="editGrade_${l.id}" value="${escapeHtml(l.freshnessGrade)}" />
                   </div>
                 </div>
                 <div class="form-grid-3">
                   <div>
                     <label>Species</label>
                     <select id="editSpecies_${l.id}">
                       ${state.priceLimits.map((lim) => `<option value="${escapeHtml(lim.speciesKey)}" ${lim.speciesKey === l.speciesKey ? 'selected' : ''}>${escapeHtml(lim.speciesLabel)}</option>`).join('')}
                     </select>
                   </div>
                   <div>
                     <label>Price per kg (₱)</label>
                     <input type="number" id="editPrice_${l.id}" min="1" value="${l.pricePerKg}" />
                   </div>
                   <div>
                     <label>Stock (kg)</label>
                     <input type="number" id="editStock_${l.id}" min="0" value="${l.stockKg}" />
                   </div>
                 </div>
                 <div class="form-grid-2">
                   <div>
                     <label>Catch Description</label>
                     <input type="text" id="editDesc_${l.id}" value="${escapeHtml(l.description)}" />
                   </div>
                   <div>
                     <label>Listing Availability</label>
                     <select id="editActive_${l.id}">
                       <option value="true" ${l.active ? 'selected' : ''}>Active (Visible)</option>
                       <option value="false" ${!l.active ? 'selected' : ''}>Paused (Hidden)</option>
                     </select>
                   </div>
                 </div>
                 <div class="toolbar-group" style="justify-content:space-between">
                   <div class="toolbar-group">
                     <img id="inlineEditPhotoPreview" src="${escapeHtml(previewSrc)}" alt="Edit preview" style="width:42px; height:42px; object-fit:cover; border-radius:6px; border:1px solid var(--border); display:${previewSrc ? 'block' : 'none'}" />
                     <label class="btn btn-outline btn-sm" style="margin:0; cursor:pointer">
                       Change Photo
                       <input type="file" accept="image/*" style="display:none" onchange="handleInlineListingPhotoUpload(event)" />
                     </label>
                   </div>
                   <div class="toolbar-group">
                     <button type="button" class="btn btn-outline btn-sm" onclick="cancelEditListing()">Cancel</button>
                     <button type="submit" class="btn btn-dark btn-sm">Save Catch Changes</button>
                   </div>
                 </div>
               </form>`
            : ''
        }
      </div>`;
          })
          .join('');
}

/* ---------- 10. ADMIN / REGULATOR CONSOLE ---------- */
function setUserRegistrationStatus(userId, status) {
  const u = state.users.find((item) => item.id === userId);
  if (!u) return;
  u.registrationStatus = status;
  addNotification(u.role, `Account Registration ${status}`, `Your ${u.role} registration was marked ${status} by Admin.`, u.id);
  saveState();
  renderAll();
  showToast(`${u.name} marked ${status}.`);
}

function removeAccount(userId) {
  const u = state.users.find((item) => item.id === userId);
  if (!u || u.role === 'admin') return;
  state.users = state.users.filter((item) => item.id !== userId);
  if (u.role === 'seller') {
    state.listings = state.listings.filter((l) => l.sellerId !== userId);
  }
  if (state.currentUserId === userId) {
    state.currentUserId = null;
    syncNavVisibility();
  }
  saveState();
  renderAll();
  showToast(`Removed ${u.role} account (${u.name}).`);
}

function handleAdminAddCategory(e) {
  e.preventDefault();
  const input = document.getElementById('adminNewCategoryInput');
  const val = input.value.trim();
  if (!val) return;
  if (!state.categories.some((c) => c.toLowerCase() === val.toLowerCase())) {
    state.categories.push(val);
    showToast(`Added fish category "${val}".`);
  }
  input.value = '';
  saveState();
  renderAll();
}

function handleAdminAddSpecies(e) {
  e.preventDefault();
  const label = document.getElementById('adminNewSpeciesName').value.trim();
  const cat = document.getElementById('adminNewSpeciesCat').value;
  const minP = Math.max(1, Number(document.getElementById('adminNewSpeciesMin').value) || 100);
  const maxP = Math.max(minP, Number(document.getElementById('adminNewSpeciesMax').value) || 200);
  if (!label) return;
  const baseSlug = label.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'sp_' + Date.now();
  const slug = state.priceLimits.some((l) => l.speciesKey === baseSlug)
    ? `${baseSlug}_${Date.now().toString().slice(-4)}`
    : baseSlug;
  state.priceLimits.push({
    id: 'lim_' + Date.now(),
    speciesKey: slug,
    speciesLabel: label,
    category: cat,
    minPrice: minP,
    maxPrice: maxP,
  });
  document.getElementById('adminNewSpeciesName').value = '';
  addNotification('seller', `New Regulated Species: ${label}`, `${label} (${cat}) set to ₱${minP}–₱${maxP}/kg.`);
  saveState();
  renderAll();
  showToast(`Added species "${label}" to price limits.`);
}

function savePriceLimit(limitId) {
  const minVal = Math.max(1, Number(document.getElementById('min_' + limitId).value) || 0);
  const maxVal = Math.max(1, Number(document.getElementById('max_' + limitId).value) || 0);
  if (minVal > maxVal) {
    showToast('Min floor price cannot exceed max ceiling price.');
    return;
  }
  const catVal = document.getElementById('cat_' + limitId).value;
  const lim = state.priceLimits.find((l) => l.id === limitId);
  if (!lim) return;
  lim.minPrice = minVal;
  lim.maxPrice = maxVal;
  lim.category = catVal;
  addNotification('seller', `Price Cap Updated: ${lim.speciesLabel}`, `New regulated range: ₱${minVal}–₱${maxVal}/kg.`);
  saveState();
  renderAll();
  showToast(`Updated ${lim.speciesLabel} price cap.`);
}

function removePriceLimit(limitId) {
  const lim = state.priceLimits.find((l) => l.id === limitId);
  if (!lim) return;
  state.priceLimits = state.priceLimits.filter((l) => l.id !== limitId);
  const spFilterEl = document.getElementById('adminSpeciesFilter');
  if (spFilterEl && spFilterEl.value === lim.speciesKey) {
    spFilterEl.value = 'All';
  }
  addNotification('admin', `Price Limit Removed: ${lim.speciesLabel}`, `Removed ${lim.speciesLabel} from official price limits.`);
  saveState();
  renderAll();
  showToast(`Removed price limit for ${lim.speciesLabel}.`);
}

function startEditViolation(violationId) {
  editingViolationId = violationId;
  renderAdmin();
}

function saveEditViolation(e, violationId) {
  e.preventDefault();
  const v = state.violations.find((item) => item.id === violationId);
  if (!v) return;
  v.type = document.getElementById('vioType_' + violationId).value;
  v.severity = document.getElementById('vioSev_' + violationId).value;
  v.status = document.getElementById('vioStat_' + violationId).value;
  v.details = document.getElementById('vioDet_' + violationId).value.trim();
  editingViolationId = null;
  saveState();
  renderAdmin();
  showToast(`Updated violation ${violationId}.`);
}

function removeViolation(violationId) {
  state.violations = state.violations.filter((v) => v.id !== violationId);
  saveState();
  renderAdmin();
  showToast(`Removed violation ${violationId}.`);
}

function resolveViolation(violationId, action) {
  const v = state.violations.find((item) => item.id === violationId);
  if (!v) return;
  if (action === 'EnforceCap' && v.listingId) {
    const item = state.listings.find((l) => l.id === v.listingId);
    const lim = item ? state.priceLimits.find((p) => p.speciesKey === item.speciesKey) : null;
    if (item && lim) item.pricePerKg = lim.maxPrice;
    v.status = 'Resolved';
  } else if (action === 'Suspend' && v.listingId) {
    const item = state.listings.find((l) => l.id === v.listingId);
    if (item) item.active = false;
    v.status = 'Suspended';
  } else {
    v.status = 'Warned';
  }
  addNotification('seller', `Regulator Action (${v.id})`, `Action taken: ${action} on ${v.listingTitle}.`);
  saveState();
  renderAll();
  showToast(`Violation ${v.id} updated (${v.status}).`);
}

function renderAdmin() {
  const confirmedOrders = state.orders.filter((o) => o.paymentStatus === 'Confirmed');
  const confirmedSales = confirmedOrders.reduce((s, o) => s + o.totalAmount, 0);
  const totalStock = state.listings.filter((l) => l.active).reduce((s, l) => s + l.stockKg, 0);
  const openViolations = state.violations.filter((v) => v.status === 'Open').length;

  document.getElementById('adminKpis').innerHTML = `
    <div class="kpi-cell"><div class="muted">Confirmed Revenue</div><div class="kpi-value mono">${php(confirmedSales)}</div></div>
    <div class="kpi-cell"><div class="muted">Total Orders</div><div class="kpi-value mono">${state.orders.length}</div></div>
    <div class="kpi-cell"><div class="muted">Market Stock</div><div class="kpi-value mono">${totalStock} kg</div></div>
    <div class="kpi-cell"><div class="muted">Open Violations</div><div class="kpi-value mono" style="color:var(--danger)">${openViolations}</div></div>
  `;

  // Accounts Dropdowns & Approvals
  const sellers = state.users.filter((u) => u.role === 'seller');
  const buyers = state.users.filter((u) => u.role === 'buyer');
  const sDrop = document.getElementById('adminSellerDropdown');
  const bDrop = document.getElementById('adminBuyerDropdown');
  const curS = sDrop.value || 'all';
  const curB = bDrop.value || 'all';
  sDrop.innerHTML = `<option value="all">All Sellers (${sellers.length})</option>` + sellers.map((s) => `<option value="${s.id}" ${curS === s.id ? 'selected' : ''}>${escapeHtml(s.name)} (${s.registrationStatus})</option>`).join('');
  bDrop.innerHTML = `<option value="all">All Buyers (${buyers.length})</option>` + buyers.map((b) => `<option value="${b.id}" ${curB === b.id ? 'selected' : ''}>${escapeHtml(b.name)} (${b.registrationStatus})</option>`).join('');

  const filteredUsers = state.users.filter((u) => {
    if (u.role === 'admin') return false;
    if (u.role === 'seller' && curS !== 'all') return u.id === curS;
    if (u.role === 'buyer' && curB !== 'all') return u.id === curB;
    return true;
  });

  document.getElementById('adminAccountsContainer').innerHTML =
    filteredUsers.length === 0
      ? '<p class="muted">No Buyer or Seller accounts found.</p>'
      : filteredUsers
          .map(
            (u) => `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; padding:10px 0; border-bottom:1px solid var(--border); flex-wrap:wrap">
          <div>
            <strong>${escapeHtml(u.name)}</strong> (${escapeHtml(u.role.toUpperCase())}) · <strong>${u.registrationStatus}</strong>
            <div class="muted">${escapeHtml(u.email)}${u.phone ? ` · ${escapeHtml(u.phone)}` : ''} · ${escapeHtml(u.locationLabel)}</div>
          </div>
          <div class="toolbar-group">
            ${u.registrationStatus !== 'Approved' ? `<button type="button" class="btn btn-teal btn-sm" onclick="setUserRegistrationStatus('${u.id}', 'Approved')">Approve</button>` : ''}
            ${u.registrationStatus === 'Pending' ? `<button type="button" class="btn btn-outline btn-sm" onclick="setUserRegistrationStatus('${u.id}', 'Rejected')">Reject</button>` : ''}
            <button type="button" class="btn btn-danger-soft btn-sm" onclick="removeAccount('${u.id}')">Remove</button>
          </div>
        </div>`
          )
          .join('');

  // 7-day Trends Chart
  document.getElementById('adminTrendsChart').innerHTML = `
    <svg viewBox="0 0 500 175" style="width:100%; height:180px; background:#f8fafc; border:1px solid var(--border); border-radius:8px">
      <line x1="40" y1="68" x2="470" y2="68" stroke="#dc2626" stroke-dasharray="5 4" stroke-width="1.5" />
      <text x="465" y="62" fill="#dc2626" font-size="10" text-anchor="end">Galunggong Cap (₱200)</text>
      <polyline fill="none" stroke="#0f766e" stroke-width="2.5" points="45,105 115,98 185,90 255,94 325,86 395,82 465,84" />
      <polyline fill="none" stroke="#ea580c" stroke-width="2.5" points="45,120 115,108 185,95 255,80 325,65 395,52 465,44" />
      <text x="45" y="162" fill="#64748b" font-size="10">Day 1</text>
      <text x="255" y="162" fill="#64748b" font-size="10">Day 4</text>
      <text x="455" y="162" fill="#64748b" font-size="10" text-anchor="end">Today</text>
    </svg>
    <div class="muted" style="margin-top:8px">Teal: Bangus Avg (₱195/kg) · Orange: Galunggong Avg (₱215/kg)</div>
  `;

  // Sales Volume by Species Bar Chart
  const speciesTotals = state.priceLimits.map((lim) => {
    const kg = confirmedOrders.filter((o) => o.speciesKey === lim.speciesKey).reduce((s, o) => s + o.quantityKg, 0);
    return { label: lim.speciesLabel.split(' ')[0], kg };
  });
  const maxKg = Math.max(10, ...speciesTotals.map((s) => s.kg));
  const chartW = Math.max(500, 40 + speciesTotals.length * 74);
  document.getElementById('adminSalesBySpeciesChart').innerHTML = `
    <div style="overflow-x:auto">
      <svg viewBox="0 0 ${chartW} 180" style="width:100%; min-width:${chartW}px; height:180px; background:#f8fafc; border:1px solid var(--border); border-radius:8px">
        ${speciesTotals
          .map((sp, i) => {
            const bw = 48;
            const x = 35 + i * 74;
            const h = Math.round((sp.kg / maxKg) * 110);
            const y = 140 - h;
            return `
              <rect x="${x}" y="${y}" width="${bw}" height="${h}" rx="4" fill="${sp.kg > 0 ? '#0f766e' : '#cbd5e1'}" />
              <text x="${x + bw / 2}" y="${y - 5}" font-size="10" font-weight="700" text-anchor="middle" fill="#0f172a">${sp.kg}kg</text>
              <text x="${x + bw / 2}" y="160" font-size="10" text-anchor="middle" fill="#475569">${escapeHtml(sp.label)}</text>`;
          })
          .join('')}
      </svg>
    </div>
  `;

  // Violations with Edit & Remove
  document.getElementById('adminViolationsContainer').innerHTML =
    state.violations.length === 0
      ? '<p class="muted">No violation reports logged.</p>'
      : state.violations
          .map((v) => {
            if (editingViolationId === v.id) {
              return `
                <form onsubmit="saveEditViolation(event, '${v.id}')" style="padding:10px 0; border-bottom:1px solid var(--border); display:grid; gap:8px">
                  <div class="form-grid-3">
                    <input type="text" id="vioType_${v.id}" value="${escapeHtml(v.type)}" />
                    <select id="vioSev_${v.id}">
                      ${['High', 'Medium', 'Low'].map((s) => `<option value="${s}" ${v.severity === s ? 'selected' : ''}>${s}</option>`).join('')}
                    </select>
                    <select id="vioStat_${v.id}">
                      ${['Open', 'Warned', 'Suspended', 'Resolved'].map((s) => `<option value="${s}" ${v.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                    </select>
                  </div>
                  <textarea id="vioDet_${v.id}" rows="2">${escapeHtml(v.details)}</textarea>
                  <div class="toolbar-group">
                    <button type="submit" class="btn btn-teal btn-sm">Save Violation</button>
                    <button type="button" class="btn btn-outline btn-sm" onclick="editingViolationId=null; renderAdmin()">Cancel</button>
                  </div>
                </form>`;
            }
            return `
              <div style="padding:10px 0; border-bottom:1px solid var(--border)">
                <div style="display:flex; justify-content:space-between">
                  <strong>${escapeHtml(v.type)} — ${escapeHtml(v.sellerName)}</strong>
                  <strong style="color:${v.status === 'Open' ? 'var(--danger)' : 'var(--teal)'}">${v.status}</strong>
                </div>
                <div class="muted">${escapeHtml(v.details)}</div>
                <div style="display:flex; gap:8px; margin-top:8px; flex-wrap:wrap">
                  ${
                    v.status === 'Open'
                      ? `<button type="button" class="btn btn-teal btn-sm" onclick="resolveViolation('${v.id}', 'EnforceCap')">Enforce Cap Price</button>
                         <button type="button" class="btn btn-outline btn-sm" onclick="resolveViolation('${v.id}', 'Warn')">Warn Seller</button>
                         <button type="button" class="btn btn-danger-soft btn-sm" onclick="resolveViolation('${v.id}', 'Suspend')">Suspend Listing</button>`
                      : ''
                  }
                  <button type="button" class="btn btn-outline btn-sm" onclick="startEditViolation('${v.id}')">Edit</button>
                  <button type="button" class="btn btn-danger-soft btn-sm" onclick="removeViolation('${v.id}')">Remove</button>
                </div>
              </div>`;
          })
          .join('');

  // Price Limits Dropdowns + Search + Add Species Category Select
  const catFilterEl = document.getElementById('adminCatFilter');
  const spFilterEl = document.getElementById('adminSpeciesFilter');
  const newSpCatEl = document.getElementById('adminNewSpeciesCat');
  const limitSearchEl = document.getElementById('adminLimitSearch');
  const curCat = catFilterEl.value || 'All';
  const curSp = spFilterEl.value || 'All';
  const limitQuery = (limitSearchEl ? limitSearchEl.value : '').trim().toLowerCase();

  catFilterEl.innerHTML = `<option value="All">All Categories</option>` + state.categories.map((c) => `<option value="${escapeHtml(c)}" ${curCat === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('');
  spFilterEl.innerHTML = `<option value="All">All Species (${state.priceLimits.length})</option>` + state.priceLimits.map((l) => `<option value="${escapeHtml(l.speciesKey)}" ${curSp === l.speciesKey ? 'selected' : ''}>${escapeHtml(l.speciesLabel)}</option>`).join('');
  newSpCatEl.innerHTML = state.categories.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');

  const visibleLimits = state.priceLimits.filter(
    (l) =>
      (curCat === 'All' || l.category === curCat) &&
      (curSp === 'All' || l.speciesKey === curSp) &&
      (!limitQuery ||
        l.speciesLabel.toLowerCase().includes(limitQuery) ||
        l.speciesKey.toLowerCase().includes(limitQuery) ||
        l.category.toLowerCase().includes(limitQuery))
  );

  document.getElementById('priceLimitsTableBody').innerHTML =
    visibleLimits.length === 0
      ? `<tr><td colspan="5" class="muted" style="text-align:center; padding:18px">No price limits match your search or filter.</td></tr>`
      : visibleLimits
          .map(
            (l) => `
      <tr>
        <td><strong>${escapeHtml(l.speciesLabel)}</strong></td>
        <td>
          <select id="cat_${l.id}" style="min-width:160px">
            ${state.categories.map((c) => `<option value="${escapeHtml(c)}" ${l.category === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
          </select>
        </td>
        <td><input type="number" id="min_${l.id}" value="${l.minPrice}" style="width:90px" /></td>
        <td><input type="number" id="max_${l.id}" value="${l.maxPrice}" style="width:90px" /></td>
        <td class="text-right">
          <div style="display:inline-flex; gap:6px; justify-content:flex-end">
            <button type="button" class="btn btn-dark btn-sm" onclick="savePriceLimit('${l.id}')">Update</button>
            <button type="button" class="btn btn-danger-soft btn-sm" onclick="removePriceLimit('${l.id}')">Remove</button>
          </div>
        </td>
      </tr>`
          )
          .join('');

  const reportSearchEl = document.getElementById('adminReportSearch');
  const reportQuery = (reportSearchEl ? reportSearchEl.value : '').trim().toLowerCase();
  const filteredReportSellers = sellers.filter(
    (s) =>
      !reportQuery ||
      s.name.toLowerCase().includes(reportQuery) ||
      s.locationLabel.toLowerCase().includes(reportQuery)
  );

  document.getElementById('adminReportTableBody').innerHTML =
    filteredReportSellers.length === 0
      ? `<tr><td colspan="7" class="muted" style="text-align:center; padding:18px">No sellers match your search.</td></tr>`
      : filteredReportSellers
          .map((s) => {
            const sl = state.listings.filter((l) => l.sellerId === s.id);
            const so = state.orders.filter((o) => o.sellerId === s.id);
            const sales = so.filter((o) => o.paymentStatus === 'Confirmed').reduce((acc, o) => acc + o.totalAmount, 0);
            const stock = sl.reduce((acc, l) => acc + l.stockKg, 0);
            return `
        <tr>
          <td><strong>${escapeHtml(s.name)}</strong></td>
          <td>${escapeHtml(s.locationLabel)}</td>
          <td class="text-right mono">${sl.length}</td>
          <td class="text-right mono">${stock} kg</td>
          <td class="text-right mono">${so.length}</td>
          <td class="text-right mono"><strong>${php(sales)}</strong></td>
          <td class="text-right"><button type="button" class="btn btn-danger-soft btn-sm" onclick="removeAccount('${s.id}')">Remove</button></td>
        </tr>`;
          })
          .join('');

  // Admin All Marketplace Orders & Live GPS Track Delivery Monitor
  const ordSearchEl = document.getElementById('adminOrderSearch');
  const ordStatusEl = document.getElementById('adminOrderStatusFilter');
  const ordListEl = document.getElementById('adminOrdersListContainer');
  const ordGpsEl = document.getElementById('adminGpsMonitorContainer');
  if (ordListEl && ordGpsEl) {
    const oq = (ordSearchEl ? ordSearchEl.value : '').trim().toLowerCase();
    const ost = (ordStatusEl && ordStatusEl.value) || 'All';
    const visibleAdminOrders = state.orders.filter((o) => {
      const stOk = ost === 'All' || o.orderStatus === ost;
      const qOk =
        !oq ||
        o.id.toLowerCase().includes(oq) ||
        o.fishTitle.toLowerCase().includes(oq) ||
        o.buyerName.toLowerCase().includes(oq) ||
        o.sellerName.toLowerCase().includes(oq) ||
        o.deliveryAddress.toLowerCase().includes(oq);
      return stOk && qOk;
    });

    if (visibleAdminOrders.length === 0) {
      selectedAdminOrderId = null;
      ordListEl.innerHTML = `<div class="panel panel-body muted">No orders match the current Admin search or filter.</div>`;
      ordGpsEl.innerHTML = buildGpsMonitorHtml(null, true);
    } else {
      if (!visibleAdminOrders.some((o) => o.id === selectedAdminOrderId)) {
        selectedAdminOrderId = visibleAdminOrders[0].id;
      }
      const activeAdminOrder = visibleAdminOrders.find((o) => o.id === selectedAdminOrderId) || visibleAdminOrders[0];
      ordListEl.innerHTML = visibleAdminOrders
        .map((o) => {
          const isSel = o.id === activeAdminOrder.id;
          return `
            <div class="panel" style="cursor:pointer; margin-bottom:12px; border-color:${isSel ? 'var(--accent)' : 'var(--border)'}" onclick="selectAdminOrder('${escapeHtml(o.id)}')">
              <div class="panel-body">
                <div style="display:flex; justify-content:space-between; gap:8px">
                  <div>
                    <div class="muted mono" style="font-size:11px">${escapeHtml(o.id)} · ${escapeHtml(o.paymentMethod)}</div>
                    <strong style="font-size:14px">${escapeHtml(o.fishTitle)} (${o.quantityKg} kg)</strong>
                    <div class="muted">Buyer: ${escapeHtml(o.buyerName)} → ${escapeHtml(o.deliveryAddress)}</div>
                    <div class="muted">Seller: ${escapeHtml(o.sellerName)} · GPS: <span class="mono">${Number(o.currentLat).toFixed(4)}° N, ${Number(o.currentLng).toFixed(4)}° E</span></div>
                  </div>
                  <strong class="mono" style="color:var(--accent)">${php(o.totalAmount)}</strong>
                </div>
                <div style="margin-top:8px; display:flex; justify-content:space-between; font-size:12px">
                  <span>Order: <strong>${escapeHtml(o.orderStatus)}</strong></span>
                  <span>Payment: <strong>${escapeHtml(o.paymentStatus)}</strong></span>
                </div>
              </div>
            </div>`;
        })
        .join('');
      ordGpsEl.innerHTML = buildGpsMonitorHtml(activeAdminOrder, true);
    }
  }
}

function selectAdminOrder(orderId) {
  selectedAdminOrderId = orderId;
  stagedSellerPin = null;
  renderAdmin();
}

function exportRegulatorCsv() {
  const rows = [
    ['Listing', 'Seller', 'Price/kg', 'Stock (kg)', 'Compliance'],
    ...state.listings.map((l) => {
      const c = checkCompliance(l.pricePerKg, l.speciesKey);
      return [csvCell(l.title), csvCell(l.sellerName), l.pricePerKg, l.stockKg, csvCell(c.ok ? 'Compliant' : c.reason)];
    }),
  ];
  downloadCsv('tagumpay-fishmart-regulator-report.csv', rows);
}

/* ---------- 11. FLOWCHART & NOTIFICATIONS ---------- */
function setNotifFilter(role, btn) {
  selectedNotifFilter = role;
  btn.parentElement.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('active'));
  btn.classList.add('active');
  renderFlowchart();
}

function renderFlowchart() {
  const steps = [
    ['01. Open App (Login / Sign Up)', `${state.users.length} localStorage accounts + Guest browsing`],
    ['02. Choose User Type (Buyer / Seller / Admin)', 'Role-scoped navigation & Admin approval workflow'],
    ['03. GPS Tracks Delivery Location', `${state.orders.length} active/completed GPS shipments`],
    ['04. System Calculates Total Amount', 'Subtotal + Seller Delivery Fee + Cold-Chain Ice Fee'],
    ['05. Send Notifications', `${state.notifications.length} Buyer, Seller & Admin notifications logged`],
    ['06. Save Transaction Record', `${state.transactions.length} saved order, price, location & time records`],
    ['07. Payment / Order Confirmed? (Yes / No)', 'COD Order Confirmed or Online Payment notification to Seller'],
  ];

  document.getElementById('flowchartTraceContainer').innerHTML = steps
    .map(([title, desc]) => `<div style="padding:8px 0; border-bottom:1px solid var(--border)"><strong>${title}</strong><div class="muted">${desc}</div></div>`)
    .join('');

  const list = state.notifications.filter((n) => selectedNotifFilter === 'all' || n.targetRole === selectedNotifFilter);
  document.getElementById('notificationsContainer').innerHTML =
    list.length === 0
      ? '<p class="muted">No notifications in this filter.</p>'
      : list
          .map(
            (n) => `
      <div style="padding:8px 0; border-bottom:1px solid var(--border)">
        <div style="display:flex; justify-content:space-between"><strong>${escapeHtml(n.title)}</strong><span class="muted mono">To: ${escapeHtml(n.targetRole).toUpperCase()}</span></div>
        <div class="muted">${escapeHtml(n.message)}</div>
      </div>`
          )
          .join('');
}

function resetLocalStorageData() {
  state = getSeedData();
  resetTransientUiState();
  saveState();
  syncNavVisibility();
  renderAll();
  showToast('Local storage marketplace data restored.');
}

/* ---------- 12. OFFLINE FISH PHOTO INSPECTOR & CSV HELPER ---------- */
function openPhotoInspector() {
  document.getElementById('inspectorModal').classList.add('open');
}

function closePhotoInspector() {
  document.getElementById('inspectorModal').classList.remove('open');
}

function runOfflinePhotoInspection(e) {
  const file = e.target.files[0];
  if (!file) return;
  const img = new Image();
  const reader = new FileReader();
  reader.onload = () => {
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 48;
      canvas.height = 48;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, 48, 48);
      const data = ctx.getImageData(0, 0, 48, 48).data;
      let r = 0, g = 0, b = 0;
      for (let i = 0; i < data.length; i += 4) {
        r += data[i];
        g += data[i + 1];
        b += data[i + 2];
      }
      const px = data.length / 4;
      r = Math.round(r / px);
      g = Math.round(g / px);
      b = Math.round(b / px);
      const guess =
        r > g + 25
          ? 'Red Coral Grouper / Yellowfin Tuna Cut'
          : b > r
            ? 'Fresh Silver Milkfish (Bangus) on Ice'
            : 'Nile Tilapia / Coastal Seafood Catch';
      const box = document.getElementById('inspectorResultBox');
      box.style.display = 'block';
      box.innerHTML = `<strong>Offline Browser Inspection Complete:</strong><br/>File: ${escapeHtml(file.name)} (${img.width}×${img.height}px)<br/>Suggested Match: <strong>${guess}</strong><br/>Visual Brightness &amp; Ice Sheen: Grade A Ready`;
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

function downloadCsv(filename, rows) {
  const csv = rows.map((r) => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/* ---------- 13. MODAL ACCESSIBILITY & GOOGLE SHEETS CLOUD DATABASE ---------- */
['authModal', 'orderModal', 'inspectorModal', 'sheetsModal'].forEach((id) => {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener('click', (ev) => {
      if (ev.target === el) el.classList.remove('open');
    });
  }
});

document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') {
    const confirmModal = document.getElementById('sheetConfirmModal');
    if (confirmModal && confirmModal.classList.contains('open')) {
      cancelPendingSheetMutation();
      return;
    }
    ['authModal', 'orderModal', 'inspectorModal', 'sheetsModal'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.remove('open');
    });
  }
});

/* ---------- 11.5 PROFILE & ACCOUNT NOTIFICATIONS (BUYER, SELLER, ADMIN) ---------- */
function getProfileScopedNotifications(user) {
  if (!user) return [];
  return state.notifications.filter(
    (n) =>
      n.targetRole === 'all' ||
      (n.targetRole === user.role && (!n.targetUserId || n.targetUserId === user.id))
  );
}

function setProfileNotifFilter(filter, btn) {
  selectedProfileNotifFilter = filter;
  if (btn && btn.parentElement) {
    btn.parentElement.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
  }
  renderProfile();
}

function markProfileNotifRead(notifId) {
  const target = state.notifications.find((n) => n.id === notifId);
  if (!target) return;
  target.read = true;
  saveState();
  renderProfile();
}

function markAllProfileNotifsRead() {
  const user = getCurrentUser();
  if (!user) return;
  getProfileScopedNotifications(user).forEach((n) => {
    n.read = true;
  });
  saveState();
  renderProfile();
  showToast('All profile notifications marked as read.');
}

function handleUpdateProfile(e) {
  e.preventDefault();
  const user = getCurrentUser();
  if (!user) return;

  const name = document.getElementById('profileName').value.trim();
  const email = document.getElementById('profileEmail').value.trim();
  const phone = document.getElementById('profilePhone').value.trim();
  const errEl = document.getElementById('profileError');
  const okEl = document.getElementById('profileSuccess');
  errEl.style.display = 'none';
  okEl.style.display = 'none';

  if (!name) {
    errEl.textContent = 'Name cannot be empty.';
    errEl.style.display = 'block';
    return;
  }
  if (!isValidEmail(email)) {
    errEl.textContent = 'Please enter a valid email address (e.g., name@gmail.com).';
    errEl.style.display = 'block';
    return;
  }
  const dummyCheck = validateEmailNotDummyLocal(email);
  if (!dummyCheck.ok) {
    errEl.textContent = dummyCheck.reason || 'Dummy or inactive emails are not allowed.';
    errEl.style.display = 'block';
    return;
  }
  if (!isValidContactNumber(phone)) {
    errEl.textContent = 'Please enter a valid contact number (7 to 15 digits).';
    errEl.style.display = 'block';
    return;
  }
  if (state.users.some((u) => u.id !== user.id && u.email.toLowerCase() === email.toLowerCase())) {
    errEl.textContent = 'That email address is already registered and active on another account.';
    errEl.style.display = 'block';
    return;
  }

  user.name = name;
  user.email = email;
  user.phone = phone;
  if (user.role === 'seller') {
    state.listings.forEach((l) => {
      if (l.sellerId === user.id) l.sellerName = name;
    });
  }

  saveState();
  renderAll();
  okEl.textContent = 'Profile details updated successfully.';
  okEl.style.display = 'block';
  showToast('Profile details updated.');
}

function renderProfile() {
  const user = getCurrentUser();
  const metaEl = document.getElementById('profileMeta');
  const nameEl = document.getElementById('profileName');
  const emailEl = document.getElementById('profileEmail');
  const phoneEl = document.getElementById('profilePhone');
  const notifContainer = document.getElementById('profileNotificationsContainer');
  const summaryEl = document.getElementById('profileNotifSummary');
  if (!metaEl || !nameEl || !emailEl || !phoneEl || !notifContainer) return;

  if (!user) {
    metaEl.textContent = 'Sign in as Buyer, Seller, or Admin to manage your profile and notifications.';
    notifContainer.innerHTML = '<p class="muted">Please log in to view account notifications.</p>';
    return;
  }

  metaEl.textContent = `Role: ${user.role.toUpperCase()} · Status: ${user.registrationStatus} · Location: ${user.locationLabel}`;
  const activeEl = document.activeElement;
  if (activeEl !== nameEl) nameEl.value = user.name || '';
  if (activeEl !== emailEl) emailEl.value = user.email || '';
  if (activeEl !== phoneEl) phoneEl.value = user.phone || '';

  const scopedNotifs = getProfileScopedNotifications(user);
  const unreadCount = scopedNotifs.filter((n) => !n.read).length;
  if (summaryEl) {
    summaryEl.textContent = `${scopedNotifs.length} total alerts · ${unreadCount} unread`;
  }

  const visibleNotifs = scopedNotifs.filter((n) => {
    if (selectedProfileNotifFilter === 'unread') return !n.read;
    if (selectedProfileNotifFilter === 'orders') {
      const txt = `${n.title} ${n.message}`.toLowerCase();
      return txt.includes('order') || txt.includes('deliver') || txt.includes('payment') || txt.includes('gps');
    }
    return true;
  });

  notifContainer.innerHTML =
    visibleNotifs.length === 0
      ? '<p class="muted">No notifications in this filter for your account.</p>'
      : visibleNotifs
          .map(
            (n) => `
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px; padding:10px 0; border-bottom:1px solid var(--border); opacity:${n.read ? '0.72' : '1'}">
          <div style="flex:1">
            <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap">
              <strong>${escapeHtml(n.title)}</strong>
              <span class="mono muted" style="font-size:11px">${n.read ? 'Read' : 'New'} · ${formatDateTimeSafe(n.createdAt)}</span>
            </div>
            <div class="muted" style="margin-top:3px">${escapeHtml(n.message)}</div>
          </div>
          ${
            !n.read
              ? `<button type="button" class="btn btn-outline btn-sm" onclick="markProfileNotifRead('${escapeHtml(n.id)}')">Mark Read</button>`
              : ''
          }
        </div>`
          )
          .join('');
}

function renderAll() {
  updateHeaderUser();
  renderSheetBanner();
  renderMarketplace();
  renderOrdersAndGps();
  renderSellerHub();
  renderAdmin();
  renderProfile();
  renderFlowchart();
}

/* ---------- 14. GOOGLE WORKSPACE OAUTH + GOOGLE SHEETS MULTI-DEVICE DATABASE ---------- */
const SHEET_CONFIG_KEY = 'tagumpay_fishmart_sheet_config_v1';
const SHEETS_API_BASE = 'https://sheets.googleapis.com/v4/spreadsheets';
const SPREADSHEET_ID_RE = /^[a-zA-Z0-9_-]{10,120}$/;
const MAX_SHEET_CELL_CHARS = 45000;
const SHEET_TABS = [
  'Users',
  'Categories',
  'PriceLimits',
  'Listings',
  'Orders',
  'Transactions',
  'Notifications',
  'Violations',
  'SellerSettings',
];

const FIREBASE_WEB_CONFIG = {
  projectId: 'second-surf-xkpm1',
  appId: '1:1057901489805:web:9b1e80f65bd91ffc6cbcc4',
  apiKey: 'AIzaSyAVsn-polmbl8aay97tTDVk4LqrmGRqNxY',
  authDomain: 'second-surf-xkpm1.firebaseapp.com',
  storageBucket: 'second-surf-xkpm1.firebasestorage.app',
  messagingSenderId: '1057901489805',
  oAuthClientId: '1057901489805-v7kl7skhcafif0k25a0n22p3v65g8c68.apps.googleusercontent.com',
};

// Strict in-memory Google OAuth access token cache (never stored in localStorage or sessionStorage)
let googleAccessToken = null;
let googleUserProfile = null;
let firebaseAuthSdk = null;
let firebaseAuthInstance = null;
let gisLoadPromiseLocal = null;
let sheetSyncBusy = false;
let pendingSheetMutation = null;
let bridgeAutoSyncTimer = null;

const APPS_SCRIPT_BRIDGE_CODE = `// Tagumpay FishMart - Zero-Login Google Sheets Bridge
// Paste inside your Google Sheet via: Extensions -> Apps Script
// Deploy -> New deployment -> Web app -> Execute as: Me -> Who has access: Anyone

const TABS = [
  'Users',
  'Categories',
  'PriceLimits',
  'Listings',
  'Orders',
  'Transactions',
  'Notifications',
  'Violations',
  'SellerSettings',
];

function jsonOut(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const valueRanges = TABS.map((name) => {
      const sheet = ss.getSheetByName(name);
      if (!sheet || sheet.getLastRow() === 0) {
        return { range: name, values: [] };
      }
      return {
        range: name,
        values: sheet.getDataRange().getValues(),
      };
    });
    return jsonOut({
      ok: true,
      spreadsheetId: ss.getId(),
      title: ss.getName(),
      url: ss.getUrl(),
      valueRanges: valueRanges,
    });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const items = Array.isArray(body.data) ? body.data : [];

    items.forEach((item) => {
      const rawRange = String(item.range || '');
      const tabName = rawRange.split('!')[0].replace(/^'+|'+$/g, '').replace(/''/g, "'");
      if (!tabName) return;
      let sheet = ss.getSheetByName(tabName);
      if (!sheet) {
        sheet = ss.insertSheet(tabName);
      }
      sheet.clearContents();
      const values = Array.isArray(item.values) ? item.values : [];
      if (values.length > 0 && Array.isArray(values[0]) && values[0].length > 0) {
        sheet.getRange(1, 1, values.length, values[0].length).setValues(values);
      }
    });

    return jsonOut({
      ok: true,
      spreadsheetId: ss.getId(),
      title: ss.getName(),
      url: ss.getUrl(),
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}`;

function isHttpProtocol() {
  return typeof window !== 'undefined' && /^https?:$/.test(window.location.protocol);
}

function parseBridgeUrl(input) {
  const trimmed = String(input || '').trim();
  if (!trimmed) return null;
  const match = trimmed.match(
    /^https:\/\/script\.google\.com\/macros\/s\/([a-zA-Z0-9_-]{10,200})\/exec(?:[/?#].*)?$/
  );
  if (!match) return null;
  return `https://script.google.com/macros/s/${match[1]}/exec`;
}

function parseSpreadsheetId(input) {
  const trimmed = String(input || '').trim();
  if (!trimmed) return null;
  const urlMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]{10,120})/);
  if (urlMatch) return urlMatch[1];
  if (SPREADSHEET_ID_RE.test(trimmed)) return trimmed;
  return null;
}

function loadSheetConfigLocal() {
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const urlBridge = parseBridgeUrl(urlParams.get('bridge') || '');
    const raw = localStorage.getItem(SHEET_CONFIG_KEY);
    const saved = raw ? JSON.parse(raw) : null;

    if (urlBridge) {
      if (saved && saved.mode === 'bridge' && saved.bridgeUrl === urlBridge) return saved;
      return {
        mode: 'bridge',
        bridgeUrl: urlBridge,
        spreadsheetId: 'bridge',
        spreadsheetTitle: 'Shared Tagumpay FishMart Cloud Sheet',
        spreadsheetUrl: '',
      };
    }

    const urlSheetId = parseSpreadsheetId(urlParams.get('sheet') || '');
    if (urlSheetId) {
      if (saved && saved.spreadsheetId === urlSheetId) return saved;
      return {
        mode: 'oauth',
        spreadsheetId: urlSheetId,
        spreadsheetTitle: 'Shared Tagumpay FishMart Sheet',
        spreadsheetUrl: `https://docs.google.com/spreadsheets/d/${urlSheetId}/edit`,
      };
    }

    if (saved && (saved.bridgeUrl || saved.spreadsheetId)) {
      return saved;
    }

    const defaultBridge = parseBridgeUrl(DEFAULT_GOOGLE_SHEETS_BRIDGE_URL);
    if (defaultBridge) {
      return {
        mode: 'bridge',
        bridgeUrl: defaultBridge,
        spreadsheetId: 'bridge',
        spreadsheetTitle: 'Tagumpay FishMart Cloud Sheet',
        spreadsheetUrl: '',
      };
    }
    return null;
  } catch (e) {
    return null;
  }
}

function saveSheetConfigLocal(cfg) {
  sheetConfig = cfg;
  try {
    if (!cfg) {
      localStorage.removeItem(SHEET_CONFIG_KEY);
    } else {
      localStorage.setItem(SHEET_CONFIG_KEY, JSON.stringify(cfg));
    }
  } catch (e) {
    // Ignore storage errors
  }
  updateHeaderUser();
  renderSheetBanner();
}

function renderGoogleSignInButtonHtml(labelText) {
  return `
    <button type="button" class="gsi-material-button" onclick="signInWithGoogleLocal()">
      <div class="gsi-material-button-state"></div>
      <div class="gsi-material-button-content-wrapper">
        <div class="gsi-material-button-icon">
          <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style="display:block">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
          </svg>
        </div>
        <span class="gsi-material-button-contents">${escapeHtml(labelText || 'Sign in with Google')}</span>
      </div>
    </button>`;
}

function ensureGisLoadedLocal() {
  if (!isHttpProtocol()) return Promise.resolve(false);
  if (window.google && window.google.accounts && window.google.accounts.oauth2 && window.google.accounts.oauth2.initTokenClient) {
    return Promise.resolve(true);
  }
  if (gisLoadPromiseLocal) return gisLoadPromiseLocal;

  gisLoadPromiseLocal = new Promise((resolve) => {
    const existing = document.querySelector('script[src^="https://accounts.google.com/gsi/client"]');
    if (existing) {
      const started = Date.now();
      const poll = setInterval(() => {
        if (window.google && window.google.accounts && window.google.accounts.oauth2 && window.google.accounts.oauth2.initTokenClient) {
          clearInterval(poll);
          resolve(true);
        } else if (Date.now() - started > 5000) {
          clearInterval(poll);
          resolve(false);
        }
      }, 60);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () =>
      resolve(Boolean(window.google && window.google.accounts && window.google.accounts.oauth2 && window.google.accounts.oauth2.initTokenClient));
    script.onerror = () => resolve(false);
    if (document.head) document.head.appendChild(script);
    else resolve(false);
  });
  return gisLoadPromiseLocal;
}

function formatGoogleAuthErrorLocal(err) {
  const host = (typeof window !== 'undefined' && window.location && window.location.hostname) || 'this domain';
  const msg = (err && err.message) ? String(err.message) : String(err || '');
  if (msg.includes('auth/unauthorized-domain')) {
    return `This domain (${host}) is not listed in Firebase Authorized Domains. If running locally, open via http://localhost (instead of ${host}) or allowlist ${host} in Firebase Authentication & Google OAuth settings.`;
  }
  if (msg.includes('popup_closed') || msg.includes('auth/popup-closed-by-user')) {
    return 'Google Sign-In popup was closed before completing.';
  }
  if (msg.includes('popup_failed_to_open') || msg.includes('auth/popup-blocked')) {
    return 'Sign-in popup was blocked by your browser. Please allow pop-ups and click Sign in with Google again.';
  }
  return msg || 'Google Sign-In failed.';
}

function signInWithGisSyncLocal(clientId) {
  return new Promise((resolve, reject) => {
    const oauth2 = window.google && window.google.accounts && window.google.accounts.oauth2;
    if (!oauth2 || !oauth2.initTokenClient) {
      reject(new Error('Google Identity Services client is not ready yet.'));
      return;
    }
    let settled = false;
    const client = oauth2.initTokenClient({
      client_id: clientId,
      scope: 'https://www.googleapis.com/auth/spreadsheets',
      callback: (resp) => {
        if (settled) return;
        settled = true;
        if (!resp || resp.error || !resp.access_token) {
          reject(new Error((resp && (resp.error_description || resp.error)) || 'Google Sheets permission was not granted.'));
          return;
        }
        resolve(resp.access_token);
      },
      error_callback: (err) => {
        if (settled) return;
        settled = true;
        reject(new Error(formatGoogleAuthErrorLocal((err && (err.message || err.type)) || 'Google OAuth error')));
      },
    });
    client.requestAccessToken({ prompt: 'select_account' });
  });
}

async function ensureFirebaseAuthLoaded() {
  if (!isHttpProtocol()) {
    throw new Error(
      'Google Sign-In popups require serving this HTML file via http://localhost (e.g. Live Server or Python HTTP server) or an HTTPS website. Local offline mode still works in file://.'
    );
  }
  ensureGisLoadedLocal().catch(() => {});
  if (!firebaseAuthSdk || !firebaseAuthInstance) {
    const [appMod, authMod] = await Promise.all([
      import('https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js'),
    ]);
    const app = appMod.getApps().length
      ? appMod.getApp()
      : appMod.initializeApp(FIREBASE_WEB_CONFIG);
    firebaseAuthInstance = authMod.getAuth(app);
    firebaseAuthSdk = authMod;
    authMod.onAuthStateChanged(firebaseAuthInstance, (fbUser) => {
      if (googleAccessToken) {
        if (fbUser && (!googleUserProfile || !googleUserProfile.email)) {
          googleUserProfile = {
            displayName: fbUser.displayName || 'Google Sheets Account',
            email: fbUser.email || '',
          };
        }
      } else if (!fbUser) {
        googleUserProfile = null;
      } else if (!googleUserProfile) {
        googleUserProfile = {
          displayName: fbUser.displayName || 'Google User',
          email: fbUser.email || '',
        };
      }
      renderAuthGoogleBox();
      renderSheetsModal();
      renderSheetBanner();
    });
  }
  return { auth: firebaseAuthInstance, sdk: firebaseAuthSdk };
}

async function signInWithGoogleLocal() {
  clearSheetsModalMessages();
  if (!isHttpProtocol()) {
    const msg = 'Google Sign-In popups require serving this HTML file via http://localhost (e.g. Live Server or Python HTTP server) or an HTTPS website. Local offline mode still works in file://.';
    showSheetsModalError(msg);
    showToast(msg);
    return;
  }

  try {
    let token = null;
    let profile = null;
    const clientId = FIREBASE_WEB_CONFIG.oAuthClientId;

    // Prefer direct Google Identity Services token flow when oAuthClientId is configured
    // (bypasses Firebase auth/unauthorized-domain errors).
    if (clientId && window.google && window.google.accounts && window.google.accounts.oauth2 && window.google.accounts.oauth2.initTokenClient) {
      token = await signInWithGisSyncLocal(clientId);
      const fbUser = firebaseAuthInstance && firebaseAuthInstance.currentUser;
      profile = fbUser
        ? { displayName: fbUser.displayName || 'Google Sheets Account', email: fbUser.email || '' }
        : { displayName: 'Google Sheets Account', email: '' };
    } else if (clientId && await ensureGisLoadedLocal()) {
      token = await signInWithGisSyncLocal(clientId);
      const fbUser = firebaseAuthInstance && firebaseAuthInstance.currentUser;
      profile = fbUser
        ? { displayName: fbUser.displayName || 'Google Sheets Account', email: fbUser.email || '' }
        : { displayName: 'Google Sheets Account', email: '' };
    } else {
      const { auth, sdk } = await ensureFirebaseAuthLoaded();
      const provider = new sdk.GoogleAuthProvider();
      provider.addScope('https://www.googleapis.com/auth/spreadsheets');
      provider.setCustomParameters({ prompt: 'select_account' });
      const result = await sdk.signInWithPopup(auth, provider);
      const credential = sdk.GoogleAuthProvider.credentialFromResult(result);
      if (!credential || !credential.accessToken) {
        throw new Error('Google Sheets access permission was not granted. Please accept the Google Sheets scope.');
      }
      token = credential.accessToken;
      profile = {
        displayName: result.user.displayName || 'Google User',
        email: result.user.email || '',
      };
    }

    googleAccessToken = token;
    googleUserProfile = profile;
    renderAuthGoogleBox();
    renderSheetsModal();
    renderSheetBanner();
    showToast('Signed in with Google for Google Sheets sync.');
    if (sheetConfig && !hasPendingSheetChanges) {
      await pullLatestFromSheetLocal(true);
    }
  } catch (err) {
    const msg = formatGoogleAuthErrorLocal(err);
    showSheetsModalError(msg);
    showToast(msg);
  }
}

async function logoutGoogleLocal() {
  const tokenToRevoke = googleAccessToken;
  googleAccessToken = null;
  googleUserProfile = null;
  if (tokenToRevoke && window.google && window.google.accounts && window.google.accounts.oauth2 && window.google.accounts.oauth2.revoke) {
    try {
      window.google.accounts.oauth2.revoke(tokenToRevoke, () => {});
    } catch (e) {
      // Ignore revoke error
    }
  }
  try {
    if (firebaseAuthSdk && firebaseAuthInstance) {
      await firebaseAuthSdk.signOut(firebaseAuthInstance);
    }
  } catch (e) {
    // Ignore signout error
  }
  renderAuthGoogleBox();
  renderSheetsModal();
  renderSheetBanner();
  showToast('Signed out of Google Sheets session.');
}

async function googleSheetsFetch(path, options) {
  if (!googleAccessToken) {
    throw new Error('Google sign-in session is not active. Please click Sign in with Google.');
  }
  const url = path.startsWith('http') ? path : SHEETS_API_BASE + path;
  const res = await fetch(url, {
    ...(options || {}),
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + googleAccessToken,
      ...((options && options.headers) || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) {
    googleAccessToken = null;
    renderAuthGoogleBox();
    renderSheetsModal();
    renderSheetBanner();
    throw new Error('Google session expired. Please click Sign in with Google again.');
  }
  if (!res.ok) {
    const msg =
      (data && data.error && data.error.message) ||
      data.message ||
      `Google Sheets API error (${res.status})`;
    throw new Error(msg);
  }
  return data;
}

function clampSheetCell(value, fallback) {
  if (typeof value === 'number' || typeof value === 'boolean') return value;
  const s = value == null ? '' : String(value);
  if (s.length <= MAX_SHEET_CELL_CHARS) return s;
  return fallback !== undefined ? fallback : s.slice(0, MAX_SHEET_CELL_CHARS);
}

function quoteSheetName(name) {
  return `'${String(name).replace(/'/g, "''")}'`;
}

function sheetRowsToObjects(rows) {
  if (!Array.isArray(rows) || rows.length < 2) return [];
  const headers = rows[0].map((h) => String(h == null ? '' : h).trim());
  return rows.slice(1).map((row) => {
    const obj = {};
    headers.forEach((key, idx) => {
      if (key) obj[key] = row[idx];
    });
    return obj;
  });
}

function parseSheetBool(v, fallback) {
  if (typeof v === 'boolean') return v;
  const s = String(v == null ? '' : v).trim().toLowerCase();
  if (s === 'true' || s === '1' || s === 'yes') return true;
  if (s === 'false' || s === '0' || s === 'no') return false;
  return Boolean(fallback);
}

function parseSheetNum(v, fallback) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function parseSheetJsonSafe(v, fallback) {
  if (typeof v !== 'string' || !v.trim()) return fallback;
  try {
    return JSON.parse(v);
  } catch (e) {
    return fallback;
  }
}

function resolveLocalPhotoUrl(rawUrl, speciesKey) {
  const url = String(rawUrl || '').trim();
  if (!url || url.startsWith('/src/') || url.startsWith('/assets/')) {
    const key = String(speciesKey || '').toLowerCase();
    if (key.includes('bangus')) return './images/bangus.jpg';
    if (key.includes('tilapia')) return './images/tilapia.jpg';
    if (key.includes('tuna')) return './images/tuna.jpg';
    if (key.includes('lapu')) return './images/lapulapu.jpg';
    if (key.includes('prawn') || key.includes('crab')) return './images/prawns.jpg';
    return './images/hero.jpg';
  }
  return url;
}

async function inspectSpreadsheetLocal(spreadsheetId) {
  if (!SPREADSHEET_ID_RE.test(spreadsheetId)) {
    throw new Error('Invalid Google Spreadsheet ID format.');
  }
  const fields = encodeURIComponent(
    'spreadsheetId,spreadsheetUrl,properties.title,sheets.properties(sheetId,title,index)'
  );
  const raw = await googleSheetsFetch(
    `/${encodeURIComponent(spreadsheetId)}?fields=${fields}`,
    { method: 'GET' }
  );
  return {
    spreadsheetId: raw.spreadsheetId || spreadsheetId,
    spreadsheetUrl:
      raw.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
    title: (raw.properties && raw.properties.title) || 'Tagumpay FishMart Database',
    sheetTitles: (raw.sheets || [])
      .map((s) => (s.properties && s.properties.title) || '')
      .filter(Boolean),
  };
}

async function createSpreadsheetDatabaseLocal(title) {
  const cleanTitle = String(title || '').trim() || 'Tagumpay FishMart Database';
  const raw = await googleSheetsFetch('', {
    method: 'POST',
    body: JSON.stringify({
      properties: { title: cleanTitle },
      sheets: SHEET_TABS.map((t) => ({ properties: { title: t } })),
    }),
  });
  return {
    spreadsheetId: raw.spreadsheetId,
    spreadsheetUrl:
      raw.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${raw.spreadsheetId}/edit`,
    title: (raw.properties && raw.properties.title) || cleanTitle,
    sheetTitles: (raw.sheets || [])
      .map((s) => (s.properties && s.properties.title) || '')
      .filter(Boolean),
  };
}

function serializeMarketplaceToTabRangesLocal(targetState, tabNameMap) {
  const tabFor = (logical) => (tabNameMap && tabNameMap[logical]) || logical;

  const usersRows = [
    [
      'id', 'name', 'email', 'phone', 'password', 'role',
      'locationLabel', 'lat', 'lng', 'verified', 'registrationStatus', 'suspended', 'createdAt',
    ],
    ...(targetState.users || []).map((u) => [
      u.id,
      u.name,
      u.email,
      u.phone || '',
      u.password,
      u.role,
      u.locationLabel || 'Metro Manila',
      Number.isFinite(Number(u.lat)) ? Number(u.lat) : 14.5995,
      Number.isFinite(Number(u.lng)) ? Number(u.lng) : 120.9842,
      u.verified !== false,
      u.registrationStatus || 'Approved',
      Boolean(u.suspended),
      u.createdAt || new Date().toISOString(),
    ]),
  ];

  const categoriesRows = [
    ['category'],
    ...(targetState.categories || []).map((c) => [c]),
  ];

  const priceLimitsRows = [
    [
      'id', 'speciesKey', 'speciesLabel', 'category',
      'minPricePerKg', 'maxPricePerKg', 'updatedBy', 'updatedAt',
    ],
    ...(targetState.priceLimits || []).map((p) => [
      p.id,
      p.speciesKey,
      p.speciesLabel,
      p.category,
      Number(p.minPrice != null ? p.minPrice : p.minPricePerKg) || 100,
      Number(p.maxPrice != null ? p.maxPrice : p.maxPricePerKg) || 200,
      p.updatedBy || 'Admin',
      p.updatedAt || new Date().toISOString(),
    ]),
  ];

  const listingsRows = [
    [
      'id', 'sellerId', 'sellerName', 'sellerLocation', 'sellerLat', 'sellerLng',
      'title', 'speciesKey', 'category', 'pricePerKg', 'stockKg', 'freshnessGrade',
      'harvestTime', 'photoUrl', 'description', 'active', 'flaggedReason', 'createdAt',
    ],
    ...(targetState.listings || []).map((l) => [
      l.id,
      l.sellerId,
      l.sellerName,
      l.sellerLocation,
      l.sellerLat,
      l.sellerLng,
      l.title,
      l.speciesKey,
      l.category,
      l.pricePerKg,
      l.stockKg,
      l.freshnessGrade,
      l.harvestTime || 'Today',
      clampSheetCell(l.photoUrl, './images/hero.jpg'),
      clampSheetCell(l.description || ''),
      l.active !== false,
      l.flaggedReason || '',
      l.createdAt || new Date().toISOString(),
    ]),
  ];

  const ordersRows = [
    [
      'id', 'listingId', 'fishTitle', 'speciesKey', 'sellerId', 'sellerName',
      'buyerId', 'buyerName', 'buyerPhone', 'quantityKg', 'unitPrice', 'subtotal',
      'deliveryFee', 'coldChainFee', 'totalAmount', 'paymentMethod', 'paymentGatewayName',
      'paymentStatus', 'orderStatus', 'deliveryAddress', 'originLabel', 'originLat', 'originLng',
      'currentLat', 'currentLng', 'destLat', 'destLng', 'progressPct', 'checkpointsJson',
      'createdAt', 'updatedAt',
    ],
    ...(targetState.orders || []).map((o) => [
      o.id,
      o.listingId,
      o.fishTitle,
      o.speciesKey,
      o.sellerId,
      o.sellerName,
      o.buyerId,
      o.buyerName,
      o.buyerPhone || '',
      o.quantityKg,
      o.unitPrice,
      o.subtotal != null ? o.subtotal : (Number(o.quantityKg) || 1) * (Number(o.unitPrice) || 0),
      o.deliveryFee,
      o.coldChainFee,
      o.totalAmount,
      o.paymentMethod,
      o.paymentGatewayName || '',
      o.paymentStatus,
      o.orderStatus,
      o.deliveryAddress,
      o.originLabel || '',
      o.originLat,
      o.originLng,
      o.currentLat,
      o.currentLng,
      o.destLat,
      o.destLng,
      o.progressPct,
      clampSheetCell(JSON.stringify(o.checkpoints || []), '[]'),
      o.createdAt || new Date().toISOString(),
      o.updatedAt || o.createdAt || new Date().toISOString(),
    ]),
  ];

  const transactionsRows = [
    [
      'id', 'orderId', 'fishTitle', 'quantityKg', 'totalAmount',
      'paymentMethod', 'paymentStatus', 'locationLabel', 'coordinates', 'timestamp',
    ],
    ...(targetState.transactions || []).map((t) => [
      t.id,
      t.orderId,
      t.fishTitle,
      t.quantityKg,
      t.totalAmount,
      t.paymentMethod,
      t.paymentStatus,
      t.locationLabel,
      t.coordinates,
      t.timestamp || new Date().toISOString(),
    ]),
  ];

  const notificationsRows = [
    ['id', 'targetRole', 'targetUserId', 'title', 'message', 'category', 'read', 'createdAt'],
    ...(targetState.notifications || []).map((n) => [
      n.id,
      n.targetRole,
      n.targetUserId || '',
      n.title,
      clampSheetCell(n.message || ''),
      n.category || 'order',
      Boolean(n.read),
      n.createdAt || new Date().toISOString(),
    ]),
  ];

  const violationsRows = [
    [
      'id', 'sellerId', 'sellerName', 'listingId', 'listingTitle',
      'type', 'severity', 'details', 'status', 'actionTaken', 'createdAt',
    ],
    ...(targetState.violations || []).map((v) => [
      v.id,
      v.sellerId,
      v.sellerName,
      v.listingId || '',
      v.listingTitle || '',
      v.type,
      v.severity,
      clampSheetCell(v.details || ''),
      v.status,
      v.actionTaken || '',
      v.createdAt || new Date().toISOString(),
    ]),
  ];

  const sellerSettingsRows = [
    ['sellerId', 'deliveryFee', 'coldChainFee', 'paymentGatewaysJson'],
    ...Object.entries(targetState.sellerSettings || {}).map(([key, s]) => {
      const sid = s.sellerId || key;
      const safeGateways = (s.paymentGateways || []).map((g) => ({
        ...g,
        qrCodeUrl: g.qrCodeUrl && g.qrCodeUrl.length > 25000 ? '' : g.qrCodeUrl,
      }));
      return [
        sid,
        s.deliveryFee != null ? s.deliveryFee : DEFAULT_DELIVERY_FEE,
        s.coldChainFee != null ? s.coldChainFee : DEFAULT_COLD_CHAIN_FEE,
        clampSheetCell(JSON.stringify(safeGateways), '[]'),
      ];
    }),
  ];

  const entries = [
    ['Users', usersRows],
    ['Categories', categoriesRows],
    ['PriceLimits', priceLimitsRows],
    ['Listings', listingsRows],
    ['Orders', ordersRows],
    ['Transactions', transactionsRows],
    ['Notifications', notificationsRows],
    ['Violations', violationsRows],
    ['SellerSettings', sellerSettingsRows],
  ];

  return {
    clearRanges: entries.map(([name]) => `${quoteSheetName(tabFor(name))}!A:ZZ`),
    data: entries.map(([name, values]) => ({
      range: `${quoteSheetName(tabFor(name))}!A1`,
      values,
    })),
  };
}

async function readMarketplaceFromSheetLocal(spreadsheetId, preserveUserId) {
  const metadata = await inspectSpreadsheetLocal(spreadsheetId);
  const existingByLower = new Map(metadata.sheetTitles.map((t) => [t.toLowerCase(), t]));
  const matchedTabs = SHEET_TABS.filter((tab) => existingByLower.has(tab.toLowerCase()));
  const missingTabs = SHEET_TABS.filter((tab) => !existingByLower.has(tab.toLowerCase()));

  if (matchedTabs.length === 0) {
    return {
      metadata,
      hasExistingData: false,
      missingTabs: [...SHEET_TABS],
      hydratedState: { ...getSeedData(), currentUserId: preserveUserId || null },
    };
  }

  const query = matchedTabs
    .map((tab) => 'ranges=' + encodeURIComponent(`${quoteSheetName(existingByLower.get(tab.toLowerCase()))}!A1:ZZ5000`))
    .join('&');
  const batchRes = await googleSheetsFetch(
    `/${encodeURIComponent(spreadsheetId)}/values:batchGet?${query}`,
    { method: 'GET' }
  );

  const rowsByTab = new Map();
  matchedTabs.forEach((logicalTab, idx) => {
    const vr = batchRes.valueRanges && batchRes.valueRanges[idx];
    rowsByTab.set(logicalTab, (vr && vr.values) || []);
  });

  return hydrateStateFromRowsMapLocal(metadata, missingTabs, rowsByTab, preserveUserId);
}

function hydrateStateFromRowsMapLocal(metadata, missingTabs, rowsByTab, preserveUserId) {
  const usersObjs = sheetRowsToObjects(rowsByTab.get('Users'));
  const hasExistingData =
    usersObjs.length > 0 ||
    sheetRowsToObjects(rowsByTab.get('Listings')).length > 0 ||
    sheetRowsToObjects(rowsByTab.get('Orders')).length > 0;

  if (!hasExistingData) {
    return {
      metadata,
      hasExistingData: false,
      missingTabs,
      hydratedState: { ...getSeedData(), currentUserId: preserveUserId || null },
    };
  }

  const seed = getSeedData();
  const users = usersObjs.map((r) => ({
    id: String(r.id || ''),
    name: String(r.name || ''),
    email: String(r.email || ''),
    phone: String(r.phone || ''),
    password: String(r.password || ''),
    role: r.role === 'seller' || r.role === 'admin' ? r.role : 'buyer',
    locationLabel: String(r.locationLabel || 'Metro Manila'),
    lat: parseSheetNum(r.lat, 14.5995),
    lng: parseSheetNum(r.lng, 120.9842),
    verified: parseSheetBool(r.verified, true),
    registrationStatus:
      r.registrationStatus === 'Pending' || r.registrationStatus === 'Rejected'
        ? r.registrationStatus
        : 'Approved',
    suspended: parseSheetBool(r.suspended, false),
    createdAt: String(r.createdAt || new Date().toISOString()),
  }));

  const categories = sheetRowsToObjects(rowsByTab.get('Categories'))
    .map((r) => String(r.category || '').trim())
    .filter(Boolean);

  const priceLimits = sheetRowsToObjects(rowsByTab.get('PriceLimits')).map((r) => ({
    id: String(r.id || ''),
    speciesKey: String(r.speciesKey || ''),
    speciesLabel: String(r.speciesLabel || ''),
    category: String(r.category || 'Marine Fish'),
    minPrice: parseSheetNum(r.minPricePerKg, 100),
    maxPrice: parseSheetNum(r.maxPricePerKg, 200),
    updatedBy: String(r.updatedBy || 'Admin'),
    updatedAt: String(r.updatedAt || new Date().toISOString()),
  }));

  const listings = sheetRowsToObjects(rowsByTab.get('Listings')).map((r) => ({
    id: String(r.id || ''),
    sellerId: String(r.sellerId || ''),
    sellerName: String(r.sellerName || ''),
    sellerLocation: String(r.sellerLocation || ''),
    sellerLat: parseSheetNum(r.sellerLat, 14.6476),
    sellerLng: parseSheetNum(r.sellerLng, 120.9462),
    title: String(r.title || ''),
    speciesKey: String(r.speciesKey || ''),
    category: String(r.category || 'Marine Fish'),
    pricePerKg: parseSheetNum(r.pricePerKg, 150),
    stockKg: parseSheetNum(r.stockKg, 0),
    freshnessGrade: String(r.freshnessGrade || 'Grade A (Prime)'),
    harvestTime: String(r.harvestTime || 'Today'),
    photoUrl: resolveLocalPhotoUrl(r.photoUrl, r.speciesKey),
    description: String(r.description || ''),
    active: parseSheetBool(r.active, true),
    flaggedReason: String(r.flaggedReason || '') || undefined,
    createdAt: String(r.createdAt || new Date().toISOString()),
  }));

  const orders = sheetRowsToObjects(rowsByTab.get('Orders')).map((r) => ({
    id: String(r.id || ''),
    listingId: String(r.listingId || ''),
    fishTitle: String(r.fishTitle || ''),
    speciesKey: String(r.speciesKey || ''),
    sellerId: String(r.sellerId || ''),
    sellerName: String(r.sellerName || ''),
    buyerId: String(r.buyerId || ''),
    buyerName: String(r.buyerName || ''),
    buyerPhone: String(r.buyerPhone || ''),
    quantityKg: parseSheetNum(r.quantityKg, 1),
    unitPrice: parseSheetNum(r.unitPrice, 0),
    subtotal: parseSheetNum(r.subtotal, 0),
    deliveryFee: parseSheetNum(r.deliveryFee, DEFAULT_DELIVERY_FEE),
    coldChainFee: parseSheetNum(r.coldChainFee, DEFAULT_COLD_CHAIN_FEE),
    totalAmount: parseSheetNum(r.totalAmount, 0),
    paymentMethod:
      r.paymentMethod === 'Cash on Delivery (COD)'
        ? 'Cash on Delivery (COD)'
        : 'Online Payment (E-Wallet / Bank)',
    paymentGatewayName: String(r.paymentGatewayName || '') || undefined,
    paymentStatus:
      r.paymentStatus === 'Confirmed' || r.paymentStatus === 'Cancelled'
        ? r.paymentStatus
        : 'Pending',
    orderStatus: String(r.orderStatus || 'Pending Payment'),
    deliveryAddress: String(r.deliveryAddress || ''),
    originLabel: String(r.originLabel || ''),
    originLat: parseSheetNum(r.originLat, 14.6476),
    originLng: parseSheetNum(r.originLng, 120.9462),
    currentLat: parseSheetNum(r.currentLat, 14.6476),
    currentLng: parseSheetNum(r.currentLng, 120.9462),
    destLat: parseSheetNum(r.destLat, 14.676),
    destLng: parseSheetNum(r.destLng, 121.0437),
    progressPct: parseSheetNum(r.progressPct, 0),
    checkpoints: parseSheetJsonSafe(r.checkpointsJson, []),
    createdAt: String(r.createdAt || new Date().toISOString()),
    updatedAt: String(r.updatedAt || new Date().toISOString()),
  }));

  const transactions = sheetRowsToObjects(rowsByTab.get('Transactions')).map((r) => ({
    id: String(r.id || ''),
    orderId: String(r.orderId || ''),
    fishTitle: String(r.fishTitle || ''),
    quantityKg: parseSheetNum(r.quantityKg, 1),
    totalAmount: parseSheetNum(r.totalAmount, 0),
    paymentMethod:
      r.paymentMethod === 'Cash on Delivery (COD)'
        ? 'Cash on Delivery (COD)'
        : 'Online Payment (E-Wallet / Bank)',
    paymentStatus:
      r.paymentStatus === 'Confirmed' || r.paymentStatus === 'Cancelled'
        ? r.paymentStatus
        : 'Pending',
    locationLabel: String(r.locationLabel || ''),
    coordinates: String(r.coordinates || ''),
    timestamp: String(r.timestamp || new Date().toISOString()),
  }));

  const notifications = sheetRowsToObjects(rowsByTab.get('Notifications')).map((r) => ({
    id: String(r.id || ''),
    targetRole:
      r.targetRole === 'buyer' || r.targetRole === 'seller' || r.targetRole === 'admin'
        ? r.targetRole
        : 'all',
    targetUserId: String(r.targetUserId || '') || undefined,
    title: String(r.title || ''),
    message: String(r.message || ''),
    category: String(r.category || 'order'),
    read: parseSheetBool(r.read, false),
    createdAt: String(r.createdAt || new Date().toISOString()),
  }));

  const violations = sheetRowsToObjects(rowsByTab.get('Violations')).map((r) => ({
    id: String(r.id || ''),
    sellerId: String(r.sellerId || ''),
    sellerName: String(r.sellerName || ''),
    listingId: String(r.listingId || '') || undefined,
    listingTitle: String(r.listingTitle || '') || undefined,
    type: String(r.type || 'Price Ceiling Exceeded'),
    severity: r.severity === 'Medium' || r.severity === 'Low' ? r.severity : 'High',
    details: String(r.details || ''),
    status:
      r.status === 'Warned' || r.status === 'Suspended' || r.status === 'Resolved'
        ? r.status
        : 'Open',
    actionTaken: String(r.actionTaken || '') || undefined,
    createdAt: String(r.createdAt || new Date().toISOString()),
  }));

  const sellerSettings = {};
  sheetRowsToObjects(rowsByTab.get('SellerSettings')).forEach((r) => {
    const sid = String(r.sellerId || '');
    if (!sid) return;
    sellerSettings[sid] = {
      sellerId: sid,
      deliveryFee: parseSheetNum(r.deliveryFee, DEFAULT_DELIVERY_FEE),
      coldChainFee: parseSheetNum(r.coldChainFee, DEFAULT_COLD_CHAIN_FEE),
      paymentGateways: parseSheetJsonSafe(r.paymentGatewaysJson, []),
    };
  });

  const stillSignedIn =
    preserveUserId && users.some((u) => u.id === preserveUserId) ? preserveUserId : null;

  return {
    metadata,
    hasExistingData: true,
    missingTabs,
    hydratedState: {
      currentUserId: stillSignedIn,
      categories: categories.length ? categories : seed.categories,
      users: users.length ? users : seed.users,
      priceLimits: priceLimits.length ? priceLimits : seed.priceLimits,
      listings,
      orders,
      transactions,
      notifications,
      violations,
      sellerSettings: Object.keys(sellerSettings).length ? sellerSettings : seed.sellerSettings,
    },
  };
}

async function writeMarketplaceToSheetLocal(spreadsheetId, targetState) {
  const metadata = await inspectSpreadsheetLocal(spreadsheetId);
  const existingByLower = new Map(metadata.sheetTitles.map((t) => [t.toLowerCase(), t]));
  const missingTabs = SHEET_TABS.filter((tab) => !existingByLower.has(tab.toLowerCase()));

  if (missingTabs.length > 0) {
    await googleSheetsFetch(`/${encodeURIComponent(spreadsheetId)}:batchUpdate`, {
      method: 'POST',
      body: JSON.stringify({
        requests: missingTabs.map((title) => ({ addSheet: { properties: { title } } })),
      }),
    });
    missingTabs.forEach((tab) => existingByLower.set(tab.toLowerCase(), tab));
  }

  const tabNameMap = {};
  SHEET_TABS.forEach((tab) => {
    tabNameMap[tab] = existingByLower.get(tab.toLowerCase()) || tab;
  });

  const payload = serializeMarketplaceToTabRangesLocal(targetState, tabNameMap);
  await googleSheetsFetch(`/${encodeURIComponent(spreadsheetId)}/values:batchClear`, {
    method: 'POST',
    body: JSON.stringify({ ranges: payload.clearRanges }),
  });

  await googleSheetsFetch(`/${encodeURIComponent(spreadsheetId)}/values:batchUpdate`, {
    method: 'POST',
    body: JSON.stringify({
      valueInputOption: 'USER_ENTERED',
      data: payload.data,
    }),
  });

  return {
    ...metadata,
    sheetTitles: Array.from(existingByLower.values()),
  };
}

async function readMarketplaceFromBridgeLocal(bridgeUrl, preserveUserId) {
  const safeUrl = parseBridgeUrl(bridgeUrl);
  if (!safeUrl) {
    throw new Error('Invalid Google Apps Script Web App URL. Must match https://script.google.com/macros/s/.../exec');
  }
  const res = await fetch(`${safeUrl}?action=read`, {
    method: 'GET',
    redirect: 'follow',
  });
  if (!res.ok) {
    throw new Error(`Google Sheet bridge returned HTTP ${res.status}.`);
  }
  const json = await res.json().catch(() => null);
  if (!json || json.ok === false) {
    throw new Error((json && json.error) || 'Could not parse Google Sheet bridge response. Ensure Web App access is set to Anyone.');
  }

  const rowsByTab = new Map();
  const presentTabs = [];
  (json.valueRanges || []).forEach((vr) => {
    const tabName = String((vr && vr.range) || '').split('!')[0].trim();
    if (SHEET_TABS.includes(tabName)) {
      rowsByTab.set(tabName, (vr && vr.values) || []);
      presentTabs.push(tabName);
    }
  });
  const missingTabs = SHEET_TABS.filter((tab) => !rowsByTab.has(tab));
  const metadata = {
    spreadsheetId: json.spreadsheetId || 'bridge',
    spreadsheetUrl: json.url || '',
    title: json.title || 'Tagumpay FishMart Cloud Sheet',
    sheetTitles: presentTabs,
  };
  return hydrateStateFromRowsMapLocal(metadata, missingTabs, rowsByTab, preserveUserId);
}

async function writeMarketplaceToBridgeLocal(bridgeUrl, targetState) {
  const safeUrl = parseBridgeUrl(bridgeUrl);
  if (!safeUrl) {
    throw new Error('Invalid Google Apps Script Web App URL. Must match https://script.google.com/macros/s/.../exec');
  }
  const payload = serializeMarketplaceToTabRangesLocal(targetState);
  const res = await fetch(safeUrl, {
    method: 'POST',
    redirect: 'follow',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify({
      action: 'writeAll',
      data: payload.data,
    }),
  });
  if (!res.ok) {
    throw new Error(`Google Sheet bridge write failed (HTTP ${res.status}).`);
  }
  const json = await res.json().catch(() => null);
  if (!json || json.ok === false) {
    throw new Error((json && json.error) || 'Google Sheet bridge failed to save records.');
  }
  return {
    spreadsheetId: json.spreadsheetId || 'bridge',
    spreadsheetUrl: json.url || '',
    title: json.title || 'Tagumpay FishMart Cloud Sheet',
    sheetTitles: [...SHEET_TABS],
  };
}

function scheduleBridgeAutoSyncLocal() {
  if (!sheetConfig || sheetConfig.mode !== 'bridge' || !sheetConfig.bridgeUrl) return;
  clearTimeout(bridgeAutoSyncTimer);
  bridgeAutoSyncTimer = setTimeout(async () => {
    if (!sheetConfig || sheetConfig.mode !== 'bridge' || !sheetConfig.bridgeUrl || sheetSyncBusy || pendingSheetMutation || !hasPendingSheetChanges) {
      return;
    }
    sheetSyncBusy = true;
    renderSheetBanner();
    try {
      const meta = await writeMarketplaceToBridgeLocal(sheetConfig.bridgeUrl, state);
      hasPendingSheetChanges = false;
      saveSheetConfigLocal({
        mode: 'bridge',
        bridgeUrl: sheetConfig.bridgeUrl,
        spreadsheetId: meta.spreadsheetId,
        spreadsheetTitle: meta.title,
        spreadsheetUrl: meta.spreadsheetUrl,
        lastSyncedAt: new Date().toISOString(),
      });
    } catch (err) {
      showToast(err && err.message ? `Auto-sync warning: ${err.message}` : 'Auto-sync to Google Sheet Bridge failed.');
    } finally {
      sheetSyncBusy = false;
      renderSheetsModal();
      renderSheetBanner();
    }
  }, 800);
}

function clearSheetsModalMessages() {
  const errEl = document.getElementById('sheetsModalError');
  const okEl = document.getElementById('sheetsModalSuccess');
  if (errEl) errEl.style.display = 'none';
  if (okEl) okEl.style.display = 'none';
}

function showSheetsModalError(msg) {
  const errEl = document.getElementById('sheetsModalError');
  const okEl = document.getElementById('sheetsModalSuccess');
  if (okEl) okEl.style.display = 'none';
  if (errEl) {
    errEl.textContent = msg;
    errEl.style.display = 'block';
  }
}

function showSheetsModalSuccess(msg) {
  const errEl = document.getElementById('sheetsModalError');
  const okEl = document.getElementById('sheetsModalSuccess');
  if (errEl) errEl.style.display = 'none';
  if (okEl) {
    okEl.textContent = msg;
    okEl.style.display = 'block';
  }
}

function openSheetsModal() {
  clearSheetsModalMessages();
  const modal = document.getElementById('sheetsModal');
  if (modal) modal.classList.add('open');
  renderSheetsModal();
}

function closeSheetsModal() {
  const modal = document.getElementById('sheetsModal');
  if (modal) modal.classList.remove('open');
}

function isBridgeConnectedLocal() {
  return Boolean(sheetConfig && sheetConfig.mode === 'bridge' && sheetConfig.bridgeUrl);
}

function renderAuthGoogleBox() {
  const box = document.getElementById('authGoogleBox');
  if (!box) return;
  if (isBridgeConnectedLocal()) {
    box.innerHTML = `
      <div class="notice notice-teal" style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap">
        <div>
          <strong>Zero-Login Google Sheet Active:</strong> ${escapeHtml(sheetConfig.spreadsheetTitle)}<br/>
          <span class="muted">Multi-device auto-sync is ON — no Google sign-in required.</span>
        </div>
        <button type="button" class="btn btn-outline btn-sm" onclick="closeAuthModal(); openSheetsModal();">Manage Sheet DB</button>
      </div>`;
  } else if (googleAccessToken && googleUserProfile) {
    box.innerHTML = `
      <div class="notice notice-teal" style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap">
        <div>
          <strong>Google Connected:</strong> ${escapeHtml(googleUserProfile.email || googleUserProfile.displayName)}<br/>
          <span class="muted">${sheetConfig ? 'Active Sheet: ' + escapeHtml(sheetConfig.spreadsheetTitle) : 'Ready to connect a Google Sheet database.'}</span>
        </div>
        <div class="toolbar-group">
          <button type="button" class="btn btn-outline btn-sm" onclick="closeAuthModal(); openSheetsModal();">Manage Sheet DB</button>
          <button type="button" class="btn btn-outline btn-sm" onclick="logoutGoogleLocal()">Google Sign Out</button>
        </div>
      </div>`;
  } else {
    box.innerHTML = `
      <div style="padding:12px; border:1px solid var(--border); border-radius:10px; background:var(--surface-muted); display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap">
        <div style="font-size:12px">
          <strong>Multi-Device Google Sheets Database</strong>
          <div class="muted">${sheetConfig ? 'Connect Zero-Login Bridge or sign in with Google to sync.' : 'Connect your Zero-Login Google Sheet Bridge once so everyone syncs automatically.'}</div>
        </div>
        <div class="toolbar-group">
          <button type="button" class="btn btn-teal btn-sm" onclick="closeAuthModal(); openSheetsModal();">Zero-Login Setup</button>
        </div>
      </div>`;
  }
}

function renderSheetBanner() {
  const banner = document.getElementById('sheetSyncBanner');
  if (!banner) return;
  if (!sheetConfig) {
    banner.style.display = 'none';
    return;
  }
  banner.style.display = 'block';
  const bridgeActive = isBridgeConnectedLocal();
  const signedIn = Boolean(googleAccessToken);
  const canOperate = bridgeActive || signedIn;
  const statusText = bridgeActive
    ? (hasPendingSheetChanges || sheetSyncBusy ? 'Auto-saving to Google Sheet...' : 'Zero-Login Multi-Device Auto-Sync ON')
    : signedIn
      ? (hasPendingSheetChanges ? 'Unsaved local changes ready to sync' : 'Synced · Multi-device live')
      : 'Sign in with Google to pull & save live data';

  banner.innerHTML = `
    <div class="sheet-sync-banner-inner">
      <div>
        <strong>${bridgeActive ? 'Zero-Login Sheet DB:' : 'Google Sheet DB:'}</strong> ${escapeHtml(sheetConfig.spreadsheetTitle)}
        <span class="muted" style="margin-left:8px">${escapeHtml(statusText)}</span>
      </div>
      <div class="toolbar-group">
        ${
          canOperate
            ? `<button type="button" class="btn btn-outline btn-sm" onclick="pullLatestFromSheetLocal(false)" ${sheetSyncBusy ? 'disabled' : ''}>Pull Latest</button>
               ${hasPendingSheetChanges ? `<button type="button" class="btn btn-primary btn-sm" onclick="requestSheetSync()" ${sheetSyncBusy ? 'disabled' : ''}>Sync Now</button>` : ''}`
            : renderGoogleSignInButtonHtml('Sign in with Google')
        }
        <button type="button" class="btn btn-outline btn-sm" onclick="openSheetsModal()">Manage</button>
      </div>
    </div>`;
}

function renderSheetsModal() {
  const fileNotice = document.getElementById('sheetsModalFileNotice');
  const googleBox = document.getElementById('sheetsModalGoogleBox');
  const connectedSec = document.getElementById('sheetsConnectedSection');
  const setupSec = document.getElementById('sheetsSetupSection');
  const bridgeInputEl = document.getElementById('bridgeUrlInput');
  const bridgeCodePreEl = document.getElementById('bridgeCodePre');
  const connectBridgeBtn = document.getElementById('connectBridgeBtn');

  if (bridgeCodePreEl && !bridgeCodePreEl.textContent) {
    bridgeCodePreEl.textContent = APPS_SCRIPT_BRIDGE_CODE;
  }
  if (bridgeInputEl && document.activeElement !== bridgeInputEl && sheetConfig && sheetConfig.bridgeUrl) {
    bridgeInputEl.value = sheetConfig.bridgeUrl;
  }
  if (connectBridgeBtn) connectBridgeBtn.disabled = sheetSyncBusy;

  if (!googleBox || !connectedSec || !setupSec) return;

  if (fileNotice) {
    if (!isHttpProtocol()) {
      fileNotice.style.display = 'block';
      fileNotice.innerHTML =
        '<strong>Tip for local file:// mode:</strong> Use the <strong>Zero-Login Google Sheet Bridge</strong> below — it works without any Google sign-in popups! (Direct Google OAuth sign-in requires http://localhost or HTTPS.)';
    } else {
      fileNotice.style.display = 'none';
    }
  }

  if (googleAccessToken && googleUserProfile) {
    googleBox.innerHTML = `
      <div class="notice notice-teal" style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap">
        <div>
          <strong>Signed in with Google:</strong> ${escapeHtml(googleUserProfile.displayName)}
          ${googleUserProfile.email ? `(<span class="mono">${escapeHtml(googleUserProfile.email)}</span>)` : ''}
        </div>
        <button type="button" class="btn btn-outline btn-sm" onclick="logoutGoogleLocal()">Google Sign Out</button>
      </div>`;
  } else {
    googleBox.innerHTML = `
      <div style="padding:14px; border:1px solid var(--border); border-radius:10px; background:#ffffff; display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap">
        <div>
          <strong>Authenticate with Google (OAuth)</strong>
          <div class="muted">Optional if you want to create a new sheet or sync via personal login.</div>
        </div>
        ${renderGoogleSignInButtonHtml('Sign in with Google')}
      </div>`;
  }

  const bridgeActive = isBridgeConnectedLocal();
  const canOperate = bridgeActive || Boolean(googleAccessToken);

  if (sheetConfig) {
    connectedSec.style.display = 'grid';
    connectedSec.innerHTML = `
      <div style="padding:14px; border:1px solid #99f6e4; border-radius:10px; background:#f0fdfa; display:grid; gap:10px">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; flex-wrap:wrap">
          <div>
            <strong>${bridgeActive ? 'Zero-Login Connected Sheet (Auto-Sync ON):' : 'Connected Sheet:'} ${escapeHtml(sheetConfig.spreadsheetTitle)}</strong>
            ${sheetConfig.spreadsheetId && sheetConfig.spreadsheetId !== 'bridge' ? `<div class="muted mono" style="font-size:11px">ID: ${escapeHtml(sheetConfig.spreadsheetId)}</div>` : ''}
            ${bridgeActive && sheetConfig.bridgeUrl ? `<div class="muted mono" style="font-size:11px; word-break:break-all">Bridge: ${escapeHtml(sheetConfig.bridgeUrl)}</div>` : ''}
            ${sheetConfig.lastSyncedAt ? `<div class="muted" style="font-size:11px">Last synced: ${formatDateTimeSafe(sheetConfig.lastSyncedAt)}</div>` : ''}
          </div>
          ${sheetConfig.spreadsheetUrl ? `<a href="${escapeHtml(sheetConfig.spreadsheetUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Open in Google Sheets</a>` : ''}
        </div>
        <div class="toolbar-group">
          <button type="button" class="btn btn-outline btn-sm" onclick="pullLatestFromSheetLocal(false)" ${sheetSyncBusy || !canOperate ? 'disabled' : ''}>Pull Latest Data</button>
          <button type="button" class="btn btn-primary btn-sm" onclick="requestSheetSync()" ${sheetSyncBusy || !canOperate ? 'disabled' : ''}>Sync Changes to Sheet</button>
          <button type="button" class="btn btn-outline btn-sm" onclick="copyMultiDeviceLinkLocal()">Copy Multi-Device Link</button>
          <button type="button" class="btn btn-danger-soft btn-sm" onclick="requestSheetReset()" ${sheetSyncBusy || !canOperate ? 'disabled' : ''}>Reset Sheet Data</button>
          <button type="button" class="btn btn-outline btn-sm" onclick="disconnectSheetLocal()">Disconnect</button>
        </div>
      </div>`;
  } else {
    connectedSec.style.display = 'none';
    connectedSec.innerHTML = '';
  }

  const createBtn = document.getElementById('createSheetBtn');
  const connectBtn = document.getElementById('connectSheetBtn');
  if (createBtn) createBtn.disabled = sheetSyncBusy || !googleAccessToken;
  if (connectBtn) connectBtn.disabled = sheetSyncBusy || !googleAccessToken;
}

function copyAppsScriptCodeLocal() {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(APPS_SCRIPT_BRIDGE_CODE)
      .then(() => {
        showSheetsModalSuccess('Copied Code.gs to clipboard!');
        showToast('Copied Apps Script Code.gs to clipboard.');
      })
      .catch(() => showSheetsModalError('Could not copy automatically. Select the code inside the black box and press Ctrl+C.'));
  } else {
    showSheetsModalError('Clipboard unavailable. Select the code inside the black box and press Ctrl+C.');
  }
}

async function connectBridgeSubmitLocal(e) {
  e.preventDefault();
  clearSheetsModalMessages();
  const rawInput = (document.getElementById('bridgeUrlInput').value || '').trim();
  const parsedBridge = parseBridgeUrl(rawInput);
  if (!parsedBridge) {
    showSheetsModalError('Enter a valid Google Apps Script Web App URL starting with https://script.google.com/macros/s/.../exec');
    return;
  }

  sheetSyncBusy = true;
  renderSheetsModal();
  try {
    const result = await readMarketplaceFromBridgeLocal(parsedBridge, state.currentUserId);
    if (result.hasExistingData) {
      isApplyingRemoteState = true;
      state = result.hydratedState;
      saveState();
      isApplyingRemoteState = false;
      hasPendingSheetChanges = false;
      saveSheetConfigLocal({
        mode: 'bridge',
        bridgeUrl: parsedBridge,
        spreadsheetId: result.metadata.spreadsheetId,
        spreadsheetTitle: result.metadata.title,
        spreadsheetUrl: result.metadata.spreadsheetUrl,
        lastSyncedAt: new Date().toISOString(),
      });
      syncNavVisibility();
      renderAll();
      const msg = `Zero-Login Sheet Bridge connected to "${result.metadata.title}"! Multi-device auto-sync is ON.`;
      showSheetsModalSuccess(msg);
      showToast(msg);
    } else {
      openSheetConfirmModal({
        type: 'initialize',
        mode: 'bridge',
        bridgeUrl: parsedBridge,
        spreadsheetId: result.metadata.spreadsheetId,
        title: 'Confirm Initializing Empty Google Sheet (Zero-Login)',
        desc: `Connected to "${result.metadata.title}", which has no marketplace rows yet. Confirm to initialize all 9 marketplace database tabs.`,
        metaHtml: `<strong>Bridge URL:</strong> <span class="mono">${escapeHtml(parsedBridge)}</span><br/><strong>Tabs to write:</strong> ${SHEET_TABS.join(', ')}`,
      });
    }
  } catch (err) {
    showSheetsModalError(err && err.message ? err.message : 'Unable to connect Zero-Login Sheet Bridge.');
  } finally {
    sheetSyncBusy = false;
    renderSheetsModal();
    renderSheetBanner();
  }
}

function openSheetConfirmModal(mutation) {
  pendingSheetMutation = mutation;
  const modal = document.getElementById('sheetConfirmModal');
  const titleEl = document.getElementById('sheetConfirmTitle');
  const descEl = document.getElementById('sheetConfirmDesc');
  const metaEl = document.getElementById('sheetConfirmMeta');
  if (titleEl) titleEl.textContent = mutation.title;
  if (descEl) descEl.textContent = mutation.desc;
  if (metaEl) metaEl.innerHTML = mutation.metaHtml;
  if (modal) modal.classList.add('open');
}

function cancelPendingSheetMutation() {
  pendingSheetMutation = null;
  const modal = document.getElementById('sheetConfirmModal');
  if (modal) modal.classList.remove('open');
}

async function confirmPendingSheetMutation() {
  const mut = pendingSheetMutation;
  cancelPendingSheetMutation();
  if (!mut) return;

  sheetSyncBusy = true;
  clearSheetsModalMessages();
  renderSheetsModal();
  renderSheetBanner();

  try {
    if (mut.type === 'create') {
      const meta = await createSpreadsheetDatabaseLocal(mut.targetTitle);
      await writeMarketplaceToSheetLocal(meta.spreadsheetId, state);
      const nextCfg = {
        mode: 'oauth',
        spreadsheetId: meta.spreadsheetId,
        spreadsheetTitle: meta.title,
        spreadsheetUrl: meta.spreadsheetUrl,
        lastSyncedAt: new Date().toISOString(),
      };
      hasPendingSheetChanges = false;
      saveSheetConfigLocal(nextCfg);
      const msg = `Created and initialized "${meta.title}" with 9 structured tabs.`;
      showSheetsModalSuccess(msg);
      showToast(msg);
    } else if (mut.type === 'initialize' || mut.type === 'sync') {
      const useBridge = mut.mode === 'bridge' || isBridgeConnectedLocal();
      const targetBridge = mut.bridgeUrl || (sheetConfig && sheetConfig.bridgeUrl);
      const targetId = mut.spreadsheetId || (sheetConfig && sheetConfig.spreadsheetId);
      if (!useBridge && !targetId) throw new Error('No spreadsheet ID selected.');

      const meta = useBridge
        ? await writeMarketplaceToBridgeLocal(targetBridge, state)
        : await writeMarketplaceToSheetLocal(targetId, state);
      const nextCfg = {
        mode: useBridge ? 'bridge' : 'oauth',
        bridgeUrl: useBridge ? targetBridge : undefined,
        spreadsheetId: meta.spreadsheetId,
        spreadsheetTitle: meta.title,
        spreadsheetUrl: meta.spreadsheetUrl,
        lastSyncedAt: new Date().toISOString(),
      };
      hasPendingSheetChanges = false;
      saveSheetConfigLocal(nextCfg);
      const msg =
        mut.type === 'initialize'
          ? `Initialized "${meta.title}" with current marketplace data.`
          : `Synced all local changes to "${meta.title}".`;
      showSheetsModalSuccess(msg);
      showToast(msg);
    } else if (mut.type === 'reset') {
      const useBridge = mut.mode === 'bridge' || isBridgeConnectedLocal();
      const targetBridge = mut.bridgeUrl || (sheetConfig && sheetConfig.bridgeUrl);
      const targetId = mut.spreadsheetId || (sheetConfig && sheetConfig.spreadsheetId);
      if (!useBridge && !targetId) throw new Error('No spreadsheet ID selected.');
      const freshSeed = getSeedData();
      const meta = useBridge
        ? await writeMarketplaceToBridgeLocal(targetBridge, freshSeed)
        : await writeMarketplaceToSheetLocal(targetId, freshSeed);
      isApplyingRemoteState = true;
      state = freshSeed;
      resetTransientUiState();
      saveState();
      isApplyingRemoteState = false;
      hasPendingSheetChanges = false;
      saveSheetConfigLocal({
        mode: useBridge ? 'bridge' : 'oauth',
        bridgeUrl: useBridge ? targetBridge : undefined,
        spreadsheetId: meta.spreadsheetId,
        spreadsheetTitle: meta.title,
        spreadsheetUrl: meta.spreadsheetUrl,
        lastSyncedAt: new Date().toISOString(),
      });
      syncNavVisibility();
      renderAll();
      const msg = `Reset "${meta.title}" to fresh starter records.`;
      showSheetsModalSuccess(msg);
      showToast(msg);
    }
  } catch (err) {
    const msg = err && err.message ? err.message : 'Google Sheets write failed.';
    showSheetsModalError(msg);
    showToast(msg);
  } finally {
    sheetSyncBusy = false;
    renderSheetsModal();
    renderSheetBanner();
  }
}

function requestSheetCreate(e) {
  e.preventDefault();
  clearSheetsModalMessages();
  if (!googleAccessToken) {
    showSheetsModalError('Please sign in with Google first.');
    return;
  }
  const title = (document.getElementById('newSheetTitleInput').value || '').trim() || 'Tagumpay FishMart Database';
  openSheetConfirmModal({
    type: 'create',
    targetTitle: title,
    title: 'Confirm Creating New Google Sheet',
    desc: 'This will create a new spreadsheet in your Google Drive and write initial marketplace data across 9 tabs.',
    metaHtml: `<strong>Spreadsheet Title:</strong> ${escapeHtml(title)}<br/><strong>Tabs:</strong> ${SHEET_TABS.join(', ')}`,
  });
}

async function inspectAndConnectSheetLocal(e) {
  e.preventDefault();
  clearSheetsModalMessages();
  if (!googleAccessToken) {
    showSheetsModalError('Please sign in with Google first.');
    return;
  }
  const rawInput = document.getElementById('connectSheetUrlInput').value;
  const parsedId = parseSpreadsheetId(rawInput);
  if (!parsedId) {
    showSheetsModalError('Please paste a valid Google Sheets URL or Spreadsheet ID.');
    return;
  }
  sheetSyncBusy = true;
  renderSheetsModal();
  try {
    const result = await readMarketplaceFromSheetLocal(parsedId, state.currentUserId);
    if (result.hasExistingData) {
      isApplyingRemoteState = true;
      state = result.hydratedState;
      saveState();
      isApplyingRemoteState = false;
      hasPendingSheetChanges = false;
      saveSheetConfigLocal({
        mode: 'oauth',
        spreadsheetId: result.metadata.spreadsheetId,
        spreadsheetTitle: result.metadata.title,
        spreadsheetUrl: result.metadata.spreadsheetUrl,
        lastSyncedAt: new Date().toISOString(),
      });
      syncNavVisibility();
      renderAll();
      const msg = `Connected & loaded live records from "${result.metadata.title}".`;
      showSheetsModalSuccess(msg);
      showToast(msg);
    } else {
      openSheetConfirmModal({
        type: 'initialize',
        mode: 'oauth',
        spreadsheetId: result.metadata.spreadsheetId,
        title: 'Confirm Initializing Empty Google Sheet',
        desc: `Connected to "${result.metadata.title}", which has no marketplace rows yet. Confirm to create any missing tabs and populate starter data.`,
        metaHtml: `<strong>Spreadsheet ID:</strong> <span class="mono">${escapeHtml(result.metadata.spreadsheetId)}</span><br/><strong>Tabs to write:</strong> ${SHEET_TABS.join(', ')}`,
      });
    }
  } catch (err) {
    showSheetsModalError(err && err.message ? err.message : 'Unable to connect to Google Sheet.');
  } finally {
    sheetSyncBusy = false;
    renderSheetsModal();
    renderSheetBanner();
  }
}

async function pullLatestFromSheetLocal(silent) {
  const bridgeActive = isBridgeConnectedLocal();
  if (!sheetConfig || (!bridgeActive && !googleAccessToken) || sheetSyncBusy) return;
  sheetSyncBusy = true;
  if (!silent) clearSheetsModalMessages();
  renderSheetsModal();
  renderSheetBanner();
  try {
    const result = bridgeActive
      ? await readMarketplaceFromBridgeLocal(sheetConfig.bridgeUrl, state.currentUserId)
      : await readMarketplaceFromSheetLocal(sheetConfig.spreadsheetId, state.currentUserId);
    if (result.hasExistingData) {
      isApplyingRemoteState = true;
      state = result.hydratedState;
      saveState();
      isApplyingRemoteState = false;
      hasPendingSheetChanges = false;
      saveSheetConfigLocal({
        mode: bridgeActive ? 'bridge' : 'oauth',
        bridgeUrl: bridgeActive ? sheetConfig.bridgeUrl : undefined,
        spreadsheetId: result.metadata.spreadsheetId,
        spreadsheetTitle: result.metadata.title,
        spreadsheetUrl: result.metadata.spreadsheetUrl,
        lastSyncedAt: new Date().toISOString(),
      });
      syncNavVisibility();
      renderAll();
      if (!silent) {
        const msg = `Pulled latest records from "${result.metadata.title}".`;
        showSheetsModalSuccess(msg);
        showToast(msg);
      }
    } else if (!silent) {
      showSheetsModalError('Spreadsheet is currently empty. Use Sync Changes to populate it.');
    }
  } catch (err) {
    if (!silent) {
      const msg = err && err.message ? err.message : 'Failed to pull from Google Sheet.';
      showSheetsModalError(msg);
      showToast(msg);
    }
  } finally {
    sheetSyncBusy = false;
    renderSheetsModal();
    renderSheetBanner();
  }
}

function requestSheetSync() {
  const bridgeActive = isBridgeConnectedLocal();
  if (!sheetConfig || (!bridgeActive && !googleAccessToken)) {
    openSheetsModal();
    return;
  }
  openSheetConfirmModal({
    type: 'sync',
    mode: bridgeActive ? 'bridge' : 'oauth',
    bridgeUrl: bridgeActive ? sheetConfig.bridgeUrl : undefined,
    spreadsheetId: sheetConfig.spreadsheetId,
    title: 'Confirm Sync to Google Sheet',
    desc: 'This updates all 9 marketplace tabs in your connected Google Sheet with your current local changes (users, listings, GPS orders, fees, QR gateways & alerts).',
    metaHtml: `<strong>Spreadsheet:</strong> ${escapeHtml(sheetConfig.spreadsheetTitle)}<br/><strong>Mode:</strong> ${bridgeActive ? 'Zero-Login Bridge' : escapeHtml(sheetConfig.spreadsheetId)}`,
  });
}

function requestSheetReset() {
  const bridgeActive = isBridgeConnectedLocal();
  if (!sheetConfig || (!bridgeActive && !googleAccessToken)) return;
  openSheetConfirmModal({
    type: 'reset',
    mode: bridgeActive ? 'bridge' : 'oauth',
    bridgeUrl: bridgeActive ? sheetConfig.bridgeUrl : undefined,
    spreadsheetId: sheetConfig.spreadsheetId,
    title: 'Confirm Resetting Google Sheet Data',
    desc: 'Warning: This overwrites all 9 tabs in the connected Google Sheet with fresh starter records.',
    metaHtml: `<strong>Spreadsheet:</strong> ${escapeHtml(sheetConfig.spreadsheetTitle)}`,
  });
}

function disconnectSheetLocal() {
  clearTimeout(bridgeAutoSyncTimer);
  saveSheetConfigLocal(null);
  hasPendingSheetChanges = false;
  clearSheetsModalMessages();
  renderSheetsModal();
  renderAll();
  showToast('Disconnected Google Sheet database. Switched to localStorage.');
}

function copyMultiDeviceLinkLocal() {
  if (!sheetConfig) return;
  const shareUrl = isBridgeConnectedLocal()
    ? `${window.location.origin}${window.location.pathname}?bridge=${encodeURIComponent(sheetConfig.bridgeUrl)}`
    : `${window.location.origin}${window.location.pathname}?sheet=${encodeURIComponent(sheetConfig.spreadsheetId)}`;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(shareUrl)
      .then(() => showToast('Multi-device link copied to clipboard.'))
      .catch(() => showSheetsModalSuccess('Share URL: ' + shareUrl));
  } else {
    showSheetsModalSuccess('Share URL: ' + shareUrl);
  }
}

// Initialize sheet config & start multi-device pull polling (Zero-Login Bridge OR OAuth)
sheetConfig = loadSheetConfigLocal();
if (isBridgeConnectedLocal()) {
  pullLatestFromSheetLocal(true);
} else if (isHttpProtocol()) {
  ensureGisLoadedLocal().catch(() => {});
  ensureFirebaseAuthLoaded().catch(() => {});
}
setInterval(() => {
  if (
    sheetConfig &&
    (isBridgeConnectedLocal() || googleAccessToken) &&
    !hasPendingSheetChanges &&
    !pendingSheetMutation &&
    !sheetSyncBusy
  ) {
    pullLatestFromSheetLocal(true);
  }
}, 15000);

syncNavVisibility();
renderAll();
