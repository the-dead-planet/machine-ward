import type { ComponentProps } from 'react';
import { useRef, useState } from 'react';
import { Popup, Button } from '../../index';

export default function Example(args: ComponentProps<typeof Popup>) {
    const anchor = useRef(null);
    const [visible, setVisible] = useState(false);
    return <>
        <Button ref={anchor} onClick={() => setVisible(!visible)}>Toggle popup</Button>
        <Popup
            {...args}
            anchor={anchor}
            visible={visible}
            onClose={() => setVisible(false)}
            actions={{ primary: { label: 'Close', onPress: () => setVisible(false) } }}
        />
    </>;
}
