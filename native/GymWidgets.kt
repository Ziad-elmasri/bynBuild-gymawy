package com.gymawy.gymawy

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.res.Configuration
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.RadialGradient
import android.graphics.RectF
import android.graphics.Shader
import android.graphics.SweepGradient
import android.graphics.Typeface
import android.os.Build
import android.os.SystemClock
import android.view.View
import android.widget.RemoteViews
import org.json.JSONObject
import java.util.Calendar
import java.util.Locale

object WRoute {
    @Volatile
    var pending: String = ""
}

object WStore {
    private const val PREF = "gymawy_widget"

    fun save(ctx: Context, json: String) {
        ctx.getSharedPreferences(PREF, Context.MODE_PRIVATE).edit().putString("d", json).apply()
    }

    fun load(ctx: Context): JSONObject {
        return try {
            JSONObject(ctx.getSharedPreferences(PREF, Context.MODE_PRIVATE).getString("d", "{}") ?: "{}")
        } catch (e: Exception) {
            JSONObject()
        }
    }

    fun refreshAll(ctx: Context) {
        val mgr = AppWidgetManager.getInstance(ctx)
        val list: List<BaseWidget> = listOf(TodayWidget(), TrainWidget(), QuickWidget(), WorkoutWidget(), WaterWidget(), WeightWidget())
        for (w in list) {
            val ids = mgr.getAppWidgetIds(ComponentName(ctx, w.javaClass))
            for (id in ids) w.push(ctx, mgr, id)
        }
    }

    fun pin(ctx: Context, kind: String): Boolean {
        if (Build.VERSION.SDK_INT < 26) return false
        val mgr = AppWidgetManager.getInstance(ctx)
        if (!mgr.isRequestPinAppWidgetSupported) return false
        val cls: Class<*> = when (kind) {
            "train" -> TrainWidget::class.java
            "quick" -> QuickWidget::class.java
            "workout" -> WorkoutWidget::class.java
            "water" -> WaterWidget::class.java
            "weight" -> WeightWidget::class.java
            else -> TodayWidget::class.java
        }
        return mgr.requestPinAppWidget(ComponentName(ctx, cls), null, null)
    }
}

object Fonts {
    private var tf: Typeface? = null
    fun get(ctx: Context): Typeface {
        val t = tf
        if (t != null) return t
        val n = try {
            Typeface.createFromAsset(ctx.assets, "cairo.ttf")
        } catch (e: Exception) {
            Typeface.DEFAULT_BOLD
        }
        tf = n
        return n
    }
}

class Pal(val dark: Boolean, val glass: Boolean = false, val op: Float = 1f, val gl: Float = 0.7f) {
    val bg1: Int = Color.parseColor(if (dark) "#2B2150" else "#FFFFFF")
    val bg2: Int = Color.parseColor(if (dark) "#0F0B1E" else "#EDE6FB")
    val tx: Int = Color.parseColor(if (dark) "#FFFFFF" else "#1B1236")
    val mut: Int = Color.parseColor(if (dark) "#B4AAD3" else "#6A5F8F")
    val track: Int = if (dark) Color.argb(40, 255, 255, 255) else Color.argb(36, 92, 60, 176)
    val line: Int = if (dark) Color.argb(46, 255, 255, 255) else Color.argb(40, 92, 60, 176)
    val pur: Int = Color.parseColor(if (dark) "#A57BFF" else "#7C3AED")
    val grn: Int = Color.parseColor(if (dark) "#5EF2A0" else "#16A864")
    val warn: Int = Color.parseColor("#FFB14A")
    val glowP: Int = if (dark) Color.argb(90, 124, 58, 237) else Color.argb(50, 124, 58, 237)
    val glowG: Int = if (dark) Color.argb(55, 94, 242, 160) else Color.argb(40, 22, 168, 100)
}

