import type { FeatureCollection, LineString } from "geojson";
import type { GeoJSONSource, Map } from "maplibre-gl";
import { hasTestTools } from "../../../../../cypress/support/test-tools";

describe("Manual route editor", () => {
    it("keeps GPS read-only and restores a manually drawn draft after reload", () => {
        let map: Map;
        const pendingLineId = "route-story-manual-pending-line";
        cy.visit("/", { onBeforeLoad: window => {
            window.localStorage.clear();
            window.localStorage.setItem("cartomancer:map-style", JSON.stringify({ id: "background" }));
            if (hasTestTools) {
                window.addEventListener("machine-ward:test-tools", (event) => {
                    (event as CustomEvent).detail.toolsStation.addTopTool("test:pending-line", (props: { map: Map }) => {
                        map = props.map;
                        return null;
                    });
                }, { once: true });
            }
        } });
        cy.get('button[aria-label="Replace file with GPS tracks"]', { timeout: 20000 }).should("be.enabled");
        cy.get('button[aria-label="Draw route"]').should("not.exist");
        cy.get('button[aria-label="Purge story"]').click();
        cy.get('[role="dialog"]').contains("button", "Purge story").click();
        cy.get('button[aria-label="Draw route"]').click();
        cy.get('[data-testid="map-canvas"]').should("have.attr", "data-map-border", "fade-in-out");
        cy.get('[role="radiogroup"][aria-label="Map editing tool"]').should(([group]) => {
            const container = group.closest('[class*="top-tools"]');
            expect(container).not.to.be.null;
            expect(group.getBoundingClientRect().left - container!.getBoundingClientRect().left).to.be.closeTo(8, 1);
        });
        cy.get('[role="radio"][aria-label="Draw line"]').should("have.attr", "aria-checked", "true");
        cy.contains('[data-testid="map-guide-hints"]', "Click or tap the map to add a point.").should("be.visible");
        cy.get(".maplibregl-canvas").click(220, 210);
        cy.get('button[aria-label="Select point 1"]').should("have.attr", "aria-pressed", "false");
        cy.get('[data-testid="map-guide-hints"] li').first().should("have.text", "Click or tap the map to add a point.");
        cy.get('[data-testid="map-guide-hints"] li').should(rows => {
            expect(rows.toArray().filter(row => row.textContent?.endsWith("Undo"))).to.have.length(1);
        });
        cy.contains('.maplibregl-marker button', "Delete point").should("not.exist");
        cy.get(".maplibregl-canvas").click(360, 250);
        cy.get('button[aria-label="Select point 2"]').should("have.attr", "aria-pressed", "false");
        cy.contains('.maplibregl-marker button', "Delete point").should("not.exist");
        cy.get('button[aria-label^="Select point "]').should("have.length", 2).then(([first, second]) => {
            const start = first.getBoundingClientRect();
            const end = second.getBoundingClientRect();
            const diamond = first.querySelector("polygon")!;
            const defaultWidth = diamond.getBoundingClientRect().width;
            if (hasTestTools) {
                const cursorX = (end.left + end.right) / 2 + 40;
                const cursorY = (end.top + end.bottom) / 2 + 60;
                cy.get(".maplibregl-canvas").trigger("mousemove", {
                    eventConstructor: "MouseEvent", clientX: cursorX, clientY: cursorY,
                });
                cy.get(".maplibregl-canvas").should(([canvas]) => {
                    expect(map.getPaintProperty(pendingLineId, "line-dasharray")).to.be.an("array").and.not.be.empty;
                    const data = map.getSource<GeoJSONSource>(pendingLineId)?.serialize().data as FeatureCollection<LineString>;
                    const [from, to] = data.features[0].geometry.coordinates.map(([lng, lat]) => map.project([lng, lat]));
                    const bounds = canvas.getBoundingClientRect();
                    expect(from.x + bounds.left).to.be.closeTo((end.left + end.right) / 2, 2);
                    expect(from.y + bounds.top).to.be.closeTo((end.top + end.bottom) / 2, 2);
                    expect(to.x + bounds.left).to.be.closeTo(cursorX, 2);
                    expect(to.y + bounds.top).to.be.closeTo(cursorY, 2);
                });
            }
            cy.get(".maplibregl-canvas").trigger("mousemove", {
                eventConstructor: "MouseEvent",
                clientX: (start.left + start.right) / 2,
                clientY: (start.top + start.bottom) / 2,
            });
            cy.get('button[aria-label="Select point 1"] polygon').first().should(([point]) => {
                expect(point.getBoundingClientRect().width).to.be.greaterThan(defaultWidth + 1);
            });
            if (hasTestTools) {
                cy.get(".maplibregl-canvas").should(() => {
                    const data = map.getSource<GeoJSONSource>(pendingLineId)?.serialize().data;
                    expect(data).to.have.property("features").that.is.empty;
                });
            }
            const clientX = (start.left + start.right + end.left + end.right) / 4;
            const clientY = (start.top + start.bottom + end.top + end.bottom) / 4;
            cy.get(".maplibregl-canvas").trigger("mousemove", { eventConstructor: "MouseEvent", clientX, clientY });
            cy.get(".maplibregl-canvas").should("have.css", "cursor", "pointer");
            cy.get('button[aria-label="Select point 1"] polygon').first().should(([point]) => {
                expect(point.getBoundingClientRect().width).to.be.closeTo(defaultWidth, 0.5);
            });
            cy.get('.maplibregl-marker[class*="preview"] svg').should(([diamond]) => {
                const bounds = diamond.getBoundingClientRect();
                expect(bounds.left + bounds.width / 2).to.be.closeTo(clientX, 2);
                expect(bounds.top + bounds.height / 2).to.be.closeTo(clientY, 2);
            });
            cy.get(".maplibregl-canvas").trigger("mousedown", { eventConstructor: "MouseEvent", clientX, clientY, button: 0, buttons: 1 });
            cy.get(".maplibregl-canvas").trigger("mousemove", { eventConstructor: "MouseEvent", clientX, clientY: clientY + 45, buttons: 1 });
            cy.get(".maplibregl-canvas").trigger("mouseup", { eventConstructor: "MouseEvent", clientX, clientY: clientY + 45, button: 0 });
        });
        cy.get('button[aria-label^="Select point "]').should("have.length", 3);
        cy.get('button[aria-label="Select point 2"]').then(([point]) => {
            const bounds = point.getBoundingClientRect();
            const clientX = bounds.left + bounds.width / 2;
            const clientY = bounds.top + bounds.height / 2;
            cy.wrap(point).trigger("mousedown", { eventConstructor: "MouseEvent", clientX, clientY, button: 0, buttons: 1 });
            cy.get(".maplibregl-canvas").trigger("mousemove", { eventConstructor: "MouseEvent", clientX, clientY: clientY + 30, buttons: 1 });
            cy.get("body").type("{ctrl}z");
            cy.get(".maplibregl-canvas").trigger("mouseup", { eventConstructor: "MouseEvent", clientX, clientY: clientY + 30, button: 0 });
        });
        cy.get('button[aria-label^="Select point "]').should("have.length", 2);
        cy.get('button[aria-label="Redo"]').click();
        cy.get('button[aria-label^="Select point "]').should("have.length", 3);
        cy.get('[role="radio"][aria-label="Select point"]').click().should("have.attr", "aria-checked", "true");
        cy.contains('[data-testid="map-guide-hints"]', "Click or tap the map to add a point.").should("not.exist");
        cy.get('[role="radio"][aria-label="Draw line"]').should("have.attr", "aria-checked", "false");
        cy.get('button[aria-label="Select point 2"]').then(([point]) => {
            const bounds = point.getBoundingClientRect();
            const clientX = bounds.left + bounds.width / 2;
            const clientY = bounds.top + bounds.height / 2;
            cy.wrap(point).trigger("mousedown", { eventConstructor: "MouseEvent", clientX, clientY, button: 0, buttons: 1 });
            cy.get(".maplibregl-canvas").trigger("mousemove", { eventConstructor: "MouseEvent", clientX, clientY: clientY + 30, buttons: 1 });
            cy.wrap(point).trigger("mouseup", { eventConstructor: "MouseEvent", clientX, clientY: clientY + 30, button: 0 });
            cy.wrap(point).trigger("click", { eventConstructor: "MouseEvent", detail: 1, clientX, clientY: clientY + 30 });
            cy.get('button[aria-label="Select point 2"]').should(button => {
                expect(button[0].getBoundingClientRect().top).to.be.closeTo(bounds.top + 30, 2);
            });
        });
        cy.contains('.maplibregl-marker button', "Delete point").should("not.exist");
        cy.get('button[aria-label="Select point 2"]').click();
        cy.contains('.maplibregl-marker', /-?\d+\.\d{6}, -?\d+\.\d{6}/).should("be.visible");
        cy.get('.maplibregl-marker svg[data-dashed] polyline').should(([line]) => {
            expect(line.getBoundingClientRect().height).to.be.greaterThan(0);
            expect(line.closest("svg")!.getBoundingClientRect().height).to.be.greaterThan(0);
            expect(getComputedStyle(line).strokeDasharray).not.to.equal("none");
        });
        cy.contains('.maplibregl-marker button', "Delete point").click();
        cy.get('button[aria-label^="Select point "]').should("have.length", 2);
        cy.get('button[aria-label="Expand"]').click();
        cy.get('button[aria-label="Play"]').should("be.visible").and("be.disabled");
        cy.get('button[aria-label="Start surveilling"]').should("be.disabled");
        cy.get('button[aria-label="Select point 2"]').click();
        cy.contains('.maplibregl-marker button', "Delete point").click();
        cy.get('button[aria-label="Done"]').click();
        cy.get('.maplibregl-marker[class*="draft-point"]').should("have.length", 1).and("be.visible");
        cy.contains('[role="status"][data-appearance-color="hazard"]', "Add another point to play or record.").should("exist");
        cy.get('button[aria-label="Add images"]').should("be.disabled");
        cy.get('button[aria-label="Play"]').should("be.disabled");
        cy.get('button[aria-label="Start surveilling"]').should("be.disabled");

        cy.get('button[aria-label^="Notices"]').click();
        cy.get('[data-testid="notice-popup"]').contains('button', 'Edit route').click();
        cy.get('.maplibregl-marker[class*="draft-point"]').should("not.exist");
        cy.get('[role="radio"][aria-label="Draw line"]').should("have.attr", "aria-checked", "true");
        cy.get('button[aria-label="Undo"]').click();
        cy.get('button[aria-label="Done"]').click();
        cy.contains('[role="status"]', "Add another point to play or record.").should("not.exist");
        cy.get('[data-testid="map-canvas"]').should("not.have.attr", "data-map-border");
        cy.get('button[aria-label="Play"]').should("be.enabled").click();

        cy.reload();
        cy.get('button[aria-label="Draw route"]', { timeout: 20000 }).click();
        cy.get('button[aria-label^="Select point "]').should("have.length", 2);
        cy.get('button[aria-label="Done"]').click();
        cy.get('button[aria-label="Add images"]').should("be.enabled");
        const image = document.createElement("canvas").toDataURL().split(",")[1];
        cy.get('input[aria-label="Add images"]').selectFile({
            contents: Cypress.Buffer.from(image, "base64"), fileName: "photo.png", mimeType: "image/png",
        }, { force: true });
        cy.get('button[aria-label="Draw route"]').should("be.enabled").click();
        for (const index of [2, 1]) {
            cy.get(`button[aria-label="Select point ${index}"]`).click();
            cy.contains('.maplibregl-marker button', "Delete point").click();
        }
        cy.get('button[aria-label="Done"]').click();
        cy.get('button[aria-label="Draw route"]').should("be.enabled").click();
        cy.get('button[aria-label="Undo"]').click();
        cy.get('button[aria-label="Undo"]').click();
        cy.get('button[aria-label^="Select point "]').should("have.length", 2);
    });
});
