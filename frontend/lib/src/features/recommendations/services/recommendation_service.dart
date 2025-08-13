import 'package:dio/dio.dart';
import 'package:riverpod_annotation/riverpod_annotation.dart';
import '../../../core/api/api_client.dart';
import '../models/recommendation.dart';

part 'recommendation_service.g.dart';

@riverpod
class RecommendationService extends _$RecommendationService {
  late final Dio _client;

  @override
  FutureOr<void> build() {
    _client = ref.watch(apiClientProvider);
  }

  Future<List<Recommendation>> getRecommendations() async {
    try {
      final response = await _client.get('/recommendations');
      return (response.data['recommendations'] as List)
          .map((json) => Recommendation.fromJson(json))
          .toList();
    } catch (e) {
      throw Exception('Failed to fetch recommendations: $e');
    }
  }

  Future<Recommendation> getRecommendationById(String id) async {
    try {
      final response = await _client.get('/recommendations/$id');
      return Recommendation.fromJson(response.data);
    } catch (e) {
      throw Exception('Failed to fetch recommendation: $e');
    }
  }

  Future<List<Recommendation>> getPersonalizedRecommendations() async {
    try {
      final response = await _client.get('/recommendations/personalized');
      return (response.data['recommendations'] as List)
          .map((json) => Recommendation.fromJson(json))
          .toList();
    } catch (e) {
      throw Exception('Failed to fetch personalized recommendations: $e');
    }
  }

  Future<void> markRecommendationAsViewed(String id) async {
    try {
      await _client.post('/recommendations/$id/viewed');
    } catch (e) {
      throw Exception('Failed to mark recommendation as viewed: $e');
    }
  }

  Future<void> dismissRecommendation(String id) async {
    try {
      await _client.post('/recommendations/$id/dismiss');
    } catch (e) {
      throw Exception('Failed to dismiss recommendation: $e');
    }
  }
}
