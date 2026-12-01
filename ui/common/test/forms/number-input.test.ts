import { expect } from "chai";
import { describe, it } from "mocha";
import {
    addDecimalStep,
    getCompanionNumberInputWidth,
} from "../../src/forms/number-input";

describe("addDecimalStep", () => {
    it("normalizes fractional steps", () => {
        expect(addDecimalStep(1.3, 0.1)).to.equal(1.4);
        expect(addDecimalStep(1.4, -0.1)).to.equal(1.3);
    });
});

describe("companion number input width", () => {
    it("uses a compact default and scales up for larger controls", () => {
        expect(getCompanionNumberInputWidth()).to.equal(getCompanionNumberInputWidth("sm"));
        expect(getCompanionNumberInputWidth()).to.be.lessThan(80);
        expect(getCompanionNumberInputWidth("md")).to.be.greaterThan(getCompanionNumberInputWidth("sm"));
        expect(getCompanionNumberInputWidth("lg")).to.be.greaterThan(getCompanionNumberInputWidth("md"));
    });
});
