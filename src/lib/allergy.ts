const ALLERGY_REGEX =
  /lactose|glúten|gluten|amendoim|castanha|nozes|ovo|aplv|soja|alergia|intolerân/i;

export interface AllergyDetection {
  label: string;
  matchedTerm: string;
}

/**
 * Detecta restrições alimentares e alergias nas observações da comanda.
 * Retorna o rótulo para a fita vermelha fixa de alerta.
 */
export function detectAllergyAlert(text: string): AllergyDetection | null {
  if (!text) return null;
  const match = text.match(ALLERGY_REGEX);
  if (!match) return null;

  const term = match[0].toLowerCase();
  if (term.includes("lactose")) {
    return { label: "ALERTA · SEM LACTOSE", matchedTerm: match[0] };
  }
  if (term.includes("aplv")) {
    return { label: "ALERTA · APLV", matchedTerm: match[0] };
  }
  if (term.includes("glúten") || term.includes("gluten")) {
    return { label: "ALERTA · SEM GLÚTEN", matchedTerm: match[0] };
  }
  if (term.includes("amendoim")) {
    return { label: "ALERTA · ALERGIA A AMENDOIM", matchedTerm: match[0] };
  }
  if (term.includes("castanha") || term.includes("nozes")) {
    return { label: "ALERTA · SEM OLEAGINOSAS", matchedTerm: match[0] };
  }
  if (term === "ovo") {
    return { label: "ALERTA · SEM OVO", matchedTerm: match[0] };
  }
  if (term === "soja") {
    return { label: "ALERTA · SEM SOJA", matchedTerm: match[0] };
  }
  return { label: "ALERTA · RESTRIÇÃO ALIMENTAR", matchedTerm: match[0] };
}
