/// Bells of an Edupage `periods` row on [day] ("0" = Monday). A day can
/// override the regular time through `daydata`, e.g. a shorter 4th period on
/// Mondays that also shifts the 5th one.
({String start, String end}) periodTimeOn(dynamic period, String day) {
  final dayData = period['daydata'];
  final custom = dayData is Map ? dayData[day] : null;
  return (
    start: (custom?['starttime'] ?? period['starttime']).toString(),
    end: (custom?['endtime'] ?? period['endtime']).toString(),
  );
}
