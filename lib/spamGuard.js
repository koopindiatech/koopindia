// Multi-layer Anti-Spam & Lead Validation Utility for Koop India (100% client-side, 0 Vercel API cost)

const STORAGE_HISTORY_KEY = "ki_lead_submit_history_v1";

// Domains commonly abused by automated contact-form blast bots (SMS gateways & disposable email services)
const BLOCKED_EMAIL_DOMAINS = new Set([
  "vtext.com",
  "vzwpix.com",
  "tmomail.net",
  "txt.att.net",
  "mms.att.net",
  "messaging.sprintpcs.com",
  "pm.sprint.com",
  "vmobl.com",
  "mymetropcs.com",
  "mailinator.com",
  "guerrillamail.com",
  "guerrillamailblock.com",
  "sharklasers.com",
  "yopmail.com",
  "tempmail.com",
  "temp-mail.org",
  "10minutemail.com",
  "throwawaymail.com",
  "getnada.com",
  "mohmal.com",
  "dispostable.com",
  "maildrop.cc",
  "fakeinbox.com",
  "emailondeck.com",
  "trashmail.com",
  "mintemail.com",
  "burnermail.io",
]);

// Known short acronyms / legal entity suffixes safe in business/city inputs
const SAFE_UPPERCASE_OR_SHORT_TOKENS = new Set([
  "pvt", "ltd", "llp", "inc", "co", "llc", "fmcg", "gst", "fssai", "iso", "msme",
  "b2b", "b2c", "crm", "seo", "gmb", "api", "app", "hr", "it", "ui", "ux", "opc",
  "huf", "ngo", "usa", "uk", "uae", "mfg", "exim", "impex", "shri", "smt", "km",
  "mr", "ms", "mrs", "dr", "er", "ca", "cs", "ncr", "up", "mp", "hp", "jk", "ap",
  "tn", "wb", "pb", "rj", "gj", "mh", "ka", "kl", "ga", "br", "jh", "cg", "od",
  "ukd", "dl", "tr", "nl", "mn", "mz", "sk", "ar", "as", "ml", "py", "ch", "ld",
  "dd", "dn", "an", "basic",
]);

// Consonant pairs that do not occur naturally in English or romanized Indian names/cities/businesses
const IMPOSSIBLE_BIGRAMS_REGEX =
  /(fq|fz|gq|hq|jq|kq|pq|qb|qc|qd|qf|qg|qh|qi|qj|qk|ql|qm|qn|qo|qp|qr|qs|qt|qv|qw|qx|qy|qz|wq|wx|xq|xz|yq|zj|zq|zx|fx|vx|jx|kx|qd|vj|vk|vn|vp|vw|vz|wg|wj|wk|wv|zb|zc|zf|zg|zm|zn|zp)/i;

// Rare 3-letter word-end consonant clusters produced by random generators (e.g. ybj, lnj, kfk)
// Ignore plural trailing 's' (Herbs, Works, Parts) and valid Indian/English suffixes (ngh, rth, etc.)
const VALID_TRIPLE_ENDINGS = new Set([
  "ngh", "rth", "nth", "sht", "ksh", "tch", "nch", "rch", "lth", "ght",
  "mph", "rld", "dhs", "bhs", "ths", "khs", "ghs",
]);

const VALID_LEAD_TRIPLE_STARTS = [
  "shr", "shw", "shl", "str", "spr", "scr", "spl", "sch", "thr", "chr",
  "chh", "sth", "ksh", "khw", "dhr", "dhy", "dhw", "bhr", "bhw", "smr",
  "skh", "phr", "sph",
];

export class EnquiryBlockedError extends Error {
  constructor(message, { silentDrop = false } = {}) {
    super(message);
    this.name = "EnquiryBlockedError";
    this.userMessage = message;
    this.silentDrop = silentDrop;
  }
}

