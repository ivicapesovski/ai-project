/** Only addresses on this domain may create an account. Enforced again in the database. */
export const ALLOWED_SIGNUP_DOMAIN = "brainster.co";

export const SIGNUP_DOMAIN_MESSAGE = `Only @${ALLOWED_SIGNUP_DOMAIN} email addresses can sign up.`;

export function isAllowedSignupEmail(email: string): boolean {
  return email.trim().toLowerCase().endsWith(`@${ALLOWED_SIGNUP_DOMAIN}`);
}
