# Hadis Kavanozu — qwen3.5:9b için parçalı promptlar

Bu dosya, `hadis-kavanozu-prompt.md`'deki görevi küçük bir modelin (qwen3.5:9b) tek tek, hatasız yürütebileceği 5 bağımsız adıma böler. Her PROMPT bloğu **kendi başına yeterlidir** — qwen'e o bloğun tamamını (başlığı hariç) tek seferde yapıştır. Sırayla ilerle: 1 → 2 → 3 → 4 → 5. Her adımdan sonra üretilen dosyayı bana getir, kontrol edip hataları bulayım, sonra bir sonraki adıma geç.

En riskli adım **PROMPT 2**'dir (hadisPool.js) — mantık hatası orada olursa üstüne kurulan her şey bozuk olur. O yüzden 2'den sonra mutlaka durup bana kontrol ettir.

---

## PROMPT 1 — `src/data/kutubiSitte.js` dosyasını oluştur

```
Görevin: my-react-app/src/data/kutubiSitte.js dosyasını AŞAĞIDAKİ İÇERİKLE BİREBİR oluşturmak.
Hiçbir sayıyı değiştirme, hiçbir alan ekleme/çıkarma. Bu sayılar canlı API'den doğrulanmıştır, değiştirilemez.

Dosya içeriği:

export const KUTUB_I_SITTE = [
  { id: 'bukhari',  ad: 'Sahih-i Buhari',    edition: 'tur-bukhari',  toplam: 7563 },
  { id: 'muslim',   ad: 'Sahih-i Müslim',    edition: 'tur-muslim',   toplam: 7563 },
  { id: 'abudawud', ad: 'Sünen-i Ebu Davud', edition: 'tur-abudawud', toplam: 5274 },
  { id: 'tirmidhi', ad: 'Sünen-i Tirmizi',   edition: 'tur-tirmidhi', toplam: 3956 },
  { id: 'nasai',    ad: 'Sünen-i Nesai',     edition: 'tur-nasai',    toplam: 5758 },
  { id: 'ibnmajah', ad: 'Sünen-i İbn Mace',  edition: 'tur-ibnmajah', toplam: 4341 },
];

Sadece bu dosyayı oluştur. Başka hiçbir dosyaya dokunma.
```

---

## PROMPT 2 — `src/lib/hadisPool.js` dosyasını oluştur

