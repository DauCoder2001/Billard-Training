import { Suspense, useEffect } from 'react'
import { createHashRouter, Navigate, Outlet, RouterProvider } from 'react-router-dom'
import { DialogsProvider } from '@/ui/Dialogs'
import { AppShell } from './AppShell'
import { RouteError } from './ErrorView'
import { lazyChunk } from './lazyChunk'
import { useApp } from './store'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { LibraryPage } from '@/features/library/LibraryPage'
import { ShotDetailPage } from '@/features/library/ShotDetailPage'
import { SessionSummaryPage } from '@/features/training/SessionSummaryPage'
import { WorkoutsPage } from '@/features/workouts/WorkoutsPage'

// Builder und Training sind die groessten Teile und werden selten als
// Erstes geoeffnet: sie kommen als eigene Buendel nach, damit der Start
// auf einem alten Geraet leichter wird. Der Service Worker legt sie im
// Vorrat ab, offline bleibt also alles verfuegbar.
//
// lazyChunk statt lazy: nach einer Aktualisierung sind die alten Dateinamen
// weg, und ein einziges Neuladen holt die neuen (lazyChunk.ts).
const BuilderPage = lazyChunk(() =>
  import('@/features/builder/BuilderPage').then((m) => ({ default: m.BuilderPage })),
)
const TrainPage = lazyChunk(() =>
  import('@/features/training/TrainPage').then((m) => ({ default: m.TrainPage })),
)
const WorkoutRunPage = lazyChunk(() =>
  import('@/features/workouts/WorkoutRunPage').then((m) => ({ default: m.WorkoutRunPage })),
)
const SfaResultPage = lazyChunk(() =>
  import('@/features/workouts/SfaResultPage').then((m) => ({ default: m.SfaResultPage })),
)
// Die Importseite bringt den Entpacker fuer geteilte Links mit und wird nur
// ueber einen geteilten Link oder aus den Einstellungen geoeffnet.
const ImportPage = lazyChunk(() =>
  import('@/features/share/ImportPage').then((m) => ({ default: m.ImportPage })),
)
// Auswertung, Erfolge und Einstellungen braucht beim Start niemand: der erste
// Weg fuehrt zur Uebersicht oder in die Sammlung.
//
// Gemessen am Build (Befund 81): Das Hauptbuendel faellt von 549,82 auf
// 365,50 kB und damit unter die Warnschwelle von 500 kB, die der Build bis
// 0.21.7 bei jeder Auslieferung meldete. Beim Start geladen werden seither
// zwei Dateien - das Hauptbuendel und ein gemeinsames Stueck von 149,38 kB
// mit Zustand, Bootstrap und der Uebungssammlung -, zusammen 514,88 kB
// gegen 549,82, gepackt 163,33 gegen 174,96 kB.
const StatsPage = lazyChunk(() =>
  import('@/features/stats/StatsPage').then((m) => ({ default: m.StatsPage })),
)
const AchievementsPage = lazyChunk(() =>
  import('@/features/achievements/AchievementsPage').then((m) => ({
    default: m.AchievementsPage,
  })),
)
const SettingsPage = lazyChunk(() =>
  import('@/features/settings/SettingsPage').then((m) => ({ default: m.SettingsPage })),
)

/** Wartet auf die nachgeladenen Buendel; liegt ueber allen Seiten. */
function Laderahmen() {
  return (
    <Suspense
      fallback={
        <div className="page">
          <p className="muted">Wird geladen …</p>
        </div>
      }
    >
      <Outlet />
    </Suspense>
  )
}

// Ein Daten-Router, kein <HashRouter>: nur er kennt useBlocker, und nur
// damit laeuft die Zurueck-Taste in die Rueckfrage der Seite, statt still
// an ihr vorbei. Die Adressen bleiben dieselben.
/*
 * Die Routen stehen als eigenes Stueck da, damit eine Pruefung sie lesen
 * kann, ohne den ganzen Router zu bauen.
 */
export const routen = [
  {
    element: <Laderahmen />,
    // Ohne das zeigt der Router bei einem Fehler in einer Seite seine eigene
    // englische Entwickleransicht, nicht die Fehlerseite des Programms.
    errorElement: <RouteError />,
    children: [
      {
        element: <AppShell />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: 'library', element: <LibraryPage /> },
          { path: 'shot/:id', element: <ShotDetailPage /> },
          { path: 'workouts', element: <WorkoutsPage /> },
          { path: 'stats', element: <StatsPage /> },
          { path: 'achievements', element: <AchievementsPage /> },
          { path: 'settings', element: <SettingsPage /> },
          { path: 'import', element: <ImportPage /> },
          { path: 'session/:id', element: <SessionSummaryPage /> },
          { path: 'workout/:id/sfa', element: <SfaResultPage /> },
        ],
      },
      // Builder und Training laufen ohne Rahmen, um Platz zu haben.
      { path: 'builder', element: <BuilderPage /> },
      { path: 'builder/:id', element: <BuilderPage /> },
      { path: 'train/:id', element: <TrainPage /> },
      { path: 'workout/:id/run', element: <WorkoutRunPage /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]

const router = createHashRouter(routen)

export function App() {
  const ready = useApp((s) => s.ready)
  const error = useApp((s) => s.error)
  const load = useApp((s) => s.load)

  useEffect(() => {
    void load()
  }, [load])

  if (!ready) {
    return (
      <div className="page">
        <p className="muted">Daten werden geladen …</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="page">
        <h1>Start fehlgeschlagen</h1>
        <p className="muted">{error}</p>
        <p className="small muted">
          Häufigste Ursache: der Browser lässt im privaten Modus keine lokale Datenbank zu.
        </p>
      </div>
    )
  }

  return (
    <DialogsProvider>
      <RouterProvider router={router} />
    </DialogsProvider>
  )
}
