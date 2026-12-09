import { useState } from 'react';
import { ThemeName } from '@ui';
import { ThemeSelect } from '../../index';

export default () => {
    const [value, setValue] = useState(ThemeName.Default);
    return <ThemeSelect mode="dark" value={value} onChange={setValue} />;
};
