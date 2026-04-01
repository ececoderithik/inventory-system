import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeToggle } from './ThemeToggle';
import { createTestStore, TestProvider } from '../test-utils';

describe('ThemeToggle', () => {
  it('toggles between light and dark', () => {
    const store = createTestStore({
      theme: { mode: 'light' },
    });

    render(
      <TestProvider store={store}>
        <ThemeToggle />
      </TestProvider>,
    );

    expect(screen.getByRole('button')).toHaveTextContent('Dark Mode');
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toHaveTextContent('Light Mode');
  });
});
