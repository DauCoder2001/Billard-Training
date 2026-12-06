/**
 * Pruefungen am Inhalt einer eingelesenen Sicherung.
 *
 * Reine Funktionen ueber den Inhalt der Datei - ohne IndexedDB, denn geprueft
 * wird, bevor irgendetwas geschrieben wird. Genau darauf kommt es an: was hier
 * durchginge, stuende hinterher dauerhaft in der Datenbank.
 */

import { describe, expect, it } from 'vitest'
import {
  restorePlayers,
  restoreSessions,
  restoreSettings,
  restoreShots,
  restoreWorkouts,
} from './restore'
import { PLAYER_COLORS } from './players'
import { DEFAULT_SETTINGS } from './settings'
import { DEFAULT_MARKINGS } from '@/domain/types'

describe('restoreShots', () => {
  it('laesst einen Stoss ohne Id weg', () => {
    // Eine erfundene Id passt zu keiner Einheit und zu keinem Workout mehr.
    expect(restoreShots([{ name: 'Ohne Id' }, 42, null])).toEqual([])
  })

  it('setzt einen beschaedigten Aufbau auf den Standard und behaelt die Id', () => {
    const [shot] = restoreShots([
      { id: 'a', name: 'Kaputt', balls: 'keine Liste', favorite: true, createdAt: 5, updatedAt: 7 },
    ])
    expect(shot.id).toBe('a')
    expect(shot.name).toBe('Kaputt')
    expect(shot.favorite).toBe(true)
    expect(shot.createdAt).toBe(5)
    expect(shot.updatedAt).toBe(7)
    // Ein Stoss ohne Baelle liesse sich nicht zeichnen und nicht ueben.
    expect(shot.balls.length).toBeGreaterThan(0)
    for (const ball of shot.balls) {
      expect(Number.isFinite(ball.x)).toBe(true)
      expect(Number.isFinite(ball.y)).toBe(true)
    }
  })
})

describe('restorePlayers', () => {
  it('nimmt nur bekannte Faehigkeiten mit einer echten Zahl', () => {
    const [player] = restorePlayers([
      {
        id: 'p1',
        name: 'Anna',
        skillRatings: { draw: 42, erfunden: 99, cut: 'viel', bank: 300 },
      },
    ])
    expect(player.skillRatings).toEqual({ draw: 42, bank: 100 })
  })

  it('ersetzt eine Farbe, die keine ist', () => {
    const [player] = restorePlayers([{ id: 'p1', color: 'rot; background: url(x)' }])
    expect(player.color).toBe(PLAYER_COLORS[0])
    expect(player.name).toBe('Spieler 1')
  })
})

describe('restoreSessions', () => {
  it('laesst eine Einheit ohne Stoss oder Spieler weg', () => {
    expect(restoreSessions([{ id: 's1', shotId: 'a' }, { id: 's2', playerId: 'p1' }])).toEqual([])
  })

  it('macht aus unlesbaren Versuchen eine leere Liste', () => {
    const [session] = restoreSessions([
      { id: 's1', shotId: 'a', playerId: 'p1', results: 'keine Liste', score: 9000 },
    ])
    expect(session.results).toEqual([])
    expect(session.score).toBe(100)
    expect(session.finishedAt).toBeNull()
  })

  it('begrenzt die Punkte eines Versuchs und haelt den Weissen auf dem Tisch', () => {
    const [session] = restoreSessions([
      {
        id: 's1',
        shotId: 'a',
        playerId: 'p1',
        results: [{ points: 1000, pocketed: 'ja', cueBallEnd: { x: 1e9, y: null } }],
      },
    ])
    expect(session.results[0].points).toBe(10)
    expect(session.results[0].pocketed).toBe(false)
    expect(session.results[0].cueBallEnd).toEqual({ x: 100, y: 25 })
  })

  it('behaelt Lauflaenge und geoeffneten Cluster (Befund 84)', () => {
    const [session] = restoreSessions([
      {
        id: 's1',
        shotId: 'a',
        playerId: 'p1',
        results: [{ balls: 7 }, { separated: false }, { balls: 'viele', separated: 'ja' }, {}],
      },
    ])
    const r = session.results
    expect(r[0].balls).toBe(7)
    expect(r[1].separated).toBe(false)
    // Unlesbar wird zu 0 Baellen; ein unlesbares separated bleibt weg und
    // gilt damit wie bisher als getrennt.
    expect(r[2].balls).toBe(0)
    expect('separated' in r[2]).toBe(false)
    expect('balls' in r[3] || 'separated' in r[3]).toBe(false)
  })

  it('behaelt die gezaehlten Treffer - die SFA-Wertung rechnet mit ihnen', () => {
    const [session] = restoreSessions([
      { id: 's1', shotId: 'a', playerId: 'p1', results: [{ hits: 3 }, { hits: 999 }, {}] },
    ])
    expect(session.results.map((r) => r.hits)).toEqual([3, 100, undefined])
    expect('hits' in session.results[2]).toBe(false)
  })
})

