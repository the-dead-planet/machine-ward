import { TranslationTable } from "@apparatus";
import { AnimatrixTranslationKey } from "../model";

const jp: TranslationTable<AnimatrixTranslationKey>['jp'] = {
    "follow-current-point": '現在地に追従',
    "auto-rotate": '自動回転',
    "camera-angle": 'アングル',
    "camera-roll": 'ロール',
    "pitch": 'ピッチ',
    "zoom": 'ズーム',
    "image-pause-duration": '画像の一時停止時間',
    "increase-route-playback-duration": 'ルートアニメーション時間を1秒増やす',
    "decrease-route-playback-duration": 'ルートアニメーション時間を1秒減らす',
    "increase-image-pause-duration": '画像の一時停止時間を1秒増やす',
    "decrease-image-pause-duration": '画像の一時停止時間を1秒減らす',
    "route-playback-duration": 'ルートアニメーション時間',
    "playback-pacing": '再生ペース',
    "change-playback-pacing": '再生ペースを変更',
    "playback-pacing-locked": '再生ペースを変更するには、再生または録画を停止してください。',
    "timeline-pacing": 'タイムライン',
    "playback": '再生',
    "constant-playback-speed": '再生時のズームでの推定地図上速度：{{speed}} px/s。',
    "timeline-playback-speed": '記録時の{{speed}}倍速。',
    "increase-playback-speed": '再生速度を上げる',
    "decrease-playback-speed": '再生速度を下げる',
    "constant": '一定',
    "total-recording-duration": '録画時間の合計',
    "estimated-recording-duration": '推定録画時間',
    "recording-duration-estimate-hint": '推定録画時間。各写真の表示前にカメラが安定するまでの時間は含みません。',
    "pan-to-whole-route-at-end": '最後にルート全体へパン',
    "fit-whole-route": 'ルート全体を表示',
    "search": 'コントロールを検索',
};

export default jp;
