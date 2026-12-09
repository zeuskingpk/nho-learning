package io.github.zeuskingpk.nhowidget;

import android.app.*;
import android.appwidget.AppWidgetManager;
import android.content.*;
import android.graphics.Color;
import android.os.*;
import android.text.InputType;
import android.view.*;
import android.widget.*;
import org.json.JSONObject;

public class MainActivity extends Activity {
    private LinearLayout column;private EditText owner,repo,token;private TextView status;private Button connect,refresh,disconnect;
    int dp(int n){return (int)(n*getResources().getDisplayMetrics().density);}
    TextView text(String s,int size){TextView t=new TextView(this);t.setText(s);t.setTextSize(size);t.setTextColor(Color.parseColor("#DDE6FF"));t.setPadding(0,dp(10),0,dp(6));column.addView(t);return t;}
    EditText field(String label,String value,boolean secret){text(label,14);EditText e=new EditText(this);e.setSingleLine(true);e.setTextColor(Color.WHITE);e.setText(value);e.setInputType(secret?InputType.TYPE_CLASS_TEXT|InputType.TYPE_TEXT_VARIATION_PASSWORD:InputType.TYPE_CLASS_TEXT|InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS);e.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO);e.setSaveEnabled(false);column.addView(e,new LinearLayout.LayoutParams(-1,dp(50)));return e;}
    Button button(String label,Runnable action){Button b=new Button(this);b.setText(label);b.setAllCaps(false);column.addView(b,new LinearLayout.LayoutParams(-1,dp(52)));b.setOnClickListener(v->action.run());return b;}
    void working(boolean yes){connect.setEnabled(!yes);refresh.setEnabled(!yes);disconnect.setEnabled(!yes);}
    void renderStatus(){status.setText((Vault.connected(this)?"Đã lưu kết nối riêng trên điện thoại.\n":"Chưa kết nối GitHub.\n")+NhoWidget.lastUpdate(this)+"\n"+Vault.prefs(this).getString("error",""));}
    @Override protected void onResume(){super.onResume();
        SyncJob.schedule(this,false);
        if(Vault.connected(this)&&System.currentTimeMillis()-Vault.prefs(this).getLong("updatedAt",0)>60000L){
            GitHubSync.EXEC.execute(()->{GitHubSync.sync(this);runOnUiThread(()->{if(!isDestroyed()&&status!=null)renderStatus();});});
        }
    }
    @Override public void onCreate(Bundle saved){super.onCreate(saved);getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);getWindow().setStatusBarColor(Color.parseColor("#0A1023"));getWindow().setNavigationBarColor(Color.parseColor("#0A1023"));
        ScrollView scroll=new ScrollView(this);scroll.setBackgroundColor(Color.parseColor("#0A1023"));column=new LinearLayout(this);column.setOrientation(LinearLayout.VERTICAL);column.setPadding(dp(22),dp(28),dp(22),dp(24));scroll.addView(column);setContentView(scroll);
        if(Build.VERSION.SDK_INT>=35)scroll.setOnApplyWindowInsetsListener((v,insets)->{android.graphics.Insets bars=insets.getInsets(WindowInsets.Type.systemBars());v.setPadding(bars.left,bars.top,bars.right,bars.bottom);return insets;});
        text("Nhớ · Widget Android",26);text("Tiến độ học, chuỗi lửa, deadline và linh vật ngay trên màn hình chính.",16);
        status=text("",13);String o="zeuskingpk",r="nho-data";try{JSONObject config=Vault.config(this);if(config!=null){o=config.optString("owner",o);r=config.optString("repo",r);}}catch(Exception ignored){}
        owner=field("Tài khoản GitHub",o,false);repo=field("Kho dữ liệu riêng tư",r,false);token=field("Khóa GitHub (chỉ nhập khi kết nối / đổi khóa)","",true);
        text("Widget chỉ cần Contents: Read-only, giới hạn đúng kho nho-data. Có thể dùng khóa đang dùng trên web; ứng dụng không ghi dữ liệu. Không gửi khóa qua chat.",13);
        connect=button("Lưu kết nối & tải tiến độ",()->{
            String user=owner.getText().toString().trim(),repository=repo.getText().toString().trim(),secret=token.getText().toString().trim();
            if(!GitHubSync.valid(user,repository,secret)){status.setText("Nhập đúng tài khoản, kho riêng tư và khóa GitHub.");return;}working(true);status.setText("Đang kết nối GitHub…");token.setText("");
            GitHubSync.EXEC.execute(()->{try{Vault.save(this,new JSONObject().put("owner",user).put("repo",repository).put("token",secret));GitHubSync.sync(this);SyncJob.schedule(this,false);}catch(Exception e){Vault.prefs(this).edit().putString("error","Không lưu được khóa bảo mật. Hãy thử lại.").apply();}runOnUiThread(()->{if(!isDestroyed()){working(false);renderStatus();}});});
        });
        refresh=button("↻ Cập nhật ngay",()->{working(true);status.setText("Đang đọc dữ liệu GitHub…");GitHubSync.EXEC.execute(()->{GitHubSync.sync(this);runOnUiThread(()->{if(!isDestroyed()){working(false);renderStatus();}});});});
        button("＋ Thêm widget ra màn hình chính",()->{AppWidgetManager m=AppWidgetManager.getInstance(this);if(m.isRequestPinAppWidgetSupported())m.requestPinAppWidget(new ComponentName(this,NhoWidget.class),null,null);else new AlertDialog.Builder(this).setMessage("Nhấn giữ chỗ trống ở màn hình chính → Widget → Nhớ → kéo widget ra màn hình.").setPositiveButton("Đã hiểu",null).show();});
        button("▶ Mở web Nhớ để học",()->startActivity(new Intent(Intent.ACTION_VIEW,android.net.Uri.parse(NhoWidget.WEB))));
        disconnect=button("Ngắt kết nối widget",()->new AlertDialog.Builder(this).setTitle("Ngắt kết nối?").setMessage("Xóa khóa và bản tiến độ tạm trong ứng dụng này. Dữ liệu GitHub và web vẫn giữ nguyên.").setNegativeButton("Hủy",null).setPositiveButton("Ngắt kết nối",(d,w)->{working(true);GitHubSync.EXEC.execute(()->{SyncJob.cancel(this);Vault.clear(this);NhoWidget.updateAll(this);runOnUiThread(()->{if(!isDestroyed()){working(false);renderStatus();}});});}).show());
        text("Cách dùng",20);text("1. Web trên máy tính cần báo Đã lưu trên GitHub.\n2. Nhập khóa một lần ở đây, bấm tải tiến độ.\n3. Bấm Thêm widget ra màn hình chính.\n\nWidget tự xin cập nhật khoảng 15 phút/lần và khi mở ứng dụng này, không cần bấm làm mới. Android có thể trì hoãn khi tiết kiệm pin. Khi ngoại tuyến, widget giữ tiến độ gần nhất; trạng thái kết nối chỉ hiển thị trong ứng dụng này. Giờ học/deadline tính theo Việt Nam.\n\nWidget 2 × 2: cận cảnh linh vật chuyển động chiếm phần lớn ô, chuỗi lửa ở trên và tiến độ nhỏ phía dưới. Nền đỏ khi có deadline cần chú ý. Chạm linh vật để học; xem toàn bộ deadline trên web. Không có nút kết nối hay thông báo kỹ thuật trên widget. Launcher có thể tạm dừng hoạt ảnh để tiết kiệm pin.\n\nNếu tiến độ chưa khớp: kiểm tra web đã gửi GitHub, kho đúng nho-data, rồi cập nhật lại widget. Ứng dụng không thể đọc dữ liệu chưa được web tải lên.",14);
        renderStatus();
    }
}
