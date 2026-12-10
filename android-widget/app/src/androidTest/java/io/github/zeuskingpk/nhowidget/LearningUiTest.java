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
    @Override protected void setUp()throws Exception{super.setUp();AppUpdates.networkEnabled=false;}
    @Override protected void tearDown()throws Exception{AppUpdates.networkEnabled=true;super.tearDown();}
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
            // The data extension loads through the same app origin and existing IndexedDB.
            js("window.vocabularyCheck=null;let vc=indexedDB.open('nho-learning');vc.onsuccess=()=>{const tx=vc.result.transaction('data');const r=tx.objectStore('data').get('state');r.onsuccess=()=>window.vocabularyCheck=r.result.version===1&&r.result.vocabularyVersion===1&&r.result.cards.some(c=>c.vocabulary&&c.learning);tx.oncomplete=()=>vc.result.close()}");until("window.vocabularyCheck===true");
            // Real IndexedDB survives a WebView reload. No personal account is used by this test.
            js("window.persisted=false;let q=indexedDB.open('nho-native-ui-test',1);q.onupgradeneeded=()=>q.result.createObjectStore('checks');q.onsuccess=()=>{let tx=q.result.transaction('checks','readwrite');tx.objectStore('checks').put('kept','sentinel');tx.oncomplete=()=>{q.result.close();window.persisted=true}};");until("window.persisted===true");
            runTestOnUiThread(()->activity.web.reload());until("typeof window.persisted==='undefined' && !!document.querySelector('#app h1')");
            js("window.persisted=null;let readCheck=indexedDB.open('nho-native-ui-test');readCheck.onsuccess=()=>{let tx=readCheck.result.transaction('checks');let v=tx.objectStore('checks').get('sentinel');v.onsuccess=()=>window.persisted=v.result==='kept';tx.oncomplete=()=>readCheck.result.close()}");until("window.persisted===true");
            js("location.hash='#study'");until("!!document.querySelector('.study-choice')");js("document.querySelector('[data-act=start-session]').click()");until("!!document.querySelector('.review') && getComputedStyle(document.querySelector('.review')).opacity==='1'");
            screenshot("app-study");
        }finally{runTestOnUiThread(()->activity.finish());}
    }
    void collectAssets(android.content.res.AssetManager assets,String path,java.util.zip.ZipOutputStream zip,boolean broken)throws Exception{
        for(String name:assets.list(path)){
            String full=path+"/"+name;
            if(assets.list(full).length>0){collectAssets(assets,full,zip,broken);continue;}
            byte[] data;try(InputStream in=assets.open(full);ByteArrayOutputStream out=new ByteArrayOutputStream()){byte[] b=new byte[16384];int n;while((n=in.read(b))!=-1)out.write(b,0,n);data=out.toByteArray();}
            if(full.equals("www/index.html"))data=(broken?"<html><body>broken-test</body></html>":new String(data,java.nio.charset.StandardCharsets.UTF_8).replace("</head>","<meta name='nho-ota-test' content='yes'></head>")).getBytes(java.nio.charset.StandardCharsets.UTF_8);
            zip.putNextEntry(new java.util.zip.ZipEntry(full.substring(4)));zip.write(data);zip.closeEntry();
        }
    }
    String stageUpdate(Context c,AppUpdates updater,boolean broken)throws Exception{
        ByteArrayOutputStream out=new ByteArrayOutputStream();try(java.util.zip.ZipOutputStream zip=new java.util.zip.ZipOutputStream(out)){collectAssets(c.getAssets(),"www",zip,broken);}
        byte[] data=out.toByteArray();String id=UpdateArchive.hash(data);updater.stage(data,id);updater.prefs.edit().putString("pending",id).commit();return id;
    }
    void launchStudy(Context c){activity=(LearningActivity)getInstrumentation().startActivitySync(new Intent(c,LearningActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));}
    void stopStudy()throws Throwable{runTestOnUiThread(()->activity.finish());getInstrumentation().waitForIdleSync();Thread.sleep(300);}
    public void testAutomaticUpdatePreservesStudyDataAndRollsBackBadBoot()throws Throwable{
        Context c=getInstrumentation().getTargetContext();AppUpdates updates=new AppUpdates(c);updates.prefs.edit().clear().commit();
        try{
            launchStudy(c);until("!!document.querySelector('#app h1')");
            js("window.otaSaved=false;let q=indexedDB.open('nho-learning');q.onsuccess=()=>{const tx=q.result.transaction('data','readwrite');tx.objectStore('data').put({cards:['personal-card'],logs:[{correct:true}],streak:7},'ota-test');tx.oncomplete=()=>{q.result.close();window.otaSaved=true}}");until("window.otaSaved===true");
            String good=stageUpdate(c,updates,false);
            // Staging a new version cannot change code underneath the ongoing session.
            assertEquals("null",js("document.querySelector('meta[name=nho-ota-test]')"));
            stopStudy();launchStudy(c);until("!!document.querySelector('meta[name=nho-ota-test]') && !!document.querySelector('#app h1')");
            assertEquals("\""+LearningActivity.ORIGIN+"\"",js("location.origin"));
            for(int i=0;i<30&&!updates.prefs.getString("trial","").isEmpty();i++)Thread.sleep(100);
            assertEquals("",updates.prefs.getString("trial",""));assertEquals(good,updates.prefs.getString("active",""));
            js("window.pdfUpdate=null;import('https://appassets.androidplatform.net/assets/www/vendor/pdf.min.mjs').then(m=>window.pdfUpdate=typeof m.getDocument==='function').catch(e=>window.pdfUpdate=String(e))");until("window.pdfUpdate!==null");assertEquals("PDF module after update: "+js("window.pdfUpdate"),"true",js("window.pdfUpdate===true"));
            js("window.otaKept=false;let q=indexedDB.open('nho-learning');q.onsuccess=()=>{let tx=q.result.transaction('data');let r=tx.objectStore('data').get('ota-test');r.onsuccess=()=>window.otaKept=r.result.cards[0]==='personal-card'&&r.result.logs[0].correct&&r.result.streak===7;tx.oncomplete=()=>q.result.close()}");until("window.otaKept===true");
            String bad=stageUpdate(c,updates,true);stopStudy();launchStudy(c);until("document.body.innerText==='broken-test'");
            stopStudy();launchStudy(c);until("!!document.querySelector('meta[name=nho-ota-test]') && !!document.querySelector('#app h1')");
            assertEquals(good,updates.prefs.getString("active",""));assertEquals(bad,updates.prefs.getString("bad",""));
            js("window.otaKept=false;let q=indexedDB.open('nho-learning');q.onsuccess=()=>{let tx=q.result.transaction('data');let r=tx.objectStore('data').get('ota-test');r.onsuccess=()=>window.otaKept=r.result.streak===7;tx.oncomplete=()=>q.result.close()}");until("window.otaKept===true");
        }finally{if(activity!=null)stopStudy();updates.prefs.edit().clear().commit();}
    }
}
