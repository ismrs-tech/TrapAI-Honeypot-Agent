// 100% Offline AI Honeypot Agent Simulation Engine (No External APIs)
// Supports Web Dashboard, Dual Preview, and Standalone Mobile App via BroadcastChannel + localStorage

(function (global) {
  const STORAGE_KEY = 'honeypot_ai_state_v1';
  const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('honeypot_ai_sync') : null;

  const PERSONAS = [
    {
      id: 'elderly',
      name: 'Ramesh Rao (68)',
      tag: 'Confused Senior',
      avatar: 'RR',
      color: '#f59e0b',
      desc: 'Polite, slightly slow with apps, asks scammers to repeat UPI/account details clearly.',
      style: {
        greet: 'Oh dear, hello beta. I am a bit worried reading this message...',
        askUpi: 'My grandson usually does Google Pay. Can you please write your exact UPI ID or bank account number slowly so I can type it?',
        askPhone: 'The network is cutting off here. What is your direct phone number so I can call from my landline?',
        askLink: 'This blue link is not opening on my old phone. Do you have another website link or email ID?',
        askId: 'Before I send anything, my bank manager told me to note down your full name and employee ID. Could you share it?',
        stall: 'Wait a minute beta, my reading glasses fell down... Okay, I opened the app, it is asking for receiver details again.'
      }
    },
    {
      id: 'jobseeker',
      name: 'Ananya Verma (23)',
      tag: 'Eager Student',
      avatar: 'AV',
      color: '#06b6d4',
      desc: 'Excited about earning money quickly, asks lots of clarifying questions to draw out payment info.',
      style: {
        greet: 'Hi! Really? I would love to join right away! How do I start?',
        askUpi: 'Okay I can pay the small registration fee! Which UPI ID or wallet should I transfer to? Please double-check the spelling.',
        askPhone: 'Do you have a WhatsApp or Telegram number for your HR manager so I can send the screenshot?',
        askLink: 'Can you share the registration portal link again? I want to open it on my laptop.',
        askId: 'Just to save it in my notes, what is your company name, branch address, and your referral ID?',
        stall: 'Hmm my UPI app says "server busy" — do you have a backup UPI ID or bank account number I can try?'
      }
    },
    {
      id: 'business',
      name: 'Vikram Mehta (45)',
      tag: 'Busy Shop Owner',
      avatar: 'VM',
      color: '#10b981',
      desc: 'Sounds willing to pay large amounts immediately, keeps demanding official billing details.',
      style: {
        greet: 'Hello, I am at the shop right now with customers. Tell me quickly how to resolve this.',
        askUpi: 'Fine, I will settle it from my business account. Send your exact account number, IFSC code, and UPI ID.',
        askPhone: 'My accountant wants to call and confirm the amount. Give me your direct contact number.',
        askLink: 'Send the official invoice link or email address so my staff can archive it.',
        askId: 'For GST entry, share your supervisor name, badge/employee number, and office location.',
        stall: 'My daily transfer limit is locked on this phone, let me grab my second phone. Share a backup account just in case.'
      }
    },
    {
      id: 'novice',
      name: 'Karan Patel (31)',
      tag: 'Curious Tech Novice',
      avatar: 'KP',
      color: '#a855f7',
      desc: 'Asks naive step-by-step questions, prolonging scammer engagement to waste maximum time.',
      style: {
        greet: 'Hey, I got your alert. Is this really urgent? What should I click first?',
        askUpi: 'I am on the payment screen! Should I enter a UPI ID, phone number, or crypto wallet? Please type it clearly.',
        askPhone: 'Can you give me the support desk phone number in case my phone hangs?',
        askLink: 'Is there an app download link or APK? Please send the exact URL.',
        askId: 'What is your name and ticket ID? It is asking me for a reference note.',
        stall: 'Wait it just restarted my phone! I am still here though, please confirm the payment details again.'
      }
    }
  ];

  const SCENARIOS = [
    {
      id: 'kyc_upi',
      title: 'Bank KYC / UPI Freeze',
      category: 'Financial Phishing',
      riskBase: 94,
      channel: 'SMS / WhatsApp',
      badge: 'CRITICAL',
      summary: 'Impersonates a major bank threatening account suspension to steal UPI credentials.',
      script: [
        { role: 'scammer', text: 'URGENT: Your StateBank account will be BLOCKED in 2 hours due to incomplete KYC. Update now or lose balance.' },
        { role: 'ai', text: 'Oh dear, hello beta. I am a bit worried reading this message! My pension comes to that account. How do I update KYC?' },
        { role: 'scammer', text: 'Sir click http://sbi-kyc-verify-now.xyz/update or pay Rs.10 verification fee to kyc.desk88@ybl immediately.' },
        { role: 'ai', text: 'This blue link is not opening on my old phone. My grandson usually does Google Pay — can you confirm your full name, employee ID, and backup UPI ID in case kyc.desk88@ybl fails?' },
        { role: 'scammer', text: 'I am Rajesh Sharma, Officer ID SB-99214. If link fails send to backup UPI sbi.helpdesk04@oksbi or call +91 98201 77432 fast!' },
        { role: 'ai', text: 'Wait a minute beta, it says "server busy". Do you have a bank account number and IFSC code? I will note it carefully.' },
        { role: 'scammer', text: 'Transfer Rs.500 refundable verification to A/C 409281736451, IFSC SBIN0004821, or email receipt to verify-sbi@protonmail-fake.com.' },
        { role: 'ai', text: 'Thank you Rajesh ji, I have written down every single detail. [TRAP ACTIVE: Intel locked & flagged for Cyber Cell 1930]' }
      ]
    },
    {
      id: 'job_task',
      title: 'Part-Time Job / Task Scam',
      category: 'Employment Fraud',
      riskBase: 89,
      channel: 'Telegram / WhatsApp',
      badge: 'HIGH',
      summary: 'Lures victims with Rs.5,000/day YouTube liking tasks, then demands prepaid "VIP task" deposits.',
      script: [
        { role: 'scammer', text: 'Hello! Earn Rs.3000-Rs.8000 daily by just liking YouTube videos from home. Only 20 mins/day. Interested?' },
        { role: 'ai', text: 'Hi! Really? I would love to join right away! How do I start and how will I get paid?' },
        { role: 'scammer', text: 'Great! Message our HR Priya on Telegram @PriyaHR_Tasks or WhatsApp +91 91452 88309. First do 3 demo tasks, then VIP deposit Rs.2000.' },
        { role: 'ai', text: 'Okay I can pay the Rs.2000 VIP fee! Which UPI ID should I transfer to? Please double-check the spelling.' },
        { role: 'scammer', text: 'Send Rs.2000 to taskpay.vip77@axl and upload screenshot on http://earn-daily-tasks.click/login to unlock Rs.6000 bonus.' },
        { role: 'ai', text: 'Hmm my UPI app says receiver bank declined — do you have a backup UPI ID, bank account, or USDT wallet I can try?' },
        { role: 'scammer', text: 'Try A/C 782190345129 IFSC HDFC0001924 or USDT TRC20 TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE. Hurry slot expires!' },
        { role: 'ai', text: 'Got it, saving all payment accounts now! [TRAP ACTIVE: 4 payment endpoints captured]' }
      ]
    },
    {
      id: 'customs_parcel',
      title: 'Digital Arrest / Customs Parcel',
      category: 'Impersonation & Extortion',
      riskBase: 97,
      channel: 'Phone / Video Call',
      badge: 'CRITICAL',
      summary: 'Fake courier & police officer claims illegal items found in parcel to coerce clearance transfers.',
      script: [
        { role: 'scammer', text: 'This is FedEx Mumbai Customs. A parcel in your name to Taiwan containing 5 passports & narcotics is seized. Press 1 to speak to Inspector.' },
        { role: 'ai', text: 'What?! I never sent any parcel to Taiwan! Please tell me your badge number and station name so I can verify this.' },
        { role: 'scammer', text: 'I am Inspector Vikram Deshmukh, Cyber Crime Narcotics ID NC-4410. Stay on Skype call, do not tell family. Case ref #IND-88312.' },
        { role: 'ai', text: 'I am very scared Inspector. What is your direct phone number and official email so my record is safe?' },
        { role: 'scammer', text: 'Email your Aadhaar copy to customs.clearance.desk@mail-secure.org or call +91 90018 55219. Pay Rs.25,000 security bond to avoid arrest.' },
        { role: 'ai', text: 'Where do I transfer the Rs.25,000 bond? Please share the exact bank account and IFSC code carefully.' },
        { role: 'scammer', text: 'Transfer immediately to RBI Escrow A/C 554109283712, IFSC ICIC0002841 or UPI legal.bond92@ibl. Delete chat after payment.' },
        { role: 'ai', text: 'Noted everything including the fake RBI escrow account. [TRAP ACTIVE: Extortion syndicate fingerprint logged]' }
      ]
    },
    {
      id: 'tech_support',
      title: 'Tech Support / AnyDesk Trap',
      category: 'Remote Access Trojan',
      riskBase: 91,
      channel: 'Pop-up / Phone',
      badge: 'HIGH',
      summary: 'Warns of virus infection and tricks users into installing remote-control apps like AnyDesk.',
      script: [
        { role: 'scammer', text: 'WARNING! Trojan virus detected on your device. Your banking OTPs are leaking. Call Microsoft Support +1 800-555-0194 immediately!' },
        { role: 'ai', text: 'Oh no! My phone is hanging too! What should I click first? Do you have a ticket ID?' },
        { role: 'scammer', text: 'Ticket #MS-77412. Install AnyDesk from http://fix-windows-alert.top/app and tell me the 9-digit code on your screen.' },
        { role: 'ai', text: 'I am downloading it... wait it says antivirus needs renewal first? Should I pay somewhere?' },
        { role: 'scammer', text: 'Yes, Rs.4999 for 3-year Firewall Protection. Pay via UPI techcare.pro@okaxis or card at http://pay-shield-renew.site.' },
        { role: 'ai', text: 'My card is blocked for online payments, give me your supervisor email and backup phone number please.' },
        { role: 'scammer', text: 'Contact senior tech Kevin at support@win-fix-global.net or +91 88712 40921.' },
        { role: 'ai', text: 'Brilliant, captured remote URL, phone, UPI & email! [TRAP ACTIVE: Infrastructure mapped]' }
      ]
    },
    {
      id: 'crypto_doubler',
      title: 'Crypto 2x Guarantee Scam',
      category: 'Investment Fraud',
      riskBase: 93,
      channel: 'Discord / Twitter / Telegram',
      badge: 'CRITICAL',
      summary: 'Promises guaranteed 200% crypto returns within 24 hours to drain wallets.',
      script: [
        { role: 'scammer', text: 'Limited AI Arbitrage Pool! Deposit 0.1 BTC or 500 USDT and receive GUARANTEED 2x return in 6 hours. Verified by Binance!' },
        { role: 'ai', text: 'Wow 2x in 6 hours?! I have savings ready! Can you show me the official portal and wallet address?' },
        { role: 'scammer', text: 'Visit http://ai-quant-profit2x.vip/invest and send USDT (TRC20) to TWd4WrZ9wn84f5x1hZhL4DHvk738ns5jwb.' },
        { role: 'ai', text: 'Do you also accept BTC or ETH? And who is the fund manager I can contact on Telegram?' },
        { role: 'scammer', text: 'BTC wallet: bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh. Message @AlexQuantVIP or email alex@quant-profit2x.vip.' },
        { role: 'ai', text: 'Thanks! Before sending 1000 USDT, can I verify a local UPI fallback just in case gas fees spike?' },
        { role: 'scammer', text: 'Local desk UPI: crypto.otc88@paytm, Phone: +91 77341 92014.' },
        { role: 'ai', text: 'Captured BTC, USDT, UPI, domain, and Telegram handle! [TRAP ACTIVE: Multi-chain IOC alert raised]' }
      ]
    },
    {
      id: 'lottery_prize',
      title: 'KBC / Lottery Prize Scam',
      category: 'Advance Fee Fraud',
      riskBase: 86,
      channel: 'WhatsApp Voice / SMS',
      badge: 'MEDIUM',
      summary: 'Tells targets they won Rs.25 Lakh lottery and requests repeated "processing & GST" fees.',
      script: [
        { role: 'scammer', text: 'CONGRATULATIONS! Your mobile number won Rs.25,00,000 in the Mega Diwali Lucky Draw. Claim code: KBC-2026-99.' },
        { role: 'ai', text: 'Oh my goodness, I never win anything! How do I claim this prize? Do I need to pay any tax first?' },
        { role: 'scammer', text: 'Yes sir, contact Manager Suresh Rana on +91 93112 66408. Pay small Rs.3,500 GST release charge first.' },
        { role: 'ai', text: 'Sure, send me your UPI ID or bank account so I can transfer the Rs.3,500 right away!' },
        { role: 'scammer', text: 'Send to prize.claim55@okicici or A/C 332901847261, IFSC SBIN0011204. Upload receipt at http://kbc-winner-portal.info.' },
        { role: 'ai', text: 'Could you also email me the official winner certificate? I want to show my family.' },
        { role: 'scammer', text: 'We will send from award.desk@kbc-winner-portal.info after transfer. Send quickly!' },
        { role: 'ai', text: 'All prize scammer identifiers extracted! [TRAP ACTIVE: Ready for Law Enforcement export]' }
      ]
    }
  ];

  // Quick preset scammer messages users can tap to test the live AI engine
  const QUICK_SCAM_PROMPTS = [
    'Your bank KYC expired! Send Rs.10 to fast.kyc91@ybl or visit http://bank-fix-now.xyz',
    'Earn Rs.5000/day liking videos! WhatsApp +91 98765 43210, deposit Rs.1500 to vip.job@axl',
    'Customs seized your parcel! Transfer Rs.25000 bond to A/C 661029384756 IFSC HDFC0003312',
    'Double your BTC in 2 hours! Send to 0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
    'Your electricity will be cut tonight at 9PM. Call officer +91 90123 77889 now!',
    'Install AnyDesk and pay Rs.4999 antivirus fee to shield.pay@oksbi'
  ];

  // Presentation Q&A Demo Bank (for judges / viva / quick demo)
  const DEMO_QA = [
    {
      cat: 'Architecture',
      q: 'How does an AI Honeypot Agent collect scammer details without risking real users?',
      a: 'It intercepts suspicious SMS/WhatsApp/Telegram messages and replies using an isolated, synthetic persona (e.g., Confused Senior Citizen). Zero real bank accounts, OTPs, or personal IDs are ever exposed — the AI only uses safe stalling tactics that encourage scammers to repeat and reveal their own UPI IDs, bank accounts, phone numbers, and phishing links.'
    },
    {
      cat: 'Architecture',
      q: 'Does this prototype require any external API keys or internet connection?',
      a: 'No. This entire Web & Mobile prototype runs 100% locally in the browser using a deterministic rule-based Honeypot Response Engine, regex + heuristic entity extraction (IOC parser), and localStorage/BroadcastChannel sync. Zero API calls, zero latency, and complete privacy.'
    },
    {
      cat: 'AI Logic',
      q: 'How does the agent decide what question to ask next?',
      a: 'It tracks which intelligence fields are still missing (UPI ID, Bank Account/IFSC, Phone Number, Phishing URL, Email, Scammer Name/ID). After each scammer message, it prioritizes extracting the next missing high-value indicator while adopting the chosen persona tone — e.g., claiming the link broke or UPI returned "server busy" to harvest backup accounts.'
    },
    {
      cat: 'Intelligence',
      q: 'What types of scammer details (IOCs) does the system automatically extract?',
      a: 'In real time, the extractor parses: (1) UPI IDs (`@ybl`, `@oksbi`, `@axl`, `@okaxis`, `@ibl`, `@paytm`, `@okicici`), (2) Phone numbers (`+91` / 10-digit / `1-800`), (3) Bank account numbers & IFSC codes, (4) Phishing URLs & suspicious domains, (5) Email addresses, (6) Crypto wallets (BTC, ETH, USDT TRC20), (7) Telegram/social handles, and (8) Claimed names/badge IDs.'
    },
    {
      cat: 'Mobile + Web',
      q: 'How do the Mobile App and Web Dashboard work together?',
      a: 'Everyday users use the Mobile App to forward suspicious texts, let the AI bait the scammer on their behalf, and see instant risk alerts. Simultaneously, Cyber-Cell analysts monitor the live Web Command Center, receiving extracted IOCs synced in real time and exporting structured JSON evidence reports.'
    },
    {
      cat: 'Safety & Ethics',
      q: 'What guardrails prevent the honeypot from being misused or leaking PII?',
      a: 'The agent is strictly defensive: it never initiates unsolicited messages, never executes financial transactions, never downloads untrusted APKs, and tags every outgoing conversation internally as synthetic. Extracted reports are formatted for official cybercrime reporting portals (e.g., Cyber Cell 1930).'
    },
    {
      cat: 'Detection',
      q: 'How is the Scammer Risk Score calculated?',
      a: 'The local scoring engine combines keyword urgency signals ("blocked", "arrest", "OTP", "guaranteed", "urgent"), financial lures (Rs./USDT amounts), remote-access apps (AnyDesk/TeamViewer), and the count of unique IOCs revealed. Multiple indicators rapidly push the score toward 90–99 (CRITICAL).'
    },
    {
      cat: 'Impact',
      q: 'Why is wasting the scammer’s time valuable?',
      a: 'Every minute a scammer spends arguing with an AI Honeypot persona is a minute they cannot target real vulnerable citizens. Better yet, forcing them to supply "backup" UPI/bank accounts exposes mule-account networks so authorities can freeze multiple nodes at once.'
    },
    {
      cat: 'Roadmap',
      q: 'How would you upgrade this prototype for production after the hackathon?',
      a: 'We would connect a sandboxed LLM (with strict tool-free guardrails) for natural multilingual voice/chat baiting, integrate WhatsApp Business / Telegram Bot webhooks, add automated URL detonation in a sandbox, and connect directly to bank fraud-API blocklists & STIX/TAXII threat feeds.'
    }
  ];

  // Pre-seeded historical sessions for the Case Archive tab
  const SEED_CASES = [
    {
      id: 'CASE-2026-1042',
      scamType: 'Bank KYC / UPI Freeze',
      persona: 'Ramesh Rao (68)',
      risk: 96,
      channel: 'SMS',
      status: 'Exported to 1930',
      timeWasted: '18m 40s',
      turns: 9,
      iocs: {
        upis: ['kyc.desk88@ybl', 'sbi.helpdesk04@oksbi'],
        phones: ['+91 98201 77432'],
        urls: ['http://sbi-kyc-verify-now.xyz/update'],
        accounts: ['409281736451'],
        ifscs: ['SBIN0004821'],
        emails: ['verify-sbi@protonmail-fake.com'],
        wallets: [],
        handles: [],
        aliases: ['Rajesh Sharma (SB-99214)'],
        amounts: ['Rs.10', 'Rs.500']
      }
    },
    {
      id: 'CASE-2026-1041',
      scamType: 'Digital Arrest / Customs Parcel',
      persona: 'Vikram Mehta (45)',
      risk: 98,
      channel: 'Phone / Skype',
      status: 'Escalated',
      timeWasted: '24m 15s',
      turns: 11,
      iocs: {
        upis: ['legal.bond92@ibl'],
        phones: ['+91 90018 55219'],
        urls: [],
        accounts: ['554109283712'],
        ifscs: ['ICIC0002841'],
        emails: ['customs.clearance.desk@mail-secure.org'],
        wallets: [],
        handles: [],
        aliases: ['Inspector Vikram Deshmukh (NC-4410)'],
        amounts: ['Rs.25,000']
      }
    },
    {
      id: 'CASE-2026-1039',
      scamType: 'Crypto 2x Guarantee Scam',
      persona: 'Karan Patel (31)',
      risk: 93,
      channel: 'Telegram',
      status: 'Blocked',
      timeWasted: '14m 05s',
      turns: 7,
      iocs: {
        upis: ['crypto.otc88@paytm'],
        phones: ['+91 77341 92014'],
        urls: ['http://ai-quant-profit2x.vip/invest'],
        accounts: [],
        ifscs: [],
        emails: ['alex@quant-profit2x.vip'],
        wallets: ['TWd4WrZ9wn84f5x1hZhL4DHvk738ns5jwb', 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh'],
        handles: ['@AlexQuantVIP'],
        aliases: ['Alex Quant'],
        amounts: ['500 USDT', '1000 USDT']
      }
    },
    {
      id: 'CASE-2026-1037',
      scamType: 'Part-Time Job / Task Scam',
      persona: 'Ananya Verma (23)',
      risk: 89,
      channel: 'WhatsApp',
      status: 'Monitoring',
      timeWasted: '11m 52s',
      turns: 8,
      iocs: {
        upis: ['taskpay.vip77@axl'],
        phones: ['+91 91452 88309'],
        urls: ['http://earn-daily-tasks.click/login'],
        accounts: ['782190345129'],
        ifscs: ['HDFC0001924'],
        emails: [],
        wallets: ['TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE'],
        handles: ['@PriyaHR_Tasks'],
        aliases: ['HR Priya'],
        amounts: ['Rs.2000', 'Rs.6000']
      }
    }
  ];

  function emptyIOCs() {
    return {
      upis: [],
      phones: [],
      urls: [],
      accounts: [],
      ifscs: [],
      emails: [],
      wallets: [],
      handles: [],
      aliases: [],
      amounts: [],
      apps: []
    };
  }

  function uniqPush(arr, val) {
    const clean = (val || '').trim();
    if (!clean) return;
    if (!arr.some(x => x.toLowerCase() === clean.toLowerCase())) arr.push(clean);
  }

  // Local Regex + Heuristic Scammer Entity Extractor (Zero APIs)
  function extractIOCs(messages) {
    const iocs = emptyIOCs();
    const text = messages.filter(m => m.role === 'scammer').map(m => m.text).join('\n');

    // Emails first so we don't confuse them with UPI IDs
    const emailRe = /\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/g;
    const emails = text.match(emailRe) || [];
    emails.forEach(e => uniqPush(iocs.emails, e));

    // UPI IDs (handle@psp without trailing domain dot)
    const upiRe = /\b[a-zA-Z0-9._-]{3,}@(ybl|oksbi|okaxis|okicici|okhdfcbank|axl|ibl|paytm|upi|apl|fbl|kotak|barodampay|sbi)\b/gi;
    (text.match(upiRe) || []).forEach(u => uniqPush(iocs.upis, u.toLowerCase()));

    // URLs
    const urlRe = /https?:\/\/[^\s,)]+/gi;
    (text.match(urlRe) || []).forEach(u => uniqPush(iocs.urls, u.replace(/[.,;!?]+$/, '')));

    // Phones (+91, +1 800, or 10 digit Indian mobile)
    const phoneRe = /(?:\+91[\s-]?\d{5}[\s-]?\d{5}|\+1[\s-]?\d{3}[\s-]?\d{3}[\s-]?\d{4}|\b[6-9]\d{4}[\s-]?\d{5}\b)/g;
    (text.match(phoneRe) || []).forEach(p => uniqPush(iocs.phones, p.trim()));

    // IFSC codes
    const ifscRe = /\b[A-Z]{4}0[A-Z0-9]{6}\b/g;
    (text.match(ifscRe) || []).forEach(c => uniqPush(iocs.ifscs, c));

    // Bank Account numbers (11–16 digits, avoiding phone numbers)
    const acctRe = /\b(?:A\/C|account|acc)[\s:#.-]*(\d{11,16})\b/gi;
    let m;
    while ((m = acctRe.exec(text)) !== null) uniqPush(iocs.accounts, m[1]);
    // Standalone 12-16 digit numbers
    (text.match(/\b\d{12,16}\b/g) || []).forEach(num => uniqPush(iocs.accounts, num));

    // Crypto wallets (USDT TRC20, BTC bech32, ETH 0x)
    (text.match(/\bT[A-Za-z1-9]{33}\b/g) || []).forEach(w => uniqPush(iocs.wallets, w));
    (text.match(/\bbc1[a-z0-9]{25,42}\b/gi) || []).forEach(w => uniqPush(iocs.wallets, w));
    (text.match(/\b0x[a-fA-F0-9]{40}\b/g) || []).forEach(w => uniqPush(iocs.wallets, w));

    // Telegram / Social handles (exclude emails and UPIs)
    const handleRe = /(?:^|\s)(@[A-Za-z][A-Za-z0-9_]{4,})/g;
    while ((m = handleRe.exec(text)) !== null) uniqPush(iocs.handles, m[1]);

    // Amounts
    const amtRe = /(?:Rs\.?\s?[\d,]+(?:\.\d+)?|₹\s?[\d,]+|\b\d+(?:\.\d+)?\s?(?:USDT|BTC|ETH|USD)\b)/gi;
    (text.match(amtRe) || []).forEach(a => uniqPush(iocs.amounts, a));

    // Aliases / Badge IDs
    const aliasRe = /(?:I am|name is|Manager|Officer|Inspector)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/g;
    while ((m = aliasRe.exec(text)) !== null) uniqPush(iocs.aliases, m[1]);
    const idRe = /(?:ID|Ref|Ticket|Claim code)[\s:#-]*([A-Z]{2,4}[-#]?\d{3,6}(?:[-]\d{2,4})?)/gi;
    while ((m = idRe.exec(text)) !== null) uniqPush(iocs.aliases, m[1]);

    // Risky apps mentioned
    const appKeywords = ['AnyDesk', 'TeamViewer', 'RustDesk', 'QuickSupport', 'APK', 'Telegram', 'Skype', 'WhatsApp'];
    appKeywords.forEach(k => {
      if (new RegExp('\\b' + k + '\\b', 'i').test(text)) uniqPush(iocs.apps, k);
    });

    return iocs;
  }

  function countIOCs(iocs) {
    return iocs.upis.length + iocs.phones.length + iocs.urls.length +
      iocs.accounts.length + iocs.ifscs.length + iocs.emails.length +
      iocs.wallets.length + iocs.handles.length + iocs.aliases.length;
  }

  function classifyAndScore(messages, iocs) {
    const text = messages.filter(m => m.role === 'scammer').map(m => m.text.toLowerCase()).join(' ');
    let type = 'Suspicious Contact';
    if (/kyc|blocked|statebank|sbi|bank|ifsc|account/.test(text)) type = 'Bank KYC / UPI Freeze';
    else if (/youtube|like|task|part.?time|daily|hr\b/.test(text)) type = 'Part-Time Job / Task Scam';
    else if (/customs|parcel|fedex|narcotics|arrest|inspector|rbi/.test(text)) type = 'Digital Arrest / Customs Parcel';
    else if (/anydesk|virus|trojan|microsoft|support|firewall|teamviewer/.test(text)) type = 'Tech Support / Remote Access';
    else if (/btc|usdt|crypto|binance|arbitrage|2x|double/.test(text)) type = 'Crypto 2x Guarantee Scam';
    else if (/lottery|won|kbc|prize|diwali|lucky draw/.test(text)) type = 'Lottery / Advance Fee Scam';
    else if (/electricity|power|bill|cut tonight/.test(text)) type = 'Utility Disconnection Scam';

    let score = 20;
    const urgencyWords = ['urgent', 'blocked', 'immediately', 'arrest', 'hours', 'fast', 'hurry', 'warning', 'suspended', 'tonight', 'expires', 'guaranteed', 'seized'];
    urgencyWords.forEach(w => { if (text.includes(w)) score += 7; });
    score += iocs.upis.length * 10;
    score += iocs.urls.length * 12;
    score += iocs.accounts.length * 11;
    score += iocs.wallets.length * 14;
    score += iocs.phones.length * 6;
    score += iocs.emails.length * 6;
    if (iocs.apps.some(a => ['AnyDesk', 'TeamViewer', 'APK'].includes(a))) score += 15;
    if (text.length === 0) score = 0;
    score = Math.min(99, score);

    const level = score >= 85 ? 'CRITICAL' : score >= 60 ? 'HIGH' : score >= 35 ? 'MEDIUM' : 'LOW';
    return { type, score, level };
  }

  // Generate a believable AI Honeypot bait response for any custom scammer message
  function generateBaitReply(scammerMsg, messages, personaId) {
    const persona = PERSONAS.find(p => p.id === personaId) || PERSONAS[0];
    const allMsgs = messages.concat([{ role: 'scammer', text: scammerMsg }]);
    const iocs = extractIOCs(allMsgs);
    const lower = scammerMsg.toLowerCase();

    // Targeted strategy: ask for missing high-value IOCs first!
    if (messages.length <= 1) {
      if (iocs.upis.length === 0 && /pay|fee|rs|transfer|deposit|money|send/.test(lower)) {
        return persona.style.greet + ' ' + persona.style.askUpi;
      }
      return persona.style.greet + ' ' + persona.style.askId;
    }

    if (iocs.upis.length === 0 && iocs.accounts.length === 0 && iocs.wallets.length === 0) {
      return persona.style.askUpi;
    }
    if (iocs.upis.length > 0 && iocs.accounts.length === 0) {
      return 'Hmm, my app is showing a warning on that UPI ID (' + iocs.upis[iocs.upis.length - 1] + '). ' + persona.style.stall + ' Do you have a backup bank account number & IFSC code?';
    }
    if (iocs.phones.length === 0) {
      return persona.style.askPhone;
    }
    if (iocs.aliases.length === 0) {
      return persona.style.askId;
    }
    if (iocs.urls.length === 0 && iocs.emails.length === 0) {
      return persona.style.askLink;
    }

    // All primary fields captured — keep scammer talking to gather backups
    const stallReplies = [
      persona.style.stall + ' Is there a supervisor email or another UPI ID I should save for the receipt?',
      'It says payment pending... please stay online and confirm your exact office address and backup phone number.',
      'I entered the details carefully, just waiting for the SMS OTP from my bank. What should the payment remark/note say?',
      'My bank says transfer limit reached on this account! Can you share a second account number or crypto wallet so I finish quickly?'
    ];
    return stallReplies[messages.length % stallReplies.length];
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return {
      activeScenarioId: SCENARIOS[0].id,
      activePersonaId: PERSONAS[0].id,
      messages: [
        SCENARIOS[0].script[0],
        SCENARIOS[0].script[1],
        SCENARIOS[0].script[2]
      ].map((m, i) => ({
        role: m.role,
        text: m.text,
        ts: new Date(Date.now() - (180000 - i * 45000)).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      })),
      scriptCursor: 3,
      timeWastedSec: 340,
      cases: SEED_CASES
    };
  }

  function saveState(state, broadcast = true) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      if (broadcast && channel) channel.postMessage({ type: 'SYNC', state });
    } catch (e) {}
  }

  function onSync(callback) {
    if (channel) {
      channel.addEventListener('message', ev => {
        if (ev.data && ev.data.type === 'SYNC' && ev.data.state) callback(ev.data.state);
      });
    }
    window.addEventListener('storage', ev => {
      if (ev.key === STORAGE_KEY && ev.newValue) {
        try { callback(JSON.parse(ev.newValue)); } catch (e) {}
      }
    });
  }

  function formatDuration(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m + 'm ' + String(s).padStart(2, '0') + 's';
  }

  global.HoneypotEngine = {
    PERSONAS,
    SCENARIOS,
    QUICK_SCAM_PROMPTS,
    DEMO_QA,
    SEED_CASES,
    extractIOCs,
    countIOCs,
    classifyAndScore,
    generateBaitReply,
    loadState,
    saveState,
    onSync,
    formatDuration
  };
})(window);
