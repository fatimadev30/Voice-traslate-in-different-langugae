
import React, { useState } from 'react';

interface TextInputProps {
  onTranslate: (text: string) => void;
  isLoading: boolean;
}

const TextInput: React.FC<TextInputProps> = ({ onTranslate, isLoading }) => {
  const [text, setText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim() && !isLoading) {
      onTranslate(text.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-md mt-4">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Or type text here to translate..."
        className="w-full p-3 text-white bg-gray-800 border-2 border-gray-600 rounded-lg resize-none h-28 focus:outline-none focus:ring-2 focus:ring-blue-500"
        disabled={isLoading}
      />
      <button
        type="submit"
        className="w-full px-4 py-3 mt-2 font-bold text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-gray-500 disabled:cursor-not-allowed"
        disabled={isLoading || !text.trim()}
      >
        {isLoading ? 'Translating...' : 'Translate Text'}
      </button>
    </form>
  );
};

export default TextInput;
