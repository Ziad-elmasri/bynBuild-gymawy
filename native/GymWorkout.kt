package com.gymawy.gymawy

import android.app.AlarmManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Shader
import android.os.Build
import android.os.SystemClock
import android.view.View
import android.widget.RemoteViews
import org.json.JSONArray
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone

object WSess {
    private const val PREF = "gymawy_wsess"

    private fun prefs(ctx: Context) = ctx.getSharedPreferences(PREF, Context.MODE_PRIVATE)

    fun load(ctx: Context): JSONObject? {
        val s = prefs(ctx).getString("s", null) ?: return null
        return try {
            JSONObject(s)
        } catch (e: Exception) {
            null
        }
    }

    fun save(ctx: Context, o: JSONObject?) {
        val e = prefs(ctx).edit()
        if (o == null) e.remove("s") else e.putString("s", o.toString())
        e.apply()
    }

    fun page(ctx: Context): Int = prefs(ctx).getInt("page", 0)

    fun takePending(ctx: Context): String {
        val p = prefs(ctx)
        val s = p.getString("pend", "[]") ?: "[]"
        p.edit().remove("pend").apply()
        return s
    }

    private fun addPending(ctx: Context, rec: JSONObject) {
        val p = prefs(ctx)
        val a = try {
            JSONArray(p.getString("pend", "[]") ?: "[]")
        } catch (e: Exception) {
            JSONArray()
        }
        a.put(rec)
        p.edit().putString("pend", a.toString()).apply()
    }

    fun total(o: JSONObject): Int {
        var n = 0
        val items = o.getJSONArray("items")
        for (i in 0 until items.length()) n += items.getJSONObject(i).getJSONArray("sets").length()
        return n
    }

    /** returns (itemIndex, setIndex, setObject) for the flat set index */
    fun at(o: JSONObject, fi: Int): Triple<Int, Int, JSONObject>? {
        var k = fi
        val items = o.getJSONArray("items")
        for (i in 0 until items.length()) {
            val ss = items.getJSONObject(i).getJSONArray("sets")
            if (k < ss.length()) return Triple(i, k, ss.getJSONObject(k))
            k -= ss.length()
        }
        return null
    }

    fun fmtW(w: Double): String {
        return if (Math.abs(w - Math.round(w).toDouble()) < 0.01) Math.round(w).toString() else String.format(Locale.US, "%.1f", w)
    }

    private fun flags(): Int {
        var f = PendingIntent.FLAG_UPDATE_CURRENT
        if (Build.VERSION.SDK_INT >= 23) f = f or PendingIntent.FLAG_IMMUTABLE
        return f
    }

    private fun arm(ctx: Context, pi: PendingIntent, end: Long) {
        try {
            val am = ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager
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
        } catch (e: Exception) {
        }
    }

    /** sound/notification alarm (same request code the app uses) */
    fun alarm(ctx: Context, end: Long, t: String, x: String) {
        val i = Intent(ctx, TimerReceiver::class.java)
        i.putExtra("t", t)
        i.putExtra("x", x)
        arm(ctx, PendingIntent.getBroadcast(ctx, 7, i, flags()), end)
    }

    /** refreshes the widget when the rest ends */
    private fun tickAlarm(ctx: Context, end: Long) {
        val i = Intent(ctx, WorkoutWidget::class.java)
        i.action = "gymawy.W.tick"
        arm(ctx, PendingIntent.getBroadcast(ctx, 9, i, flags()), end)
    }

    private fun addGone(ctx: Context, id: String) {
        val p = prefs(ctx)
        val a = try {
            JSONArray(p.getString("gone", "[]") ?: "[]")
        } catch (e: Exception) {
            JSONArray()
        }
        a.put(id)
        p.edit().putString("gone", a.toString()).apply()
    }

    private fun isGone(ctx: Context, id: String): Boolean {
        val a = try {
            JSONArray(prefs(ctx).getString("gone", "[]") ?: "[]")
        } catch (e: Exception) {
            JSONArray()
        }
        for (i in 0 until a.length()) if (a.optString(i) == id) return true
        return false
    }

    /** the app pulls the widget session (and which sessions ended) */
    fun takeSess(ctx: Context): String {
        val r = JSONObject()
        val s = load(ctx)
        if (s != null) {
            s.put("synced", true)
            save(ctx, s)
            r.put("s", s)
        }
        val g = try {
            JSONArray(prefs(ctx).getString("gone", "[]") ?: "[]")
        } catch (e: Exception) {
            JSONArray()
        }
        r.put("gone", g)
        prefs(ctx).edit().remove("gone").apply()
        return r.toString()
    }

