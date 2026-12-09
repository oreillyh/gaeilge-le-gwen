import { act, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { AppRoutes } from '../App';

/**
 * Renders the app's routes at the given path, without a real browser URL.
 * Awaited inside act() so pages that suspend while content loads can finish.
 */
export async function renderApp(path: string) {
  let result: ReturnType<typeof render> | undefined;
  await act(async () => {
    result = render(
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>,
    );
  });
  if (!result) throw new Error('renderApp: render did not run');
  return result;
}
