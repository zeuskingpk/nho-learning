package vn.nho.study;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.*;
import android.view.View;
import android.widget.RemoteViews;
import org.json.JSONArray;
import java.text.SimpleDateFormat;
import java.util.*;

public class FlashWidget extends AppWidgetProvider {
    static String today() {
        SimpleDateFormat format = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
        format.setTimeZone(TimeZone.getTimeZone("Asia/Ho_Chi_Minh"));
        return format.format(new Date());
    }
    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("nho-cards",0); }
    static JSONArray parse(String data) {
        try { return new JSONArray(data); } catch (Exception e) { return new JSONArray(); }
    }
    // Only the daily display cursor is shared between widgets and the expanded card.
    static class Deck {
        JSONArray cards;
        int index;
        boolean back;
        final String day = today();
        Deck(Context c) {
            SharedPreferences p = prefs(c);
            cards = parse(day.equals(p.getString("day","")) ? p.getString("cards","[]") : "[]");
            index = Math.min(p.getInt("index",0),cards.length());
            back = index < cards.length() && p.getBoolean("back",false);
        }
        boolean ended() { return index >= cards.length(); }
        String face() {
            if (cards.length()==0) return "Chưa có từ hôm nay";
            if (ended()) return "Hết thẻ hôm nay!";
            return Cursor.face(back,cards.optJSONObject(index).optString("word"),cards.optJSONObject(index).optString("meaning"));
        }
        String hint() {
            if (cards.length()==0) return "Chạm để vào Nhớ";
            if (ended()) return "Chạm để xem lại";
            return back?"Chạm để xem từ":"Chạm để xem nghĩa";
        }
        void move(String action) {
            Cursor next = new Cursor(index,back,cards.length());
            next.move(action);
            index=next.index;
            back=next.back;
        }
        void save(Context c) {
            prefs(c).edit().putInt("index",index).putBoolean("back",back).apply();
        }
    }
    static synchronized void sync(Context c,String day,String data) {
        if (!today().equals(day)) return;
        SharedPreferences p=prefs(c);
        if (day.equals(p.getString("day","")) && data.equals(p.getString("cards",""))) return;
        JSONArray input=parse(data);
        for (int i=0;i<input.length();i++) if(input.optJSONObject(i)==null) return;
        Deck old=new Deck(c);
        int index=Math.min(old.index,input.length());
        boolean back=false;
        if (!old.ended()) {
            String id=old.cards.optJSONObject(old.index).optString("id");
            for(int i=0;i<input.length();i++) if(input.optJSONObject(i).optString("id").equals(id)){
                index=i; back=old.back; break;
            }
        }
        p.edit().putString("day",day).putString("cards",data).putInt("index",index).putBoolean("back",back).apply();
        refresh(c);
    }
    static synchronized void interact(Context c,String action) {
        Deck deck=new Deck(c);
        deck.move(action);
        deck.save(c);
        refresh(c);
    }
    static String goals(Context c) {
        String summary=c.getSharedPreferences("nho",0).getString("summary","");
        return Cursor.goalSummary(summary);
    }
    static void refresh(Context c) {
        AppWidgetManager manager=AppWidgetManager.getInstance(c);
        new FlashWidget().onUpdate(c,manager,manager.getAppWidgetIds(new ComponentName(c,FlashWidget.class)));
    }
    @Override public void onReceive(Context c,Intent intent) {
        String action=intent.getAction();
        if (Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)) refresh(c);
        else if ("flip".equals(action)||"prev".equals(action)||"next".equals(action)) interact(c,action);
        else super.onReceive(c,intent);
    }
    private static PendingIntent button(Context c,String action) {
        return PendingIntent.getBroadcast(c,0,new Intent(c,FlashWidget.class).setAction(action),PendingIntent.FLAG_IMMUTABLE);
    }
    @Override public void onUpdate(Context c,AppWidgetManager manager,int[] ids) {
        if(ids.length==0)return;
        Deck deck=new Deck(c);
        boolean empty=deck.cards.length()==0;
        RemoteViews v=new RemoteViews(c.getPackageName(),R.layout.flash_widget);
        boolean complete=deck.ended()&&!empty;
        String goals=complete?goals(c):"";
        String text=goals.isEmpty()?deck.face():"Hết thẻ hôm nay!\n"+goals;
        v.setTextViewText(R.id.flash_face,text);
        v.setTextColor(R.id.flash_face,deck.back?0xffffd079:0xfffff7e0);
        v.setTextViewTextSize(R.id.flash_face,android.util.TypedValue.COMPLEX_UNIT_SP,complete?14:text.length()>45?13:text.length()>22?15:19);
        v.setTextViewText(R.id.flash_hint,deck.hint());
        v.setTextViewText(R.id.flash_more,empty?"Mở Nhớ":deck.ended()?"Vào Nhớ":(deck.index+1)+"/"+deck.cards.length()+" · Mở rộng");
        v.setViewVisibility(R.id.flash_pet,deck.ended()&&!empty?View.VISIBLE:View.GONE);
        v.setViewVisibility(R.id.flash_prev,deck.index==0?View.INVISIBLE:View.VISIBLE);
        v.setViewVisibility(R.id.flash_next,deck.ended()?View.INVISIBLE:View.VISIBLE);
        PendingIntent launch=PendingIntent.getActivity(c,42,new Intent(c,MainActivity.class),PendingIntent.FLAG_IMMUTABLE);
        PendingIntent flip=empty?launch:button(c,"flip");
        v.setOnClickPendingIntent(R.id.flash_card,flip);
        v.setOnClickPendingIntent(R.id.flash_face,flip);
        v.setOnClickPendingIntent(R.id.flash_hint,flip);
        v.setOnClickPendingIntent(R.id.flash_prev,button(c,"prev"));
        v.setOnClickPendingIntent(R.id.flash_next,button(c,"next"));
        v.setOnClickPendingIntent(R.id.flash_more,deck.ended()?launch:PendingIntent.getActivity(c,43,new Intent(c,FlashActivity.class),PendingIntent.FLAG_IMMUTABLE));
        for(int id:ids)manager.updateAppWidget(id,v);
    }
}
