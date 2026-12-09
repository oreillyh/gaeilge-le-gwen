import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { AppRoutes } from '../App';
import { AdminProvider } from '../contexts/AdminContext';

/** Renders the app's routes at the given path, without a real browser URL. */
export function renderApp(path: string) {
  return render(
    <AdminProvider>
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </AdminProvider>,
  );
}
