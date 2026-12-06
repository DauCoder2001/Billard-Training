/**
 * Der Baukasten: Speichern macht eine mitgelieferte Uebung zu deiner.
 *
 * Gewacht wird ueber die Befunde 47 und 51. Beide haengen an einer einzigen
 * Marke: builtIn. Wer eine mitgelieferte Uebung speichert, uebernimmt sie -
 * ab da geht die Aktualisierung der Sammlung daran vorbei (bootstrap.ts), und
 * ab da darf sie geloescht werden. Vorher nicht, denn die Stossseite bot das
 * nie an und die naechste Aktualisierung holte den Stoss ohnehin zurueck.
 */

import { beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useApp } from '@/app/store'
import { db } from '@/data/db'
import { DEFAULT_SETTINGS } from '@/data/repositories/settings'
import { createShot } from '@/domain/shot'
import { DEFAULT_MARKINGS } from '@/domain/types'
import { frischeDatenbank, zeige } from '@/test/zeige'
import { BuilderPage } from './BuilderPage'
import { useBuilder } from './store'

const ORT = { pfad: '/builder/s1', muster: '/builder/:id' }

beforeEach(async () => {
  await frischeDatenbank()
  useApp.setState({ settings: { ...DEFAULT_SETTINGS }, ready: true, error: null })
})

