export type ParseResult =
  { readonly kind: 'valid'; readonly value: string } | { readonly kind: 'invalid'; readonly message: string };

/** Loose on purpose: the code we email is the real check. This only catches typos. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const parseEmail = (input: string): ParseResult => {
  const email = input.trim().toLowerCase();
  if (!email) return { kind: 'invalid', message: 'Enter your email address.' };
  if (!EMAIL.test(email)) {
    return { kind: 'invalid', message: 'That email doesn’t look right. Check it and try again.' };
  }
  return { kind: 'valid', value: email };
};

export const USERNAME_MIN = 3;
export const USERNAME_MAX = 20;
const USERNAME = new RegExp(`^[a-z0-9_]{${USERNAME_MIN},${USERNAME_MAX}}$`);

/** Same rule as hunch.set_username: lowercase letters, numbers and underscores. A leading @ is dropped. */
export const parseUsername = (input: string): ParseResult => {
  const username = input.trim().replace(/^@/, '').toLowerCase();
  if (!username) return { kind: 'invalid', message: 'Pick a username.' };
  if (username.length < USERNAME_MIN || username.length > USERNAME_MAX) {
    return { kind: 'invalid', message: `Use ${USERNAME_MIN} to ${USERNAME_MAX} characters.` };
  }
  if (!USERNAME.test(username)) {
    return { kind: 'invalid', message: 'Use only letters, numbers and underscores.' };
  }
  return { kind: 'valid', value: username };
};

export const OTP_LENGTH = 6;
export const isCompleteCode = (code: string): boolean => new RegExp(`^\\d{${OTP_LENGTH}}$`).test(code);
