/** Slider presets inferred from classic Brinnenfiske quiz question text. */
export function sliderConfigForQuestion(questionText: string): {
  min: number;
  max: number;
  step: number;
  unit: string;
  decimals: number;
} | null {
  const text = questionText.toLowerCase();

  // Yatzy high score tip (not "vem får högst…")
  if (
    text.includes("yatzy") &&
    (text.includes("högsta poäng") || text.includes("högsta poang"))
  ) {
    return { min: 5, max: 374, step: 1, unit: "p", decimals: 0 };
  }

  // Fish weight tip in kg (not "vem får störst fisk")
  if (
    text.includes("kg") ||
    (text.includes("största fisken") && !text.trim().startsWith("vem "))
  ) {
    return { min: 0.1, max: 3.5, step: 0.1, unit: "kg", decimals: 1 };
  }

  return null;
}
