class ApiConstants {
  static const String edupageGsh = '00000000';
  static const String timetableEndpoint =
    'https://cihcahul.edupage.org/timetable/server/regulartt.js?__func=regularttGetData';
  static const String timetableListEndpoint =
    'https://cihcahul.edupage.org/timetable/server/ttviewer.js?__func=getTTViewerData';
  /// Timetable to load when the list of timetables was never available.
  static const String fallbackTimetableNumber = '78';
}