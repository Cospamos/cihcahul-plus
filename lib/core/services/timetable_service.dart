import 'package:cihcahul_plus/core/api/edupage_remote_datasource.dart';
import 'package:cihcahul_plus/core/models/timetable_day.dart';
import 'package:cihcahul_plus/core/services/reactive_store.dart';
import 'package:cihcahul_plus/core/utils/short_schedule.dart';
import 'package:cihcahul_plus/core/utils/student_timetable_parser.dart';
import 'package:cihcahul_plus/core/utils/teacher_timetable_parser.dart';

class TimetableService {
  // Getters: loading a new timetable may move the selection to a new id.
  String? get classroomId => ReactiveStore.get("classroom_id")?.get().id;
  String? get teacherId => ReactiveStore.get("teacher_id")?.get().id;

  List<TimetableDay> _generateStudentTimetableSync(
    String jsonString,
    String classId,
  ) {
    final parser = StudentTimetableParser(jsonString, classId: classId);
    final days = parser.parse();
    return days;
  }

  List<TimetableDay> _generateTeacherTimetableSync(
    String jsonString,
    String teacherId,
  ) {
    final parser = TeacherTimetableParser(jsonString, teacherId: teacherId);
    final days = parser.parse();
    return days;
  }

  /// Bells are those of the week [weekOf] falls into (this week by default);
  /// [regularBells] skips the end-of-semester shortening.
  Future<List<TimetableDay>> getStudentTimetableFromApi({
    DateTime? weekOf,
    bool regularBells = false,
  }) async {
    try {
      final jsonString = await fetchTimetableJson();
      final timetableData = _generateStudentTimetableSync(
        jsonString,
        classroomId ?? '-68',
      );
      if (regularBells) return timetableData;
      return ShortSchedule(
        jsonString,
      ).applyToWeek(timetableData, weekOf ?? DateTime.now());
    } catch (e) {
      throw Exception(e);
    }
  }

  /// Bells are those of the week [weekOf] falls into (this week by default);
  /// [regularBells] skips the end-of-semester shortening.
  Future<List<TimetableDay>> getTeacherTimetableFronApi({
    DateTime? weekOf,
    bool regularBells = false,
  }) async {
    try {
      final jsonString = await fetchTimetableJson();
      final timetableData = _generateTeacherTimetableSync(
        jsonString,
        teacherId ?? "-40",
      );
      if (regularBells) return timetableData;
      return ShortSchedule(
        jsonString,
      ).applyToWeek(timetableData, weekOf ?? DateTime.now());
    } catch (e) {
      throw Exception(e);
    }
  }
}
