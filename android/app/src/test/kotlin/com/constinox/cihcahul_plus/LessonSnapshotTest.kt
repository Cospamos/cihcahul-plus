package com.constinox.cihcahul_plus

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Test
import java.util.Calendar

class LessonSnapshotTest {

    // Wednesday 2026-12-02 and Thursday 2026-12-03, device time zone (the logic only compares calendar days).
    private fun at(day: Int, h: Int, m: Int): Long = Calendar.getInstance().apply {
        set(2026, Calendar.DECEMBER, day, h, m, 0); set(Calendar.MILLISECOND, 0)
    }.timeInMillis

    private fun lesson(day: Int, a: String, b: String, name: String, room: String = "431"): String {
        val (ah, am) = a.split(":").map { it.toInt() }
        val (bh, bm) = b.split(":").map { it.toInt() }
        return """{"s":${at(day, ah, am)},"e":${at(day, bh, bm)},"a":"$a","b":"$b","n":"$name","r":"$room","d":"D$day"}"""
    }

    private val labels = """{"now":"Acum","next":"Urmeaza","break":"Pauza","notStarted":"NS","noMoreToday":"NM","noLessons":"NL","room":"Sala"}"""

    // Wed: 08:00-09:30 Geografie, 09:40-11:10 Informatica, 13:20-14:50 Matematica. Thu: 08:00-09:30 Fizica.
    private val snapshot = LessonSnapshot.parse(
        """{"v":1,"labels":$labels,"lessons":[
            ${lesson(2, "08:00", "09:30", "Geografie")},
            ${lesson(2, "09:40", "11:10", "Informatica", "314")},
            ${lesson(2, "13:20", "14:50", "Matematica")},
            ${lesson(3, "08:00", "09:30", "Fizica")}]}""",
    )

    @Test fun duringFirstLessonShowsCurrentAndNext() {
        val p = snapshot.pick(at(2, 8, 30))
        assertEquals(DayState.IN_LESSON, p.state)
        assertEquals("Geografie", p.current!!.name)
        assertEquals("Informatica", p.next!!.name)
        assertEquals("08:00-09:30", p.current!!.range)
    }

    @Test fun lessonBoundaryBelongsToTheNewLesson() {
        assertEquals("Informatica", snapshot.pick(at(2, 9, 40)).current!!.name)   // start inclusive
        assertEquals(DayState.BREAK, snapshot.pick(at(2, 9, 30)).state)           // end exclusive
    }

    @Test fun betweenLessonsIsABreakWithItsRange() {
        val p = snapshot.pick(at(2, 9, 35))
        assertEquals(DayState.BREAK, p.state)
        assertNull(p.current)
        assertEquals("09:30-09:40", p.breakRange)
        assertEquals("Informatica", p.next!!.name)
    }

    @Test fun longGapAtLunchIsStillABreak() {
        val p = snapshot.pick(at(2, 12, 0))
        assertEquals(DayState.BREAK, p.state)
        assertEquals("11:10-13:20", p.breakRange)
        assertEquals("Matematica", p.next!!.name)
    }

    @Test fun beforeTheFirstLesson() {
        val p = snapshot.pick(at(2, 7, 0))
        assertEquals(DayState.BEFORE_DAY, p.state)
        assertEquals("Geografie", p.next!!.name)
    }

    @Test fun afterTheLastLessonPointsToTomorrow() {
        val p = snapshot.pick(at(2, 16, 0))
        assertEquals(DayState.AFTER_DAY, p.state)
        assertEquals("Fizica", p.next!!.name)
        assertEquals(false, snapshot.isToday(p.next!!, at(2, 16, 0)))
        assertEquals("D3", p.next!!.dayName)
    }

    @Test fun lastLessonOfTheDayHasNextOnTheFollowingDay() {
        val p = snapshot.pick(at(2, 14, 0))
        assertEquals(DayState.IN_LESSON, p.state)
        assertEquals("Fizica", p.next!!.name)
    }

    @Test fun dayWithoutLessonsAndNothingAfter() {
        val p = snapshot.pick(at(3, 20, 0))
        assertEquals(DayState.AFTER_DAY, p.state)
        assertNull(p.next)
    }

    @Test fun nextBoundaryIsTheNextStartOrEnd() {
        assertEquals(at(2, 9, 30), snapshot.nextBoundary(at(2, 8, 30)))   // lesson ends
        assertEquals(at(2, 9, 40), snapshot.nextBoundary(at(2, 9, 31)))   // next starts
        val late = snapshot.nextBoundary(at(3, 20, 0))                    // nothing left: next midnight
        assertNotNull(late)
        val cal = Calendar.getInstance().apply { timeInMillis = late }
        assertEquals(4, cal.get(Calendar.DAY_OF_MONTH)); assertEquals(0, cal.get(Calendar.HOUR_OF_DAY))
    }

    @Test fun emptySnapshotIsSafe() {
        val empty = LessonSnapshot.parse("""{"v":1,"labels":$labels,"lessons":[]}""")
        val p = empty.pick(at(2, 12, 0))
        assertEquals(DayState.NO_LESSONS_TODAY, p.state)
        assertNull(p.next)
    }
}
