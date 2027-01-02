import { describe } from "mocha";
import { expect } from "chai";
import { getDistanceFractionPercent, getImageRoutePlacement, getRouteDistanceFraction, getRouteGeometryData, getRoutePlacement, getRoutePlacementPercent, getRouteSourceData, getRouteTimelinePositionForDistanceFraction, getSplineHeading, getRouteLngLatAtDistanceFraction } from "../src/tinkers";
import { GeoJson } from "@tinker-chest";
import { defaultRouteStoryState } from "../src";
import { getSliderMarkerGroups } from "../src/player/player-slider/slider-markers/useSliderMarkerGroups";
const route: GeoJson = {
    type: "FeatureCollection",
    features: [
        { type: "Feature", geometry: { type: "Point", coordinates: [0, 0] }, properties: { id: 1, time: "2026-01-01T00:00:00Z" } },
        { type: "Feature", geometry: { type: "Point", coordinates: [1, 1] }, properties: { id: 2, time: "2026-01-01T00:01:00Z" } },
        { type: "Feature", geometry: { type: "Point", coordinates: [2, 2] }, properties: { id: 3, time: "2026-01-01T00:02:00Z" } },
    ],
};

const state = defaultRouteStoryState;
const startTimeEpoch = Date.parse("2026-01-01T00:00:00Z");
const routeTimes = {
    startTime: "2026-01-01T00:00:00Z",
    endTime: "2026-01-01T00:02:00Z",
    startTimeEpoch,
    endTimeEpoch: startTimeEpoch + 120_000,
    duration: 120_000,
};

