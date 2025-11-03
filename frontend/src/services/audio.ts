/**
 * Voice I/O utilities.
 * - Speech Recognition via Web Speech API (Chrome). Fallbacks are TODO.
 * - Text-to-Speech via SpeechSynthesis.
 */

/**
 * Returns only the concatenated final transcript(s) from a SpeechRecognition event.
 * Inputs:
 *  - e: any, the Web Speech API result event
 * Output:
 *  - string, concatenated transcript of final segments ("" if none)
 * Side effects:
 *  - none (pure function)
 */
export const extractFinalTranscriptFromResultEvent = (e: any): string => {
  if (!e || !e.results) return '';
  let finalTranscript = '';
  for (let i = e.resultIndex; i < e.results.length; i++) {
    const result = e.results[i];
    if (result && result.isFinal && result[0] && typeof result[0].transcript === 'string') {
      finalTranscript += result[0].transcript;
    }
  }
  return finalTranscript;
};

/**
 * Starts continuous speech recognition and invokes onResult with final transcripts only.
 * Inputs:
 *  - onResult: (text: string) => void, callback for final recognized text
 * Output:
 *  - () => void, a function to stop recognition
 * Side effects:
 *  - Accesses Web Speech API and microphone
 */
export const startSpeechRecognition = (onResult: (text: string) => void) => {
  const SR: any = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
  if (!SR) throw new Error('SpeechRecognition not supported in this browser');
  const rec = new SR();
  rec.lang = 'es-ES'; // Spanish recognition
  rec.interimResults = true;
  rec.continuous = true;
  rec.onresult = (e: any) => {
    const finalTranscript = extractFinalTranscriptFromResultEvent(e);
    if (finalTranscript && finalTranscript.trim()) {
      onResult(finalTranscript);
    }
  };
  rec.start();
  return () => rec.stop();
};

/**
 * Speaks text using Google Cloud TTS via backend API.
 * Inputs:
 *  - text: string, content to speak
 *  - lang: string, BCP-47 language tag (default: 'es-ES')
 *  - voiceName: optional specific voice name to use
 * Output:
 *  - Promise<void>
 * Side effects:
 *  - Makes API call to backend TTS service and plays audio
 */
export const speak = async (text: string, lang = 'es-ES', voiceName?: string): Promise<void> => {
  // Remove emojis before speaking
  const textWithoutEmojis = text.replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F1E0}-\u{1F1FF}]/gu, '');
  
  if (!textWithoutEmojis.trim()) return; // Don't speak if only emojis
  const apiBase =
  (import.meta as any).env?.PROD
    ? window.location.origin
    : (import.meta as any).env?.VITE_API_BASE || 'http://localhost:3000';

  try {
    // Call backend TTS API
    const response = await fetch(`${apiBase}/tts/synthesize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: textWithoutEmojis,
        languageCode: lang,
        voiceName,
        ssmlGender: 'FEMALE',
        speakingRate: 0.9,
        pitch: 0.0,
      }),
    });

    if (!response.ok) {
      throw new Error(`TTS API error: ${response.status} ${response.statusText}`);
    }

    // Get audio blob from response
    const audioBlob = await response.blob();
    
    // Create audio URL and play
    const audioUrl = URL.createObjectURL(audioBlob);
    const audio = new Audio(audioUrl);
    
    // Clean up the URL after playing
    audio.onended = () => {
      URL.revokeObjectURL(audioUrl);
    };
    
    // Play the audio
    await audio.play();
    
  } catch (error) {
    console.error('TTS error:', error);
    
    // Fallback to browser SpeechSynthesis if TTS API fails
    console.log('Falling back to browser SpeechSynthesis...');
    fallbackSpeak(textWithoutEmojis, lang);
  }
};

/**
 * Fallback function using browser SpeechSynthesis when TTS API is unavailable.
 * Inputs:
 *  - text: string, content to speak
 *  - lang: string, BCP-47 language tag
 * Output:
 *  - void
 * Side effects:
 *  - Uses window.speechSynthesis to play audio
 */
const fallbackSpeak = (text: string, lang: string) => {
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = lang;
  
  // Try to find a Spanish voice
  const voices = window.speechSynthesis.getVoices();
  const spanishVoice = voices.find(v => v.lang === 'es-ES' || v.lang.startsWith('es-ES'));
  if (spanishVoice) utter.voice = spanishVoice;
  
  utter.rate = 0.9; // Slightly slower for language learners
  utter.pitch = 1.0;
  
  window.speechSynthesis.speak(utter);
};