abstract class BaseWidget : AppWidgetProvider() {
    abstract val layoutId: Int
    abstract val route: String
    abstract fun draw(c: Canvas, w: Float, h: Float, pal: Pal, d: JSONObject, ctx: Context)
    open fun decorate(rv: RemoteViews, ctx: Context, pal: Pal, d: JSONObject) {}

    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        for (id in appWidgetIds) push(context, appWidgetManager, id)
    }

    override fun onAppWidgetOptionsChanged(context: Context, appWidgetManager: AppWidgetManager, appWidgetId: Int, newOptions: android.os.Bundle) {
        push(context, appWidgetManager, appWidgetId)
    }

    fun push(ctx: Context, mgr: AppWidgetManager, id: Int) {
        try {
            val o = mgr.getAppWidgetOptions(id)
            val port = ctx.resources.configuration.orientation != Configuration.ORIENTATION_LANDSCAPE
            var wd = (if (port) o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 180) else o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH, 180)).toFloat()
            var hd = (if (port) o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 110) else o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 110)).toFloat()
            if (wd < 60f) wd = 180f
            if (hd < 40f) hd = 110f
            val dens = ctx.resources.displayMetrics.density
            var sc = dens
            if (wd * sc > 720f) sc = 720f / wd
            if (hd * sc > 520f) sc = 520f / hd
            val bw = Math.max(1, (wd * sc).toInt())
            val bh = Math.max(1, (hd * sc).toInt())
            val d = WStore.load(ctx)
            val glassOn = d.optString("wTheme", "app") == "glass"
            val opv = d.optInt("wOp", if (glassOn) 55 else 100).coerceIn(15, 100) / 100f
            val glv = d.optInt("wGl", 100).coerceIn(0, 100) / 100f
            val pal = Pal(isDark(ctx, d), glassOn, opv, glv)
            val bmp = Bitmap.createBitmap(bw, bh, Bitmap.Config.ARGB_8888)
            val c = Canvas(bmp)
            c.scale(sc, sc)
            tsh = if (glassOn) (if (pal.dark) Color.argb(200, 0, 0, 0) else Color.argb(160, 255, 255, 255)) else 0
            card(c, wd, hd, pal)
            try { draw(c, wd, hd, pal, d, ctx) } finally { tsh = 0 }
            val rv = RemoteViews(ctx.packageName, layoutId)
            rv.setImageViewBitmap(R.id.img, bmp)
            rv.setOnClickPendingIntent(R.id.root, openIntent(ctx, route))
            decorate(rv, ctx, pal, d)
            mgr.updateAppWidget(id, rv)
        } catch (e: Exception) {
            // never crash the launcher host
        }
    }

    companion object {
        fun isDark(ctx: Context, d: JSONObject): Boolean {
            return when (d.optString("wTheme", "app")) {
                "dark" -> true
                "light" -> false
                "system" -> (ctx.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES
                else -> d.optBoolean("appDark", true)
            }
        }

        fun openIntent(ctx: Context, route: String): PendingIntent {
            val i = Intent(ctx, MainActivity::class.java)
            i.action = "gymawy.OPEN." + route
            i.putExtra("route", route)
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP)
            var f = PendingIntent.FLAG_UPDATE_CURRENT
            if (Build.VERSION.SDK_INT >= 23) f = f or PendingIntent.FLAG_IMMUTABLE
            return PendingIntent.getActivity(ctx, route.hashCode(), i, f)
        }

        fun ymd(c: Calendar): String =
            String.format(Locale.US, "%04d-%02d-%02d", c.get(Calendar.YEAR), c.get(Calendar.MONTH) + 1, c.get(Calendar.DAY_OF_MONTH))

        fun daySet(d: JSONObject): HashSet<String> {
            val s = HashSet<String>()
            val a = d.optJSONArray("days")
            if (a != null) for (i in 0 until a.length()) s.add(a.optString(i))
            return s
        }

        fun streak(days: Set<String>): Int {
            val c = Calendar.getInstance()
            if (!days.contains(ymd(c))) c.add(Calendar.DAY_OF_MONTH, -1)
            var n = 0
            while (days.contains(ymd(c)) && n < 400) {
                n++
                c.add(Calendar.DAY_OF_MONTH, -1)
            }
            return n
        }

        fun str(d: JSONObject, k: String, def: String): String {
            val s = d.optJSONObject("s")
            val v = if (s != null) s.optString(k, "") else ""
            return if (v.isEmpty()) def else v
        }

        /** soft text shadow, set only while drawing a Glass widget so text stays readable over any wallpaper */
        var tsh: Int = 0

        fun paint(col: Int, tf: Typeface? = null, size: Float = 0f, align: Paint.Align = Paint.Align.LEFT): Paint {
            val p = Paint(Paint.ANTI_ALIAS_FLAG)
            if (tsh != 0) p.setShadowLayer(3.4f, 0f, 1.2f, tsh)
            p.color = col
            if (tf != null) p.typeface = tf
            if (size > 0f) p.textSize = size
            p.textAlign = align
            return p
        }

        fun stroke(col: Int, sw: Float): Paint {
            val p = Paint(Paint.ANTI_ALIAS_FLAG)
            p.color = col
            p.style = Paint.Style.STROKE
            p.strokeWidth = sw
            p.strokeCap = Paint.Cap.ROUND
            return p
        }

        fun withA(col: Int, a: Int): Int = (col and 0x00FFFFFF) or (a.coerceIn(0, 255) shl 24)

        fun card(c: Canvas, w: Float, h: Float, pal: Pal) {
            val r = 22f
            val rect = RectF(0f, 0f, w, h)
            if (pal.glass) {
                glassCard(c, w, h, pal, r, rect)
                return
            }
            val o = pal.op
            val p = Paint(Paint.ANTI_ALIAS_FLAG)
            p.shader = LinearGradient(0f, 0f, w * 0.6f, h, withA(pal.bg1, (255 * o).toInt()), withA(pal.bg2, (255 * o).toInt()), Shader.TileMode.CLAMP)
            c.drawRoundRect(rect, r, r, p)
            val g1 = Paint(Paint.ANTI_ALIAS_FLAG)
            g1.shader = RadialGradient(w * 0.12f, 0f, w * 0.75f, withA(pal.glowP, (Color.alpha(pal.glowP) * o).toInt()), Color.TRANSPARENT, Shader.TileMode.CLAMP)
            c.drawRoundRect(rect, r, r, g1)
            val g2 = Paint(Paint.ANTI_ALIAS_FLAG)
            g2.shader = RadialGradient(w, h, w * 0.6f, withA(pal.glowG, (Color.alpha(pal.glowG) * o).toInt()), Color.TRANSPARENT, Shader.TileMode.CLAMP)
            c.drawRoundRect(rect, r, r, g2)
            c.drawRoundRect(RectF(0.5f, 0.5f, w - 0.5f, h - 0.5f), r, r, stroke(pal.line, 1f))
        }

        /** Liquid-glass look: translucent tint (pal.op), frosted sheen, specular blob and a bright refracting rim (pal.gl). */
        fun glassCard(c: Canvas, w: Float, h: Float, pal: Pal, r: Float, rect: RectF) {
            val o = pal.op
            val g = pal.gl
            val tint = if (pal.dark) Color.parseColor("#140E2A") else Color.parseColor("#FFFFFF")
            val body = Paint(Paint.ANTI_ALIAS_FLAG)
            body.shader = LinearGradient(0f, 0f, w * 0.6f, h, withA(tint, (255 * o * 0.95f).toInt()), withA(tint, (255 * o * 0.68f).toInt()), Shader.TileMode.CLAMP)
            c.drawRoundRect(rect, r, r, body)
            val cp = Paint(Paint.ANTI_ALIAS_FLAG)
            cp.shader = RadialGradient(w * 0.12f, 0f, w * 0.8f, withA(Color.parseColor("#7C3AED"), (95 * g).toInt()), Color.TRANSPARENT, Shader.TileMode.CLAMP)
            c.drawRoundRect(rect, r, r, cp)
            val cg = Paint(Paint.ANTI_ALIAS_FLAG)
            cg.shader = RadialGradient(w, h, w * 0.65f, withA(Color.parseColor("#22C55E"), (60 * g).toInt()), Color.TRANSPARENT, Shader.TileMode.CLAMP)
            c.drawRoundRect(rect, r, r, cg)
            val sheen = Paint(Paint.ANTI_ALIAS_FLAG)
            sheen.shader = LinearGradient(0f, 0f, 0f, h * 0.55f, withA(Color.WHITE, ((if (pal.dark) 46 else 90) * g).toInt()), Color.TRANSPARENT, Shader.TileMode.CLAMP)
            c.drawRoundRect(rect, r, r, sheen)
            val spec = Paint(Paint.ANTI_ALIAS_FLAG)
            spec.shader = RadialGradient(w * 0.18f, h * 0.06f, w * 0.5f, withA(Color.WHITE, (70 * g).toInt()), Color.TRANSPARENT, Shader.TileMode.CLAMP)
            c.drawRoundRect(rect, r, r, spec)
            val rim = Paint(Paint.ANTI_ALIAS_FLAG)
            rim.style = Paint.Style.STROKE
            rim.strokeWidth = 1.1f
            rim.shader = LinearGradient(0f, 0f, w, h, intArrayOf(withA(Color.WHITE, (120 * g + 36).toInt()), withA(Color.WHITE, (22 * g + 22).toInt()), withA(Color.WHITE, (80 * g + 28).toInt())), floatArrayOf(0f, 0.5f, 1f), Shader.TileMode.CLAMP)
            c.drawRoundRect(RectF(0.6f, 0.6f, w - 0.6f, h - 0.6f), r, r, rim)
            if (!pal.dark) c.drawRoundRect(RectF(0.2f, 0.2f, w - 0.2f, h - 0.2f), r, r, stroke(pal.line, 0.6f))
        }

        fun ring(c: Canvas, cx: Float, cy: Float, r: Float, sw: Float, frac: Float, pal: Pal) {
            val rect = RectF(cx - r, cy - r, cx + r, cy + r)
            c.drawArc(rect, 0f, 360f, false, stroke(pal.track, sw))
            val f = Math.min(frac, 1f)
            if (f <= 0.004f) return
            val a = stroke(pal.pur, sw)
            if (frac > 1.0f) {
                a.color = pal.warn
            } else {
                a.shader = SweepGradient(cx, cy, intArrayOf(pal.pur, pal.grn, pal.grn), floatArrayOf(0f, f, 1f))
            }
            c.save()
            c.rotate(-90f, cx, cy)
            c.drawArc(rect, 0f, f * 360f, false, a)
            c.restore()
        }

        fun bar(c: Canvas, x0: Float, x1: Float, y: Float, hgt: Float, frac: Float, col: Int, pal: Pal, rtl: Boolean) {
            val t = Paint(Paint.ANTI_ALIAS_FLAG)
            t.color = pal.track
            c.drawRoundRect(RectF(x0, y, x1, y + hgt), hgt / 2, hgt / 2, t)
            val f = Math.max(0f, Math.min(frac, 1f))
            if (f <= 0.01f) return
            val p = Paint(Paint.ANTI_ALIAS_FLAG)
            p.color = col
            val len = (x1 - x0) * f
            val r = if (rtl) RectF(x1 - len, y, x1, y + hgt) else RectF(x0, y, x0 + len, y + hgt)
            c.drawRoundRect(r, hgt / 2, hgt / 2, p)
        }
    }
}

