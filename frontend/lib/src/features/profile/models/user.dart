import 'package:freezed_annotation/freezed_annotation.dart';

part 'user.freezed.dart';
part 'user.g.dart';

@freezed
class User with _$User {
  const factory User({
    required String id,
    required String name,
    required String email,
    required int age,
    required String gender,
    required double height,
    required double weight,
    required String goal,
    required String level,
    required String preferredLocale,
    required String timezone,
    @Default(false) bool isPremium,
    required DateTime createdAt,
    required DateTime updatedAt,
  }) = _User;

  factory User.fromJson(Map<String, dynamic> json) => _$UserFromJson(json);
}

enum Gender {
  @JsonValue('male')
  male,
  @JsonValue('female')
  female,
  @JsonValue('other')
  other,
  @JsonValue('prefer_not_to_say')
  preferNotToSay,
}

enum Goal {
  @JsonValue('weight_loss')
  weightLoss,
  @JsonValue('energy')
  energy,
  @JsonValue('focus')
  focus,
  @JsonValue('metabolic_health')
  metabolicHealth,
}

enum Level {
  @JsonValue('beginner')
  beginner,
  @JsonValue('intermediate')
  intermediate,
  @JsonValue('advanced')
  advanced,
}
