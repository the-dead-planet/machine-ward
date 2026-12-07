import { expect } from "chai";
import { describe, it } from "mocha";
import {
    addDecimalStep,
    getCompanionNumberInputWidth,
    getNextNumberStep,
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

describe("bounded number input steps", () => {
    it("takes a partial step to either bound and stops there", () => {
        expect(getNextNumberStep(3.6, -1, 3, 10, true)).to.equal(3);
        expect(getNextNumberStep(3, -1, 3, 10, true)).to.be.undefined;
        expect(getNextNumberStep(9.6, 1, 3, 10, true)).to.equal(10);
        expect(getNextNumberStep(10, 1, 3, 10, true)).to.be.undefined;
        expect(getNextNumberStep(3.6, -1, 3, 10)).to.be.undefined;
    });
});
