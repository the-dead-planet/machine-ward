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
    "timeline-pacing": 'タイムライン',
    "constant": '一定',
    "total-recording-duration": '録画時間の合計',
    "estimated-recording-duration": '推定録画時間',
    "recording-duration-estimate-hint": '推定録画時間。各写真の表示前にカメラが安定するまでの時間は含みません。',
    "pan-to-whole-route-at-end": '最後にルート全体へパン',
    "search": 'コントロールを検索',
};

export default jp;
