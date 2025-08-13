import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../controllers/recommendation_controller.dart';
import '../models/recommendation.dart';
import '../widgets/recommendation_card.dart';

class RecommendationsScreen extends ConsumerWidget {
  const RecommendationsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final recommendations = ref.watch(recommendationControllerProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Recommendations'),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: () => ref
                .read(recommendationControllerProvider.notifier)
                .refreshRecommendations(),
          ),
          PopupMenuButton<RecommendationType>(
            icon: const Icon(Icons.filter_list),
            onSelected: (type) {
              // Handle filter selection
            },
            itemBuilder: (context) => RecommendationType.values
                .map(
                  (type) => PopupMenuItem(
                    value: type,
                    child: Text(_getTypeDisplayName(type)),
                  ),
                )
                .toList(),
          ),
        ],
      ),
      body: recommendations.when(
        data: (data) => _buildRecommendationsList(context, ref, data),
        error: (error, stackTrace) => Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Icon(
                Icons.error_outline,
                size: 48,
                color: Colors.red,
              ),
              const SizedBox(height: 16),
              Text(
                'Error loading recommendations',
                style: Theme.of(context).textTheme.titleMedium,
              ),
              const SizedBox(height: 8),
              ElevatedButton(
                onPressed: () => ref
                    .read(recommendationControllerProvider.notifier)
                    .refreshRecommendations(),
                child: const Text('Retry'),
              ),
            ],
          ),
        ),
        loading: () => const Center(
          child: CircularProgressIndicator(),
        ),
      ),
    );
  }

  Widget _buildRecommendationsList(
    BuildContext context,
    WidgetRef ref,
    List<Recommendation> recommendations,
  ) {
    if (recommendations.isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(
              Icons.inbox,
              size: 48,
              color: Theme.of(context).disabledColor,
            ),
            const SizedBox(height: 16),
            Text(
              'No recommendations available',
              style: Theme.of(context).textTheme.titleMedium,
            ),
            const SizedBox(height: 8),
            ElevatedButton(
              onPressed: () => ref
                  .read(recommendationControllerProvider.notifier)
                  .refreshRecommendations(),
              child: const Text('Refresh'),
            ),
          ],
        ),
      );
    }

    return RefreshIndicator(
      onRefresh: () => ref
          .read(recommendationControllerProvider.notifier)
          .refreshRecommendations(),
      child: ListView.builder(
        padding: const EdgeInsets.symmetric(vertical: 8),
        itemCount: recommendations.length,
        itemBuilder: (context, index) {
          final recommendation = recommendations[index];
          return RecommendationCard(
            recommendation: recommendation,
            onTap: () => _showRecommendationDetails(context, recommendation),
            onDismiss: () => ref
                .read(recommendationControllerProvider.notifier)
                .dismissRecommendation(recommendation.id),
          );
        },
      ),
    );
  }

  void _showRecommendationDetails(
    BuildContext context,
    Recommendation recommendation,
  ) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(16)),
      ),
      builder: (context) => DraggableScrollableSheet(
        initialChildSize: 0.6,
        minChildSize: 0.3,
        maxChildSize: 0.9,
        expand: false,
        builder: (context, scrollController) => SingleChildScrollView(
          controller: scrollController,
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Center(
                  child: Container(
                    width: 40,
                    height: 4,
                    decoration: BoxDecoration(
                      color: Colors.grey[300],
                      borderRadius: BorderRadius.circular(2),
                    ),
                  ),
                ),
                const SizedBox(height: 16),
                Text(
                  recommendation.content.title,
                  style: Theme.of(context).textTheme.headlineSmall,
                ),
                const SizedBox(height: 8),
                Text(
                  recommendation.content.description,
                  style: Theme.of(context).textTheme.bodyLarge,
                ),
                const SizedBox(height: 16),
                if (recommendation.context != null) ...[
                  const Divider(),
                  const SizedBox(height: 8),
                  Text(
                    'Context',
                    style: Theme.of(context).textTheme.titleMedium,
                  ),
                  const SizedBox(height: 8),
                  _buildContextInfo(context, recommendation.context!),
                ],
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildContextInfo(BuildContext context, RecommendationContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        _buildContextItem(
          context,
          'Goal',
          context.userGoal,
          Icons.track_changes,
        ),
        const SizedBox(height: 8),
        _buildContextItem(
          context,
          'Level',
          context.userLevel,
          Icons.trending_up,
        ),
        const SizedBox(height: 8),
        _buildContextItem(
          context,
          'Time of Day',
          context.timeOfDay,
          Icons.access_time,
        ),
        if (context.currentStreak != null) ...[
          const SizedBox(height: 8),
          _buildContextItem(
            context,
            'Current Streak',
            '${context.currentStreak} days',
            Icons.local_fire_department,
          ),
        ],
      ],
    );
  }

  Widget _buildContextItem(
    BuildContext context,
    String label,
    String value,
    IconData icon,
  ) {
    return Row(
      children: [
        Icon(icon, size: 20, color: Theme.of(context).primaryColor),
        const SizedBox(width: 8),
        Text(
          '$label: ',
          style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                fontWeight: FontWeight.bold,
              ),
        ),
        Text(
          value,
          style: Theme.of(context).textTheme.bodyMedium,
        ),
      ],
    );
  }

  String _getTypeDisplayName(RecommendationType type) {
    switch (type) {
      case RecommendationType.recipe:
        return 'Recipes';
      case RecommendationType.motivation:
        return 'Motivation';
      case RecommendationType.protocolAdjustment:
        return 'Protocol Adjustments';
      case RecommendationType.hydration:
        return 'Hydration Tips';
    }
  }
}
