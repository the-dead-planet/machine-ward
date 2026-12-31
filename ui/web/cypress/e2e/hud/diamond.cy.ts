describe("Diamond", () => {
    it("keeps the anchor stable and the insertion preview hollow", () => {
        cy.visit("/iframe.html?id=hud-diamond--gallery&viewMode=story");
        cy.get("#storybook-root tbody tr").first().find("svg").should("have.length", 6).should((handles) => {
            const [point, hovered, selected, dragging, insertion, disabled] = handles;
            const bounds = point.getBoundingClientRect();
            const diameter = (handle: Element) => handle.querySelector("polygon")!.getBoundingClientRect().width;
            expect([point, hovered, selected, dragging].map(diameter)).to.deep.equal([10, 12, 16, 16]);

            for (const handle of [selected, dragging, insertion]) {
                expect(handle.getBoundingClientRect().width).to.equal(bounds.width);
                expect(handle.getBoundingClientRect().height).to.equal(bounds.height);
                expect(getComputedStyle(handle).pointerEvents).to.equal("none");
            }

            expect(selected.querySelectorAll("polygon").length).to.be.greaterThan(point.querySelectorAll("polygon").length);
            expect(insertion.querySelectorAll("polygon")).not.to.be.empty;
            expect(insertion.querySelector('polygon:not([fill="none"])')).to.be.null;
            expect(getComputedStyle(disabled).opacity).to.equal("1");
            expect(getComputedStyle(disabled).getPropertyValue("--appearance-disabled-surface").trim()).not.to.equal("");
            expect(getComputedStyle(disabled.querySelector("polygon:last-child")!).fill).not.to.equal(getComputedStyle(point.querySelector("polygon:last-child")!).fill);
        });
        cy.get("#storybook-root tbody tr td:nth-child(3) svg").should((handles) => {
            expect(handles).to.have.length(8);
            const fills = (handle: Element) => Array.from(handle.querySelectorAll("polygon"), polygon => getComputedStyle(polygon).fill);
            const [casing, frame, separator, center] = fills(handles[0]);
            expect(casing).not.to.equal(separator);
            expect(frame).to.equal(center);

            for (const handle of handles) {
                const colors = fills(handle);
                expect(colors[0]).to.equal(casing);
                expect(colors[2]).to.equal(separator);
                expect(colors[1]).to.equal(colors[3]);
            }
        });
    });

    it("transitions size around a fixed center", () => {
        const storyId = "hud-diamond--gallery";
        const selector = "#storybook-root tbody tr:first-child td:first-child svg";
        cy.visit(`/iframe.html?id=${storyId}&viewMode=story`);
        cy.get(selector).then(([svg]) => {
            const started = cy.stub().as("started");
            svg.addEventListener("transitionstart", started);
            const reduced = svg.ownerDocument.defaultView!.matchMedia("(prefers-reduced-motion: reduce)").matches;
            cy.window().its("__STORYBOOK_PREVIEW__.channel").invoke("emit", "updateStoryArgs", {
                storyId,
                updatedArgs: { size: "lg" },
            });
            cy.get(selector).should(([surface]) => {
                const bounds = surface.getBoundingClientRect();
                const point = surface.querySelector("polygon")!.getBoundingClientRect();
                expect(point.width).to.be.closeTo(14, 0.01);
                expect(point.left + point.width / 2).to.be.closeTo(bounds.left + bounds.width / 2, 0.01);
            });
            cy.get("@started").should(reduced ? "not.have.been.called" : "have.been.called");
        });
    });
});
