import { TranslationTable } from "@apparatus";
import { AnimatrixTranslationKey } from "../model";

const ru: TranslationTable<AnimatrixTranslationKey>['ru'] = {
    "follow-current-point": 'Следовать за текущей точкой',
    "auto-rotate": 'Автоповорот',
    "camera-angle": 'Угол',
    "camera-roll": 'Крен',
    "pitch": 'Наклон',
    "zoom": 'Зум',
    "image-pause-duration": 'Длительность паузы изображения',
    "increase-duration": '{{duration}}: увеличить на 1 секунду',
    "decrease-duration": '{{duration}}: уменьшить на 1 секунду',
    "route-playback-duration": 'Длительность воспроизведения маршрута',
    "playback-pacing": 'Темп воспроизведения',
    "change-playback-pacing": 'Изменить темп воспроизведения',
    "timeline-pacing": 'По временной шкале',
    "constant": 'Постоянный',
    "total-recording-duration": 'Общая длительность записи',
    "estimated-recording-duration": 'Примерная длительность записи',
    "recording-duration-estimate-hint": 'Примерная длительность записи без учёта времени стабилизации камеры перед каждой фотографией.',
    "pan-to-whole-route-at-end": 'Переместить ко всему маршруту в конце',
    "search": 'Поиск управления',
};

export default ru;
