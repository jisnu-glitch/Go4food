import React from 'react';
import { Wand2, Database, AlertCircle, RefreshCw } from 'lucide-react';

const ExtractedItemsTable = ({
  extractedItems,
  handleItemChange,
  generatingImages,
  regeneratingIndex,
  generatingIndexes = [],
  handleGenerateImages,
  handleRegenerateSingle,
  saving,
  importSummary,
  showStrategyModal,
  setShowStrategyModal,
  handleConfirmImport,
  onStartOver
}) => {
  const isGeneratingAny = generatingImages || generatingIndexes.length > 0 || regeneratingIndex !== null;

  return (
    <div className="mt-8 animate-in fade-in slide-in-from-bottom-4 duration-500 relative">
      {/* Loading Overlay */}
      {saving && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center animate-in fade-in duration-300">
          <div className="bg-white p-8 rounded-2xl max-w-sm w-full mx-4 text-center shadow-2xl border border-gray-100 flex flex-col items-center">
            <div className="relative w-16 h-16 mb-4 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-4 border-[#A0C878]/20"></div>
              <div className="absolute inset-0 rounded-full border-4 border-t-[#A0C878] animate-spin"></div>
            </div>
            <h4 className="text-xl font-bold text-gray-800 mb-2">Importing Menu Items</h4>
            <p className="text-gray-500 text-sm">Please wait while we validate, check duplicates, and insert items into the database...</p>
          </div>
        </div>
      )}

      {/* Duplicate Strategy Selection Modal */}
      {showStrategyModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center animate-in fade-in duration-300">
          <div className="bg-white p-6 rounded-2xl max-w-md w-full mx-4 shadow-2xl border border-gray-100 animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-bold text-gray-800 mb-2">Duplicate Handling</h3>
            <p className="text-gray-500 text-sm mb-6">We will check for existing food items in your menu with matching normalized names. Please choose a strategy for handling duplicates:</p>
            
            <div className="flex flex-col gap-3 mb-6">
              <button 
                onClick={() => handleConfirmImport('skip')}
                className="w-full text-left p-4 rounded-xl border border-gray-200 hover:border-[#A0C878] hover:bg-[#A0C878]/5 transition-all flex items-center justify-between group"
              >
                <div>
                  <div className="font-bold text-gray-800 group-hover:text-[#A0C878] transition-colors">Skip Duplicates</div>
                  <div className="text-xs text-gray-400 mt-0.5">Keep existing database items; only import brand new items.</div>
                </div>
              </button>
              
              <button 
                onClick={() => handleConfirmImport('update')}
                className="w-full text-left p-4 rounded-xl border border-gray-200 hover:border-[#A0C878] hover:bg-[#A0C878]/5 transition-all flex items-center justify-between group"
              >
                <div>
                  <div className="font-bold text-gray-800 group-hover:text-[#A0C878] transition-colors">Overwrite / Update Existing</div>
                  <div className="text-xs text-gray-400 mt-0.5">Overwrite existing database items with these newly extracted details.</div>
                </div>
              </button>
            </div>
            
            <div className="flex justify-end gap-3">
              <button 
                onClick={() => setShowStrategyModal(false)}
                className="px-5 py-2.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-600 font-bold transition-all text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Summary Modal */}
      {importSummary && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center animate-in fade-in duration-300">
          <div className="bg-white p-6 rounded-2xl max-w-md w-full mx-4 shadow-2xl border border-gray-100 text-center animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-green-50 text-[#A0C878] rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-black">
              ✓
            </div>
            <h3 className="text-2xl font-black text-gray-800 mb-2">Import Finished!</h3>
            <p className="text-gray-500 text-sm mb-6">{importSummary.message || 'Items successfully processed.'}</p>
            
            <div className="grid grid-cols-4 gap-2 bg-gray-50 p-4 rounded-xl mb-6 text-sm">
              <div className="p-2 border-r border-gray-100">
                <div className="font-black text-green-600 text-lg">{importSummary.imported || 0}</div>
                <div className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Imported</div>
              </div>
              <div className="p-2 border-r border-gray-100">
                <div className="font-black text-blue-600 text-lg">{importSummary.updated || 0}</div>
                <div className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Updated</div>
              </div>
              <div className="p-2 border-r border-gray-100">
                <div className="font-black text-orange-500 text-lg">{importSummary.skipped || 0}</div>
                <div className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Skipped</div>
              </div>
              <div className="p-2">
                <div className="font-black text-red-600 text-lg">{importSummary.failed || 0}</div>
                <div className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Failed</div>
              </div>
            </div>
            
            <div className="flex justify-center gap-3">
              <button 
                onClick={onStartOver}
                className="px-6 py-3 bg-[#A0C878] hover:bg-[#8eb865] text-white rounded-xl font-bold transition-all shadow-sm w-full"
              >
                Awesome
              </button>
            </div>
          </div>
        </div>
      )}

      <h3 className="text-xl font-bold text-gray-800 mb-4">Extracted Items</h3>
      
      <div className={`overflow-x-auto bg-white rounded-xl border border-gray-200 shadow-sm ${saving ? 'opacity-40 pointer-events-none' : ''}`}>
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
                        disabled={saving || regeneratingIndex === idx || (generatingIndexes && generatingIndexes.includes(idx))}
                        className="absolute inset-0 bg-black/60 text-white text-xs opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity rounded-md font-medium"
                      >
                        {regeneratingIndex === idx ? '...' : 'Regen'}
                      </button>
                    </div>
                  ) : (
                    <div className="w-16 h-16 bg-gray-100 border border-gray-200 rounded-md flex items-center justify-center text-gray-400 relative">
                      {((generatingImages && (generatingIndexes && generatingIndexes.includes(idx))) || regeneratingIndex === idx) ? (
                        <svg className="animate-spin h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                      ) : (
                        <div className="flex flex-col items-center text-center">
                          <svg className="w-6 h-6 text-gray-300" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                          </svg>
                          <span className="text-[9px] text-gray-400 font-semibold mt-1">No Image</span>
                        </div>
                      )}
                    </div>
                  )}
                </td>
                <td className="p-3 align-top">
                  <input 
                    type="text" 
                    value={item.name || ''} 
                    disabled={saving}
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
                    disabled={saving}
                    onChange={(e) => handleItemChange(idx, 'price', e.target.value)}
                    className="w-full bg-transparent border-b border-transparent hover:border-gray-300 focus:border-[#A0C878] focus:outline-none py-1 px-2"
                    placeholder="0.00"
                  />
                </td>
                <td className="p-3 align-top">
                  <input 
                    type="text" 
                    value={item.category || ''} 
                    disabled={saving}
                    onChange={(e) => handleItemChange(idx, 'category', e.target.value)}
                    className="w-full bg-transparent border-b border-transparent hover:border-gray-300 focus:border-[#A0C878] focus:outline-none py-1 px-2"
                    placeholder="Category"
                  />
                </td>
                <td className="p-3 align-top">
                  <input 
                    type="text" 
                    value={item.description || ''} 
                    disabled={saving}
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
      
      <div className="flex flex-col md:flex-row justify-end pt-6 mt-4 gap-3">
        {extractedItems.some(item => !item.image) && (
          <button
            onClick={handleGenerateImages}
            disabled={saving || isGeneratingAny}
            className="w-full md:w-auto bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white px-6 py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-sm"
          >
            {isGeneratingAny ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Generating Images...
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
          onClick={() => setShowStrategyModal(true)}
          disabled={saving || isGeneratingAny || extractedItems.length === 0}
          className="w-full md:w-auto bg-[#A0C878] hover:bg-[#8eb865] disabled:bg-[#c2deb4] text-white px-6 py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-sm"
        >
          <Database size={18} />
          Confirm & Save to Database
        </button>
      </div>
    </div>
  );
};

export default ExtractedItemsTable;
