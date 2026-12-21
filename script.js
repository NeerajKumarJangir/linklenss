const RISKY_TLDS = new Set([
  "xyz", "top", "click", "zip", "tk", "ml", "ga", "cf", "gq",
  "buzz", "work", "support", "rest", "icu", "loan", "cam",
  "monster", "vip", "club", "shop", "info", "online", "site"
]);

const SHORTENERS = new Set([
  "bit.ly", "tinyurl.com", "t.co", "rb.gy", "is.gd",
  "shorturl.at", "cutt.ly", "ow.ly", "tiny.cc"
]);

const BRANDS = [
  { name: "PayPal", kw: "paypal", official: ["paypal.com", "paypal.me"] },
  { name: "Instagram", kw: "instagram", official: ["instagram.com", "ig.me"] },
  { name: "Amazon", kw: "amazon", official: ["amazon.com", "amazon.co.uk", "amazon.in"] },
  { name: "Apple", kw: "apple", official: ["apple.com", "icloud.com"] },
  { name: "Netflix", kw: "netflix", official: ["netflix.com"] },
  { name: "Google", kw: "google", official: ["google.com", "gmail.com"] },
  { name: "WhatsApp", kw: "whatsapp", official: ["whatsapp.com", "wa.me"] },
  { name: "Microsoft", kw: "microsoft", official: ["microsoft.com", "outlook.com", "live.com"] },
  { name: "Facebook", kw: "facebook", official: ["facebook.com", "fb.com"] },
  { name: "TikTok", kw: "tiktok", official: ["tiktok.com"] },
  { name: "USPS", kw: "usps", official: ["usps.com"] },
  { name: "Wikipedia", kw: "wikipedia", official: ["wikipedia.org"] }
];

const LURE_REGEX = /(login|signin|verify|blue-?tick|urgent|suspended|free-?gift|giveaway|winner|prize|claim|password|otp|wallet|refund|parcel|delivery)/i;

const SAMPLES = [
  {
    platform: "Instagram DM",
    sender: "@meta_verify_desk",
    label: "Likely a scam",
    level: "danger",
    msg: "Your account was selected for a free blue tick! Confirm within 24 hours or it will be suspended.",
    url: "http://instagram.com.verify-account-now.xyz/blue-tick/login?redirect=https://steal-login.top"
  },
  {
    platform: "WhatsApp Forward",
    sender: "Forwarded many times",
    label: "Likely a scam",
    level: "danger",
    msg: "Amazon anniversary giveaway!! Tap to claim a free gift box before it runs out today.",
    url: "https://amaz0n-free-gift-claim.click/winner/prize"
  },
  {
    platform: "SMS Alert",
    sender: "+1 (555) 019-2834",
    label: "Be careful",
    level: "warn",
    msg: "USPS: Your package is on hold at customs. Pay $1.99 redelivery fee:",
    url: "https://bit.ly/usps-parcel-hold-29"
  },
  {
    platform: "X Giveaway",
    sender: "@support_payouts",
    label: "Likely a scam",
    level: "danger",
    msg: "You won $500! Log into PayPal below to receive your instant reward.",
    url: "https://paypal.com@secure-payout-portal.icu/claim"
  },
  {
    platform: "Everyday Site",
    sender: "Shared by a friend",
    label: "Looks normal",
    level: "safe",
    msg: "Here is a helpful article explaining how phishing links work.",
    url: "https://en.wikipedia.org/wiki/Phishing"
  },
  {
    platform: "Banking Text",
    sender: "Security Alert",
    label: "Likely a scam",
    level: "danger",
    msg: "We blocked a $984 payment. Verify your account immediately to prevent your card from being locked.",
    url: "https://secure-bank-alert.verify-card.top/login"
  },
  {
    platform: "Google Account",
    sender: "Security notification",
    label: "Likely a scam",
    level: "danger",
    msg: "Someone tried to sign in to your account. Click below to review the sign-in and change your password.",
    url: "https://google-account-security-check.click/signin"
  },
  {
    platform: "PayPal Message",
    sender: "@paypal_support",
    label: "Likely a scam",
    level: "danger",
    msg: "A payment of $275.80 is waiting. Log in now to cancel the transaction.",
    url: "https://paypal.com@payment-review-center.icu/cancel"
  },
  {
    platform: "Apple ID",
    sender: "iCloud Notice",
    label: "Be careful",
    level: "warn",
    msg: "Your iCloud storage is full. Update billing details to keep your photos and backups.",
    url: "http://icloud-storage-renewal.online/billing"
  },
  {
    platform: "Facebook Recovery",
    sender: "Account security",
    label: "Likely a scam",
    level: "danger",
    msg: "Your page was reported for violating community rules. Confirm ownership or it will be removed.",
    url: "https://facebook.com.verify-community.xyz/review"
  },
  {
    platform: "TikTok Verification",
    sender: "@creator_program",
    label: "Likely a scam",
    level: "danger",
    msg: "Congratulations! Your account is eligible for monetization. Verify identity before the offer expires.",
    url: "https://tiktok-creator-verify.work/login"
  },
  {
    platform: "Telegram Message",
    sender: "Unknown channel",
    label: "Likely a scam",
    level: "danger",
    msg: "Your crypto wallet received a reward. Connect your wallet to collect it.",
    url: "https://t.me.wallet-rewards.click/claim"
  },
  {
    platform: "Netflix Billing",
    sender: "Subscription team",
    label: "Be careful",
    level: "warn",
    msg: "We could not process your latest payment. Update your card to avoid losing access.",
    url: "https://netfIix-payment-update.top/account"
  },
  {
    platform: "USPS Delivery",
    sender: "Delivery notice",
    label: "Likely a scam",
    level: "danger",
    msg: "Your parcel is held at a sorting center. Pay a small customs fee to arrange delivery.",
    url: "https://usps-tracking-help.site/parcel/fee"
  },
  {
    platform: "Job Offer",
    sender: "Recruiter",
    label: "Likely a scam",
    level: "danger",
    msg: "Earn $500 a day working from home. Join the team and complete the starter task today.",
    url: "https://easy-work-from-home.loan/start"
  },
  {
    platform: "Crypto Investment",
    sender: "Investment group",
    label: "Likely a scam",
    level: "danger",
    msg: "Turn $100 into $5,000 in 24 hours. Join our private trading room before it closes.",
    url: "https://crypto-profit-guaranteed.vip/join"
  }
];

