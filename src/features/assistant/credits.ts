// The AI service counts in billionths of a US dollar. The editor shows credits instead, 10 to the
// dollar: only how amounts are shown and typed here, never what is sent.
const CREDIT = 1e8;
const HUNDREDTH = CREDIT / 100;

const text = (hundredths: number) => (hundredths / 100).toLocaleString("en", {maximumFractionDigits: 2});
// What is left rounds down and what is gone rounds up, so together they make the limit.
const left = (nano: number) => text(Math.floor(Math.max(0, nano) / HUNDREDTH));
const gone = (nano: number) => text(Math.ceil(nano / HUNDREDTH));

export const creditsToNano = (credits: string) => Math.round(Number(credits) * CREDIT);

interface Usage {limitNano: number; costNano: number; heldNano: number}
// What a new message may still use.
export const remainingNano = ({limitNano, costNano, heldNano}: Usage) => Math.max(0, limitNano - costNano - heldNano);

// The service holds a reply's highest possible cost until it knows the real one. Counting that as spent
// would make the credits drop while a reply is written and rise again after it, so it's only in the details.
export function creditSummary(usage: Usage, now = new Date()) {
  const unspent = usage.limitNano - usage.costNano;
  const reset = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1))
    .toLocaleDateString("en", {month: "long", day: "numeric", timeZone: "UTC"});
  return {
    left: `${left(unspent)} of ${left(usage.limitNano)} credits left`,
    details: `${gone(usage.costNano)} used this month` +
      (usage.heldNano > 0 ? `, ${gone(usage.heldNano)} of the rest reserved until the final cost of a reply is known` : "") +
      `. Resets ${reset} (UTC).`,
    blocked: remainingNano(usage) > 0 ? undefined
      : unspent > 0 ? "Your remaining credits are reserved for an unfinished reply." : "No credits left this month.",
  };
}
