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

// Kullanıcının internette aratıp bulabilmesi için, API'nin iç sıra numarası
// (hadisNo) yerine klasik/matbu kaynaklarda (sunnah.com, hadis kitapları vb.)
// kullanılan geleneksel numarayı üretir. Örn. "1961.07" -> "1961g".
function klasikNoFormatla(arabicnumber) {
  if (arabicnumber === undefined || arabicnumber === null) return null;
  const str = String(arabicnumber);
  const [tamKisim, ekKisim] = str.split('.');
  if (!ekKisim) return tamKisim;
  const ek = parseInt(ekKisim, 10);
  if (!ek || ek < 1 || ek > 26) return tamKisim;
  return `${tamKisim}${String.fromCharCode(96 + ek)}`;
}

function referansFormatla(reference) {
  if (!reference || reference.book === undefined || reference.hadith === undefined) return null;
  return `Kitap ${reference.book}, Hadis ${reference.hadith}`;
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

  const cikmisKeyler = cikmisKeySeti(state);

  // BUG FIX #1 & #2: Retry loop (max 15 attempts) to skip empty texts and trim Buhari commentary
  // Kitap her denemede yeniden seçilir, ki bir deneme başarısız olduğunda
  // aynı (büyük ihtimalle problemli) kitapta ısrar edilmesin.
  let denemeSayisi = 0;
  const maxDeneme = 15;

  while (denemeSayisi < maxDeneme) {
    const secilenKitap = agirlikliKitapSec(kalanListesi);
    if (!secilenKitap) {
      denemeSayisi++;
      continue;
    }

    let hadisNo;
    do {
      hadisNo = Math.floor(Math.random() * secilenKitap.toplam) + 1;
    } while (cikmisKeyler.has(`${secilenKitap.id}:${hadisNo}`));

    const hadis = await hadisFetchEt(secilenKitap.edition, hadisNo);
    
    // Empty text handling (Bug #1) - treat as network error for retry
    if (!hadis || !hadis.text || !hadis.text.trim()) {
      denemeSayisi++;
      continue;
    }
    
    const key = `${secilenKitap.id}:${hadisNo}`;
    
    // BUG FIX #2: Trim Buhari commentary if "Fethu'l-Bari Açıklaması" is at the end
    let metin = hadis.text;
    if (metin.includes('Fethu\'l-Bari Açıklaması')) {
      const kesmeIndeksi = metin.indexOf('Fethu\'l-Bari Açıklaması');
      metin = metin.substring(0, kesmeIndeksi).trim();
    }

    // BUG FIX #3: Kaynak veride bazı hadislerin sonunda yarım kalmış
    // "Tekrar: <no>" referans notu bulunuyor (ör. "... Tekrar: 2000 ve").
    // Bu not eksik/yarım geldiği için görsel olarak kırpılıyor.
    const tekrarIndeksi = metin.search(/\sTekrar:\s*\d/);
    if (tekrarIndeksi !== -1) {
      metin = metin.substring(0, tekrarIndeksi).trim();
    }
    
    const klasikNo = klasikNoFormatla(hadis.arabicnumber) || hadisNo;
    const referans = referansFormatla(hadis.reference);

    const guncelHadis = {
      key,
      kitapId: secilenKitap.id,
      kitapAdi: secilenKitap.ad,
      hadisNo,
      klasikNo,
      referans,
      metin,
      grades: hadis.grades || [],
    };

    const yeniCikmisHadisler = [
      ...state.cikmisHadisler,
      { key, kitapId: secilenKitap.id, kitapAdi: secilenKitap.ad, hadisNo, klasikNo, referans },
    ];

    return {
      cikmisHadisler: yeniCikmisHadisler,
      guncelHadis,
      error: null,
    };
  }
  
  // All retries failed
  return { ...state, error: 'network' };
}