const QUIZ = [
  {
    context: "A DM claims your Instagram password was leaked. Which link is the fake?",
    a: "https://instagram.com/accounts/password/reset/",
    b: "https://instagram.com.security-check-now.xyz/reset",
    fake: "b",
    tip: "Option B puts instagram.com at the front as bait, but the real owner is security-check-now.xyz."
  },
  {
    context: "A text says your Netflix card failed. Which link is the fake?",
    a: "https://netfIix-billing-update.top/card",
    b: "https://www.netflix.com/youraccount",
    fake: "a",
    tip: "Option A swaps the letter 'l' for a capital 'I' and uses a risky .top ending."
  },
  {
    context: "A reply promises a free PayPal reward. Which link is the fake?",
    a: "https://paypal.com@claim-free-bonus.click/win",
    b: "https://www.paypal.com/us/home",
    fake: "a",
    tip: "Browsers ignore everything before '@' and send you straight to claim-free-bonus.click."
  }
];

const HISTORY_KEY = "linklens_standalone_history";
window.LINKLENS_HISTORY_KEY = HISTORY_KEY;
const MAX_FILE_SIZE = 25 * 1024 * 1024;
const RISKY_FILE_EXTENSIONS = new Set([
  "exe", "scr", "bat", "cmd", "com", "pif", "vbs", "js",
  "jse", "msi", "hta", "ps1", "lnk", "dll", "apk"
]);
const TEXT_SCAN_EXTENSIONS = new Set([
  "bat", "cmd", "hta", "htm", "html", "js", "jse", "ps1",
  "svg", "txt", "vbe", "vbs", "wsf", "xml"
]);
const FILE_SAMPLES = {
  note: { name: "meeting-notes.txt", content: "Meeting notes: review the draft agenda." },
  pdf: { name: "sample-document.pdf", content: "%PDF-1.7\n% inert sample document" },
  script: {
    name: "static-pattern-demo.js",
    content: "// Inert test text: Invoke-Expression uses DownloadString, shown as text only."
  },
  fakeExecutable: {
    name: "invoice.jpg",
    content: Uint8Array.of(0x4d, 0x5a, 0x90, 0x00, 0x03, 0x00, 0x00, 0x00)
  },
  scriptRisk: {
    name: "inert-script-demo.js",
    content: "// Inert pattern: powershell -EncodedCommand placeholder.\n// Inert pattern: eval(atob(\"sample\")) shown as text only."
  },
  doubleExtension: { name: "invoice.pdf.exe", content: "Inert plain-text double-extension sample." },
  disguisedArchive: {
    name: "delivery-note.pdf",
    content: Uint8Array.of(0x50, 0x4b, 0x03, 0x04, 0x00, 0x00, 0x00, 0x00)
  },
  htaPattern: {
    name: "support-note.hta",
    content: "<!-- Inert test note: WScript.Shell pattern shown as plain text. -->"
  },
  archive: {
    name: "archive-demo.zip",
    content: Uint8Array.of(0x50, 0x4b, 0x03, 0x04, 0x00, 0x00, 0x00, 0x00)
  },
  empty: { name: "empty-attachment.txt", content: "" },
  png: {
    name: "thumbnail.png",
    content: Uint8Array.of(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)
  }
};
const MAX_TEXT_SCAN_SIZE = 1024 * 1024;
let quizIndex = 0;
let quizScore = 0;
let quizPicked = null;
let scanSequence = 0;
let fileScanSequence = 0;

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function normalizeWord(text) {
  return text
    .toLowerCase()
    .replace(/rn/g, "m")
    .replace(/0/g, "o")
    .replace(/1/g, "l")
    .replace(/3/g, "e")
    .replace(/4/g, "a")
    .replace(/5/g, "s")
    .replace(/[^a-z]/g, "");
}

