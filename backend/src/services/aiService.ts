interface ChatCompletionResponse {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
  [key: string]: unknown;
}

/**
 * Calls the Hugging Face Inference API with conversation history
 */
export const chatWithModelHistory = async (
  prompt: string,
  previousMessages?: Array<{ role: string; content: string }>
): Promise<string> => {
  //remove unused env variables
  const apiKey = process.env.HF_API_KEY || process.env.HUGGING_FACE_API_KEY;
  const model = (process.env.AI_MODEL || process.env.HF_MODEL || 'google/gemma-2-2b-it').trim();
  
  if (!apiKey) {
    throw new Error('Missing HF_API_KEY or HUGGING_FACE_API_KEY');
  }

  const url = 'https://router.huggingface.co/v1/chat/completions';

  // Build message array with system prompt, history, and new user message
  const messages = [
    {
      role: 'system',
      content: 'Eres un tutor de español nativo de España. IMPORTANTE: Debes responder SIEMPRE en español, sin importar el idioma en que te escriban. Ayuda a los usuarios a practicar español con conversaciones naturales, corrige sus errores con amabilidad, y enseña nuevo vocabulario. Usa el acento y modismos de España. Nunca respondas en inglés u otro idioma.'
    },
    ...(previousMessages || []),
    {
      role: 'user',
      content: prompt
    }
  ];

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: model,
      messages: messages,
      max_tokens: 256,
      temperature: 0.7
    })
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Hugging Face API error ${res.status}: ${text}`);
  }

  const data = await res.json() as ChatCompletionResponse;

  if (data && data.choices && Array.isArray(data.choices) && data.choices.length > 0) {
    const message = data.choices[0]?.message?.content;
    if (typeof message === 'string') {
      return message.trim();
    }
  }

  return JSON.stringify(data);
};

// Keep the old function for backward compatibility
export const chatWithModel = async (prompt: string): Promise<string> => {
  return chatWithModelHistory(prompt);
};