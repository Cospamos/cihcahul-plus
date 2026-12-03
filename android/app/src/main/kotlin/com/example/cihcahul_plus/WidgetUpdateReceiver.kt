package com.constinox.cihcahul_plus

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/** Alarm ticks and system events that change what "now" means (reboot, clock or time zone change, app update). */
class WidgetUpdateReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        WidgetUpdater.updateAll(context)
    }
}