function getDomainParts(host) {
  const parts = host.toLowerCase().split(".");
  if (parts.length < 2) return { domain: host, sub: "", tld: "" };
  const domain = parts.slice(-2).join(".");
  const sub = parts.slice(0, -2).join(".");
  const tld = parts[parts.length - 1];
  return { domain, sub, tld };
}

function analyzeUrl(raw) {
  const trimmed = raw.trim();
  if (!trimmed) return { error: "Paste or type a web link first so we can check it." };

  if (/^(javascript|data|vbscript):/i.test(trimmed)) {
    return {
      url: trimmed,
      score: 100,
      level: "danger",
      verdict: "Likely a Scam",
      headline: "Stop — this link tries to run hidden browser code.",
      domain: "Hidden code link",
      segments: [{ label: "Dangerous scheme", value: trimmed.split(":")[0] + ":", tone: "high" }],
      breakdown: [{ label: "Scheme", value: trimmed.split(":")[0] + ":", score: 100, tone: "high" }],
      findings: [{ title: "Executable link type", text: "Normal websites never start with javascript: or data:. Delete this message." }],
      steps: ["Do not open this link.", "Block and report the sender.", "Never copy it into your address bar."]
    };
  }

  if (/\s/.test(trimmed)) {
    return { error: "Web links cannot contain spaces. Paste just the link." };
  }

  let parsed;
  try {
    parsed = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : "https://" + trimmed);
  } catch {
    return { error: "That does not look like a valid web link (example: https://example.com)." };
  }

  const isIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(parsed.hostname);
  if (!parsed.hostname.includes(".") && !isIp) {
    return { error: "Include a full website name (example: example.com)." };
  }

  const protocol = /^http:\/\//i.test(trimmed) ? "http:" : parsed.protocol;
  const { domain, sub, tld } = getDomainParts(parsed.hostname);
  const isOfficial = BRANDS.some((b) => b.official.includes(domain));
  const findings = [];
  const partScores = { protocol: 0, subdomain: 0, domain: 0, tld: 0, path: 0, query: 0 };
  let score = 0;
  const addRisk = (part, points) => {
    score += points;
    partScores[part] += points;
  };

  let domainTone = isOfficial ? "safe" : "";
  let subTone = "";
  let tldTone = isOfficial ? "safe" : "";
  let protoTone = protocol === "https:" ? "safe" : "warn";

  if (protocol === "http:") {
    addRisk("protocol", 18);
    findings.push({
      title: "No safety lock (HTTP)",
      text: "This link is unencrypted. Passwords or card numbers typed here can be exposed."
    });
  }

  if (isIp) {
    addRisk("domain", 38);
    domainTone = "high";
    findings.push({
      title: "Uses raw numbers instead of a name",
      text: "Real companies use memorable names like amazon.com, not raw IP numbers."
    });
  }

  if (parsed.username || parsed.password) {
    addRisk("domain", 48);
    domainTone = "high";
    findings.push({
      title: "Fake prefix using the '@' symbol",
      text: "Your browser ignores everything before '@'. You actually end up on " + domain + "."
    });
  }

  if (!isOfficial && !isIp) {
    const subNorm = normalizeWord(sub);
    const domNorm = normalizeWord(domain.split(".")[0]);
    for (const b of BRANDS) {
      if (subNorm.includes(b.kw)) {
        addRisk("subdomain", 44);
        subTone = "high";
        domainTone = "high";
        findings.push({
          title: "Pretends to be " + b.name + " in the prefix",
          text: b.name + " is placed early as bait, but the real website owner is " + domain + "."
        });
        break;
      }
      if (domNorm.includes(b.kw)) {
        addRisk("domain", 42);
        domainTone = "high";
        findings.push({
          title: "Copycat spelling of " + b.name,
          text: domain + " looks like " + b.name + " (" + b.official[0] + ") using extra words or swapped letters."
        });
        break;
      }
    }
  }

  if (RISKY_TLDS.has(tld)) {
    addRisk("tld", 20);
    tldTone = "warn";
    findings.push({
      title: "Risky website ending (." + tld + ")",
      text: "Scammers frequently buy cheap ." + tld + " addresses for throwaway fake pages."
    });
  }

  if (SHORTENERS.has(domain)) {
    addRisk("domain", 26);
    domainTone = "warn";
    findings.push({
      title: "Shortened link hides destination",
      text: domain + " masks where you are actually going until after you click."
    });
  }

  if (LURE_REGEX.test(parsed.href) && !isOfficial) {
    const lurePart = LURE_REGEX.test(parsed.pathname)
      ? "path"
      : LURE_REGEX.test(parsed.search)
      ? "query"
      : "domain";
    addRisk(lurePart, 18);
    findings.push({
      title: "Uses bait or panic wording",
      text: "Words like login, verify, free gift, or suspended push you to tap before thinking."
    });
  }

  if (/[?&](redirect|url|next|goto)=https?/i.test(parsed.search)) {
    addRisk("query", 28);
    findings.push({
      title: "Hidden forwarding link",
      text: "This link tries to bounce you to a second website right after opening."
    });
  }

  score = Math.min(100, score);
  const level = score >= 55 ? "danger" : score >= 25 ? "warn" : "safe";
  const verdict = level === "danger" ? "Likely a Scam" : level === "warn" ? "Be Careful" : "Looks Normal";
  const headline =
    level === "danger"
      ? "Stop — do not click or enter your password."
      : level === "warn"
      ? "Pause before tapping — something looks off."
      : "No major scam signs spotted in " + domain + ".";

  const steps =
    level === "danger"
      ? ["Do not open this link or enter passwords or OTP codes.", "Open the real app or type the official domain yourself.", "Block and report the sender."]
      : level === "warn"
      ? ["Ask the sender through another chat if they meant to share this.", "Avoid logging in through shortened or urgent links."]
      : ["Still double-check the spelling before signing in.", "Avoid unexpected file downloads."];

  const segments = [{ label: "Connection", value: protocol + "//", tone: protoTone }];
  if (parsed.username) {
    segments.push({ label: "Fake prefix", value: parsed.username + "@", tone: "high" });
  }
  if (sub) {
    segments.push({ label: "Prefix", value: sub + ".", tone: subTone });
  }
  const baseName = tld ? domain.slice(0, -(tld.length + 1)) : domain;
  segments.push({ label: "Real owner", value: baseName, tone: domainTone });
  if (tld) segments.push({ label: "Ending", value: "." + tld, tone: tldTone });
  if (parsed.pathname && parsed.pathname !== "/") {
    segments.push({ label: "Path", value: parsed.pathname, tone: "" });
  }
  if (parsed.search) {
    segments.push({ label: "Extra data", value: parsed.search, tone: /[?&](redirect|url|next|goto)=https?/i.test(parsed.search) ? "high" : "" });
  }

  const partValues = [
    ["Protocol", protocol + "//", "protocol"],
    ["Subdomain", sub || "None", "subdomain"],
    ["Domain", domain, "domain"],
    ["TLD", tld ? "." + tld : "None", "tld"],
    ["Path", parsed.pathname || "/", "path"],
    ["Query", parsed.search || "None", "query"]
  ];
  const breakdown = partValues.map(([label, value, key]) => {
    const partScore = Math.min(100, partScores[key]);
    return {
      label,
      value,
      score: partScore,
      tone: partScore >= 55 ? "high" : partScore >= 25 ? "warn" : "safe"
    };
  });

  return { url: trimmed, score, level, verdict, headline, domain, segments, breakdown, findings, steps };
}

