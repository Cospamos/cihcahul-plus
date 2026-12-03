import 'package:cihcahul_plus/core/api/edupage_remote_datasource.dart';
import 'package:cihcahul_plus/core/models/variable.dart';
import 'package:cihcahul_plus/core/services/reactive_store.dart';
import 'package:cihcahul_plus/core/services/timetable_processor.dart';
import 'package:cihcahul_plus/core/themes/app_themes.dart';
import 'package:cihcahul_plus/ui/templates/TimetableTemplate/components/background_decor.dart';
import 'package:cihcahul_plus/ui/templates/TimetableTemplate/components/header_container.dart';
import 'package:cihcahul_plus/ui/templates/TimetableTemplate/components/nav_panel.dart';
import 'package:cihcahul_plus/ui/templates/TimetableTemplate/components/settings_button_container.dart';
import 'package:cihcahul_plus/ui/templates/TimetableTemplate/components/timetable_container.dart';
import 'package:flutter/material.dart';

class TimetableTemplate extends StatefulWidget {
  const TimetableTemplate({super.key});
  @override
  State<TimetableTemplate> createState() => _TimetableTemplateState();
}

class _TimetableTemplateState extends State<TimetableTemplate>
    with WidgetsBindingObserver {
  final startNavPos = 280;
  final startHeadPos = 160;
  final ScrollController _controller = ScrollController();
  // Nav/header positions are always derived from the actual scroll offset
  // (never stored), so they cannot drift out of sync after the app is
  // resumed or the scroll view is rebuilt.
  final ValueNotifier<int> _layoutTick = ValueNotifier(0);

  double get _offset => _controller.hasClients ? _controller.offset : 0.0;
  double get _navTopPos =>
      (startNavPos - _offset).clamp(0.0, startNavPos.toDouble());
  double get _headerTopPos => startHeadPos - _offset;

  void _normalizeLayout() {
    if (mounted) _layoutTick.value++;
  }

  late final Variable? _navVar;
  final bool _autoDaySwitch =
      ReactiveStore.get("auto_day_switch")?.get() ?? false;
  int _previousSelected = 0;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _controller.addListener(_normalizeLayout);
    WidgetsBinding.instance.addPostFrameCallback((_) => _normalizeLayout());

    _navVar =
        ReactiveStore.get('nav_selected') ??
        ReactiveStore.createAndGet(
          name: 'nav_selected',
          value: 0,
          toSave: true,
        );

    if (_navVar?.get() == null) {
      _navVar?.set(0);
    }
    _previousSelected = _navVar?.get() as int? ?? 0;
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) {
      _normalizeLayout();
      WidgetsBinding.instance.addPostFrameCallback((_) => _normalizeLayout());
    }
  }

  @override
  void didChangeMetrics() => _normalizeLayout();

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _controller.removeListener(_normalizeLayout);
    _controller.dispose();
    _layoutTick.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final dateTime = DateTime.now();
    final todayIdx = dateTime.weekday - 1;
    return FutureBuilder<Duration>(
      future: TimetableProcessor().requestLastTimeInterval(todayIdx),
      initialData: const Duration(hours: 16, minutes: 30),
      builder: (context, snapshot) {
        final int virtulaDayIdx = snapshot.hasData
            ? () {
                final nowDuration = Duration(
                  hours: dateTime.hour,
                  minutes: dateTime.minute,
                );
                final lastLessonDuration = snapshot.data!;
                return (nowDuration >= lastLessonDuration &&
                        _autoDaySwitch &&
                        todayIdx != 5 &&
                        todayIdx != 4)
                    ? todayIdx + 1
                    : todayIdx;
              }()
            : todayIdx;
        return Stack(
          children: [
            backgroundDecor(context),
            RefreshIndicator(
              onRefresh: () async {
                // Pull-to-refresh always hits the API again, ignoring the
                // once-a-day throttle — the user is explicitly asking for
                // up-to-date data right now.
                forceRefreshTimetableData();
                setState(() {});
                await Future.delayed(const Duration(milliseconds: 400));
                WidgetsBinding.instance.addPostFrameCallback((_) {
                  if (_controller.hasClients) {
                    _controller.animateTo(
                      0,
                      duration: const Duration(milliseconds: 300),
                      curve: Curves.easeOutCubic,
                    );
                    _normalizeLayout();
                  }
                });
              },
              displacement: 50,
              color: context.theme.primaryContainer,
              backgroundColor: Colors.white,
              notificationPredicate: (notification) {
                return notification.depth == 0;
              },
              child: SingleChildScrollView(
                controller: _controller,
                physics: const AlwaysScrollableScrollPhysics(),
                child: ConstrainedBox(
                  constraints: BoxConstraints(
                    minHeight: MediaQuery.of(context).size.height,
                  ),
                  child: StreamBuilder<int>(
                    stream: _navVar!.stream.cast<int>(),
                    initialData: _navVar.get() as int? ?? 0,
                    builder: (context, snapshot) {
                      final selected = snapshot.data ?? 0;
                      if (selected != _previousSelected) {
                        _previousSelected = selected;
                        WidgetsBinding.instance.addPostFrameCallback((_) {
                          if (_controller.hasClients) {
                            _controller.animateTo(
                              0,
                              duration: const Duration(milliseconds: 300),
                              curve: Curves.easeOutCubic,
                            );
                          }
                        });
                      }
                      Widget content = selected == 0
                          ? TimetableContainerByDay(
                              key: ValueKey(
                                'timetable_by_day_refresh_${DateTime.now().millisecondsSinceEpoch}',
                              ),
                              initialDayIdx: virtulaDayIdx,
                              onDayChanged: () {
                                WidgetsBinding.instance.addPostFrameCallback((
                                  _,
                                ) {
                                  if (_controller.hasClients) {
                                    _controller.jumpTo(0);
                                    _normalizeLayout();
                                  }
                                });
                              },
                            )
                          : TimetableContainer();
                      return PopScope(
                        canPop: selected != 1,
                        onPopInvokedWithResult: (didPop, result) {
                          if (!didPop) {
                            _navVar.set(0);
                          }
                        },
                        child: Stack(
                          children: [settingsButtonContainer(context), content],
                        ),
                      );
                    },
                  ),
                ),
              ),
            ),
            ValueListenableBuilder<int>(
              valueListenable: _layoutTick,
              child: NavPanel(
                onTabChanged: () {
                  if (_controller.hasClients) {
                    _controller.animateTo(
                      0,
                      duration: const Duration(milliseconds: 320),
                      curve: Curves.easeInOutCubicEmphasized,
                    );
                  }
                },
              ),
              builder: (_, _, child) {
                return Positioned(
                  top: _navTopPos,
                  left: 0,
                  right: 0,
                  child: child!,
                );
              },
            ),
            ValueListenableBuilder<int>(
              valueListenable: _layoutTick,
              child: headerContentContainer(context),
              builder: (_, _, child) {
                return Positioned(
                  top: _headerTopPos,
                  left: 0,
                  right: 0,
                  child: child!,
                );
              },
            ),
          ],
        );
      },
    );
  }
}
