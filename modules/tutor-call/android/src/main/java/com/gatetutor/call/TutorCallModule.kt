package com.gatetutor.call

import android.content.Context
import android.content.Intent
import android.media.AudioDeviceInfo
import android.media.AudioManager
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactContext
import com.facebook.react.jstasks.HeadlessJsTaskConfig
import com.facebook.react.jstasks.HeadlessJsTaskContext
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/** The bridge between the app's call code and Android's call notification. */
class TutorCallModule : Module() {
  internal var call: CallDetails? = null
    private set

  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("TutorCall")
    Events("onHangUp", "onToggleMute")

    OnCreate { current = this@TutorCallModule }

    OnDestroy {
      if (current === this@TutorCallModule) current = null
      appContext.reactContext?.let(::stopService)
    }

    AsyncFunction("start") { details: CallDetails ->
      call = details
      context.startService(Intent(context, TutorCallService::class.java))
      keepAppCodeRunning()
    }.runOnQueue(Queues.MAIN)

    AsyncFunction("update") { details: CallDetails ->
      if (call != null) {
        call = details
        // If the service is still starting, it will show these details itself.
        if (TutorCallService.isShowing) CallNotification.update(context, details)
      }
    }.runOnQueue(Queues.MAIN)

    AsyncFunction("stop") {
      stopService(context)
    }.runOnQueue(Queues.MAIN)

    Function("hasBluetoothAudio") {
      val audio = context.getSystemService(AudioManager::class.java)
      audio.getDevices(AudioManager.GET_DEVICES_OUTPUTS).any { it.type in bluetoothTypes }
    }
  }

  internal fun hangUpTapped() = sendEvent("onHangUp")

  internal fun muteTapped() = sendEvent("onToggleMute")

  private fun stopService(context: Context) {
    call = null
    context.stopService(Intent(context, TutorCallService::class.java))
  }

  /** React Native pauses the app's timers in the background unless a task like this is running. */
  private fun keepAppCodeRunning() {
    val task = HeadlessJsTaskConfig("TutorCall", Arguments.createMap(), 0, true)
    HeadlessJsTaskContext.getInstance(context as ReactContext).startTask(task)
  }

  companion object {
    /** The service uses this to reach the running call. Null when the app's code is not loaded. */
    internal var current: TutorCallModule? = null

    private val bluetoothTypes = setOf(
      AudioDeviceInfo.TYPE_BLUETOOTH_A2DP,
      AudioDeviceInfo.TYPE_BLUETOOTH_SCO,
      AudioDeviceInfo.TYPE_BLE_HEADSET
    )
  }
}