```
Bağlam: React + Vite projesi. my-react-app/src/data/kutubiSitte.js dosyasında şu export var:

export const KUTUB_I_SITTE = [
  { id: 'bukhari',  ad: 'Sahih-i Buhari',    edition: 'tur-bukhari',  toplam: 7563 },
  { id: 'muslim',   ad: 'Sahih-i Müslim',    edition: 'tur-muslim',   toplam: 7563 },
  { id: 'abudawud', ad: 'Sünen-i Ebu Davud', edition: 'tur-abudawud', toplam: 5274 },
  { id: 'tirmidhi', ad: 'Sünen-i Tirmizi',   edition: 'tur-tirmidhi', toplam: 3956 },
  { id: 'nasai',    ad: 'Sünen-i Nesai',     edition: 'tur-nasai',    toplam: 5758 },
  { id: 'ibnmajah', ad: 'Sünen-i İbn Mace',  edition: 'tur-ibnmajah', toplam: 4341 },
];

Görevin: my-react-app/src/lib/hadisPool.js dosyasını AŞAĞIDAKİ KODU BİREBİR (değiştirmeden, kısaltmadan, "iyileştirmeden") yazmak. Bu kod zaten tasarlanmış ve doğrulanmıştır, senin işin sadece dosyaya aynen yazmak.

import { KUTUB_I_SITTE } from '../data/kutubiSitte';

const BASE_URL = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions';
const STORAGE_KEY = 'hadisKavanozu_state';

export function loadHadisState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function saveHadisState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function createInitialHadisState() {
  return { cikmisHadisler: [], guncelHadis: null };
}

export function resetHadisState() {
  return createInitialHadisState();
}

function kalanSayilar(state) {
  return KUTUB_I_SITTE.map(kitap => {
    const cikmisSayisi = state.cikmisHadisler.filter(h => h.kitapId === kitap.id).length;
    return { kitap, kalan: kitap.toplam - cikmisSayisi };
  });
}

function havuzBosMu(state) {
  return kalanSayilar(state).every(x => x.kalan <= 0);
}

function agirlikliKitapSec(kalanListesi) {
  const toplamKalan = kalanListesi.reduce((s, x) => s + x.kalan, 0);
  if (toplamKalan <= 0) return null;
  let r = Math.random() * toplamKalan;
  for (const item of kalanListesi) {
    if (item.kalan <= 0) continue;
    if (r < item.kalan) return item.kitap;
    r -= item.kalan;
  }
  return null;
}

function cikmisKeySeti(state) {
  return new Set(state.cikmisHadisler.map(h => `${h.kitapId}:${h.hadisNo}`));
}

async function hadisFetchEt(edition, hadisNo) {
  const minUrl = `${BASE_URL}/${edition}/${hadisNo}.min.json`;
  let res = await fetch(minUrl);
  if (!res.ok) {
    const fullUrl = `${BASE_URL}/${edition}/${hadisNo}.json`;
    res = await fetch(fullUrl);
  }
  if (!res.ok) return null;
  const data = await res.json();
  const hadis = data.hadiths && data.hadiths[0];
  return hadis || null;
}

export async function drawHadis(state) {
  const kalanListesi = kalanSayilar(state);
  if (havuzBosMu(state)) {
    return { ...state, error: 'empty' };
  }

  const secilenKitap = agirlikliKitapSec(kalanListesi);
  if (!secilenKitap) {
    return { ...state, error: 'empty' };
  }

  const cikmisKeyler = cikmisKeySeti(state);
  let hadisNo;
  do {
    hadisNo = Math.floor(Math.random() * secilenKitap.toplam) + 1;
  } while (cikmisKeyler.has(`${secilenKitap.id}:${hadisNo}`));

  const hadis = await hadisFetchEt(secilenKitap.edition, hadisNo);
  if (!hadis) {
    return { ...state, error: 'network' };
  }

  const key = `${secilenKitap.id}:${hadisNo}`;
  const guncelHadis = {
    key,
    kitapId: secilenKitap.id,
    kitapAdi: secilenKitap.ad,
    hadisNo,
    metin: hadis.text,
    grades: hadis.grades || [],
  };

  const yeniCikmisHadisler = [
    ...state.cikmisHadisler,
    { key, kitapId: secilenKitap.id, kitapAdi: secilenKitap.ad, hadisNo },
  ];

  return {
    cikmisHadisler: yeniCikmisHadisler,
    guncelHadis,
    error: null,
  };
}

Sadece bu dosyayı oluştur. Başka hiçbir dosyaya dokunma. Kodu aynen kopyala, mantığı değiştirme.
```

---

## PROMPT 3 — `src/components/HadisJar.jsx` dosyasını oluştur

