import React from 'react';
import { File, CheckCircle, Wand2 } from 'lucide-react';

const SessionPreview = ({
  session,
  extracting,
  removeFile,
  handleExtract,
  baseUrl,
  extractedItems
}) => {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between bg-green-50 p-4 rounded-xl border border-green-100">
        <div className="flex items-center gap-3">
          <CheckCircle size={24} className="text-green-600" />
          <div>
            <p className="font-bold text-green-900">Upload Successful!</p>
            <p className="text-green-700 text-sm">Session ID: {session.sessionId}</p>
          </div>
        </div>
        <button onClick={removeFile} className="text-sm font-bold text-green-700 hover:text-green-900 underline">
          Start Over
        </button>
      </div>

      <div className="mt-8">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Preview Pages</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {session.pages.map((pageUrl, index) => (
            <div key={index} className="bg-gray-50 border border-gray-200 rounded-xl overflow-hidden shadow-sm relative group">
              <div className="absolute top-2 left-2 bg-black/60 text-white text-xs font-bold px-2 py-1 rounded-md backdrop-blur-sm">
                Page {index + 1}
              </div>
              {session.mimetype === 'application/pdf' ? (
                 <div className="h-64 flex flex-col items-center justify-center bg-gray-100 text-gray-500 p-4 text-center">
                    <File size={48} className="mb-2 text-gray-400" />
                    <p className="font-bold text-gray-700">PDF Document</p>
                    <p className="text-xs mt-1 break-all">{pageUrl.split('/').pop()}</p>
                 </div>
              ) : (
                 <img 
                  src={`${baseUrl}${pageUrl}`} 
                  alt={`Menu Page ${index + 1}`} 
                  className="w-full h-64 object-cover hover:scale-105 transition-transform duration-500"
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {extractedItems.length === 0 && (
        <div className="flex justify-end pt-6 border-t border-gray-100">
            <button
              onClick={handleExtract}
              disabled={extracting}
              className="w-full md:w-auto bg-gray-800 hover:bg-gray-900 text-white px-8 py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-70 shadow-sm"
            >
              {extracting ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Extracting...
                </>
              ) : (
                <>
                  <Wand2 size={20} />
                  Extract Menu
                </>
              )}
            </button>
        </div>
      )}
    </div>
  );
};

export default SessionPreview;
