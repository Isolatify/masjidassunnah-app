package com.masjidassunnah.silentmode

import android.app.NotificationManager
import android.content.Context
import android.content.Intent
import android.media.AudioManager
import android.os.Build
import android.provider.Settings
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class SilentModeModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("SilentMode")

    Function("isAvailable") {
      Build.VERSION.SDK_INT >= Build.VERSION_CODES.M
    }

    Function("hasPolicyAccess") {
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) return@Function true
      notificationManager()?.isNotificationPolicyAccessGranted == true
    }

    Function("getRingerMode") {
      when (audioManager()?.ringerMode) {
        AudioManager.RINGER_MODE_SILENT -> "silent"
        AudioManager.RINGER_MODE_VIBRATE -> "vibrate"
        else -> "normal"
      }
    }

    Function("requestPolicyAccess") {
      val context = appContext.reactContext ?: return@Function false
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) return@Function true
      val intent = Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS)
      intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      context.startActivity(intent)
      true
    }

    Function("setRingerMode") { mode: String ->
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M &&
        notificationManager()?.isNotificationPolicyAccessGranted != true
      ) return@Function false

      return@Function try {
        val audio = audioManager() ?: return@Function false
        val target = when (mode) {
          "silent" -> AudioManager.RINGER_MODE_SILENT
          "vibrate" -> AudioManager.RINGER_MODE_VIBRATE
          else -> AudioManager.RINGER_MODE_NORMAL
        }
        audio.ringerMode = target
        audio.ringerMode == target
      } catch (_: SecurityException) {
        false
      }
    }
  }

  private fun notificationManager(): NotificationManager? =
    appContext.reactContext?.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager

  private fun audioManager(): AudioManager? =
    appContext.reactContext?.getSystemService(Context.AUDIO_SERVICE) as? AudioManager
}
