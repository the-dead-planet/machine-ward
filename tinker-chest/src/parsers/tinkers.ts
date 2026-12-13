import { LngLat } from "../data";
import { FeatureProperties, KnownErrorCauses } from "./model";

export const getMissingGeometryError = () => ({
    cause: KnownErrorCauses.InvalidGeometry,
    message: `Invalid geometry. Upload a file with route track points.`
});

export const getUnsupportedGeometryError = (unsupportedGeometry: string) => ({
    cause: KnownErrorCauses.UnsupportedGeometry,
    message: `${unsupportedGeometry} geometry is not supported. Upload a file with a LineString geometry or Point features.`
});

export const getMissingTimeInformationError = () => ({
    cause: KnownErrorCauses.MissingTimeInformation,
    message: 'File does not contain time information.'
});

export const createFeature = (
    position: GeoJSON.Position,
    properties: FeatureProperties
): GeoJSON.Feature<GeoJSON.Point, FeatureProperties> => ({
    type: 'Feature',
    id: properties.id,
    geometry: {
        type: 'Point',
        coordinates: position,
    },
    properties
});
interface ExifLngLat {
    GPSLongitude?: number | [number, number, number];
    GPSLongitudeRef?: string | 'E' | 'W';
    GPSLatitude?: number | [number, number, number];
    GPSLatitudeRef?: string | 'N' | 'S';
}

export const getExifLngLat = (exif?: ExifLngLat): LngLat | undefined => {
    if (!exif) {
        return;
    }

    const { GPSLongitude, GPSLongitudeRef, GPSLatitude, GPSLatitudeRef } = exif;
    if (
        GPSLongitude === undefined ||
        (GPSLongitudeRef !== 'E' && GPSLongitudeRef !== 'W') ||
        GPSLatitude === undefined ||
        (GPSLatitudeRef !== 'N' && GPSLatitudeRef !== 'S')
    ) {
        return;
    }

    const lng = getLngLatValue(GPSLongitude, GPSLongitudeRef);
    const lat = getLngLatValue(GPSLatitude, GPSLatitudeRef);
    if (Math.abs(lng) <= 180 && Math.abs(lat) <= 90) {
        return { lng, lat };
    }
};

const getLngLatValue = (value: number | [number, number, number], ref: 'N' | 'S' | 'W' | 'E') => {
    const degrees = Array.isArray(value)
        ? readExifNumber(value[0]) + readExifNumber(value[1]) / 60 + readExifNumber(value[2]) / 3600
        : readExifNumber(value);
    return degrees * (ref === 'S' || ref === 'W' ? -1 : 1);
};

const readExifNumber = (value: unknown) =>
    typeof value === 'number' || value instanceof Number ? Number(value) : NaN;

interface ExifDateTime {
    DateTime?: string;
    DateTimeOriginal?: string;
    DateTimeDigitized?: string;
}

export const getExifTimeEpoch = (exif?: ExifDateTime | false | null): number | undefined => {
    if (!exif) {
        return;
    }
    const value = exif.DateTimeOriginal ?? exif.DateTimeDigitized ?? exif.DateTime;
    if (!value) {
        return;
    }
    const parsed = new Date(value.replace(/^(\d{4}):(\d{2}):(\d{2})[ T]/, '$1-$2-$3T'));

    return isNaN(parsed.valueOf()) ? undefined : parsed.valueOf();
};

export const getExifError = (exif?: ExifLngLat | false | null): string => {
    if (!exif) {
        return 'Not valid EXIF data';
    }
    if ([exif.GPSLongitude, exif.GPSLongitudeRef, exif.GPSLatitude, exif.GPSLatitudeRef].some((el) => el === undefined)) {
        return 'No GPS coordinates in EXIF';
    }
    return getExifLngLat(exif) ? '' : 'Unprocessable GPS data in EXIF';
};
