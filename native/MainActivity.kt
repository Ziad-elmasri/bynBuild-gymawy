package com.gymawy.gymawy

import android.Manifest
import android.app.AlarmManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.media.AudioAttributes
import android.media.RingtoneManager
import android.os.Build
import android.os.Bundle
import android.view.WindowManager
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel

object GymState {
    @Volatile var foreground: Boolean = false
    var active: Boolean = false
    var title: String = ""
    var text: String = ""
    var end: Long = 0L
    var doneTitle: String = ""
    var doneText: String = ""
    const val CH_REST = "gymawy_rest"
    const val CH_DONE = "gymawy_done"
    const val NOTIF_ID = 1
}

object Notifs {
    private fun manager(ctx: Context): NotificationManager =
        ctx.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

    private fun flags(): Int {
        var f = PendingIntent.FLAG_UPDATE_CURRENT
        if (Build.VERSION.SDK_INT >= 23) f = f or PendingIntent.FLAG_IMMUTABLE
        return f
    }

    private fun channels(ctx: Context) {
        if (Build.VERSION.SDK_INT < 26) return
        val nm = manager(ctx)
        val rest = NotificationChannel(GymState.CH_REST, "Rest timer", NotificationManager.IMPORTANCE_LOW)
        rest.setSound(null, null)
        nm.createNotificationChannel(rest)
        val done = NotificationChannel(GymState.CH_DONE, "Rest finished", NotificationManager.IMPORTANCE_HIGH)
        val attrs = AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ALARM)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .build()
        done.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM), attrs)
        done.enableVibration(true)
        done.vibrationPattern = longArrayOf(0, 600, 200, 600, 200, 900)
        nm.createNotificationChannel(done)
    }

    private fun contentIntent(ctx: Context): PendingIntent {
        val i = ctx.packageManager.getLaunchIntentForPackage(ctx.packageName) ?: Intent()
        i.flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_NEW_TASK
        return PendingIntent.getActivity(ctx, 0, i, flags())
    }

    @Suppress("DEPRECATION")
    private fun builder(ctx: Context, ch: String): Notification.Builder {
        return if (Build.VERSION.SDK_INT >= 26) Notification.Builder(ctx, ch) else Notification.Builder(ctx)
    }

    fun show(ctx: Context, title: String, text: String, end: Long) {
        channels(ctx)
        val b = builder(ctx, GymState.CH_REST)
            .setSmallIcon(ctx.applicationInfo.icon)
            .setContentTitle(title)
            .setContentText(text)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setContentIntent(contentIntent(ctx))
        if (end > System.currentTimeMillis()) {
            b.setWhen(end).setShowWhen(true).setUsesChronometer(true)
            if (Build.VERSION.SDK_INT >= 24) b.setChronometerCountDown(true)
        }
        manager(ctx).notify(GymState.NOTIF_ID, b.build())
    }

    @Suppress("DEPRECATION")
    fun done(ctx: Context, title: String, text: String) {
        channels(ctx)
        val b = builder(ctx, GymState.CH_DONE)
            .setSmallIcon(ctx.applicationInfo.icon)
            .setContentTitle(title)
            .setContentText(text)
            .setOngoing(true)
            .setContentIntent(contentIntent(ctx))
        if (Build.VERSION.SDK_INT < 26) {
            b.setPriority(Notification.PRIORITY_HIGH)
            b.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM))
            b.setVibrate(longArrayOf(0, 600, 200, 600, 200, 900))
        }
        manager(ctx).notify(GymState.NOTIF_ID, b.build())
    }

    fun cancel(ctx: Context) {
        manager(ctx).cancel(GymState.NOTIF_ID)
    }
}

class TimerReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (GymState.foreground) return
        val t = intent.getStringExtra("t") ?: ""
        val x = intent.getStringExtra("x") ?: ""
        Notifs.done(context, t, x)
    }
}

class MainActivity : FlutterActivity() {

    private fun alarmIntent(t: String, x: String): PendingIntent {
        val i = Intent(this, TimerReceiver::class.java)
        i.putExtra("t", t)
        i.putExtra("x", x)
        var f = PendingIntent.FLAG_UPDATE_CURRENT
        if (Build.VERSION.SDK_INT >= 23) f = f or PendingIntent.FLAG_IMMUTABLE
        return PendingIntent.getBroadcast(this, 7, i, f)
    }

