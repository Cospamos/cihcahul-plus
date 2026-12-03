package com.constinox.cihcahul_plus

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.view.View
import android.widget.RemoteViews

/** Home-screen widget: the lesson in progress and the next one, with times and rooms. Tap opens the app. */
class LessonWidgetProvider : AppWidgetProvider() {

    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
        WidgetUpdater.updateAll(context)
    }

    override fun onAppWidgetOptionsChanged(context: Context, manager: AppWidgetManager, id: Int, options: android.os.Bundle) {
        WidgetUpdater.updateAll(context)
    }

    override fun onEnabled(context: Context) {
        WidgetUpdater.updateAll(context)
    }

    companion object {
        fun render(context: Context, snapshot: LessonSnapshot?, now: Long): RemoteViews {
            val views = RemoteViews(context.packageName, R.layout.widget_lessons)

            val open = PendingIntent.getActivity(
                context, 0,
                Intent(context, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP),
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
            )
            views.setOnClickPendingIntent(R.id.widget_root, open)

            if (snapshot == null) {
                // Never synced yet: invite the user to open the app once.
                setRow(views, 1, label = "", time = "", title = context.getString(R.string.widget_open_app), sub = "", dim = false)
                hideRow(views, 2)
                return views
            }

            val pick = snapshot.pick(now)
            val l = snapshot.labels

            when (pick.state) {
                DayState.IN_LESSON -> {
                    val c = pick.current!!
                    setRow(views, 1, l.now, c.range, c.name, roomText(l, c), dim = false)
                }
                DayState.BREAK -> setRow(views, 1, l.breakLabel, pick.breakRange ?: "", "", "", dim = false)
                DayState.BEFORE_DAY -> setRow(views, 1, "", "", l.notStarted, "", dim = false)
                DayState.AFTER_DAY -> setRow(views, 1, "", "", l.noMoreToday, "", dim = false)
                DayState.NO_LESSONS_TODAY -> setRow(views, 1, "", "", l.noLessons, "", dim = false)
            }

            val next = pick.next
            if (next == null) {
                hideRow(views, 2)
            } else {
                // A lesson on another day carries its weekday name ("Joi").
                val label = if (snapshot.isToday(next, now)) l.next else "${l.next}, ${next.dayName}"
                setRow(views, 2, label, next.range, next.name, roomText(l, next), dim = true)
            }
            return views
        }

        fun roomText(l: Labels, lesson: Lesson) = if (lesson.room.isBlank()) "" else "${l.room} ${lesson.room}"

        private fun ids(row: Int) = if (row == 1)
            intArrayOf(R.id.r1_label, R.id.r1_time, R.id.r1_title, R.id.r1_room, R.id.row1)
        else intArrayOf(R.id.r2_label, R.id.r2_time, R.id.r2_title, R.id.r2_room, R.id.row2)

        private fun setRow(v: RemoteViews, row: Int, label: String, time: String, title: String, sub: String, dim: Boolean) {
            val (lab, tim, tit, rom, box) = ids(row).toList()
            v.setViewVisibility(box, View.VISIBLE)
            if (row == 2) v.setViewVisibility(R.id.divider, View.VISIBLE)
            v.setTextViewText(lab, label); v.setViewVisibility(lab, if (label.isEmpty()) View.GONE else View.VISIBLE)
            v.setTextViewText(tim, time); v.setViewVisibility(tim, if (time.isEmpty()) View.GONE else View.VISIBLE)
            v.setTextViewText(tit, title); v.setViewVisibility(tit, if (title.isEmpty()) View.GONE else View.VISIBLE)
            v.setTextViewText(rom, sub); v.setViewVisibility(rom, if (sub.isEmpty()) View.GONE else View.VISIBLE)
        }

        private fun hideRow(v: RemoteViews, row: Int) {
            v.setViewVisibility(ids(row)[4], View.GONE)
            if (row == 2) v.setViewVisibility(R.id.divider, View.GONE)
        }
    }
}
