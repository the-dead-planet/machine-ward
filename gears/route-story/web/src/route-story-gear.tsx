import { combineLatest, Subscription } from 'rxjs';
import * as maplibregl from "maplibre-gl";
import { getImageRoutePlacement, getRouteFitPadding, RouteStoryGear } from '@thedeadplanet/machine-ward-gears-route-story-common';
import { RouteLayer } from './layers/RouteLayer';
import { ImagesLayer } from './images/ImagesLayer';
import { Player } from './player/Player';
import { GeoJson, getExifTimeEpoch, ParsingResultWithError, useSubjectState } from '@tinker-chest';
import { MarkerImage, GearApparatus, parsers } from '@apparatus';
import bbox from "@turf/bbox";
import { parseImage, WebMarkerImageData } from './images/image-parser';
import { WebChronoLens } from '@web-apparatus';
import { RecChip } from './top-bar/RecChip';
import { LayerStylingPopup } from './layer-styling/LayerStylingPopup';
import { CameraControl } from './animation-controls/camera-control/CameraControl';
import { registerImageMarkerShortcuts } from './images/tinkers';
import { StoryActionHeader } from './player/StoryActionButton';

const SAMPLE_IMAGE_NAMES = [
   'IMG20260403173904.jpg',
   'IMG20260403171748.jpg',
   'IMG20260403163310.jpg',
   'IMG20260403153210.jpg',
   'IMG20260403151228.jpg',
   'IMG20260403145737.jpg',
   'IMG20260403141115.jpg',
];

export class WebRouteStoryGear extends RouteStoryGear<maplibregl.Map, WebChronoLens, File, WebMarkerImageData> {
   public playerComponent = Player;
   public playerHeaderComponent = StoryActionHeader;
   public routeLayerComponent: typeof RouteLayer = (props) => {
      const [editing] = useSubjectState(this.manualRoute.editTool$);
      return editing ? null : <RouteLayer {...props} />;
   };
   public imagesLayerComponent: typeof ImagesLayer = (props) => {
      const [editing] = useSubjectState(this.manualRoute.editTool$);
      return editing ? null : <ImagesLayer {...props} />;
   };
   public topBarChipComponent = RecChip;
   public layerStylingComponent = LayerStylingPopup;
   public cameraComponent = CameraControl;
   private unregisterImageMarkerShortcuts?: () => void;

   public override cleanup(): void {
      this.unregisterImageMarkerShortcuts?.();
      super.cleanup();
   }

   public constructor(apparatus: GearApparatus<maplibregl.Map, WebChronoLens>) {
      super(apparatus);
      this.fileOperator.isLoading$.next(true);

       this.restoreManualRoute().then(restored => restored ? [] : this.loadSampleRoute())
          .catch(console.error)
          .then(async (files) => {
             this.isEngaged$.next(true);
             this.fileOperator.isLoading$.next(false);
             if (files?.length) {
                await this.fileOperator.uploadFile(files, this.apparatus.cartomancer.map ?? undefined, 'image');
             }
          });
    }

    private loadSampleRoute = () =>
       fetch('/Lisboa walk.kml')
         .then((file) => file.text())
         .then((text) => parsers.get('.kml')?.parseTextToGeoJson(text))
         .then((result) => {
            if (!result) {
               return;
            }
            this.data$.next({ ...result, boundingBox: bbox(result.geojson) });
         })
          .catch(console.error)
          .then(() => this.readSampleImages());

   private readSampleImages = () =>
       Promise.all(
         SAMPLE_IMAGE_NAMES.map(async (name) => {
            const blob = await fetch(`/${name}`).then((response) => response.blob());
            return new File([blob], name, { type: blob.type || 'image/jpeg' });
         }),
      );

