import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:fastmind/src/core/theme/app_theme.dart';
import 'package:fastmind/src/core/providers/providers.dart';
import 'package:fastmind/src/core/router/router.dart';
import 'package:fastmind/firebase_options.dart';
import 'package:flutter_gen/gen_l10n/app_localizations.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  
  // Initialize Firebase
  await Firebase.initializeApp(
    options: DefaultFirebaseOptions.currentPlatform,
  );

  runApp(
    const ProviderScope(
      child: FastMindApp(),
    ),
  );
}

class FastMindApp extends ConsumerWidget {
  const FastMindApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final router = ref.watch(routerProvider);
    final themeMode = ref.watch(themeModeProvider);
    final locale = ref.watch(localeProvider);

    return MaterialApp.router(
      title: 'FastMind',
      routerConfig: router,
      themeMode: themeMode.value ?? ThemeMode.system,
      theme: AppTheme.lightTheme,
      darkTheme: AppTheme.darkTheme,
      locale: locale.value,
      localizationsDelegates: const [
        AppLocalizations.delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      supportedLocales: const [
        Locale('en', 'US'), // English
        Locale('pt', 'BR'), // Portuguese (Brazil)
        Locale('es', 'ES'), // Spanish (Spain)
        Locale('es', 'MX'), // Spanish (Mexico)
        Locale('fr', 'FR'), // French
        Locale('it', 'IT'), // Italian
        Locale('de', 'DE'), // German
        Locale('hi', 'IN'), // Hindi
        Locale('zh', 'CN'), // Chinese (Simplified)
        Locale('zh', 'HK'), // Chinese (Traditional/Cantonese)
        Locale('ru', 'RU'), // Russian
        Locale('ja', 'JP'), // Japanese
      ],
      debugShowCheckedModeBanner: false,
    );
  }
}
