type MaybeAuthError = { message?: string; code?: string; name?: string; status?: number } | null | undefined;

const NETWORK_MESSAGE = "Can't reach the server. Check your internet connection and try again.";

/** Turns a Supabase auth error into a short message that makes sense to the user. */
export function friendlyAuthError(error: MaybeAuthError): string {
  if (!error) return "Something went wrong. Please try again.";
  const message = error.message ?? "";

  if (error.name === "AuthRetryableFetchError" || /failed to fetch|network|fetch failed/i.test(message) || error.status === 0) {
    return NETWORK_MESSAGE;
  }

  switch (error.code) {
    case "invalid_credentials":
      return "Incorrect email or password.";
    case "email_not_confirmed":
      return "Please confirm your email address first. Check your inbox for the confirmation link.";
    case "user_already_exists":
    case "email_exists":
      return "An account with this email already exists. Try signing in instead.";
    case "weak_password":
      return "That password is too weak. Use at least 6 characters.";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Too many attempts. Please wait a moment and try again.";
    case "signup_disabled":
      return "New registrations are currently disabled.";
  }

  if (/invalid login credentials/i.test(message)) return "Incorrect email or password.";
  if (/email not confirmed/i.test(message)) return "Please confirm your email address first. Check your inbox for the confirmation link.";

  return message || "Something went wrong. Please try again.";
}

export { NETWORK_MESSAGE };
