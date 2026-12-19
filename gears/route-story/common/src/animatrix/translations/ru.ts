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
    "route-playback-duration-tooltip": 'Длительность анимации маршрута без учёта пауз для показа изображений.',
    "route-playback-duration": 'Длительность воспроизведения маршрута',
    "playback-pacing": 'Темп воспроизведения',
    "playback-pacing-locked": 'Остановите воспроизведение или запись, чтобы изменить темп воспроизведения.',
    "time-pacing": 'Время',
    "time-pacing-tooltip": 'При воспроизведении и записи маркер маршрута движется в темпе исходной поездки, повторяя изменения скорости.',
    "distance-pacing": 'Расстояние',
    "distance-pacing-tooltip": 'При воспроизведении и записи маркер движется по маршруту с постоянной скоростью, независимо от темпа исходной поездки.',
    "playback": 'Воспроизведение',
    "constant-playback-speed": 'Примерная скорость по карте в масштабе воспроизведения: {{speed}} px/s.',
    "timeline-playback-speed": '{{speed}}× исходная скорость.',
    "timeline-playback-speed-tooltip": 'Множитель скорости воспроизведения: {{speed}}×. При 1× маршрут воспроизводится в исходном темпе, а при 2× — вдвое быстрее.',
    "total-recording-duration": 'Общая длительность записи',
    "estimated-recording-duration": 'Примерная длительность записи',
    "recording-duration-estimate-hint": 'Примерная длительность записи без учёта времени стабилизации камеры перед каждой фотографией.',
    "pan-to-whole-route-at-end": 'Переместить ко всему маршруту в конце',
    "fit-whole-route": 'Показать весь маршрут',
    "search": 'Поиск управления',
};

export default ru;