```
Bağlam: Bu React projesinde zaten çalışan bir "VerseJar" bileşeni var, aynı görsel dili ve Tailwind class'larını birebir taklit eden bir "HadisJar" bileşeni istiyorum. Referans kod (my-react-app/src/components/VerseJar.jsx):

import 'react';

const VerseJar = ({ guncelAyet, havuzBosMu, onDraw }) => {
  return (
    <div className="flex flex-col items-center w-full max-w-md mx-auto px-4">
      {havuzBosMu && (
        <p className="mt-2 text-orange-700 text-sm">Kavanozda ayet kalmadı</p>
      )}
      {guncelAyet ? (
        <div
          key={guncelAyet.key}
          className="mt-4 w-full bg-orange-50 p-4 sm:p-6 shadow-md rounded-xl text-center animate-[ayetGiris_0.4s_ease-out]"
        >
          <h2 dir="rtl" className="font-arabic font-bold text-2xl sm:text-3xl leading-relaxed mb-2 wrap-break-word">{guncelAyet.arabic}</h2>
          <p className="wrap-break-word">{guncelAyet.translation}</p>
          <p className="text-sm text-orange-700 mt-2">{guncelAyet.sureName} {guncelAyet.ayetId}</p>
        </div>
      ) : (
        <div className="mt-4 w-full bg-orange-50 p-4 sm:p-6 shadow-md rounded-xl text-center">
          <h2 className="text-lg font-bold">Henüz ayet çekilmedi</h2>
        </div>
      )}
      <button
        disabled={havuzBosMu}
        onClick={onDraw}
        className="bg-orange-600 mt-4 hover:bg-orange-700 disabled:bg-orange-300 disabled:cursor-not-allowed text-white rounded p-4 w-full sm:w-auto transition-colors duration-200 active:scale-95"
      >
        Ayet Çek
      </button>
    </div>
  );
};

export default VerseJar;

Görevin: my-react-app/src/components/HadisJar.jsx dosyasını oluştur. Aynı layout, aynı Tailwind class'ları, aynı buton stili — ama renk paleti turuncu (orange-*) yerine YEŞİL (emerald-* veya green-*, sen seç, tutarlı kullan) olacak ki iki kavanoz yan yana durunca görsel olarak ayırt edilebilsin.

Props: (guncelHadis, havuzBosMu, loading, error, onDraw)
- guncelHadis şekli: { key, kitapId, kitapAdi, hadisNo, metin, grades }
- guncelHadis varsa: metin (hadis metni) büyükçe, altında "{kitapAdi}, No: {hadisNo}" küçük gri/yeşil yazı ile göster. Arapça metin YOK, sadece Türkçe metin var (guncelAyet'teki gibi dir="rtl" arabic alanı burada kullanılmayacak).
- guncelHadis yoksa: "Henüz hadis çekilmedi" göster (VerseJar'daki gibi).
- loading true ise: butonun içinde "Çekiliyor..." yazsın, buton disabled olsun.
- loading false ve error dolu ise (error === 'network' veya error === 'empty'):
  - error === 'network' ise: "Hadis çekilemedi, internet bağlantınızı kontrol edip tekrar deneyin." mesajı + "Tekrar Dene" butonu (onDraw'ı tekrar çağırır) göster.
  - error === 'empty' ise: "Kavanozda hadis kalmadı" mesajı göster (VerseJar'daki havuzBosMu mesajı gibi), ana buton disabled olsun.
- Ana buton metni: "Hadis Çek". disabled koşulu: loading || havuzBosMu.

Sadece bu dosyayı oluştur. Başka hiçbir dosyaya dokunma. VerseJar.jsx'i DEĞİŞTİRME.
```

---

## PROMPT 4 — `src/components/DrawnHadis.jsx` dosyasını oluştur

```
Bağlam: Bu React projesinde zaten çalışan bir "DrawnVerses" bileşeni var. Referans kod (my-react-app/src/components/DrawnVerses.jsx):

import  { useState } from 'react';

const DrawnVerses = ({ cikmisAyetler, onClear }) => {
  const [acikMi, setAcikMi] = useState(false);

  return (
    <div className="p-4 w-full max-w-md mx-auto">
      <button
        className="w-full flex gap-x-4 items-center justify-between text-lg font-bold mb-2 text-orange-900"
        onClick={() => setAcikMi(!acikMi)}
      >
        <span>Çıkmış Ayetler</span>
        <span className={`inline-block transition-transform duration-300 ${acikMi ? '-rotate-180' : ''}`}>▼</span>
      </button>
      <div
        className={`grid transition-all duration-300 ease-in-out ${acikMi ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
      >
        <div className="overflow-hidden">
          <div className="max-h-64 overflow-y-auto">
            {cikmisAyetler.length === 0 ? (
              <p className="text-sm text-orange-700">Henüz ayet çekilmedi</p>
            ) : (
              cikmisAyetler.map((ayet) => (
                <p key={ayet.key} className="mb-2 text-sm text-orange-800 wrap-break-word">✓{' '}
                  {ayet.sureName} {ayet.ayetId}: {ayet.translation.substring(0, ayet.translation.length)}
                </p>
              ))
            )}
          </div>
        </div>
      </div>
      <button
        className="bg-orange-100 hover:bg-orange-200 text-orange-900 p-2 mt-4 rounded w-full transition-colors duration-200"
        onClick={() => {
          if (window.confirm('Tüm çıkmış ayetler silinsin mi?')) onClear();
        }}
      >
        Çıkmış Ayetleri Temizle
      </button>
    </div>
  );
};