class TodayWidget : BaseWidget() {
    override val layoutId: Int = R.layout.widget_simple
    override val route: String = "food"

    override fun draw(c: Canvas, w: Float, h: Float, pal: Pal, d: JSONObject, ctx: Context) {
        val tf = Fonts.get(ctx)
        val ar = d.optString("lang", "ar") == "ar"
        val same = d.optString("foodDay", "") == ymd(Calendar.getInstance())
        val k = if (same) d.optDouble("kcal", 0.0) else 0.0
        val p = if (same) d.optDouble("p", 0.0) else 0.0
        val cb = if (same) d.optDouble("c", 0.0) else 0.0
        val f = if (same) d.optDouble("f", 0.0) else 0.0
        val gk = Math.max(1.0, d.optDouble("gk", 2000.0))
        val gp = Math.max(1.0, d.optDouble("gp", 120.0))
        val gc = Math.max(1.0, d.optDouble("gc", 250.0))
        val gf = Math.max(1.0, d.optDouble("gf", 60.0))
        val wide = w >= 230f
        val pad = 14f
        val r: Float
        val cx: Float
        val cy = h / 2f
        if (wide) {
            r = Math.min(h / 2f - 18f, 60f)
            cx = pad + 8f + r
        } else {
            r = Math.min(Math.min(w, h) / 2f - 18f, 62f)
            cx = w / 2f
        }
        val sw = Math.max(7f, r * 0.17f)
        ring(c, cx, cy, r, sw, (k / gk).toFloat(), pal)
        val num = Math.round(k).toString()
        c.drawText(num, cx, cy + r * 0.12f, paint(pal.tx, tf, r * 0.58f, Paint.Align.CENTER))
        val left = Math.round(gk - k).toInt()
        val sub = if (left >= 0) (str(d, "left", "متبقي") + " " + left) else ("+" + (-left))
        c.drawText(sub, cx, cy + r * 0.5f, paint(if (left >= 0) pal.mut else pal.warn, tf, Math.max(9f, r * 0.2f), Paint.Align.CENTER))
        c.drawText(str(d, "kcal", "سعرة"), cx, cy - r * 0.42f, paint(pal.mut, tf, Math.max(9f, r * 0.19f), Paint.Align.CENTER))
        if (!wide) return
        val x0 = cx + r + 22f
        val x1 = w - pad - 4f
        val rowH = (h - 2 * pad) / 3f
        val names = arrayOf(str(d, "protein", "بروتين"), str(d, "carbs", "كارب"), str(d, "fat", "دهون"))
        val vals = doubleArrayOf(p, cb, f)
        val goals = doubleArrayOf(gp, gc, gf)
        val cols = intArrayOf(pal.grn, pal.pur, pal.warn)
        for (i in 0..2) {
            val top = pad + rowH * i
            val base = top + rowH * 0.48f
            val lab = names[i]
            val v = Math.round(vals[i]).toString() + "/" + Math.round(goals[i]).toInt() + "g"
            if (ar) {
                c.drawText(lab, x1, base, paint(pal.tx, tf, 13f, Paint.Align.RIGHT))
                c.drawText(v, x0, base, paint(pal.mut, tf, 11.5f, Paint.Align.LEFT))
            } else {
                c.drawText(lab, x0, base, paint(pal.tx, tf, 13f, Paint.Align.LEFT))
                c.drawText(v, x1, base, paint(pal.mut, tf, 11.5f, Paint.Align.RIGHT))
            }
            bar(c, x0, x1, base + 6f, 6f, (vals[i] / goals[i]).toFloat(), cols[i], pal, ar)
        }
    }
}

