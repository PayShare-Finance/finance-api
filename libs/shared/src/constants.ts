// BullMQ's queues
export const BULL_MAIL_QUEUE: string = 'mail_queue';
export const BULL_MAIL_TEMPLATE_JOB: string = 'mail_template';
export const BULL_MAIL_CONCURRENCY: number = 3;

// Brevo's templates:
export const BREVO_RESET_PASSWORD_TEMPLATE: number = 1;

// Code's params definition:
export const CODE_VALIDITY: number = 10 * 60 * 1000;
export const CODE_LENGTH: number = 6;

// Reset Password's params:
export const NEW_PASSWORD_LENGTH: number = 12;
export const NEW_PASSWORD_VALID_CHARACTERS: string =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
export const PASSWORD_HISTORY_LENGTH: number = 5;

// Regex's patterns:
export const REGEX_PASSWORD: RegExp = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).{8,28}$/;

// Pagination's params:
export const DEFAULT_TAKE: number = 6;
