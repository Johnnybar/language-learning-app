import { useEffect, useState } from 'react';
import { api } from '../services/api';

type Item = { id: number; user_id: string; term: string; translation: string; notes: string | null; created_at: string };

export default function VocabPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [term, setTerm] = useState('');
  const [translation, setTranslation] = useState('');
  const [notes, setNotes] = useState('');

  async function load() {
    const { data } = await api.get('/vocab');
    setItems(data.items || []);
  }

  async function add() {
    if (!term || !translation) return;
    await api.post('/vocab', { term, translation, notes });
    setTerm('');
    setTranslation('');
    setNotes('');
    load();
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div>
      <h2>Vocabulary</h2>
      <div style={{ display: 'grid', gap: 8, maxWidth: 520, marginBottom: 16 }}>
        <input placeholder="Term (Spanish)" value={term} onChange={(e) => setTerm(e.target.value)} />
        <input placeholder="Translation" value={translation} onChange={(e) => setTranslation(e.target.value)} />
        <input placeholder="Notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} />
        <button onClick={add}>Save word</button>
      </div>
      <ul>
        {items.map((it) => (
          <li key={it.id}>
            <strong>{it.term}</strong> — {it.translation} {it.notes ? `(${it.notes})` : ''}
          </li>
        ))}
      </ul>
    </div>
  );
}
