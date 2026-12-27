describe("Icon credits", () => {
    it("combines icon, creator and license filters", () => {
        cy.visit("/iframe.html?id=design-system-icon--icons-with-creators&viewMode=story");
        cy.get('input[placeholder="Glitch"]').type("plusmini");
        cy.contains("th", "PlusMini").should("be.visible");
        cy.contains("th", "RouteTime").should("not.exist");
        cy.get('input[placeholder="Creator name"]').type("Glitch");
        cy.contains("th", "PlusMini").should("not.exist");
        cy.get('input[placeholder="Creator name"]').clear().type("lorena");
        cy.contains("th", "PlusMini").should("be.visible");
        cy.contains("CC BY 3.0").click();
        cy.contains("th", "PlusMini").should("not.exist");
        cy.contains(/^All$/).click();
        cy.contains("th", "PlusMini").should("be.visible");
    });
});
