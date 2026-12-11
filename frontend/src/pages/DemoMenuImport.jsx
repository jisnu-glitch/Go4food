import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Wand2, ShieldCheck } from 'lucide-react';
import API from '../services/api';
import FileUploadArea from '../components/admin/AiImport/FileUploadArea';
import SessionPreview from '../components/admin/AiImport/SessionPreview';
import DemoExtractedItems from '../components/demo/DemoExtractedItems';

const baseUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

const DemoMenuImport = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState('');
  const [extractedItems, setExtractedItems] = useState([]);
  const [truncated, setTruncated] = useState(false);
  const [generatingImages, setGeneratingImages] = useState(false);
  const [generatingIndexes, setGeneratingIndexes] = useState([]);
  const [regeneratingIndex, setRegeneratingIndex] = useState(null);

  const getErrorMessage = (err, fallback) => {
    return err.response?.data?.message || err.message || fallback;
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
    setSession(null);
    setExtractedItems([]);
    setTruncated(false);
    setError('');
  };

  const handleFileChange = (e) => {
    validateAndSetFile(e.target.files[0]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    validateAndSetFile(e.dataTransfer.files[0]);
  };

  const handleUpload = async () => {
    if (!file) return;

    setLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('menuFile', file);

    try {
      const response = await API.post('/demo/menu-import/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setSession(response.data.session);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to upload file'));
    } finally {
      setLoading(false);
    }
  };

  const handleExtract = async () => {
    if (!session || !session._id) return;

    setExtracting(true);
    setError('');

    try {
      const response = await API.post(`/demo/menu-import/${session._id}/extract`);

      setExtractedItems(response.data.items || []);
      setTruncated(Boolean(response.data.truncated));
      setSession(prev => ({ ...prev, status: 'EXTRACTED' }));
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to extract menu items'));
    } finally {
      setExtracting(false);
    }
  };

  const requestImageForIndex = async (index) => {
    const response = await API.post(`/demo/menu-import/${session._id}/items/${index}/generate-image`);
    const updatedItem = response.data.item;

    setExtractedItems((prevItems) => {
      const updated = [...prevItems];
      updated[index] = updatedItem;
      return updated;
    });

    return updatedItem;
  };

  const handleGenerateImages = async () => {
    if (!session?._id || generatingImages) return;

    const indexesToGenerate = extractedItems
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => item.imageStatus !== 'SUCCESS')
      .map(({ index }) => index);

    if (indexesToGenerate.length === 0) return;

    setGeneratingImages(true);
    setGeneratingIndexes(indexesToGenerate);
    setError('');

    // Generate images with a small parallel limit, one request per item, so
    // each call stays short on serverless deployments.
    const limit = 4;
    const queue = [...indexesToGenerate];
    let firstError = null;

    const processNext = async () => {
      if (queue.length === 0) return;
      const idx = queue.shift();

      try {
        await requestImageForIndex(idx);
      } catch (err) {
        if (!firstError) firstError = err;
      } finally {
        setGeneratingIndexes((prev) => prev.filter((i) => i !== idx));
        await processNext();
      }
    };

    const workers = [];
    for (let i = 0; i < Math.min(limit, queue.length); i += 1) {
      workers.push(processNext());
    }

    try {
      await Promise.all(workers);
    } finally {
      setGeneratingImages(false);
      setGeneratingIndexes([]);
      if (firstError) {
        setError(getErrorMessage(firstError, 'Some images could not be generated. Please try again.'));
      }
    }
  };

  const handleRegenerateImage = async (index) => {
    if (!session?._id || regeneratingIndex !== null || generatingImages) return;

    setRegeneratingIndex(index);
    setError('');

    try {
      await requestImageForIndex(index);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to regenerate image'));
    } finally {
      setRegeneratingIndex(null);
    }
  };

  const resetDemo = async () => {
    if (session?._id) {
      try {
        await API.delete(`/demo/menu-import/${session._id}`);
      } catch (err) {
        // Best-effort cleanup; the session will also expire automatically.
        console.warn('Could not clean up demo session:', err.message);
      }
    }

    setFile(null);
    setSession(null);
    setExtractedItems([]);
    setTruncated(false);
    setGeneratingImages(false);
    setGeneratingIndexes([]);
    setRegeneratingIndex(null);
    setError('');

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFDF6] font-sans text-gray-800">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <header className="flex items-center justify-between gap-4 mb-6">
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-[#EF7822] transition-colors"
          >
            <ArrowLeft size={18} />
            Back
          </button>

          <span className="text-[10px] font-black uppercase tracking-widest text-[#A0C878] bg-[#A0C878]/10 border border-[#A0C878]/20 px-3 py-1.5 rounded-full">
            Public demo
          </span>
        </header>

        <div className="bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border border-[#DDEB9D]">
          <div className="flex items-start gap-4 mb-6 border-b pb-6 border-gray-100">
            <div className="bg-gradient-to-br from-[#A0C878] to-[#8eb865] p-3 md:p-4 rounded-xl text-white shadow-sm flex-shrink-0">
              <Wand2 size={28} />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-gray-800">
                AI Menu Digitization Demo
              </h1>
              <p className="text-gray-500 mt-1">
                Upload a menu photo or PDF and watch the same AI pipeline used in the admin import
                turn it into structured menu items and AI food images.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 bg-[#F7FBF2] border border-[#DDEB9D] rounded-xl px-4 py-3 mb-6">
            <ShieldCheck size={20} className="text-[#689f38] flex-shrink-0 mt-0.5" />
            <p className="text-sm text-gray-600">
              <span className="font-bold text-gray-800">No login needed.</span> Demo uploads are
              processed in isolated temporary sessions and are never added to the live menu.
            </p>
          </div>

          {error && session && (
            <div className="mb-6 flex items-start gap-2 text-red-600 bg-red-50 p-4 rounded-xl border border-red-100">
              <span className="font-bold">Error:</span>
              <p className="font-medium text-sm">{error}</p>
            </div>
          )}

          {!session ? (
            <FileUploadArea
              file={file}
              error={error}
              loading={loading}
              handleDrop={handleDrop}
              handleFileChange={handleFileChange}
              fileInputRef={fileInputRef}
              removeFile={resetDemo}
              handleUpload={handleUpload}
            />
          ) : (
            <>
              <SessionPreview
                session={session}
                extracting={extracting}
                removeFile={resetDemo}
                handleExtract={handleExtract}
                baseUrl={baseUrl}
                extractedItems={extractedItems}
              />

              {extractedItems.length > 0 && (
                <DemoExtractedItems
                  items={extractedItems}
                  truncated={truncated}
                  onStartOver={resetDemo}
                  generatingImages={generatingImages}
                  generatingIndexes={generatingIndexes}
                  regeneratingIndex={regeneratingIndex}
                  onGenerateImages={handleGenerateImages}
                  onRegenerate={handleRegenerateImage}
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default DemoMenuImport;
