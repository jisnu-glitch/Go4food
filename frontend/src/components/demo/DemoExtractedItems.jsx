import React from 'react';
import { Database, ShieldCheck, RotateCcw, Utensils } from 'lucide-react';

const formatPrice = (price) => {
  const numeric = Number(price);
  return Number.isFinite(numeric) ? `₹${numeric.toFixed(2)}` : '—';
};

const DemoExtractedItems = ({ items, truncated, onStartOver }) => {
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
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="bg-[#FAF6E9] border-b border-[#DDEB9D]/50 text-gray-500 text-xs">
              <th className="p-4 font-bold uppercase tracking-wider w-16">Image</th>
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
                  <div className="w-10 h-10 rounded-lg bg-[#FAF6E9] border border-[#DDEB9D] flex items-center justify-center text-[#A0C878]">
                    <Utensils size={18} />
                  </div>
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

      <div className="mt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3 bg-[#F7FBF2] border border-[#DDEB9D] rounded-xl px-4 py-3">
          <ShieldCheck size={20} className="text-[#689f38] flex-shrink-0 mt-0.5" />
          <p className="text-sm text-gray-600">
            <span className="font-bold text-gray-800">Demo mode:</span> these items are not written to the live menu.
            Sign in as an admin to review, generate images, and import them.
          </p>
        </div>

        <button
          onClick={onStartOver}
          className="flex-shrink-0 inline-flex items-center justify-center gap-2 bg-gray-900 hover:bg-gray-800 text-white px-6 py-3 rounded-xl font-bold transition-all"
        >
          <RotateCcw size={18} />
          Try another menu
        </button>
      </div>
    </div>
  );
};

export default DemoExtractedItems;
