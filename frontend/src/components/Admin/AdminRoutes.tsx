import { Navigate, Outlet, Route, Routes } from 'react-router';
import { AdminProvider } from '../../contexts/AdminContext';
import AIChat from './AIChat';
import AdminDashboard from './AdminDashboard';
import AdminLogin from './AdminLogin';
import { AdminShell } from './AdminShell';
import { RequireAdmin } from './RequireAdmin';
import TopicEditor from './TopicEditor';

/** Everything under /admin. Loaded on demand, and only in builds where the admin is enabled. */
function AdminRoutes() {
  return (
    <AdminProvider>
      <Routes>
        <Route path="login" element={<AdminLogin />} />
        {/* Old addresses */}
        <Route path="dashboard" element={<Navigate to="/admin" replace />} />
        <Route path="ai-chat" element={<Navigate to="/admin/ai" replace />} />
        <Route
          element={
            <RequireAdmin>
              <AdminShell>
                <Outlet />
              </AdminShell>
            </RequireAdmin>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="topics/new" element={<TopicEditor />} />
          <Route path="topics/:topicId/edit" element={<TopicEditor />} />
          <Route path="ai" element={<AIChat />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Routes>
    </AdminProvider>
  );
}

export default AdminRoutes;
