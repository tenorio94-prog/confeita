const ALLERGY_RULES: ReadonlyArray<{ regex: RegExp; label: string }> = [
  {
    regex: /(lactose|aplv|intolerancia a leite|sem leite|lacteo)/i,
    label: "ALERTA · SEM LACTOSE",
  },
  {
    regex: /(gluten|celiac)/i,
    label: "ALERTA · SEM GLÚTEN",
  },
  {
    regex: /(amendoim|castanha|nozes|avela|oleaginosa|amendoa)/i,
    label: "ALERTA · OLEAGINOSAS",
  },
  {
    regex: /(sem ovo|alergia a ovos?|intoleran[a-z]* a ovos?|alergico a ovos?|nao pode ovo)/i,
    label: "ALERTA · SEM OVO",
  },
  {
    regex: /(soja)/i,
    label: "ALERTA · SEM SOJA",
  },
  {
    regex: /(alergia|intoleran|restricao)/i,
    label: "ALERTA · RESTRIÇÃO ALIMENTAR",
  },
];

export interface AllergyDetection {
  label: string;
  matchedTerm: string;
}

/**
 * Detecta restrições alimentares e alergias nas observações da comanda.
 * Avalia regras específicas antes do fallback genérico, normalizando acentos.
 */
export function detectAllergyAlert(text: string): AllergyDetection | null {
  if (!text) return null;
  const normalized = text.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  for (const rule of ALLERGY_RULES) {
    const match = normalized.match(rule.regex);
    if (match) {
      return { label: rule.label, matchedTerm: match[0] };
    }
  }

  return null;
}