export default DrawnVerses;

Görevin: my-react-app/src/components/DrawnHadis.jsx dosyasını oluştur. Aynı layout, aynı davranış (açılır/kapanır liste, temizleme onayı), aynı Tailwind class yapısı ama emerald-*/green-* renk paletiyle (HadisJar.jsx ile tutarlı olacak şekilde, orange-900 -> emerald-900 gibi birebir karşılıklarını kullan).

ÖNEMLİ FARK: cikmisHadisler dizisindeki her eleman şu şekildedir: { key, kitapId, kitapAdi, hadisNo } — hadis metni YOK (localStorage şişmesin diye kasıtlı olarak saklanmıyor). Bu yüzden liste satırında ayetteki gibi "...: {çeviri metni}" gösteremezsin. Bunun yerine her satırda sadece şunu göster:
✓ {kitapAdi}, No: {hadisNo}

Props: (cikmisHadisler, onClear). Başlık "Çıkmış Ayetler" yerine "Çıkmış Hadisler" olacak. Boş liste mesajı "Henüz hadis çekilmedi". Temizleme butonu metni "Çıkmış Hadisleri Temizle", onay mesajı "Tüm çıkmış hadisler silinsin mi?".

Sadece bu dosyayı oluştur. Başka hiçbir dosyaya dokunma. DrawnVerses.jsx'i DEĞİŞTİRME.
```

---

## PROMPT 5 — `App.jsx` entegrasyonu

```
Bağlam: my-react-app/src/App.jsx dosyasının ŞU ANKİ tam içeriği:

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

Elimde ayrıca şu modüller/bileşenler zaten var (onları oluşturmana GEREK YOK, sadece import edip kullan):
- my-react-app/src/lib/hadisPool.js → export ediyor: loadHadisState, saveHadisState, createInitialHadisState, drawHadis (bu ASYNC, Promise<state> döner), resetHadisState
- my-react-app/src/components/HadisJar.jsx → props: (guncelHadis, havuzBosMu, loading, error, onDraw)
- my-react-app/src/components/DrawnHadis.jsx → props: (cikmisHadisler, onClear)

Görevin: App.jsx dosyasını GÜNCELLE. Mevcut ayet kavanozu kodunu (state, handleDraw, handleClear, VerseJar, DrawnVerses ile ilgili HER ŞEY) AYNEN KORU, TEK SATIR BİLE DEĞİŞTİRME. Sadece şunları EKLE:

1. Importlar: HadisJar, DrawnHadis, ve hadisPool.js'den loadHadisState, saveHadisState, createInitialHadisState, drawHadis, resetHadisState.

2. Yeni state'ler:
const [hadisState, setHadisState] = useState(() => {
  const yuklu = loadHadisState()
  if (yuklu) return yuklu
  const ilk = createInitialHadisState()
  saveHadisState(ilk)
  return ilk
})
const [hadisLoading, setHadisLoading] = useState(false)
const [hadisError, setHadisError] = useState(null)

3. Yeni handler'lar:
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

4. JSX'e ekleme: Mevcut return içindeki dış <div>'in İÇİNE, VerseJar+DrawnVerses'ten SONRA, aralarına görsel bir ayraç (ör. "border-t border-gray-300 w-full max-w-md my-4" class'lı bir <hr/> veya <div>) koyup ardından HadisJar ve DrawnHadis'i ekle:

