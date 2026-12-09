package io.github.zeuskingpk.nhowidget;

import android.app.*;
import android.appwidget.*;
import android.content.*;
import android.graphics.*;
import android.net.Uri;
import android.widget.RemoteViews;
import org.json.JSONObject;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;

public class NhoWidget extends AppWidgetProvider {
    static final String WEB="https://zeuskingpk.github.io/nho-learning/";
    static final String REFRESH="io.github.zeuskingpk.nhowidget.REFRESH";
    private static Bitmap happy,angry;
    static Bitmap pet(Context c,boolean studied){try{if(happy==null||angry==null){BitmapFactory.Options o=new BitmapFactory.Options();o.inScaled=false;Bitmap sheet=BitmapFactory.decodeResource(c.getResources(),R.raw.companion,o);int w=sheet.getWidth()/8,h=sheet.getHeight()/11;happy=Bitmap.createBitmap(sheet,0,4*h,w,h);angry=Bitmap.createBitmap(sheet,w,8*h,w,h);sheet.recycle();}return studied?happy:angry;}catch(Exception e){return null;}}
    static PendingIntent open(Context c,String hash){return PendingIntent.getActivity(c,1,new Intent(Intent.ACTION_VIEW,Uri.parse(WEB+hash)),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);}
    static String lastUpdate(Context c){long t=Vault.prefs(c).getLong("updatedAt",0);return t==0?"Chưa nhận dữ liệu GitHub":"GitHub · "+Instant.ofEpochMilli(t).atZone(StudySummary.ZONE).format(DateTimeFormatter.ofPattern("HH:mm dd/MM"))+" (giờ VN)";}
    static void updateAll(Context c){AppWidgetManager m=AppWidgetManager.getInstance(c);for(int id:m.getAppWidgetIds(new ComponentName(c,NhoWidget.class)))m.updateAppWidget(id,view(c));}
    static RemoteViews view(Context c){
        RemoteViews v=new RemoteViews(c.getPackageName(),R.layout.widget);JSONObject s=Vault.summary(c);long now=System.currentTimeMillis();boolean today=s!=null&&StudySummary.studiedToday(s,now);
        v.setImageViewBitmap(R.id.pet,pet(c,today));v.setContentDescription(R.id.pet,today?"Linh vật vui vì hôm nay đã học":"Linh vật giận nhẹ vì hôm nay chưa học");
        v.setOnClickPendingIntent(R.id.widget_root,open(c,"#home"));v.setOnClickPendingIntent(R.id.open_web,open(c,"#home"));
        v.setOnClickPendingIntent(R.id.settings,PendingIntent.getActivity(c,2,new Intent(c,MainActivity.class),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE));
        v.setOnClickPendingIntent(R.id.refresh,PendingIntent.getBroadcast(c,3,new Intent(c,NhoWidget.class).setAction(REFRESH),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE));
        if(s!=null){int xp=s.optInt("xp"),total=s.optInt("total"),strong=s.optInt("mastered");v.setTextViewText(R.id.title,"Nhớ · Linh vật cấp "+(1+xp/20));v.setTextViewText(R.id.streak,"🔥 "+StudySummary.streak(s,now)+" ngày  ·  "+xp+" EXP");
            v.setTextViewText(R.id.mood,today?"Hôm nay đã giữ lửa!":"Hừm… hôm nay chưa học nha!");v.setTextViewText(R.id.progress_text,strong+"/"+total+" thẻ thuần thục · "+(total>0?strong*100/total:0)+"%");v.setProgressBar(R.id.progress_bar,Math.max(1,total),strong,false);
            v.setTextViewText(R.id.english,"Tiếng Anh: "+s.optInt("english")+" từ vững · Nay: "+StudySummary.todayCount(s,now)+" lượt");
            List<JSONObject> deadlines=StudySummary.deadlines(s);StringBuilder text=new StringBuilder();boolean red=false;
            for(int i=0;i<Math.min(2,deadlines.size());i++){JSONObject d=deadlines.get(i);String status=StudySummary.status(d,now);boolean danger=status.equals("urgent")||status.equals("overdue");red|=danger;String label=status.equals("complete")?"✓ Nhớ hết":status.equals("overdue")?"⚠ Quá hạn":status.equals("urgent")?"⚠ Gần hạn":"◷ Hạn";
                String name=d.optString("name");if(name.length()>48)name=name.substring(0,45)+"…";String date=LocalDate.parse(d.optString("date")).format(DateTimeFormatter.ofPattern("dd/MM"));
                if(i>0)text.append('\n');text.append(label).append(' ').append(date).append(" · ").append(d.optInt("mastered")).append('/').append(d.optInt("total")).append(" thẻ\n").append(name);
            }
            if(deadlines.size()>2)text.append("\n+").append(deadlines.size()-2).append(" deadline · chạm để xem tất cả");
            v.setTextViewText(R.id.deadline,deadlines.isEmpty()?"◷ Chưa đặt deadline · đặt trong web Nhớ":text.toString());v.setTextColor(R.id.deadline,Color.parseColor(red?"#FF9CAB":"#DDE6FF"));v.setOnClickPendingIntent(R.id.deadline,open(c,"#home"));
        }else{v.setTextViewText(R.id.deadline,"Mở ⚙ → kết nối kho nho-data.\nWidget chỉ đọc, không sửa tiến độ.");}
        String error=Vault.prefs(c).getString("error","");String status=lastUpdate(c);if(!error.isEmpty())status="⚠ "+error+"\n"+status;else if(now-Vault.prefs(c).getLong("updatedAt",0)>2*3600000L&&s!=null)status="⚠ Dữ liệu cũ · "+status;
        v.setTextViewText(R.id.sync_status,status);return v;
    }
    @Override public void onUpdate(Context c,AppWidgetManager m,int[] ids){updateAll(c);SyncJob.schedule(c,false);SyncJob.schedule(c,true);}
    @Override public void onEnabled(Context c){SyncJob.schedule(c,false);}
    @Override public void onDisabled(Context c){SyncJob.cancel(c);}
    @Override public void onReceive(Context c,Intent i){super.onReceive(c,i);if(REFRESH.equals(i.getAction())){updateAll(c);if(Vault.connected(c))SyncJob.schedule(c,true);}}
}
