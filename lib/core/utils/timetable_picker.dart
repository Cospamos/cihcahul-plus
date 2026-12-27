import 'dart:convert';

/// Edupage names a school year after the year it starts in.
int schoolYearOf(DateTime date) => date.month >= 8 ? date.year : date.year - 1;

/// Picks the timetable in effect on [today] from Edupage's list of timetables:
/// the school's default one, or else the one that started last. Timetables
/// published in advance are ignored until their start date. Returns null when
/// nothing fits.
String? pickTimetableNumber(String listJson, DateTime today) {
  final regular = jsonDecode(listJson)['r']['regular'];
  final started = <({String number, DateTime from})>[];
  for (final t in regular['timetables'] as List) {
    final from = DateTime.tryParse(t['datefrom']?.toString() ?? '');
    final number = t['tt_num']?.toString() ?? '';
    if (from == null || number.isEmpty || from.isAfter(today)) continue;
    started.add((number: number, from: from));
  }
  if (started.isEmpty) return null;

  final preferred = regular['default_num']?.toString();
  if (started.any((t) => t.number == preferred)) return preferred;

  started.sort((a, b) {
    final byDate = a.from.compareTo(b.from);
    if (byDate != 0) return byDate;
    return (int.tryParse(a.number) ?? 0).compareTo(int.tryParse(b.number) ?? 0);
  });
  return started.last.number;
}
