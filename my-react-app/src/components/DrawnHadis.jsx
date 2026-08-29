import { useState } from 'react';

const DrawnHadis = ({ cikmisHadisler, onClear }) => {
  const [acikMi, setAcikMi] = useState(false);

  return (
    <div className="p-4 w-full max-w-md lg:max-w-xl mx-auto">
      <button
        className="w-full flex gap-x-4 items-center justify-between text-lg font-bold mb-2 text-orange-900"
        onClick={() => setAcikMi(!acikMi)}
      >
        <span>Çıkmış Hadisler</span>
        <span className={`inline-block transition-transform duration-300 ${acikMi ? '-rotate-180' : ''}`}>▼</span>
      </button>
      <div
        className={`grid transition-all duration-300 ease-in-out ${acikMi ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
      >
        <div className="overflow-hidden">
          <div className="max-h-64 overflow-y-auto">
            {cikmisHadisler.length === 0 ? (
              <p className="text-sm text-orange-700">Henüz hadis çekilmedi</p>
            ) : (
              cikmisHadisler.map((hadis) => (
                <p key={hadis.key} className="mb-2 text-sm text-orange-800 wrap-break-word">✓{' '}
                  {hadis.kitapAdi}, No: {hadis.klasikNo ?? hadis.hadisNo}
                  {hadis.referans ? ` (${hadis.referans})` : ''}
                </p>
              ))
            )}
          </div>
        </div>
      </div>
      <button
        className="bg-orange-100 hover:bg-orange-200 text-orange-900 p-2 mt-4 rounded w-full transition-colors duration-200"
        onClick={() => {
          if (window.confirm('Tüm çıkmış hadisler silinsin mi?')) onClear();
        }}
      >
        Çıkmış Hadisleri Temizle
      </button>
    </div>
  );
};

export default DrawnHadis;
