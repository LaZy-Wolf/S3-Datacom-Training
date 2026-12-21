const USERNAME_PATTERN = /^[a-z0-9._]+$/i;
const BCRYPT_BYTE_LIMIT = 72;

export function validateSignIn({ username, password }) {
  const errors = {};
  if (!username.trim()) errors.username = "Enter your username";
  if (!password) errors.password = "Enter your password";
  return errors;
}

export function validateSignUp({ username, password }) {
  const errors = {};
  const trimmedUsername = username.trim();

  if (!trimmedUsername) {
    errors.username = "Choose a username";
  } else if (trimmedUsername.length < 3 || trimmedUsername.length > 30) {
    errors.username = "Username must be 3 to 30 characters";
  } else if (!USERNAME_PATTERN.test(trimmedUsername)) {
    errors.username = "Use only letters, numbers, dots and underscores";
  }

  if (!password) {
    errors.password = "Choose a password";
  } else if (password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  } else if (new TextEncoder().encode(password).length > BCRYPT_BYTE_LIMIT) {
    errors.password = "Password is too long";
  } else if (!/\p{L}/u.test(password) || !/\d/.test(password)) {
    errors.password = "Include at least one letter and one number";
  }

  return errors;
}
