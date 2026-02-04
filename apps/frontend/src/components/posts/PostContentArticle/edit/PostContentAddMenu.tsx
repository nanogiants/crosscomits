import Button from '@mui/material/Button';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { FunctionComponent, MouseEvent, useMemo, useState } from 'react';

import { ArticleContent } from '../../../../services/api/posts';

interface Props {
  onAdd: (type: ArticleContent['type']) => void;
}

export const PostContentAddMenu: FunctionComponent<Props> = ({ onAdd }) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  const options: {
    type: ArticleContent['type'];
    label: string;
  }[] = useMemo(() => {
    return [
      { type: 'text', label: 'Text' },
      { type: 'link', label: 'Link' },
    ];
  }, []);

  return (
    <div>
      <Button
        id="basic-button"
        aria-controls={open ? 'basic-menu' : undefined}
        aria-haspopup="true"
        aria-expanded={open ? 'true' : undefined}
        onClick={handleClick}>
        Inhalt hinzufügen
      </Button>
      <Menu
        id="basic-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        MenuListProps={{
          'aria-labelledby': 'basic-button',
        }}>
        {options.map(option => (
          <MenuItem
            key={option.type}
            onClick={() => {
              onAdd(option.type);
              handleClose();
            }}>
            {option.label}
          </MenuItem>
        ))}
      </Menu>
    </div>
  );
};
