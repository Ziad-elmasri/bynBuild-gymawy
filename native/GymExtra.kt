package com.gymawy.gymawy

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import android.graphics.Shader
import android.graphics.SweepGradient
import android.os.Build
import android.widget.RemoteViews
import org.json.JSONObject
import java.util.Calendar

object WWater {
    private fun prefs(ctx: Context) = ctx.getSharedPreferences("gymawy_water", Context.MODE_PRIVATE)

    fun load(ctx: Context): JSONObject {
        return try {
            JSONObject(prefs(ctx).getString("m", "{}") ?: "{}")
        } catch (e: Exception) {
            JSONObject()
        }
    }

    fun add(ctx: Context, ml: Int) {
        val day = BaseWidget.ymd(Calendar.getInstance())
        val o = load(ctx)
        o.put(day, o.optInt(day, 0) + ml)
        prefs(ctx).edit().putString("m", o.toString()).apply()
    }

    fun take(ctx: Context): String {
        val s = prefs(ctx).getString("m", "{}") ?: "{}"
        prefs(ctx).edit().remove("m").apply()
        return s
    }

    fun today(ctx: Context, d: JSONObject): Int {
        val day = BaseWidget.ymd(Calendar.getInstance())
        val base = if (d.optString("foodDay", "") == day) d.optInt("water", 0) else 0
        return Math.max(0, base + load(ctx).optInt(day, 0))
    }
}

class WaterWidget : BaseWidget() {
    override val layoutId: Int = R.layout.widget_water
    override val route: String = "food"

    override fun onReceive(context: Context, intent: Intent) {
        val a = intent.action ?: ""
        if (a == "gymawy.WA.add") {
            try {
                WWater.add(context, intent.getIntExtra("ml", 0))
            } catch (e: Exception) {
            }
            val mgr = AppWidgetManager.getInstance(context)
            for (id in mgr.getAppWidgetIds(ComponentName(context, WaterWidget::class.java))) push(context, mgr, id)
            return
        }
        super.onReceive(context, intent)
    }

    private fun addIntent(ctx: Context, ml: Int): PendingIntent {
        val i = Intent(ctx, WaterWidget::class.java)
        i.action = "gymawy.WA.add"
        i.putExtra("ml", ml)
        var f = PendingIntent.FLAG_UPDATE_CURRENT
        if (Build.VERSION.SDK_INT >= 23) f = f or PendingIntent.FLAG_IMMUTABLE
        return PendingIntent.getBroadcast(ctx, 9000 + ml, i, f)
    }

    private fun step(d: JSONObject): Int = Math.max(10, d.optInt("ws", 250))

    override fun decorate(rv: RemoteViews, ctx: Context, pal: Pal, d: JSONObject) {
        rv.setOnClickPendingIntent(R.id.wtop, openIntent(ctx, "food"))
        rv.setOnClickPendingIntent(R.id.wmin, addIntent(ctx, -step(d)))
        rv.setOnClickPendingIntent(R.id.wplus, addIntent(ctx, step(d)))
    }

    override fun draw(c: Canvas, w: Float, h: Float, pal: Pal, d: JSONObject, ctx: Context) {
        val tf = Fonts.get(ctx)
        val ml = WWater.today(ctx, d)
        val goal = Math.max(500, d.optInt("gw", 2500))
        val frac = ml.toFloat() / goal
        val topH = h * 0.62f
        val r = Math.max(14f, Math.min(Math.min(w / 2f - 22f, topH / 2f - 8f), 54f))
        val cx = w / 2f
        val cy = topH / 2f + 6f
        val sw = Math.max(7f, r * 0.2f)
        val rect = RectF(cx - r, cy - r, cx + r, cy + r)
        c.drawArc(rect, 0f, 360f, false, stroke(pal.track, sw))
        val f = Math.min(frac, 1f)
        if (f > 0.004f) {
            val a = stroke(pal.pur, sw)
            a.shader = SweepGradient(cx, cy, intArrayOf(Color.parseColor("#38BDF8"), pal.grn, pal.grn), floatArrayOf(0f, f, 1f))
            c.save()
            c.rotate(-90f, cx, cy)
            c.drawArc(rect, 0f, f * 360f, false, a)
            c.restore()
        }
        val litres = String.format(java.util.Locale.US, "%.2f", ml / 1000f).trimEnd('0').trimEnd('.')
        c.drawText(litres, cx, cy + r * 0.14f, paint(pal.tx, tf, r * 0.56f, Paint.Align.CENTER))
        c.drawText(str(d, "water", "الميّة") + " " + "💧", cx, cy - r * 0.42f, paint(pal.mut, tf, Math.max(9f, r * 0.2f), Paint.Align.CENTER))
        c.drawText(ml.toString() + "/" + goal + " " + str(d, "ml", "مل"), cx, cy + r * 0.56f, paint(pal.mut, tf, Math.max(9f, r * 0.18f), Paint.Align.CENTER))
        val by = h * 0.68f
        val bh = h * 0.26f
        val left = RectF(10f, by, w / 2f - 4f, by + bh)
        val right = RectF(w / 2f + 4f, by, w - 10f, by + bh)
        val tp = Paint(Paint.ANTI_ALIAS_FLAG)
        tp.color = pal.track
        c.drawRoundRect(left, bh / 2, bh / 2, tp)
        c.drawText("−" + step(d), left.centerX(), left.centerY() + 5f, paint(pal.tx, tf, 13f, Paint.Align.CENTER))
        val gp = Paint(Paint.ANTI_ALIAS_FLAG)
        gp.shader = LinearGradient(right.left, right.top, right.right, right.bottom, Color.parseColor("#0EA5E9"), Color.parseColor("#16A864"), Shader.TileMode.CLAMP)
        c.drawRoundRect(right, bh / 2, bh / 2, gp)
        c.drawText("+" + step(d), right.centerX(), right.centerY() + 5f, paint(Color.WHITE, tf, 13.5f, Paint.Align.CENTER))
    }
}

