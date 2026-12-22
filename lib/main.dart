import 'dart:convert';
import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_inappwebview/flutter_inappwebview.dart';
import 'package:path_provider/path_provider.dart';
import 'package:url_launcher/url_launcher.dart';

const int kPort = 8080;
// بيتحقنوا وقت البناء من الـ workflow (--dart-define)
const String kRepo = String.fromEnvironment('REPO');
const int kBuild = int.fromEnvironment('BUILD', defaultValue: 0);

/// بيسأل GitHub عن آخر Release. لو أحدث من النسخة الحالية بيرجّع (اسم النسخة، لينك الـ APK).
Future<(String, String)?> checkForUpdate() async {
  if (kRepo.isEmpty || kBuild == 0) return null;
  final client = HttpClient()..connectionTimeout = const Duration(seconds: 8);
  try {
    final req = await client.getUrl(
        Uri.parse('https://api.github.com/repos/$kRepo/releases/latest'));
    req.headers.set('Accept', 'application/vnd.github+json');
    final res = await req.close().timeout(const Duration(seconds: 10));
    if (res.statusCode != 200) return null;
    final j = jsonDecode(await res.transform(utf8.decoder).join())
        as Map<String, dynamic>;
    final tag = (j['tag_name'] ?? '').toString(); // مثال: build-1007
    final n = int.tryParse(tag.replaceAll(RegExp(r'[^0-9]'), '')) ?? 0;
    if (n <= kBuild) return null;
    for (final a in (j['assets'] as List? ?? [])) {
      final url = a['browser_download_url']?.toString() ?? '';
      if (url.endsWith('.apk')) {
        final name = (j['name'] ?? tag).toString();
        return (name, url);
      }
    }
  } catch (_) {
  } finally {
    client.close();
  }
  return null;
}

const MethodChannel nativeChannel = MethodChannel('gymawy/native');
final InAppLocalhostServer server =
    InAppLocalhostServer(documentRoot: 'assets/web', port: kPort);

void setBars(bool dark) {
  final bg = dark ? const Color(0xFF08060F) : const Color(0xFFF3EFFB);
  SystemChrome.setSystemUIOverlayStyle(SystemUiOverlayStyle(
    statusBarColor: bg,
    statusBarIconBrightness: dark ? Brightness.light : Brightness.dark,
    systemNavigationBarColor: bg,
    systemNavigationBarIconBrightness: dark ? Brightness.light : Brightness.dark,
  ));
}

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await SystemChrome.setPreferredOrientations([DeviceOrientation.portraitUp]);
  setBars(true);
  await server.start();
  runApp(const GymawyApp());
}

class GymawyApp extends StatelessWidget {
  const GymawyApp({super.key});
  @override
  Widget build(BuildContext context) => MaterialApp(
        debugShowCheckedModeBanner: false,
        title: 'جيماوي',
        theme: ThemeData.dark(useMaterial3: true),
        home: const Home(),
      );
}

class Home extends StatefulWidget {
  const Home({super.key});
  @override
  State<Home> createState() => _HomeState();
}

