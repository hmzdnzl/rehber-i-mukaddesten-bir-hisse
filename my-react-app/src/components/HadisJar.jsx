import 'react';

const HadisJar = ({ guncelHadis, havuzBosMu, loading, error, onDraw }) => {
  return (
    <div className="flex flex-col items-center w-full max-w-md lg:max-w-2xl mx-auto px-4">
      {havuzBosMu && (
        <p className="mt-2 text-orange-700 text-sm">Kavanozda hadis kalmadı</p>
      )}
      {guncelHadis ? (
        <div
          key={guncelHadis.key}
          className="mt-4 w-fit min-w-[16rem] max-w-full bg-orange-50 p-4 sm:p-6 shadow-md rounded-xl text-center animate-[ayetGiris_0.4s_ease-out]"
        >
          <p className="leading-relaxed mb-2 wrap-break-word">{guncelHadis.metin}</p>
          <p className="text-xs text-orange-700 mt-2">
            {guncelHadis.kitapAdi}, No: {guncelHadis.klasikNo ?? guncelHadis.hadisNo}
            {guncelHadis.referans ? ` (${guncelHadis.referans})` : ''}
          </p>
        </div>
      ) : (
        <div className="mt-4 w-full bg-orange-50 p-4 sm:p-6 shadow-md rounded-xl text-center">
          <h2 className="text-lg font-bold">Henüz hadis çekilmedi</h2>
        </div>
      )}
      {error === 'network' && (
        <div className="mt-4 w-full bg-red-50 p-4 rounded-xl text-center">
          <p className="text-sm text-red-700 mb-2">Hadis çekilemedi, internet bağlantınızı kontrol edip tekrar deneyin.</p>
          <button
            onClick={onDraw}
            className="bg-red-600 hover:bg-red-700 text-white rounded p-2 w-full transition-colors duration-200"
          >
            Tekrar Dene
          </button>
        </div>
      )}
      <button
        disabled={loading || havuzBosMu}
        onClick={onDraw}
        className="bg-orange-600 mt-4 hover:bg-orange-700 disabled:bg-orange-300 disabled:cursor-not-allowed text-white rounded p-4 w-full sm:w-auto transition-colors duration-200 active:scale-95"
      >
        {loading ? 'Çekiliyor...' : 'Hadis Çek'}
      </button>
    </div>
  );
};

export default HadisJar;
