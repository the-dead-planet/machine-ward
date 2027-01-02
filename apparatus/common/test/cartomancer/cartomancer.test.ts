import { expect } from "chai";
import { describe } from "mocha";
import { Cartomancer, EditableLine } from "../../src/index.js";

describe("Cartomancer", () => {
    it("uses the selected language with a local name fallback and preserves road numbers", () => {
        const style = Cartomancer.styles["open-free-map-dark"].transformStyle?.({
            version: 8,
            sources: {},
            layers: [
                {
                    id: "city",
                    type: "symbol",
                    source: "openmaptiles",
                    layout: { "text-field": ["coalesce", ["get", "name_en"], ["get", "name"]] },
                },
                {
                    id: "shield",
                    type: "symbol",
                    source: "openmaptiles",
                    layout: { "text-field": ["to-string", ["get", "ref"]] },
                },
            ],
        }, "jp", "asset://fonts/");

        expect(style?.layers[0]).to.have.nested.property("layout.text-field").that.deep.equals(["coalesce", ["get", "name:ja"], ["get", "name"]]);
        expect(style?.layers[1]).to.have.nested.property("layout.text-field").that.deep.equals(["to-string", ["get", "ref"]]);
        expect(style?.["font-faces"]?.["Noto Sans Regular"]).to.have.nested.property("[0].url", "asset://fonts/SpaceGrotesk-Regular.ttf");
    });

    it("starts without viewport bounds and clears detached map bounds on cleanup", () => {
        const cartomancer = new Cartomancer<unknown>();
        expect(cartomancer.bounds$.value).to.equal(null);
        cartomancer.bounds$.next([-10, -5, 10, 5]);
        expect(cartomancer.bounds$.value).to.deep.equal([-10, -5, 10, 5]);
        cartomancer.cleanUp();
        expect(cartomancer.bounds$.value).to.equal(null);
    });

    it("hands map editing over to another document and clears only its own border", () => {
        const cartomancer = new Cartomancer<unknown>();
        const first = new EditableLine(() => ({ points: [], description: "First document" }));
        const second = new EditableLine(() => ({ points: [], description: "Second document" }));
        const options = { shortcutOwner: { n: "test", t: "editor" } };
        const unregisterFirst = cartomancer.registerMapEditor("first", first, options);
        cartomancer.registerMapEditor("second", second, options);

        first.editTool$.next("draw");
        expect(cartomancer.mapBorder$.value).to.deep.equal({ color: "secondary", animation: "fade-in-out" });
        second.editTool$.next("select");
        expect(first.editTool$.value).to.equal(null);
        expect(second.editTool$.value).to.equal("select");
        unregisterFirst();
        expect(cartomancer.mapBorder$.value?.animation).to.equal("fade-in-out");

        cartomancer.mapBorder$.next({ color: "glitch", animation: "blinking" });
        cartomancer.cleanUp();
        expect(second.editTool$.value).to.equal(null);
        expect(cartomancer.mapBorder$.value?.animation).to.equal("blinking");
    });

    describe("Buffer", () => {
        it("should get correct buffer in meters for a latitude and zoom", () => {
            expect(Cartomancer.getBufferInMeters(52, 13)).to.be.equal(47);
        });
        it("should get correct buffer in meters for a latitude and zoom with added offset", () => {
            expect(Cartomancer.getBufferInMeters(52, 18, 10)).to.be.equal(5);
        });
    });
});