    private fun firstUndone(o: JSONObject, from: Int, wrap: Boolean): Int {
        val tot = total(o)
        for (k in from until tot) {
            val t = at(o, k)
            if (t != null && !t.third.optBoolean("done")) return k
        }
        if (wrap) {
            for (k in 0 until Math.min(from, tot)) {
                val t = at(o, k)
                if (t != null && !t.third.optBoolean("done")) return k
            }
        }
        return -1
    }

    /** app -> widget: adopt the app's active workout when it is newer */
    fun adopt(ctx: Context, payload: String) {
        try {
            val a = JSONObject(payload).optJSONObject("act")
            val s = load(ctx)
            if (a == null) {
                if (s != null && s.optBoolean("synced", false)) {
                    alarm(ctx, 0L, "", "")
                    tickAlarm(ctx, 0L)
                    save(ctx, null)
                    Notifs.cancel(ctx)
                }
                return
            }
            val id = a.optString("id")
            val src = a.optJSONArray("items") ?: return
            if (id.isEmpty() || src.length() == 0 || isGone(ctx, id)) return
            val sameId = s != null && s.optString("id") == id
            if (s != null && s.optLong("upd", 0L) >= a.optLong("upd", 0L)) return
            val o = JSONObject()
            o.put("id", id)
            o.put("name", a.optString("name"))
            o.put("start", a.optLong("start", System.currentTimeMillis()))
            o.put("upd", a.optLong("upd", 0L))
            o.put("items", src)
            o.put("synced", true)
            o.put("restEnd", if (sameId) s!!.optLong("restEnd", 0L) else 0L)
            o.put("restSet", if (sameId) s!!.optInt("restSet", -1) else -1)
            o.put("restTot", if (sameId) s!!.optInt("restTot", 0) else 0)
            val keep = if (sameId) s!!.optInt("fi", 0) else 0
            val und = firstUndone(o, 0, false)
            if (und < 0) {
                o.put("phase", "fin")
                o.put("fi", 0)
            } else {
                o.put("phase", "work")
                val kt = at(o, keep)
                o.put("fi", if (sameId && kt != null) keep else und)
            }
            save(ctx, o)
            if (!sameId) {
                tickAlarm(ctx, 0L)
            }
        } catch (e: Exception) {
        }
    }

    private fun start(ctx: Context, idx: Int) {
        val plans = WStore.load(ctx).optJSONArray("plans") ?: return
        val p = plans.optJSONObject(idx) ?: return
        val src = p.optJSONArray("items") ?: return
        val items = JSONArray()
        for (i in 0 until src.length()) {
            val ex = src.getJSONObject(i)
            val ss = JSONArray()
            val sa = ex.optJSONArray("sets") ?: JSONArray()
            for (j in 0 until sa.length()) {
                val s = sa.getJSONObject(j)
                val o = JSONObject()
                o.put("w", s.optDouble("w", 0.0))
                o.put("r", s.optInt("r", 10))
                o.put("rest", s.optInt("rest", 90))
                o.put("done", false)
                if (s.has("k")) o.put("k", s.optString("k"))
                ss.put(o)
            }
            if (ss.length() > 0) {
                val io = JSONObject()
                io.put("ex", ex.optString("ex"))
                io.put("name", ex.optString("name"))
                io.put("sets", ss)
                items.put(io)
            }
        }
        if (items.length() == 0) return
        val now = System.currentTimeMillis()
        val o = JSONObject()
        o.put("id", "w" + now)
        o.put("name", p.optString("name"))
        o.put("start", now)
        o.put("upd", now)
        o.put("synced", false)
        o.put("items", items)
        o.put("fi", 0)
        o.put("restEnd", 0L)
        o.put("restSet", -1)
        o.put("restTot", 0)
        o.put("phase", "work")
        save(ctx, o)
    }

