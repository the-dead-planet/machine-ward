import type { Map } from "maplibre-gl";
import { hasTestTools } from "../../../../../cypress/support/test-tools";

interface ToolsStation {
    addToolPanel(id: string, panel: { title: { n: string; t: string }; icon: string; placement: "left"; contentComponent: (props: { map: Map }) => string }): void;
    activeLeftPanelToolId$: { next(id: string): void };
    measuredToolbarHeights$: { value: { notices: number; bottomPanel: number } };
    leftToolPanelSizeRef: { current: HTMLElement | null };
    rightToolPanelSizeRef: { current: HTMLElement | null };
    bottomSecondaryToolPanelSizeRef: { current: HTMLElement | null };
}

describe("Route Story route fitting", () => {
    (hasTestTools ? it : it.skip)("keeps all projected route bounds clear of asymmetric panels at a rotated high pitch", () => {
        let station: ToolsStation;
        let map: Map;
        let routeFitCompleted = false;
        cy.viewport(1280, 900);
        cy.visit("/", {
            onBeforeLoad: (window) => {
                window.localStorage.clear();
                window.localStorage.setItem("cartomancer:map-style", JSON.stringify({ id: "background" }));
                window.localStorage.setItem("application-settings", JSON.stringify({ language: "en" }));
                window.localStorage.setItem("animatrix:controls", JSON.stringify({
                    followCurrentPointPosition: false,
                    cameraBearing: 3,
                    cameraPitch: 60,
                }));
                window.addEventListener("machine-ward:test-tools", (event) => {
                    station = (event as CustomEvent<{ toolsStation: ToolsStation }>).detail.toolsStation;
                    station.addToolPanel("test:route-fit-panel", {
                        title: { n: "cartomancer", t: "carto-config" },
                        icon: "",
                        placement: "left",
                        contentComponent: (props) => {
                            map = props.map;
                            return "Route fit panel";
                        },
                    });
                }, { once: true });
            },
        });
        const fit = 'button[aria-label="Pan to whole route at end"]';
        cy.get(fit, { timeout: 20000 }).should("exist");
        cy.get('button[aria-label="Replace file with GPS tracks"]', { timeout: 20000 }).should("be.enabled");
        cy.then(() => station.activeLeftPanelToolId$.next("test:route-fit-panel"));
        cy.contains("Route fit panel").should("be.visible");
        cy.wrap(null).should(() => {
            expect(map.getBearing()).to.be.closeTo(3, 0.1);
            expect(map.getPitch()).to.be.closeTo(60, 0.1);
        });
        cy.then(() => { map.snapToNorth(); });
        cy.get('section[aria-label="Camera"] input[aria-label="Bearing"]').should("have.value", "0");
        cy.window().should(({ localStorage }) => {
            expect(JSON.parse(localStorage.getItem("animatrix:controls")!).cameraBearing).to.equal(0);
        });
        cy.get('section[aria-label="Camera"] input[aria-label="Bearing"]').click().type("45{enter}");
        cy.then(() => {
            map.on("moveend", (event) => {
                if ((event as unknown as { cameraSource?: string }).cameraSource === "route-fit") {
                    routeFitCompleted = true;
                }
            });
        });
        cy.get('input[aria-label="Replace file with GPS tracks"]').selectFile({
            fileName: "bounds.gpx",
            contents: Cypress.Buffer.from(`<gpx><trk><trkseg>
                <trkpt lat="38.7" lon="-9.2"><time>2030-04-03T17:00:00Z</time></trkpt>
                <trkpt lat="38.8" lon="-9.1"><time>2030-04-03T17:01:00Z</time></trkpt>
            </trkseg></trk></gpx>`),
        }, { force: true });
        cy.get('[role="dialog"]').within(() => {
            cy.contains("label", "Replace track").click();
            cy.contains("button", "Apply").click();
        });
        cy.wrap(null).should(() => {
            expect(routeFitCompleted, "route fit completed").to.equal(true);
            expect(map.isMoving()).to.equal(false);
            expect(map.getBearing()).to.be.closeTo(45, 1);
            expect(map.getPitch()).to.be.closeTo(60, 1);
            const canvas = map.getContainer().getBoundingClientRect();
            const left = station.leftToolPanelSizeRef.current?.clientWidth ?? 0;
            const right = station.rightToolPanelSizeRef.current?.clientWidth ?? 0;
            const bottom = station.measuredToolbarHeights$.value.bottomPanel + (station.bottomSecondaryToolPanelSizeRef.current?.clientHeight ?? 0);
            const top = station.measuredToolbarHeights$.value.notices;
            expect(left).to.be.greaterThan(right + 100);
            expect(bottom).to.be.greaterThan(top);
            for (const longitude of [-9.2, -9.1]) {
                for (const latitude of [38.7, 38.8]) {
                    const point = map.project([longitude, latitude]);
                    expect(point.x).to.be.within(left + 50, canvas.width - right - 50);
                    expect(point.y).to.be.within(top + 50, canvas.height - bottom - 50);
                }
            }
        });
    });
});
