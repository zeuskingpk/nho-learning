package vn.nho.study;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;

public class StudyWidget extends AppWidgetProvider {
    static void refresh(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        ComponentName widget = new ComponentName(context, StudyWidget.class);
        new StudyWidget().onUpdate(context, manager, manager.getAppWidgetIds(widget));
    }

    @Override public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        RemoteViews view = new RemoteViews(context.getPackageName(), R.layout.study_widget);
        boolean studied = FlashWidget.today().equals(context.getSharedPreferences("nho", 0).getString("flameDay",""));
        view.setImageViewResource(R.id.goal_flame, studied ? R.drawable.dom_awake : R.drawable.dom_rest);
        view.setTextViewText(R.id.summary, context.getSharedPreferences("nho", 0)
            .getString("summary", "Mở Nhớ để cập nhật mục tiêu"));
        PendingIntent launch = PendingIntent.getActivity(context, 0,
            new Intent(context, MainActivity.class), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        view.setOnClickPendingIntent(R.id.widget_container, launch);
        for (int id : ids) manager.updateAppWidget(id, view);
    }
}
