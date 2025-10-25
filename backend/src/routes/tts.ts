/**
 * Text-to-Speech routes
 */

import { Router, Request, Response } from 'express';
import { synthesizeSpeech, getAvailableVoices } from '../services/ttsService';

const router = Router();

/**
 * POST /tts/synthesize
 * Converts text to speech and returns audio buffer
 */
router.post('/synthesize', async (req: Request, res: Response) => {
  try {
    const { 
      text, 
      languageCode = 'es-ES', 
      voiceName, 
      ssmlGender = 'FEMALE',
      speakingRate = 0.9,
      pitch = 0.0 
    } = req.body;

    if (!text || typeof text !== 'string') {
      return res.status(400).json({ 
        error: 'Text is required and must be a string' 
      });
    }

    const result = await synthesizeSpeech({
      text,
      languageCode,
      voiceName,
      ssmlGender,
      speakingRate,
      pitch
    });

    // Set appropriate headers for audio response
    res.set({
      'Content-Type': result.contentType,
      'Content-Length': result.audioContent.length.toString(),
      'Cache-Control': 'no-cache'
    });

    res.send(result.audioContent);
  } catch (error) {
    console.error('TTS route error:', error);
    res.status(500).json({ 
      error: error instanceof Error ? error.message : 'TTS synthesis failed' 
    });
  }
});

/**
 * GET /tts/voices
 * Returns available voices for a language
 */
router.get('/voices', async (req: Request, res: Response) => {
  try {
    const { languageCode = 'es-ES' } = req.query;
    
    const voices = await getAvailableVoices(languageCode as string);
    
    res.json({ 
      voices: voices.map(voice => ({
        name: voice.name,
        languageCode: voice.languageCodes?.[0],
        ssmlGender: voice.ssmlGender,
        naturalSampleRateHertz: voice.naturalSampleRateHertz
      }))
    });
  } catch (error) {
    console.error('Voices route error:', error);
    res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Failed to fetch voices' 
    });
  }
});

export default router;
