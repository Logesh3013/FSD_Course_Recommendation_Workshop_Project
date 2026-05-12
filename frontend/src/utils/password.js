/**
 * At least 8 chars, one letter, one number, one special character.
 * Returns null if valid, otherwise an error message.
 */
export function validatePasswordRules(password) {
  if (typeof password !== "string" || password.length < 8) {
    return "Use at least 8 characters.";
  }
  if (!/[a-zA-Z]/.test(password)) {
    return "Include at least one letter.";
  }
  if (!/\d/.test(password)) {
    return "Include at least one number.";
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return "Include at least one special character (e.g. !@#$%).";
  }
  return null;
}
