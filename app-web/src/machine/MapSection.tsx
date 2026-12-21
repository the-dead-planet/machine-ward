import type * as maplibregl from "maplibre-gl";
import { FC, useEffect, useState } from "react";
import classNames from "classnames";
import { useMapSection, useSelectedStyleTheme } from "@apparatus";
import { useWebMachineWard } from "@web-apparatus";
import { useSubjectState } from "@tinker-chest";
import { MapCanvas } from "./map-canvas/MapCanvas";
import { MapToolsGridAreas } from "./map-tools-grid/MapToolsGridAreas";
import { Popups } from "./Popups";
import { createMap } from "./map";
import { ErrorBoundary, ThemeContext, VisibilityContext } from "@ui";
import { Attributions } from "../attributions/Attributions";
import styles from './machine.module.css';

export const MapSection: FC = () => {
    const [map, setMap] = useState<maplibregl.Map>();
    const { cartomancer, canvasInterfaceVisibility$ } = useWebMachineWard();
    const selectedStyleTheme = useSelectedStyleTheme(cartomancer);
    const [overlays] = useSubjectState(cartomancer.overlays$);
    const [canvasInterfaceVisibility] = useSubjectState(canvasInterfaceVisibility$);
    const hideInterface = canvasInterfaceVisibility === 'hidden';
    const { handleError } = useMapSection();

    useEffect(() => {
        const m = createMap();
        setMap(m);
        cartomancer.map = m;

        return () => {
            cartomancer.map = null;
            setMap(undefined);
            requestAnimationFrame(() => m.remove());
        };
    }, []);

    return (
        <div className={styles.machine}>
            {map ? (
                <ErrorBoundary onError={handleError}>
                    <ThemeContext.Provider value={selectedStyleTheme}>
                        <MapCanvas map={map}>
                            {[...overlays.entries()].map(([id, OverlayComponent]) => (
                                <ErrorBoundary key={id} onError={handleError}>
                                    <OverlayComponent key={id} map={map} />
                                </ErrorBoundary>
                            ))}
                        </MapCanvas>
                    </ThemeContext.Provider>
                </ErrorBoundary>
            ) : null}
            <VisibilityContext.Provider value={canvasInterfaceVisibility}>
                <div
                    data-testid="canvas-interface"
                    className={classNames(styles['canvas-interface'], {
                        [styles['canvas-interface-hidden']]: hideInterface,
                    })}
                    inert={hideInterface}
                    aria-hidden={hideInterface}
                >
                    <ThemeContext.Provider value={selectedStyleTheme}>
                        <ErrorBoundary onError={handleError}>
                            <Popups map={map} />
                        </ErrorBoundary>
                    </ThemeContext.Provider>
                    <MapToolsGridAreas map={map} selectedStyleTheme={selectedStyleTheme} />
                </div>
            </VisibilityContext.Provider>
            <ThemeContext.Provider value={selectedStyleTheme}>
                <div className={styles['attribution-layer']}>
                    <Attributions />
                </div>
            </ThemeContext.Provider>
        </div>
    );
};
