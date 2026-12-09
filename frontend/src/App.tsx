import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router';
import { AppShell } from './components/layout/AppShell';
import Topics from './components/Topics/Topics';
import TopicViewer from './components/Topics/TopicViewer';
import Lessons from './components/Lessons/Lessons';
import Contact from './components/Contact/Contact';
import NotFound from './components/NotFound/NotFound';

// __ADMIN_ENABLED__ is a build-time literal, so production builds drop the admin code entirely
const AdminRoutes = __ADMIN_ENABLED__ ? lazy(() => import('./components/Admin/AdminRoutes')) : null;

export function AppRoutes() {
  return (
    <div className="flex min-h-screen">
      <Routes>
        {AdminRoutes && (
          <Route
            path="/admin/*"
            element={
              <Suspense fallback={<p className="p-8 text-muted">Loading admin…</p>}>
                <AdminRoutes />
              </Suspense>
            }
          />
        )}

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
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
