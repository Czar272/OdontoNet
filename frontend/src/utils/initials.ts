/** Iniciales de un nombre, sin títulos como «Dr.» o «Dra.». */
export function initialsOf(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((word) => word && !/^dr(a)?\.?$/i.test(word));
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return picked.map((word) => word.charAt(0).toUpperCase()).join("");
}