<HadisJar
  guncelHadis={hadisState.guncelHadis}
  havuzBosMu={hadisState.cikmisHadisler ? undefined : undefined}
  loading={hadisLoading}
  error={hadisError}
  onDraw={handleHadisDraw}
/>
<DrawnHadis
  cikmisHadisler={hadisState.cikmisHadisler}
  onClear={handleHadisClear}
/>

NOT: havuzBosMu prop'unu doğru hesapla — hadisPool.js'de bunu hesaplayan bir fonksiyon export EDİLMEMİŞTİR, sen App.jsx içinde KUTUB_I_SITTE'yi import ederek (my-react-app/src/data/kutubiSitte.js) şu şekilde hesapla:

import { KUTUB_I_SITTE } from './data/kutubiSitte'
...
const hadisHavuzuBosMu = KUTUB_I_SITTE.every(kitap => {
  const cikmisSayisi = hadisState.cikmisHadisler.filter(h => h.kitapId === kitap.id).length
  return cikmisSayisi >= kitap.toplam
})

ve HadisJar'a havuzBosMu={hadisHavuzuBosMu} olarak geç.

Ayet kavanozunun görünümünü/davranışını ASLA bozma. Sadece App.jsx dosyasını değiştir.
```

---

## PROMPT 6 — `src/lib/hadisPool.js` içinde iki bug düzeltmesi

```
Bağlam: my-react-app/src/lib/hadisPool.js dosyasının ŞU ANKİ tam içeriği:

import { KUTUB_I_SITTE } from '../data/kutubiSitte';

const BASE_URL = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions';
const STORAGE_KEY = 'hadisKavanozu_state';

export function loadHadisState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function saveHadisState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function createInitialHadisState() {
  return { cikmisHadisler: [], guncelHadis: null };
}

export function resetHadisState() {
  return createInitialHadisState();
}

function kalanSayilar(state) {
  return KUTUB_I_SITTE.map(kitap => {
    const cikmisSayisi = state.cikmisHadisler.filter(h => h.kitapId === kitap.id).length;
    return { kitap, kalan: kitap.toplam - cikmisSayisi };
  });
}

function havuzBosMu(state) {
  return kalanSayilar(state).every(x => x.kalan <= 0);
}

function agirlikliKitapSec(kalanListesi) {
  const toplamKalan = kalanListesi.reduce((s, x) => s + x.kalan, 0);
  if (toplamKalan <= 0) return null;
  let r = Math.random() * toplamKalan;
  for (const item of kalanListesi) {
    if (item.kalan <= 0) continue;
    if (r < item.kalan) return item.kitap;
    r -= item.kalan;
  }
  return null;
}

function cikmisKeySeti(state) {
  return new Set(state.cikmisHadisler.map(h => `${h.kitapId}:${h.hadisNo}`));
}

async function hadisFetchEt(edition, hadisNo) {
  const minUrl = `${BASE_URL}/${edition}/${hadisNo}.min.json`;
  let res = await fetch(minUrl);
  if (!res.ok) {
    const fullUrl = `${BASE_URL}/${edition}/${hadisNo}.json`;
    res = await fetch(fullUrl);
  }
  if (!res.ok) return null;
  const data = await res.json();
  const hadis = data.hadiths && data.hadiths[0];
  return hadis || null;
}

