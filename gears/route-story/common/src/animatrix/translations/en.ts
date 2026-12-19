import { TranslationTable } from "@apparatus";
import { AnimatrixTranslationKey } from "../model";

const en: TranslationTable<AnimatrixTranslationKey>['en'] = {
    "follow-current-point": 'Follow current point',
    "auto-rotate": 'Auto rotate',
    "camera-angle": 'Angle',
    "camera-roll": 'Roll',
    "pitch": 'Pitch',
    "zoom": 'Zoom',
    "image-pause-duration": 'Image pause duration',
    "route-playback-duration": 'Route playback duration',
    "route-playback-duration-tooltip": 'How long the route animation takes, excluding pauses to show images.',
    "playback-pacing": 'Playback pacing',
    "playback-pacing-locked": 'Stop playback or recording to change playback pacing.',
    "time-pacing": 'Time',
    "time-pacing-tooltip": 'During playback and recording, the route marker follows the timing of the original trip, including its changes in pace.',
    "distance-pacing": 'Distance',
    "distance-pacing-tooltip": 'During playback and recording, the route marker moves along the route at a steady speed, regardless of the original trip’s pace.',
    "playback": 'Playback',
    "constant-playback-speed": 'Estimated map speed at playback zoom: {{speed}} px/s.',
    "timeline-playback-speed": '{{speed}}× recorded speed.',
    "timeline-playback-speed-tooltip": 'Playback speed: {{speed}}× the recorded speed. 1× matches the original timing; 2× plays the route twice as fast.',
    "total-recording-duration": 'Total recording duration',
    "estimated-recording-duration": 'Estimated recording duration',
    "recording-duration-estimate-hint": 'Estimated recording duration. Does not include time for the camera to settle before each photo.',
    "pan-to-whole-route-at-end": 'Pan to whole route at end',
    "fit-whole-route": 'Fit whole route',
    "search": 'Search controls',
};

export default en;