class TrainWidget : BaseWidget() {
    override val layoutId: Int = R.layout.widget_train
    override val route: String = "train"

    private fun timerLeft(d: JSONObject): Long {
        val end = d.optLong("timerEnd", 0L)
        val left = end - System.currentTimeMillis()
        return if (left > 1000L && Build.VERSION.SDK_INT >= 24) left else 0L
    }

    override fun draw(c: Canvas, w: Float, h: Float, pal: Pal, d: JSONObject, ctx: Context) {
        val tf = Fonts.get(ctx)
        val ar = d.optString("lang", "ar") == "ar"
        val days = daySet(d)
        val st = streak(days)
        val timerOn = timerLeft(d) > 0L
        val bottomRes = if (timerOn) 40f else 0f
        val ph = h - bottomRes
        val pad = 14f
        val dayLetters = d.optJSONArray("dl")
        // streak block
        val tight = ph < 140f
        val bigSz = if (tight) 30f else 40f
        val bx = if (ar) w - pad else pad
        val al = if (ar) Paint.Align.RIGHT else Paint.Align.LEFT
        c.drawText(st.toString(), bx + (if (ar) -26f else 26f), pad + bigSz * 0.82f, paint(pal.tx, tf, bigSz, al))
        c.drawText("🔥", bx + (if (ar) 0f else 0f), pad + bigSz * 0.78f, paint(pal.tx, tf, bigSz * 0.62f, al))
        c.drawText(str(d, "streak", "أيام ورا بعض"), bx, pad + bigSz + 16f, paint(pal.mut, tf, 11.5f, al))
        // plan pill
        val activeName = d.optString("active", "")
        val nextName = d.optString("next", "")
        val label = if (activeName.isNotEmpty()) (str(d, "activeL", "جارٍ") + ": " + activeName)
        else if (nextName.isNotEmpty()) (str(d, "start", "ابدأ") + ": " + nextName)
        else str(d, "startEmpty", "ابدأ تمرين")
        val pp = paint(Color.WHITE, tf, 12.5f, Paint.Align.CENTER)
        var pw = pp.measureText(label) + 26f
        val maxW = w * 0.52f
        var txt = label
        if (pw > maxW) {
            while (txt.length > 4 && pp.measureText(txt + "…") + 26f > maxW) txt = txt.substring(0, txt.length - 1)
            txt += "…"
            pw = pp.measureText(txt) + 26f
        }
        val ph2 = 28f
        val px1 = if (ar) pad else w - pad - pw
        val prect = RectF(px1, pad + 2f, px1 + pw, pad + 2f + ph2)
        val bp = Paint(Paint.ANTI_ALIAS_FLAG)
        bp.shader = LinearGradient(prect.left, prect.top, prect.right, prect.bottom, Color.parseColor("#7C3AED"), Color.parseColor(if (activeName.isNotEmpty()) "#16A864" else "#A855F7"), Shader.TileMode.CLAMP)
        c.drawRoundRect(prect, ph2 / 2, ph2 / 2, bp)
        c.drawText(txt, prect.centerX(), prect.centerY() + 4.5f, pp)
        // week dots
        val cal = Calendar.getInstance()
        val todayKey = ymd(cal)
        val off = (cal.get(Calendar.DAY_OF_WEEK) - Calendar.SATURDAY + 7) % 7
        cal.add(Calendar.DAY_OF_MONTH, -off)
        val area0 = pad + 8f
        val area1 = w - pad - 8f
        val cell = (area1 - area0) / 7f
        val showLetters = !tight && dayLetters != null
        val rad = Math.min(11f, cell * 0.36f)
        val cyDot = ph - pad - (if (showLetters) 22f else 8f) - rad + 6f
        var week = 0
        for (i in 0..6) {
            val key = ymd(cal)
            val done = days.contains(key)
            if (done) week++
            val isToday = key == todayKey
            val idx = if (ar) 6 - i else i
            val x = area0 + cell * idx + cell / 2f
            if (done) {
                val fp = Paint(Paint.ANTI_ALIAS_FLAG)
                fp.shader = LinearGradient(x - rad, cyDot - rad, x + rad, cyDot + rad, pal.pur, pal.grn, Shader.TileMode.CLAMP)
                c.drawCircle(x, cyDot, rad, fp)
                val ck = stroke(Color.parseColor("#0B0814"), 2.2f)
                c.drawLine(x - rad * 0.38f, cyDot + 0.5f, x - rad * 0.08f, cyDot + rad * 0.32f, ck)
                c.drawLine(x - rad * 0.08f, cyDot + rad * 0.32f, x + rad * 0.42f, cyDot - rad * 0.3f, ck)
            } else {
                val tp = Paint(Paint.ANTI_ALIAS_FLAG)
                tp.color = pal.track
                c.drawCircle(x, cyDot, rad, tp)
            }
            if (isToday) c.drawCircle(x, cyDot, rad + 3.5f, stroke(pal.grn, 1.6f))
            if (showLetters && dayLetters != null) {
                c.drawText(dayLetters.optString(i, ""), x, cyDot + rad + 15f, paint(if (isToday) pal.tx else pal.mut, tf, 10.5f, Paint.Align.CENTER))
            }
            cal.add(Calendar.DAY_OF_MONTH, 1)
        }
        val wk = str(d, "week", "الأسبوع ده") + " " + week + "/7"
        val wx = if (ar) pad else w - pad
        c.drawText(wk, wx, pad + bigSz + 16f, paint(pal.mut, tf, 11.5f, if (ar) Paint.Align.LEFT else Paint.Align.RIGHT))
        if (timerOn) {
            val tp = Paint(Paint.ANTI_ALIAS_FLAG)
            tp.color = if (pal.dark) Color.argb(60, 94, 242, 160) else Color.argb(50, 22, 168, 100)
            val tr = RectF(w / 2f - 84f, h - 40f, w / 2f + 84f, h - 8f)
            c.drawRoundRect(tr, 16f, 16f, tp)
            c.drawRoundRect(tr, 16f, 16f, stroke(pal.grn, 1f))
        }
    }

