import React, { useState, useRef } from 'react';
import { Wand2 } from 'lucide-react';
import api from '../../services/api';
import FileUploadArea from './AiImport/FileUploadArea';
import SessionPreview from './AiImport/SessionPreview';
import ExtractedItemsTable from './AiImport/ExtractedItemsTable';

const AiImportMenu = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [session, setSession] = useState(null);
  const [extracting, setExtracting] = useState(false);
  const [extractedItems, setExtractedItems] = useState([]);
  const [generatingImages, setGeneratingImages] = useState(false);
  const [regeneratingIndex, setRegeneratingIndex] = useState(null);
  const [generatingIndexes, setGeneratingIndexes] = useState([]);
  const [saving, setSaving] = useState(false);
  const [importSummary, setImportSummary] = useState(null);
  const [showStrategyModal, setShowStrategyModal] = useState(false);
  const baseUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
  
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    validateAndSetFile(selectedFile);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    validateAndSetFile(droppedFile);
  };

  const validateAndSetFile = (selectedFile) => {
    setError('');
    if (!selectedFile) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    if (!allowedTypes.includes(selectedFile.type)) {
      setError('Invalid file type. Please upload a JPG, PNG, WEBP, or PDF file.');
      return;
    }

    if (selectedFile.size > 20 * 1024 * 1024) {
      setError('File is too large. Maximum size is 20MB.');
      return;
    }

    setFile(selectedFile);
    setUploadSuccess(false);
    setSession(null);
    setExtractedItems([]);
  };

  const handleUpload = async () => {
    if (!file) return;

    setLoading(true);
    setError('');
    
    const formData = new FormData();
    formData.append('menuFile', file);

    try {
        const response = await api.post('/menu-import/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        
        setSession(response.data.session);
        setUploadSuccess(true);
    } catch (err) {
        setError(err.response?.data?.message || err.message || 'Failed to upload file');
    } finally {
        setLoading(false);
    }
  };

  const removeFile = () => {
    setFile(null);
    setSession(null);
    setUploadSuccess(false);
    setExtractedItems([]);
    setGeneratingIndexes([]);
    setImportSummary(null);
    setShowStrategyModal(false);
    setError('');
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

  const handleExtract = async () => {
    if (!session || !session._id) return;
    
    setExtracting(true);
    setError('');

    try {
        const response = await api.post(`/menu-import/${session._id}/extract`);
        setExtractedItems(response.data.items || []);
        setSession(prev => ({...prev, status: 'EXTRACTED'}));
    } catch (err) {
        setError(err.response?.data?.message || err.message || 'Failed to extract menu items');
    } finally {
        setExtracting(false);
    }
  };

  const handleGenerateImages = async () => {
    if (!session || !session._id) return;
    
    setGeneratingImages(true);
    setError('');

    // Find all item indexes that need image generation (imageStatus !== 'SUCCESS')
    const indexesToGenerate = extractedItems
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => item.imageStatus !== 'SUCCESS')
      .map(({ index }) => index);

    if (indexesToGenerate.length === 0) {
      setGeneratingImages(false);
      return;
    }

    setGeneratingIndexes(indexesToGenerate);

    // Limit concurrency to 4 parallel browser connections
    const limit = 4;
    const queue = [...indexesToGenerate];

    const processNext = async () => {
      if (queue.length === 0) return;
      const idx = queue.shift();

      try {
          const response = await api.post(`/menu-import/${session._id}/items/${idx}/generate-image`);
          
          setExtractedItems(prevItems => {
              const updated = [...prevItems];
              updated[idx] = response.data.item;
              return updated;
          });
      } catch (err) {
          console.error(`Failed to generate image for index ${idx}:`, err);
      } finally {
          setGeneratingIndexes(prev => prev.filter(i => i !== idx));
          await processNext();
      }
    };

    // Spawn workers
    const workers = [];
    for (let i = 0; i < Math.min(limit, queue.length); i++) {
      workers.push(processNext());
    }

    try {
        await Promise.all(workers);
        setSession(prev => ({...prev, status: 'REVIEW_READY'}));
    } catch (err) {
        setError('Failed to generate some images');
    } finally {
        setGeneratingImages(false);
        setGeneratingIndexes([]);
    }
  };

  const handleRegenerateSingle = async (index) => {
    if (!session || !session._id) return;
    
    setRegeneratingIndex(index);
    setError('');

    try {
        const response = await api.post(`/menu-import/${session._id}/items/${index}/generate-image`);
        
        const updatedItems = [...extractedItems];
        updatedItems[index] = response.data.item;
        setExtractedItems(updatedItems);
    } catch (err) {
        setError(err.response?.data?.message || err.message || 'Failed to regenerate image');
    } finally {
        setRegeneratingIndex(null);
    }
  };

  const handleItemChange = (index, field, value) => {
    const updatedItems = [...extractedItems];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    setExtractedItems(updatedItems);
  };

  const handleConfirmImport = async (duplicateStrategy = 'skip') => {
    if (!session || !session._id || saving) return;
    
    setSaving(true);
    setError('');
    setSession(prev => ({ ...prev, status: 'IMPORTING' }));

    try {
        const response = await api.post(`/menu-import/${session._id}/confirm`, {
            items: extractedItems,
            duplicateStrategy
        });
        setImportSummary(response.data);
        setSession(prev => ({ ...prev, status: 'COMPLETED' }));
    } catch (err) {
        setError(err.response?.data?.message || err.message || 'Failed to confirm import');
        setSession(prev => ({ ...prev, status: 'REVIEW_READY' }));
    } finally {
        setSaving(false);
        setShowStrategyModal(false);
    }
  };

  return (
    <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-[#DDEB9D] max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-8 border-b pb-6 border-gray-100">
        <div className="bg-gradient-to-br from-[#A0C878] to-[#8eb865] p-3 md:p-4 rounded-xl text-white shadow-sm">
          <Wand2 size={28} />
        </div>
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-gray-800">AI Smart Import</h2>
          <p className="text-gray-500 mt-1">Upload a menu image or PDF to instantly generate structured food items.</p>
        </div>
      </div>

      {!session ? (
        <FileUploadArea 
          file={file}
          error={error}
          loading={loading}
          handleDrop={handleDrop}
          handleFileChange={handleFileChange}
          fileInputRef={fileInputRef}
          removeFile={removeFile}
          handleUpload={handleUpload}
        />
      ) : (
        <>
          <SessionPreview 
            session={session}
            extracting={extracting}
            removeFile={removeFile}
            handleExtract={handleExtract}
            baseUrl={baseUrl}
            extractedItems={extractedItems}
          />

          {extractedItems.length > 0 && (
            <ExtractedItemsTable 
              extractedItems={extractedItems}
              handleItemChange={handleItemChange}
              generatingImages={generatingImages}
              regeneratingIndex={regeneratingIndex}
              generatingIndexes={generatingIndexes}
              handleGenerateImages={handleGenerateImages}
              handleRegenerateSingle={handleRegenerateSingle}
              saving={saving}
              importSummary={importSummary}
              showStrategyModal={showStrategyModal}
              setShowStrategyModal={setShowStrategyModal}
              handleConfirmImport={handleConfirmImport}
              onStartOver={removeFile}
            />
          )}
        </>
      )}
    </div>
  );
};

export default AiImportMenu;