export function cleanIndianDigits(raw = "") {
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

export function validateIndianPhone(rawPhone = "") {
  const cleaned = cleanIndianDigits(rawPhone);
  if (!/^[6-9]\d{9}$/.test(cleaned)) {
    return {
      valid: false,
      normalized: cleaned,
      reason: "Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.",
    };
  }
  // Reject repeated digits (9999999999) or alternating pairs (9898989898) or trivial sequences
  if (
    /^(\d)\1{9}$/.test(cleaned) ||
    /^(\d{2})\1{4}$/.test(cleaned) ||
    new Set(["9876543210", "6789012345", "9876501234", "9123456789"]).has(cleaned)
  ) {
    return {
      valid: false,
      normalized: cleaned,
      reason: "Please enter a genuine 10-digit Indian mobile number.",
    };
  }
  return { valid: true, normalized: cleaned, reason: "" };
}

export function validateRealEmail(rawEmail = "", { requireEmail = false } = {}) {
  const email = String(rawEmail || "").trim().toLowerCase();
  if (!email) {
    if (requireEmail) {
      return { valid: false, isBot: false, reason: "Please enter a valid email address." };
    }
    return { valid: true, isBot: false, reason: "" };
  }

  const atIndex = email.indexOf("@");
  if (atIndex <= 0 || atIndex !== email.lastIndexOf("@")) {
    return { valid: false, isBot: false, reason: "Please enter a valid email address." };
  }

  const localPart = email.slice(0, atIndex);
  const domainPart = email.slice(atIndex + 1);

  // Reject consecutive dots ("..") anywhere or leading/trailing dot (spam bot signature)
  if (
    localPart.includes("..") ||
    domainPart.includes("..") ||
    localPart.startsWith(".") ||
    localPart.endsWith(".")
  ) {
    return { valid: false, isBot: true, reason: "Please enter a valid email address." };
  }

  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(localPart) || !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(domainPart)) {
    return { valid: false, isBot: false, reason: "Please enter a valid email address." };
  }

  // Block SMS gateway & disposable email domains
  if (
    BLOCKED_EMAIL_DOMAINS.has(domainPart) ||
    Array.from(BLOCKED_EMAIL_DOMAINS).some((d) => domainPart.endsWith(`.${d}`))
  ) {
    return { valid: false, isBot: true, reason: "Please use a valid business or personal email address." };
  }

  // Block Gmail dot-trick spam (e.g. b.r.y.an.r324.0@gmail.com, w.e.n.dol.y.n.e.e.j.91@gmail.com)
  if (domainPart === "gmail.com" || domainPart === "googlemail.com") {
    const dotCount = (localPart.match(/\./g) || []).length;
    if (dotCount >= 3) {
      return { valid: false, isBot: true, reason: "Please enter a valid standard email address." };
    }
  }

  return { valid: true, isBot: false, reason: "" };
}

