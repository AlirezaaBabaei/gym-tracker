import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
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

  it('removes one set on its own, and an exercise only after a yes', async () => {
    const user = userEvent.setup();
    openApp();
    await user.click(await screen.findByRole('button', { name: 'Start workout' }));
    const log = await addExercise(user, 'Barbell Squat');
    await user.type(within(log).getByLabelText('Reps, set 1'), '5');
    await user.type(within(log).getByLabelText('Reps, set 3'), '7');

    await user.click(within(log).getByRole('button', { name: 'Remove set 1' }));
    expect(within(log).queryByLabelText('Reps, set 3')).not.toBeInTheDocument();
    expect(within(log).getByLabelText('Reps, set 2')).toHaveValue('7');

    expect(screen.getByText('Set 1 removed (5 reps)')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(within(log).getByLabelText('Reps, set 1')).toHaveValue('5');
    expect(within(log).getByLabelText('Reps, set 3')).toHaveValue('7');
    await user.click(within(log).getByRole('button', { name: 'Remove set 1' }));

    // The last set stays; the exercise has its own button.
    await user.click(within(log).getByRole('button', { name: 'Remove set 1' }));
    expect(within(log).queryByRole('button', { name: /^Remove set/ })).not.toBeInTheDocument();

    await user.click(within(log).getByRole('button', { name: 'Options for Barbell Squat' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Remove exercise' }));
    await user.click(await screen.findByRole('button', { name: 'No, keep it' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(within(log).getByLabelText('Reps, set 1')).toHaveValue('7');

    await user.click(within(log).getByRole('button', { name: 'Options for Barbell Squat' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Remove exercise' }));
    await user.click(await screen.findByRole('button', { name: 'Yes, remove' }));
    expect(screen.queryByRole('region', { name: 'Barbell Squat' })).not.toBeInTheDocument();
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

describe('a past workout', () => {
  const pushDay = {
    id: 'push-day',
    name: 'Push day',
    startedAt: '2026-01-05T17:00:00.000Z',
    finishedAt: '2026-01-05T18:00:00.000Z',
    exercises: [
      {
        id: 'press',
        exerciseId: 'my-press',
        exerciseName: 'My press',
        sets: [{ id: 'press-1', weightKg: 60, reps: 8 }],
      },
    ],
  };

  it.each([
    ['Fill in the numbers', '60', '8'],
    ['Leave the numbers empty', '', ''],
  ])('can be repeated: %s', async (choice, weight, reps) => {
    localStorage.setItem('gymtracker.workouts', JSON.stringify([pushDay]));
    const user = userEvent.setup();
    openApp();
    await user.click(await screen.findByRole('button', { name: 'Repeat Push day' }));
    await user.click(await screen.findByRole('button', { name: new RegExp(`^${choice}`) }));

    const weightField = await screen.findByLabelText('Weight in kg, set 1');
    expect(weightField).toHaveValue(weight);
    expect(weightField).toHaveAttribute('placeholder', '60');
    expect(screen.getByLabelText('Reps, set 1')).toHaveValue(reps);
    expect(screen.getByRole('button', { name: 'Set 1 done' })).not.toBePressed();
    expect(screen.getByLabelText('Workout name')).toHaveValue('Push day');
  });

  it('can move to another date', async () => {
    localStorage.setItem('gymtracker.workouts', JSON.stringify([pushDay]));
    const user = userEvent.setup();
    openApp('/history/push-day');
    await user.click(await screen.findByRole('button', { name: 'Change date' }));
    fireEvent.change(await screen.findByLabelText('Date'), { target: { value: '2025-12-30' } });
    await user.click(screen.getByRole('button', { name: 'Save date' }));
    expect(await screen.findByText(/^30 Dec 2025 at/)).toBeInTheDocument();
  });
});

describe('exercise search', () => {
  it('closes the phone keyboard on its search key, and keeps the results', async () => {
    const user = userEvent.setup();
    openApp('/exercises');
    const search = await screen.findByRole('searchbox');
    await user.type(search, 'Ab Roller');
    expect(search).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(search).not.toHaveFocus();
    expect(search).toHaveValue('Ab Roller');
    expect(await screen.findByRole('link', { name: /^Ab Roller/ })).toBeInTheDocument();
  });
});

describe('custom exercises', () => {
  it('renames one everywhere, including past workouts', async () => {
    const press = { id: 'my-press', name: 'My pres', muscle: 'chest', equipment: 'machine' };
    localStorage.setItem(
      'gymtracker.customExercises',
      JSON.stringify([{ ...press, custom: true }]),
    );
    localStorage.setItem(
      'gymtracker.workouts',
      JSON.stringify([
        {
          id: 'push-day',
          name: 'Push day',
          startedAt: '2026-01-05T17:00:00.000Z',
          finishedAt: '2026-01-05T18:00:00.000Z',
          exercises: [
            {
              id: 'press',
              exerciseId: 'my-press',
              exerciseName: 'My pres',
              sets: [{ id: 'press-1', weightKg: 60, reps: 8 }],
            },
          ],
        },
      ]),
    );
    const user = userEvent.setup();
    openApp('/exercises/my-press');

    await user.click(await screen.findByRole('button', { name: 'Change name' }));
    const field = await screen.findByLabelText('Name');
    await user.clear(field);
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    await user.type(field, 'My press');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByRole('heading', { name: 'My press' })).toBeInTheDocument();

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await user.click(screen.getByRole('link', { name: 'History' }));
    expect(await screen.findByText('My press')).toBeInTheDocument();
  });

  it('adds one, finds it again, and deletes it', async () => {
    const user = userEvent.setup();
    openApp('/exercises');

    await user.type(await screen.findByRole('searchbox'), 'Garage sled push');
    await user.click(await screen.findByRole('button', { name: 'Add your own exercise' }));
    await user.selectOptions(screen.getByLabelText('Main muscle'), 'Quads');
    await user.click(screen.getByRole('button', { name: 'Save exercise' }));
    expect(await screen.findByRole('heading', { name: 'Garage sled push' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Delete exercise' }));
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Yes, delete' }),
    );
    await user.type(await screen.findByRole('searchbox'), 'Garage sled push');
    expect(await screen.findByText('No exercise matches that search.')).toBeInTheDocument();
  });
});