describe("Route story gear", () => {
    describe("Route source data", () => {
        const routeGeometryData = getRouteGeometryData(route);
        const expectValidLines = (progressMs: number) => {
            const { line } = getRouteSourceData(state, route, startTimeEpoch, progressMs, routeGeometryData);
            expect(line.type).to.equal("FeatureCollection");
            for (const feature of (line as GeoJSON.FeatureCollection).features) {
                if (feature.geometry.type === "LineString") {
                    expect(feature.geometry.coordinates.length).to.be.greaterThan(1);
                }
            }
        };

        it("should produce no single-point line at route start", () => {
            expectValidLines(0);
        });

        it("interpolates late frames and backward seeks without scanning the track for every timestamp", () => {
            let timeReads = 0;
            let coordinateReads = 0;
            const track: GeoJson = {
                type: "FeatureCollection",
                features: Array.from({ length: 4096 }, (_, index) => ({
                    type: "Feature",
                    geometry: {
                        type: "Point",
                        get coordinates() {
                            coordinateReads++;
                            return [index / 10000, 0];
                        },
                    },
                    properties: {
                        id: index,
                        get time() {
                            timeReads++;
                            return new Date(startTimeEpoch + index * 1000).toISOString();
                        },
                    },
                })),
            };
            const geometry = getRouteGeometryData(track);
            timeReads = 0;
            coordinateReads = 0;
            for (const seconds of [4095, 4000.25, 4000.5, 10]) {
                const frame = getRouteSourceData(state, track, startTimeEpoch, seconds * 1000, geometry);
                expect(frame.currentPoint.geometry.coordinates[0]).to.be.closeTo(seconds / 10000, 1e-9);
                expect(getRouteDistanceFraction(seconds * 1000, track, routeTimes, geometry)).to.be.closeTo(seconds / 4095, 1e-9);
            }
            expect(timeReads).to.be.lessThan(200);
            expect(coordinateReads).to.be.lessThan(30);
        });

        it("advances past equal timestamps and equal distances at a stop", () => {
            const stop = { ...route, features: [...route.features.slice(0, 2), ...route.features.slice(1)] };
            const geometry = getRouteGeometryData(stop);
            const frame = getRouteSourceData(state, stop, startTimeEpoch, 60_000, geometry);
            expect(frame.splitIndex).to.equal(3);
            expect(frame.fraction).to.equal(0);
            expect(getRouteTimelinePositionForDistanceFraction(stop, geometry, startTimeEpoch, frame.routeDistanceFraction)).to.equal(60_000);
        });

        it("should produce two valid lines mid-route", () => {
            const { line, splitIndex } = getRouteSourceData(state, route, startTimeEpoch, 90_000, routeGeometryData);
            const lineStrings = (line as GeoJSON.FeatureCollection).features
                .filter((f): f is GeoJSON.Feature<GeoJSON.LineString> => f.geometry.type === "LineString");
            expect(lineStrings).to.have.lengthOf(2);
            expect(lineStrings[0].geometry.coordinates.length).to.be.greaterThan(1);
            expect(lineStrings[1].geometry.coordinates.length).to.be.greaterThan(1);
            expect(splitIndex).to.equal(2);
        });

        it("preserves both halves and their interpolated boundary across seeks and hidden styles", () => {
            const hidden = {
                ...state,
                routeStyleActive: { ...state.routeStyleActive, showRouteLine: false, showRoutePoints: false },
            };
            for (const progress of [90_000, 30_000, 120_000, 0]) {
                const frame = getRouteSourceData(hidden, route, startTimeEpoch, progress, routeGeometryData);
                const features = (frame.line as GeoJSON.FeatureCollection<GeoJSON.LineString>).features;
                const before = features.find((feature) => feature.properties?.status === 'before');
                const after = features.find((feature) => feature.properties?.status === 'after');
                if (before) {
                    expect(before.geometry.coordinates).to.deep.equal([
                        ...route.features.slice(0, frame.splitIndex).map((feature) => feature.geometry.coordinates),
                        frame.currentPoint.geometry.coordinates,
                    ]);
                }
                if (after) {
                    expect(after.geometry.coordinates).to.deep.equal([
                        frame.currentPoint.geometry.coordinates,
                        ...route.features.slice(frame.splitIndex).map((feature) => feature.geometry.coordinates),
                    ]);
                }
                expect(features.length).to.equal(progress === 120_000 ? 1 : 2);
            }
        });

        it("converts route distance progress to timeline progress", () => {
            const routeGeometryData = {
                ...getRouteGeometryData(route),
                lookup: [
                    { t: 0, lineProgress: 0 },
                    { t: 0.5, lineProgress: 0.25 },
                    { t: 1, lineProgress: 1 },
                ],
                totalDistanceMeters: 100,
            };

            expect(getRouteTimelinePositionForDistanceFraction(route, routeGeometryData, startTimeEpoch, 0.625)).to.equal(90_000);
            expect(getRouteDistanceFraction(90_000, route, routeTimes, routeGeometryData)).to.equal(0.625);
            expect(getDistanceFractionPercent(0.25, route, routeGeometryData, startTimeEpoch, routeTimes.duration, 'distance')).to.equal(25);
            expect(getDistanceFractionPercent(0.25, route, routeGeometryData, startTimeEpoch, routeTimes.duration, 'timeline')).to.equal(50);
            const images = [{ id: 1, distanceFraction: 0.25 }];
            expect(getSliderMarkerGroups(images, route, routeGeometryData, routeTimes, 'distance', 200, 1)[0].percent).to.equal(25);
            expect(getSliderMarkerGroups(images, route, routeGeometryData, routeTimes, 'timeline', 200, 1)[0].percent).to.equal(50);
        });

        it("omits slider marker groups until route data is available", () => {
            const images = [{ id: 1, distanceFraction: 0.25 }];
            expect(getSliderMarkerGroups(images, undefined, routeGeometryData, routeTimes, 'distance', 200, null)).to.deep.equal([]);
            expect(getSliderMarkerGroups(images, route, null, routeTimes, 'distance', 200, null)).to.deep.equal([]);
            expect(getSliderMarkerGroups(images, route, routeGeometryData, null, 'distance', 200, null)).to.deep.equal([]);
        });

        it("provides finite headings at both route ends", () => {
            expect(getRouteSourceData(state, route, startTimeEpoch, 0, routeGeometryData).heading).to.be.finite;
            expect(getRouteSourceData(state, route, startTimeEpoch, 120_000, routeGeometryData).heading).to.be.finite;
        });
    });

    describe("Spline heading", () => {
        it("should follow the route direction for a straight north-east route", () => {
            const routeGeometryData = getRouteGeometryData(route);
            const heading = getSplineHeading(routeGeometryData, 2, 0.5);
            expect(heading).to.be.closeTo(45, 1);
        });
    });

    describe("Route placement", () => {
        it("uses GPS first, then an on-track capture time, then the first route point", () => {
            const geometry = getRouteGeometryData(route);
            const captureTime = startTimeEpoch + 60_000;
            const photoGPS = { lng: 0.1, lat: 0.1 };
            expect(getImageRoutePlacement(photoGPS, captureTime, route, routeTimes, geometry))
                .to.deep.equal(getRoutePlacement(photoGPS, route, geometry, captureTime));
            expect(getImageRoutePlacement(undefined, captureTime, route, routeTimes, geometry)?.distanceFraction)
                .to.equal(geometry.lookup[1].lineProgress);
            for (const unmatchedTime of [undefined, startTimeEpoch - 1, routeTimes.endTimeEpoch + 1]) {
                expect(getImageRoutePlacement(undefined, unmatchedTime, route, routeTimes, geometry))
                    .to.deep.equal({ lngLat: { lng: 0, lat: 0 }, distanceFraction: 0 });
            }
        });

        it("places an image between recorded points", () => {
            const routeGeometryData = getRouteGeometryData(route);
            const placement = getRoutePlacement({ lng: 0.5, lat: 0.5 }, route, routeGeometryData);

            expect(placement).to.not.equal(null);
            expect(placement!.distanceFraction).to.be.closeTo(0.25, 0.001);
            expect(placement!.lngLat.lng).to.be.closeTo(0.5, 0.001);
            expect(placement!.lngLat.lat).to.be.closeTo(0.5, 0.001);
        });

        it("recovers the route coordinate from a distance fraction", () => {
            const routeGeometryData = getRouteGeometryData(route);
            const lngLat = getRouteLngLatAtDistanceFraction(route, routeGeometryData, 0.5);

            expect(lngLat.lng).to.be.closeTo(1, 0.001);
            expect(lngLat.lat).to.be.closeTo(1, 0.001);
        });

        it("snaps route vertices to their matching distance fractions", () => {
            const routeGeometryData = getRouteGeometryData(route);
            for (const [index, feature] of route.features.entries()) {
                const [lng, lat] = feature.geometry.coordinates;
                const placement = getRoutePlacement({ lng, lat }, route, routeGeometryData)!;
                expect(placement.lngLat).to.deep.equal({ lng, lat });
                expect(placement.distanceFraction).to.be.closeTo(routeGeometryData.lookup[index].lineProgress, 1e-10);
            }
        });

        it("uses the route end when the distance fraction exceeds the final lookup entry", () => {
            const geometry = getRouteGeometryData(route);
            const routeGeometryData = {
                ...geometry,
                lookup: geometry.lookup.map((entry) => ({ ...entry, lineProgress: entry.lineProgress * 0.99 })),
            };
            expect(getRouteLngLatAtDistanceFraction(route, routeGeometryData, 1)).to.deep.equal({ lng: 2, lat: 2 });
        });

        it("derives timeline and distance percentages from the same placement", () => {
            const routeGeometryData = {
                ...getRouteGeometryData(route),
                lookup: [
                    { t: 0, lineProgress: 0 },
                    { t: 0.5, lineProgress: 0.25 },
                    { t: 1, lineProgress: 1 },
                ],
                totalDistanceMeters: 100,
            };
            const placement = getRoutePlacement({ lng: 0.5, lat: 0.5 }, route, routeGeometryData)!;

            expect(placement.distanceFraction).to.be.closeTo(0.125, 0.001);
            expect(getRoutePlacementPercent(placement, route, routeGeometryData, startTimeEpoch, routeTimes.duration, 'distance'))
                .to.be.closeTo(12.5, 0.01);
            expect(getRoutePlacementPercent(placement, route, routeGeometryData, startTimeEpoch, routeTimes.duration, 'timeline'))
                .to.be.closeTo(25, 0.01);
        });

        it("uses an EXIF time hint to choose between overlapping route passes", () => {
            const outAndBack: GeoJson = {
                type: "FeatureCollection",
                features: [
                    { type: "Feature", geometry: { type: "Point", coordinates: [0, 0] }, properties: { id: 1, time: "2026-01-01T00:00:00Z" } },
                    { type: "Feature", geometry: { type: "Point", coordinates: [0, 0.01] }, properties: { id: 2, time: "2026-01-01T00:01:00Z" } },
                    { type: "Feature", geometry: { type: "Point", coordinates: [0.00005, 0] }, properties: { id: 3, time: "2026-01-01T00:02:00Z" } },
                ],
            };
            const routeGeometryData = getRouteGeometryData(outAndBack);
            const imageLngLat = { lng: 0.00001, lat: 0.003 };

            const nearest = getRoutePlacement(imageLngLat, outAndBack, routeGeometryData)!;
            expect(nearest.distanceFraction).to.be.closeTo(0.15, 0.02);

            const hinted = getRoutePlacement(imageLngLat, outAndBack, routeGeometryData, Date.parse("2026-01-01T00:01:42Z"))!;
            expect(hinted.distanceFraction).to.be.closeTo(0.85, 0.02);
            const manual = getImageRoutePlacement(imageLngLat, Date.parse("2026-01-01T00:01:42Z"), outAndBack,
                { ...routeTimes, generated: true }, routeGeometryData);
            expect(manual).to.deep.equal(nearest);
        });

        it("still distinguishes exactly overlapping out-and-back passes", () => {
            const outAndBack: GeoJson = {
                type: "FeatureCollection",
                features: [
                    { type: "Feature", geometry: { type: "Point", coordinates: [0, 0] }, properties: { id: 1, time: "2026-01-01T00:00:00Z" } },
                    { type: "Feature", geometry: { type: "Point", coordinates: [0, 0.01] }, properties: { id: 2, time: "2026-01-01T00:01:00Z" } },
                    { type: "Feature", geometry: { type: "Point", coordinates: [0, 0] }, properties: { id: 3, time: "2026-01-01T00:02:00Z" } },
                ],
            };
            const routeGeometryData = getRouteGeometryData(outAndBack);
            const imageLngLat = { lng: 0, lat: 0.003 };

            const nearest = getRoutePlacement(imageLngLat, outAndBack, routeGeometryData)!;
            expect([0.15, 0.85].some((fraction) => Math.abs(nearest.distanceFraction - fraction) < 0.02)).to.equal(true);

            const hinted = getRoutePlacement(imageLngLat, outAndBack, routeGeometryData, Date.parse("2026-01-01T00:01:42Z"))!;
            expect(hinted.distanceFraction).to.be.closeTo(0.85, 0.02);
        });

        it("does not let a timestamp hint drag an image to a nearby vertex", () => {
            const straightRoute: GeoJson = {
                type: "FeatureCollection",
                features: [
                    { type: "Feature", geometry: { type: "Point", coordinates: [0, 0] }, properties: { id: 1, time: "2026-01-01T00:00:00Z" } },
                    { type: "Feature", geometry: { type: "Point", coordinates: [0, 0.0009] }, properties: { id: 2, time: "2026-01-01T00:01:00Z" } },
                    { type: "Feature", geometry: { type: "Point", coordinates: [0, 0.0018] }, properties: { id: 3, time: "2026-01-01T00:02:00Z" } },
                ],
            };
            const routeGeometryData = getRouteGeometryData(straightRoute);
            const imageLngLat = { lng: 0.00002, lat: 0.00081 };

            const nearest = getRoutePlacement(imageLngLat, straightRoute, routeGeometryData)!;
            expect(nearest.distanceFraction).to.be.closeTo(0.45, 0.005);

            const hinted = getRoutePlacement(imageLngLat, straightRoute, routeGeometryData, Date.parse("2026-01-01T00:01:00Z"))!;
            expect(hinted.distanceFraction).to.be.closeTo(0.45, 0.005);
        });

        it("keeps stationary sections stable across pacing modes", () => {
            const stationaryRoute: GeoJson = {
                type: "FeatureCollection",
                features: [
                    { type: "Feature", geometry: { type: "Point", coordinates: [0, 0] }, properties: { id: 1, time: "2026-01-01T00:00:00Z" } },
                    { type: "Feature", geometry: { type: "Point", coordinates: [0, 0.001] }, properties: { id: 2, time: "2026-01-01T00:00:30Z" } },
                    { type: "Feature", geometry: { type: "Point", coordinates: [0, 0.001] }, properties: { id: 3, time: "2026-01-01T00:01:30Z" } },
                    { type: "Feature", geometry: { type: "Point", coordinates: [0, 0.002] }, properties: { id: 4, time: "2026-01-01T00:02:00Z" } },
                ],
            };
            const routeGeometryData = {
                ...getRouteGeometryData(route),
                lookup: [
                    { t: 0, lineProgress: 0 },
                    { t: 0.5, lineProgress: 0.5 },
                    { t: 0.5, lineProgress: 0.5 },
                    { t: 1, lineProgress: 1 },
                ],
                totalDistanceMeters: 100,
            };
            const placement = getRoutePlacement({ lng: 0, lat: 0.001 }, stationaryRoute, routeGeometryData)!;

            expect(placement.distanceFraction).to.be.closeTo(0.5, 0.001);
            expect(getRoutePlacementPercent(placement, stationaryRoute, routeGeometryData, startTimeEpoch, routeTimes.duration, 'distance'))
                .to.be.closeTo(50, 0.01);
            expect(getRoutePlacementPercent(placement, stationaryRoute, routeGeometryData, startTimeEpoch, routeTimes.duration, 'timeline'))
                .to.be.closeTo(75, 0.01);
        });
    });
});
