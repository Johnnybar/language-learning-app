import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { speak } from '../services/audio';

/**
 * Synchronizes the controlled input value with a new prefill value.
 * Inputs:
 *  - currentInput: string, the current value held in the input state
 *  - newPrefill: string, the latest external prefill value (e.g., speech transcript)
 * Output:
 *  - string, the next input value to set
 * Side effects:
 *  - none (pure function)
 */
export const deriveNextInputFromPrefill = (currentInput: string, newPrefill: string): string => {
  if (!newPrefill) return currentInput;
  if (newPrefill === currentInput) return currentInput;
  return newPrefill;
};

/**
 * ChatBox component renders a chat UI with input and message list, and sends prompts to the backend.
 * Inputs:
 *  - prefill?: string, optional text to pre-populate the input (e.g., speech transcript)
 * Output:
 *  - JSX.Element
 * Side effects:
 *  - Performs network requests to the chat API when sending messages
 *  - Invokes text-to-speech for assistant replies
 */
const ChatBox = ({ prefill = '' }: { prefill?: string }) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setInput((prev) => deriveNextInputFromPrefill(prev, prefill));
  }, [prefill]);

  useEffect(() => {
    if (prefill && prefill.trim() && prefill === input) {
      // Auto-send when the input has been updated to the latest prefill
      void send();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefill, input]);

  /**
   * Sends the current input to the chat API, appends user/assistant messages, and speaks the reply.
   * Inputs:
   *  - none (uses component state)
   * Output:
   *  - Promise<void>
   * Side effects:
   *  - Network request to the chat endpoint
   *  - Updates component state and triggers TTS
   */
  const send = async () => {
    if (!input.trim()) return;
    const userText = input;
    setInput('');
    const newMessages = [...messages, { role: 'user' as const, content: userText }];
    setMessages(newMessages);
    setLoading(true);
    try {
      const { data } = await api.post('/chat', { 
        prompt: userText,
        messages: messages // Send previous messages for context
      });
      const reply = data.reply ?? '(no reply)';
      setMessages((m) => [...m, { role: 'assistant', content: reply }]);
      // Speak the reply asynchronously (don't await to avoid blocking UI)
      //change to south american spanish
      speak(reply, 'es-419').catch(error => {
        console.error('TTS playback error:', error);
      });
    } catch (e: any) {
      setMessages((m) => [...m, { role: 'assistant', content: 'Error contacting chat API.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div style={{ border: '1px solid #ccc', padding: 8, minHeight: 200, marginBottom: 8, maxHeight: 400, overflowY: 'auto' }}>
        {messages.map((m, i) => (
          <div key={i} style={{ margin: '6px 0' }}>
            <strong>{m.role}:</strong> {m.content}
          </div>
        ))}
        {loading && <div>...</div>}
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          style={{ flex: 1 }}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Escribe tu mensaje..."
          onKeyDown={(e) => e.key === 'Enter' && send()}
        />
        <button onClick={send}>Send</button>
      </div>
    </div>
  );
};

export default ChatBox;