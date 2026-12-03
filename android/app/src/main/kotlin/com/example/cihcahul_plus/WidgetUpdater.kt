package com.constinox.cihcahul_plus

import android.app.AlarmManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.os.Build
import android.service.quicksettings.TileService

/**
 * Refreshes every widget instance and the quick-settings tiles, then arms one alarm for the next
 * moment the answer changes (a lesson starts or ends, or midnight).
 */
object WidgetUpdater {
    const val ACTION_TICK = "com.constinox.cihcahul_plus.WIDGET_TICK"
    private const val TICK_REQUEST = 7301

    fun updateAll(context: Context) {
        val app = context.applicationContext
        val snapshot = LessonSnapshot.load(app)
        val now = System.currentTimeMillis()

        val manager = AppWidgetManager.getInstance(app)
        val ids = manager.getAppWidgetIds(ComponentName(app, LessonWidgetProvider::class.java))
        for (id in ids) manager.updateAppWidget(id, LessonWidgetProvider.render(app, snapshot, now))

        for (cls in listOf(NowTileService::class.java, NextTileService::class.java)) {
            runCatching { TileService.requestListeningState(app, ComponentName(app, cls)) }
        }
        schedule(app, snapshot, now)
    }

    private fun schedule(context: Context, snapshot: LessonSnapshot?, now: Long) {
        val alarms = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val intent = Intent(context, WidgetUpdateReceiver::class.java).setAction(ACTION_TICK)
        val pending = PendingIntent.getBroadcast(
            context, TICK_REQUEST, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )
        val at = (snapshot?.nextBoundary(now) ?: (now + 30 * 60 * 1000)).coerceAtLeast(now + 1000)
        val exact = Build.VERSION.SDK_INT < Build.VERSION_CODES.S || alarms.canScheduleExactAlarms()
        if (exact) alarms.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pending)
        else alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pending)
    }
}