class WeightWidget : BaseWidget() {
    override val layoutId: Int = R.layout.widget_simple
    override val route: String = "prog"

    override fun draw(c: Canvas, w: Float, h: Float, pal: Pal, d: JSONObject, ctx: Context) {
        val tf = Fonts.get(ctx)
        val ar = d.optString("lang", "ar") == "ar"
        val pad = 14f
        val edge = if (ar) w - pad else pad
        val al = if (ar) Paint.Align.RIGHT else Paint.Align.LEFT
        val arr = d.optJSONArray("wt")
        val n = if (arr != null) arr.length() else 0
        c.drawText(str(d, "weight", "وزني"), edge, pad + 12f, paint(pal.mut, tf, 12f, al))
        if (n == 0 || arr == null) {
            c.drawText(str(d, "noWeight", "سجّل وزنك من التقدم"), w / 2f, h / 2f + 6f, paint(pal.mut, tf, 12.5f, Paint.Align.CENTER))
            return
        }
        val ws = DoubleArray(n)
        for (i in 0 until n) ws[i] = arr.getJSONObject(i).optDouble("w", 0.0)
        val last = ws[n - 1]
        val big = Math.min(36f, h * 0.26f)
        val txt = String.format(java.util.Locale.US, "%.1f", last).trimEnd('0').trimEnd('.')
        c.drawText(txt, edge, pad + 14f + big, paint(pal.tx, tf, big, al))
        val bw = paint(pal.tx, tf, big, al).measureText(txt)
        c.drawText(str(d, "kgS", "كجم"), if (ar) edge - bw - 6f else edge + bw + 6f, pad + 14f + big, paint(pal.mut, tf, 12f, al))
        if (n >= 2) {
            val dl = last - ws[n - 2]
            val sign = if (dl > 0.049) "▲ +" else if (dl < -0.049) "▼ " else "• "
            val ds = sign + String.format(java.util.Locale.US, "%.1f", dl).replace("-", "")
            val oal = if (ar) Paint.Align.LEFT else Paint.Align.RIGHT
            c.drawText(ds, if (ar) pad else w - pad, pad + 14f + big, paint(if (dl <= 0.049) pal.grn else pal.warn, tf, 13f, oal))
        }
        if (n < 2) return
        var mn = ws[0]
        var mx = ws[0]
        for (v in ws) {
            if (v < mn) mn = v
            if (v > mx) mx = v
        }
        if (mx - mn < 0.5) {
            mx += 0.5
            mn -= 0.5
        }
        val top = pad + 14f + big + 14f
        val bot = h - pad
        if (bot - top < 20f) return
        val x0 = pad
        val x1 = w - pad
        val path = Path()
        val fill = Path()
        for (i in 0 until n) {
            val xr = x0 + (x1 - x0) * i / (n - 1)
            val x = if (ar) x1 - (xr - x0) else xr
            val y = (bot - (bot - top) * ((ws[i] - mn) / (mx - mn))).toFloat()
            if (i == 0) {
                path.moveTo(x, y)
                fill.moveTo(x, bot)
                fill.lineTo(x, y)
            } else {
                path.lineTo(x, y)
                fill.lineTo(x, y)
            }
        }
        val lastX = if (ar) x0 else x1
        val firstX = if (ar) x1 else x0
        fill.lineTo(lastX, bot)
        fill.lineTo(firstX, bot)
        fill.close()
        val fp = Paint(Paint.ANTI_ALIAS_FLAG)
        fp.shader = LinearGradient(0f, top, 0f, bot, if (pal.dark) Color.argb(90, 165, 123, 255) else Color.argb(70, 124, 58, 237), Color.TRANSPARENT, Shader.TileMode.CLAMP)
        c.drawPath(fill, fp)
        val lp = stroke(pal.pur, 2.6f)
        lp.style = Paint.Style.STROKE
        lp.strokeJoin = Paint.Join.ROUND
        lp.shader = LinearGradient(x0, 0f, x1, 0f, if (ar) pal.grn else pal.pur, if (ar) pal.pur else pal.grn, Shader.TileMode.CLAMP)
        c.drawPath(path, lp)
        val ly = (bot - (bot - top) * ((ws[n - 1] - mn) / (mx - mn))).toFloat()
        val dp = Paint(Paint.ANTI_ALIAS_FLAG)
        dp.color = pal.grn
        c.drawCircle(lastX, ly, 4.5f, dp)
        c.drawCircle(lastX, ly, 7.5f, stroke(pal.grn, 1.2f))
    }
}
