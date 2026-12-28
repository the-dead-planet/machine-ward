import type { Map } from "maplibre-gl";
import { hasTestTools } from "../../../../../cypress/support/test-tools";

describe("Route Story map markers", () => {
    (hasTestTools ? it : it.skip)("renders sample thumbnails on startup and after refresh", () => {
        let map: Map;
        cy.on("window:before:load", (window) => {
            window.addEventListener("machine-ward:test-tools", (event) => {
                (event as CustomEvent).detail.toolsStation.addTopTool("test:markers", (props: { map: Map }) => {
                    map = props.map;
                    return null;
                });
            }, { once: true });
        });
        const check = () => {
            cy.get('button[aria-label="Pan to image"]', { timeout: 20000 }).should("exist");
            cy.get('button[aria-label="Hide image layer"]', { timeout: 12000 }).should(() => {
                const id = "route-story-thumbnails";
                expect(map.getLayer(id)).to.exist;
                expect(map.isMoving()).to.equal(false);
                expect(map.queryRenderedFeatures({ layers: [id] }).length).to.be.greaterThan(0);
            });
        };
        cy.visit("/");
        check();
        cy.reload();
        check();
        cy.get('section[aria-label="Camera"] input[aria-label="Pitch"]').click().type("60{enter}");
        check();
    });
});
