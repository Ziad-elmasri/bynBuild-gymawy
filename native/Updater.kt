package com.gymawy.gymawy

import android.app.Activity
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.job.JobInfo
import android.app.job.JobParameters
import android.app.job.JobScheduler
import android.app.job.JobService
import android.content.BroadcastReceiver
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageInstaller
import android.net.Uri
import android.os.Build
import android.provider.Settings
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL

object Updater {
    private const val PREF = "gymawy_update"
    private const val JOB_ID = 4201
    private const val CHANNEL = "gymawy_update"
    private const val NOTIF_ID = 42

    /** last message coming back from the package installer, read by the UI */
    @Volatile
    var lastStatus: String = ""

    private fun prefs(c: Context) = c.getSharedPreferences(PREF, Context.MODE_PRIVATE)

    @Suppress("DEPRECATION")
    fun installedBuild(c: Context): Long {
        val p = c.packageManager.getPackageInfo(c.packageName, 0)
        return if (Build.VERSION.SDK_INT >= 28) p.longVersionCode else p.versionCode.toLong()
    }

    fun setup(c: Context, repo: String) {
        if (repo.isEmpty()) return
        prefs(c).edit().putString("repo", repo).apply()
        try {
            val js = c.getSystemService(Context.JOB_SCHEDULER_SERVICE) as JobScheduler
            if (js.allPendingJobs.any { it.id == JOB_ID }) return
            val job = JobInfo.Builder(JOB_ID, ComponentName(c, UpdateJob::class.java))
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                .setPeriodic(6L * 60L * 60L * 1000L)
                .setPersisted(true)
                .build()
            js.schedule(job)
        } catch (e: Exception) {
        }
    }

    fun canInstall(c: Context): Boolean =
        Build.VERSION.SDK_INT < 26 || c.packageManager.canRequestPackageInstalls()

    fun openInstallSettings(a: Activity) {
        if (Build.VERSION.SDK_INT >= 26) {
            a.startActivity(Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + a.packageName)))
        }
    }

    /** returns "" when the system installer was started, otherwise the real reason */
    fun install(c: Context, path: String): String {
        lastStatus = ""
        return try {
            val f = File(path)
            if (!f.exists()) return "الملف مش موجود، نزّله تاني"
            val installer = c.packageManager.packageInstaller
            val params = PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL)
            params.setAppPackageName(c.packageName)
            val id = installer.createSession(params)
            val session = installer.openSession(id)
            try {
                session.openWrite("update.apk", 0, f.length()).use { out ->
                    f.inputStream().use { it.copyTo(out) }
                    session.fsync(out)
                }
                var flags = PendingIntent.FLAG_UPDATE_CURRENT
                if (Build.VERSION.SDK_INT >= 31) flags = flags or PendingIntent.FLAG_MUTABLE
                val pi = PendingIntent.getBroadcast(c, id, Intent(c, InstallReceiver::class.java), flags)
                session.commit(pi.intentSender)
            } finally {
                session.close()
            }
            ""
        } catch (e: Exception) {
            e.message ?: e.javaClass.simpleName
        }
    }

    fun explain(status: Int, msg: String): String {
        val why = when (status) {
            PackageInstaller.STATUS_FAILURE_ABORTED -> "التثبيت اتلغى"
            PackageInstaller.STATUS_FAILURE_BLOCKED -> "الموبايل منع التثبيت (ممكن Play Protect)"
            PackageInstaller.STATUS_FAILURE_CONFLICT -> "تعارض مع النسخة المتثبتة (التوقيع أو رقم الإصدار)"
            PackageInstaller.STATUS_FAILURE_INCOMPATIBLE -> "النسخة مش متوافقة مع الموبايل"
            PackageInstaller.STATUS_FAILURE_INVALID -> "ملف التحديث تالف"
            PackageInstaller.STATUS_FAILURE_STORAGE -> "مفيش مساحة كافية"
            else -> "التثبيت فشل"
        }
        return if (msg.isEmpty()) why else "$why\n$msg"
    }

    /** background check: notify once per new build. Returns silently on any failure. */
    fun backgroundCheck(c: Context) {
        try {
            val repo = prefs(c).getString("repo", "") ?: ""
            if (repo.isEmpty()) return
            val con = URL("https://api.github.com/repos/$repo/releases/latest").openConnection() as HttpURLConnection
            con.connectTimeout = 12000
            con.readTimeout = 12000
            con.setRequestProperty("Accept", "application/vnd.github+json")
            con.setRequestProperty("User-Agent", "gymawy")
            if (con.responseCode != 200) return
            val j = JSONObject(con.inputStream.bufferedReader().use { it.readText() })
            val build = j.optString("tag_name").removePrefix("build-").toLongOrNull() ?: return
            if (build <= installedBuild(c)) return
            if (prefs(c).getLong("notified", 0L) >= build) return
            val version = j.optString("name").substringAfterLast(" v", "")
            if (notify(c, version)) prefs(c).edit().putLong("notified", build).apply()
        } catch (e: Exception) {
        }
    }

    @Suppress("DEPRECATION")
    private fun notify(c: Context, version: String): Boolean {
        val nm = c.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        if (Build.VERSION.SDK_INT >= 24 && !nm.areNotificationsEnabled()) return false
        if (Build.VERSION.SDK_INT >= 26) {
            nm.createNotificationChannel(NotificationChannel(CHANNEL, "تحديثات التطبيق", NotificationManager.IMPORTANCE_DEFAULT))
        }
        val i = c.packageManager.getLaunchIntentForPackage(c.packageName) ?: return false
        i.putExtra("route", "update")
        i.flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_NEW_TASK
        var flags = PendingIntent.FLAG_UPDATE_CURRENT
        if (Build.VERSION.SDK_INT >= 23) flags = flags or PendingIntent.FLAG_IMMUTABLE
        val pi = PendingIntent.getActivity(c, 42, i, flags)
        val b = if (Build.VERSION.SDK_INT >= 26) Notification.Builder(c, CHANNEL) else Notification.Builder(c)
        b.setSmallIcon(c.applicationInfo.icon)
            .setContentTitle("تحديث جديد متاح" + (if (version.isEmpty()) "" else " (v$version)"))
            .setContentText("دوس علشان تشوف الجديد وتحدّث")
            .setContentIntent(pi)
            .setAutoCancel(true)
        nm.notify(NOTIF_ID, b.build())
        return true
    }
}

class InstallReceiver : BroadcastReceiver() {
    @Suppress("DEPRECATION")
    override fun onReceive(context: Context, intent: Intent) {
        val status = intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE)
        if (status == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            val confirm = intent.getParcelableExtra<Intent>(Intent.EXTRA_INTENT) ?: return
            confirm.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            try {
                context.startActivity(confirm)
            } catch (e: Exception) {
                Updater.lastStatus = e.message ?: "تعذر فتح شاشة التثبيت"
            }
        } else if (status != PackageInstaller.STATUS_SUCCESS) {
            Updater.lastStatus = Updater.explain(status, intent.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE) ?: "")
        }
    }
}

class UpdateJob : JobService() {
    override fun onStartJob(params: JobParameters): Boolean {
        Thread {
            Updater.backgroundCheck(applicationContext)
            jobFinished(params, false)
        }.start()
        return true
    }

    override fun onStopJob(params: JobParameters): Boolean = false
}
