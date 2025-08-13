import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:riverpod_annotation/riverpod_annotation.dart';
import '../auth/auth_controller.dart';

part 'router.g.dart';

@riverpod
GoRouter router(RouterRef ref) {
  final authState = ref.watch(authControllerProvider);

  return GoRouter(
    initialLocation: '/',
    redirect: (context, state) {
      final isLoggedIn = authState.value != null;
      final isOnboarding = state.location.startsWith('/onboarding');
      final isAuthPath = state.location.startsWith('/auth');

      // If not logged in and not on auth path, redirect to login
      if (!isLoggedIn && !isAuthPath && !isOnboarding) {
        return '/auth/login';
      }

      // If logged in and on auth path, redirect to home
      if (isLoggedIn && isAuthPath) {
        return '/';
      }

      return null;
    },
    routes: [
      // Onboarding
      GoRoute(
        path: '/onboarding',
        builder: (context, state) => const OnboardingScreen(),
      ),

      // Auth
      GoRoute(
        path: '/auth',
        builder: (context, state) => const AuthScreen(),
        routes: [
          GoRoute(
            path: 'login',
            builder: (context, state) => const LoginScreen(),
          ),
          GoRoute(
            path: 'register',
            builder: (context, state) => const RegisterScreen(),
          ),
        ],
      ),

      // Main App Shell
      ShellRoute(
        builder: (context, state, child) => AppShell(child: child),
        routes: [
          // Home
          GoRoute(
            path: '/',
            builder: (context, state) => const HomeScreen(),
          ),

          // Fasting
          GoRoute(
            path: '/fast',
            builder: (context, state) => const FastScreen(),
            routes: [
              GoRoute(
                path: 'start',
                builder: (context, state) => const StartFastScreen(),
              ),
              GoRoute(
                path: 'history',
                builder: (context, state) => const FastHistoryScreen(),
              ),
            ],
          ),

          // Recommendations
          GoRoute(
            path: '/recommendations',
            builder: (context, state) => const RecommendationsScreen(),
            routes: [
              GoRoute(
                path: ':type',
                builder: (context, state) => RecommendationDetailsScreen(
                  type: state.params['type']!,
                ),
              ),
            ],
          ),

          // Profile
          GoRoute(
            path: '/profile',
            builder: (context, state) => const ProfileScreen(),
          ),

          // Premium
          GoRoute(
            path: '/premium',
            builder: (context, state) => const PremiumScreen(),
          ),

          // Settings
          GoRoute(
            path: '/settings',
            builder: (context, state) => const SettingsScreen(),
            routes: [
              GoRoute(
                path: 'language',
                builder: (context, state) => const LanguageSettingsScreen(),
              ),
              GoRoute(
                path: 'theme',
                builder: (context, state) => const ThemeSettingsScreen(),
              ),
              GoRoute(
                path: 'notifications',
                builder: (context, state) => const NotificationSettingsScreen(),
              ),
              GoRoute(
                path: 'privacy',
                builder: (context, state) => const PrivacySettingsScreen(),
              ),
            ],
          ),
        ],
      ),
    ],
  );
}
