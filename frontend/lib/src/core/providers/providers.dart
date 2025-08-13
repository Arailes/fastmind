import 'package:flutter/material.dart';
import 'package:riverpod_annotation/riverpod_annotation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';

part 'providers.g.dart';

@riverpod
class ThemeMode extends _$ThemeMode {
  static const _key = 'theme_mode';

  @override
  Future<ThemeMode> build() async {
    final prefs = await SharedPreferences.getInstance();
    final value = prefs.getString(_key);
    return _stringToThemeMode(value);
  }

  Future<void> setThemeMode(ThemeMode mode) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_key, mode.toString());
    state = AsyncValue.data(mode);
  }

  ThemeMode _stringToThemeMode(String? value) {
    switch (value) {
      case 'ThemeMode.light':
        return ThemeMode.light;
      case 'ThemeMode.dark':
        return ThemeMode.dark;
      default:
        return ThemeMode.system;
    }
  }
}

@riverpod
class Locale extends _$Locale {
  static const _key = 'locale';

  @override
  Future<Locale> build() async {
    final prefs = await SharedPreferences.getInstance();
    final value = prefs.getString(_key);
    if (value == null) return _getPlatformLocale();
    return _stringToLocale(value);
  }

  Future<void> setLocale(Locale locale) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_key, locale.toString());
    state = AsyncValue.data(locale);
  }

  Locale _stringToLocale(String value) {
    final parts = value.split('_');
    return parts.length > 1
        ? Locale(parts[0], parts[1])
        : Locale(parts[0]);
  }

  Locale _getPlatformLocale() {
    final platformLocale = WidgetsBinding.instance.window.locale;
    final languageCode = platformLocale.languageCode;
    final countryCode = platformLocale.countryCode;

    // If it's one of our supported locales, use it
    if (_isSupportedLocale(languageCode, countryCode)) {
      return Locale(languageCode, countryCode);
    }

    // Default to English (US)
    return const Locale('en', 'US');
  }

  bool _isSupportedLocale(String languageCode, String? countryCode) {
    final supportedLocales = {
      'en': ['US'],
      'pt': ['BR'],
      'es': ['ES', 'MX'],
      'fr': ['FR'],
      'it': ['IT'],
      'de': ['DE'],
      'hi': ['IN'],
      'zh': ['CN', 'HK'],
      'ru': ['RU'],
      'ja': ['JP'],
    };

    final supportedCountries = supportedLocales[languageCode];
    if (supportedCountries == null) return false;
    return countryCode == null || supportedCountries.contains(countryCode);
  }
}

@riverpod
Future<SharedPreferences> sharedPreferences(SharedPreferencesRef ref) {
  return SharedPreferences.getInstance();
}
