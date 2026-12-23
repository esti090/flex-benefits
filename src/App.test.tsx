import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { createMockApi } from './api/benefitsApi';
import App from './App';

const setup = () => {
  const user = userEvent.setup();
  render(<App api={createMockApi({ latencyMs: 0 })} />);
  return { user };
};

describe('App', () => {
  it('loads the monthly budget', async () => {
    setup();
    expect(await screen.findByText(/left of/)).toBeInTheDocument();
  });

  it('shows an error when the amount exceeds the available balance', async () => {
    const { user } = setup();
    await user.click(await screen.findByRole('button', { name: /Transport pass/ }));
    await user.type(screen.getByLabelText('Amount (€)'), '5000');
    await user.click(screen.getByRole('button', { name: 'Request allocation' }));

    expect(await screen.findByText(/You can only allocate up to/)).toBeInTheDocument();
    expect(screen.getByLabelText('Amount (€)')).toHaveAttribute('aria-invalid', 'true');
  });

  it('submits a request and adds it to the history as pending', async () => {
    const { user } = setup();
    await user.click(await screen.findByRole('button', { name: /Transport pass/ }));
    await user.type(screen.getByLabelText('Amount (€)'), '20');
    await user.click(screen.getByRole('button', { name: 'Request allocation' }));

    expect(await screen.findByText(/Request sent/)).toBeInTheDocument();
    const history = screen.getByRole('region', { name: "This month's requests" });
    expect(within(history).getAllByText('Transport pass')).toHaveLength(2);
  });

  it('filters benefits by text', async () => {
    const { user } = setup();
    await user.type(await screen.findByRole('searchbox'), 'nursery');
    expect(screen.queryByRole('button', { name: /Meal card/ })).not.toBeInTheDocument();
  });
});
