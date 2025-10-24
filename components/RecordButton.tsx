
import React from 'react';

interface RecordButtonProps {
    isListening: boolean;
    onClick: () => void;
}

const MicrophoneIcon: React.FC<{className: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3ZM11 5a1 1 0 0 1 2 0v6a1 1 0 0 1-2 0V5Z"></path>
        <path d="M12 15a5.006 5.006 0 0 0-5 5v1a1 1 0 0 0 2 0v-1a3 3 0 0 1 6 0v1a1 1 0 0 0 2 0v-1a5.006 5.006 0 0 0-5-5Z"></path>
    </svg>
);


const RecordButton: React.FC<RecordButtonProps> = ({ isListening, onClick }) => {
    return (
        <div className="flex flex-col items-center my-8">
            <button
                onClick={onClick}
                className={`relative flex items-center justify-center w-24 h-24 rounded-full transition-all duration-300 ease-in-out focus:outline-none focus:ring-4 focus:ring-opacity-50 ${
                    isListening
                        ? 'bg-red-500 text-white animate-pulse ring-red-400'
                        : 'bg-blue-600 text-white hover:bg-blue-700 ring-blue-500'
                }`}
            >
                <MicrophoneIcon className="w-10 h-10"/>
                {isListening && <span className="absolute inset-0 rounded-full bg-red-500 opacity-50 animate-ping"></span>}
            </button>
            <p className="mt-4 text-lg text-gray-300 h-6">
                {isListening ? "Listening... please speak." : "Tap the mic to start"}
            </p>
        </div>
    );
};

export default RecordButton;