describe('Baukasten an einem mitgelieferten Stoss', () => {
  it('bietet kein Loeschen an, Duplizieren aber schon', async () => {
    await db.shots.add({ ...createShot({ id: 's1', name: 'Bandenball' }), builtIn: true })

    zeige(<BuilderPage />, ORT)

    expect(await screen.findByRole('button', { name: 'Duplizieren' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Übung löschen' })).toBeNull()
  })

  it('uebernimmt ihn beim Speichern und gibt das Loeschen frei', async () => {
    await db.shots.add({ ...createShot({ id: 's1', name: 'Bandenball' }), builtIn: true })
    zeige(<BuilderPage />, ORT)
    await screen.findByRole('button', { name: 'Duplizieren' })

    await userEvent.click(screen.getByRole('button', { name: 'Speichern' }))

    expect(await screen.findByRole('button', { name: 'Übung löschen' })).toBeTruthy()
    const gespeichert = await db.shots.get('s1')
    expect(gespeichert?.builtIn).toBe(false)
    expect(gespeichert?.name).toBe('Bandenball')
  })
})

describe('Hilfslinien und Raster', () => {
  const ebene = (name: string) => document.querySelector(`[data-ebene="${name}"]`)

  it('zeigt die Hilfslinien, die Hilfen zum Bauen aber erst auf Wunsch', async () => {
    await db.shots.add(createShot({ id: 's1', name: 'Meine Übung' }))
    zeige(<BuilderPage />, ORT)
    await screen.findByRole('button', { name: 'Hilfslinien' })

    expect(ebene('hilfslinien')).toBeTruthy()
    expect(ebene('breakbox')).toBeNull()
    expect(ebene('dreieck')).toBeNull()
    expect(ebene('raster')).toBeNull()
  })

  it('zeichnet Anstossfeld und Dreieck, sobald die Einstellung es sagt', async () => {
    useApp.setState({
      settings: {
        ...DEFAULT_SETTINGS,
        markings: { ...DEFAULT_MARKINGS, breakBox: true, rackOutline: true },
      },
    })
    await db.shots.add(createShot({ id: 's1', name: 'Meine Übung' }))
    zeige(<BuilderPage />, ORT)
    await screen.findByRole('button', { name: 'Hilfslinien' })

    expect(ebene('breakbox')).toBeTruthy()
    expect(ebene('dreieck')).toBeTruthy()
  })

  it('merkt sich, was in der Werkzeugleiste umgelegt wird', async () => {
    await db.shots.add(createShot({ id: 's1', name: 'Meine Übung' }))
    zeige(<BuilderPage />, ORT)

    await userEvent.click(await screen.findByRole('button', { name: 'Hilfslinien' }))
    await waitFor(() => expect(ebene('hilfslinien')).toBeNull())
    await userEvent.click(screen.getByRole('button', { name: 'Raster' }))
    await waitFor(() => expect(ebene('raster')).toBeTruthy())

    // Die Leiste schaltet dieselbe Einstellung wie die Einstellungsseite -
    // und die steht danach auch in der Datenbank.
    expect(useApp.getState().settings.markings.guides).toBe(false)
    expect(useApp.getState().settings.markings.grid).toBe(true)
    const gespeichert = await db.settings.get('settings')
    expect(gespeichert?.markings.guides).toBe(false)
    expect(gespeichert?.markings.grid).toBe(true)

    // Das Einrasten haengt an einer eigenen Einstellung und bleibt, wie es war.
    expect(useApp.getState().settings.snapToGrid).toBe(DEFAULT_SETTINGS.snapToGrid)
  })
})

describe('Aufbauen mit einem Griff', () => {
  const objektbaelle = () => useBuilder.getState().shot.balls.filter((b) => b.kind === 'object')

  it('stellt mit "Rack 8" das volle Dreieck auf und nimmt es wieder zurueck', async () => {
    await db.shots.add(createShot({ id: 's1', name: 'Meine Übung' }))
    zeige(<BuilderPage />, ORT)

    await userEvent.click(await screen.findByRole('button', { name: 'Rack 8' }))

    expect(objektbaelle()).toHaveLength(15)
    // Der Weisse bleibt stehen, der Aufbau ersetzt nur die Objektbaelle.
    expect(useBuilder.getState().shot.balls.filter((b) => b.kind === 'cue')).toHaveLength(1)

    await userEvent.click(screen.getByTitle('Rückgängig'))
    expect(objektbaelle()).toHaveLength(1)
  })

  it('stellt mit "Rack 9" neun Kugeln auf', async () => {
    await db.shots.add(createShot({ id: 's1', name: 'Meine Übung' }))
    zeige(<BuilderPage />, ORT)

    await userEvent.click(await screen.findByRole('button', { name: 'Rack 9' }))

    expect(objektbaelle()).toHaveLength(9)
  })

  it('verteilt die Objektbaelle mit "Mischen" neu, ohne sie zu vertauschen', async () => {
    await db.shots.add(createShot({ id: 's1', name: 'Meine Übung' }))
    zeige(<BuilderPage />, ORT)
    await screen.findByRole('button', { name: 'Mischen' })
    const vorher = objektbaelle()[0]

    await userEvent.click(screen.getByRole('button', { name: 'Mischen' }))

    const nachher = objektbaelle()[0]
    expect(nachher.id).toBe(vorher.id)
    expect(nachher.number).toBe(vorher.number)
    expect(nachher.x !== vorher.x || nachher.y !== vorher.y).toBe(true)
  })

  it('sperrt "Mischen" sichtbar, solange es keine Objektbaelle gibt', async () => {
    const ohne = createShot({ id: 's1', name: 'Meine Übung' })
    await db.shots.add({ ...ohne, balls: ohne.balls.filter((b) => b.kind === 'cue') })
    zeige(<BuilderPage />, ORT)

    const knopf = (await screen.findByRole('button', { name: 'Mischen' })) as HTMLButtonElement
    expect(knopf.disabled).toBe(true)
    expect(knopf.title).toBe('Diese Übung hat keine Objektkugeln')
  })
})

describe('Baukasten an einem eigenen Stoss', () => {
  it('loescht ihn nach Rueckfrage und fuehrt zurueck zu den Stoessen', async () => {
    await db.shots.add(createShot({ id: 's1', name: 'Meine Übung' }))
    const { adresse } = zeige(<BuilderPage />, ORT)

    await userEvent.click(await screen.findByRole('button', { name: 'Übung löschen' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Löschen' }))

    expect(await db.shots.count()).toBe(0)
    expect(adresse()).toBe('/library')
  })

  it('laesst ihn stehen, wenn die Rueckfrage abgebrochen wird', async () => {
    await db.shots.add(createShot({ id: 's1', name: 'Meine Übung' }))
    zeige(<BuilderPage />, ORT)

    await userEvent.click(await screen.findByRole('button', { name: 'Übung löschen' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Abbrechen' }))

    expect(await db.shots.count()).toBe(1)
  })
})

describe('Die Angaben unter dem Tischbild', () => {
  it('klappen zu und wieder auf, und der Knopf sagt jeweils, was er tut', async () => {
    await db.shots.add(createShot({ id: 's1', name: 'Meine Übung' }))
    zeige(<BuilderPage />, ORT)

    // Offen beim Betreten: der Reiter "Bewertung" ist da, der Knopf bietet
    // das Ausblenden an.
    const zuKlappen = await screen.findByRole('button', { name: 'Angaben ausblenden ▾' })
    expect(screen.getByRole('button', { name: 'Bewertung' })).toBeTruthy()
    // aria-expanded sagt Vorleseprogrammen, ob der Bereich offen ist.
    expect(zuKlappen.getAttribute('aria-expanded')).toBe('true')

    await userEvent.click(zuKlappen)

    expect(screen.queryByRole('button', { name: 'Bewertung' })).toBeNull()
    const aufKlappen = screen.getByRole('button', { name: 'Angaben einblenden ▴' })
    expect(aufKlappen.getAttribute('aria-expanded')).toBe('false')

    await userEvent.click(aufKlappen)

    expect(screen.getByRole('button', { name: 'Bewertung' })).toBeTruthy()
    expect(
      screen.getByRole('button', { name: 'Angaben ausblenden ▾' }).getAttribute('aria-expanded'),
    ).toBe('true')
  })
})

describe('Die Sperrzone im Baukasten', () => {
  it('zeigt Radius und Entfernen, sobald der Stoss eine hat', async () => {
    const basis = createShot({ id: 's1', name: 'Meine Übung' })
    await db.shots.add({
      ...basis,
      scoring: { ...basis.scoring, avoidZone: { x: 20, y: 20, r: 6 } },
    })
    zeige(<BuilderPage />, ORT)
    // Die Regeln stehen im Reiter "Bewertung" der Angaben.
    await userEvent.click(await screen.findByRole('button', { name: 'Bewertung' }))

    expect(screen.getByText(/Radius der Sperrzone 6.0 Zoll/)).toBeTruthy()
    expect(document.querySelector('[data-ebene="sperrzone"]')).toBeTruthy()

    await userEvent.click(screen.getByRole('button', { name: 'Sperrzone entfernen' }))

    expect(document.querySelector('[data-ebene="sperrzone"]')).toBeNull()
    expect(useBuilder.getState().shot.scoring.avoidZone).toBeUndefined()
  })

  it('bietet das Werkzeug an und erklaert die Regel, solange keine da ist', async () => {
    await db.shots.add(createShot({ id: 's1', name: 'Meine Übung' }))
    zeige(<BuilderPage />, ORT)

    expect(await screen.findByRole('button', { name: 'Sperrzone' })).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: 'Bewertung' }))
    expect(screen.getByText(/kostet den ganzen Versuch/)).toBeTruthy()
    expect(document.querySelector('[data-ebene="sperrzone"]')).toBeNull()
  })
})

describe('Entfernen mit der Entf-Taste', () => {
  /*
   * Bis 0.21.2 nahm die Taste nur Baelle und Wege; Ziel- und Sperrzone
   * gingen allein ueber die Knoepfe unter "Bewertung" weg. Jetzt gilt
   * ueberall dasselbe: antippen, dann Entf.
   */
  const mitZonen = async () => {
    const basis = createShot({ id: 's1', name: 'Meine Übung' })
    await db.shots.add({
      ...basis,
      scoring: {
        ...basis.scoring,
        targetZone: { x: 75, y: 12.5, r: 6 },
        avoidZone: { x: 20, y: 20, r: 6 },
      },
    })
    zeige(<BuilderPage />, ORT)
    await screen.findByRole('button', { name: 'Speichern' })
  }

  it('nimmt die Zielzone weg, nachdem sie angetippt wurde', async () => {
    await mitZonen()
    const griff = document.querySelector('[data-griff="zielzone"]')
    expect(griff).toBeTruthy()

    fireEvent.pointerDown(griff as Element)
    expect(useBuilder.getState().selectedZone).toBe('target')

    await userEvent.keyboard('{Delete}')

    expect(useBuilder.getState().shot.scoring.targetZone).toBeNull()
    expect(useBuilder.getState().shot.scoring.avoidZone).toBeTruthy()
  })

  it('nimmt die Sperrzone weg, nachdem sie angetippt wurde', async () => {
    await mitZonen()
    fireEvent.pointerDown(document.querySelector('[data-griff="sperrzone"]') as Element)
    expect(useBuilder.getState().selectedZone).toBe('avoid')

    await userEvent.keyboard('{Delete}')

    expect(useBuilder.getState().shot.scoring.avoidZone).toBeUndefined()
    expect(document.querySelector('[data-ebene="sperrzone"]')).toBeNull()
    expect(useBuilder.getState().shot.scoring.targetZone).toBeTruthy()
  })

  it('laesst die Zonen in Ruhe, solange nichts gewaehlt ist', async () => {
    await mitZonen()
    expect(useBuilder.getState().selectedZone).toBeNull()

    await userEvent.keyboard('{Delete}')

    expect(useBuilder.getState().shot.scoring.targetZone).toBeTruthy()
    expect(useBuilder.getState().shot.scoring.avoidZone).toBeTruthy()
  })

  it('gibt das Werkzeug "Entfernen" frei, sobald eine Zone gewaehlt ist', async () => {
    await mitZonen()
    const knopf = screen.getByRole('button', { name: 'Entfernen' })
    expect(knopf.hasAttribute('disabled')).toBe(true)

    fireEvent.pointerDown(document.querySelector('[data-griff="zielzone"]') as Element)

    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: 'Entfernen' }).hasAttribute('disabled'),
      ).toBe(false),
    )
    await userEvent.click(screen.getByRole('button', { name: 'Entfernen' }))
    expect(useBuilder.getState().shot.scoring.targetZone).toBeNull()
  })
})

/**
 * Die Stufe im Baukasten.
 *
 * Sie ist absichtlich ohne Vorgabewert: eine geratene Stufe waere schlechter
 * als gar keine, denn die Stufe sagt etwas ueber das Thema der Uebung aus -
 * und das kennt nur, wer sie baut.
 */
describe('Die Stufe im Baukasten', () => {
  it('steht auf "Keine Stufe", solange keine gewaehlt ist', async () => {
    await db.shots.add(createShot({ id: 's1', name: 'Meine Übung' }))
    zeige(<BuilderPage />, ORT)

    const feld = (await screen.findByLabelText('Stufe')) as HTMLSelectElement
    expect(feld.value).toBe('')
  })

  it('speichert die gewaehlte Stufe an der Uebung', async () => {
    await db.shots.add(createShot({ id: 's1', name: 'Meine Übung' }))
    zeige(<BuilderPage />, ORT)

    await userEvent.selectOptions(await screen.findByLabelText('Stufe'), 'C')
    await userEvent.click(screen.getByRole('button', { name: 'Speichern' }))

    await waitFor(async () => expect((await db.shots.get('s1'))?.level).toBe('C'))
  })

  it('nimmt die Stufe wieder weg, ohne ein leeres Feld zu hinterlassen', async () => {
    // Das Feld muss verschwinden, nicht leer dastehen: der Filter "Ohne
    // Stufe" fragt nach seinem Fehlen.
    await db.shots.add({ ...createShot({ id: 's1', name: 'Meine Übung' }), level: 'B' })
    zeige(<BuilderPage />, ORT)

    const feld = (await screen.findByLabelText('Stufe')) as HTMLSelectElement
    expect(feld.value).toBe('B')

    await userEvent.selectOptions(feld, '')
    await userEvent.click(screen.getByRole('button', { name: 'Speichern' }))

    await waitFor(async () => expect((await db.shots.get('s1'))?.level).toBeUndefined())
  })
})

/**
 * Die Machbarkeitshinweise.
 *
 * Geprueft wird hier nur, dass sie am richtigen Ort auftauchen und wieder
 * verschwinden - was sie melden, steht in domain/feasibility.test.ts. Der
 * Ort ist eine Entscheidung: ausserhalb des klappbaren Angabenbereichs, denn
 * der Nutzer schiebt die Baelle mit eingeklappten Angaben.
 */
describe('Hinweise zum Aufbau', () => {
  /** Ein Aufbau, bei dem der Weisse im Objektball steckt. */
  async function uebungMitFehler(): Promise<void> {
    const basis = createShot({ id: 's1', name: 'Meine Übung' })
    await db.shots.add({
      ...basis,
      balls: [
        { id: 'cue', kind: 'cue', x: 40, y: 25 },
        { id: 'obj', kind: 'object', number: 1, x: 41, y: 25, order: 1 },
      ],
    })
  }

  it('zeigt den Streifen nur, wenn es etwas zu sagen gibt', async () => {
    await db.shots.add(createShot({ id: 's1', name: 'Meine Übung' }))
    zeige(<BuilderPage />, ORT)

    await screen.findByRole('button', { name: 'Speichern' })
    // Keine Entwarnung in einem leeren Kasten: der Streifen fehlt einfach.
    expect(screen.queryByLabelText('Hinweise zum Aufbau')).toBeNull()
  })

  it('meldet zwei Baelle, die ineinander liegen', async () => {
    await uebungMitFehler()
    zeige(<BuilderPage />, ORT)

    expect(await screen.findByText('Die Weiße und Kugel 1 liegen ineinander.')).toBeTruthy()
  })

  it('bleibt stehen, wenn die Angaben eingeklappt werden', async () => {
    // Der eigentliche Grund fuer den Ort: wer die Angaben ausblendet, um am
    // Tischbild zu arbeiten, soll den Hinweis weiter sehen.
    await uebungMitFehler()
    zeige(<BuilderPage />, ORT)

    await userEvent.click(await screen.findByRole('button', { name: 'Angaben ausblenden ▾' }))

    expect(screen.queryByRole('button', { name: 'Bewertung' })).toBeNull()
    expect(screen.getByText('Die Weiße und Kugel 1 liegen ineinander.')).toBeTruthy()
  })
})

/**
 * Der Reihen-Generator im Baukasten.
 *
 * Geprueft wird, dass der Dialog zeigt, was er anlegen wird, und dass er
 * beim Anlegen genau das in die Sammlung schreibt. Die Rechnung dahinter
 * steht in domain/series.test.ts.
 */
describe('Reihe erzeugen', () => {
  it('zeigt die Reihe in der Vorschau, bevor etwas angelegt wird', async () => {
    await db.shots.add(createShot({ id: 's1', name: 'Mein Schnitt' }))
    zeige(<BuilderPage />, ORT)

    await userEvent.click(await screen.findByRole('button', { name: 'Reihe erzeugen' }))

    // Vier Übungen sind der Vorschlag beim Öffnen.
    expect(await screen.findByLabelText('Anzahl Übungen: 4')).toBeTruthy()
    expect(screen.getByRole('button', { name: '4 Übungen anlegen' })).toBeTruthy()
    // Noch ist nichts angelegt: die eine Übung von vorhin.
    expect(await db.shots.count()).toBe(1)
  })

  it('legt die Reihe an und fuehrt in die Sammlung', async () => {
    await db.shots.add(createShot({ id: 's1', name: 'Mein Schnitt' }))
    zeige(<BuilderPage />, ORT)

    await userEvent.click(await screen.findByRole('button', { name: 'Reihe erzeugen' }))
    await userEvent.click(await screen.findByRole('button', { name: '4 Übungen anlegen' }))

    await waitFor(async () => expect(await db.shots.count()).toBe(5))
    const namen = (await db.shots.toArray()).map((s) => s.name).sort()
    expect(namen).toContain('Mein Schnitt')
    expect(namen.filter((n) => n.startsWith('Mein Schnitt ('))).toHaveLength(4)
  })

  it('sagt beim Kick, warum es keine Reihe gibt', async () => {
    // Ein eigener Weg fuer den Weissen wandert beim Verschieben nicht mit.
    const basis = createShot({ id: 's1', name: 'Mein Kick' })
    await db.shots.add({
      ...basis,
      paths: [
        {
          id: 'p',
          ballId: basis.balls[0].id,
          role: 'cue',
          segments: [{ to: { x: 50, y: 0 }, rail: true }, { to: { x: 62.5, y: 25 } }],
        },
      ],
    })
    zeige(<BuilderPage />, ORT)

    await userEvent.click(await screen.findByRole('button', { name: 'Reihe erzeugen' }))

    expect(await screen.findByText(/Kick oder Karambolage/)).toBeTruthy()
    expect(screen.queryByRole('button', { name: /anlegen/ })).toBeNull()
  })
})

describe('Eine neue Uebung', () => {
  /*
   * Seit 0.21.0 faengt sie auf leerem Tisch an. Vorher lagen Weisser und
   * Objektball in Standardlage da und eine Zielzone dazu; wer etwas
   * anderes bauen wollte, raeumte erst auf.
   */
  it('faengt auf leerem Tisch an', async () => {
    zeige(<BuilderPage />, { pfad: '/builder', muster: '/builder' })
    await screen.findByRole('button', { name: 'Speichern' })

    const shot = useBuilder.getState().shot
    expect(shot.balls).toEqual([])
    expect(shot.paths).toEqual([])
    expect(shot.scoring.targetZone).toBeNull()
    expect(document.querySelector('[data-ebene="baelle"]')).toBeTruthy()
    expect(document.querySelectorAll('[data-ebene="baelle"] circle')).toHaveLength(0)
  })

  it('und eine vorhandene Uebung zeigt ihre Baelle weiter', async () => {
    // Die Gegenprobe: Sonst koennte die Zaehlung oben auch dann null
    // ergeben, wenn die Baelle in einer anderen Ebene steckten.
    await db.shots.add(createShot({ id: 's1', name: 'Meine Übung' }))
    zeige(<BuilderPage />, ORT)
    await screen.findByRole('button', { name: 'Speichern' })

    expect(
      document.querySelectorAll('[data-ebene="baelle"] circle').length,
    ).toBeGreaterThan(0)
  })
})

describe('Zuruecksetzen im Baukasten', () => {
  /*
   * Seit 0.21.4 raeumt es den Tisch leer - derselbe Ausgangszustand, mit
   * dem seit 0.21.0 auch eine neue Uebung anfaengt. Bis 0.21.3 legte es
   * stattdessen Weissen und Objektball in Standardlage zurueck und liess
   * die Sperrzone stehen.
   */
  const vollerTisch = async () => {
    const basis = createShot({ id: 's1', name: 'Meine Übung', description: 'Kurz erklärt' })
    await db.shots.add({
      ...basis,
      target: { pocketId: 'tl', cheat: 0.5 },
      scoring: {
        ...basis.scoring,
        targetZone: { x: 75, y: 12.5, r: 6 },
        avoidZone: { x: 20, y: 20, r: 6 },
      },
      paths: [
        {
          id: 'p1',
          ballId: basis.balls[0].id,
          role: 'cue',
          segments: [{ to: { x: 60, y: 25 } }],
        },
      ],
    })
    zeige(<BuilderPage />, ORT)
    await userEvent.click(await screen.findByRole('button', { name: 'Zurücksetzen' }))
  }

  /** Der zweite Knopf dieses Namens steht im Dialog. */
  const imDialog = async (name: string) => {
    const knoepfe = await screen.findAllByRole('button', { name })
    await userEvent.click(knoepfe[knoepfe.length - 1])
  }

  it('nimmt Baelle, Wege und beide Zonen weg', async () => {
    await vollerTisch()
    await imDialog('Zurücksetzen')

    const shot = useBuilder.getState().shot
    expect(shot.balls).toEqual([])
    expect(shot.paths).toEqual([])
    expect(shot.scoring.targetZone).toBeNull()
    expect(shot.scoring.avoidZone).toBeUndefined()
    expect(shot.target).toEqual({ pocketId: 'br', cheat: 0 })
  })

  it('laesst stehen, was nicht auf dem Tisch liegt', async () => {
    await vollerTisch()
    await imDialog('Zurücksetzen')

    const shot = useBuilder.getState().shot
    expect(shot.name).toBe('Meine Übung')
    expect(shot.description).toBe('Kurz erklärt')
    expect(shot.scoring.mode).toBe('pocket+position')
    expect(shot.scoring.thresholds).toEqual(createShot().scoring.thresholds)
  })

  it('ruehrt nichts an, wenn die Rueckfrage abgebrochen wird', async () => {
    await vollerTisch()
    await imDialog('Abbrechen')

    const shot = useBuilder.getState().shot
    expect(shot.balls.length).toBe(2)
    expect(shot.paths.length).toBe(1)
    expect(shot.scoring.avoidZone).toBeTruthy()
  })
})

/**
 * Die Ballleiste unter dem Tischbild (0.22.0).
 *
 * Geprueft wird, was man sieht: dass die Leiste da ist, dass sie den
 * liegenden Ball vom fehlenden unterscheidet und dass ein Tippen den
 * liegenden auswaehlt. Was dahinter entschieden wird, prueft store.test.ts.
 */
describe('Die Ballleiste', () => {
  it('zeigt den Weissen und alle fuenfzehn Nummern', async () => {
    await db.shots.add(createShot({ id: 's1', balls: [] }))
    zeige(<BuilderPage />, ORT)

    expect(await screen.findByRole('button', { name: 'Weiße legen' })).toBeTruthy()
    for (const n of [1, 8, 9, 15]) {
      expect(screen.getByRole('button', { name: `Kugel ${n} legen` })).toBeTruthy()
    }
    expect(screen.queryByRole('button', { name: 'Kugel 16 legen' })).toBeNull()
  })

  it('sagt zu jedem Ball, ob er liegt oder gelegt wird', async () => {
    await db.shots.add(
      createShot({
        id: 's1',
        balls: [{ id: 'b3', kind: 'object', number: 3, order: 1, x: 50, y: 25 }],
      }),
    )
    zeige(<BuilderPage />, ORT)

    const drei = await screen.findByRole('button', { name: 'Kugel 3 auswählen' })
    expect(drei.getAttribute('title')).toContain('liegt')
    const vier = screen.getByRole('button', { name: 'Kugel 4 legen' })
    expect(vier.getAttribute('title')).toContain('aufs Tuch')
  })

  it('waehlt einen liegenden Ball aus und gibt damit das Entfernen frei', async () => {
    await db.shots.add(
      createShot({
        id: 's1',
        balls: [{ id: 'b7', kind: 'object', number: 7, order: 1, x: 50, y: 25 }],
      }),
    )
    zeige(<BuilderPage />, ORT)
    const entfernen = await screen.findByRole('button', { name: 'Entfernen' })
    expect((entfernen as HTMLButtonElement).disabled).toBe(true)

    await userEvent.click(screen.getByRole('button', { name: 'Kugel 7 auswählen' }))

    expect(useBuilder.getState().selectedBallId).toBe('b7')
    expect(
      screen.getByRole('button', { name: 'Kugel 7 auswählen' }).getAttribute('aria-pressed'),
    ).toBe('true')
    await waitFor(() =>
      expect((screen.getByRole('button', { name: 'Entfernen' }) as HTMLButtonElement).disabled).toBe(
        false,
      ),
    )
  })

  it('merkt sich einen fehlenden Ball fuer den naechsten Tipp aufs Tuch', async () => {
    await db.shots.add(createShot({ id: 's1', balls: [] }))
    zeige(<BuilderPage />, ORT)

    await userEvent.click(await screen.findByRole('button', { name: 'Kugel 11 legen' }))

    expect(useBuilder.getState().pendingNumber).toBe(11)
    expect(useBuilder.getState().mode).toBe('addObject')
    expect(
      screen.getByRole('button', { name: 'Kugel 11 legen' }).getAttribute('aria-pressed'),
    ).toBe('true')
  })
})
