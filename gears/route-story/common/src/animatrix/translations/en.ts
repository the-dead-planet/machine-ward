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
    "increase-duration": '{{duration}}: increase by 1 second',
    "decrease-duration": '{{duration}}: decrease by 1 second',
    "route-playback-duration": 'Route playback duration',
    "playback-pacing": 'Playback pacing',
    "change-playback-pacing": 'Change playback pacing',
    "timeline-pacing": 'Timeline',
    "constant": 'Constant',
    "total-recording-duration": 'Total recording duration',
    "estimated-recording-duration": 'Estimated recording duration',
    "recording-duration-estimate-hint": 'Estimated recording duration. Does not include time for the camera to settle before each photo.',
    "pan-to-whole-route-at-end": 'Pan to whole route at end',
    "search": 'Search controls',
};

export default en;
