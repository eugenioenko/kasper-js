export const descriptor = Object.getOwnPropertyDescriptor;

export function isDigit(code: number): boolean {
  return code >= 48 && code <= 57;
}

// ASCII letters, dollar sign and underscore are valid identifier starts.
export function isAlpha(code: number): boolean {
  return (code >= 97 && code <= 122) || (code >= 65 && code <= 90) || code === 36 || code === 95;
}

export function isAlphaNumeric(code: number): boolean {
  return isAlpha(code) || isDigit(code);
}
