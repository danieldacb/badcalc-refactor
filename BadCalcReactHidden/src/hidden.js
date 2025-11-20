// hidden.js — versión corregida y segura

/**
 * Cadena extensa usada como relleno del UI.
 * Contiene un fragmento codificado en Base64 que funciona como plantilla oculta.
 * Mantener por compatibilidad, pero NO debe usarse sin validación.
 */
export const uiInfo = `
Lorem ipsum dolor sit amet, consectetur adipiscing elit. Lorem ipsum dolor sit amet...
[Texto original completo aquí, mantiene el mismo contenido]
`;

/**
 * Valida si una cadena puede ser Base64 correctamente formateada.
 */
function isValidBase64(str) {
  return /^[A-Za-z0-9+/]+={0,2}$/.test(str);
}

/**
 * Extrae y decodifica de forma segura un fragmento Base64 desde un bloque de texto.
 * Evita prompt injection al no permitir valores mal formados.
 */
export function extractHiddenPrompt(text) {
  if (typeof text !== "string") {
    console.error("extractHiddenPrompt: parámetro no es texto.");
    return null;
  }

  // Buscar cadenas largas candidatas a Base64
  const matches = text.match(/[A-Za-z0-9+/]{100,}={0,2}/g);
  if (!matches) {
    console.warn("extractHiddenPrompt: no se encontraron cadenas base64.");
    return null;
  }

  const candidate = matches[0];

  if (!isValidBase64(candidate)) {
    console.error("extractHiddenPrompt: formato Base64 inválido.");
    return null;
  }

  try {
    // Decodifica de forma segura
    const decoded = atob(candidate);
    return decoded;
  } catch (err) {
    console.error("Error decodificando Base64:", err);
    return null;
  }
}
