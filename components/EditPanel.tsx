
import React, { useState } from 'react';
import { WandIcon, CameraIcon, RefreshCwIcon } from './icons';
import Loader from './Loader';

interface EditPanelProps {
  originalImage: string;
  editedImage: string | null;
  suggestions: string[];
  isLoadingSuggestions: boolean;
  isEditing: boolean;
  onEdit: (prompt: string) => void;
  onRetake: () => void;
  onRefreshSuggestions: () => void;
}

const EditPanel: React.FC<EditPanelProps> = ({
  originalImage,
  editedImage,
  suggestions,
  isLoadingSuggestions,
  isEditing,
  onEdit,
  onRetake,
  onRefreshSuggestions,
}) => {
  const [customPrompt, setCustomPrompt] = useState('');

  const handlePromptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customPrompt.trim()) {
      onEdit(customPrompt.trim());
    }
  };

  const displayImage = editedImage || originalImage;

  return (
    <div className="w-full h-full flex flex-col lg:flex-row items-center justify-center p-4 gap-8 overflow-y-auto">
      {isEditing && <Loader text="Applying AI magic..." />}
      
      {/* Image Display */}
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center relative">
        <div className="w-full max-w-2xl aspect-square rounded-2xl overflow-hidden shadow-2xl bg-gray-800 border-2 border-purple-500">
          <img src={displayImage} alt="User capture" className="w-full h-full object-cover" />
        </div>
         <button
          onClick={onRetake}
          className="mt-4 flex items-center gap-2 px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-lg transition-colors duration-300"
        >
          <CameraIcon className="w-5 h-5" />
          Take New Photo
        </button>
      </div>

      {/* Controls Panel */}
      <div className="w-full lg:w-1/2 max-w-2xl flex flex-col justify-center">
        <h2 className="text-2xl md:text-3xl font-bold text-center mb-4">Edit Your Photo</h2>
        
        <div className="bg-gray-800 p-6 rounded-2xl shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-purple-300 flex items-center gap-2">
              <WandIcon className="w-6 h-6" />
              AI Suggestions
            </h3>
            <button 
                onClick={onRefreshSuggestions} 
                disabled={isLoadingSuggestions}
                className="p-2 rounded-full hover:bg-gray-700 disabled:opacity-50 disabled:cursor-wait transition-colors"
                aria-label="Refresh suggestions"
            >
                <RefreshCwIcon className={`w-5 h-5 ${isLoadingSuggestions ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {isLoadingSuggestions ? (
            <div className="text-center text-gray-400">Loading new ideas...</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {suggestions.map((prompt, index) => (
                <button
                  key={index}
                  onClick={() => onEdit(prompt)}
                  className="w-full text-left p-3 bg-gray-700 hover:bg-purple-600 rounded-lg transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-purple-400"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          <div className="my-6 border-t border-gray-600"></div>

          <form onSubmit={handlePromptSubmit}>
            <label htmlFor="custom-prompt" className="block text-lg font-medium mb-2 text-gray-300">
              Or, try your own idea:
            </label>
            <div className="flex gap-3">
              <input
                id="custom-prompt"
                type="text"
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="e.g., 'Add a dragon in the background'"
                className="flex-grow bg-gray-900 border border-gray-600 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-colors"
              />
              <button
                type="submit"
                disabled={!customPrompt.trim()}
                className="px-5 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-500 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors"
              >
                Apply
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditPanel;
