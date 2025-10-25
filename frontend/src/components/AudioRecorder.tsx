import { useRef, useState } from 'react';
import { startSpeechRecognition } from '../services/audio';

/**
 * AudioRecorder toggles browser speech recognition and emits final transcripts via onTranscript.
 * Inputs:
 *  - onTranscript: (t: string) => void, callback receiving final recognized text
 * Output:
 *  - JSX.Element
 * Side effects:
 *  - Accesses microphone and Web Speech API while recording
 */
const AudioRecorder = ({ onTranscript }: { onTranscript: (t: string) => void }) => {
  const stopRef = useRef<null | (() => void)>(null);
  const [isRec, setIsRec] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Starts speech recognition and stores a stop handle.
   * Inputs: none
   * Output: void
   * Side effects: initializes recognition, updates component state
   */
  const start = () => {
    try {
      stopRef.current = startSpeechRecognition((t) => onTranscript(t));
      setIsRec(true);
    } catch (e: any) {
      setError(e.message || 'Speech recognition not supported');
    }
  };

  /**
   * Stops active speech recognition session.
   * Inputs: none
   * Output: void
   * Side effects: stops recognition, updates component state
   */
  const stop = () => {
    stopRef.current?.();
    setIsRec(false);
  };

  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <button onClick={isRec ? stop : start}>{isRec ? 'Stop' : 'Start'} Voice</button>
      {error && <span style={{ color: 'crimson' }}>{error}</span>}
    </div>
  );
};

export default AudioRecorder;
