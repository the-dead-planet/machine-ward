import { expect } from 'chai';
import { FontType, resolveReadoutTypography, resolveTypographyFontWeight, typographyFontWeights } from '../../src';

describe('Readout typography', () => {
    it('sets numeric defaults independently of explicit overrides', () => {
        expect(resolveReadoutTypography({})).to.deep.equal({ fontType: undefined, tabular: false });
        expect(resolveReadoutTypography({ numeric: true })).to.deep.equal({ fontType: FontType.Numeric, tabular: true });
        expect(resolveReadoutTypography({ numeric: true, fontType: FontType.Default })).to.deep.equal({ fontType: FontType.Default, tabular: true });
        expect(resolveReadoutTypography({ numeric: true, tabular: false })).to.deep.equal({ fontType: FontType.Numeric, tabular: false });
    });
});

describe('Typography weights', () => {
    it('normalizes cross-platform values and preserves explicit override precedence', () => {
        for (const fontWeight of typographyFontWeights) {
            expect(resolveTypographyFontWeight(fontWeight)).to.equal(fontWeight);
            expect(resolveTypographyFontWeight(`${fontWeight}`)).to.equal(fontWeight);
        }

        expect(resolveTypographyFontWeight('normal')).to.equal(400);
        expect(resolveTypographyFontWeight('bold')).to.equal(700);
        expect(resolveTypographyFontWeight()).to.equal(400);
        expect(resolveTypographyFontWeight(undefined, false, 500)).to.equal(500);
        expect(resolveTypographyFontWeight(undefined, true, 500)).to.equal(700);
        expect(resolveTypographyFontWeight(300, true, 500)).to.equal(300);
        expect(resolveTypographyFontWeight('normal', true, 700)).to.equal(400);
    });
});
