import 'package:freezed_annotation/freezed_annotation.dart';

part 'recommendation.freezed.dart';
part 'recommendation.g.dart';

@freezed
class Recommendation with _$Recommendation {
  const factory Recommendation({
    required String id,
    required String userId,
    required RecommendationType type,
    required RecommendationContent content,
    RecommendationContext? context,
    required DateTime createdAt,
    DateTime? expiresAt,
  }) = _Recommendation;

  factory Recommendation.fromJson(Map<String, dynamic> json) =>
      _$RecommendationFromJson(json);
}

enum RecommendationType {
  @JsonValue('recipe')
  recipe,
  @JsonValue('motivation')
  motivation,
  @JsonValue('protocol_adjustment')
  protocolAdjustment,
  @JsonValue('hydration')
  hydration,
}

@freezed
class RecommendationContent with _$RecommendationContent {
  const factory RecommendationContent({
    required String title,
    required String description,
    required String locale,
    required Map<String, dynamic> metadata,
  }) = _RecommendationContent;

  factory RecommendationContent.fromJson(Map<String, dynamic> json) =>
      _$RecommendationContentFromJson(json);
}

@freezed
class RecommendationContext with _$RecommendationContext {
  const factory RecommendationContext({
    required String userGoal,
    required String userLevel,
    required String timeOfDay,
    int? currentStreak,
  }) = _RecommendationContext;

  factory RecommendationContext.fromJson(Map<String, dynamic> json) =>
      _$RecommendationContextFromJson(json);
}
