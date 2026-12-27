import 'dart:convert';

import 'package:cihcahul_plus/core/models/timetable_day.dart';
import 'package:cihcahul_plus/core/utils/period_time.dart';

/// Shortened bells for the last weeks of the semester.
///
/// Edupage only publishes the regular timetable and its validity
/// ("Validity: 01/09/2026-11/12/2026"). The [_weeks] weeks right after that end
/// date keep the same lessons, but each one lasts [_lessonMinutes] minutes.
/// Breaks keep their regular length, so later lessons start earlier.
class ShortSchedule {
  static const int _weeks = 2;
  static const int _lessonMinutes = 45;

  DateTime? _from; // first short day (a Monday)
  DateTime? _until; // first day after the short weeks
  // Regular time -> short time, one map per weekday (index 0 is Monday).
  final _starts = List.generate(7, (_) => <String, String>{});
  final _ends = List.generate(7, (_) => <String, String>{});

  ShortSchedule(String jsonString) {
    final List tables =
        jsonDecode(jsonString)['r']['dbiAccessorRes']['tables'];
    List rowsOf(String id) {
      for (final table in tables) {
        if (table['id'] == id) return table['data_rows'] ?? [];
      }
      return [];
    }

    _readWindow(rowsOf('globals'));
    if (_from == null) return;
    for (var day = 0; day < 7; day++) {
      _readBells(rowsOf('periods'), day);
    }
  }

  /// Monday of the week [date] belongs to.
  static DateTime mondayOf(DateTime date) =>
      DateTime(date.year, date.month, date.day - (date.weekday - 1));

  bool isShort(DateTime date) =>
      _from != null && !date.isBefore(_from!) && date.isBefore(_until!);

  /// [day] with the bells that are in effect on [date].
  TimetableDay apply(TimetableDay day, DateTime date) {
    if (!isShort(date)) return day;
    return TimetableDay({
      for (final slot in day.slots.entries) _shorten(slot.key, date.weekday - 1): slot.value,
    });
  }

  /// Same for a whole week, where index 0 is the Monday of [weekOf]'s week.
  List<TimetableDay> applyToWeek(List<TimetableDay> days, DateTime weekOf) {
    final monday = mondayOf(weekOf);
    return [
      for (var i = 0; i < days.length; i++)
        apply(days[i], DateTime(monday.year, monday.month, monday.day + i)),
    ];
  }

  void _readWindow(List globals) {
    if (globals.isEmpty) return;
    final text =
        globals.first['settings']?['m_strDateBellowTimeTable']?.toString() ??
        '';
    final dates = RegExp(r'(\d{1,2})[./](\d{1,2})[./](\d{4})').allMatches(text);
    // A single date could be the start of the validity, not its end.
    if (dates.length < 2) return;

    final last = dates.last;
    final end = DateTime(
      int.parse(last.group(3)!),
      int.parse(last.group(2)!),
      int.parse(last.group(1)!),
    );
    final from = DateTime(end.year, end.month, end.day + 8 - end.weekday);
    _from = from;
    _until = DateTime(from.year, from.month, from.day + 7 * _weeks);
  }

  void _readBells(List periods, int day) {
    final bells = [
      for (final time in periods.map((p) => periodTimeOn(p, '$day')))
        (start: _minutes(time.start), end: _minutes(time.end)),
    ]..sort((a, b) => a.start.compareTo(b.start));

    int? previousEnd;
    int? previousShortEnd;
    for (final bell in bells) {
      final start = previousEnd == null
          ? bell.start
          : previousShortEnd! + (bell.start - previousEnd);
      final length = bell.end - bell.start;
      final end = start + (length < _lessonMinutes ? length : _lessonMinutes);
      _starts[day][_hhmm(bell.start)] = _hhmm(start);
      _ends[day][_hhmm(bell.end)] = _hhmm(end);
      previousEnd = bell.end;
      previousShortEnd = end;
    }
  }

  String _shorten(String interval, int day) {
    final parts = interval.split('-');
    final start = _starts[day][parts.first];
    final end = _ends[day][parts.last];
    return start == null || end == null ? interval : '$start-$end';
  }

  static int _minutes(dynamic time) {
    final parts = time.toString().split(':');
    return int.parse(parts[0]) * 60 + int.parse(parts[1]);
  }

  static String _hhmm(int minutes) =>
      '${(minutes ~/ 60).toString().padLeft(2, '0')}:'
      '${(minutes % 60).toString().padLeft(2, '0')}';
}