function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveHistory(result) {
  const items = loadHistory().filter((item) => item.url !== result.url);
  const entry = {
    url: result.url,
    domain: result.domain,
    score: result.score,
    level: result.level,
    verdict: result.verdict,
    checked_at: new Date().toISOString()
  };
  items.unshift(entry);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, 15)));
  } catch {
    // Ignore storage quota errors
  }
  window.dispatchEvent(new CustomEvent("linklens:history-saved", { detail: entry }));
}

function renderResult(rawUrl) {
  const errBox = document.getElementById("error-box");
  const box = document.getElementById("result-box");
  const sequence = ++scanSequence;
  errBox.textContent = "";
  box.setAttribute("aria-busy", "true");
  box.innerHTML =
    '<div class="scan-state" role="status">' +
      '<div class="scan-orb" aria-hidden="true"><span></span></div>' +
      '<p class="scan-kicker">LinkLens local scan</p>' +
      '<h2>Analyzing your link<span class="scan-dots" aria-hidden="true"><i></i><i></i><i></i></span></h2>' +
      '<p class="scan-caption">Checking the address, domain, and link structure…</p>' +
      '<div class="scan-track" aria-hidden="true"><span></span></div>' +
      '<div class="scan-steps" aria-hidden="true"><span>Inspecting URL</span><span>Checking domain</span><span>Building report</span></div>' +
    '</div>';
  box.classList.remove("hidden");

  window.setTimeout(() => {
    if (sequence !== scanSequence) return;

    const res = analyzeUrl(rawUrl);
    box.setAttribute("aria-busy", "false");

    if (res.error) {
      errBox.textContent = res.error;
      box.classList.add("hidden");
      return;
    }

    renderResultDetails(res, box);
  }, 1100);
}