describe('restoreWorkouts', () => {
  it('laesst Eintraege ohne Stoss weg und begrenzt die Versuche', () => {
    const [workout] = restoreWorkouts([
      {
        id: 'w1',
        entries: [{ shotId: 'a', attempts: 5000 }, { attempts: 10 }, 'kaputt'],
      },
    ])
    expect(workout.entries).toEqual([{ shotId: 'a', attempts: 200 }])
    expect(workout.name).toBe('Workout')
  })
})

describe('Markierungen einer Sicherung', () => {
  it('nimmt jedes Haekchen einzeln und fuellt fehlende auf', () => {
    const settings = restoreSettings({
      markings: { guides: false, breakBox: true, grid: 'vielleicht' },
    })
    expect(settings.markings.guides).toBe(false)
    expect(settings.markings.breakBox).toBe(true)
    // Unlesbar und fehlend enden beide beim Standard.
    expect(settings.markings.grid).toBe(DEFAULT_MARKINGS.grid)
    expect(settings.markings.diamonds).toBe(DEFAULT_MARKINGS.diamonds)
  })

  it('kommt ohne den Abschnitt aus - aeltere Sicherungen kennen ihn nicht', () => {
    expect(restoreSettings({ snapStep: 6.25 }).markings).toEqual(DEFAULT_MARKINGS)
    expect(restoreSettings({ markings: 'alles' }).markings).toEqual(DEFAULT_MARKINGS)
  })
})

describe('restoreSettings', () => {
  it('faellt bei unlesbaren Werten auf den Standard zurueck', () => {
    const settings = restoreSettings({
      snapStep: 'drei',
      orientation: 'schräg',
      clothColor: 'rot',
      defaultThresholds: { developing: 'x' },
      activePlayerId: 17,
    })
    expect(settings.snapStep).toBe(DEFAULT_SETTINGS.snapStep)
    expect(settings.orientation).toBe(DEFAULT_SETTINGS.orientation)
    expect(settings.clothColor).toBe(DEFAULT_SETTINGS.clothColor)
    expect(settings.defaultThresholds).toEqual(DEFAULT_SETTINGS.defaultThresholds)
    expect(settings.activePlayerId).toBeNull()
    expect(settings.id).toBe('settings')
  })

  it('behaelt gueltige Werte', () => {
    const settings = restoreSettings({
      snapStep: 6.25,
      orientation: 'portrait',
      clothColor: '#1f6b52',
      seededVersion: 2,
    })
    expect(settings.snapStep).toBe(6.25)
    expect(settings.orientation).toBe('portrait')
    expect(settings.clothColor).toBe('#1f6b52')
    expect(settings.seededVersion).toBe(2)
  })

  /**
   * Die drei Versionszaehler sind der Grund, warum es diese Pruefung gibt.
   * Sie steuern Migrationen, die beim naechsten Start laufen - ein
   * vergessener Zaehler laesst eine Migration ein zweites Mal ueber Daten
   * gehen, die sie schon hinter sich haben.
   */
  it('nimmt alle drei Versionszaehler aus der Datei', () => {
    const settings = restoreSettings({
      seededVersion: 14,
      themeVersion: 1,
      speedScaleVersion: 2,
    })
    expect(settings.seededVersion).toBe(14)
    expect(settings.themeVersion).toBe(1)
    // Bis 0.21.4 stand hier 0, und migrateSpeedScale rechnete danach jedes
    // Tempo ein zweites Mal um (Befund 74).
    expect(settings.speedScaleVersion).toBe(2)
  })

  it('laesst die Tempo-Sperre bei einer alten Sicherung auf 0', () => {
    // Eine Sicherung von vor 0.19.2 kennt das Feld nicht. Dort soll die
    // Umrechnung laufen - deshalb ist 0 hier die richtige Antwort und nicht
    // nur ein Rueckfallwert.
    expect(restoreSettings({ seededVersion: 8 }).speedScaleVersion).toBe(0)
  })
})
