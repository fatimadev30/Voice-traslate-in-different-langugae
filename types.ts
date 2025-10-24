
export interface Language {
  code: string;
  name: string;
}

export type TranslationResult = {
  detectedLanguage: string;
  translatedText: string;
}
