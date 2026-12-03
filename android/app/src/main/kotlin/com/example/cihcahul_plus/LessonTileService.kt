package com.constinox.cihcahul_plus

import android.app.PendingIntent
import android.content.Intent
import android.os.Build
import android.service.quicksettings.Tile
import android.service.quicksettings.TileService

/**
 * Quick-settings tiles (the notification shade, also reachable from the lock screen).
 * Android does not allow arbitrary layouts there, so the same information is split over two tiles:
 * one for the lesson in progress and one for the next lesson. Tapping opens the app.
 */
abstract class BaseLessonTile : TileService() {

    /** Returns label, subtitle and whether the tile should look "active". */
    protected abstract fun content(snapshot: LessonSnapshot, pick: Pick, now: Long): Triple<String, String, Boolean>

    override fun onStartListening() = refresh()

    override fun onClick() {
        if (isLocked) unlockAndRun { openApp() } else openApp()
    }

    private fun refresh() {
        val tile = qsTile ?: return
        val snapshot = LessonSnapshot.load(this)
        if (snapshot == null) {
            tile.label = getString(R.string.widget_open_app)
            tile.state = Tile.STATE_INACTIVE
            if (Build.VERSION.SDK_INT >= 29) tile.subtitle = null
        } else {
            val now = System.currentTimeMillis()
            val (label, subtitle, active) = content(snapshot, snapshot.pick(now), now)
            tile.label = label
            tile.state = if (active) Tile.STATE_ACTIVE else Tile.STATE_INACTIVE
            if (Build.VERSION.SDK_INT >= 29) tile.subtitle = subtitle.ifEmpty { null }
            else if (subtitle.isNotEmpty()) tile.label = "$label $subtitle"
        }
        tile.updateTile()
    }

    private fun openApp() {
        val intent = Intent(this, MainActivity::class.java)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
        if (Build.VERSION.SDK_INT >= 34) {
            val pending = PendingIntent.getActivity(this, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
            startActivityAndCollapse(pending)
        } else {
            @Suppress("DEPRECATION") startActivityAndCollapse(intent)
        }
    }

    protected fun detail(l: Labels, lesson: Lesson, prefix: String = ""): String {
        val room = if (lesson.room.isBlank()) "" else ", ${l.room} ${lesson.room}"
        return "$prefix${lesson.range}$room"
    }
}

class NowTileService : BaseLessonTile() {
    override fun content(snapshot: LessonSnapshot, pick: Pick, now: Long): Triple<String, String, Boolean> {
        val l = snapshot.labels
        return when (pick.state) {
            DayState.IN_LESSON -> Triple(pick.current!!.name, detail(l, pick.current), true)
            DayState.BREAK -> Triple(l.breakLabel, pick.breakRange ?: "", false)
            DayState.BEFORE_DAY -> Triple(l.notStarted, "", false)
            DayState.AFTER_DAY -> Triple(l.noMoreToday, "", false)
            DayState.NO_LESSONS_TODAY -> Triple(l.noLessons, "", false)
        }
    }
}

class NextTileService : BaseLessonTile() {
    override fun content(snapshot: LessonSnapshot, pick: Pick, now: Long): Triple<String, String, Boolean> {
        val l = snapshot.labels
        val next = pick.next ?: return Triple(l.next, l.noLessons, false)
        val prefix = if (snapshot.isToday(next, now)) "" else "${next.dayName} "
        return Triple(next.name, detail(l, next, prefix), false)
    }
}
