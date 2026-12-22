import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { routes } from './routes';

function openApp(path = '/') {
  return render(<App router={createMemoryRouter(routes, { initialEntries: [path] })} />);
}

async function addExercise(user: ReturnType<typeof userEvent.setup>, name: string) {
  await user.click(await screen.findByRole('button', { name: 'Add exercise' }));
  const picker = await screen.findByRole('dialog', { name: 'Add exercise' });
  await user.type(within(picker).getByRole('searchbox'), name);
  const [row] = await within(picker).findAllByRole('button', { name: new RegExp(`^${name}`) });
  if (!row) throw new Error(`No exercise called ${name}`);
  await user.click(row);
  return screen.findByRole('region', { name });
}

describe('logging a workout', () => {
  it('saves ticked sets, then offers them as last time’s numbers', async () => {
    const user = userEvent.setup();
    openApp();

    await user.click(await screen.findByRole('button', { name: 'Start workout' }));
    let log = await addExercise(user, 'Barbell Squat');

    await user.type(within(log).getByLabelText('Weight in kg, set 1'), '100');
    await user.type(within(log).getByLabelText('Reps, set 1'), '5{Enter}');
    expect(within(log).getByRole('button', { name: 'Set 1 done' })).toBePressed();

    // The second set is ticked untouched, so it repeats the first.
    await user.click(within(log).getByRole('button', { name: 'Set 2 done' }));
    await user.click(screen.getByRole('button', { name: 'Finish workout' }));

    expect(await screen.findByRole('button', { name: 'Delete workout' })).toBeInTheDocument();
    expect(screen.getAllByText('100 × 5')).toHaveLength(2);

    await user.click(screen.getByRole('link', { name: 'Train' }));
    await user.click(await screen.findByRole('button', { name: 'Start workout' }));
    log = await addExercise(user, 'Barbell Squat');
    expect(within(log).getAllByText('100 × 5')).toHaveLength(2);
    expect(within(log).getByLabelText('Weight in kg, set 1')).toHaveAttribute('placeholder', '100');
  });

  it('asks for numbers instead of ticking an empty set', async () => {
    const user = userEvent.setup();
    openApp();
    await user.click(await screen.findByRole('button', { name: 'Start workout' }));
    const log = await addExercise(user, 'Barbell Squat');
    await user.click(within(log).getByRole('button', { name: 'Set 1 done' }));
    expect(within(log).getByRole('alert')).toHaveTextContent('Enter the weight first.');
    expect(screen.queryByRole('button', { name: 'Finish workout' })).not.toBeInTheDocument();
  });

  it('keeps the workout in progress when the app is reopened', async () => {
    const user = userEvent.setup();
    const { unmount } = openApp();
    await user.click(await screen.findByRole('button', { name: 'Start workout' }));
    const log = await addExercise(user, 'Barbell Squat');
    await user.type(within(log).getByLabelText('Reps, set 1'), '5');
    unmount();

    openApp('/workout');
    expect(await screen.findByLabelText('Reps, set 1')).toHaveValue('5');
  });
});

describe('custom exercises', () => {
  it('adds one, finds it again, and deletes it', async () => {
    const user = userEvent.setup();
    openApp('/exercises');

    await user.type(await screen.findByRole('searchbox'), 'Garage sled push');
    await user.click(await screen.findByRole('button', { name: 'Add your own' }));
    await user.selectOptions(screen.getByLabelText('Main muscle'), 'Quads');
    await user.click(screen.getByRole('button', { name: 'Save exercise' }));
    expect(await screen.findByRole('heading', { name: 'Garage sled push' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Delete exercise' }));
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete exercise' }),
    );
    await user.type(await screen.findByRole('searchbox'), 'Garage sled push');
    expect(await screen.findByText('No exercise matches that search.')).toBeInTheDocument();
  });
});
