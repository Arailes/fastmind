import 'package:riverpod_annotation/riverpod_annotation.dart';
import '../models/recommendation.dart';
import '../services/recommendation_service.dart';

part 'recommendation_controller.g.dart';

@riverpod
class RecommendationController extends _$RecommendationController {
  @override
  FutureOr<List<Recommendation>> build() async {
    return _fetchRecommendations();
  }

  Future<List<Recommendation>> _fetchRecommendations() async {
    final recommendationService = ref.read(recommendationServiceProvider.notifier);
    return await recommendationService.getRecommendations();
  }

  Future<void> refreshRecommendations() async {
    state = const AsyncValue.loading();
    state = await AsyncValue.guard(() => _fetchRecommendations());
  }

  Future<void> fetchPersonalizedRecommendations() async {
    final recommendationService = ref.read(recommendationServiceProvider.notifier);
    state = const AsyncValue.loading();
    state = await AsyncValue.guard(
        () => recommendationService.getPersonalizedRecommendations());
  }

  Future<void> markAsViewed(String id) async {
    final recommendationService = ref.read(recommendationServiceProvider.notifier);
    await recommendationService.markRecommendationAsViewed(id);
    await refreshRecommendations();
  }

  Future<void> dismissRecommendation(String id) async {
    final recommendationService = ref.read(recommendationServiceProvider.notifier);
    await recommendationService.dismissRecommendation(id);
    
    // Update state to remove the dismissed recommendation
    state = await AsyncValue.guard(() async {
      final currentRecommendations = state.value ?? [];
      return currentRecommendations
          .where((recommendation) => recommendation.id != id)
          .toList();
    });
  }

  List<Recommendation> filterByType(RecommendationType type) {
    final recommendations = state.value ?? [];
    return recommendations
        .where((recommendation) => recommendation.type == type)
        .toList();
  }

  List<Recommendation> filterByLocale(String locale) {
    final recommendations = state.value ?? [];
    return recommendations
        .where((recommendation) => recommendation.content.locale == locale)
        .toList();
  }
}
