'use client';

import { useEffect, useRef, useState } from 'react';
import { DICTATION_LANGUAGES, type DictationLangId } from '@/lib/constants/safety';

interface SpeechRecognitionResultAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionResultAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error?: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

export type DictationTarget = 'chat' | 'assessment';

/**
 * Manages continuous multilingual voice dictation via the browser Web Speech API.
 * Keeps the microphone active across natural pauses until explicitly stopped.
 */
export function useVoiceDictation(
  dictationLang: DictationLangId,
  onTranscript: (target: DictationTarget, text: string) => void
) {
  const [listeningTarget, setListeningTarget] = useState<DictationTarget | null>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const manualStopRef = useRef(false);

  useEffect(() => {
    return () => {
      manualStopRef.current = true;
      recognitionRef.current?.stop();
    };
  }, []);

  const stopDictation = () => {
    manualStopRef.current = true;
    recognitionRef.current?.stop();
    setListeningTarget(null);
  };

  const toggleDictation = (target: DictationTarget, existingText: string) => {
    setSpeechError(null);

    if (listeningTarget === target) {
      stopDictation();
      return;
    }

    manualStopRef.current = true;
    recognitionRef.current?.stop();

    const win = window as Window & {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    const SpeechRecognitionClass = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRecognitionClass) {
      setSpeechError('Voice dictation is not supported in this browser. Try Chrome or Edge.');
      return;
    }

    const selectedLangConfig = DICTATION_LANGUAGES.find(l => l.id === dictationLang);
    const recognition = new SpeechRecognitionClass();
    recognition.lang = selectedLangConfig?.code ?? 'hi-IN';
    recognition.interimResults = true;
    recognition.continuous = true;

    let baseText = existingText.trim();
    let latestCombined = baseText;

    recognition.onresult = (event) => {
      const spoken = Array.from(event.results)
        .map(result => result[0]?.transcript?.trim() ?? '')
        .filter(Boolean)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      latestCombined = baseText && spoken ? `${baseText} ${spoken}` : spoken || baseText;
      onTranscript(target, latestCombined);
    };

    recognition.onerror = (event) => {
      const err = event?.error;
      if (err === 'no-speech' || err === 'aborted') {
        return;
      }
      manualStopRef.current = true;
      setSpeechError(
        err === 'not-allowed'
          ? 'Microphone permission denied. Please allow mic access in your browser.'
          : 'Could not capture audio. Please check your microphone.'
      );
      setListeningTarget(null);
    };

    recognition.onend = () => {
      if (!manualStopRef.current) {
        baseText = latestCombined;
        try {
          recognition.start();
          return;
        } catch {
          // Browser prevented restart; end session cleanly
        }
      }
      setListeningTarget(null);
    };

    manualStopRef.current = false;
    recognitionRef.current = recognition;
    setListeningTarget(target);
    recognition.start();
  };

  return { listeningTarget, speechError, toggleDictation, stopDictation };
}
