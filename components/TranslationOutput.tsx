
import React from 'react';
import { TranslationResult } from '../types';

interface TranslationOutputProps {
    // FIX: Correctly type the result prop to include originalText, which is added in App.tsx.
    result: (TranslationResult & { originalText: string }) | null;
    isLoading: boolean;
    error: string | null;
    onPlayAudio: () => void;
    isPlayingAudio: boolean;
}

const LoadingSpinner: React.FC = () => (
  <div className="flex items-center justify-center space-x-2">
    <div className="w-4 h-4 bg-blue-400 rounded-full animate-pulse"></div>
    <div className="w-4 h-4 bg-blue-400 rounded-full animate-pulse [animation-delay:0.2s]"></div>
    <div className="w-4 h-4 bg-blue-400 rounded-full animate-pulse [animation-delay:0.4s]"></div>
  </div>
);

const SpeakerIcon: React.FC<{ isPlaying: boolean }> = ({ isPlaying }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={`w-6 h-6 mr-3 transition-transform duration-200 ${isPlaying ? 'animate-pulse' : ''}`}>
        <path d="M12.5 4.5A.5.5 0 0 0 12 5v14a.5.5 0 0 0 .813.39l7-7a.5.5 0 0 0 0-.78l-7-7A.5.5 0 0 0 12.5 4.5ZM12 6.22 17.52 12 12 17.78V6.22Z"></path>
        <path d="M5 6a1 1 0 0 0-1 1v10a1 1 0 0 0 2 0V7a1 1 0 0 0-1-1Z"></path>
    </svg>
);


const TranslationOutput: React.FC<TranslationOutputProps> = ({ result, isLoading, error, onPlayAudio, isPlayingAudio }) => {
    if (isLoading && !result) {
        return (
            <div className="flex flex-col items-center justify-center w-full max-w-md p-6 mt-4 text-center bg-gray-800 rounded-lg min-h-[150px]">
                <LoadingSpinner />
                <p className="mt-4 text-gray-400">Translating...</p>
            </div>
        )
    }

    if (error) {
        return (
            <div className="w-full max-w-md p-6 mt-4 text-center text-yellow-300 bg-yellow-900 bg-opacity-50 border border-yellow-700 rounded-lg">
                <p>⚠️ {error}</p>
            </div>
        );
    }
    
    if (!result) return null;

    return (
        <div className="w-full max-w-md p-6 mt-4 space-y-4 bg-gray-800 border border-gray-700 rounded-lg shadow-lg">
            <div>
                <p className="text-sm font-semibold text-gray-400">🗣️ Original ({result.detectedLanguage})</p>
                <p className="mt-1 text-lg text-gray-200">{result.originalText}</p>
            </div>
            <div className="border-t border-gray-700"></div>
            <div>
                <p className="text-sm font-semibold text-gray-400">🌍 Translated ({result.translatedText ? 'Tap to hear' : ''})</p>
                <p className="mt-1 text-lg font-medium text-white">{result.translatedText}</p>
            </div>
            {result.translatedText && (
                 <button 
                    onClick={onPlayAudio} 
                    disabled={isPlayingAudio}
                    className="flex items-center justify-center w-full px-4 py-3 mt-4 font-semibold text-white transition-colors bg-green-600 rounded-lg hover:bg-green-700 disabled:bg-gray-500 disabled:cursor-not-allowed"
                >
                    <SpeakerIcon isPlaying={isPlayingAudio} />
                    {isPlayingAudio ? 'Playing...' : 'Hear Translation'}
                </button>
            )}
        </div>
    );
};

export default TranslationOutput;
