import { useState } from 'react'
import quranData from './quran_tr.json'
import { loadState, saveState, createInitialState, drawVerse, resetState } from './lib/versePool'
import VerseJar from './components/VerseJar'
import DrawnVerses from './components/DrawnVerses'
import { loadHadisState, saveHadisState, createInitialHadisState, drawHadis, resetHadisState } from './lib/hadisPool'
import HadisJar from './components/HadisJar'
import DrawnHadis from './components/DrawnHadis'
import { KUTUB_I_SITTE } from './data/kutubiSitte'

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

  const [hadisState, setHadisState] = useState(() => {
    const yuklu = loadHadisState()
    if (yuklu) return yuklu
    const ilk = createInitialHadisState()
    saveHadisState(ilk)
    return ilk
  })
  const [hadisLoading, setHadisLoading] = useState(false)
  const [hadisError, setHadisError] = useState(null)

  const handleHadisDraw = async () => {
    if (hadisLoading) return
    setHadisLoading(true)
    setHadisError(null)
    const sonuc = await drawHadis(hadisState)
    setHadisLoading(false)
    if (sonuc.error) {
      setHadisError(sonuc.error)
      return
    }
    setHadisState(sonuc)
    saveHadisState(sonuc)
  }

  const handleHadisClear = () => {
    const yeni = resetHadisState()
    setHadisState(yeni)
    saveHadisState(yeni)
    setHadisError(null)
  }

  const hadisHavuzuBosMu = KUTUB_I_SITTE.every(kitap => {
    const cikmisSayisi = hadisState.cikmisHadisler.filter(h => h.kitapId === kitap.id).length
    return cikmisSayisi >= kitap.toplam
  })

  return (
    <div className="min-h-screen bg-orange-50 flex flex-col items-center justify-center gap-6 sm:gap-8 p-4 sm:p-8">
      <div className="w-full max-w-3xl mx-auto bg-amber-50 border border-amber-200 rounded-xl p-3 sm:p-4 text-center">
        <p className="text-xs sm:text-sm text-amber-800 text-center">
          Not: Kur'an-ı Kerim ayetleri; rehberlik, hatırlatma, öğüt alma, öğrenme ve tefekkür
          etme amacıyla okunmalı, ayetlerden feyz ve ibret alınmalıdır. Kur'an ayetlerinden
          tefeül yapılması; rastgele seçilen bir ayetin kişinin özel durumuna yönelik bir işaret,
          cevap veya yönlendirme olarak değerlendirilmesi uygun değildir. Zira ayetlerin doğru
          anlaşılması, bağlamı ve bütünü içerisinde değerlendirilmesine bağlıdır. Ayrıca Kur'an-ı
          Kerim'de rahmet ve müjdenin yanı sıra uyarı, azap ve sorumluluk bildiren ayetler de
          bulunmaktadır. Bu uygulamadaki ayet seçimi, Kur'an'dan okumaya, öğrenmeye ve tefekkür
          etmeye vesile olmak amacıyla sunulmuştur. </p> <p className="mt-2 text-amber-800 font-bold text-sm"> Tefeül amacıyla kullanmak isteyenler
          Hadis-i Şerif kısmını tercih edebilirler.
        </p>
      </div>
      <div className="w-full flex flex-col lg:flex-row items-start justify-center gap-6 sm:gap-8">
        <div className="flex flex-col items-center w-full">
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
        <div className="flex flex-col items-center w-full">
          <HadisJar
            guncelHadis={hadisState.guncelHadis}
            havuzBosMu={hadisHavuzuBosMu}
            loading={hadisLoading}
            error={hadisError}
            onDraw={handleHadisDraw}
          />
          <DrawnHadis
            cikmisHadisler={hadisState.cikmisHadisler}
            onClear={handleHadisClear}
          />
        </div>
      </div>
    </div>
  )
}

export default App
