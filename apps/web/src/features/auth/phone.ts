export type PhoneParseResult =
  { readonly kind: 'valid'; readonly e164: string } | { readonly kind: 'invalid'; readonly message: string };

const NIGERIA_CODE = '234';
const E164 = /^\+[1-9]\d{7,14}$/;

/**
 * Turns what people type into an international number. Nigerian numbers can be
 * typed the local way ("0803 123 4567"); anything else needs its country code.
 */
export const parsePhoneNumber = (input: string): PhoneParseResult => {
  const compact = input.replace(/[\s\-().]/g, '');
  if (!compact) return { kind: 'invalid', message: 'Enter your phone number.' };

  let candidate = compact;
  if (candidate.startsWith('00')) candidate = `+${candidate.slice(2)}`;
  else if (/^0\d{10}$/.test(candidate)) candidate = `+${NIGERIA_CODE}${candidate.slice(1)}`;
  else if (candidate.startsWith(NIGERIA_CODE)) candidate = `+${candidate}`;

  if (!E164.test(candidate)) {
    return {
      kind: 'invalid',
      message: 'That number doesn’t look right. Try 0803 123 4567 or +234 803 123 4567.',
    };
  }
  return { kind: 'valid', e164: candidate };
};

/** "+2348031234567" → "+234 803 123 4567" for display. Other countries are shown as stored. */
export const formatPhoneNumber = (e164: string): string => {
  const nigerian = /^\+234(\d{3})(\d{3})(\d{4})$/.exec(e164);
  return nigerian ? `+234 ${nigerian[1]} ${nigerian[2]} ${nigerian[3]}` : e164;
};

export const OTP_LENGTH = 6;
export const isCompleteCode = (code: string): boolean => new RegExp(`^\\d{${OTP_LENGTH}}$`).test(code);
