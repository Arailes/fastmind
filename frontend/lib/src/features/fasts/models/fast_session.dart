import 'package:freezed_annotation/freezed_annotation.dart';

part 'fast_session.freezed.dart';
part 'fast_session.g.dart';

@freezed
class FastSession with _$FastSession {
  const factory FastSession({
    required String id,
    required String userId,
    required FastProtocol protocolType,
    required DateTime startTime,
    DateTime? endTime,
    required DateTime targetEndTime,
    required FastStatus status,
    String? notes,
    FastMood? mood,
    required DateTime createdAt,
    required DateTime updatedAt,
  }) = _FastSession;

  factory FastSession.fromJson(Map<String, dynamic> json) =>
      _$FastSessionFromJson(json);
}

enum FastProtocol {
  @JsonValue('12:12')
  twelveHours,
  @JsonValue('14:10')
  fourteenHours,
  @JsonValue('16:8')
  sixteenHours,
  @JsonValue('18:6')
  eighteenHours,
  @JsonValue('20:4')
  twentyHours,
  @JsonValue('OMAD')
  omad,
  @JsonValue('5:2')
  fiveTwo,
}

enum FastStatus {
  @JsonValue('active')
  active,
  @JsonValue('completed')
  completed,
  @JsonValue('interrupted')
  interrupted,
}

enum FastMood {
  @JsonValue('great')
  great,
  @JsonValue('good')
  good,
  @JsonValue('neutral')
  neutral,
  @JsonValue('difficult')
  difficult,
  @JsonValue('very_difficult')
  veryDifficult,
}

extension FastProtocolUtils on FastProtocol {
  Duration get duration {
    switch (this) {
      case FastProtocol.twelveHours:
        return const Duration(hours: 12);
      case FastProtocol.fourteenHours:
        return const Duration(hours: 14);
      case FastProtocol.sixteenHours:
        return const Duration(hours: 16);
      case FastProtocol.eighteenHours:
        return const Duration(hours: 18);
      case FastProtocol.twentyHours:
        return const Duration(hours: 20);
      case FastProtocol.omad:
        return const Duration(hours: 23);
      case FastProtocol.fiveTwo:
        return const Duration(hours: 24);
    }
  }
}
