import React from 'react';
import { Wand2 } from 'lucide-react';

const ExtractedItemsTable = ({
  extractedItems,
  handleItemChange,
  generatingImages,
  regeneratingIndex,
  generatingIndexes = [],
  handleGenerateImages,
  handleRegenerateSingle
}) => {
  return (
    <div className="mt-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h3 className="text-xl font-bold text-gray-800 mb-4">Extracted Items</h3>
      <div className="overflow-x-auto bg-white rounded-xl border border-gray-200 shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-gray-600 text-sm">
              <th className="p-4 font-bold w-24">Image</th>
              <th className="p-4 font-bold">Name</th>
              <th className="p-4 font-bold w-32">Price ($)</th>
              <th className="p-4 font-bold">Category</th>
              <th className="p-4 font-bold">Description</th>
            </tr>
          </thead>
          <tbody>
            {extractedItems.map((item, idx) => (
              <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                <td className="p-3 align-top">
                   {item.image ? (
                       <div className="relative group w-16 h-16">
                           <img src={item.image} alt={item.name} className="w-full h-full object-cover rounded-md border border-gray-200" />
                           <button 
                               onClick={() => handleRegenerateSingle(idx)}
                               disabled={regeneratingIndex === idx || (generatingIndexes && generatingIndexes.includes(idx))}
                               className="absolute inset-0 bg-black/60 text-white text-xs opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity rounded-md font-medium"
                           >
                               {regeneratingIndex === idx ? '...' : 'Regen'}
                           </button>
                       </div>
                   ) : (
                       <div className="w-16 h-16 bg-gray-100 border border-gray-200 rounded-md flex items-center justify-center text-gray-400">
                           {(generatingImages && (generatingIndexes && generatingIndexes.includes(idx))) || regeneratingIndex === idx ? (
                               <svg className="animate-spin h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                 <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                 <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                               </svg>
                           ) : (
                               <div className="text-[10px] text-center px-1">No Image</div>
                           )}
                       </div>
                   )}
                </td>
                <td className="p-3 align-top">
                  <input 
                    type="text" 
                    value={item.name || ''} 
                    onChange={(e) => handleItemChange(idx, 'name', e.target.value)}
                    className="w-full bg-transparent border-b border-transparent hover:border-gray-300 focus:border-[#A0C878] focus:outline-none py-1 px-2"
                    placeholder="Item Name"
                  />
                </td>
                <td className="p-3 align-top">
                  <input 
                    type="number" 
                    step="0.01"
                    value={item.price || ''} 
                    onChange={(e) => handleItemChange(idx, 'price', e.target.value)}
                    className="w-full bg-transparent border-b border-transparent hover:border-gray-300 focus:border-[#A0C878] focus:outline-none py-1 px-2"
                    placeholder="0.00"
                  />
                </td>
                <td className="p-3 align-top">
                  <input 
                    type="text" 
                    value={item.category || ''} 
                    onChange={(e) => handleItemChange(idx, 'category', e.target.value)}
                    className="w-full bg-transparent border-b border-transparent hover:border-gray-300 focus:border-[#A0C878] focus:outline-none py-1 px-2"
                    placeholder="Category"
                  />
                </td>
                <td className="p-3 align-top">
                  <input 
                    type="text" 
                    value={item.description || ''} 
                    onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                    className="w-full bg-transparent border-b border-transparent hover:border-gray-300 focus:border-[#A0C878] focus:outline-none py-1 px-2"
                    placeholder="Description (Optional)"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {extractedItems.length === 0 && (
          <div className="p-8 text-center text-gray-500">
            No items extracted.
          </div>
        )}
      </div>
      <div className="flex justify-end pt-6 mt-4 gap-4">
          {extractedItems.some(item => !item.image) ? (
            <button
              onClick={handleGenerateImages}
              disabled={generatingImages}
              className="w-full md:w-auto bg-purple-600 hover:bg-purple-700 text-white px-8 py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-70 shadow-sm"
            >
              {generatingImages ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Generating Images...
                </>
              ) : (
                <>
                  <Wand2 size={20} />
                  Generate Images
                </>
              )}
            </button>
          ) : (
            <button
              disabled={true}
              className="w-full md:w-auto bg-[#A0C878] text-white px-8 py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 opacity-50 cursor-not-allowed shadow-sm"
              title="Will be implemented in Phase 5"
            >
              Confirm & Save to Database
            </button>
          )}
      </div>
    </div>
  );
};

export default ExtractedItemsTable;
