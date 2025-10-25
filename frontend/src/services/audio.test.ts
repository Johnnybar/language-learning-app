import { describe, it, expect } from 'vitest';
import { extractFinalTranscriptFromResultEvent } from './audio';

/**
 * Tests for extractFinalTranscriptFromResultEvent
 * Inputs: mock SpeechRecognitionEvent-like object
 * Output: concatenated final transcript
 * Side effects: none
 */
describe('extractFinalTranscriptFromResultEvent', () => {
  it('returns empty string when there are no final results', () => {
    const e: any = { resultIndex: 0, results: [{ isFinal: false, 0: { transcript: 'hola' } }] };
    expect(extractFinalTranscriptFromResultEvent(e)).toBe('');
  });

  it('concatenates final transcripts from resultIndex onward', () => {
    const e: any = {
      resultIndex: 1,
      results: [
        { isFinal: true, 0: { transcript: 'ignored ' } }, // before resultIndex
        { isFinal: true, 0: { transcript: 'buenos ' } },
        { isFinal: false, 0: { transcript: 'dias' } },
        { isFinal: true, 0: { transcript: 'dias' } }
      ]
    };
    expect(extractFinalTranscriptFromResultEvent(e)).toBe('buenos dias');
  });
});



