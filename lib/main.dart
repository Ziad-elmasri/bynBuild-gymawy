import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_inappwebview/flutter_inappwebview.dart';
import 'package:path_provider/path_provider.dart';

const int kPort = 8080;
const String kRepo = String.fromEnvironment('REPO');
const String kVersion = String.fromEnvironment('VERSION');
const int kBuild = int.fromEnvironment('BUILD');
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

/// Checks GitHub Releases for a newer build and downloads the APK inside the app.
class Updater {
  static HttpClient? _download;
  static bool _cancelled = false;

  static Future<Map<String, dynamic>> check() async {
    if (kRepo.isEmpty || kBuild == 0) return {'ok': false};
    final client = HttpClient()..connectionTimeout = const Duration(seconds: 12);
    try {
      final req = await client
          .getUrl(Uri.parse('https://api.github.com/repos/$kRepo/releases/latest'))
          .timeout(const Duration(seconds: 12));
      req.headers.set('Accept', 'application/vnd.github+json');
      req.headers.set('User-Agent', 'gymawy');
      final res = await req.close().timeout(const Duration(seconds: 12));
      if (res.statusCode != 200) return {'ok': false};
      final body = await res.transform(utf8.decoder).join().timeout(const Duration(seconds: 15));
      final j = jsonDecode(body) as Map<String, dynamic>;
      final build = int.tryParse('${j['tag_name']}'.replaceFirst('build-', '')) ?? 0;
      Map<String, dynamic>? apk;
      for (final a in (j['assets'] as List<dynamic>? ?? [])) {
        final m = a as Map<String, dynamic>;
        if ('${m['name']}'.toLowerCase().endsWith('.apk')) {
          apk = m;
          break;
        }
      }
      if (apk == null) return {'ok': false};
      final name = '${j['name'] ?? ''}';
      final i = name.lastIndexOf(' v');
      return {
        'ok': true,
        'newer': build > kBuild,
        'build': build,
        'version': i >= 0 ? name.substring(i + 2) : '',
        'notes': '${j['body'] ?? ''}',
        'size': apk['size'] ?? 0,
        'url': '${apk['browser_download_url']}',
      };
    } catch (_) {
      return {'ok': false};
    } finally {
      client.close(force: true);
    }
  }

  static void cancel() {
    _cancelled = true;
    _download?.close(force: true);
  }

  static Future<Map<String, dynamic>> download(
      String url, void Function(int got, int total) progress) async {
    if (_download != null) return {'ok': false, 'error': 'busy'};
    _cancelled = false;
    final client = HttpClient()..connectionTimeout = const Duration(seconds: 15);
    _download = client;
    File? file;
    IOSink? sink;
    try {
      final dir = await getTemporaryDirectory();
      file = File('${dir.path}/update.apk');
      if (await file.exists()) await file.delete();
      final req = await client.getUrl(Uri.parse(url)).timeout(const Duration(seconds: 20));
      req.headers.set('User-Agent', 'gymawy');
      final res = await req.close().timeout(const Duration(seconds: 30));
      if (res.statusCode != 200) {
        return {'ok': false, 'error': 'HTTP ${res.statusCode}'};
      }
      final total = res.contentLength;
      var got = 0;
      var last = DateTime.now();
      sink = file.openWrite();
      await for (final chunk in res.timeout(const Duration(seconds: 30))) {
        if (_cancelled) break;
        sink.add(chunk);
        got += chunk.length;
        if (DateTime.now().difference(last).inMilliseconds > 250) {
          last = DateTime.now();
          progress(got, total);
        }
      }
      await sink.close();
      sink = null;
      if (_cancelled || (total > 0 && got < total)) {
        if (await file.exists()) await file.delete();
        return {'ok': false, 'error': _cancelled ? 'cancel' : 'net'};
      }
      progress(got, total);
      return {'ok': true, 'path': file.path};
    } catch (e) {
      try {
        await sink?.close();
        if (file != null && await file.exists()) await file.delete();
      } catch (_) {}
      return {'ok': false, 'error': _cancelled ? 'cancel' : 'net'};
    } finally {
      client.close(force: true);
      _download = null;
    }
  }
}

class Home extends StatefulWidget {
  const Home({super.key});
  @override
  State<Home> createState() => _HomeState();
}

class _HomeState extends State<Home> {
  InAppWebViewController? ctl;
  Color bg = const Color(0xFF08060F);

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
              nativeChannel.invokeMethod('updSetup', kRepo).catchError((_) => null);
              c.addJavaScriptHandler(
                handlerName: 'updInfo',
                callback: (args) => {'version': kVersion, 'build': kBuild, 'enabled': kRepo.isNotEmpty},
              );
              c.addJavaScriptHandler(
                handlerName: 'updCheck',
                callback: (args) async => await Updater.check(),
              );
              c.addJavaScriptHandler(
                handlerName: 'updDownload',
                callback: (args) async {
                  return await Updater.download('${args.isNotEmpty ? args[0] : ''}', (got, total) {
                    c.evaluateJavascript(source: 'window.__updProg && window.__updProg($got, $total)');
                  });
                },
              );
              c.addJavaScriptHandler(
                handlerName: 'updCancel',
                callback: (args) {
                  Updater.cancel();
                  return null;
                },
              );
              for (final name in ['updInstall', 'updSettings', 'updStatus', 'askNotif']) {
                c.addJavaScriptHandler(
                  handlerName: name,
                  callback: (args) async {
                    try {
                      return await nativeChannel.invokeMethod(name, args.isNotEmpty ? args[0] : null);
                    } catch (e) {
                      return '$e';
                    }
                  },
                );
              }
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
