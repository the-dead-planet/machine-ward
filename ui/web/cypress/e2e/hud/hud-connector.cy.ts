describe("HUD connector", () => {
    it("keeps the glow aligned with the dashes", () => {
        cy.visit("/iframe.html?id=hud-hudconnector--playground&viewMode=story&args=dashed:true;activeGlow:animate-borders-glow");
        cy.get('#storybook-root svg[data-dashed] polyline').should((lines) => {
            expect(lines).to.have.length(2);
            expect(getComputedStyle(lines[0]).strokeDasharray).to.equal("2px, 2px");
            expect(getComputedStyle(lines[1]).strokeDasharray).to.equal("2px, 2px");
            expect(getComputedStyle(lines[0]).animationName).to.equal("none");
        });
    });
});
