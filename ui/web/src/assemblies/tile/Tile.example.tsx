import type { TileStoryProps } from '@ui';
import { Tile, Button } from '../../index';

export type TileExampleProps = TileStoryProps & {
    onAction: () => void;
    onReset: () => void;
};

export default function Example({
    color, highlightColor, variant, highlighted, disabled, interactive, activeGlow, elevation, onAction, onReset, ...args
}: TileExampleProps) {
    return (
        <Tile
            {...args}
            panelProps={{ color, highlightColor, variant, highlighted, disabled, interactive, activeGlow, elevation }}
            append={<Button size={args.size} color={color} disabled={disabled} onClick={onAction}>Info</Button>}
            actions={(size, variants) => [
                <Button key="reset" size={size} color={color} variant={variants.inactive} disabled={disabled} onClick={onReset}>Reset</Button>,
                <Button key="highlight" size={size} color={color} variant={variants.active} disabled={disabled} onClick={onAction}>Highlight</Button>,
            ]}
        />
    );
}
