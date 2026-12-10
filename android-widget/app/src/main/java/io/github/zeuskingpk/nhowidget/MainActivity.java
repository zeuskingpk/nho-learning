package io.github.zeuskingpk.nhowidget;
import android.app.*;
import android.appwidget.AppWidgetManager;
import android.content.*;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.os.*;
import android.view.*;
import android.widget.*;

/** Small widget settings page. All studying and account settings live in LearningActivity. */
public class MainActivity extends Activity {
    private LinearLayout column;private TextView status;
    int dp(int n){return Math.round(n*getResources().getDisplayMetrics().density);}
    TextView text(String value,int size){TextView t=new TextView(this);t.setText(value);t.setTextSize(size);t.setTextColor(0xffecf5f7);t.setPadding(0,dp(8),0,dp(8));column.addView(t);return t;}
    void button(String label,Runnable action){Button b=new Button(this);b.setText(label);b.setAllCaps(false);b.setTextColor(0xff172416);b.setTextSize(16);GradientDrawable bg=new GradientDrawable();bg.setColor(0xffa4e064);bg.setCornerRadius(dp(18));bg.setStroke(dp(2),0xff638d3c);b.setBackground(bg);LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(-1,dp(54));p.topMargin=dp(12);column.addView(b,p);b.setOnClickListener(v->action.run());}
    @Override public void onCreate(Bundle saved){super.onCreate(saved);getWindow().setStatusBarColor(0xff101e2a);getWindow().setNavigationBarColor(0xff101e2a);
        ScrollView scroll=new ScrollView(this);scroll.setBackgroundColor(0xff101e2a);column=new LinearLayout(this);column.setOrientation(LinearLayout.VERTICAL);column.setPadding(dp(22),dp(24),dp(22),dp(24));scroll.addView(column);setContentView(scroll);
        if(Build.VERSION.SDK_INT>=35)scroll.setOnApplyWindowInsetsListener((v,i)->{android.graphics.Insets b=i.getInsets(WindowInsets.Type.systemBars());v.setPadding(b.left,b.top,b.right,b.bottom);return i;});
        text("Bạn đồng hành trên màn hình",25);text("Chạm linh vật để vào học ngay trong app.",16);
        ImageView pet=new ImageView(this);pet.setImageBitmap(NhoWidget.pet(this,true,0));pet.setContentDescription("Linh vật Nhớ vẫy tay");pet.setScaleType(ImageView.ScaleType.FIT_CENTER);column.addView(pet,new LinearLayout.LayoutParams(-1,dp(200)));
        button("＋ Thêm widget",()->{AppWidgetManager m=AppWidgetManager.getInstance(this);if(m.isRequestPinAppWidgetSupported())m.requestPinAppWidget(new ComponentName(this,NhoWidget.class),null,null);else Toast.makeText(this,"Nhấn giữ màn hình chính → Widget → Nhớ",Toast.LENGTH_LONG).show();});
        button("Về phần học",this::finish);status=text("",13);
        text("Widget tự nhận tiến độ sau khi app gửi lên GitHub và kiểm tra nền khoảng 15 phút/lần. Android có thể trì hoãn khi tiết kiệm pin. Kết nối GitHub được dùng chung với phần học trong Cài đặt.",14);
    }
    @Override protected void onResume(){super.onResume();SyncJob.schedule(this,false);status.setText(NhoWidget.lastUpdate(this));}
}