    private fun finishRecord(ctx: Context, o: JSONObject) {
        val items = JSONArray()
        val src = o.getJSONArray("items")
        for (i in 0 until src.length()) {
            val ex = src.getJSONObject(i)
            val ss = JSONArray()
            val sa = ex.getJSONArray("sets")
            for (j in 0 until sa.length()) {
                val s = sa.getJSONObject(j)
                if (s.optBoolean("done") && s.optInt("r", 0) > 0) {
                    val r = JSONObject()
                    r.put("w", s.optDouble("w", 0.0))
                    r.put("r", s.optInt("r", 0))
                    r.put("rest", s.optInt("rest", 90))
                    if (s.has("k")) r.put("k", s.optString("k"))
                    if (s.has("rpe")) r.put("rpe", s.optInt("rpe"))
                    ss.put(r)
                }
            }
            if (ss.length() > 0) {
                val io = JSONObject()
                io.put("ex", ex.optString("ex"))
                io.put("sets", ss)
                items.put(io)
            }
        }
        if (items.length() == 0) return
        val now = System.currentTimeMillis()
        val fmt = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US)
        fmt.timeZone = TimeZone.getTimeZone("UTC")
        val rec = JSONObject()
        rec.put("id", o.optString("id", "w" + now))
        rec.put("date", fmt.format(Date(now)))
        rec.put("name", o.optString("name"))
        rec.put("dur", Math.max(1L, (now - o.optLong("start", now)) / 1000L))
        rec.put("items", items)
        addPending(ctx, rec)
    }

    /** ongoing notification: rest countdown + next set (only while the app is in the background) */
    private fun postNote(ctx: Context, o: JSONObject?, d: JSONObject) {
        try {
            if (o == null) {
                Notifs.cancel(ctx)
                return
            }
            if (GymState.foreground) return
            val now = System.currentTimeMillis()
            val resting = o.optLong("restEnd", 0L) > now
            val nx = firstUndone(o, o.optInt("fi", 0) + (if (resting) 0 else 0), true)
            var text = BaseWidget.str(d, "wAll", "خلّصت كل المجموعات!")
            if (nx >= 0) {
                val t = at(o, nx)
                if (t != null) {
                    val nm = o.getJSONArray("items").getJSONObject(t.first).optString("name")
                    text = BaseWidget.str(d, "wNext", "وراك") + ": " + nm + " — " + BaseWidget.str(d, "wSet", "مجموعة") + " " + (t.second + 1)
                }
            }
            val title = if (resting) BaseWidget.str(d, "wRest", "⏱ راحة بين المجموعات") else BaseWidget.str(d, "wLive", "💪 تمرينك شغال")
            Notifs.show(ctx, title, text, if (resting) o.optLong("restEnd", 0L) else 0L)
        } catch (e: Exception) {
        }
    }

    private fun clearRest(ctx: Context, o: JSONObject) {
        o.put("restEnd", 0L)
        o.put("restSet", -1)
        o.put("restTot", 0)
        alarm(ctx, 0L, "", "")
        tickAlarm(ctx, 0L)
    }

    fun handle(ctx: Context, cmd: String, arg: Int) {
        if (cmd == "start") {
            start(ctx, arg)
            postNote(ctx, load(ctx), WStore.load(ctx))
            return
        }
        if (cmd == "page") {
            prefs(ctx).edit().putInt("page", arg).apply()
            return
        }
        val o = load(ctx) ?: return
        val fi = o.optInt("fi", 0)
        val cur = at(o, fi)
        val d = WStore.load(ctx)
        val now = System.currentTimeMillis()
        var data = false
        when (cmd) {
            "rm" -> if (cur != null) {
                cur.third.put("r", Math.max(0, cur.third.optInt("r", 0) - 1))
                data = true
            }
            "rp" -> if (cur != null) {
                cur.third.put("r", cur.third.optInt("r", 0) + 1)
                data = true
            }
            "wm" -> if (cur != null) {
                cur.third.put("w", Math.max(0.0, cur.third.optDouble("w", 0.0) - 2.5))
                data = true
            }
            "wp" -> if (cur != null) {
                cur.third.put("w", cur.third.optDouble("w", 0.0) + 2.5)
                data = true
            }
            "exit" -> {
                o.put("phase", "fin")
                o.put("forced", true)
            }
            "back" -> {
                o.put("phase", "work")
                o.remove("forced")
                if (at(o, o.optInt("fi", 0)) == null) o.put("fi", 0)
            }
            "prev" -> o.put("fi", Math.max(0, fi - 1))
            "next" -> o.put("fi", Math.max(0, Math.min(total(o) - 1, fi + 1)))
            "skiprest" -> {
                clearRest(ctx, o)
                val n = firstUndone(o, fi + 1, true)
                if (n >= 0) o.put("fi", n)
            }
            "tick" -> {
                val e = o.optLong("restEnd", 0L)
                if (e > 0L && e <= now + 1500L) {
                    clearRest(ctx, o)
                    val n = firstUndone(o, fi + 1, true)
                    if (n >= 0) o.put("fi", n)
                }
            }
            "done" -> if (cur != null) {
                data = true
                if (cur.third.optBoolean("done")) {
                    // pressed again: undo this set
                    cur.third.put("done", false)
                    o.put("phase", "work")
                    if (o.optInt("restSet", -1) == fi) clearRest(ctx, o)
                } else {
                    cur.third.put("done", true)
                    val rest = cur.third.optInt("rest", 90)
                    if (firstUndone(o, 0, false) < 0) {
                        o.put("phase", "fin")
                        clearRest(ctx, o)
                    } else {
                        // the timer belongs to this set only; a new one replaces the old
                        val end = now + rest * 1000L
                        o.put("restEnd", end)
                        o.put("restSet", fi)
                        o.put("restTot", rest)
                        val n = firstUndone(o, fi + 1, true)
                        val t = if (n >= 0) at(o, n) else null
                        val nm = if (t != null) o.getJSONArray("items").getJSONObject(t.first).optString("name") else ""
                        val sv = if (t != null) (t.third.optInt("r", 0).toString() + " x " + fmtW(t.third.optDouble("w", 0.0))) else ""
                        alarm(ctx, end, BaseWidget.str(d, "restDone", "خلصت الراحة"), nm + " · " + sv)
                        tickAlarm(ctx, end)
                    }
                }
            }
            "save" -> {
                finishRecord(ctx, o)
                addGone(ctx, o.optString("id"))
                clearRest(ctx, o)
                save(ctx, null)
                postNote(ctx, null, d)
                return
            }
            "cancel" -> {
                addGone(ctx, o.optString("id"))
                clearRest(ctx, o)
                save(ctx, null)
                postNote(ctx, null, d)
                return
            }
        }
        if (data) o.put("upd", now)
        save(ctx, o)
        postNote(ctx, o, d)
    }
}

