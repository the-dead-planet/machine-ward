import { hasTestTools, visitWithTestTools } from '../../../cypress/support/test-tools';

describe("Map attribution", () => {
    (hasTestTools ? it : it.skip)("keeps the rotated attribution at the bottom-left of the available map", () => {
        cy.viewport(1200, 800);
        let hideInterface: () => void;
        visitWithTestTools((toolsStation, visibility$) => {
            hideInterface = () => visibility$.next('hidden');
            toolsStation.addToolPanel("test:attribution-panel", {
                title: { n: "cartomancer", t: "carto-config" },
                icon: "",
                placement: "left",
                contentComponent: () => "Attribution test panel",
            });
        });
        cy.get('button[aria-label="Carto config"]', { timeout: 20000 }).last().click();
        cy.get('button[aria-labelledby="map-style-label"]').click();
        cy.contains('[role="option"]', /^OpenStreetMap$/).click();

        const gridArea = (area: string) => cy.get("div").filter((_index, element) =>
            getComputedStyle(element).gridArea === area,
        ).first();

        gridArea("left-toolbar").then(($panel) => {
            if ($panel[0].getBoundingClientRect().width < 100) {
                cy.wrap($panel).find("button").first().click();
            }
        });
        cy.get('button[aria-label="Play"]', { timeout: 20000 }).should("be.visible");
        gridArea("left-toolbar").should(($panel) => {
            expect($panel[0].getBoundingClientRect().width).to.be.greaterThan(100);
        });

        cy.get('a[aria-label="OpenStreetMap"]', { timeout: 20000 })
            .should("be.visible")
            .and("have.attr", "href", "https://openstreetmap.org/copyright")
            .should(($link) => {
                const link = $link[0];
                const container = $link.parents().toArray().find((element) => getComputedStyle(element).transform !== "none")!;
                const matrix = new DOMMatrix(getComputedStyle(container).transform);
                expect(matrix.a).to.be.closeTo(0, 0.001);
                expect(matrix.b).to.be.closeTo(-1, 0.001);
                expect(matrix.c).to.be.closeTo(1, 0.001);
                expect(matrix.d).to.be.closeTo(0, 0.001);

                const layer = container.parentElement!.parentElement!.getBoundingClientRect();
                expect(container.parentElement!.getBoundingClientRect().left - layer.left).to.be.closeTo(4, 0.5);
                const bounds = link.getBoundingClientRect();
                const leftPanel = [...link.ownerDocument.querySelectorAll("div")]
                    .find((element) => getComputedStyle(element).gridArea === "left-toolbar")!.getBoundingClientRect();
                const bottomPanel = [...link.ownerDocument.querySelectorAll("div")]
                    .find((element) => getComputedStyle(element).gridArea === "bottom-toolbar")!.getBoundingClientRect();
                expect(bounds.left).to.be.at.least(leftPanel.right - 1);
                expect(bounds.left - layer.left).to.be.within(0, 24);
                expect(bounds.bottom).to.be.at.most(bottomPanel.top);
                expect(layer.bottom - bounds.bottom).to.be.within(0, 160);
                expect(bottomPanel.height).to.be.greaterThan(50);
            });
        cy.then(() => hideInterface());
        cy.get('a[aria-label="OpenStreetMap"]').should("be.visible");
    });
});
