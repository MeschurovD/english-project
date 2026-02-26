import { create } from 'zustand';

interface AnalysisResult {
  transcription: string;
  is_perfect: boolean;
  score: number;
  errors: Array<{
    word_or_phrase: string;
    correction: string;
    reason: string;
  }>;
}

interface AudioStore {
  inputText: string;
  setInputText: (text: string) => void;
  
  generatedAudioUrl: string | null;
  setGeneratedAudioUrl: (url: string | null) => void;
  
  isRecording: boolean;
  setIsRecording: (isRec: boolean) => void;
  
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  
  analysisResult: AnalysisResult | null;
  setAnalysisResult: (result: AnalysisResult | null) => void;
}

export const useAudioStore = create<AudioStore>((set) => ({
  inputText: "The quick brown fox jumps over the lazy dog",
  setInputText: (text) => set({ inputText: text }),
  
  generatedAudioUrl: null,
  setGeneratedAudioUrl: (url) => set({ generatedAudioUrl: url }),
  
  isRecording: false,
  setIsRecording: (isRec) => set({ isRecording: isRec }),
  
  isLoading: false,
  setIsLoading: (loading) => set({ isLoading: loading }),
  
  analysisResult: null,
  setAnalysisResult: (result) => set({ analysisResult: result }),
}));