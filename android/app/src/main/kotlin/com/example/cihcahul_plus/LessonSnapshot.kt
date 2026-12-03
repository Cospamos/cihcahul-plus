package com.constinox.cihcahul_plus

import android.content.Context
import org.json.JSONObject
import java.util.Calendar

/** One lesson as pushed by Dart (see WidgetSyncService). Times are epoch millis; a/b are "HH:mm". */
data class Lesson(
    val start: Long,
    val end: Long,
    val startText: String,
    val endText: String,
    val name: String,
    val room: String,
    val dayName: String,
) {
    val range: String get() = "$startText-$endText"
}

data class Labels(
    val now: String,
    val next: String,
    val breakLabel: String,
    val notStarted: String,
    val noMoreToday: String,
    val noLessons: String,
    val room: String,
)

enum class DayState { IN_LESSON, BREAK, BEFORE_DAY, AFTER_DAY, NO_LESSONS_TODAY }

/** What the widget and tiles show at a given moment. */
data class Pick(
    val state: DayState,
    val current: Lesson?,
    val next: Lesson?,
    /** For BREAK: the gap between the previous lesson's end and the next lesson's start, e.g. "09:30-09:40". */
    val breakRange: String?,
)

class LessonSnapshot(val labels: Labels, val lessons: List<Lesson>) {

    fun pick(nowMillis: Long): Pick {
        val current = lessons.firstOrNull { nowMillis >= it.start && nowMillis < it.end }
        val next = lessons.firstOrNull { it.start > nowMillis && it.start != current?.start }
        if (current != null) return Pick(DayState.IN_LESSON, current, next, null)

        val today = lessons.filter { sameDay(it.start, nowMillis) }
        if (today.isEmpty()) return Pick(DayState.NO_LESSONS_TODAY, null, next, null)
        if (nowMillis < today.first().start) return Pick(DayState.BEFORE_DAY, null, next, null)
        if (nowMillis >= today.last().end) return Pick(DayState.AFTER_DAY, null, next, null)

        val previous = today.lastOrNull { it.end <= nowMillis }
        val gap = if (previous != null && next != null) "${previous.endText}-${next.startText}" else null
        return Pick(DayState.BREAK, null, next, gap)
    }

    /** True when [lesson] happens on the same calendar day as [nowMillis] (device time zone). */
    fun isToday(lesson: Lesson, nowMillis: Long) = sameDay(lesson.start, nowMillis)

    /** Next moment the picture can change: a lesson start or end, or the next midnight. */
    fun nextBoundary(nowMillis: Long): Long {
        val cal = Calendar.getInstance().apply {
            timeInMillis = nowMillis
            add(Calendar.DAY_OF_YEAR, 1)
            set(Calendar.HOUR_OF_DAY, 0); set(Calendar.MINUTE, 0); set(Calendar.SECOND, 2); set(Calendar.MILLISECOND, 0)
        }
        var best = cal.timeInMillis
        for (l in lessons) {
            if (l.start > nowMillis && l.start < best) best = l.start
            if (l.end > nowMillis && l.end < best) best = l.end
        }
        return best
    }

    companion object {
        const val PREFS = "lesson_widget"
        const val KEY = "snapshot"

        fun save(context: Context, json: String) {
            context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString(KEY, json).apply()
        }

        fun load(context: Context): LessonSnapshot? {
            val json = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY, null) ?: return null
            return runCatching { parse(json) }.getOrNull()
        }

        fun parse(json: String): LessonSnapshot {
            val root = JSONObject(json)
            val l = root.getJSONObject("labels")
            val labels = Labels(
                now = l.getString("now"),
                next = l.getString("next"),
                breakLabel = l.getString("break"),
                notStarted = l.getString("notStarted"),
                noMoreToday = l.getString("noMoreToday"),
                noLessons = l.getString("noLessons"),
                room = l.getString("room"),
            )
            val arr = root.getJSONArray("lessons")
            val lessons = (0 until arr.length()).map { i ->
                val o = arr.getJSONObject(i)
                Lesson(
                    start = o.getLong("s"), end = o.getLong("e"),
                    startText = o.getString("a"), endText = o.getString("b"),
                    name = o.getString("n"), room = o.optString("r", ""), dayName = o.optString("d", ""),
                )
            }.sortedBy { it.start }
            return LessonSnapshot(labels, lessons)
        }

        private fun sameDay(a: Long, b: Long): Boolean {
            val x = Calendar.getInstance().apply { timeInMillis = a }
            val y = Calendar.getInstance().apply { timeInMillis = b }
            return x.get(Calendar.YEAR) == y.get(Calendar.YEAR) &&
                x.get(Calendar.DAY_OF_YEAR) == y.get(Calendar.DAY_OF_YEAR)
        }
    }
}
