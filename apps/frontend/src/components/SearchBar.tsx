import SearchIcon from '@mui/icons-material/Search';
import { alpha, Button, InputBase, styled } from '@mui/material';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { ROUTE_SEGEMENTS } from '../router';

const Search = styled('div')(({ theme }) => ({
  position: 'relative',
  borderRadius: theme.shape.borderRadius,
  '&:hover': {
    backgroundColor: alpha(theme.palette.common.white, 0.25),
  },
  marginLeft: 0,
  width: '100%',
  [theme.breakpoints.up('sm')]: {
    marginLeft: theme.spacing(1),
    width: 'auto',
  },
  display: 'flex',
}));

const StyledInputBase = styled(InputBase)(({ theme }) => ({
  color: 'inherit',
  width: '100%',
  '& .MuiInputBase-input': {
    padding: theme.spacing(1, 1, 1, 0),
    // vertical padding + font size from searchIcon
    paddingLeft: `calc(1em + ${theme.spacing(4)})`,
    transition: theme.transitions.create('width'),
    [theme.breakpoints.up('sm')]: {
      width: '12ch',
      '&:focus': {
        width: '20ch',
      },
    },
  },
}));

const SearchIconWrapper = styled('div')(({ theme }) => ({
  padding: theme.spacing(0, 2),
  height: '100%',
  position: 'absolute',
  pointerEvents: 'none',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
}));

export const SearchBar = () => {
  const [showFocussedState, setshowFocussedState] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { t } = useTranslation();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleSearch = (e: any) => {
    e.preventDefault();

    if (query.trim() === '') return;

    navigate(`${ROUTE_SEGEMENTS.SEARCH}?q=${query}`);
    setQuery('');
    e.target.blur();
  };

  return (
    <Search>
      {!showFocussedState && query === '' && (
        <SearchIconWrapper>
          <SearchIcon />
        </SearchIconWrapper>
      )}
      <StyledInputBase
        type="text"
        value={query}
        onFocus={() => setshowFocussedState(true)}
        onBlur={() => setshowFocussedState(false)}
        onChange={e => setQuery(e.target.value)}
        onKeyUp={e => {
          if (e.key === 'Enter') {
            handleSearch(e);
          }
        }}
        placeholder={t('common.search')}
      />
      {(showFocussedState || query !== '') && (
        <Button size="medium" variant="contained" color="primary" onMouseDown={handleSearch} onPointerDown={handleSearch}>
          <SearchIcon />
        </Button>
      )}
    </Search>
  );
};
