package com.gatetutor.call

import android.app.Service
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder
import androidx.core.app.ServiceCompat

/**
 * Runs for as long as a call does. Android lets an app use the microphone while the phone is locked
 * only if a service like this one is running and its notification is showing.
 */
class TutorCallService : Service() {
  override fun onBind(intent: Intent?): IBinder? = null

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    val module = TutorCallModule.current
    val call = module?.call
    if (call == null) {
      stopSelf()
      return START_NOT_STICKY
    }
    when (intent?.action) {
      HANG_UP -> module.hangUpTapped()
      TOGGLE_MUTE -> module.muteTapped()
      else -> showNotification(call)
    }
    return START_NOT_STICKY
  }

  /** The student swiped the app away from the recent apps list, so the call ends too. */
  override fun onTaskRemoved(rootIntent: Intent?) {
    TutorCallModule.current?.hangUpTapped()
    stopSelf()
  }

  private fun showNotification(call: CallDetails) {
    val microphone =
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE else 0
    ServiceCompat.startForeground(
      this, CallNotification.ID, CallNotification.build(this, call), microphone
    )
    isShowing = true
  }

  override fun onDestroy() {
    isShowing = false
  }

  companion object {
    /** Android refuses updates to a call notification before its service has shown it. */
    var isShowing = false
      private set

    const val HANG_UP = "com.gatetutor.call.HANG_UP"
    const val TOGGLE_MUTE = "com.gatetutor.call.TOGGLE_MUTE"
  }
}
