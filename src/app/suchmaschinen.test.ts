/**
 * Die App soll nicht in Suchmaschinen erscheinen (Uebergang, solange es keine
 * Anmeldung gibt).
 *
 * Zwei Dinge gehoeren zusammen: der noindex-Hinweis in index.html, und eine
 * robots.txt, die die Seite NICHT sperrt - sonst liest die Suchmaschine den
 * Hinweis nie und kann die blosse Adresse trotzdem aufnehmen.
 */

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const lies = (datei: string) => readFileSync(resolve(process.cwd(), datei), 'utf8')

describe('Suchmaschinen', () => {
  it('bekommen in index.html den Hinweis, die Seite nicht aufzunehmen', () => {
    expect(lies('index.html')).toMatch(/<meta name="robots" content="[^"]*noindex[^"]*"/)
  })

  it('duerfen die Seite lesen, damit sie den Hinweis ueberhaupt sehen', () => {
    const regeln = lies('public/robots.txt')
      .split('\n')
      .map((z) => z.trim())
      .filter((z) => z && !z.startsWith('#'))
    expect(regeln).not.toContain('Disallow: /')
  })
})
