import React from 'react';
import { UploadCloud, File, X, AlertCircle } from 'lucide-react';

const FileUploadArea = ({ 
  file, 
  error, 
  loading, 
  handleDrop, 
  handleFileChange, 
  fileInputRef, 
  removeFile, 
  handleUpload 
}) => {
  return (
    <div className="space-y-6">
      {/* Drag & Drop Upload Area */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-2xl p-8 md:p-12 text-center transition-all duration-300 relative
          ${file ? 'border-[#A0C878] bg-[#F7FBF2]' : 'border-gray-300 hover:border-[#A0C878] hover:bg-gray-50'}
          ${error ? 'border-red-300 bg-red-50' : ''}
        `}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".jpg,.jpeg,.png,.webp,.pdf"
          className="hidden"
        />

        {!file ? (
          <div className="flex flex-col items-center cursor-pointer" onClick={() => fileInputRef.current?.click()}>
            <div className="bg-white p-4 rounded-full shadow-sm mb-4 border border-gray-100">
              <UploadCloud size={40} className="text-[#A0C878]" />
            </div>
            <p className="text-lg font-bold text-gray-700">Drag & drop your menu here</p>
            <p className="text-gray-500 mt-2 text-sm">or click to browse from your computer</p>
            <p className="text-xs text-gray-400 mt-4">Supported formats: JPG, PNG, WEBP, PDF (Max 20MB)</p>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <div className="bg-white p-4 rounded-xl shadow-sm mb-4 border border-gray-100 relative group">
              <File size={40} className="text-[#A0C878]" />
              <button 
                onClick={(e) => { e.stopPropagation(); removeFile(); }}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600 transition-colors"
                title="Remove file"
              >
                <X size={14} />
              </button>
            </div>
            <p className="text-lg font-bold text-gray-800">{file.name}</p>
            <p className="text-gray-500 text-sm mt-1">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 text-red-600 bg-red-50 p-4 rounded-xl border border-red-100">
          <AlertCircle size={20} />
          <p className="font-medium text-sm">{error}</p>
        </div>
      )}

      {/* Upload Button */}
      {file && (
        <div className="flex justify-end">
          <button
            onClick={handleUpload}
            disabled={loading}
            className="w-full md:w-auto bg-[#A0C878] hover:bg-[#8eb865] text-white px-8 py-3.5 rounded-xl font-bold transition-all disabled:opacity-70 flex items-center justify-center gap-2 shadow-sm"
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Uploading...
              </>
            ) : (
              <>
                <UploadCloud size={20} />
                Upload & Process
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export default FileUploadArea;
