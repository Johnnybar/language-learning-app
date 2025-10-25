import { Routes, Route, Link, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import ChatPage from './pages/ChatPage';
import VocabPage from './pages/VocabPage';
import { useAuth } from './hooks/useAuth';

export default function App() {
  const { session, signOut } = useAuth();

  return (
    <div style={{ fontFamily: 'system-ui', maxWidth: 960, margin: '0 auto', padding: 16 }}>
      <nav style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
        <Link to="/">Chat</Link>
        <Link to="/vocab">Vocabulary</Link>
        {!session ? <Link to="/login">Login</Link> : <button onClick={signOut}>Sign out</button>}
      </nav>
      <Routes>
        <Route path="/login" element={!session ? <LoginPage /> : <Navigate to="/" replace />} />
        <Route path="/" element={session ? <ChatPage /> : <Navigate to="/login" replace />} />
        <Route path="/vocab" element={session ? <VocabPage /> : <Navigate to="/login" replace />} />
      </Routes>
    </div>
  );
}
