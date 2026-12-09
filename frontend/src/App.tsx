import { BrowserRouter, Routes, Route } from 'react-router';
import { AdminProvider } from './contexts/AdminContext';
import { AppShell } from './components/layout/AppShell';
import Topics from './components/Topics/Topics';
import TopicViewer from './components/Topics/TopicViewer';
import Lessons from './components/Lessons/Lessons';
import Contact from './components/Contact/Contact';
import NotFound from './components/NotFound/NotFound';
import AdminLogin from './components/Admin/AdminLogin';
import AdminDashboard from './components/Admin/AdminDashboard';
import AIChat from './components/Admin/AIChat';

export function AppRoutes() {
  return (
    <div className="flex min-h-screen">
      <Routes>
        {/* Admin routes: their own full-page layout */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/ai-chat" element={<AIChat />} />

        {/* Learner routes: inside the app shell (top bar, phone tab bar) */}
        <Route
          path="*"
          element={
            <AppShell>
              <Routes>
                <Route path="/" element={<Topics />} />
                <Route path="/topici" element={<Topics />} />
                <Route path="/topici/:topicId/:section?" element={<TopicViewer />} />
                <Route path="/aiseanna" element={<Lessons />} />
                <Route path="/teagmhail" element={<Contact />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </AppShell>
          }
        />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <AdminProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AdminProvider>
  );
}

export default App;