export async function drawHadis(state) {
  const kalanListesi = kalanSayilar(state);
  if (havuzBosMu(state)) {
    return { ...state, error: 'empty' };
  }

  const secilenKitap = agirlikliKitapSec(kalanListesi);
  if (!secilenKitap) {
    return { ...state, error: 'empty' };
  }

  const cikmisKeyler = cikmisKeySeti(state);
  let hadisNo;
  do {
    hadisNo = Math.floor(Math.random() * secilenKitap.toplam) + 1;
  } while (cikmisKeyler.has(`${secilenKitap.id}:${hadisNo}`));

  const hadis = await hadisFetchEt(secilenKitap.edition, hadisNo);
  if (!hadis) {
    return { ...state, error: 'network' };
  }

  const key = `${secilenKitap.id}:${hadisNo}`;
  const guncelHadis = {
    key,
    kitapId: secilenKitap.id,
    kitapAdi: secilenKitap.ad,
    hadisNo,
    metin: hadis.text,
    grades: hadis.grades || [],
  };

  const yeniCikmisHadisler = [
    ...state.cikmisHadisler,
    { key, kitapId: secilenKitap.id, kitapAdi: secilenKitap.ad, hadisNo },
  ];

  return {
    cikmisHadisler: yeniCikmisHadisler,
    guncelHadis,
    error: null,
  };
}

Bu dosyada, canlı API verisini tarayarak tespit edilmiş İKİ gerçek veri sorunu var. Görevin bu ikisini düzeltmek:

SORUN 1 — Bazı hadis numaraları API'de BOŞ metinle dönüyor (hata değil, `res.ok` true, ama `hadiths[0].text` boş string "").
Bu özellikle Sünen-i Nesai'de (`tur-nasai` edisyonu) çok yaygın: 5758 numaradan sadece ~629 tanesinin gerçek metni var, geri kalan ~5100 numara boş dönüyor. Diğer kitaplarda da (Buhari, Müslim, Tirmizi, İbn Mace, Ebu Davud) düşük oranda (%0.1 - %6 arası) boş numaralar var.

Şu anki kod bunu YAKALAMIYOR: `hadisFetchEt` sadece `res.ok` kontrolü yapıyor, `text` alanının dolu olup olmadığına bakmıyor. Sonuç: kullanıcı "Hadis Çek"e bastığında Nesai seçilirse yaklaşık %89 ihtimalle ekranda SADECE kaynak satırı olan ("Sünen-i Nesai, No: 1234"), hadis metni tamamen BOŞ bir kart görüyor. Bu kullanıcıya hata olarak da gösterilmiyor çünkü fetch başarılı sayılıyor.

İSTENEN DAVRANIŞ: Boş (veya sadece boşluk karakterlerinden oluşan) `text` gelen bir hadis numarası KULLANILAMAZ sayılmalı — tıpkı ağ hatası gibi. ANCAK kullanıcıya hemen hata gösterme: `drawHadis` fonksiyonu, kullanılamaz bir numaraya denk geldiğinde SESSİZCE farklı bir kitap/numara ile YENİDEN denemeli (kullanıcı hiçbir şey fark etmeden). Bunu sağlarken SONSUZ DÖNGÜYE GİRME RİSKİNE karşı kesin bir üst sınır koy: en fazla 15 deneme yap (sabit bir sayaç/for döngüsü ile, koşula bağlı `while(true)` KULLANMA). 15 denemenin hepsi başarısız olursa (gerçek ağ hatası ya da hepsi boş metin çıkarsa) ancak o zaman `{ ...state, error: 'network' }` döndür. Denemeler sırasında `cikmisHadisler`'e HİÇBİR ŞEY eklenmemeli — sadece başarılı olan son deneme state'e yansımalı.

Not: `agirlikliKitapSec` ve numara üretme mantığını (mevcut `do/while` çakışma kontrolü dahil) OLDUĞU GİBİ koru, sadece bunları bir dış deneme döngüsünün içine al.

SORUN 2 — Sahih-i Buhari'deki bazı hadislerin `text` alanının SONUNA, hadisin kendisiyle alakasız, İbn Hacer el-Askalani'nin şerhinden (uzun akademik açıklama) bir bölüm eklenmiş. Bu bölüm her zaman tam olarak şu ifadeyle başlıyor: "Fethu'l-Bari Açıklaması" (örnek: "...Şeytan taşlamaya kadar bu şekilde hareket edin.\" Fethu'l-Bari Açıklaması: Sonra insanların...").  Bu durumda hadis metni gereğinden çok uzun oluyor (bazen 40.000+ karakter), oysa asıl hadis birkaç cümle.

