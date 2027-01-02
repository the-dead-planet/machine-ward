import { expect } from 'chai';
import { Cartomancer, ChronoLens, GearApparatus, SignaliumBureau, StorageKeeper, SurveillanceState, ToolsStation } from '@apparatus';
import { BehaviorSubject } from 'rxjs';
import { createFeature, GeoJson } from '@tinker-chest';
import { getTrackStitchPlan, stitchTracks } from '../src/tinkers/track-stitch';
import { TestRouteStoryGear } from './test-route-story-gear';

const track = (...points: [number, number][]): GeoJson => ({
    type: 'FeatureCollection',
    features: points.map(([seconds, longitude], id) => createFeature([longitude, 0], {
        id,
        time: Number.isFinite(seconds) ? new Date(seconds * 1000).toISOString() : '',
    })),
});

describe('Stitch tracks', () => {
    const current = track([20, 2], [30, 3]);

    it('orders a second track chronologically in either direction and assigns unique point IDs', () => {
        const earlier = track([0, 0], [10, 1]);
        for (const [first, second, incomingFirst] of [[current, earlier, true], [earlier, current, false]] as const) {
            const plan = getTrackStitchPlan(first, second)!;
            expect(plan).to.deep.equal({ incomingFirst, sharedEndpoint: false });
            const { geojson, boundingBox } = stitchTracks(first, second, plan);
            expect(geojson.features.map(({ geometry }) => geometry.coordinates[0])).to.deep.equal([0, 1, 2, 3]);
            expect(geojson.features.map(({ properties }) => properties.id)).to.deep.equal([0, 1, 2, 3]);
            expect(geojson.features.map(({ id }) => id)).to.deep.equal([0, 1, 2, 3]);
            expect(boundingBox).to.deep.equal([0, 0, 3, 0]);
        }
    });

    it('deduplicates a shared endpoint but refuses overlap, different endpoints at the same time, and invalid times', () => {
        const incoming = track([30, 3], [40, 4]);
        const plan = getTrackStitchPlan(current, incoming)!;
        const { geojson } = stitchTracks(current, incoming, plan);
        expect(geojson.features.map(({ geometry }) => geometry.coordinates[0])).to.deep.equal([2, 3, 4]);
        expect(getTrackStitchPlan(current, track([25, 2.5], [40, 4]))).to.equal(null);
        expect(getTrackStitchPlan(current, track([30, 5], [40, 4]))).to.equal(null);
        expect(getTrackStitchPlan(current, track([NaN, 1], [40, 4]))).to.equal(null);
        expect(getTrackStitchPlan(current, track([40, 4], [35, 3.5]))).to.equal(null);
    });
});

