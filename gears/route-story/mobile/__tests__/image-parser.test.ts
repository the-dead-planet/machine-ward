import { Image } from 'react-native';
import RNFS from 'react-native-fs';
import ImageResizer from '@bam.tech/react-native-image-resizer';
import { DocumentPickerResponse } from '@react-native-documents/picker';
import { BehaviorSubject } from 'rxjs';
import type { MarkerImage } from '@apparatus';
import { MobileRouteStoryGear } from '../src/route-story-gear';
import { cacheReducedImage, MobileMarkerImageData, prependFilePrefix, removeCachedImageFiles } from '../src/images/image-parser';

jest.mock('react-native-fs', () => ({
    TemporaryDirectoryPath: '/cache',
    exists: jest.fn(async () => true),
    unlink: jest.fn(async () => undefined),
    mkdir: jest.fn(async () => undefined),
    readFileAssets: jest.fn(() => new Promise<string>(() => {})),
}));
jest.mock('@lodev09/react-native-exify', () => ({ read: jest.fn(async () => ({})) }));
jest.mock('../src/layers/RouteLayer', () => ({}));
jest.mock('../src/images/ImagesLayer', () => ({}));
jest.mock('../src/player/Player', () => ({}));
jest.mock('../src/player/StoryActionButton', () => ({}));
jest.mock('../src/animation-controls/AnimationControlsSearch', () => ({}));
jest.mock('../src/animation-controls/AnimationControls', () => ({}));
jest.mock('../src/top-bar/RecChip', () => ({}));
jest.mock('../src/layer-styling/LayerStylingPopup', () => ({}));
jest.mock('../src/animation-controls/CameraPopup', () => ({}));
jest.mock('@bam.tech/react-native-image-resizer', () => ({ createResizedImage: jest.fn() }));
jest.mock('@apparatus', () => ({ glitchmitter: { transmit: jest.fn() } }));
jest.mock('@the-dead-planet/machine-ward-gears-route-story-common', () => {
    const { BehaviorSubject } = jest.requireActual<typeof import('rxjs')>('rxjs');
    return {
        FULL_SIZE_IMAGE_SIZE: 1024,
        MAP_THUMBNAIL_SIZE: 128,
        RouteStoryGear: class {
            protected apparatus: unknown;
            public constructor(apparatus: unknown) {
                this.apparatus = apparatus;
            }
            public animatrix = { controls$: new BehaviorSubject({ cameraZoom: 15 }) };
            public data$ = new BehaviorSubject<{ boundingBox?: [number, number, number, number] }>({});
            public fitBoundsHandler(map: unknown, bounds?: [number, number, number, number]) {
                if (bounds) {
                    this.fitBounds(map, [bounds[0], bounds[1]], [bounds[2], bounds[3]]);
                }
            }
            public fitBounds(_map: unknown, _sw: [number, number], _ne: [number, number]) {}
            public images$ = new BehaviorSubject<MarkerImage<MobileMarkerImageData>[]>([]);
            public fileOperator = { isLoading$: new BehaviorSubject(false) };
        },
    };
});

const makeCameraFixture = () => {
    const camera = { fitBounds: jest.fn(), easeTo: jest.fn() };
    const map = { camera$: new BehaviorSubject(camera) };
    const styleLoaded$ = new BehaviorSubject(false);
    const measuredToolbarHeights$ = new BehaviorSubject({ notices: 0, bottomPanel: 0 });
    class TestGear extends MobileRouteStoryGear {
        public startInitialFit() {
            return this.fitInitialRoute();
        }
    }
    const gear = new TestGear({
        cartomancer: { map, isStyleLoaded$: styleLoaded$, zoom$: new BehaviorSubject(13) },
        toolsStation: { measuredToolbarHeights$, activeBottomPanelToolId$: new BehaviorSubject('player') },
    } as unknown as ConstructorParameters<typeof TestGear>[0]);
    return { gear, camera, map, styleLoaded$, measuredToolbarHeights$ };
};

test('startup fits the current route once the map style and player layout are ready', () => {
    const { gear, camera, styleLoaded$, measuredToolbarHeights$ } = makeCameraFixture();
    gear.data$.next({ boundingBox: [1, 2, 3, 4] });
    const initialFit = gear.startInitialFit();
    styleLoaded$.next(true);
    expect(camera.fitBounds).not.toHaveBeenCalled();

    gear.data$.next({ boundingBox: [5, 6, 7, 8] });
    measuredToolbarHeights$.next({ notices: 10, bottomPanel: 100 });
    expect(camera.fitBounds).toHaveBeenCalledWith([5, 6, 7, 8], {
        padding: { top: 30, bottom: 120, left: 20, right: 20 },
    });
    expect(initialFit.closed).toBe(true);
});

