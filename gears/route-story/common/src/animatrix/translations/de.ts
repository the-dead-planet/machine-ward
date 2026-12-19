import { TranslationTable } from "@apparatus";
import { AnimatrixTranslationKey } from "../model";

const de: TranslationTable<AnimatrixTranslationKey>['de'] = {
    "follow-current-point": 'Aktuellem Punkt folgen',
    "auto-rotate": 'Automatisch drehen',
    "camera-angle": 'Winkel',
    "camera-roll": 'Rollwinkel',
    "pitch": 'Neigung',
    "zoom": 'Zoom',
    "image-pause-duration": 'Bildpausendauer',
    "route-playback-duration-tooltip": 'So lange dauert die Routenanimation, ohne Pausen zum Anzeigen von Bildern.',
    "route-playback-duration": 'Dauer der Routenwiedergabe',
    "playback-pacing": 'Wiedergabetempo',
    "playback-pacing-locked": 'Stoppe die Wiedergabe oder Aufnahme, um das Wiedergabetempo zu ändern.',
    "time-pacing": 'Zeit',
    "time-pacing-tooltip": 'Bei der Wiedergabe und Aufnahme folgt die Routenmarkierung dem zeitlichen Ablauf der ursprünglichen Fahrt, einschließlich ihrer Tempowechsel.',
    "distance-pacing": 'Distanz',
    "distance-pacing-tooltip": 'Bei der Wiedergabe und Aufnahme bewegt sich die Routenmarkierung mit gleichmäßiger Geschwindigkeit entlang der Route, unabhängig vom Tempo der ursprünglichen Fahrt.',
    "playback": 'Wiedergabe',
    "constant-playback-speed": 'Geschätzte Kartengeschwindigkeit beim Wiedergabezoom: {{speed}} px/s.',
    "timeline-playback-speed": '{{speed}}× Originalgeschwindigkeit.',
    "timeline-playback-speed-tooltip": 'Wiedergabegeschwindigkeit: {{speed}}× so schnell wie bei der Aufzeichnung. 1× entspricht dem ursprünglichen Tempo, bei 2× läuft die Route doppelt so schnell ab.',
    "total-recording-duration": 'Gesamte Aufnahmedauer',
    "estimated-recording-duration": 'Geschätzte Aufnahmedauer',
    "recording-duration-estimate-hint": 'Geschätzte Aufnahmedauer ohne die Zeit, die die Kamera vor jedem Foto zum Ausrichten braucht.',
    "pan-to-whole-route-at-end": 'Am Ende zur gesamten Route schwenken',
    "fit-whole-route": 'Gesamte Route anzeigen',
    "search": 'Steuerungen durchsuchen',
};

export default de;
