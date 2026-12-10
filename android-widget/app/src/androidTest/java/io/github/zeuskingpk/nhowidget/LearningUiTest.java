package io.github.zeuskingpk.nhowidget;
import android.content.*;
import android.graphics.*;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.test.InstrumentationTestCase;
import org.json.*;
import java.io.*;
import java.util.concurrent.*;

/** Runs against the APK's own assets, without a web server or GitHub credentials. */
public class LearningUiTest extends InstrumentationTestCase {
    LearningActivity activity;
    String js(String code)throws Throwable{CountDownLatch latch=new CountDownLatch(1);String[] result={null};runTestOnUiThread(()->activity.web.evaluateJavascript(code,value->{result[0]=value;latch.countDown();}));assertTrue("JavaScript completed",latch.await(10,TimeUnit.SECONDS));return result[0];}
    void until(String expression)throws Throwable{for(int i=0;i<180;i++){if("true".equals(js(expression)))return;Thread.sleep(200);}fail("Timed out: "+expression+"\n"+js("document.body.innerText.slice(0,1500)"));}
    void screenshot(String name)throws Throwable{
        File dir=new File(activity.getExternalFilesDir(null),"app-previews");dir.mkdirs();File target=new File(dir,name+".png");Bitmap[] b={null};runTestOnUiThread(()->{b[0]=Bitmap.createBitmap(activity.web.getWidth(),activity.web.getHeight(),Bitmap.Config.ARGB_8888);activity.web.draw(new Canvas(b[0]));});try(FileOutputStream out=new FileOutputStream(target)){b[0].compress(Bitmap.CompressFormat.PNG,100,out);}b[0].recycle();shell("mkdir -p /sdcard/Download/nho-widget-previews");shell("cp "+target.getAbsolutePath()+" /sdcard/Download/nho-widget-previews/"+name+".png");
    }
    void shell(String cmd)throws Exception{try(ParcelFileDescriptor.AutoCloseInputStream in=new ParcelFileDescriptor.AutoCloseInputStream(getInstrumentation().getUiAutomation().executeShellCommand(cmd))){while(in.read()!=-1){}}}
    public void testTrustedOrigin(){assertTrue(LearningActivity.trusted(Uri.parse(LearningActivity.HOME)));for(String url:new String[]{"http://appassets.androidplatform.net/","https://appassets.androidplatform.net.evil.test/","https://evil.test/","file:///android_asset/index.html","https://appassets.androidplatform.net:1234/"})assertFalse(url,LearningActivity.trusted(Uri.parse(url)));}
    public void testBundledStudyRoutesBridgeAndPersistence()throws Throwable{
        Context c=getInstrumentation().getTargetContext();activity=(LearningActivity)getInstrumentation().startActivitySync(new Intent(c,LearningActivity.class).putExtra("route","#study").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        try{
            until("!!document.querySelector('.study-choice')");assertEquals("\""+LearningActivity.ORIGIN+"\"",js("location.origin"));assertEquals("\"#study\"",js("location.hash"));
            assertEquals("true",js("document.documentElement.classList.contains('native-app')"));
            js("window.nativeCheck=null;import('https://appassets.androidplatform.net/assets/www/native-host.js').then(m=>m.nativeInitialConfig()).then(v=>window.nativeCheck=v!==null).catch(e=>window.nativeCheck=String(e))");until("window.nativeCheck!==null");assertEquals("Bridge: "+js("JSON.stringify({value:window.nativeCheck,channel:typeof NhoNative,method:typeof window.NhoNative?.postMessage})"),"true",js("window.nativeCheck===true"));
            for(String route:new String[]{"home","decks","exercises","stats","settings"}){
                js("location.hash='#"+route+"'");Thread.sleep(400);until("document.querySelector('#app').innerText.length>100");
                assertEquals("false",js("document.body.innerText.includes('Chưa thể mở nơi lưu dữ liệu')"));
                assertEquals("true",js("document.documentElement.scrollWidth<=innerWidth+1"));
                if(route.equals("home")||route.equals("settings"))screenshot("app-"+route);
            }
            // Real IndexedDB survives a WebView reload. No personal account is used by this test.
            js("window.persisted=false;let q=indexedDB.open('nho-native-ui-test',1);q.onupgradeneeded=()=>q.result.createObjectStore('checks');q.onsuccess=()=>{let tx=q.result.transaction('checks','readwrite');tx.objectStore('checks').put('kept','sentinel');tx.oncomplete=()=>{q.result.close();window.persisted=true}};");until("window.persisted===true");
            runTestOnUiThread(()->activity.web.reload());until("typeof window.persisted==='undefined' && !!document.querySelector('#app h1')");
            js("window.persisted=null;let readCheck=indexedDB.open('nho-native-ui-test');readCheck.onsuccess=()=>{let tx=readCheck.result.transaction('checks');let v=tx.objectStore('checks').get('sentinel');v.onsuccess=()=>window.persisted=v.result==='kept';tx.oncomplete=()=>readCheck.result.close()}");until("window.persisted===true");
            js("location.hash='#study'");until("!!document.querySelector('.study-choice')");js("document.querySelector('[data-act=start-session]').click()");until("!!document.querySelector('.review') && getComputedStyle(document.querySelector('.review')).opacity==='1'");
            screenshot("app-study");
        }finally{runTestOnUiThread(()->activity.finish());}
    }
}