function renderResultDetails(res, box) {
  saveHistory(res);
  renderHistory();

  const segmentsHtml = res.segments
    .map(
      (s) =>
        '<span class="seg ' +
        s.tone +
        '"><small>' +
        escapeHtml(s.label) +
        "</small>" +
        escapeHtml(s.value) +
        "</span>"
    )
    .join("");

  const breakdownHtml = res.breakdown
    .map(
      (part) =>
        '<div class="url-risk-part">' +
          '<div class="url-risk-heading"><span>' + escapeHtml(part.label) + '</span><strong class="' + part.tone + '">' + part.score + '/100</strong></div>' +
          '<span class="url-risk-value mono">' + escapeHtml(part.value) + '</span>' +
          '<div class="url-risk-meter" role="meter" aria-label="' + escapeHtml(part.label) + ' risk score" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + part.score + '">' +
            '<span class="' + part.tone + '" style="width:' + part.score + '%"></span>' +
          '</div>' +
        '</div>'
    )
    .join("");

  const findingsHtml = res.findings.length
    ? res.findings
        .map(
          (f) =>
            '<div class="finding"><h4>' +
            escapeHtml(f.title) +
            "</h4><p>" +
            escapeHtml(f.text) +
            "</p></div>"
        )
        .join("")
    : '<div class="finding"><h4>Clean link structure</h4><p>Points straight to ' +
      escapeHtml(res.domain) +
      " without disguised tricks.</p></div>";

  const stepsHtml = res.steps.map((s) => "<li>" + escapeHtml(s) + "</li>").join("");

  box.innerHTML =
    '<div class="verdict-top">' +
      '<div>' +
        '<p class="verdict-kicker ' + res.level + '">' + escapeHtml(res.verdict) + "</p>" +
        '<h2 class="verdict-headline">' + escapeHtml(res.headline) + "</h2>" +
        '<p class="muted" style="margin:0;">Real owner: <span class="mono">' + escapeHtml(res.domain) + "</span></p>" +
      "</div>" +
      '<div class="score-box">' +
        '<div class="score-num ' + res.level + '">' + res.score + "</div>" +
        '<div class="muted" style="font-size:0.8rem;">out of 100 risk</div>' +
      "</div>" +
    "</div>" +
    '<div class="xray-box">' +
      '<p class="xray-label">Link X-Ray</p>' +
      '<div class="xray-segments">' + segmentsHtml + "</div>" +
    "</div>" +
    '<div class="url-risk-breakdown">' +
      '<h3>Risk score by link part</h3>' +
      '<p class="url-risk-note">Scores show points assigned to each part by local checks. The overall score combines indicators and is capped at 100; it is not a probability.</p>' +
      '<div class="url-risk-parts">' + breakdownHtml + "</div>" +
    "</div>" +
    '<div class="verdict-grid">' +
      '<div class="verdict-col"><h3>What we found</h3>' + findingsHtml + "</div>" +
      '<div class="verdict-col"><h3>What to do right now</h3><ol class="steps">' + stepsHtml + "</ol></div>" +
    "</div>";

  box.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderSamples() {
  const grid = document.getElementById("examples-grid");
  grid.innerHTML = SAMPLES.map(
    (s) => {
      const logoMap = {
        "Instagram DM": "assets/instagram.svg",
        "WhatsApp Forward": "assets/whatsapp.svg",
        "SMS Alert": "assets/sms.svg",
        "X Giveaway": "assets/x.svg",
        "Everyday Site": "assets/wikipedia.svg",
        "Banking Text": "assets/sms.svg",
        "Google Account": "assets/google.svg",
        "PayPal Message": "assets/paypal.svg",
        "Apple ID": "assets/sms.svg",
        "Facebook Recovery": "assets/facebook.svg",
        "TikTok Verification": "assets/tiktok.svg",
        "Telegram Message": "assets/telegram.svg",
        "Netflix Billing": "assets/netflix.svg",
        "USPS Delivery": "assets/usps.svg",
        "Job Offer": "assets/google.svg",
        "Crypto Investment": "assets/paypal.svg"
      };
      const logoClass = "platform-" + s.platform.toLowerCase().replace(/[^a-z]+/g, "-");
      return '<button type="button" class="sample-card" data-url="' + escapeHtml(s.url) + '">' +
        '<div class="sample-content">' +
          '<div class="sample-meta">' +
            '<span class="platform-name"><span class="platform-logo ' + logoClass + '"><img src="' + logoMap[s.platform] + '" alt="" /></span>' +
              '<span class="platform-copy"><strong>' + escapeHtml(s.platform) + '</strong><small>' + escapeHtml(s.sender) + '</small></span>' +
            '</span>' +
            '<span class="sample-status ' + s.level + '">' + escapeHtml(s.label) + '</span>' +
          '</div>' +
          '<div class="sample-message"><span class="sample-label">MESSAGE</span><p class="sample-msg">“' + escapeHtml(s.msg) + "”</p></div>" +
        "</div>" +
        '<div class="sample-url-wrap"><span class="sample-label">LINK TO INSPECT</span><span class="sample-url">' + escapeHtml(s.url) + "</span></div>" +
      "</button>";
    }
  ).join("");

  grid.querySelectorAll(".sample-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = document.getElementById("url-input");
      const resultBox = document.getElementById("result-box");
      input.value = btn.dataset.url;
      document.getElementById("error-box").textContent = "";
      scanSequence += 1;
      resultBox.setAttribute("aria-busy", "false");
      resultBox.classList.add("hidden");
      document.getElementById("checker-form").scrollIntoView({ behavior: "smooth", block: "center" });
      input.focus({ preventScroll: true });
    });
  });
}

