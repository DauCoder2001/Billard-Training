/** Textwerkzeuge der Oberflaeche. */

/**
 * Zahl und Hauptwort in der passenden Zahlform: "1 Versuch", "3 Versuche".
 *
 * Deutsch kennt nur Einzahl bei genau eins; die Null bekommt die Mehrzahl
 * ("0 Versuche"). Beide Formen stehen ausgeschrieben am Aufrufort, damit
 * die Meldung dort vollstaendig zu lesen ist.
 */
export function plural(n: number, einer: string, mehrere: string): string {
  return `${n} ${n === 1 ? einer : mehrere}`
}

/**
 * Wie viel gespielt wird oder wurde: "20 Versuche", "3 Durchgänge" oder
 * beides, mit " · " verbunden.
 *
 * Bei einer zaehlenden Uebung ist ein Versuch ein ganzer Durchgang; die
 * beiden Zahlen werden deshalb getrennt gefuehrt und nur genannt, wenn es
 * sie gibt. Sind beide null, steht "0 Versuche" da.
 */
export function umfang(versuche: number, durchgaenge: number): string {
  const teile = [
    versuche > 0 || durchgaenge === 0 ? plural(versuche, 'Versuch', 'Versuche') : '',
    durchgaenge > 0 ? plural(durchgaenge, 'Durchgang', 'Durchgänge') : '',
  ]
  return teile.filter(Boolean).join(' · ')
}

/**
 * Eine Zahl mit fester Zahl Nachkommastellen und deutschem Komma: "2,0".
 *
 * Feste Stellen, damit untereinander stehende Zahlen gleich lang sind -
 * "3,0" und "2,5" neben "2" sieht nach zwei verschiedenen Einheiten aus.
 */
export function dezimal(n: number, stellen = 1): string {
  return n.toLocaleString('de-DE', {
    minimumFractionDigits: stellen,
    maximumFractionDigits: stellen,
  })
}

/**
 * Ein Zielwert der SFA-Wertung: eine Nachkommastelle, zwei, wenn eine nicht
 * reicht. "3,33" aus dem Buch waere mit einer Stelle "3,3" - ein anderer
 * Wert als der, auf den die Prozente gerechnet sind.
 */
export function zielwert(n: number): string {
  return dezimal(n, zielStellen(n))
}

/**
 * Wie viele Nachkommastellen ein Zielwert braucht: eine oder zwei. Der
 * Schnitt daneben bekommt dieselbe Zahl, sonst stuende "3,3 / 3,33" da.
 */
export function zielStellen(n: number): number {
  return Math.abs(n * 10 - Math.round(n * 10)) < 1e-9 ? 1 : 2
}

/**
 * Ein Prozentwert, der nicht umbricht: "100 %" mit geschuetztem
 * Leerzeichen zwischen Zahl und Zeichen.
 *
 * Mit gewoehnlichem Leerzeichen landet das Prozentzeichen am Zeilenende
 * allein in der naechsten Zeile - in einer schmalen Spalte passiert das
 * schnell.
 */
export function prozent(n: number | string, stellen = 0): string {
  return `${typeof n === 'number' ? dezimal(n, stellen) : n}\u00A0%`
}

/**
 * Schreibweise mit ae/oe/ue/ss, wie sie bis Oktober 2026 in der Oberflaeche
 * stand. Die Migration der mitgelieferten Stoesse vergleicht damit, ob ein
 * gespeicherter Text noch der alte ist oder vom Nutzer geaendert wurde.
 */
export function transliterate(text: string): string {
  return text
    .replace(/Ä/g, 'Ae')
    .replace(/Ö/g, 'Oe')
    .replace(/Ü/g, 'Ue')
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
}
