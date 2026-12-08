/**
 * Pentru textul formatat venit de la server (care poate include date scrise de clienți):
 * rămân doar tag-urile simple, fără atribute; orice alt "<" devine text.
 */
export const sanitizeRichText = (html: string): string =>
  (html || "").replace(/<(?!\/?(?:b|strong|i|em|u|s|code|pre)>)/gi, "&lt;");
