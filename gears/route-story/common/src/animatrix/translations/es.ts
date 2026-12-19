import { TranslationTable } from "@apparatus";
import { AnimatrixTranslationKey } from "../model";

const es: TranslationTable<AnimatrixTranslationKey>['es'] = {
    "follow-current-point": 'Seguir punto actual',
    "auto-rotate": 'Rotación automática',
    "camera-angle": 'Ángulo',
    "camera-roll": 'Balanceo',
    "pitch": 'Inclinación',
    "zoom": 'Zoom',
    "image-pause-duration": 'Duración de pausa de imagen',
    "increase-route-playback-duration": 'Aumentar la duración de reproducción de la ruta en 1 s',
    "decrease-route-playback-duration": 'Reducir la duración de reproducción de la ruta en 1 s',
    "increase-image-pause-duration": 'Aumentar la duración de la pausa de imagen en 1 s',
    "decrease-image-pause-duration": 'Reducir la duración de la pausa de imagen en 1 s',
    "route-playback-duration": 'Duración de reproducción de la ruta',
    "playback-pacing": 'Ritmo de reproducción',
    "playback-pacing-locked": 'Detén la reproducción o la grabación para cambiar el ritmo de reproducción.',
    "time-pacing": 'Tiempo',
    "time-pacing-tooltip": 'Durante la reproducción y la grabación, el marcador de la ruta sigue el ritmo del trayecto original, incluidos sus cambios de velocidad.',
    "distance-pacing": 'Distancia',
    "distance-pacing-tooltip": 'Durante la reproducción y la grabación, el marcador avanza por la ruta a velocidad constante, independientemente del ritmo del trayecto original.',
    "playback": 'Reproducción',
    "constant-playback-speed": 'Velocidad estimada en el mapa con el zoom de reproducción: {{speed}} px/s.',
    "timeline-playback-speed": '{{speed}}× la velocidad original.',
    "increase-playback-speed": 'Aumentar la velocidad de reproducción',
    "decrease-playback-speed": 'Reducir la velocidad de reproducción',
    "total-recording-duration": 'Duración total de grabación',
    "estimated-recording-duration": 'Duración estimada de la grabación',
    "recording-duration-estimate-hint": 'Duración estimada de la grabación. No incluye el tiempo de estabilización de la cámara antes de cada foto.',
    "pan-to-whole-route-at-end": 'Desplazar a toda la ruta al final',
    "fit-whole-route": 'Mostrar toda la ruta',
    "search": 'Buscar controles',
};

export default es;
