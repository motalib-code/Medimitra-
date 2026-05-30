import { Routes, Route, Navigate } from 'react-router-dom';
import CareLinkDashboard from './pages/CareLink/Dashboard';
import VideoCall from './pages/CareLink/VideoCall';

function App() {
  return (
    <div className="app-container">
      <Routes>
        <Route path="/" element={<Navigate to="/carelink" replace />} />
        <Route path="/carelink" element={<CareLinkDashboard />} />
        <Route path="/carelink/video" element={<VideoCall />} />
      </Routes>
    </div>
  );
}

export default App;
