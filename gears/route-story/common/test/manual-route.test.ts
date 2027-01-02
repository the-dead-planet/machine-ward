import { expect } from "chai";
import { manualRouteData, readManualDraft } from "../src/manual-route";
import { getRouteGeometryData, getSplineHeading } from "../src/tinkers/source-layers";

describe("Manual route", () => {
    it("validates saved coordinates and rebuilds chronologically ordered playback samples", () => {
        expect(readManualDraft({ points: [[0, 100]] })).to.be.undefined;
        const saved = readManualDraft(JSON.parse('{"points":[[12,40],[13,41]],"name":"Walk"}'))!;
        const data = manualRouteData(saved);
        expect(data.routeName).to.equal("Walk");
        expect(data.boundingBox).to.deep.equal([12, 40, 13, 41]);
        const samples = data.geojson!.features;
        expect(Date.parse(samples[1].properties.time)).to.be.greaterThan(Date.parse(samples[0].properties.time));
        const geometry = getRouteGeometryData(data.geojson!, true);
        expect(geometry.splinePoints).to.deep.equal(saved.points);
        expect(getSplineHeading(geometry, 1, 0.5)).to.be.a("number").and.not.NaN;
    });
});
