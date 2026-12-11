// Friendly names for categories and red flag types, used on the results screen.

export const CATEGORY_LABELS: Record<string, string> = {
  "bank-impersonation": "Bank messages",
  "job-scam": "Job offers",
  "delivery-scam": "Delivery texts",
  "investment-scam": "Investment offers",
  "online-shopping": "Shopping & orders",
  "account-takeover": "Accounts & sign-in codes",
  "government-impersonation": "Government messages",
  "toll-scam": "Toll texts",
  "payment-scam": "Payment apps & invoices",
  "family-emergency": "Family emergencies",
  "romance-scam": "Wrong-number texts",
  "tech-support": "Virus & tech support warnings",
  "medicare-scam": "Medicare & health",
  "utility-scam": "Utility bills",
};

/** One paragraph about each category, for its library page. */
export const CATEGORY_INTROS: Record<string, string> = {
  "bank-impersonation":
    "Fake fraud alerts are the most reported scam text in the US. Scammers pretend to be your bank, then get you to share a code, call a fake number, or move money to \"protect\" it. Your real bank will never ask you to do any of those things.",
  "job-scam":
    "Fake job offers promise easy work for high pay. Then they ask for your Social Security number before any real interview, or send a check to \"buy equipment\" and ask for money back.",
  "delivery-scam":
    "Texts about a package that \"couldn't be delivered\" are sent to millions of people at random. USPS doesn't text you unless you asked it to with a tracking number.",
  "investment-scam":
    "Crypto \"mentors\" and investment groups show fake profits on fake platforms. Anyone you met online who wants to help you invest in crypto is running a scam.",
  "online-shopping":
    "Fake orders, fake refunds and fake prize surveys use the names of stores you trust. Check orders in the store's own app, never through a link or phone number in the message.",
  "account-takeover":
    "Sign-in codes and \"account locked\" warnings are used to take over your accounts. Real codes only arrive when you just tried to sign in, and you never read them to anyone.",
  "government-impersonation":
    "The IRS, Social Security and other agencies don't start contact by text or email to demand payment or threaten arrest. Messages that do are scams.",
  "toll-scam":
    "Unpaid-toll texts ask for a small amount to steal your card details. The FBI has received thousands of complaints about them. Check your balance on your toll agency's own website.",
  "payment-scam":
    "Zelle, PayPal and other payment apps move money instantly, and it's very hard to get back. Scammers send fake invoices and fake \"payment problem\" messages to get you to send money or call them.",
  "family-emergency":
    "A text from a \"new number\" claiming to be your child or grandchild, in trouble and needing money. Always call them back on the number you already have.",
  "romance-scam":
    "A friendly \"wrong number\" text can be the start of a months-long scam that ends in fake investments. It's not rude to ignore texts from strangers.",
  "tech-support":
    "Pop-ups and emails saying your computer has a virus want you to call \"support\". The caller then asks to control your computer and takes your money. Real companies don't contact you this way.",
  "medicare-scam":
    "Scammers offer \"new Medicare cards\" or benefits to get your Medicare number. Medicare won't call or text you to ask for it.",
  "utility-scam":
    "Threats to shut off your power \"within the hour\" unless you pay right away are scams. Utilities send written notices first and never demand gift cards or payment apps.",
};

export const categoryLabel = (c: string) => CATEGORY_LABELS[c] ?? c.replace(/-/g, " ");

/** Each red flag type with a one-line reminder of how to spot it. */
export const FLAG_TIPS: Record<string, { name: string; tip: string }> = {
  "lookalike-domain": { name: "Look-alike web addresses", tip: "Read addresses from the right. Extra words added to a brand name (like amazon-orders-support) are a trick." },
  "free-email": { name: "Free email accounts", tip: "Real companies and government offices email from their own domain, not a free account." },
  "spoofed-sender": { name: "Faked sender names", tip: "Sender names can be faked. Judge a message by what it asks you to do." },
  "unknown-number": { name: "Random phone numbers", tip: "Banks and delivery services text from short codes (5–6 digits), not random 10-digit numbers." },
  "generic-greeting": { name: "No name used", tip: "\"Dear Customer\" means they don't know who you are. Real companies use your name." },
  urgency: { name: "Deadlines that rush you", tip: "\"Within 24 hours\" or \"only 10 spots\" is there to stop you from thinking or checking." },
  threat: { name: "Threats", tip: "\"Your account will be closed\" is a pressure tactic. Check in the app instead." },
  "asks-for-secrets": { name: "Requests for your SSN or passwords", tip: "No real company asks for your password, PIN, one-time code or Social Security number by email or text." },
  "upfront-fee": { name: "Sending money first", tip: "Jobs, refunds and prizes never require you to send money to receive them." },
  "too-good-to-be-true": { name: "Too good to be true", tip: "Huge returns, high pay for easy work, \"guaranteed\" profit: all bait." },
  "link-mismatch": { name: "Links that lie", tip: "A link's text can say anything. Long-press or hover to see where it really goes." },
  "suspicious-link": { name: "Suspicious links", tip: "Don't sign in through a link in a message. Open the app or type the website yourself." },
  unexpected: { name: "Things you didn't ask for", tip: "An order you didn't place or a refund you weren't expecting is a warning sign by itself." },
  "personal-account": { name: "Payment to a person", tip: "Real organizations take payment into a company account, never a person's." },
  "off-platform": { name: "Moving you to WhatsApp", tip: "Scammers move you to private chats like WhatsApp or Telegram where they can pressure you one-on-one." },
  "authority-claim": { name: "Using big names", tip: "\"USPS\", \"IRS\" or \"SEC registered\" proves nothing. Check official sites yourself." },
  "vague-details": { name: "Vague details", tip: "No order number, no tracking number, no card ending: they don't actually know you." },
  callback: { name: "Pushing you to call", tip: "Never call a number from an unexpected message. Use the number on your card or the company's app." },
  "reply-trick": { name: "Asking you to reply", tip: "Replying confirms your number is active, and on iPhones it turns on links that were blocked for your safety." },
  "fake-check": { name: "Checks you must pass on", tip: "If someone sends you a check and asks for part back, the check will bounce and you'll owe the bank." },
  "no-verify": { name: "Stopping you from checking", tip: "\"Don't call\" or \"don't tell anyone\" exists to stop you from checking. Always check through a number you already have." },
  "remote-access": { name: "Asking to control your device", tip: "Never let someone who contacted you install an app or connect to your computer or phone. That's how they get into your bank account." },
  "gift-card": { name: "Paying with gift cards", tip: "Only scammers ask for payment in gift cards. Real bills, fines and fees are never paid with them." },
  "real-service-abuse": { name: "Scams sent through real services", tip: "Scammers can send invoices and requests through PayPal, Venmo and others, so the sender looks real. Judge what it asks you to do." },
};

export const flagTip = (type: string) => FLAG_TIPS[type] ?? { name: type.replace(/-/g, " "), tip: "" };
