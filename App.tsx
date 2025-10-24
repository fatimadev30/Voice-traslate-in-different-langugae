
import React, { useState, useEffect, useCallback, useRef } from 'react';
import LanguageSelector from './components/LanguageSelector';
import RecordButton from './components/RecordButton';
import TranslationOutput from './components/TranslationOutput';
import TextInput from './components/TextInput';
import { SUPPORTED_LANGUAGES } from './constants';
import { TranslationResult } from './types';
import { detectAndTranslate, textToSpeech } from './services/geminiService';
import { decode, decodeAudioData, playAudio } from './utils/audioUtils';

// Polyfill for SpeechRecognition
// FIX: Cast window to any to access non-standard SpeechRecognition API
const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

const App: React.FC = () => {
    const [targetLanguage, setTargetLanguage] = useState(SUPPORTED_LANGUAGES[0].name);
    const [isListening, setIsListening] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isPlayingAudio, setIsPlayingAudio] = useState(false);
    const [error, setError] = useState<string | null>(null);
    // FIX: Correctly type the state to include originalText, which is added after translation.
    const [translationResult, setTranslationResult] = useState<(TranslationResult & { originalText: string }) | null>(null);
    const [originalText, setOriginalText] = useState<string>('');
    
    // FIX: Use InstanceType to get the instance type of the SpeechRecognition constructor to avoid name collision.
    const recognitionRef = useRef<InstanceType<typeof SpeechRecognition> | null>(null);

    const processTranslation = useCallback(async (text: string) => {
        if (!text) return;
        setIsLoading(true);
        setError(null);
        setOriginalText(text); // Set original text immediately for optimistic UI
        setTranslationResult(null); // Clear previous results

        try {
            const result = await detectAndTranslate(text, targetLanguage);
            setTranslationResult({ ...result, originalText: text });
        } catch (err: any) {
            setError(err.message || "An unknown error occurred.");
            setTranslationResult(null);
        } finally {
            setIsLoading(false);
        }
    }, [targetLanguage]);

    const stopListening = useCallback(() => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }
        setIsListening(false);
    }, []);

    const startListening = useCallback(() => {
        if (!SpeechRecognition) {
            setError("Speech recognition is not supported in this browser.");
            return;
        }
        if (isListening || isLoading) return;

        setError(null);
        setTranslationResult(null);
        setIsListening(true);
        
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US'; // This is a hint, model will auto-detect
        recognitionRef.current = recognition;

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            if (transcript) {
                processTranslation(transcript);
            }
        };

        recognition.onerror = (event) => {
            if (event.error === 'no-speech' || event.error === 'audio-capture') {
                setError("I couldn’t hear anything. Please try speaking again.");
            } else {
                setError(`Speech recognition error: ${event.error}`);
            }
        };

        recognition.onend = () => {
           setIsListening(false);
           recognitionRef.current = null;
        };

        recognition.start();
    }, [isListening, isLoading, processTranslation]);
    
    useEffect(() => {
        return () => {
            stopListening();
        };
    }, [stopListening]);

    const handleRecordClick = () => {
        if (isListening) {
            stopListening();
        } else {
            startListening();
        }
    };
    
    const handlePlayAudio = async () => {
        if (!translationResult?.translatedText || isPlayingAudio) return;

        setIsPlayingAudio(true);
        setError(null);
        try {
            const base64Audio = await textToSpeech(translationResult.translatedText);
            const audioBytes = decode(base64Audio);
            const audioBuffer = await decodeAudioData(audioBytes, 24000, 1);
            await playAudio(audioBuffer);
        } catch (err: any) {
            setError(err.message || "Failed to play audio.");
        } finally {
            setIsPlayingAudio(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-4 font-sans">
            <div className="w-full max-w-md mx-auto text-center">
                <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
                    Gemini Voice Translator
                </h1>
                <p className="mt-2 text-lg text-gray-400">Speak, translate, and listen in real-time.</p>
                
                <div className="mt-8 space-y-6">
                    <LanguageSelector
                        selectedLanguage={targetLanguage}
                        onLanguageChange={setTargetLanguage}
                    />

                    <RecordButton isListening={isListening} onClick={handleRecordClick} />
                    
                    <TranslationOutput 
                        result={translationResult ? { ...translationResult, originalText: originalText } : null}
                        isLoading={isLoading}
                        error={error}
                        onPlayAudio={handlePlayAudio}
                        isPlayingAudio={isPlayingAudio}
                    />

                    <div className="flex items-center my-4">
                      <div className="flex-grow border-t border-gray-600"></div>
                      <span className="flex-shrink mx-4 text-gray-500">OR</span>
                      <div className="flex-grow border-t border-gray-600"></div>
                    </div>
                    
                    <TextInput onTranslate={processTranslation} isLoading={isLoading} />
                </div>
                 <footer className="mt-12 text-sm text-gray-500">
                    <p>Powered by Google Gemini</p>
                </footer>
            </div>
        </div>
    );
};

export default App;
