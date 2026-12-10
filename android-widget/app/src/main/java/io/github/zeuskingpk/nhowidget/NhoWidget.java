package io.github.zeuskingpk.nhowidget;

import android.app.*;
import android.appwidget.*;
import android.content.*;
import android.graphics.*;
import android.net.Uri;
import android.os.*;
import android.widget.RemoteViews;
import org.json.JSONObject;
import java.time.*;
import java.time.format.DateTimeFormatter;

public class NhoWidget extends AppWidgetProvider {
    static final String WEB="https://zeuskingpk.github.io/nho-learning/";
    static final String REFRESH="io.github.zeuskingpk.nhowidget.REFRESH";
    private static final Bitmap[][] FRAMES=new Bitmap[2][4];
    // Original character frames, rendered locally; no network work per animation frame.
    static synchronized Bitmap pet(Context c,boolean studied,int frame){
        if(FRAMES[0][0]==null){
            BitmapFactory.Options o=new BitmapFactory.Options();o.inScaled=false;
            Bitmap sheet=BitmapFactory.decodeResource(c.getResources(),R.raw.mascot_cartoon,o);
            int w=sheet.getWidth()/2,h=sheet.getHeight()/2;
            int[] columns={0,0,1,0};
            for(int mood=0;mood<2;mood++){
                Bitmap[] pair=new Bitmap[2];
                for(int col=0;col<2;col++){
                    Bitmap raw=Bitmap.createBitmap(sheet,col*w,(mood==1?0:1)*h,w,h);
                    int size=Math.min(480,w);pair[col]=Bitmap.createScaledBitmap(raw,size,size,true);if(pair[col]!=raw)raw.recycle();
                }
                for(int f=0;f<4;f++)FRAMES[mood][f]=pair[columns[f]];
            }
            sheet.recycle();
        }
        return FRAMES[studied?1:0][frame];
    }
    static PendingIntent open(Context c,String hash){return PendingIntent.getActivity(c,1,new Intent(c,LearningActivity.class).putExtra("route","#study").addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);}
    static String lastUpdate(Context c){long t=Vault.prefs(c).getLong("updatedAt",0);return t==0?"Chưa nhận dữ liệu GitHub":"GitHub · "+Instant.ofEpochMilli(t).atZone(StudySummary.ZONE).format(DateTimeFormatter.ofPattern("HH:mm dd/MM"))+" (giờ VN)";}
    static void updateAll(Context c){AppWidgetManager m=AppWidgetManager.getInstance(c);for(int id:m.getAppWidgetIds(new ComponentName(c,NhoWidget.class)))update(c,m,id);}
    static void update(Context c,AppWidgetManager m,int id){m.updateAppWidget(id,render(c,Vault.summary(c),System.currentTimeMillis()));}
    static RemoteViews render(Context c,JSONObject s,long now){
        RemoteViews v=new RemoteViews(c.getPackageName(),R.layout.widget);
        boolean today=s!=null&&StudySummary.studiedToday(s,now),danger=false;
        int[] ids={R.id.pet_0,R.id.pet_1,R.id.pet_2,R.id.pet_3};
        for(int f=0;f<4;f++){v.setImageViewBitmap(ids[f],pet(c,today,f));v.setContentDescription(ids[f],today?"Linh vật vui và vẫy tay vì hôm nay đã học":"Linh vật giận nhẹ, chờ bạn học hôm nay");}
        v.setOnClickPendingIntent(R.id.widget_root,open(c,"#home"));
        if(s!=null){
            int total=s.optInt("total"),strong=s.optInt("mastered"),streak=StudySummary.streak(s,now);
            v.setTextViewText(R.id.streak,"🔥 "+streak);v.setContentDescription(R.id.streak,"Chuỗi học "+streak+" ngày");
            v.setTextViewText(R.id.progress_text,strong+"/"+total+" đã nhớ · "+(total>0?strong*100/total:0)+"%");
            v.setProgressBar(R.id.progress_bar,Math.max(1,total),strong,false);
            for(JSONObject d:StudySummary.deadlines(s)){String status=StudySummary.status(d,now);danger|=status.equals("urgent")||status.equals("overdue");}
        }
        v.setInt(R.id.widget_root,"setBackgroundResource",danger?R.drawable.widget_urgent:today?R.drawable.widget_happy:R.drawable.widget_bg);
        v.setContentDescription(R.id.widget_root,(danger?"Có deadline gần hoặc quá hạn. ":"")+"Chạm để học ngay trong app.");
        return v;
    }
    @Override public void onAppWidgetOptionsChanged(Context c,AppWidgetManager m,int id,Bundle b){update(c,m,id);}
    @Override public void onUpdate(Context c,AppWidgetManager m,int[] ids){updateAll(c);SyncJob.schedule(c,false);SyncJob.schedule(c,true);}
    @Override public void onEnabled(Context c){SyncJob.schedule(c,false);}
    @Override public void onDisabled(Context c){SyncJob.cancel(c);}
    @Override public void onReceive(Context c,Intent i){super.onReceive(c,i);if(REFRESH.equals(i.getAction())){updateAll(c);if(Vault.connected(c))SyncJob.schedule(c,true);}}
}
