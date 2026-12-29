package com.gatetutor.call

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import androidx.core.app.NotificationCompat
import androidx.core.app.Person
import androidx.core.content.ContextCompat
import androidx.core.graphics.drawable.IconCompat

/** Draws the ongoing-call notification: picture, name, timer, Mute and Hang up. */
internal object CallNotification {
  const val ID = 1
  private const val CHANNEL = "tutor-call"

  fun build(context: Context, call: CallDetails): Notification {
    createChannel(context)
    val tutor = Person.Builder()
      .setName(call.title)
      .setIcon(IconCompat.createWithResource(context, R.drawable.tutor_call_picture))
      .setImportant(true)
      .build()
    val style = NotificationCompat.CallStyle
      .forOngoingCall(tutor, buttonIntent(context, TutorCallService.HANG_UP))
      .setDeclineButtonColorHint(ContextCompat.getColor(context, R.color.tutor_call_hang_up))
    val muteIcon = if (call.muted) R.drawable.tutor_call_mic_off else R.drawable.tutor_call_mic

    return NotificationCompat.Builder(context, CHANNEL)
      .setSmallIcon(R.drawable.tutor_call_small)
      .setContentTitle(call.title)
      .setContentText(call.text)
      .setContentIntent(openAppIntent(context))
      .setStyle(style)
      .addAction(muteIcon, call.muteLabel, buttonIntent(context, TutorCallService.TOGGLE_MUTE))
      .setColor(ContextCompat.getColor(context, R.color.tutor_call_background))
      .setColorized(true)
      .setCategory(NotificationCompat.CATEGORY_CALL)
      .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
      .setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_IMMEDIATE)
      .setOngoing(true)
      .setOnlyAlertOnce(true)
      .setShowWhen(call.startedAt != null)
      .setUsesChronometer(call.startedAt != null)
      .setWhen(call.startedAt?.toLong() ?: System.currentTimeMillis())
      .build()
  }

  fun update(context: Context, call: CallDetails) {
    manager(context).notify(ID, build(context, call))
  }

  private fun createChannel(context: Context) {
    val name = context.getString(R.string.tutor_call_channel)
    val channel = NotificationChannel(CHANNEL, name, NotificationManager.IMPORTANCE_DEFAULT)
    // It must stay near the top, but never make a sound over the tutor's voice.
    channel.setSound(null, null)
    channel.enableVibration(false)
    channel.lockscreenVisibility = Notification.VISIBILITY_PUBLIC
    manager(context).createNotificationChannel(channel)
  }

  private fun manager(context: Context) =
    context.getSystemService(NotificationManager::class.java)

  private fun buttonIntent(context: Context, action: String): PendingIntent {
    val intent = Intent(context, TutorCallService::class.java).setAction(action)
    return PendingIntent.getService(context, 0, intent, PendingIntent.FLAG_IMMUTABLE)
  }

  private fun openAppIntent(context: Context): PendingIntent? {
    val intent = context.packageManager.getLaunchIntentForPackage(context.packageName) ?: return null
    return PendingIntent.getActivity(context, 0, intent, PendingIntent.FLAG_IMMUTABLE)
  }
}
