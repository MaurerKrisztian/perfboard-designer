// What a signed-in user is asked before Perfboard Designer may email them (docs/accounts.md): one
// box for news (new features, tips and articles) and deals on parts, never ticked for them, never
// needed to sign in. The Account dialog shows it, and the question after signing in asks it once.
// The account keeps which `version` of the wording they answered, as proof of what they agreed to:
// change the wording and its version together, and say what's sent in the privacy policy too.
// Emails about the account or the site itself (a policy change, the service closing) need no consent.

export const EMAIL_CONSENT = {
  version: "news-v1",
  label: "Email me Perfboard Designer news",
  details: "New features, tips and articles, and deals on parts (discounts from electronics shops, some of which pay us a commission). A few emails a year, unsubscribe any time.",
} as const;
