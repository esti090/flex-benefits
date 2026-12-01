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
  it('carga el presupuesto del mes', async () => {
    setup();
    expect(await screen.findByText(/disponibles de/)).toBeInTheDocument();
  });

  it('muestra un error si el importe supera el disponible', async () => {
    const { user } = setup();
    await user.click(await screen.findByRole('button', { name: /Abono de transporte/ }));
    await user.type(screen.getByLabelText('Importe (€)'), '5000');
    await user.click(screen.getByRole('button', { name: 'Solicitar asignación' }));

    expect(await screen.findByText(/Solo puedes asignar hasta/)).toBeInTheDocument();
    expect(screen.getByLabelText('Importe (€)')).toHaveAttribute('aria-invalid', 'true');
  });

  it('envía una solicitud y la añade al historial como pendiente', async () => {
    const { user } = setup();
    await user.click(await screen.findByRole('button', { name: /Abono de transporte/ }));
    await user.type(screen.getByLabelText('Importe (€)'), '20');
    await user.click(screen.getByRole('button', { name: 'Solicitar asignación' }));

    expect(await screen.findByText(/Solicitud enviada/)).toBeInTheDocument();
    const history = screen.getByRole('region', { name: 'Solicitudes del mes' });
    expect(within(history).getAllByText('Abono de transporte')).toHaveLength(2);
  });

  it('filtra beneficios por texto', async () => {
    const { user } = setup();
    await user.type(await screen.findByRole('searchbox'), 'guardería');
    expect(screen.queryByRole('button', { name: /Tarjeta restaurante/ })).not.toBeInTheDocument();
  });
});
