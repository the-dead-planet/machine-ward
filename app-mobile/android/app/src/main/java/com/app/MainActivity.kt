package com.app
import android.os.Bundle
import android.os.Build
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultReactActivityDelegate
import com.swmansion.rnscreens.fragment.restoration.RNScreensFragmentFactory
import com.thedeadplanet.routestory.SliderGestureExclusion

class MainActivity : ReactActivity() {
    private var sliderGestureExclusion: SliderGestureExclusion? = null

    /**
     * Returns the name of the main component registered from JavaScript. This is used to schedule
     * rendering of the component.
     */
    override fun getMainComponentName(): String = "App"

    /**
     * Returns the default [ReactActivityDelegate].
     */
    override fun createReactActivityDelegate(): ReactActivityDelegate = DefaultReactActivityDelegate(this, mainComponentName)

    override fun onCreate(savedInstanceState: Bundle?) {
        supportFragmentManager.fragmentFactory = RNScreensFragmentFactory()
        super.onCreate(savedInstanceState)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            sliderGestureExclusion = SliderGestureExclusion(window.decorView).also {
                it.attach()
            }
        }
    }

    override fun onDestroy() {
        sliderGestureExclusion?.detach()
        sliderGestureExclusion = null
        super.onDestroy()
    }
}