function isWordGibberish(word) {
  const clean = word.replace(/[^a-zA-Z]/g, "");
  if (clean.length < 3) return false;

  const lower = clean.toLowerCase();
  if (SAFE_UPPERCASE_OR_SHORT_TOKENS.has(lower)) return false;

  // All-caps short corporate acronyms (HDFC, SMTG, TCS, NTPC, ONGC, etc.)
  if (clean === clean.toUpperCase() && clean.length <= 6) return false;

  // 1. Mixed-case smash inside one word (e.g. "VMZFqlactKNgYsxtqYh")
  if (clean.length >= 8) {
    const lowerToUpperJumps = (clean.match(/[a-z][A-Z]/g) || []).length;
    if (lowerToUpperJumps >= 2) return true;
  }

  // 2. Three identical consecutive letters (e.g. "Ollljcu")
  if (/([a-z])\1\1/.test(lower)) return true;

  // 3. No vowels at all in word of length >= 4 (e.g. "Rttq")
  if (clean.length >= 4 && !/[aeiouy]/.test(lower)) return true;

  // 4. Five or more consecutive consonants without vowels/y (e.g. "Ukjvnmlff", "Akvthbkmc", "Rhrebvtwz", "Jxtmwd", "Upsrvre", "Vhblkpe")
  if (/[^aeiouy]{5,}/.test(lower)) return true;

  // 5. Impossible consonant bigrams (e.g. "Fxmo", "Fqesgyf", "Ifezq", "Fziuogqp", "Qwajj", "Deqzggv", "Vyvzlfxs", "Vnahgipn", "Bymgqmonn")
  if (IMPOSSIBLE_BIGRAMS_REGEX.test(lower)) return true;

  // 6. Three+ consonant ending outside known valid suffixes (excluding normal plural words ending in 's')
  const tailCluster = lower.match(/[bcdfghjklmnpqrstvwxz]{3,}$/);
  if (tailCluster) {
    const end3 = tailCluster[0].slice(-3);
    if (!end3.endsWith("s") && !VALID_TRIPLE_ENDINGS.has(end3)) return true;
  }

  // 7. Leading 3+ unusual consonant starts
  const leadCluster = lower.match(/^[bcdfghjklmnpqrstvwxz]{3,}/);
  if (leadCluster) {
    const c = leadCluster[0];
    if (!VALID_LEAD_TRIPLE_STARTS.some((prefix) => c.startsWith(prefix))) {
      return true;
    }
  }

  // 8. Rare 2-consonant ending patterns not seen in Indian/English names (jj, zz? wait: zz in Jazz -> allow; check j$, q$!)
  if (/[q]$/.test(lower) && lower.length >= 5) return true; // e.g. "Rnmerriq"
  if (/jj$/.test(lower)) return true; // e.g. "Qwajj"
  if (/bj$/.test(lower)) return true; // e.g. "Qeypaybj"
  if (/zm$/.test(lower)) return true; // e.g. "Asorlyzm"
  if (/rkfk$/.test(lower) || /kfk$/.test(lower)) return true; // e.g. "Danurkfk"

  return false;
}

