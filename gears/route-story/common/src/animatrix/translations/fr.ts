import { TranslationTable } from "@apparatus";
import { AnimatrixTranslationKey } from "../model";

const fr: TranslationTable<AnimatrixTranslationKey>['fr'] = {
    "follow-current-point": 'Suivre le point actuel',
    "auto-rotate": 'Rotation automatique',
    "camera-angle": 'Angle',
    "camera-roll": 'Roulis',
    "pitch": 'Inclinaison',
    "zoom": 'Zoom',
    "image-pause-duration": 'Durée de pause d\'image',
    "increase-duration": '{{duration}} : augmenter de 1 seconde',
    "decrease-duration": '{{duration}} : diminuer de 1 seconde',
    "route-playback-duration": 'Durée de lecture de l\'itinéraire',
    "playback-pacing": 'Rythme de lecture',
    "change-playback-pacing": 'Modifier le rythme de lecture',
    "timeline-pacing": 'Chronologie',
    "constant": 'Constante',
    "total-recording-duration": 'Durée totale d\'enregistrement',
    "estimated-recording-duration": 'Durée estimée de l’enregistrement',
    "recording-duration-estimate-hint": 'Durée estimée de l’enregistrement, hors temps de stabilisation de la caméra avant chaque photo.',
    "pan-to-whole-route-at-end": 'Pivoter vers toute la route à la fin',
    "search": 'Rechercher des commandes',
};

export default fr;
