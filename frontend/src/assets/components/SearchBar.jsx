import * as React from 'react';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import SearchIcon from '@mui/icons-material/Search';


export default function SearchBar({ onSearch, placeholder = "Enter ticker..." }) {
    const [query, setQuery] = React.useState('');

    const submit = (e) => {
        e.preventDefault();
        const trimmedQuery = query.trim(); 
        if (!trimmedQuery) return;
        onSearch?.(trimmedQuery);
    };

    return (
        <form onSubmit={submit}>
            <TextField
                fullWidth
                placeholder={placeholder}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                InputProps={{
                    endAdornment: (
                        <InputAdornment position="end">
                            <IconButton type="submit" aria-label="search">
                                <SearchIcon />
                            </IconButton>
                        </InputAdornment>
                    ),
                }}
            />
        </form>
    )
}
