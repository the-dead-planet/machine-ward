import { defineConfig } from "cypress";

export default defineConfig({
    // Cypress 16 native network path drops large dev bundles and cy.visit hangs.
    forceHttp1: true,
    e2e: {
        baseUrl: "http://localhost:3000",
        specPattern: "cypress/e2e/**/*.cy.ts",
        supportFile: false,
    },
});
