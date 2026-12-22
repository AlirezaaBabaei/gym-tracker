import Box from '@mui/material/Box';
import type { Equipment } from '../exercise';
import bands from '../pictures/bands.svg';
import barbell from '../pictures/barbell.svg';
import bodyweight from '../pictures/bodyweight.svg';
import cable from '../pictures/cable.svg';
import dumbbell from '../pictures/dumbbell.svg';
import ezBar from '../pictures/ez-bar.svg';
import kettlebell from '../pictures/kettlebell.svg';
import machine from '../pictures/machine.svg';
import other from '../pictures/other.svg';
import smith from '../pictures/smith.svg';

export const EQUIPMENT_PICTURES: Record<Equipment, string> = {
  barbell,
  dumbbell,
  machine,
  smith,
  cable,
  bodyweight,
  'ez-bar': ezBar,
  kettlebell,
  bands,
  other,
};

type EquipmentPictureProps = {
  /** Up to four are shown together, two by two. */
  equipment: Equipment | Equipment[];
  size: number;
};

/** Decorative: the equipment is always named in text nearby. */
export function EquipmentPicture({ equipment, size }: EquipmentPictureProps) {
  const pictures = [equipment].flat().slice(0, 4);
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: pictures.length > 1 ? '1fr 1fr' : '1fr',
        alignContent: 'center',
        width: size,
        height: size,
        flexShrink: 0,
        p: `${size * 0.08}px`,
        borderRadius: `${Math.round(size * 0.2)}px`,
        bgcolor: 'picture.ground',
      }}
    >
      {pictures.map((picture) => (
        <img
          key={picture}
          src={EQUIPMENT_PICTURES[picture]}
          alt=""
          style={{ display: 'block', width: '100%', aspectRatio: '1' }}
        />
      ))}
    </Box>
  );
}