class WorkoutWidget : BaseWidget() {
    override val layoutId: Int = R.layout.widget_workout
    override val route: String = "train"

    override fun onReceive(context: Context, intent: Intent) {
        val a = intent.action ?: ""
        if (a.startsWith("gymawy.W.")) {
            try {
                WSess.handle(context, a.substring(9), intent.getIntExtra("arg", 0))
            } catch (e: Exception) {
            }
            val mgr = AppWidgetManager.getInstance(context)
            for (id in mgr.getAppWidgetIds(ComponentName(context, WorkoutWidget::class.java))) push(context, mgr, id)
            return
        }
        super.onReceive(context, intent)
    }

    private fun cmd(ctx: Context, name: String, arg: Int): PendingIntent {
        val i = Intent(ctx, WorkoutWidget::class.java)
        i.action = "gymawy.W." + name
        i.putExtra("arg", arg)
        var f = PendingIntent.FLAG_UPDATE_CURRENT
        if (Build.VERSION.SDK_INT >= 23) f = f or PendingIntent.FLAG_IMMUTABLE
        return PendingIntent.getBroadcast(ctx, ("W" + name + arg).hashCode(), i, f)
    }

    private fun fit(p: Paint, s: String, maxW: Float): String {
        if (p.measureText(s) <= maxW) return s
        var t = s
        while (t.length > 2 && p.measureText(t + "…") > maxW) t = t.substring(0, t.length - 1)
        return t + "…"
    }

    private fun circleBtn(c: Canvas, cx: Float, cy: Float, r: Float, pal: Pal) {
        val p = Paint(Paint.ANTI_ALIAS_FLAG)
        p.color = pal.track
        c.drawCircle(cx, cy, r, p)
        c.drawCircle(cx, cy, r, stroke(pal.line, 1f))
    }

    private fun stepper(c: Canvas, w: Float, cy: Float, rowH: Float, sc: Float, value: String, unit: String, pal: Pal, tf: android.graphics.Typeface) {
        val r = Math.min(rowH * 0.4f, 19f * sc)
        val lx = w * 0.125f
        val rx = w * 0.875f
        circleBtn(c, lx, cy, r, pal)
        circleBtn(c, rx, cy, r, pal)
        val ic = stroke(pal.tx, 2.2f)
        val k = r * 0.42f
        c.drawLine(lx - k, cy, lx + k, cy, ic)
        c.drawLine(rx - k, cy, rx + k, cy, ic)
        c.drawLine(rx, cy - k, rx, cy + k, ic)
        val vs = Math.min(rowH * 0.58f, 30f * sc)
        val vp = paint(pal.tx, tf, vs, Paint.Align.LEFT)
        val up = paint(pal.mut, tf, Math.max(10f, vs * 0.45f), Paint.Align.LEFT)
        val vw = vp.measureText(value)
        val uw = up.measureText(unit)
        val x0 = w * 0.5f - (vw + 5f + uw) / 2f
        c.drawText(value, x0, cy + vs * 0.35f, vp)
        c.drawText(unit, x0 + vw + 5f, cy + vs * 0.35f, up)
    }

