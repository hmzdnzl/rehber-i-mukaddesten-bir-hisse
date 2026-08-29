import  { useState } from 'react';

const DrawnVerses = ({ cikmisAyetler, onClear }) => {
  const [acikMi, setAcikMi] = useState(false);

  return (
    <div className="p-4 w-full max-w-md mx-auto">
      <button
        className="w-full flex gap-x-4 items-center justify-between text-lg font-bold mb-2 text-emerald-900"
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
              <p className="text-sm text-emerald-700">Henüz ayet çekilmedi</p>
            ) : (
              cikmisAyetler.map((ayet) => (
                <p key={ayet.key} className="mb-2 text-sm text-emerald-800 wrap-break-word">✓{' '}
                  {ayet.sureName} {ayet.ayetId}: {ayet.translation.substring(0, ayet.translation.length)}
                </p>
              ))
            )}
          </div>
        </div>
      </div>
      <button
        className="bg-emerald-100 hover:bg-emerald-200 text-emerald-900 p-2 mt-4 rounded w-full transition-colors duration-200"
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