    override fun decorate(rv: RemoteViews, ctx: Context, pal: Pal, d: JSONObject) {
        val left = timerLeft(d)
        if (left > 0L) {
            rv.setViewVisibility(R.id.strip, View.VISIBLE)
            rv.setChronometer(R.id.chrono, SystemClock.elapsedRealtime() + left, null, true)
            if (Build.VERSION.SDK_INT >= 24) rv.setChronometerCountDown(R.id.chrono, true)
            rv.setTextColor(R.id.chrono, pal.grn)
            rv.setTextColor(R.id.tlabel, pal.mut)
            rv.setTextViewText(R.id.tlabel, str(d, "rest", "راحة"))
        } else {
            rv.setViewVisibility(R.id.strip, View.GONE)
        }
    }
}

class QuickWidget : BaseWidget() {
    override val layoutId: Int = R.layout.widget_quick
    override val route: String = "home"

    override fun draw(c: Canvas, w: Float, h: Float, pal: Pal, d: JSONObject, ctx: Context) {
        val tf = Fonts.get(ctx)
        val ar = d.optString("lang", "ar") == "ar"
        val labels = arrayOf(str(d, "workout", "تمرين"), str(d, "food", "أكل"), str(d, "timer", "تايمر"), str(d, "progress", "تقدمي"))
        val cell = w / 4f
        val showLabel = h >= 66f
        val iconCy = if (showLabel) h * 0.42f else h / 2f
        val tile = Math.min(Math.min(cell - 14f, h - (if (showLabel) 34f else 18f)), 46f)
        for (i in 0..3) {
            val idx = if (ar) 3 - i else i
            val cx = cell * idx + cell / 2f
            val tp = Paint(Paint.ANTI_ALIAS_FLAG)
            tp.shader = LinearGradient(cx - tile / 2, iconCy - tile / 2, cx + tile / 2, iconCy + tile / 2,
                if (pal.dark) Color.argb(70, 124, 58, 237) else Color.argb(48, 124, 58, 237),
                if (pal.dark) Color.argb(50, 94, 242, 160) else Color.argb(40, 22, 168, 100), Shader.TileMode.CLAMP)
            c.drawRoundRect(RectF(cx - tile / 2, iconCy - tile / 2, cx + tile / 2, iconCy + tile / 2), tile * 0.32f, tile * 0.32f, tp)
            val s = tile / 46f
            val ic = stroke(pal.grn, 2.4f * s + 0.4f)
            val fp = Paint(Paint.ANTI_ALIAS_FLAG)
            fp.color = pal.grn
            when (i) {
                0 -> {
                    c.drawLine(cx - 11f * s, iconCy, cx + 11f * s, iconCy, ic)
                    c.drawRoundRect(RectF(cx - 14f * s, iconCy - 8f * s, cx - 9f * s, iconCy + 8f * s), 2f, 2f, fp)
                    c.drawRoundRect(RectF(cx + 9f * s, iconCy - 8f * s, cx + 14f * s, iconCy + 8f * s), 2f, 2f, fp)
                    c.drawRoundRect(RectF(cx - 18f * s, iconCy - 4.5f * s, cx - 14f * s, iconCy + 4.5f * s), 2f, 2f, fp)
                    c.drawRoundRect(RectF(cx + 14f * s, iconCy - 4.5f * s, cx + 18f * s, iconCy + 4.5f * s), 2f, 2f, fp)
                }
                1 -> {
                    c.drawCircle(cx, iconCy + 3f * s, 10f * s, ic)
                    c.drawLine(cx, iconCy - 7f * s, cx + 2f * s, iconCy - 13f * s, ic)
                    c.drawArc(RectF(cx + 1f * s, iconCy - 15f * s, cx + 9f * s, iconCy - 8f * s), 90f, 180f, false, ic)
                }
                2 -> {
                    c.drawCircle(cx, iconCy + 2f * s, 11f * s, ic)
                    c.drawLine(cx, iconCy + 2f * s, cx, iconCy - 5f * s, ic)
                    c.drawLine(cx, iconCy + 2f * s, cx + 5f * s, iconCy + 5f * s, ic)
                    c.drawLine(cx - 3f * s, iconCy - 13f * s, cx + 3f * s, iconCy - 13f * s, ic)
                }
                else -> {
                    c.drawRoundRect(RectF(cx - 13f * s, iconCy + 1f * s, cx - 8f * s, iconCy + 11f * s), 1.5f, 1.5f, fp)
                    c.drawRoundRect(RectF(cx - 2.5f * s, iconCy - 5f * s, cx + 2.5f * s, iconCy + 11f * s), 1.5f, 1.5f, fp)
                    c.drawRoundRect(RectF(cx + 8f * s, iconCy - 12f * s, cx + 13f * s, iconCy + 11f * s), 1.5f, 1.5f, fp)
                }
            }
            if (showLabel) c.drawText(labels[i], cx, h - 13f, paint(pal.tx, tf, 11.5f, Paint.Align.CENTER))
        }
    }

    override fun decorate(rv: RemoteViews, ctx: Context, pal: Pal, d: JSONObject) {
        val ar = d.optString("lang", "ar") == "ar"
        val routes = arrayOf("train", "food", "timer", "prog")
        val ids = intArrayOf(R.id.q1, R.id.q2, R.id.q3, R.id.q4)
        for (i in 0..3) {
            val idx = if (ar) 3 - i else i
            rv.setOnClickPendingIntent(ids[idx], openIntent(ctx, routes[i]))
        }
    }
}
