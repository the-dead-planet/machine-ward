import { TranslationTable } from "@apparatus";
import { AnimatrixTranslationKey } from "../model";

const pl: TranslationTable<AnimatrixTranslationKey>['pl'] = {
    "follow-current-point": 'Podążaj za bieżącym punktem',
    "auto-rotate": 'Auto obrót',
    "camera-angle": 'Kąt',
    "camera-roll": 'Przechylenie',
    "pitch": 'Nachylenie',
    "zoom": 'Zoom',
    "image-pause-duration": 'Czas pauzy obrazu',
    "increase-route-playback-duration": 'Zwiększ czas odtwarzania trasy o 1 s',
    "decrease-route-playback-duration": 'Zmniejsz czas odtwarzania trasy o 1 s',
    "increase-image-pause-duration": 'Zwiększ czas pauzy obrazu o 1 s',
    "decrease-image-pause-duration": 'Zmniejsz czas pauzy obrazu o 1 s',
    "route-playback-duration": 'Czas odtwarzania trasy',
    "playback-pacing": 'Tempo odtwarzania',
    "playback-pacing-locked": 'Zatrzymaj odtwarzanie lub nagrywanie, aby zmienić tempo odtwarzania.',
    "time-pacing": 'Czas',
    "time-pacing-tooltip": 'Podczas odtwarzania i nagrywania znacznik porusza się w tempie oryginalnej podróży, odtwarzając także zmiany prędkości.',
    "distance-pacing": 'Dystans',
    "distance-pacing-tooltip": 'Podczas odtwarzania i nagrywania znacznik porusza się po trasie ze stałą prędkością, niezależnie od tempa oryginalnej podróży.',
    "playback": 'Odtwarzanie',
    "constant-playback-speed": 'Szacowana prędkość na mapie przy powiększeniu używanym podczas odtwarzania: {{speed}} px/s.',
    "timeline-playback-speed": '{{speed}}× oryginalne tempo.',
    "increase-playback-speed": 'Zwiększ prędkość odtwarzania',
    "decrease-playback-speed": 'Zmniejsz prędkość odtwarzania',
    "total-recording-duration": 'Całkowity czas nagrania',
    "estimated-recording-duration": 'Szacowany czas nagrania',
    "recording-duration-estimate-hint": 'Szacowany czas nagrania. Nie obejmuje czasu potrzebnego na ustabilizowanie kamery przed każdym zdjęciem.',
    "pan-to-whole-route-at-end": 'Przesuń do całej trasy na końcu',
    "fit-whole-route": 'Pokaż całą trasę',
    "search": 'Szukaj sterowania',
};

export default pl;