function renderQuiz() {
  const scoreEl = document.getElementById("quiz-score");
  const body = document.getElementById("quiz-body");

  if (quizIndex >= QUIZ.length) {
    scoreEl.textContent = "Final: " + quizScore + " / " + QUIZ.length;
    body.innerHTML =
      '<p style="font-size:1.3rem;font-weight:700;margin:0 0 8px;">You scored ' + quizScore + " out of " + QUIZ.length + ".</p>" +
      '<p class="muted" style="margin:0 0 16px;">Always read the real domain right before the first slash.</p>' +
      '<button id="quiz-restart" type="button" class="btn-primary">Play again</button>';
    document.getElementById("quiz-restart").addEventListener("click", () => {
      quizIndex = 0;
      quizScore = 0;
      quizPicked = null;
      renderQuiz();
    });
    return;
  }

  const q = QUIZ[quizIndex];
  scoreEl.textContent = "Score: " + quizScore + " / " + QUIZ.length + " · Round " + (quizIndex + 1);

  const btnClass = (key) => {
    if (!quizPicked) return "quiz-btn";
    if (key === q.fake) return "quiz-btn is-fake";
    if (key === quizPicked) return "quiz-btn is-safe";
    return "quiz-btn";
  };

  let html =
    '<p style="margin:0 0 14px;font-weight:500;">' + escapeHtml(q.context) + "</p>" +
    '<div class="quiz-options">' +
      '<button type="button" class="' + btnClass("a") + '" data-choice="a" ' + (quizPicked ? "disabled" : "") + '><strong>Option A</strong><br><span class="mono" style="font-size:0.85rem;word-break:break-all;">' + escapeHtml(q.a) + "</span></button>" +
      '<button type="button" class="' + btnClass("b") + '" data-choice="b" ' + (quizPicked ? "disabled" : "") + '><strong>Option B</strong><br><span class="mono" style="font-size:0.85rem;word-break:break-all;">' + escapeHtml(q.b) + "</span></button>" +
    "</div>";

  if (quizPicked) {
    const right = quizPicked === q.fake;
    html +=
      '<div class="quiz-feedback">' +
        '<div><strong class="' + (right ? "safe" : "danger") + '">' + (right ? "Spot on! " : "Not quite. ") + "</strong>" + escapeHtml(q.tip) + "</div>" +
        '<button id="quiz-next" type="button" class="btn-primary">' + (quizIndex + 1 >= QUIZ.length ? "See score" : "Next round") + "</button>" +
      "</div>";
  }

  body.innerHTML = html;

  body.querySelectorAll(".quiz-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      quizPicked = btn.dataset.choice;
      if (quizPicked === q.fake) quizScore += 1;
      renderQuiz();
    });
  });

  const nextBtn = document.getElementById("quiz-next");
  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      quizIndex += 1;
      quizPicked = null;
      renderQuiz();
    });
  }
}

function renderHistory() {
  const box = document.getElementById("history-box");
  const items = loadHistory();
  if (!items.length) {
    box.innerHTML = '<p class="empty-state">No links checked yet. Try inspecting a link above.</p>';
    return;
  }

  box.innerHTML = items
    .map(
      (item) =>
        '<div class="history-row">' +
          '<button type="button" class="history-open" data-url="' + escapeHtml(item.url) + '">' +
            '<span class="' + item.level + '" style="font-size:0.78rem;font-weight:700;">' + escapeHtml(item.verdict) + " · " + item.score + '/100</span>' +
            '<span class="history-url">' + escapeHtml(item.url) + "</span>" +
          "</button>" +
        "</div>"
    )
    .join("");

  box.querySelectorAll(".history-open").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById("url-input").value = btn.dataset.url;
      renderResult(btn.dataset.url);
    });
  });
}

window.addEventListener("linklens:history-updated", renderHistory);

function hasBytePrefix(bytes, signature) {
  return signature.every((byte, index) => bytes[index] === byte);
}

function identifyFileType(bytes) {
  if (hasBytePrefix(bytes, [0x4d, 0x5a])) {
    return { label: "Windows executable", extensions: ["exe", "dll", "sys", "scr", "com", "cpl", "ocx"], executable: true };
  }
  if (hasBytePrefix(bytes, [0x7f, 0x45, 0x4c, 0x46])) {
    return { label: "Linux executable", extensions: ["elf", "so", "bin"], executable: true };
  }
  if ([
    [0xfe, 0xed, 0xfa, 0xce], [0xce, 0xfa, 0xed, 0xfe],
    [0xfe, 0xed, 0xfa, 0xcf], [0xcf, 0xfa, 0xed, 0xfe]
  ].some((signature) => hasBytePrefix(bytes, signature))) {
    return { label: "macOS executable", extensions: ["dylib", "bin"], executable: true };
  }
  if (hasBytePrefix(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d])) {
    return { label: "PDF document", extensions: ["pdf"] };
  }
  if (hasBytePrefix(bytes, [0x50, 0x4b, 0x03, 0x04]) ||
      hasBytePrefix(bytes, [0x50, 0x4b, 0x05, 0x06]) ||
      hasBytePrefix(bytes, [0x50, 0x4b, 0x07, 0x08])) {
    return { label: "ZIP-based archive or document", extensions: ["zip", "docx", "xlsx", "pptx", "jar", "apk", "odt", "ods", "odp", "epub"], container: true };
  }
  if (hasBytePrefix(bytes, [0x1f, 0x8b])) {
    return { label: "GZIP archive", extensions: ["gz", "tgz"], container: true };
  }
  if (hasBytePrefix(bytes, [0x52, 0x61, 0x72, 0x21, 0x1a, 0x07])) {
    return { label: "RAR archive", extensions: ["rar"], container: true };
  }
  if (hasBytePrefix(bytes, [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c])) {
    return { label: "7-Zip archive", extensions: ["7z"], container: true };
  }
  if (hasBytePrefix(bytes, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])) {
    return { label: "OLE document or installer", extensions: ["doc", "xls", "ppt", "msi"], container: true };
  }
  if (hasBytePrefix(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return { label: "PNG image", extensions: ["png"] };
  }
  if (hasBytePrefix(bytes, [0xff, 0xd8, 0xff])) {
    return { label: "JPEG image", extensions: ["jpg", "jpeg"] };
  }
  if (hasBytePrefix(bytes, [0x47, 0x49, 0x46, 0x38])) {
    return { label: "GIF image", extensions: ["gif"] };
  }
  return { label: "Unrecognized format", extensions: [] };
}

