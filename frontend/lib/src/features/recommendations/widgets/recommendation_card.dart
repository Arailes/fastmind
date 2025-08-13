import 'package:flutter/material.dart';
import '../models/recommendation.dart';

class RecommendationCard extends StatelessWidget {
  final Recommendation recommendation;
  final VoidCallback? onTap;
  final VoidCallback? onDismiss;

  const RecommendationCard({
    super.key,
    required this.recommendation,
    this.onTap,
    this.onDismiss,
  });

  @override
  Widget build(BuildContext context) {
    return Dismissible(
      key: Key(recommendation.id),
      direction: DismissDirection.endToStart,
      onDismissed: (_) => onDismiss?.call(),
      background: Container(
        color: Colors.red,
        alignment: Alignment.centerRight,
        padding: const EdgeInsets.only(right: 16.0),
        child: const Icon(Icons.delete, color: Colors.white),
      ),
      child: Card(
        elevation: 2,
        margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        child: InkWell(
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.all(16.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _buildTypeIcon(),
                const SizedBox(height: 8),
                Text(
                  recommendation.content.title,
                  style: Theme.of(context).textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.bold,
                      ),
                ),
                const SizedBox(height: 4),
                Text(
                  recommendation.content.description,
                  style: Theme.of(context).textTheme.bodyMedium,
                ),
                if (recommendation.expiresAt != null) ...[
                  const SizedBox(height: 8),
                  _buildExpiryInfo(context),
                ],
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildTypeIcon() {
    IconData icon;
    Color color;

    switch (recommendation.type) {
      case RecommendationType.recipe:
        icon = Icons.restaurant;
        color = Colors.green;
        break;
      case RecommendationType.motivation:
        icon = Icons.emoji_emotions;
        color = Colors.orange;
        break;
      case RecommendationType.protocolAdjustment:
        icon = Icons.update;
        color = Colors.blue;
        break;
      case RecommendationType.hydration:
        icon = Icons.water_drop;
        color = Colors.lightBlue;
        break;
    }

    return CircleAvatar(
      backgroundColor: color.withOpacity(0.1),
      child: Icon(icon, color: color),
    );
  }

  Widget _buildExpiryInfo(BuildContext context) {
    final expiresAt = recommendation.expiresAt!;
    final now = DateTime.now();
    final difference = expiresAt.difference(now);

    String expiryText;
    if (difference.inHours < 24) {
      expiryText = 'Expires in ${difference.inHours} hours';
    } else {
      expiryText = 'Expires in ${difference.inDays} days';
    }

    return Row(
      children: [
        const Icon(Icons.access_time, size: 16),
        const SizedBox(width: 4),
        Text(
          expiryText,
          style: Theme.of(context).textTheme.bodySmall?.copyWith(
                color: difference.inHours < 24 ? Colors.red : Colors.grey,
              ),
        ),
      ],
    );
  }
}
