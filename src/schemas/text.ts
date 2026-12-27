/** False for text that would look empty: only spaces, control characters, or invisible characters. */
export const hasText = (text: string) => /[^\s\p{Cc}\p{Default_Ignorable_Code_Point}]/u.test(text);