test('a point fit sends an explicit zoom instead of a zero-area bounds fit', () => {
    const { gear, camera, map } = makeCameraFixture();
    gear.fitBounds(map as unknown as Parameters<typeof gear.fitBounds>[0], [2, 3], [2, 3]);
    expect(camera.easeTo).toHaveBeenCalledWith(expect.objectContaining({ center: [2, 3], zoom: 15 }));
    expect(camera.fitBounds).not.toHaveBeenCalled();
});
jest.mock('@the-dead-planet/machine-ward-gears-route-story-common/src/file-parser', () => ({
    getResizeDimensions: () => ({ targetWidth: 128, targetHeight: 128 }),
}));

const file: DocumentPickerResponse = {
    uri: 'file:///photos/original.jpg',
    name: 'original.jpg',
    type: 'image/jpeg',
    nativeType: 'image/jpeg',
    size: null,
    error: null,
    isVirtual: false,
    convertibleToMimeTypes: null,
    hasRequestedType: true,
};

beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(Image, 'getSize').mockImplementation((_uri, success) => {
        success?.(256, 128);
        return Promise.resolve({ width: 256, height: 128 });
    });
});

afterEach(() => jest.restoreAllMocks());

test('cleans the successful resize when the other resize fails', async () => {
    const error = new Error('resize failed');
    jest.mocked(ImageResizer.createResizedImage)
        .mockRejectedValueOnce(error)
        .mockResolvedValueOnce({ uri: 'file:///cache/images/thumbnail.jpg', path: '/cache/images/thumbnail.jpg', name: 'thumbnail.jpg', size: 10, width: 128, height: 128 });
    const onError = jest.fn();
    expect(await cacheReducedImage(file, onError)).toEqual({});
    expect(RNFS.unlink).toHaveBeenCalledWith('/cache/images/thumbnail.jpg');
    expect(onError).toHaveBeenCalledWith(error);
});

test('only removes owned cache files, normalizes URIs, and deduplicates paths', async () => {
    await removeCachedImageFiles([
        'file:///cache/images/thumbnail.jpg',
        '/cache/images/thumbnail.jpg',
        file.uri,
        '/cache/unrelated.jpg',
        undefined,
    ]);
    expect(RNFS.unlink).toHaveBeenCalledTimes(1);
    expect(RNFS.unlink).toHaveBeenCalledWith('/cache/images/thumbnail.jpg');
    expect(prependFilePrefix('file:///cache/images/full.jpg')).toBe('file:///cache/images/full.jpg');
});

test('purging during a resize discards and deletes the late files', async () => {
    let finishThumbnail: (image: Awaited<ReturnType<typeof ImageResizer.createResizedImage>>) => void = () => {
        throw new Error('Thumbnail resize did not start');
    };
    let markResizeStarted: () => void = () => {};
    const resizeStarted = new Promise<void>((resolve) => { markResizeStarted = resolve; });
    jest.mocked(ImageResizer.createResizedImage)
        .mockResolvedValueOnce({ uri: 'file:///cache/images/full.jpg', path: '/cache/images/full.jpg', name: 'full.jpg', size: 10, width: 128, height: 128 })
        .mockImplementationOnce(() => new Promise((resolve) => {
            finishThumbnail = resolve;
            markResizeStarted();
        }));
    const gear = new MobileRouteStoryGear({} as ConstructorParameters<typeof MobileRouteStoryGear>[0]);
    gear.images$.next([{ id: 0, name: 'original.jpg', progress: 0 }]);
    const processing = gear.readImage(file, 0);
    await resizeStarted;
    expect(RNFS.unlink).not.toHaveBeenCalled();
    await gear.onCleanupStory({}, gear.images$.value);
    expect(RNFS.unlink).toHaveBeenCalledWith('/cache/images');
    gear.images$.next([]);
    finishThumbnail({ uri: 'file:///cache/images/thumbnail.jpg', path: '/cache/images/thumbnail.jpg', name: 'thumbnail.jpg', size: 10, width: 128, height: 128 });
    await processing;
    expect(gear.images$.value).toEqual([]);
    expect(RNFS.unlink).toHaveBeenCalledWith('/cache/images/full.jpg');
    expect(RNFS.unlink).toHaveBeenCalledWith('/cache/images/thumbnail.jpg');
});
