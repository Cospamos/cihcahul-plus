import 'dart:convert';
import 'dart:math';

import 'package:cihcahul_plus/core/models/timetable_day.dart';
import 'package:cihcahul_plus/core/services/reactive_store.dart';

/// Gives every subject its own tile (`assets/lessons`) so a lesson can be
/// spotted in the list by its colour/shape instead of reading its name.
///
/// Tiles are picked at random but are sticky and persisted:
/// - every timetable (a class or a teacher) keeps its own subject -> tile map,
///   so coming back to it after switching shows exactly the same pictures;
/// - a subject remembers the tile it last got anywhere and gets it again in
///   another timetable whenever that tile isn't already taken there;
/// - otherwise it gets a tile no subject has had yet (the reserve), and only
///   once the reserve is empty any tile still free in this timetable.
class LessonImageRegistry {
  static const int poolSize = 32;
  static const String _storeKey = "lesson_images";

  // The parsers suffix same-slot duplicates as "Informatica (1)".
  static final RegExp _duplicateSuffix = RegExp(r' \(\d+\)$');
  static final Random _random = Random();

  /// Tiles of the timetable assigned last, i.e. the one on screen.
  static Map<String, int> _current = {};

  static String subjectKey(String subject) =>
      subject.replaceFirst(_duplicateSuffix, '').trim();

  static String imageFor(String subject) {
    final key = subjectKey(subject);
    final idx = _current[key] ?? key.hashCode.abs() % poolSize;
    return "assets/lessons/lesson${(idx + 1).toString().padLeft(2, '0')}.png";
  }

  /// Makes sure every subject of [days] has a tile in the timetable
  /// [listKey] and makes that timetable the current one for [imageFor].
  static void assign(String listKey, List<TimetableDay> days) {
    final state = _load();
    final lists = state['lists'] as Map<String, dynamic>;
    final latest = state['latest'] as Map<String, dynamic>;

    final list = <String, int>{
      for (final e in (lists[listKey] as Map<String, dynamic>? ?? {}).entries)
        if (e.value is int && e.value < poolSize) e.key: e.value as int,
    };
    final subjects = {
      for (final day in days)
        for (final slot in day.slots.values)
          for (final subject in slot.keys) subjectKey(subject),
    }.toList()..sort();

    // A subject that dropped out of the timetable keeps its entry, but its
    // tile may have gone to someone else meanwhile; it then gets a new one.
    final taken = <int>{};
    for (final subject in subjects) {
      final idx = list[subject];
      if (idx != null && !taken.add(idx)) list.remove(subject);
    }

    final everUsed = {
      for (final v in latest.values)
        if (v is int) v,
    };
    var changed = false;

    for (final subject in subjects) {
      if (list.containsKey(subject)) continue;

      final remembered = latest[subject];
      final int pick;
      if (remembered is int &&
          remembered < poolSize &&
          !taken.contains(remembered)) {
        pick = remembered;
      } else {
        final free = [
          for (var i = 0; i < poolSize; i++)
            if (!taken.contains(i)) i,
        ];
        final reserve = free.where((i) => !everUsed.contains(i)).toList();
        final from = reserve.isNotEmpty
            ? reserve
            : free.isNotEmpty
            ? free
            : List.generate(poolSize, (i) => i);
        pick = from[_random.nextInt(from.length)];
      }

      list[subject] = pick;
      taken.add(pick);
      everUsed.add(pick);
      latest[subject] = pick;
      changed = true;
    }

    _current = list;
    if (!changed) return;

    lists[listKey] = list;
    final variable =
        ReactiveStore.get(_storeKey) ??
        ReactiveStore.createAndGet(name: _storeKey, value: "", toSave: true);
    variable!.set(jsonEncode(state)).then((_) => ReactiveStore.save());
  }

  static Map<String, dynamic> _load() {
    final raw = ReactiveStore.get(_storeKey)?.get();
    if (raw is String && raw.isNotEmpty) {
      try {
        final decoded = jsonDecode(raw) as Map<String, dynamic>;
        return {
          'lists': decoded['lists'] as Map<String, dynamic>? ?? {},
          'latest': decoded['latest'] as Map<String, dynamic>? ?? {},
        };
      } catch (_) {
        // Corrupt value: start over rather than break the timetable.
      }
    }
    return {'lists': <String, dynamic>{}, 'latest': <String, dynamic>{}};
  }
}
