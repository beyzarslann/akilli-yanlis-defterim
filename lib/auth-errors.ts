// Turns Supabase Auth error codes into Turkish messages for the forms.
// Codes: https://supabase.com/docs/guides/auth/debugging/error-codes
// Never show error.message itself: it is English and may leak details.
export function authErrorMessage(code: string | undefined): string {
  // TODO(Beyza): Add a case for each code we expect. Likely ones:
  //   sign-up: "user_already_exists", "weak_password", "email_address_invalid",
  //            "over_email_send_rate_limit", "signup_disabled"
  //   sign-in: "invalid_credentials", "over_request_rate_limit"
  // Decide how much to reveal: "Bu e-posta zaten kayıtlı" is helpful, but it
  // also tells anyone that this address has an account.
  switch (code) {
    default:
      return "Bir şeyler ters gitti. Lütfen tekrar dene.";
  }
}
