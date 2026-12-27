import 'dart:convert';

import 'package:cihcahul_plus/core/api/edupage_remote_datasource.dart';
import 'package:cihcahul_plus/core/models/timetable_day.dart';
import 'package:cihcahul_plus/core/services/localization_service.dart';
import 'package:cihcahul_plus/core/services/reactive_store.dart';
import 'package:cihcahul_plus/core/services/timetable_service.dart';
import 'package:cihcahul_plus/core/utils/converter.dart';
import 'package:cihcahul_plus/core/utils/logger.dart';
import 'package:cihcahul_plus/core/utils/short_schedule.dart';
import 'package:flutter/services.dart';
import 'package:week_number/iso.dart';

/// Hands the user's upcoming lessons to the native home-screen widget and the
/// quick-settings tiles.
///
/// The widget keeps working while the app is closed, so Android cannot ask
/// Dart "what is on right now?". Instead this service pushes a snapshot of the
/// next [horizonDays] days, already filtered the way the timetable list is
/// (group, language track, odd/even week, student vs teacher), together with
/// every visible label in the current language. The native code only picks the
/// current and the next lesson out of that snapshot.
class WidgetSyncService {
  static const _channel = MethodChannel('app.channel.notifications');
  static const int horizonDays = 14;

  static Future<void> sync() async {
    try {
      final payload = await _buildPayload();
      await _channel.invokeMethod('updateWidgetData', {
        'json': jsonEncode(payload),
      });
    } catch (e) {
      // The widget is a convenience. It must never break the app.
      Log.error("Widget sync failed: $e");
    }
  }

  static Future<Map<String, Object>> _buildPayload() async {
    final type = ReactiveStore.get("timetable_type")?.get();
    final isTeacher = type == "teacher";
    final List<TimetableDay> days = isTeacher
        ? await TimetableService().getTeacherTimetableFronApi(regularBells: true)
        : await TimetableService().getStudentTimetableFromApi(regularBells: true);
    // The horizon spans several weeks, so bells are picked per date below.
    final bells = ShortSchedule(await fetchTimetableJson());

    final shownGroup = ReactiveStore.get("show_group")?.get();
    final studentLanguage = ReactiveStore.get("student_language")?.get();
    // Same exclusions the lesson list applies (parseStudentTimetableByDay).
    final excludeGroup = {"first": '2', "second": '1'};
    final languageMap = {"anglophone": "Franceza", "francophone": "Engleza"};
    final excludedSubject = languageMap[studentLanguage];

    final lessons = <Map<String, Object>>[];
    final now = DateTime.now();

    for (var offset = 0; offset < horizonDays; offset++) {
      final date = DateTime(now.year, now.month, now.day + offset);
      final weekday = date.weekday - 1; // Monday = 0
      if (weekday >= 5 || weekday >= days.length) continue;
      // Same rule as Getter.getWeekParity, evaluated for the lesson's own date.
      final parity = date.weekNumber % 2 == 1 ? 2 : 1;

      for (final slot in bells.apply(days[weekday], date).slots.entries) {
        final matches = <MapEntry<String, dynamic>>[];
        for (final lesson in slot.value.entries) {
          final entry = lesson.value;
          if (entry.weeks != 0 && entry.weeks != parity) continue;
          if (!isTeacher) {
            if (excludeGroup[shownGroup] == entry.group) continue;
            if (excludedSubject != null &&
                lesson.key.contains(excludedSubject)) {
              continue;
            }
          }
          matches.add(MapEntry(lesson.key, entry));
        }
        if (matches.isEmpty) continue;

        final times = Converter.stringToListDuration(slot.key);
        final first = matches.first;
        final extra = matches.length - 1;
        final name = Converter.subjectToAbbreviation(first.key);
        final room = first.value.classroom.toString();
        final start = date.add(times[0]);
        final end = date.add(times[1]);

        lessons.add({
          's': start.millisecondsSinceEpoch,
          'e': end.millisecondsSinceEpoch,
          'a': _hhmm(times[0]),
          'b': _hhmm(times[1]),
          'n': extra > 0 ? '$name +$extra' : name,
          'r': (room == 'null' || room == 'None') ? '' : room,
          'd': Converter.iTDay(weekday),
        });
      }
    }
    lessons.sort((a, b) => (a['s'] as int).compareTo(b['s'] as int));

    return {
      'v': 1,
      'labels': {
        'now': L10n.tr('widget_now'),
        'next': L10n.tr('widget_next'),
        'break': L10n.tr('widget_break'),
        'notStarted': L10n.tr('widget_not_started'),
        'noMoreToday': L10n.tr('widget_no_more_today'),
        'noLessons': L10n.tr('widget_no_lessons'),
        'room': L10n.tr('widget_room'),
      },
      'lessons': lessons,
    };
  }

  static String _hhmm(Duration d) {
    final h = d.inHours.toString().padLeft(2, '0');
    final m = (d.inMinutes % 60).toString().padLeft(2, '0');
    return '$h:$m';
  }
}