    private fun schedule(end: Long, t: String, x: String) {
        val am = getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val pi = alarmIntent(t, x)
        am.cancel(pi)
        if (end <= System.currentTimeMillis()) return
        try {
            if (Build.VERSION.SDK_INT >= 31 && !am.canScheduleExactAlarms()) {
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, end, pi)
            } else if (Build.VERSION.SDK_INT >= 23) {
                am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, end, pi)
            } else {
                am.setExact(AlarmManager.RTC_WAKEUP, end, pi)
            }
        } catch (e: Exception) {
            am.set(AlarmManager.RTC_WAKEUP, end, pi)
        }
    }

    private fun cancelAlarm() {
        val am = getSystemService(Context.ALARM_SERVICE) as AlarmManager
        am.cancel(alarmIntent("", ""))
    }

    private fun askNotifPermission() {
        if (Build.VERSION.SDK_INT >= 33 &&
            checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) {
            requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS), 11)
        }
    }

    private fun refreshNotification() {
        if (!GymState.active) {
            Notifs.cancel(this)
            return
        }
        if (!GymState.foreground) {
            Notifs.show(this, GymState.title, GymState.text, GymState.end)
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        val r = intent?.getStringExtra("route")
        if (r != null) WRoute.pending = r
        super.onCreate(savedInstanceState)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        val r = intent.getStringExtra("route")
        if (r != null) WRoute.pending = r
    }

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)
        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, "gymawy/native")
            .setMethodCallHandler { call, result ->
                when (call.method) {
                    "wake" -> {
                        val on = (call.arguments as? Boolean) ?: false
                        runOnUiThread {
                            if (on) window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                            else window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                        }
                        result.success(null)
                    }
                    "widget" -> {
                        try {
                            val pj = (call.arguments as? String) ?: "{}"
                            WStore.save(this, pj)
                            WSess.adopt(this, pj)
                            WStore.refreshAll(this)
                        } catch (e: Exception) {}
                        result.success(null)
                    }
                    "pinWidget" -> {
                        var ok = false
                        try {
                            ok = WStore.pin(this, (call.arguments as? String) ?: "today")
                        } catch (e: Exception) {}
                        result.success(ok)
                    }
                    "wPending" -> {
                        var j = "[]"
                        try {
                            j = WSess.takePending(this)
                        } catch (e: Exception) {}
                        result.success(j)
                    }
                    "wSess" -> {
                        var j = "{}"
                        try {
                            j = WSess.takeSess(this)
                        } catch (e: Exception) {}
                        result.success(j)
                    }
                    "wWater" -> {
                        var j = "{}"
                        try {
                            j = WWater.take(this)
                        } catch (e: Exception) {}
                        result.success(j)
                    }
                    "route" -> {
                        val r = WRoute.pending
                        WRoute.pending = ""
                        result.success(r)
                    }
                    "updSetup" -> {
                        Updater.setup(this, (call.arguments as? String) ?: "")
                        result.success(null)
                    }
                    "updInstall" -> {
                        if (!Updater.canInstall(this)) {
                            result.success("perm")
                        } else {
                            val path = (call.arguments as? String) ?: ""
                            Thread {
                                val r = Updater.install(applicationContext, path)
                                runOnUiThread { result.success(r) }
                            }.start()
                        }
                    }
                    "updSettings" -> {
                        try {
                            Updater.openInstallSettings(this)
                        } catch (e: Exception) {}
                        result.success(null)
                    }
                    "updStatus" -> {
                        val st = Updater.lastStatus
                        Updater.lastStatus = ""
                        result.success(st)
                    }
                    "askNotif" -> {
                        askNotifPermission()
                        result.success(null)
                    }
                    "openUrl" -> {
                        try {
                            val u = (call.arguments as? String) ?: ""
                            if (u.startsWith("https://")) {
                                val i = Intent(Intent.ACTION_VIEW, android.net.Uri.parse(u))
                                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                                startActivity(i)
                            }
                        } catch (e: Exception) {}
                        result.success(null)
                    }
                    "sync" -> {
                        val m = call.arguments as? Map<*, *>
                        val active = (m?.get("active") as? Boolean) ?: false
                        GymState.active = active
                        if (active && m != null) {
                            GymState.title = (m["title"] as? String) ?: ""
                            GymState.text = (m["text"] as? String) ?: ""
                            GymState.end = (m["end"] as? Number)?.toLong() ?: 0L
                            GymState.doneTitle = (m["doneTitle"] as? String) ?: ""
                            GymState.doneText = (m["doneText"] as? String) ?: ""
                            askNotifPermission()
                            schedule(GymState.end, GymState.doneTitle, GymState.doneText)
                        } else {
                            cancelAlarm()
                            GymState.end = 0L
                        }
                        refreshNotification()
                        result.success(null)
                    }
                    else -> result.notImplemented()
                }
            }
    }

    override fun onResume() {
        super.onResume()
        GymState.foreground = true
        Notifs.cancel(this)
    }

    override fun onPause() {
        super.onPause()
        GymState.foreground = false
        if (GymState.active) {
            Notifs.show(this, GymState.title, GymState.text, GymState.end)
        }
    }
}
