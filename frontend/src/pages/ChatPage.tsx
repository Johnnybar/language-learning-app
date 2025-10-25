import ChatBox from '../components/ChatBox';
import AudioRecorder from '../components/AudioRecorder';
import { useState } from 'react';

/**
 * ChatPage composes the speech recorder with the chat. Recognized speech is
 * passed as a prefill into the chat input for quick sending or editing.
 * Inputs:
 *  - none
 * Output:
 *  - JSX.Element
 * Side effects:
 *  - none (delegates side effects to children)
 */
export default function ChatPage() {
  const [transcript, setTranscript] = useState('');

  return (
    <div>
      <h2>Chat</h2>
      <AudioRecorder onTranscript={setTranscript} />
      <ChatBox prefill={transcript} />
    </div>
  );
}
