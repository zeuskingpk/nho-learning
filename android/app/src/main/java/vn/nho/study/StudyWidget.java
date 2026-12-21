package vn.nho.study;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONObject;

// Keep the provider component so existing widgets update in place.
public class StudyWidget extends AppWidgetProvider {
    private static final String TICK="vn.nho.study.NEXT_CLASS";
    static void refresh(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        ComponentName widget = new ComponentName(context, StudyWidget.class);
        new StudyWidget().onUpdate(context, manager, manager.getAppWidgetIds(widget));
    }
    private static void schedule(Context c,long at){
        AlarmManager alarms=(AlarmManager)c.getSystemService(Context.ALARM_SERVICE);
        if(alarms==null)return;
        PendingIntent tick=PendingIntent.getBroadcast(c,71,new Intent(c,StudyWidget.class)
                .setAction(TICK),PendingIntent.FLAG_IMMUTABLE);
        if(at==0)alarms.cancel(tick);
        else alarms.set(AlarmManager.RTC,at,tick);
    }
    @Override public void onDisabled(Context c){schedule(c,0);}
    @Override public void onReceive(Context c,Intent intent){
        String action=intent.getAction();
        if(TICK.equals(action)||Intent.ACTION_MY_PACKAGE_REPLACED.equals(action))refresh(c);
        else super.onReceive(c,intent);
    }
    @Override public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        if(ids.length==0)return;
        long now=System.currentTimeMillis();
        JSONArray slots=FlashWidget.parse(context.getSharedPreferences("nho",0).getString("widgetSchedule","[]"));
        NextClass next=null;
        for(int i=0;i<slots.length();i++){
            JSONObject s=slots.optJSONObject(i);
            if(s==null || s.optLong("start")<=0 || s.optInt("minutes")<=0)continue;
            next=NextClass.choose(next,new NextClass(s.optString("subject"),s.optLong("start"),s.optInt("minutes")),now);
        }
        RemoteViews view = new RemoteViews(context.getPackageName(), R.layout.study_widget);
        view.setTextViewText(R.id.class_when,next==null?"Lịch học gần nhất":next.label(now));
        view.setTextViewText(R.id.class_subject,next==null?"Chưa có buổi học":next.subject);
        view.setTextViewText(R.id.summary,next==null?"Mở Nhớ → Lịch tuần":next.detail());
        PendingIntent launch = PendingIntent.getActivity(context, 0,
            new Intent(context, MainActivity.class), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        view.setOnClickPendingIntent(R.id.widget_container, launch);
        for (int id : ids) manager.updateAppWidget(id, view);
        schedule(context,next==null?0:next.refreshAt(now));
    }
}
