import { TranslationTable } from "@apparatus";
import { AnimatrixTranslationKey } from "../model";

const nl: TranslationTable<AnimatrixTranslationKey>['nl'] = {
    "follow-current-point": 'Huidig punt volgen',
    "auto-rotate": 'Automatisch draaien',
    "camera-angle": 'Hoek',
    "camera-roll": 'Rol',
    "pitch": 'Helling',
    "zoom": 'Zoom',
    "image-pause-duration": 'Beeldpauzeduur',
    "increase-route-playback-duration": 'Duur van routeafspelen met 1 s verlengen',
    "decrease-route-playback-duration": 'Duur van routeafspelen met 1 s verkorten',
    "increase-image-pause-duration": 'Beeldpauzeduur met 1 s verlengen',
    "decrease-image-pause-duration": 'Beeldpauzeduur met 1 s verkorten',
    "route-playback-duration": 'Duur van routeafspelen',
    "playback-pacing": 'Afspeeltempo',
    "playback-pacing-locked": 'Stop het afspelen of opnemen om het afspeeltempo te wijzigen.',
    "time-pacing": 'Tijd',
    "time-pacing-tooltip": 'Tijdens het afspelen en opnemen volgt de routemarkering het tempo van de oorspronkelijke rit, inclusief snelheidswisselingen.',
    "distance-pacing": 'Afstand',
    "distance-pacing-tooltip": 'Tijdens het afspelen en opnemen beweegt de markering met een constante snelheid langs de route, ongeacht het tempo van de oorspronkelijke rit.',
    "playback": 'Afspelen',
    "constant-playback-speed": 'Geschatte kaartsnelheid bij het zoomniveau tijdens afspelen: {{speed}} px/s.',
    "timeline-playback-speed": '{{speed}}× de oorspronkelijke snelheid.',
    "increase-playback-speed": 'Afspeelsnelheid verhogen',
    "decrease-playback-speed": 'Afspeelsnelheid verlagen',
    "total-recording-duration": 'Totale opnameduur',
    "estimated-recording-duration": 'Geschatte opnameduur',
    "recording-duration-estimate-hint": 'Geschatte opnameduur, exclusief de tijd die de camera nodig heeft om vóór elke foto te stabiliseren.',
    "pan-to-whole-route-at-end": 'Aan het einde naar de hele route pannen',
    "fit-whole-route": 'Hele route weergeven',
    "search": 'Bedieningen zoeken',
};

export default nl;
