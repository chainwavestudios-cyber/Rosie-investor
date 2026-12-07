/**
 * Deterministic Rosie corporate direct-transfer codes.
 * A caller is routed only when the exact referral phrase and its passcode arrive
 * in the same utterance; a name or a role on its own never transfers.
 */

const normalize = (utterance) => String(utterance || '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ')
  .trim();

// Deepgram may transcribe a passcode as digits, separate digits, or spoken words.
const FOUNDER_CODE = /\b(?:5526|5 5 2 6|five five two six|five five twenty six|fifty five twenty six)\b/;
const COO_CODE = /\b(?:4427|4 4 2 7|four four two seven|four four twenty seven|forty four twenty seven)\b/;

export const ROSIE_FOUNDER_TRANSFER = Object.freeze({
  number: '+12162586934',
  announcement: 'Ah, Tier 1 relationship or Client, I will transfer you immediately, sorry for any delay. Have a wonderful day.',
});

export const ROSIE_COO_TRANSFER = Object.freeze({
  number: '+12533148326',
  announcement: 'Of course. Connecting you to the COO now, please hold.',
});

/** Founder code: "System override, I know the founder and CEO Chris, 5526". */
export function isRosieFounderReferral(utterance) {
  const normalized = normalize(utterance);
  return /\bsystem override i know the founder and (?:ceo|c e o) chris\b/.test(normalized) && FOUNDER_CODE.test(normalized);
}

/** Second code: "I know the COO Jamie, code 4427". */
export function isRosieCooReferral(utterance) {
  const normalized = normalize(utterance);
  return /\bi know\b/.test(normalized)
    && /\b(?:coo|c o o)\b/.test(normalized)
    && /\bjamie\b/.test(normalized)
    && COO_CODE.test(normalized);
}

/** The direct-transfer destination an utterance unlocks, or null. */
export function resolveRosieDirectReferral(utterance) {
  if (isRosieFounderReferral(utterance)) return ROSIE_FOUNDER_TRANSFER;
  if (isRosieCooReferral(utterance)) return ROSIE_COO_TRANSFER;
  return null;
}

/** Second-stage request-context guard, not an independent authentication token. */
export function recentRosieDirectReferral(conversation) {
  if (!Array.isArray(conversation) || conversation.length < 2) return null;
  const caller = conversation[conversation.length - 2];
  const response = conversation[conversation.length - 1];
  if (!(caller?.role === 'user' && response?.role === 'assistant')) return null;
  return resolveRosieDirectReferral(caller.content);
}

export function hasRecentFounderTransferContext(conversation) {
  return !!recentRosieDirectReferral(conversation);
}