function findScriptIndicators(extension, bytes) {
  if (!TEXT_SCAN_EXTENSIONS.has(extension) || bytes.length > MAX_TEXT_SCAN_SIZE || typeof TextDecoder === "undefined") {
    return [];
  }

  const encoding = hasBytePrefix(bytes, [0xff, 0xfe])
    ? "utf-16le"
    : hasBytePrefix(bytes, [0xfe, 0xff])
    ? "utf-16be"
    : "utf-8";
  const content = new TextDecoder(encoding).decode(bytes);
  const patterns = [
    {
      regex: /\b(?:iex|invoke-expression)\b[\s\S]{0,180}\b(?:downloadstring|downloadfile|invoke-webrequest|start-bitstransfer)\b|\b(?:downloadstring|downloadfile|invoke-webrequest|start-bitstransfer)\b[\s\S]{0,180}\b(?:iex|invoke-expression)\b/i,
      finding: "Contains a download-and-execute command pattern. This can be used by malware, but may also appear in legitimate administration scripts."
    },
    {
      regex: /\b(?:powershell|pwsh)(?:\.exe)?\b[^\r\n]{0,160}\s-enc(?:odedcommand)?\b/i,
      finding: "Contains a PowerShell encoded-command pattern, which can hide the commands being run."
    },
    {
      regex: /\beval\s*\(\s*(?:atob|decodeURIComponent|unescape)\s*\(/i,
      finding: "Contains a JavaScript pattern that decodes text and executes it dynamically."
    },
    {
      regex: /\b(?:WScript\.Shell|ActiveXObject\s*\(\s*["']WScript\.Shell|CreateObject\s*\(\s*["']WScript\.Shell)/i,
      finding: "Contains a Windows Script Host command-launch pattern that can execute commands outside the browser."
    }
  ];

  return patterns
    .filter((item) => item.regex.test(content))
    .map((item) => item.finding);
}

function getFileEntropy(bytes) {
  if (!bytes.length) return 0;
  const counts = new Uint32Array(256);
  for (const byte of bytes) counts[byte] += 1;
  let entropy = 0;
  for (const count of counts) {
    if (!count) continue;
    const probability = count / bytes.length;
    entropy -= probability * Math.log2(probability);
  }
  return entropy;
}

async function scanFile(file) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const extension = file.name.includes(".")
    ? file.name.split(".").pop().toLowerCase()
    : "";
  const fileType = identifyFileType(bytes);
  const scriptFindings = findScriptIndicators(extension, bytes);
  const entropy = getFileEntropy(bytes);
  const findings = [];
  const partScores = { extension: 0, signature: 0, mismatch: 0, script: 0, entropy: 0, empty: 0 };
  let score = 0;
  const addRisk = (part, points) => {
    score += points;
    partScores[part] += points;
  };

  if (RISKY_FILE_EXTENSIONS.has(extension)) {
    addRisk("extension", 15);
    findings.push("This file extension can contain executable or script content. Only open it if you expected it and trust its source.");
  }
  if (fileType.executable) {
    addRisk("signature", 25);
    findings.push("Detected " + fileType.label + " content. This identifies a program format, not whether the program is malicious.");
  }
  if (extension && fileType.extensions.length && !fileType.extensions.includes(extension)) {
    addRisk("mismatch", 35);
    findings.push("The file content looks like " + fileType.label + ", which does not match the ." + extension + " filename extension. It may be mislabeled.");
  }
  if (fileType.container) {
    findings.push("This is an archive or container. Its contents are not unpacked or checked by this scanner.");
  }
  if (scriptFindings.length) {
    addRisk("script", Math.min(35, scriptFindings.length * 25));
    findings.push(...scriptFindings);
  }
  if (bytes.length > 0 && entropy >= 7.5) {
    addRisk("entropy", 10);
    findings.push("The file has unusually high byte entropy, which can occur in compressed or encrypted files. This alone does not mean it is malicious.");
  }
  if (bytes.length === 0) {
    addRisk("empty", 5);
    findings.push("The selected file is empty.");
  }

  const level = score >= 45 ? "danger" : score >= 15 ? "warn" : "safe";
  const breakdown = [
    ["File extension", "extension"],
    ["File signature", "signature"],
    ["Filename mismatch", "mismatch"],
    ["Script patterns", "script"],
    ["High entropy", "entropy"],
    ["Empty file", "empty"]
  ].map(([label, key]) => {
    const partScore = Math.min(100, partScores[key]);
    return {
      label,
      score: partScore,
      tone: partScore >= 45 ? "danger" : partScore >= 15 ? "warn" : "safe"
    };
  });
  if (!findings.length) {
    findings.push("No common static warning indicators were found. The result only reflects the checks performed.");
  }
  return {
    score: Math.min(score, 100),
    level,
    verdict: level === "danger"
      ? "Several risk indicators found"
      : level === "warn"
      ? "Review these indicators"
      : fileType.container
      ? "Container contents not inspected"
      : "No common indicators found",
    findings,
    breakdown,
    entropy: entropy.toFixed(2),
    size: bytes.length,
    detectedType: fileType.label
  };
}

function renderFileResult(file, result) {
  const box = document.getElementById("file-result");
  const findings = result.findings
    .map((finding) => "<li>" + escapeHtml(finding) + "</li>")
    .join("");
  const breakdown = result.breakdown
    .map(
      (part) =>
        '<div class="file-risk-part">' +
          '<div class="file-risk-heading"><span>' + escapeHtml(part.label) + '</span><strong class="' + part.tone + '">' + part.score + '/100</strong></div>' +
          '<div class="file-risk-meter" role="meter" aria-label="' + escapeHtml(part.label) + ' risk score" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + part.score + '">' +
            '<span class="' + part.tone + '" style="width:' + part.score + '%"></span>' +
          '</div>' +
        '</div>'
    )
    .join("");
  box.innerHTML =
    '<div class="file-verdict ' + result.level + '">' +
      "<div><p class=\"sample-label\">STATIC CHECK RESULT</p><h3>" + escapeHtml(result.verdict) + "</h3></div>" +
      '<strong class="file-score">' + result.score + "/100</strong>" +
    "</div>" +
    '<dl class="file-details">' +
      "<div><dt>File</dt><dd>" + escapeHtml(file.name) + "</dd></div>" +
      "<div><dt>Detected type</dt><dd>" + escapeHtml(result.detectedType) + "</dd></div>" +
      "<div><dt>Size</dt><dd>" + result.size.toLocaleString() + " bytes</dd></div>" +
      "<div><dt>Entropy</dt><dd>" + result.entropy + " bits/byte</dd></div>" +
    "</dl>" +
    '<div class="file-risk-breakdown"><h4>Risk score by check</h4><p class="file-risk-note">Each score shows points from that check. The overall score combines them and is capped at 100; it is not a probability.</p><div class="file-risk-parts">' + breakdown + "</div></div>" +
    "<h4>What we found</h4><ul class=\"file-findings\">" + findings + "</ul>";
  box.classList.remove("hidden");
}

async function inspectFile(file) {
  const sequence = ++fileScanSequence;
  const error = document.getElementById("file-error");
  const result = document.getElementById("file-result");
  error.textContent = "";
  result.classList.add("hidden");

  if (!file) {
    error.textContent = "Choose a file before starting the check.";
    return;
  }
  if (file.size > MAX_FILE_SIZE) {
    error.textContent = "That file is larger than the 25 MB limit.";
    return;
  }

  try {
    error.textContent = "Inspecting file locally…";
    const report = await scanFile(file);
    if (sequence !== fileScanSequence) return;
    error.textContent = "";
    renderFileResult(file, report);
  } catch {
    if (sequence !== fileScanSequence) return;
    error.textContent = "The file could not be inspected in this browser.";
  }
}

document.getElementById("checker-form").addEventListener("submit", (e) => {
  e.preventDefault();
  renderResult(document.getElementById("url-input").value);
});

document.querySelectorAll(".quick-links .link-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.getElementById("url-input").value = btn.dataset.url;
    renderResult(btn.dataset.url);
  });
});

document.getElementById("clear-history").addEventListener("click", () => {
  localStorage.removeItem(HISTORY_KEY);
  renderHistory();
  window.dispatchEvent(new Event("linklens:history-cleared"));
});

renderSamples();
renderQuiz();
renderHistory();

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const revealTargets = document.querySelectorAll(
    ".section, .card, .safety-grid article, .process-grid article, .sample-card"
  );

  revealTargets.forEach((element) => element.classList.add("anime-reveal"));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        } else {
          entry.target.classList.remove("is-visible");
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px" }
  );

  revealTargets.forEach((element, index) => {
    element.style.transitionDelay = Math.min(index % 6, 5) * 70 + "ms";
    observer.observe(element);
  });
}

document.getElementById("file-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  await inspectFile(document.getElementById("file-input").files[0]);
});

document.querySelectorAll(".file-sample-card").forEach((button) => {
  button.addEventListener("click", async () => {
    const sample = FILE_SAMPLES[button.dataset.fileSample];
    if (!sample) {
      document.getElementById("file-error").textContent = "This file sample is unavailable.";
      return;
    }

    await inspectFile(new File([sample.content], sample.name));
  });
});