İSTENEN DAVRANIŞ: Bir hadisin `text` alanı içinde tam olarak "Fethu'l-Bari Açıklaması" ifadesi geçiyorsa, `guncelHadis.metin`'e sadece bu ifadeden ÖNCEKİ kısmı koy (sondaki boşluk/tırnak karakterlerini temizle). Bu ifade yoksa metni olduğu gibi kullan.

ÇOK ÖNEMLİ UYARI: Bu kesme işlemini SADECE tam ifade "Fethu'l-Bari Açıklaması" için yap. Tek başına "Açıklaması" kelimesini arama/kesme noktası olarak KULLANMA — çünkü Müslim, Ebu Davud ve İbn Mace'de bu kelime hadisin İÇİNDE, zararsız bir dipnot referansı olarak geçiyor (örnek gerçek veri: "...Ahmed de tahric etmiştir. Açıklaması 2250 nolu Hadis'te..." veya "...Açıklaması için bk. 265 no'lu..."). Eğer sadece "Açıklaması" kelimesine göre kesersen, bu kitaplardaki GEÇERLİ hadis metinlerini cümlenin ortasında keserek bozmuş olursun. Bu bir tuzak senaryodur, dikkatli ol.

KISITLAR:
- Fonksiyon isimlerini, export edilen isimleri, dosyanın genel yapısını değiştirme.
- Sadece my-react-app/src/lib/hadisPool.js dosyasını değiştir. Başka hiçbir dosyaya dokunma.
- `loadHadisState`, `saveHadisState`, `createInitialHadisState`, `resetHadisState` fonksiyonlarına dokunmana gerek yok, aynı kalsınlar.
```

---

## Sana (Claude) hatırlatma — kontrol ederken bakılacaklar

Her adımdan sonra qwen'in çıktısını şuna göre kontrol et:
- **Prompt 1**: sayılar birebir doğru mu (7563/7563/5274/3956/5758/4341), başka alan eklenmiş mi.
- **Prompt 2**: `agirlikliKitapSec`'in `kalan <= 0` olan kitapları atladığından emin ol; `do/while` sonsuz döngüye girebilecek bir durum var mı (kitap tükenmişken seçilmiş olması gibi — normalde `kalanSayilar` doğruysa olmaz ama qwen kodu "sadeleştirmiş" olabilir); `hadithnumber` yerine yanlışlıkla `arabicnumber` kullanılmış mı.
- **Prompt 3/4**: prop isimleri hadisPool.js ve App.jsx ile birebir eşleşiyor mu (`guncelHadis`, `havuzBosMu`, `loading`, `error`, `onDraw`, `cikmisHadisler`, `onClear`); VerseJar/DrawnVerses'e yanlışlıkla dokunulmuş mu.
- **Prompt 5**: ayet kavanozu kodu satır satır aynı mı kaldı (diff al); `hadisHavuzuBosMu` hesaplaması doğru mu; loading sırasında çift tıklama koruması (`if (hadisLoading) return`) kalmış mı.
- **Prompt 6**: EN KRİTİK KONTROL — deneme sayacı gerçekten sabit bir üst sınırla mı sınırlı (for/sayaç), yoksa qwen `while(true)` gibi sınırsız bir döngü mü yazmış (sonsuz döngü riski); başarısız denemelerde `cikmisHadisler`'e yanlışlıkla ekleme yapılmış mı; "Açıklaması" kelimesine göre genel bir kesme yapılmış mı (YANLIŞ — sadece "Fethu'l-Bari Açıklaması" tam ifadesi olmalı) — bunu Müslim/Ebu Davud'tan bir örnek çekip test ederek doğrula; kesme string karşılaştırması `includes` ile mi yoksa yanlışlıkla regex ile mi yapılmış (regex ise özel karakter kaçışı `'` gibi sorun yaratabilir mi kontrol et).