describe('Apply a track import', () => {
    const makeGear = (storage?: StorageLike) => new TestRouteStoryGear({
        storageKeeper: storage && new StorageKeeper(storage),
        cartomancer: new Cartomancer<unknown>(),
        toolsStation: new ToolsStation<unknown>(),
        signaliumBureau: new SignaliumBureau(),
        chronoLens: {
            isPlaying$: new BehaviorSubject(false),
            surveillanceState$: new BehaviorSubject(SurveillanceState.Stopped),
        },
    } as GearApparatus<unknown, ChronoLens>);

    it('keeps the draft available for retry when deletion fails, then removes it after queued writes', async () => {
        let saved: string | null = null;
        const failure = new Error('Storage unavailable');
        let fail = true;
        const storage: StorageLike = {
            getItem: () => saved,
            setItem: async (_, value) => { saved = value; },
            removeItem: async () => {
                if (fail) {
                    throw failure;
                }
                saved = null;
            },
        };
        const gear = makeGear(storage);
        await gear.restoreDraft();
        gear.manualRoute.editTool$.next('draw');
        gear.manualRoute.append([1, 2]);
        expect(await gear.resetStory().catch(error => error)).to.equal(failure);
        expect(gear.manualRoute.draft$.value.points).to.deep.equal([[1, 2]]);
        expect(gear.fileOperator.isLoading$.value).to.equal(false);
        expect(await makeGear(storage).restoreDraft()).to.equal(true);
        fail = false;
        const cleanup = gear.onCleanupStory;
        gear.onCleanupStory = async () => { throw new Error('Cleanup failed'); };
        expect(await gear.resetStory().catch(error => error.message)).to.equal('Cleanup failed');
        expect(await makeGear(storage).restoreDraft()).to.equal(true);
        gear.onCleanupStory = cleanup;
        await gear.resetStory();
        expect(await makeGear(storage).restoreDraft()).to.equal(false);
    });

    it('clears empty draft history when importing a track and purging the story', async () => {
        const gear = makeGear({ getItem: () => null, setItem: () => {}, removeItem: () => {} });
        await gear.restoreDraft();
        gear.manualRoute.editTool$.next('draw');
        gear.manualRoute.append([1, 2]);
        gear.manualRoute.undo();
        gear.manualRoute.close();
        expect(gear.manualRoute.historyAvailability$.value.canRedo).to.equal(true);
        await gear.setImportedTrack({ geojson: track([0, 0], [20, 1]) });
        expect(gear.manualRoute.historyAvailability$.value.canRedo).to.equal(false);
        await gear.resetStory();
        gear.manualRoute.editTool$.next('draw');
        gear.manualRoute.redo();
        expect(gear.manualRoute.draft$.value.points).to.deep.equal([]);
    });

    it('stops playback before publishing the replacement track and recalculates image positions', async () => {
        const gear = makeGear();
        const current = track([0, 0], [20, 1]);
        gear.data$.next({ geojson: current, routeName: 'Original' });
        const { isPlaying$ } = gear.apparatus.chronoLens;
        isPlaying$.next(true);
        gear.images$.next([{ id: 0, name: 'image.jpg', progress: 100, data: {}, distanceFraction: 0.8 }]);
        gear.fileToText = async () => `<gpx><metadata><name>Replacement</name></metadata><trk><trkseg>
            <trkpt lat="0" lon="2"><time>1970-01-01T00:00:10Z</time></trkpt>
            <trkpt lat="0" lon="3"><time>1970-01-01T00:00:30Z</time></trkpt>
        </trkseg></trk></gpx>`;

        await gear.fileOperator.uploadFile([{ name: 'replacement.gpx', type: null }], undefined, 'track');
        expect(gear.data$.value.geojson).to.equal(current);
        expect(gear.fileOperator.pendingTrack$.value?.stitch).to.equal(null);
        expect(isPlaying$.value).to.equal(true);
        let playingWhenReplaced: boolean | undefined;
        const subscription = gear.data$.subscribe(({ routeName }) => {
            if (routeName === 'Replacement') {
                playingWhenReplaced = isPlaying$.value;
            }
        });
        const replacement = gear.fileOperator.resolveTrack('replace', undefined);
        expect(gear.images$.value[0].distanceFraction).to.equal(0.8);
        await replacement;
        expect(gear.data$.value.routeName).to.equal('Replacement');
        expect(gear.images$.value[0].distanceFraction).to.equal(0);
        expect(playingWhenReplaced).to.equal(false);
        subscription.unsubscribe();
    });

    it('does not republish an image placement after purging the story', async () => {
        const gear = makeGear();
        gear.data$.next({ geojson: track([0, 0], [20, 1]) });
        gear.images$.next([{ id: 0, name: 'image.jpg', progress: 100, data: {}, distanceFraction: 0.8 }]);
        const restore = gear.fileOperator.restoreImagePlacement();
        await gear.resetStory();
        await restore;
        expect(gear.images$.value).to.deep.equal([]);
    });

    it('preserves a loaded image when another image with the same filename fails', async () => {
        const gear = makeGear();
        gear.readImage = async (_file, imageId) => {
            if (gear.images$.value.some((image) => image.data)) {
                throw new Error('Cannot decode image');
            }
            gear.images$.next(gear.images$.value.map((image) => image.id === imageId
                ? { ...image, data: {}, progress: 100, distanceFraction: 0.8 }
                : image));
        };
        const image = { name: 'image.jpg', type: 'image/jpeg' };
        await gear.fileOperator.uploadFile([image, { ...image }], undefined, 'image');

        const [loaded, failed] = gear.images$.value;
        expect(loaded.distanceFraction).to.equal(0.8);
        expect(loaded.error).to.equal(undefined);
        expect(failed.id).not.to.equal(loaded.id);
        expect(failed.error).to.equal('Cannot decode image');
    });
});
