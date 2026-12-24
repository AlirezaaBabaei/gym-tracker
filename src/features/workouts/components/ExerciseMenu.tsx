import ArrowDownward from '@mui/icons-material/ArrowDownward';
import ArrowUpward from '@mui/icons-material/ArrowUpward';
import DeleteOutline from '@mui/icons-material/DeleteOutlined';
import MoreVert from '@mui/icons-material/MoreVert';
import IconButton from '@mui/material/IconButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { useState } from 'react';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';

type ExerciseMenuProps = {
  exerciseName: string;
  /** Missing for the first exercise, which is already at the top. */
  onMoveUp?: (() => void) | undefined;
  /** Missing for the last exercise. */
  onMoveDown?: (() => void) | undefined;
  onRemove: () => void;
};

/** Everything that acts on a whole exercise, kept well away from its sets. */
export function ExerciseMenu({ exerciseName, onMoveUp, onMoveDown, onRemove }: ExerciseMenuProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [askingToRemove, setAskingToRemove] = useState(false);
  const close = () => setAnchor(null);

  return (
    <>
      <IconButton
        aria-label={`Options for ${exerciseName}`}
        aria-haspopup="menu"
        aria-expanded={anchor !== null}
        onClick={(event) => setAnchor(event.currentTarget)}
        sx={{ ml: 'auto', width: 44, height: 44 }}
      >
        <MoreVert />
      </IconButton>
      <Menu anchorEl={anchor} open={anchor !== null} onClose={close}>
        {onMoveUp && (
          <MenuItem
            onClick={() => {
              close();
              onMoveUp();
            }}
          >
            <ListItemIcon>
              <ArrowUpward />
            </ListItemIcon>
            Move up
          </MenuItem>
        )}
        {onMoveDown && (
          <MenuItem
            onClick={() => {
              close();
              onMoveDown();
            }}
          >
            <ListItemIcon>
              <ArrowDownward />
            </ListItemIcon>
            Move down
          </MenuItem>
        )}
        <MenuItem
          onClick={() => {
            close();
            setAskingToRemove(true);
          }}
          sx={{ color: 'error.main' }}
        >
          <ListItemIcon sx={{ color: 'inherit' }}>
            <DeleteOutline />
          </ListItemIcon>
          Remove exercise
        </MenuItem>
      </Menu>
      <ConfirmDialog
        open={askingToRemove}
        title={`Remove ${exerciseName}?`}
        confirmLabel="Yes, remove"
        cancelLabel="No, keep it"
        onConfirm={onRemove}
        onCancel={() => setAskingToRemove(false)}
      >
        The exercise and all its sets leave this workout.
      </ConfirmDialog>
    </>
  );
}
