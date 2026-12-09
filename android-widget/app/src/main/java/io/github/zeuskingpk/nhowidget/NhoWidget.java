package io.github.zeuskingpk.nhowidget;

import android.app.*;
import android.appwidget.*;
import android.content.*;
import android.graphics.*;
import android.net.Uri;
import android.os.*;
import android.util.SizeF;
import android.view.View;
import android.widget.RemoteViews;
import org.json.JSONObject;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;

public class NhoWidget extends AppWidgetProvider {
    static final String WEB="https://zeuskingpk.github.io/nho-learning/";
    static final String REFRESH="io.github.zeuskingpk.nhowidget.REFRESH";
    private static final Bitmap[][] FRAMES=new Bitmap[2][4];
    // Original character frames, rendered locally; no network work per animation frame.
    static synchronized Bitmap pet(Context c,boolean studied,int frame){
        if(FRAMES[0][0]==null){
            BitmapFactory.Options o=new BitmapFactory.Options();o.inScaled=false;
            Bitmap sheet=BitmapFactory.decodeResource(c.getResources(),R.raw.companion,o);
            int w=sheet.getWidth()/8,h=sheet.getHeight()/11;
            int[][] cols={{0,1,2,1},{0,1,3,1}};int[] rows={8,3};
            for(int mood=0;mood<2;mood++)for(int f=0;f<4;f++){
                // Consistent canvas preserves pose alignment and transparent margins.
                Bitmap crop=Bitmap.createBitmap(sheet,cols[mood][f]*w,rows[mood]*h,w,h);
                FRAMES[mood][f]=Bitmap.createScaledBitmap(crop,144,Math.round(144f*h/w),true);
                if(crop!=FRAMES[mood][f])crop.recycle();
            }
            sheet.recycle();
        }
        return FRAMES[studied?1:0][frame];
    }
    static PendingIntent open(Context c,String hash){return PendingIntent.getActivity(c,1,new Intent(Intent.ACTION_VIEW,Uri.parse(WEB+hash)),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);}
    static String lastUpdate(Context c){long t=Vault.prefs(c).getLong("updatedAt",0);return t==0?"Chưa nhận dữ liệu GitHub":"GitHub · "+Instant.ofEpochMilli(t).atZone(StudySummary.ZONE).format(DateTimeFormatter.ofPattern("HH:mm dd/MM"))+" (giờ VN)";}
    static void updateAll(Context c){AppWidgetManager m=AppWidgetManager.getInstance(c);for(int id:m.getAppWidgetIds(new ComponentName(c,NhoWidget.class)))update(c,m,id);}
    static void update(Context c,AppWidgetManager m,int id){
        if(Build.VERSION.SDK_INT>=31){Map<SizeF,RemoteViews> sizes=new LinkedHashMap<>();sizes.put(new SizeF(110,150),view(c,false));sizes.put(new SizeF(180,260),view(c,true));m.updateAppWidget(id,new RemoteViews(sizes));}
        else{Bundle b=m.getAppWidgetOptions(id);m.updateAppWidget(id,view(c,b.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT)>=260&&b.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH)>=180));}
    }
    static RemoteViews view(Context c,boolean expanded){return render(c,Vault.summary(c),System.currentTimeMillis(),expanded);}
    static RemoteViews render(Context c,JSONObject s,long now,boolean expanded){
        RemoteViews v=new RemoteViews(c.getPackageName(),R.layout.widget);
        boolean today=s!=null&&StudySummary.studiedToday(s,now);
        int[] ids={R.id.pet_0,R.id.pet_1,R.id.pet_2,R.id.pet_3};
        for(int f=0;f<4;f++){v.setImageViewBitmap(ids[f],pet(c,today,f));v.setContentDescription(ids[f],today?"Linh vật vui và vẫy tay vì hôm nay đã học":"Linh vật giận nhẹ, chờ bạn học hôm nay");}
        v.setOnClickPendingIntent(R.id.widget_root,open(c,"#home"));
        v.setOnClickPendingIntent(R.id.settings,PendingIntent.getActivity(c,2,new Intent(c,MainActivity.class),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE));
        v.setOnClickPendingIntent(R.id.refresh,PendingIntent.getBroadcast(c,3,new Intent(c,NhoWidget.class).setAction(REFRESH),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE));
        v.setViewVisibility(R.id.english,expanded?View.VISIBLE:View.GONE);v.setViewVisibility(R.id.sync_status,expanded?View.VISIBLE:View.GONE);
        boolean danger=false;
        if(s!=null){
            int total=s.optInt("total"),strong=s.optInt("mastered"),streak=StudySummary.streak(s,now);
            v.setTextViewText(R.id.streak,"🔥 "+streak);v.setContentDescription(R.id.streak,"Chuỗi học "+streak+" ngày");
            v.setTextViewText(R.id.mood,today?"Giữ lửa giỏi lắm!":"Tớ đang chờ bạn học…");
            v.setTextViewText(R.id.progress_text,"Đã nhớ "+strong+"/"+total+" · "+(total>0?strong*100/total:0)+"%");
            v.setProgressBar(R.id.progress_bar,Math.max(1,total),strong,false);
            v.setTextViewText(R.id.english,s.optInt("english")+" từ vững · "+s.optInt("xp")+" EXP");
            List<JSONObject> deadlines=StudySummary.deadlines(s);
            if(!deadlines.isEmpty()){
                JSONObject d=deadlines.get(0);String status=StudySummary.status(d,now);danger=status.equals("urgent")||status.equals("overdue");
                String date=LocalDate.parse(d.optString("date")).format(DateTimeFormatter.ofPattern("dd/MM"));
                String label=status.equals("complete")?"✓ Xong":status.equals("overdue")?"! Quá hạn":status.equals("urgent")?"! Sắp hạn":"◷ "+date;
                v.setTextViewText(R.id.deadline,label+" · "+d.optString("name"));
                v.setContentDescription(R.id.deadline,d.optString("name")+", hạn "+date+", "+d.optInt("mastered")+" trên "+d.optInt("total")+" thẻ đã nhớ. Chạm để xem các deadline.");
            }else v.setTextViewText(R.id.deadline,today?"✓ Nay "+StudySummary.todayCount(s,now)+" lượt":"Chạm để giữ lửa");
        }else{v.setTextViewText(R.id.mood,"Cùng giữ lửa nhé!");v.setTextViewText(R.id.deadline,"Kết nối ở nút ⋯");}
        v.setInt(R.id.widget_root,"setBackgroundResource",danger?R.drawable.widget_urgent:today?R.drawable.widget_happy:R.drawable.widget_bg);
        v.setTextColor(R.id.deadline,Color.parseColor(danger?"#FFD1CE":"#E6DEFF"));
        String error=Vault.prefs(c).getString("error","");long updated=Vault.prefs(c).getLong("updatedAt",0);
        boolean stale=s!=null&&now-updated>2*3600000L;
        String status=lastUpdate(c);if(!error.isEmpty())status="⚠ "+error+" · "+status;else if(stale)status="⚠ Dữ liệu cũ · "+status;
        v.setTextViewText(R.id.sync_status,status);
        v.setTextViewText(R.id.refresh,!error.isEmpty()||stale?"↻!":"↻");
        v.setContentDescription(R.id.refresh,"Làm mới. "+status);
        v.setContentDescription(R.id.settings,"Cài đặt. "+status);
        return v;
    }
    @Override public void onAppWidgetOptionsChanged(Context c,AppWidgetManager m,int id,Bundle b){update(c,m,id);}
    @Override public void onUpdate(Context c,AppWidgetManager m,int[] ids){updateAll(c);SyncJob.schedule(c,false);SyncJob.schedule(c,true);}
    @Override public void onEnabled(Context c){SyncJob.schedule(c,false);}
    @Override public void onDisabled(Context c){SyncJob.cancel(c);}
    @Override public void onReceive(Context c,Intent i){super.onReceive(c,i);if(REFRESH.equals(i.getAction())){updateAll(c);if(Vault.connected(c))SyncJob.schedule(c,true);}}
}
