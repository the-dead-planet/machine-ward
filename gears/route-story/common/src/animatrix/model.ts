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
    cameraTrackingEnabled: boolean;
    cameraZoom: number;
    /**
     * Map bearing in degrees, or an offset from the route heading when rotateCameraWithRoute is enabled.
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
     * Rotate the camera as the route changes direction.
     */
    rotateCameraWithRoute: boolean;

    /**
     * If set to `true`, when the route animation runs to the end it will pan the camera to fit the
     * whole route bounding box (and mark the route end on the player timeline).
     */
    panToWholeRouteAtEnd: boolean;
}

export type PlaybackPacing = 'timeline' | 'distance';

export enum AnimatrixTranslationKey {
    CameraTracking = 'camera-tracking',
    EnableCameraTracking = 'enable-camera-tracking',
    DisableCameraTracking = 'disable-camera-tracking',
    CameraTrackingOnHint = 'camera-tracking-on-hint',
    CameraTrackingOffHint = 'camera-tracking-off-hint',
    RotateCameraWithRouteOnHint = 'rotate-camera-with-route-on-hint',
    RotateCameraWithRouteOffHint = 'rotate-camera-with-route-off-hint',
    CameraNavigationBlocked = 'camera-navigation-blocked',
    LinkedCameraCompass = 'linked-camera-compass',
    RotateCameraWithRoute = 'rotate-camera-with-route',
    StopRotatingCameraWithRoute = 'stop-rotating-camera-with-route',
    CameraAngle = 'camera-angle',
    CameraBearing = 'camera-bearing',
    CameraBearingOffsetHint = 'camera-bearing-offset-hint',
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
}