class _HomeState extends State<Home> {
  InAppWebViewController? ctl;
  Color bg = const Color(0xFF08060F);

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _update());
  }

  Future<void> _update() async {
    final u = await checkForUpdate();
    if (u == null || !mounted) return;
    final go = await showDialog<bool>(
      context: context,
      builder: (c) => AlertDialog(
        title: const Text('تحديث جديد'),
        content: Text('فيه نسخة أحدث من التطبيق (${u.$1}). تحب تحمّلها؟'),
        actions: [
          TextButton(
              onPressed: () => Navigator.pop(c, false),
              child: const Text('بعدين')),
          FilledButton(
              onPressed: () => Navigator.pop(c, true),
              child: const Text('تحميل')),
        ],
      ),
    );
    if (go == true) {
      await launchUrl(Uri.parse(u.$2), mode: LaunchMode.externalApplication);
    }
  }


  Future<void> _back() async {
    final c = ctl;
    if (c == null) {
      SystemNavigator.pop();
      return;
    }
    final r = await c.evaluateJavascript(
        source: 'window.__back ? window.__back() : false');
    if (r != true) SystemNavigator.pop();
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) _back();
      },
      child: Scaffold(
        backgroundColor: bg,
        body: SafeArea(
          child: InAppWebView(
            initialUrlRequest:
                URLRequest(url: WebUri('http://localhost:$kPort/index.html')),
            initialSettings: InAppWebViewSettings(
              javaScriptEnabled: true,
              domStorageEnabled: true,
              databaseEnabled: true,
              mediaPlaybackRequiresUserGesture: false,
              allowsInlineMediaPlayback: true,
              transparentBackground: true,
              supportZoom: false,
              disableContextMenu: true,
              useHybridComposition: true,
              verticalScrollBarEnabled: false,
              horizontalScrollBarEnabled: false,
            ),
            onWebViewCreated: (c) {
              ctl = c;
              c.addJavaScriptHandler(
                handlerName: 'wake',
                callback: (args) async {
                  final on = args.isNotEmpty && args[0] == true;
                  try {
                    await nativeChannel.invokeMethod('wake', on);
                  } catch (_) {}
                  return null;
                },
              );
              c.addJavaScriptHandler(
                handlerName: 'notif',
                callback: (args) async {
                  try {
                    if (args.isNotEmpty && args[0] is Map) {
                      await nativeChannel.invokeMethod(
                          'sync', Map<String, dynamic>.from(args[0] as Map));
                    }
                  } catch (_) {}
                  return null;
                },
              );
              c.addJavaScriptHandler(
                handlerName: 'theme',
                callback: (args) async {
                  final dark = args.isNotEmpty && args[0] == 'dark';
                  setBars(dark);
                  if (mounted) {
                    setState(() {
                      bg = dark ? const Color(0xFF08060F) : const Color(0xFFF3EFFB);
                    });
                  }
                  return null;
                },
              );
              c.addJavaScriptHandler(
                handlerName: 'widget',
                callback: (args) async {
                  try {
                    if (args.isNotEmpty && args[0] is String) {
                      await nativeChannel.invokeMethod('widget', args[0]);
                    }
                  } catch (_) {}
                  return null;
                },
              );
              c.addJavaScriptHandler(
                handlerName: 'pinWidget',
                callback: (args) async {
                  try {
                    final r = await nativeChannel.invokeMethod(
                        'pinWidget', args.isNotEmpty ? args[0] : 'today');
                    return r == true;
                  } catch (_) {
                    return false;
                  }
                },
              );
              c.addJavaScriptHandler(
                handlerName: 'wPending',
                callback: (args) async {
                  try {
                    final r = await nativeChannel.invokeMethod('wPending');
                    return r is String ? r : '[]';
                  } catch (_) {
                    return '[]';
                  }
                },
              );
              c.addJavaScriptHandler(
                handlerName: 'wSess',
                callback: (args) async {
                  try {
                    final r = await nativeChannel.invokeMethod('wSess');
                    return r is String ? r : '{}';
                  } catch (_) {
                    return '{}';
                  }
                },
              );
              c.addJavaScriptHandler(
                handlerName: 'wWater',
                callback: (args) async {
                  try {
                    final r = await nativeChannel.invokeMethod('wWater');
                    return r is String ? r : '{}';
                  } catch (_) {
                    return '{}';
                  }
                },
              );
              c.addJavaScriptHandler(
                handlerName: 'route',
                callback: (args) async {
                  try {
                    final r = await nativeChannel.invokeMethod('route');
                    return r is String ? r : '';
                  } catch (_) {
                    return '';
                  }
                },
              );
              c.addJavaScriptHandler(
                handlerName: 'openUrl',
                callback: (args) async {
                  try {
                    if (args.isNotEmpty && args[0] is String) {
                      await nativeChannel.invokeMethod('openUrl', args[0]);
                    }
                  } catch (_) {}
                  return null;
                },
              );
              c.addJavaScriptHandler(
                handlerName: 'saveFile',
                callback: (args) async {
                  final dir = (await getExternalStorageDirectory()) ??
                      await getApplicationDocumentsDirectory();
                  final f = File('${dir.path}/${args[0]}');
                  await f.writeAsString(args[1] as String);
                  return f.path;
                },
              );
            },
          ),
        ),
      ),
    );
  }
}
