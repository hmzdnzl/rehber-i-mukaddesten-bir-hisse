import { useState } from 'react'
import quranData from './quran_tr.json'
import { loadState, saveState, createInitialState, drawVerse, resetState } from './lib/versePool'
import VerseJar from './components/VerseJar'
import DrawnVerses from './components/DrawnVerses'

function App() {
  const [state, setState] = useState(() => {
    const yuklu = loadState()
    if (yuklu) return yuklu
    const ilkState = createInitialState(quranData)
    saveState(ilkState)
    return ilkState
  })

  const handleDraw = () => {
    const yeniState = drawVerse(state)
    setState(yeniState)
    saveState(yeniState)
  }

  const handleClear = () => {
    const yeniState = resetState(quranData)
    setState(yeniState)
    saveState(yeniState)
  }

  return (
    <div className="min-h-screen bg-orange-50 flex flex-col items-center justify-center gap-6 sm:gap-8 p-4 sm:p-8">
      <VerseJar
        guncelAyet={state.guncelAyet}
        havuzBosMu={Object.keys(state.havuz).length === 0}
        onDraw={handleDraw}
      />
      <DrawnVerses
        cikmisAyetler={state.cikmisAyetler}
        onClear={handleClear}
      />
    </div>
  )
}

export default App
