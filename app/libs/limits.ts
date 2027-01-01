/** Keeps a message, even in multi-byte scripts, inside Pusher's 10 KB event limit. */
export const MAX_MESSAGE_LENGTH = 2000;

export const MESSAGE_PAGE_SIZE = 50;

export const EDIT_TIME_LIMIT = 5 * 60 * 1000;

/** How often someone who is typing tells the others, and when the dots go away. */
export const TYPING_INTERVAL = 3000;
export const TYPING_TIMEOUT = 5000;