    private var lastH = 200f

    override fun draw(c: Canvas, w: Float, h: Float, pal: Pal, d: JSONObject, ctx: Context) {
        val tf = Fonts.get(ctx)
        val ar = d.optString("lang", "ar") == "ar"
        val sess = WSess.load(ctx)
        val pad = 14f
        val edge = if (ar) w - pad else pad
        val al = if (ar) Paint.Align.RIGHT else Paint.Align.LEFT
        val opp = if (ar) pad else w - pad
        val oal = if (ar) Paint.Align.LEFT else Paint.Align.RIGHT
        if (sess == null) {
            val plans = d.optJSONArray("plans")
            val n = if (plans != null) plans.length() else 0
            val pages = Math.max(1, (n + 3) / 4)
            var pg = WSess.page(ctx)
            if (pg >= pages) pg = 0
            c.drawText(str(d, "yourPlans", "برامجك"), edge, h * 0.16f - 8f, paint(pal.tx, tf, 15f, al))
            if (pages > 1) c.drawText((pg + 1).toString() + "/" + pages, opp, h * 0.16f - 8f, paint(pal.mut, tf, 12f, oal))
            if (n == 0) {
                c.drawText(str(d, "noPlans", "اعمل برنامج من التطبيق"), w / 2f, h * 0.55f, paint(pal.mut, tf, 13f, Paint.Align.CENTER))
                return
            }
            for (k in 0..3) {
                val idx = pg * 4 + k
                if (idx >= n) break
                val pl = plans!!.getJSONObject(idx)
                val top = h * (0.16f + 0.21f * k) + 3f
                val bot = h * (0.16f + 0.21f * (k + 1)) - 3f
                val rect = RectF(10f, top, w - 10f, bot)
                val bp = Paint(Paint.ANTI_ALIAS_FLAG)
                bp.shader = LinearGradient(rect.left, rect.top, rect.right, rect.bottom,
                    if (pal.dark) Color.argb(60, 124, 58, 237) else Color.argb(40, 124, 58, 237),
                    if (pal.dark) Color.argb(28, 94, 242, 160) else Color.argb(26, 22, 168, 100), Shader.TileMode.CLAMP)
                c.drawRoundRect(rect, 14f, 14f, bp)
                var ex = 0
                var sets = 0
                val its = pl.optJSONArray("items")
                if (its != null) {
                    ex = its.length()
                    for (i in 0 until its.length()) {
                        val ss = its.getJSONObject(i).optJSONArray("sets")
                        if (ss != null) sets += ss.length()
                    }
                }
                val nm = paint(pal.tx, tf, 14f, al)
                val ex0 = if (ar) rect.right - 12f else rect.left + 12f
                val maxW = w - 20f - 24f - 44f
                val cy = (top + bot) / 2f
                c.drawText(fit(nm, pl.optString("name"), maxW), ex0, cy - 1f, nm)
                c.drawText(ex.toString() + " " + str(d, "exL", "تمارين") + " · " + sets + " " + str(d, "setsL", "مجموعات"), ex0, cy + 14f, paint(pal.mut, tf, 10.5f, al))
                val bx = if (ar) rect.left + 24f else rect.right - 24f
                val gp = Paint(Paint.ANTI_ALIAS_FLAG)
                gp.shader = LinearGradient(bx - 14f, cy - 14f, bx + 14f, cy + 14f, Color.parseColor("#7C3AED"), Color.parseColor("#16A864"), Shader.TileMode.CLAMP)
                c.drawCircle(bx, cy, 14f, gp)
                val tp = android.graphics.Path()
                tp.moveTo(bx - 4f, cy - 6f)
                tp.lineTo(bx + 6f, cy)
                tp.lineTo(bx - 4f, cy + 6f)
                tp.close()
                val wp = Paint(Paint.ANTI_ALIAS_FLAG)
                wp.color = Color.WHITE
                c.drawPath(tp, wp)
            }
            return
        }
        val fi = sess.optInt("fi", 0)
        val cur = WSess.at(sess, fi)
        val tot = WSess.total(sess)
        var done = 0
        var vol = 0.0
        val items = sess.getJSONArray("items")
        for (i in 0 until items.length()) {
            val ss = items.getJSONObject(i).getJSONArray("sets")
            for (j in 0 until ss.length()) {
                val s = ss.getJSONObject(j)
                if (s.optBoolean("done")) {
                    done++
                    vol += s.optDouble("w", 0.0) * s.optInt("r", 0)
                }
            }
        }
        if (sess.optString("phase", "work") == "fin" || cur == null) {
            val forced = sess.optBoolean("forced", false)
            val ttl = if (forced) str(d, "wEndQ", "إنهاء التمرين؟") else "🎉 " + str(d, "finished", "خلصت التمرين")
            c.drawText(ttl, edge, h * 0.16f - 8f, paint(pal.tx, tf, 15f, al))
            if (forced) {
                val bw = 58f
                val bx0 = if (ar) pad else w - pad - bw
                val br = RectF(bx0, h * 0.16f - 26f, bx0 + bw, h * 0.16f - 2f)
                val bpp = Paint(Paint.ANTI_ALIAS_FLAG)
                bpp.color = pal.track
                c.drawRoundRect(br, 12f, 12f, bpp)
                c.drawText(str(d, "wBack", "رجوع"), br.centerX(), br.centerY() + 4.5f, paint(pal.tx, tf, 12f, Paint.Align.CENTER))
            }
            c.drawText(sess.optString("name"), w / 2f, h * 0.36f, paint(pal.mut, tf, 13f, Paint.Align.CENTER))
            c.drawText(done.toString() + " " + str(d, "setsL", "مجموعات") + " · " + Math.round(vol) + " " + str(d, "kg", "كجم"), w / 2f, h * 0.52f, paint(pal.tx, tf, 17f, Paint.Align.CENTER))
            val by = h * 0.66f
            val bh = h * 0.28f
            val cancel = RectF(10f, by, w * 0.35f - 4f, by + bh)
            val save = RectF(w * 0.35f + 4f, by, w - 10f, by + bh)
            val cp = Paint(Paint.ANTI_ALIAS_FLAG)
            cp.color = pal.track
            c.drawRoundRect(cancel, bh / 2, bh / 2, cp)
            c.drawText(str(d, "wNoSave", "بدون حفظ"), cancel.centerX(), cancel.centerY() + 5f, paint(pal.tx, tf, 13f, Paint.Align.CENTER))
            val sp = Paint(Paint.ANTI_ALIAS_FLAG)
            sp.shader = LinearGradient(save.left, save.top, save.right, save.bottom, Color.parseColor("#7C3AED"), Color.parseColor("#16A864"), Shader.TileMode.CLAMP)
            c.drawRoundRect(save, bh / 2, bh / 2, sp)
            c.drawText(str(d, "wSave", "حفظ في السجل"), save.centerX(), save.centerY() + 5f, paint(Color.WHITE, tf, 14f, Paint.Align.CENTER))
            return
        }
        val exo = items.getJSONObject(cur.first)
        val sc = Math.max(0.85f, Math.min(1.3f, h / 200f))
        lastH = h
        val zone = h * 0.26f
        val showSub = zone >= 46f
        val nameY = if (showSub) zone * 0.36f + 3f else zone * 0.55f
        val nmP = paint(pal.tx, tf, 15f * sc, al)
        c.drawText(fit(nmP, exo.optString("name"), w - 2 * pad - 90f), edge, nameY, nmP)
        // exit button (opposite corner) + sets counter right after it
        val er = Math.min(zone * 0.2f, 11f * sc)
        val ex = if (ar) pad + er else w - pad - er
        val ey = nameY - er * 0.35f
        circleBtn(c, ex, ey, er, pal)
        val xk = er * 0.4f
        val xs = stroke(pal.tx, 1.8f)
        c.drawLine(ex - xk, ey - xk, ex + xk, ey + xk, xs)
        c.drawLine(ex - xk, ey + xk, ex + xk, ey - xk, xs)
        val cx0 = if (ar) pad + 2 * er + 8f else w - pad - 2 * er - 8f
        c.drawText(done.toString() + "/" + tot, cx0, nameY, paint(pal.grn, tf, 13f * sc, if (ar) Paint.Align.LEFT else Paint.Align.RIGHT))
        val nSets = exo.getJSONArray("sets").length()
        if (showSub) {
            c.drawText(str(d, "setL", "مجموعة") + " " + (cur.second + 1) + "/" + nSets + " · " + str(d, "exL1", "تمرين") + " " + (cur.first + 1) + "/" + items.length(), edge, zone - 14f, paint(pal.mut, tf, 11f * sc, al))
        }
        bar(c, pad, w - pad, zone - 5f, 4f, done.toFloat() / Math.max(1, tot), pal.grn, pal, ar)
        val rowH = h * 0.18f
        stepper(c, w, h * 0.35f, rowH, sc, cur.third.optInt("r", 0).toString(), str(d, "reps", "عدّات"), pal, tf)
        stepper(c, w, h * 0.53f, rowH, sc, WSess.fmtW(cur.third.optDouble("w", 0.0)), str(d, "kg", "كجم"), pal, tf)
        // timer / dots row (only the set that was just completed shows the timer)
        val ty = h * 0.67f
        val th = h * 0.10f
        val resting = sess.optLong("restEnd", 0L) > System.currentTimeMillis() && sess.optInt("restSet", -1) == fi && Build.VERSION.SDK_INT >= 24
        if (resting) {
            val pw = w * 0.36f
            val box = RectF(w * 0.5f - pw / 2f, ty - th * 0.5f, w * 0.5f + pw / 2f, ty + th * 0.5f)
            val bp = Paint(Paint.ANTI_ALIAS_FLAG)
            bp.color = if (pal.dark) Color.argb(50, 94, 242, 160) else Color.argb(44, 22, 168, 100)
            c.drawRoundRect(box, th / 2f, th / 2f, bp)
            c.drawRoundRect(box, th / 2f, th / 2f, stroke(pal.grn, 1f))
            val sr = Math.min(th * 0.5f, 12f * sc)
            val sx = w * 0.85f
            circleBtn(c, sx, ty, sr, pal)
            val sq = Paint(Paint.ANTI_ALIAS_FLAG)
            sq.color = pal.tx
            c.drawRoundRect(RectF(sx - sr * 0.32f, ty - sr * 0.32f, sx + sr * 0.32f, ty + sr * 0.32f), 1.5f, 1.5f, sq)
        } else {
            val n = Math.min(nSets, 12)
            val gap = Math.min(15f, (w * 0.5f) / Math.max(1, n))
            val x0 = w / 2f - gap * (n - 1) / 2f
            val dr = Math.min(th * 0.13f, 2.8f * sc)
            val sets = exo.getJSONArray("sets")
            for (k in 0 until n) {
                val on = sets.getJSONObject(k).optBoolean("done")
                val dp = Paint(Paint.ANTI_ALIAS_FLAG)
                dp.color = if (on) pal.grn else pal.track
                val dx = x0 + gap * (if (ar) (n - 1 - k) else k)
                c.drawCircle(dx, ty, if (k == cur.second) dr + 0.8f else dr, dp)
                if (k == cur.second) c.drawCircle(dx, ty, dr + 2.6f, stroke(pal.mut, 1f))
            }
        }
        // action row
        val ay = h * 0.72f
        val ah = h * 0.28f
        val cy = ay + ah * 0.52f
        val pr = Math.min(ah * 0.3f, 16f * sc)
        val lx = w * 0.1f
        val rx = w * 0.9f
        circleBtn(c, lx, cy, pr, pal)
        circleBtn(c, rx, cy, pr, pal)
        val chev = stroke(pal.tx, 2.2f)
        val k = pr * 0.38f
        c.drawLine(lx + k * 0.5f, cy - k, lx - k * 0.5f, cy, chev)
        c.drawLine(lx - k * 0.5f, cy, lx + k * 0.5f, cy + k, chev)
        c.drawLine(rx - k * 0.5f, cy - k, rx + k * 0.5f, cy, chev)
        c.drawLine(rx + k * 0.5f, cy, rx - k * 0.5f, cy + k, chev)
        val ph = Math.min(ah * 0.62f, 40f * sc)
        val pill = RectF(w * 0.2f + 4f, cy - ph / 2f, w * 0.8f - 4f, cy + ph / 2f)
        val pp = Paint(Paint.ANTI_ALIAS_FLAG)
        if (cur.third.optBoolean("done")) {
            pp.color = if (pal.dark) Color.argb(70, 94, 242, 160) else Color.argb(60, 22, 168, 100)
            c.drawRoundRect(pill, ph / 2, ph / 2, pp)
            c.drawRoundRect(pill, ph / 2, ph / 2, stroke(pal.grn, 1f))
            c.drawText(str(d, "wDoneA", "تم ✓"), pill.centerX(), cy + 5f * sc, paint(pal.grn, tf, 15f * sc, Paint.Align.CENTER))
        } else {
            pp.shader = LinearGradient(pill.left, pill.top, pill.right, pill.bottom, Color.parseColor("#7C3AED"), Color.parseColor("#16A864"), Shader.TileMode.CLAMP)
            c.drawRoundRect(pill, ph / 2, ph / 2, pp)
            c.drawText(fit(paint(Color.WHITE, tf, 14f * sc, Paint.Align.CENTER), str(d, "wDoneL", "خلصت المجموعة"), pill.width() - 16f), pill.centerX(), cy + 5f * sc, paint(Color.WHITE, tf, 14f * sc, Paint.Align.CENTER))
        }
    }

