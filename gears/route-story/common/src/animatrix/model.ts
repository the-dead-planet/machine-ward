export interface AnimationControlsType {
    playbackPacing: PlaybackPacing;
    /**
     * How long to view the image for (in milliseconds).
     * Defaults to `3000` (3 seconds).
     */
    displayImageDuration: number;
    /**
     * How long it takes for the current point to travel from the start to the end of the route (in milliseconds).
     * Does not include the time the camera pauses on displayed images; `total recording duration` = this + number of displayed images * `displayImageDuration`.
     */
    routePlaybackDuration: number;

    /**
     * Whether the camera should move to keep current point in the center of the map.
     */
    followCurrentPointPosition: boolean;
    cameraZoom: number;
    /**
     * Map bearing in degrees, or an offset from the route heading when followCurrentPointBearing is enabled.
     */
    cameraBearing: number;
    /**
     * Camera pitch during recording, in degrees.
     */
    cameraPitch: number;
    /**
     * Camera roll around its viewing axis, in degrees.
     */
    cameraRoll: number;
    showRollDial: boolean;
    /**
     * Easing duration in milliseconds given to animation function.
     */
    easeDuration: number;

    /**
     * If set to `true`, will apply rotation according to the direction where current point is heading to.
     */
    followCurrentPointBearing: boolean;

    /**
     * If set to `true`, when the route animation runs to the end it will pan the camera to fit the
     * whole route bounding box (and mark the route end on the player timeline).
     */
    panToWholeRouteAtEnd: boolean;
}

export type PlaybackPacing = 'timeline' | 'distance';

export enum AnimatrixTranslationKey {
    FollowCurrentPoint = 'follow-current-point',
    CameraTracking = 'camera-tracking',
    EnableCameraTracking = 'enable-camera-tracking',
    DisableCameraTracking = 'disable-camera-tracking',
    CameraTrackingHint = 'camera-tracking-hint',
    CameraNavigationBlocked = 'camera-navigation-blocked',
    LinkedCameraCompass = 'linked-camera-compass',
    AutoRotate = 'auto-rotate',
    EnableAutoRotate = 'enable-auto-rotate',
    DisableAutoRotate = 'disable-auto-rotate',
    CameraAngle = 'camera-angle',
    CameraBearing = 'camera-bearing',
    CameraBearingHint = 'camera-bearing-hint',
    CameraZoom = 'camera-zoom',
    RollDial = 'roll-dial',
    CameraRoll = 'camera-roll',
    ShowRollDial = 'show-roll-dial',
    HideRollDial = 'hide-roll-dial',
    Pitch = 'pitch',
    Zoom = 'zoom',
    ImagePauseDuration = 'image-pause-duration',
    RoutePlaybackDuration = 'route-playback-duration',
    RoutePlaybackDurationTooltip = 'route-playback-duration-tooltip',
    PlaybackPacing = 'playback-pacing',
    Playback = 'playback',
    PlaybackPacingLocked = 'playback-pacing-locked',
    TimePacing = 'time-pacing',
    TimePacingTooltip = 'time-pacing-tooltip',
    DistancePacing = 'distance-pacing',
    DistancePacingTooltip = 'distance-pacing-tooltip',
    TimelinePlaybackSpeed = 'timeline-playback-speed',
    TimelinePlaybackSpeedTooltip = 'timeline-playback-speed-tooltip',
    ConstantPlaybackSpeed = 'constant-playback-speed',
    TotalRecordingDuration = 'total-recording-duration',
    EstimatedRecordingDuration = 'estimated-recording-duration',
    RecordingDurationEstimateHint = 'recording-duration-estimate-hint',
    PanToWholeRouteAtEnd = 'pan-to-whole-route-at-end',
    FitWholeRoute = 'fit-whole-route',
    Search = 'search',
}
