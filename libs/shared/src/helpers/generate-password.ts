import {
  NEW_PASSWORD_LENGTH,
  NEW_PASSWORD_VALID_CHARACTERS,
} from '../constants';

export function generatePassword(): string {
  const buffer: Uint8Array = new Uint8Array(NEW_PASSWORD_LENGTH);

  const array = crypto.getRandomValues(buffer);

  let password: string = '';

  for (let i = 0; i < NEW_PASSWORD_LENGTH; i++) {
    password += NEW_PASSWORD_VALID_CHARACTERS.charAt(
      array[i] % NEW_PASSWORD_VALID_CHARACTERS.length,
    );
  }

  return password;
}
