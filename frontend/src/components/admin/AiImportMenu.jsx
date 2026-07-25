import React, { useState } from 'react';
import { Wand2 } from 'lucide-react';
import api from '../../services/api';

const AiImportMenu = () => {
  const [menuData, setMenuData] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleImport = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    try {
        // Use the configured api instance from services/api.js which handles auth tokens
        const response = await api.post('/ai/import-menu', { menuData });
        
        // For Phase 1, the response contains items representing scaffolded AI data
        setResult(response.data.items);
    } catch (err) {
        setError(err.response?.data?.message || err.message || 'Failed to import menu');
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#DDEB9D]">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-[#A0C878] p-3 rounded-xl text-white">
          <Wand2 size={24} />
        </div>
        <div>
          <h2 className="text-2xl font-black text-gray-800">AI Smart Import</h2>
          <p className="text-gray-500 text-sm">Paste raw menu text to automatically generate food items.</p>
        </div>
      </div>

      <form onSubmit={handleImport} className="space-y-4">
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">Raw Menu Data</label>
          <textarea
            value={menuData}
            onChange={(e) => setMenuData(e.target.value)}
            rows={8}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#A0C878] resize-none"
            placeholder="Paste your restaurant menu here..."
            required
          />
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full md:w-auto bg-[#A0C878] hover:bg-[#8eb865] text-white px-8 py-3 rounded-xl font-bold transition-all disabled:opacity-70 flex items-center justify-center gap-2"
        >
          {loading ? 'Processing...' : (
            <>
              <Wand2 size={20} />
              Generate Menu Items
            </>
          )}
        </button>
      </form>

      {result && (
        <div className="mt-8">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Generated Preview (Scaffold)</h3>
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
            <pre className="text-sm overflow-x-auto text-gray-700">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};

export default AiImportMenu;
