
import React, { useState, useEffect, useCallback } from 'react';
import { AppView } from './types';
import CameraView from './components/CameraView';
import EditPanel from './components/EditPanel';
import { getEditSuggestions, editImage } from './services/geminiService';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>('camera');
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSuggestions = useCallback(async () => {
    setIsLoadingSuggestions(true);
    setError(null);
    try {
      const fetchedSuggestions = await getEditSuggestions();
      setSuggestions(fetchedSuggestions);
    } catch (err) {
      console.error(err);
      setError('Failed to load AI suggestions. Please try again.');
    } finally {
      setIsLoadingSuggestions(false);
    }
  }, []);

  useEffect(() => {
    fetchSuggestions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCapture = (imageDataUrl: string) => {
    setOriginalImage(imageDataUrl);
    setEditedImage(null); // Clear previous edit
    setView('edit');
  };

  const handleRetake = () => {
    setOriginalImage(null);
    setEditedImage(null);
    setView('camera');
  };

  const handleEdit = async (prompt: string) => {
    if (!originalImage) return;
    setIsEditing(true);
    setError(null);
    try {
      const newImage = await editImage(originalImage, prompt);
      setEditedImage(newImage);
    } catch (err) {
      console.error(err);
      setError('Failed to edit image. Please try a different prompt.');
    } finally {
      setIsEditing(false);
    }
  };

  const renderContent = () => {
    switch (view) {
      case 'camera':
        return <CameraView onCapture={handleCapture} />;
      case 'edit':
        if (!originalImage) {
          // Fallback if state is inconsistent
          setView('camera');
          return null;
        }
        return (
          <EditPanel
            originalImage={originalImage}
            editedImage={editedImage}
            suggestions={suggestions}
            isLoadingSuggestions={isLoadingSuggestions}
            isEditing={isEditing}
            onEdit={handleEdit}
            onRetake={handleRetake}
            onRefreshSuggestions={fetchSuggestions}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="w-screen h-screen bg-gray-900 text-white flex flex-col font-sans">
      <header className="p-4 text-center border-b border-gray-700 shadow-md">
        <h1 className="text-3xl font-bold tracking-wider bg-gradient-to-r from-purple-400 to-pink-500 text-transparent bg-clip-text">
          AI Photo Booth
        </h1>
        <p className="text-sm text-gray-400 mt-1">Capture a moment, then transform it with AI.</p>
      </header>
      <main className="flex-grow relative">
        {error && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-red-500/90 text-white px-6 py-2 rounded-lg shadow-lg z-50">
                {error}
                <button onClick={() => setError(null)} className="ml-4 font-bold">X</button>
            </div>
        )}
        {renderContent()}
      </main>
    </div>
  );
};

export default App;
