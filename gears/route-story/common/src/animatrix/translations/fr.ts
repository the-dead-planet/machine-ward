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
    "increase-route-playback-duration": 'Augmenter la durée de lecture de l\'itinéraire de 1 s',
    "decrease-route-playback-duration": 'Diminuer la durée de lecture de l\'itinéraire de 1 s',
    "increase-image-pause-duration": 'Augmenter la durée de pause d\'image de 1 s',
    "decrease-image-pause-duration": 'Diminuer la durée de pause d\'image de 1 s',
    "route-playback-duration": 'Durée de lecture de l\'itinéraire',
    "playback-pacing": 'Rythme de lecture',
    "playback-pacing-locked": 'Arrêtez la lecture ou l’enregistrement pour modifier le rythme de lecture.',
    "time-pacing": 'Temps',
    "time-pacing-tooltip": 'Pendant la lecture et l’enregistrement, le repère suit le rythme du trajet d’origine, y compris ses variations de vitesse.',
    "distance-pacing": 'Distance',
    "distance-pacing-tooltip": 'Pendant la lecture et l’enregistrement, le repère avance le long de l’itinéraire à vitesse constante, quel que soit le rythme du trajet d’origine.',
    "playback": 'Lecture',
    "constant-playback-speed": 'Vitesse estimée sur la carte au niveau de zoom de la lecture : {{speed}} px/s.',
    "timeline-playback-speed": '{{speed}}× la vitesse originale.',
    "increase-playback-speed": 'Augmenter la vitesse de lecture',
    "decrease-playback-speed": 'Diminuer la vitesse de lecture',
    "total-recording-duration": 'Durée totale d\'enregistrement',
    "estimated-recording-duration": 'Durée estimée de l’enregistrement',
    "recording-duration-estimate-hint": 'Durée estimée de l’enregistrement, hors temps de stabilisation de la caméra avant chaque photo.',
    "pan-to-whole-route-at-end": 'Pivoter vers toute la route à la fin',
    "fit-whole-route": 'Afficher tout l’itinéraire',
    "search": 'Rechercher des commandes',
};

export default fr;
