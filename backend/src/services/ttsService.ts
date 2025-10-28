/**
 * Text-to-Speech service using Google Cloud TTS API
 */

import { TextToSpeechClient } from '@google-cloud/text-to-speech';

// Initialize the TTS client with credentials from environment variables
const getCredentials = () => {
  const credentialsJson = process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON;
  
  if (credentialsJson) {
    try {
      return JSON.parse(credentialsJson);
    } catch (error) {
      console.error('Failed to parse GOOGLE_APPLICATION_CREDENTIALS_JSON:', error);
      return undefined;
    }
  }
  
  return undefined;
};

// Initialize the TTS client
const ttsClient = process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON 
  ? new TextToSpeechClient({ credentials: getCredentials() })
  : new TextToSpeechClient(); // Will use Application Default Credentials if available

export interface TTSOptions {
  text: string;
  languageCode?: string;
  voiceName?: string;
  ssmlGender?: 'NEUTRAL' | 'MALE' | 'FEMALE';
  speakingRate?: number;
  pitch?: number;
}

export interface TTSResponse {
  audioContent: Buffer;
  contentType: string;
}

/**
 * Converts text to speech using Google Cloud TTS
 * @param options TTS configuration options
 * @returns Promise<TTSResponse> Audio buffer and content type
 */
export const synthesizeSpeech = async (options: TTSOptions): Promise<TTSResponse> => {
  const {
    text,
    languageCode = 'es-ES',
    voiceName,
    ssmlGender = 'FEMALE',
    speakingRate = 0.9,
    pitch = 0.0
  } = options;

  // Remove emojis before speaking (same logic as frontend)
  const textWithoutEmojis = text.replace(
    /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F1E0}-\u{1F1FF}]/gu,
    ''
  );

  if (!textWithoutEmojis.trim()) {
    throw new Error('No text content to synthesize after emoji removal');
  }

  const request = {
    input: { text: textWithoutEmojis },
    voice: {
      languageCode,
      name: voiceName || undefined, // Use specific voice if provided
      ssmlGender,
    },
    audioConfig: {
      audioEncoding: 'MP3' as const,
      speakingRate,
      pitch,
    },
  };

  try {
    const [response] = await ttsClient.synthesizeSpeech(request);
    
    if (!response.audioContent) {
      throw new Error('No audio content received from TTS service');
    }

    return {
      audioContent: Buffer.from(response.audioContent),
      contentType: 'audio/mpeg'
    };
  } catch (error) {
    console.error('TTS synthesis error:', error);
    throw new Error(`TTS synthesis failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

/**
 * Gets available voices for a specific language
 * @param languageCode Language code (e.g., 'es-ES')
 * @returns Promise<Array> List of available voices
 */
export const getAvailableVoices = async (languageCode: string = 'es-ES') => {
  try {
    const [result] = await ttsClient.listVoices({
      languageCode,
    });
    
    return result.voices || [];
  } catch (error) {
    console.error('Error fetching voices:', error);
    throw new Error(`Failed to fetch voices: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};
