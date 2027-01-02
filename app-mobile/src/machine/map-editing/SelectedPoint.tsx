import { type FC, useRef } from "react";
import { StyleSheet, View, type HostInstance } from "react-native";
import { formatMapEditPoint, type MapEditPoint } from "@apparatus";
import { Icons } from "@ui";
import { Button, HudConnector, OctagonalPanel, Readout } from "@mobile-ui";

const styles = StyleSheet.create({
    popup: { padding: 6 },
    popupContent: { alignItems: "center", gap: 4 },
    connectorGap: { height: 24 },
});

interface SelectedPointProps {
    label: string;
    point: MapEditPoint;
    remove: () => void;
}

export const SelectedPoint: FC<SelectedPointProps> = ({
    label,
    point,
    remove,
}) => {
    const anchor = useRef<HostInstance>(null);
    const popup = useRef<HostInstance>(null);

    return (
        <HudConnector fromRef={anchor} toRef={popup} fromAnchor="bottom" toAnchor="bottom" color="tertiary" dashed>
            <View ref={popup} collapsable={false}>
                <OctagonalPanel color="tertiary" variant="fill-inverse" style={styles.popup}>
                    <View style={styles.popupContent}>
                        <Readout numeric>{formatMapEditPoint(point)}</Readout>
                        <Button
                            size="xs"
                            color="glitch"
                            icon={Icons.NounProject.Garbage}
                            onPress={remove}
                        >
                            {label}
                        </Button>
                    </View>
                </OctagonalPanel>
            </View>
            <View ref={anchor} collapsable={false} pointerEvents="none" style={styles.connectorGap} />
        </HudConnector>
    );
};