   public fitBounds = (map: maplibregl.Map, sw: [number, number], ne: [number, number]) => {
      const { measuredToolbarHeights$, rightToolPanelSizeRef, leftToolPanelSizeRef, bottomSecondaryToolPanelSizeRef } = this.apparatus.toolsStation;
      const offset = 50;

      const { clientWidth, clientHeight } = map.getContainer();
      const pitch = map.getPitch();
      const padding = {
         top: measuredToolbarHeights$.value.notices + offset,
         right: (rightToolPanelSizeRef.current?.clientWidth ?? 0) + offset,
         bottom: measuredToolbarHeights$.value.bottomPanel + (bottomSecondaryToolPanelSizeRef.current?.clientHeight ?? 0) + offset,
         left: (leftToolPanelSizeRef.current?.clientWidth ?? 0) + offset,
      };
      map.fitBounds([sw, ne], {
         animate: true,
         bearing: map.getBearing(),
         pitch,
         roll: map.getRoll(),
         padding: getRouteFitPadding(padding, clientWidth, clientHeight, pitch, map.getVerticalFieldOfView()),
      }, { cameraSource: "route-fit" });
   }

   public fileToText = async (file: File) => file.text();

   public readImage = async (file: File, imageId: number, geojson?: GeoJson) => {
      const reader = new FileReader();

      reader.onprogress = (e) => {
         if (e.lengthComputable && e.total > 0) {
            this.fileOperator.updateImageProgress(imageId, e.loaded / e.total * 100);
         }
      };

      const e = await new Promise<ProgressEvent<FileReader>>((resolve, reject) => {
         reader.onload = resolve;
         reader.onerror = () => reject(reader.error ?? new Error('Cannot read image'));
         reader.onabort = () => reject(new Error('Image read was cancelled'));
         reader.readAsDataURL(file);
      });
      const { data, bitmap, thumbnailBitmap, lngLat, exif } = await parseImage(e, file);
      if (!bitmap || !thumbnailBitmap) {
         throw new Error('Cannot prepare image');
      }

      const nextImages = this.images$.value.slice();
      const index = nextImages.findIndex((image) => image.id === imageId);
      if (index < 0) {
         bitmap.close();
         thumbnailBitmap.close();
         return;
      }
      const placement = getImageRoutePlacement(
         lngLat, getExifTimeEpoch(exif), geojson, this.routeTimes$.value, this.routeGeometryData$.value,
      );

      nextImages[index] = {
         ...nextImages[index],
         progress: 100,
         lngLat,
         exif,
         distanceFraction: placement?.distanceFraction,
         data: { data, bitmap, thumbnailBitmap },
      };

      this.images$.next(nextImages);
   };

   public onCleanupStory = async (_data: ParsingResultWithError, _images: MarkerImage<WebMarkerImageData>[]): Promise<void> => { };

   private confirmBeforeLeaveSubscription: Subscription | null = null;

   public engageRouteStory = () => {
      this.confirmBeforeLeaveSubscription = this.subscribeConfirmBeforeLeave();
      this.unregisterImageMarkerShortcuts?.();
      const { keysmith, cartomancer } = this.apparatus;
      this.unregisterImageMarkerShortcuts = registerImageMarkerShortcuts(
         this.id, this, keysmith, this.playerActive$, cartomancer.isStyleLoaded$,
      );
   };

   public disengageRouteStory = () => {
      this.unregisterImageMarkerShortcuts?.();
      this.unregisterImageMarkerShortcuts = undefined;
      this.confirmBeforeLeaveSubscription?.unsubscribe();
   };

   private confirmationHandler = (event: BeforeUnloadEvent) => {
      event.preventDefault();

      return "Route and image data will be lost.";
   };

   private subscribeConfirmBeforeLeave = (): Subscription => {
      return combineLatest([this.apparatus.individuator.settings$, this.data$, this.images$])
         .subscribe(([settings, { geojson }, images]) => {
            if (settings.confirmBeforeLeave && (geojson || images.length > 0)) {
               window.addEventListener("beforeunload", this.confirmationHandler);
            } else {
               window.removeEventListener('beforeunload', this.confirmationHandler);
            }
         });
   };
}
