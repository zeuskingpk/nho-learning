package vn.nho.study;

import android.app.Activity;
import android.os.Bundle;
import android.view.*;
import android.widget.*;
import android.graphics.Color;


public class FlashActivity extends Activity {
    TextView face,hint;
    Button prev,next;
    ImageView pet;
    float x,y;
    boolean moving;
    int dp(int value) {return Math.round(getResources().getDisplayMetrics().density*value);}
    Button control(String label,Runnable task){
        Button b=new Button(this);
        b.setText(label); b.setAllCaps(false);
        b.setBackgroundTintList(android.content.res.ColorStateList.valueOf(0xffffc467));
        b.setTextColor(0xff411320);
        b.setOnClickListener(v->task.run());
        return b;
    }
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        LinearLayout box=new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setGravity(Gravity.CENTER);
        box.setPadding(dp(14),dp(14),dp(14),dp(14));
        box.setBackgroundResource(R.drawable.flash_bg);
        pet=new ImageView(this);
        pet.setImageResource(R.drawable.dom_camp);
        box.addView(pet,dp(100),dp(100));
        hint=new TextView(this);
        hint.setGravity(Gravity.CENTER); hint.setTextColor(0xffffdf99);
        box.addView(hint);
        face=new TextView(this);
        face.setGravity(Gravity.CENTER);
        face.setTextColor(Color.WHITE);
        face.setMinHeight(dp(120));
        face.setOnClickListener(v->change("flip"));
        ScrollView scroll=new ScrollView(this);
        scroll.setFillViewport(true);
        scroll.addView(face,-1,-2);
        box.addView(scroll,new LinearLayout.LayoutParams(-1,0,1));
        LinearLayout bar=new LinearLayout(this);
        prev=control("‹",()->change("prev"));next=control("›",()->change("next"));
        prev.setContentDescription("Thẻ trước");next.setContentDescription("Thẻ tiếp");
        for(Button b:new Button[]{prev,control("Đóng",this::finish),next})bar.addView(b,new LinearLayout.LayoutParams(0,dp(54),1));
        box.addView(bar,-1,-2);
        setContentView(box);
        getWindow().setBackgroundDrawableResource(android.R.color.transparent);
        getWindow().getAttributes().windowAnimations=0;
        android.util.DisplayMetrics dm=getResources().getDisplayMetrics();
        getWindow().setLayout(Math.min(dp(440),(int)(dm.widthPixels*.92)),Math.min(dp(445),(int)(dm.heightPixels*.9)));
    }
    @Override protected void onResume(){super.onResume();render();}
    void render(){
        FlashWidget.Deck d=new FlashWidget.Deck(this);
        if(d.cards.length()==0){finish();return;}
        pet.setVisibility(d.ended()?View.VISIBLE:View.GONE);
        android.graphics.drawable.AnimationDrawable flame=(android.graphics.drawable.AnimationDrawable)pet.getDrawable();
        if(d.ended()) flame.start(); else flame.stop();
        hint.setText(d.ended()?d.hint():(d.index+1)+"/"+d.cards.length()+" · "+d.hint()+"\nVuốt trái hoặc phải để đổi thẻ");
        face.setTextColor(d.back?0xffffd079:0xfffff7e9);
        String text=d.ended()?d.face()+"\n"+FlashWidget.goals(this):d.face();
        face.setText(text);face.setTextSize(d.ended()?19:text.length()>40?21:30);
        ((ScrollView)face.getParent()).scrollTo(0,0);
        prev.setEnabled(d.index>0);next.setEnabled(!d.ended());
    }
    void change(String action){
        if(moving)return;
        moving=true;
        float direction="prev".equals(action)?1:-1;
        boolean flip="flip".equals(action);
        ViewPropertyAnimator a=face.animate().setDuration(115);
        if(flip)a.rotationY(90);else a.translationX(direction*dp(100)).alpha(0);
        a.withEndAction(()->{
            FlashWidget.interact(this,action); render();
            if(flip)face.setRotationY(-90);else face.setTranslationX(-direction*dp(100));
            face.animate().rotationY(0).translationX(0).alpha(1).setDuration(145).withEndAction(()->moving=false).start();
        }).start();
    }
    @Override public boolean dispatchTouchEvent(MotionEvent e){
        if(e.getActionMasked()==MotionEvent.ACTION_DOWN){x=e.getX();y=e.getY();}
        if(e.getActionMasked()==MotionEvent.ACTION_UP){
            float dx=e.getX()-x;
            if(Math.abs(dx)>dp(42)&&Math.abs(dx)>Math.abs(e.getY()-y)*1.3){
                MotionEvent cancel=MotionEvent.obtain(e);cancel.setAction(MotionEvent.ACTION_CANCEL);
                super.dispatchTouchEvent(cancel);cancel.recycle();
                change(dx<0?"next":"prev");return true;
            }
        }
        return super.dispatchTouchEvent(e);
    }
}
