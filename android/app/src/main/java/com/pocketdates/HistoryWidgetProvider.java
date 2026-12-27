package com.pocketdates;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Random;

public class HistoryWidgetProvider extends AppWidgetProvider {

    private static final String PREFS = "widget_prefs";
    private static final String KEY_INDEX = "current_index";
    private static final String KEY_WEIGHTS = "weights";

    public static final String ACTION_NEXT = "com.pocketdates.WIDGET_NEXT";
    public static final String ACTION_PREV = "com.pocketdates.WIDGET_PREV";
    public static final String ACTION_KNOWN = "com.pocketdates.WIDGET_KNOWN";
    public static final String ACTION_UNKNOWN = "com.pocketdates.WIDGET_UNKNOWN";

    private static List<String[]> loadDates(Context context) {
        List<String[]> list = new ArrayList<>();
        BufferedReader br = null;
        try {
            br = new BufferedReader(new InputStreamReader(context.getAssets().open("dates.txt")));
            String line;
            while ((line = br.readLine()) != null) {
                String[] parts = line.split("\\|", 2);
                if (parts.length == 2) list.add(new String[]{parts[0], parts[1]});
            }
        } catch (Exception e) {
        } finally {
            if (br != null) {
                try { br.close(); } catch (Exception ignored) {}
            }
        }
        return list;
    }

    private static float[] loadWeights(SharedPreferences prefs, int total) {
        String s = prefs.getString(KEY_WEIGHTS, null);
        if (s != null) {
            String[] parts = s.split(",");
            if (parts.length == total) {
                float[] w = new float[total];
                try {
                    for (int i = 0; i < total; i++) w[i] = Float.parseFloat(parts[i]);
                    return w;
                } catch (Exception ignored) {}
            }
        }
        float[] w = new float[total];
        Arrays.fill(w, 100f);
        return w;
    }

    private static void saveWeights(SharedPreferences prefs, float[] weights) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < weights.length; i++) {
            if (i > 0) sb.append(",");
            sb.append(weights[i]);
        }
        prefs.edit().putString(KEY_WEIGHTS, sb.toString()).apply();
    }

    private static int pickWeighted(int total, float[] weights, int excludeIndex) {
        if (total <= 0) return 0;
        Random rnd = new Random();
        for (int attempt = 0; attempt < 6; attempt++) {
            float sum = 0f;
            for (float w : weights) sum += w;
            if (sum <= 0f) return rnd.nextInt(total);
            float r = rnd.nextFloat() * sum;
            for (int i = 0; i < total; i++) {
                r -= weights[i];
                if (r <= 0f) {
                    if (i == excludeIndex && total > 1) break;
                    return i;
                }
            }
        }
        int idx = rnd.nextInt(total);
        if (total > 1 && idx == excludeIndex) idx = (idx + 1) % total;
        return idx;
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateWidget(context, appWidgetManager, appWidgetId);
        }
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        String action = intent.getAction();
        if (action == null) return;

        List<String[]> dates = loadDates(context);
        if (dates.isEmpty()) return;
        int total = dates.size();

        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        float[] weights = loadWeights(prefs, total);
        int idx = prefs.getInt(KEY_INDEX, -1);
        if (idx < 0 || idx >= total) idx = pickWeighted(total, weights, -1);

        if (ACTION_NEXT.equals(action) || ACTION_PREV.equals(action)) {
            idx = pickWeighted(total, weights, idx);
        } else if (ACTION_KNOWN.equals(action)) {
            weights[idx] = Math.max(5f, weights[idx] * 0.5f);
            idx = pickWeighted(total, weights, idx);
        } else if (ACTION_UNKNOWN.equals(action)) {
            weights[idx] = Math.min(1600f, weights[idx] * 2f);
            idx = pickWeighted(total, weights, idx);
        }

        prefs.edit().putInt(KEY_INDEX, idx).apply();
        saveWeights(prefs, weights);

        AppWidgetManager mgr = AppWidgetManager.getInstance(context);
        ComponentName cn = new ComponentName(context, HistoryWidgetProvider.class);
        int[] ids = mgr.getAppWidgetIds(cn);
        for (int id : ids) {
            updateWidget(context, mgr, id);
        }
    }

    private void updateWidget(Context context, AppWidgetManager mgr, int widgetId) {
        List<String[]> dates = loadDates(context);
        if (dates.isEmpty()) return;
        int total = dates.size();

        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        float[] weights = loadWeights(prefs, total);
        int idx = prefs.getInt(KEY_INDEX, -1);
        if (idx < 0 || idx >= total) {
            idx = pickWeighted(total, weights, -1);
            prefs.edit().putInt(KEY_INDEX, idx).apply();
        }

        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_layout);
        views.setTextViewText(R.id.widget_year, dates.get(idx)[0]);
        views.setTextViewText(R.id.widget_event, dates.get(idx)[1]);
        views.setOnClickPendingIntent(R.id.widget_prev, makeIntent(context, ACTION_PREV, 1));
        views.setOnClickPendingIntent(R.id.widget_next, makeIntent(context, ACTION_NEXT, 2));
        views.setOnClickPendingIntent(R.id.widget_known, makeIntent(context, ACTION_KNOWN, 3));
        views.setOnClickPendingIntent(R.id.widget_unknown, makeIntent(context, ACTION_UNKNOWN, 4));

        mgr.updateAppWidget(widgetId, views);
    }

    private PendingIntent makeIntent(Context context, String action, int requestCode) {
        Intent i = new Intent(context, HistoryWidgetProvider.class);
        i.setAction(action);
        return PendingIntent.getBroadcast(
            context,
            requestCode,
            i,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
    }
}
