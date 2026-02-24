import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Setup from './pages/Setup';
import Chat from './pages/Chat';
import DiaryPreview from './pages/DiaryPreview';
import DiaryDetail from './pages/DiaryDetail';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-cream">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/setup" element={<Setup />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/diary/preview" element={<DiaryPreview />} />
          <Route path="/diary/:id" element={<DiaryDetail />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