    override fun decorate(rv: RemoteViews, ctx: Context, pal: Pal, d: JSONObject) {
        val sess = WSess.load(ctx)
        val ar = d.optString("lang", "ar") == "ar"
        val open = openIntent(ctx, "train")
        rv.setViewVisibility(R.id.lst, if (sess == null) View.VISIBLE else View.GONE)
        val fin = sess != null && (sess.optString("phase", "work") == "fin" || WSess.at(sess, sess.optInt("fi", 0)) == null)
        rv.setViewVisibility(R.id.fin, if (sess != null && fin) View.VISIBLE else View.GONE)
        rv.setViewVisibility(R.id.act, if (sess != null && !fin) View.VISIBLE else View.GONE)
        if (sess == null) {
            val plans = d.optJSONArray("plans")
            val n = if (plans != null) plans.length() else 0
            val pages = Math.max(1, (n + 3) / 4)
            var pg = WSess.page(ctx)
            if (pg >= pages) pg = 0
            rv.setOnClickPendingIntent(R.id.lh, if (pages > 1) cmd(ctx, "page", (pg + 1) % pages) else open)
            val ids = intArrayOf(R.id.p1, R.id.p2, R.id.p3, R.id.p4)
            for (k in 0..3) {
                val idx = pg * 4 + k
                if (idx < n) {
                    rv.setViewVisibility(ids[k], View.VISIBLE)
                    rv.setOnClickPendingIntent(ids[k], cmd(ctx, "start", idx))
                } else {
                    rv.setViewVisibility(ids[k], View.INVISIBLE)
                }
            }
            return
        }
        if (fin) {
            rv.setOnClickPendingIntent(R.id.fh, open)
            rv.setOnClickPendingIntent(R.id.fl, if (ar) cmd(ctx, "back", 0) else open)
            rv.setOnClickPendingIntent(R.id.fr, if (ar) open else cmd(ctx, "back", 0))
            rv.setOnClickPendingIntent(R.id.f1, cmd(ctx, "cancel", 0))
            rv.setOnClickPendingIntent(R.id.f2, cmd(ctx, "save", 0))
            return
        }
        rv.setOnClickPendingIntent(R.id.ah, open)
        rv.setOnClickPendingIntent(R.id.hl, if (ar) cmd(ctx, "exit", 0) else open)
        rv.setOnClickPendingIntent(R.id.hr, if (ar) open else cmd(ctx, "exit", 0))
        rv.setOnClickPendingIntent(R.id.rm, cmd(ctx, "rm", 0))
        rv.setOnClickPendingIntent(R.id.rp, cmd(ctx, "rp", 0))
        rv.setOnClickPendingIntent(R.id.wm, cmd(ctx, "wm", 0))
        rv.setOnClickPendingIntent(R.id.wp, cmd(ctx, "wp", 0))
        rv.setOnClickPendingIntent(R.id.a1, cmd(ctx, if (ar) "next" else "prev", 0))
        rv.setOnClickPendingIntent(R.id.a3, cmd(ctx, if (ar) "prev" else "next", 0))
        val end = sess!!.optLong("restEnd", 0L)
        val left = end - System.currentTimeMillis()
        val fi = sess.optInt("fi", 0)
        rv.setOnClickPendingIntent(R.id.a2, cmd(ctx, "done", 0))
        if (left > 1000L && sess.optInt("restSet", -1) == fi && Build.VERSION.SDK_INT >= 24) {
            rv.setViewVisibility(R.id.chrono2, View.VISIBLE)
            rv.setChronometer(R.id.chrono2, SystemClock.elapsedRealtime() + left, null, true)
            rv.setChronometerCountDown(R.id.chrono2, true)
            rv.setTextViewTextSize(R.id.chrono2, android.util.TypedValue.COMPLEX_UNIT_SP, Math.max(11f, Math.min(18f, lastH * 0.10f * 0.8f)))
            rv.setTextColor(R.id.chrono2, pal.grn)
            rv.setOnClickPendingIntent(R.id.tstop, cmd(ctx, "skiprest", 0))
        } else {
            rv.setViewVisibility(R.id.chrono2, View.GONE)
        }
    }
}
