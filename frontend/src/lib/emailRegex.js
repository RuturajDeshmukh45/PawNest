// Stricter than a bare .email() check: requires a real-looking domain with
// at least one dot and an alphabetic TLD (2+ letters), so things like
// "user@1234" or "user@asdf" (no TLD) are rejected, while "user@gmail.com"
// or "user@clinic.co.in" are accepted.
export const STRICT_EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;
