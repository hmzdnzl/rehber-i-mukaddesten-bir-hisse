import 'react';

const VerseJar = ({ guncelAyet, havuzBosMu, onDraw }) => {
  return (
    <div className="flex flex-col items-center w-full max-w-md mx-auto px-4">
      {havuzBosMu && (
        <p className="mt-2 text-emerald-700 text-sm">Kavanozda ayet kalmadı</p>
      )}
      {guncelAyet ? (
        <div
          key={guncelAyet.key}
          className="mt-4 w-full bg-emerald-50 p-4 sm:p-6 shadow-md rounded-xl text-center animate-[ayetGiris_0.4s_ease-out]"
        >
          <h2 dir="rtl" className="font-arabic font-bold text-2xl sm:text-3xl leading-relaxed mb-2 wrap-break-word">{guncelAyet.arabic}</h2>
          <p className="wrap-break-word">{guncelAyet.translation}</p>
          <p className="text-sm text-emerald-700 mt-2">{guncelAyet.sureName} {guncelAyet.ayetId}</p>
        </div>
      ) : (
        <div className="mt-4 w-full bg-emerald-50 p-4 sm:p-6 shadow-md rounded-xl text-center">
          <h2 className="text-lg font-bold">Henüz ayet çekilmedi</h2>
        </div>
      )}
      <button
        disabled={havuzBosMu}
        onClick={onDraw}
        className="bg-emerald-600 mt-4 hover:bg-emerald-700 disabled:bg-emerald-300 disabled:cursor-not-allowed text-white rounded p-4 w-full sm:w-auto transition-colors duration-200 active:scale-95"
      >
        Ayet Çek
      </button>
    </div>
  );
};

export default VerseJar;
