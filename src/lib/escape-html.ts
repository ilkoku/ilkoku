const escapes: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

/** Üyenin yazdığı metni HTML içine koymadan önce zararsız hale getirir. */
export const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (character) => escapes[character]);
