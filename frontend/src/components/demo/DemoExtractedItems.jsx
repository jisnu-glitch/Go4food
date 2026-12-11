import React from 'react';
import { Database, ShieldCheck, RotateCcw, Wand2, ImageOff, AlertTriangle } from 'lucide-react';

const formatPrice = (price) => {
  const numeric = Number(price);
  return Number.isFinite(numeric) ? `₹${numeric.toFixed(2)}` : '—';
};

const Spinner = () => (
  <svg className="animate-spin h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
  </svg>
);

const DemoExtractedItems = ({
  items,
  truncated,
  onStartOver,
  generatingImages,
  generatingIndexes = [],
  regeneratingIndex,
  onGenerateImages,
  onRegenerate
}) => {
  const isGeneratingAny = generatingImages || generatingIndexes.length > 0 || regeneratingIndex !== null;
  const hasMissingImages = items.some((item) => item.imageStatus !== 'SUCCESS');

  const isItemGenerating = (index) => {
    return (generatingImages && generatingIndexes.includes(index)) || regeneratingIndex === index;
  };

  return (
    <div className="mt-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
        <div>
          <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <Database size={20} className="text-[#A0C878]" />
            Extracted menu items
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            {items.length} {items.length === 1 ? 'item' : 'items'} detected by the same AI pipeline used in the admin import.
          </p>
        </div>
        <span className="text-[10px] font-black uppercase tracking-widest text-[#A0C878] bg-[#A0C878]/10 border border-[#A0C878]/20 px-3 py-1.5 rounded-full w-fit">
          Demo preview
        </span>
      </div>

      {truncated && (
        <div className="mb-4 text-sm text-[#8a6d00] bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
          This menu contained more items than the demo limit, so only the first batch is shown.
        </div>
      )}

      <div className="overflow-x-auto bg-white rounded-xl border border-gray-200 shadow-sm">
        <table className="w-full text-left border-collapse min-w-[720px]">
          <thead>
            <tr className="bg-[#FAF6E9] border-b border-[#DDEB9D]/50 text-gray-500 text-xs">
              <th className="p-4 font-bold uppercase tracking-wider w-24">Image</th>
              <th className="p-4 font-bold uppercase tracking-wider">Name</th>
              <th className="p-4 font-bold uppercase tracking-wider w-28">Price</th>
              <th className="p-4 font-bold uppercase tracking-wider w-36">Category</th>
              <th className="p-4 font-bold uppercase tracking-wider">Description</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => (
              <tr key={index} className="border-b border-gray-100 last:border-0 hover:bg-gray-50/70 transition-colors">
                <td className="p-4 align-top">
                  {item.image ? (
                    <div className="relative group w-16 h-16">
                      <img
                        src={item.image}
                        alt={item.name || `Menu item ${index + 1}`}
                        className="w-full h-full object-cover rounded-lg border border-gray-200"
                      />
                      <button
                        onClick={() => onRegenerate(index)}
                        disabled={isGeneratingAny}
                        className="absolute inset-0 bg-black/60 text-white text-xs opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity rounded-lg font-medium disabled:cursor-not-allowed"
                      >
                        {isItemGenerating(index) ? '...' : 'Regen'}
                      </button>
                    </div>
                  ) : (
                    <div className="w-16 h-16 bg-[#FAF6E9] border border-[#DDEB9D] rounded-lg flex items-center justify-center text-[#A0C878]">
                      {isItemGenerating(index) ? (
                        <Spinner />
                      ) : (
                        <div className="flex flex-col items-center text-center">
                          <ImageOff size={18} className="text-gray-300" />
                          <span className="text-[9px] text-gray-400 font-semibold mt-1">No image</span>
                        </div>
                      )}
                    </div>
                  )}
                </td>
                <td className="p-4 align-top font-semibold text-gray-800">{item.name || '—'}</td>
                <td className="p-4 align-top font-bold text-[#EF7822]">{formatPrice(item.price)}</td>
                <td className="p-4 align-top text-sm text-gray-600">{item.category || '—'}</td>
                <td className="p-4 align-top text-sm text-gray-500 max-w-md">{item.description || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-start gap-3 text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
        <AlertTriangle size={18} className="flex-shrink-0 mt-0.5 text-amber-500" />
        <p className="text-sm">
          <span className="font-bold">About AI images:</span> this demo uses a free image model with
          strict rate limits (roughly one image every 45 seconds) that is often busy. So some images
          may fail to generate, show an “Image Failed” placeholder, look different from the actual
          dish, or include a small model watermark. You can retry any failed image.
        </p>
      </div>

      <div className="mt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3 bg-[#F7FBF2] border border-[#DDEB9D] rounded-xl px-4 py-3">
          <ShieldCheck size={20} className="text-[#689f38] flex-shrink-0 mt-0.5" />
          <p className="text-sm text-gray-600">
            <span className="font-bold text-gray-800">Demo mode:</span> these items and AI images are previews only.
            They are not written to the live menu. Sign in as an admin to review, regenerate, and import them.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0">
          {hasMissingImages && (
            <button
              onClick={onGenerateImages}
              disabled={isGeneratingAny}
              className="inline-flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white px-6 py-3 rounded-xl font-bold transition-all"
            >
              {isGeneratingAny ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Generating...
                </>
              ) : (
                <>
                  <Wand2 size={18} />
                  Generate Missing Images
                </>
              )}
            </button>
          )}

          <button
            onClick={onStartOver}
            disabled={isGeneratingAny}
            className="inline-flex items-center justify-center gap-2 bg-gray-900 hover:bg-gray-800 disabled:bg-gray-400 text-white px-6 py-3 rounded-xl font-bold transition-all"
          >
            <RotateCcw size={18} />
            Try another menu
          </button>
        </div>
      </div>
    </div>
  );
};

export default DemoExtractedItems;
