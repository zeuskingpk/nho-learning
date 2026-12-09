package io.github.zeuskingpk.nhowidget;

import android.app.Activity;
import android.content.*;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.os.ParcelFileDescriptor;
import android.test.InstrumentationTestCase;
import android.view.*;
import android.widget.*;
import org.json.*;
import java.io.*;
import java.time.*;

/** Synthetic data only. Applies actual RemoteViews, including host-side animation. */
public class WidgetUiTest extends InstrumentationTestCase {
    Activity activity; View rendered; FrameLayout host;
    int dp(int n){return Math.round(n*activity.getResources().getDisplayMetrics().density);}
    JSONObject sample(boolean studied,boolean urgent)throws Exception {
        JSONObject s=new JSONObject().put("total",120).put("mastered",84).put("english",62).put("xp",80);
        LocalDate today=LocalDate.parse(StudySummary.day(System.currentTimeMillis()));JSONArray days=new JSONArray();
        for(int i=studied?0:1;i<13;i++)days.put(today.minusDays(i).toString());
        s.put("days",days).put("daily",new JSONObject().put(today.toString(),24));
        s.put("deadlines",new JSONArray().put(new JSONObject().put("name","TOEIC · Công việc").put("date",today.plusDays(urgent?1:9).toString()).put("warningDays",3).put("total",60).put("mastered",42)));
        return s;
    }
    void show(int width,int height,JSONObject s)throws Throwable {
        runTestOnUiThread(()->{
            activity.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
            host=new FrameLayout(activity);host.setBackgroundColor(0xff111426);
            rendered=NhoWidget.render(activity,s,System.currentTimeMillis()).apply(activity,host);
            FrameLayout.LayoutParams box=new FrameLayout.LayoutParams(dp(width),dp(height));box.gravity=Gravity.CENTER;
            host.addView(rendered,box);activity.setContentView(host);
        });getInstrumentation().waitForIdleSync();Thread.sleep(300);
    }
    void screenshot(String name)throws Throwable{
        File folder=new File(activity.getExternalFilesDir(null),"widget-previews");folder.mkdirs();
        final Bitmap[] bitmap={null};
        runTestOnUiThread(()->{bitmap[0]=Bitmap.createBitmap(rendered.getWidth(),rendered.getHeight(),Bitmap.Config.ARGB_8888);rendered.draw(new Canvas(bitmap[0]));});
        try(FileOutputStream out=new FileOutputStream(new File(folder,name+".png"))){bitmap[0].compress(Bitmap.CompressFormat.PNG,100,out);}bitmap[0].recycle();
        // AGP uninstalls the test app after running. Preserve synthetic previews outside app storage.
        shell("mkdir -p /sdcard/Download/nho-widget-previews");
        shell("cp "+new File(folder,name+".png").getAbsolutePath()+" /sdcard/Download/nho-widget-previews/"+name+".png");
    }
    void shell(String command)throws Exception{
        try(ParcelFileDescriptor.AutoCloseInputStream stream=new ParcelFileDescriptor.AutoCloseInputStream(getInstrumentation().getUiAutomation().executeShellCommand(command))){while(stream.read()!=-1){}}
    }
    int countText(View v){int count=v instanceof TextView?1:0;if(v instanceof ViewGroup)for(int i=0;i<((ViewGroup)v).getChildCount();i++)count+=countText(((ViewGroup)v).getChildAt(i));return count;}
    public void testAutomaticRefreshScheduleMigration(){
        Context c=getInstrumentation().getTargetContext();
        android.app.job.JobInfo periodic=SyncJob.job(c,false);
        assertEquals(15*60000L,periodic.getIntervalMillis());assertTrue(periodic.isPersisted());
        android.app.job.JobInfo old=new android.app.job.JobInfo.Builder(SyncJob.PERIODIC,new ComponentName(c,SyncJob.class)).setPeriodic(30*60000L).build();
        assertTrue(SyncJob.needsSchedule(old,false));assertFalse(SyncJob.needsSchedule(periodic,false));
        assertTrue(SyncJob.needsSchedule(null,true));assertFalse(SyncJob.needsSchedule(SyncJob.job(c,true),true));
    }
    public void testRemoteViewsSizesMoodsAndAnimation()throws Throwable {
        Context c=getInstrumentation().getTargetContext();
        activity=getInstrumentation().startActivitySync(new Intent(c,MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        try{
            for(int[] size:new int[][]{{110,150},{180,190},{280,300}}){
                show(size[0],size[1],sample(true,false));
                assertTrue("Mascot owns most of widget height",rendered.findViewById(R.id.pet_flipper).getHeight()>rendered.getHeight()*.55f);
                assertEquals("Only streak and progress text",2,countText(rendered));
                assertTrue(rendered.findViewById(R.id.progress_bar).getHeight()>0);
                assertTrue(((TextView)rendered.findViewById(R.id.streak)).getText().toString().contains("13"));
                ViewFlipper flip=rendered.findViewById(R.id.pet_flipper);assertTrue("Animation must start in host",flip.isFlipping());
                int before=flip.getDisplayedChild();Thread.sleep(800);getInstrumentation().waitForIdleSync();
                assertTrue("Animation advances without app update",before!=flip.getDisplayedChild());
                screenshot("happy-"+size[0]+"x"+size[1]);
            }
            show(180,190,sample(false,false));screenshot("waiting-180x190");
            show(180,190,sample(false,true));assertTrue(rendered.getContentDescription().toString().contains("deadline"));screenshot("urgent-180x190");
            show(180,190,null);assertEquals("— / —",((TextView)rendered.findViewById(R.id.progress_text)).getText().toString());screenshot("disconnected-180x190");
        }finally{runTestOnUiThread(()->activity.finish());}
    }
}
