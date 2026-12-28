import { ComponentProps, FC } from "react";
import { G, Line, Text } from "react-native-svg";
import { resolveMobileFont } from "@mobile-ui";
import { FontType } from "@ui";
import type { getCompassMarkings } from "@the-dead-planet/machine-ward-gears-route-story-common";

const tickFont = resolveMobileFont(FontType.Numeric).fontFamily;
const cardinalFont = resolveMobileFont(FontType.Numeric, 700).fontFamily;

export const DialText: FC<ComponentProps<typeof Text> & { halo: string; cardinal?: boolean }> = ({
    halo, cardinal, ...props
}) => (
    <G textAnchor="middle" fontFamily={cardinal ? cardinalFont : tickFont}>
        <Text {...props} stroke={halo} strokeWidth={2} strokeLinejoin="round" />
        <Text {...props} />
    </G>
);

interface Props {
    markings: ReturnType<typeof getCompassMarkings>;
    compact: boolean;
    color: string;
    outline: string;
    halo: string;
}

export const CameraCompass: FC<Props> = ({ markings, compact, color, outline, halo }) => (
    <>
        {markings.map(({ label, cardinal, start, end, position }) => {
            const fontSize = cardinal ? (compact ? 12 : 10) : (compact ? 10 : 8);
            return (
                <G key={label}>
                    {!cardinal && <Line x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke={color} />}
                    <DialText
                        halo={halo}
                        x={position.x}
                        y={position.y + fontSize / 3}
                        fontSize={fontSize}
                        cardinal={cardinal}
                        fill={outline}
                    >
                        {label}
                    </DialText>
                </G>
            );
        })}
    </>
);