export function isGibberishText(value = "") {
  const str = String(value || "").trim();
  if (!str) return false;
  const words = str.split(/[\s,./()'\-]+/).filter(Boolean);
  for (const w of words) {
    if (isWordGibberish(w)) return true;
  }
  return false;
}

function readSubmitHistory() {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function checkSubmissionThrottle(phone = "", email = "") {
  if (typeof window === "undefined") return { blocked: false };
  const now = Date.now();
  const oneHourAgo = now - 60 * 60 * 1000;
  const entries = readSubmitHistory().filter((e) => e && e.ts > oneHourAgo);

  // Clean expired history
  try {
    localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(entries));
  } catch {}

  if (entries.length >= 4) {
    return { blocked: true, reason: "Rate limit exceeded." };
  }

  const latest = entries[entries.length - 1];
  if (latest && now - latest.ts < 30 * 1000) {
    return { blocked: true, reason: "Cooldown active." };
  }

  const normPhone = cleanIndianDigits(phone);
  const normEmail = String(email || "").trim().toLowerCase();
  const duplicateWindow = now - 15 * 60 * 1000;
  if (
    entries.some(
      (e) =>
        e.ts > duplicateWindow &&
        ((normPhone && e.phone === normPhone) || (normEmail && e.email === normEmail))
    )
  ) {
    return { blocked: true, reason: "Duplicate submission." };
  }

  return { blocked: false };
}

export function recordSuccessfulSubmission(phone = "", email = "") {
  if (typeof window === "undefined") return;
  const now = Date.now();
  const oneHourAgo = now - 60 * 60 * 1000;
  const entries = readSubmitHistory().filter((e) => e && e.ts > oneHourAgo);
  entries.push({
    ts: now,
    phone: cleanIndianDigits(phone),
    email: String(email || "").trim().toLowerCase(),
  });
  try {
    localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(entries.slice(-10)));
  } catch {}
}

/**
 * Strips known boilerplate suffixes appended programmatically by forms
 * (e.g. "${name}'s Private Limited Company (Pvt Ltd)" or "${name} (Basic FSSAI (< ₹12L))")
 * before gibberish-checking the user-typed company/prefix.
 */
function stripAutoCompanySuffix(company = "") {
  return String(company || "")
    .replace(/'s\s+(Private Limited Company.*|Limited Liability Partnership.*|One Person Company.*|Sole Proprietorship.*|Partnership Firm.*|Section 8.*)$/i, "")
    .replace(/\s*\((Basic FSSAI|State FSSAI|Central FSSAI|FSSAI).*?\)$/i, "")
    .trim();
}

export function validateLeadSubmission(payload = {}, options = {}) {
  const {
    allowNoPhone = false,
    requireEmail = false,
    minDelayMs = 1500,
    skipThrottle = false,
  } = options;

  // 1. Honeypot trap (bots fill hidden inputs)
  const hpVal = payload._hp || payload.companyWebsiteUrl || payload.website_hp || "";
  if (String(hpVal).trim().length > 0) {
    return { ok: false, silentDrop: true, reason: "Submission blocked." };
  }

  // 2. Minimum form fill duration (only enforced when timestamp was attached by UI form)
  if (payload._formOpenedAt && Number(payload._formOpenedAt) > 0) {
    const elapsed = Date.now() - Number(payload._formOpenedAt);
    if (elapsed >= 0 && elapsed < minDelayMs) {
      return { ok: false, silentDrop: true, reason: "Please review your details and submit again." };
    }
  }

  // 3. Name presence + gibberish check
  const rawName = String(payload.name || payload.displayName || payload.fullName || "").trim();
  if (!rawName || rawName.length < 2 || !/[a-zA-Z]/.test(rawName)) {
    return { ok: false, silentDrop: false, reason: "Please enter a valid full name." };
  }
  if (isGibberishText(rawName)) {
    return { ok: false, silentDrop: true, reason: "Please enter your real full name." };
  }

  // 4. Email bot & syntax check (check bot email domains/dot-tricks before phone error so bots get silently dropped)
  const rawEmail = String(payload.email || payload.mailId || payload.displayEmail || "").trim().toLowerCase();
  const emailCheck = validateRealEmail(rawEmail, { requireEmail });
  if (!emailCheck.valid && emailCheck.isBot) {
    return { ok: false, silentDrop: true, reason: emailCheck.reason };
  }

  // 5. User-entered Company & City gibberish check
  const userCompany = stripAutoCompanySuffix(payload.company || payload.companyName || "");
  if (userCompany && userCompany !== rawName && isGibberishText(userCompany)) {
    return { ok: false, silentDrop: true, reason: "Please enter a valid company name." };
  }
  const rawCity = String(payload.city || "").trim();
  if (rawCity && isGibberishText(rawCity)) {
    return { ok: false, silentDrop: true, reason: "Please enter a valid city name." };
  }

  // 6. Phone check
  const rawPhone = payload.phone || payload.mobile || payload.displayPhone || "";
  let normalizedPhone = cleanIndianDigits(rawPhone);
  if (!allowNoPhone || String(rawPhone).trim().length > 0) {
    const phoneCheck = validateIndianPhone(rawPhone);
    if (!phoneCheck.valid) {
      return { ok: false, silentDrop: false, reason: phoneCheck.reason };
    }
    normalizedPhone = phoneCheck.normalized;
  }

  // 7. Standard Email format error (for human typos)
  if (!emailCheck.valid) {
    return { ok: false, silentDrop: false, reason: emailCheck.reason };
  }

  // 8. Browser flood throttle
  if (!skipThrottle) {
    const throttle = checkSubmissionThrottle(normalizedPhone, rawEmail);
    if (throttle.blocked) {
      return { ok: false, silentDrop: true, reason: throttle.reason };
    }
  }

  return {
    ok: true,
    silentDrop: false,
    cleanedPhone: normalizedPhone,
    cleanedEmail: rawEmail,
    cleanedName: rawName,
  };
}
