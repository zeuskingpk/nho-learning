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
            js("location.hash='#study'");until("!!document.querySelector('.study-choice')");js("[...document.querySelectorAll('.study-choice')].find(d=>d.querySelector('h3').innerText.includes('Công thức Toán')).querySelector('[data-act=start-session]').click()");until("!!document.querySelector('.review') && getComputedStyle(document.querySelector('.review')).opacity==='1'");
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

    public void testVocabularyStagesResumeAndMobileDock()throws Throwable{
        Context c=getInstrumentation().getTargetContext();activity=(LearningActivity)getInstrumentation().startActivitySync(new Intent(c,LearningActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        try{
            until("!!document.querySelector('#app h1')");
            js("window.seeded=false;Promise.all([import('https://appassets.androidplatform.net/assets/www/vocabulary-model.js'),import('https://appassets.androidplatform.net/assets/www/learning-session-store.js')]).then(([v,m])=>{const state=v.migrateVocabulary({version:1,settings:{goal:20,newLimit:10},decks:[{id:'test-en',name:'Luyện từ thử nghiệm',subject:'Tiếng Anh',englishSide:'front',description:''}],cards:['apple','bread','chair','dance','eagle','factory','garden'].map((front,i)=>({id:'tc'+i,deckId:'test-en',front,back:'nghĩa '+i,note:'IPA: /test/\\nVí dụ: An example.',tags:'',seen:i>4,due:i>4?Date.now()+86400000:0,ease:2.5,reps:i>4?1:0,interval:0,lapses:0})),logs:[]});const r=indexedDB.open('nho-learning');r.onsuccess=()=>{const tx=r.result.transaction('data','readwrite'),s=tx.objectStore('data'),old=s.get('state');old.onsuccess=()=>{s.put(old.result,'ui-original');s.put(state,'state')};tx.oncomplete=()=>{r.result.close();window.seeded=true}}})");until("window.seeded===true");
            runTestOnUiThread(()->activity.web.reload());until("typeof window.seeded==='undefined' && !!document.querySelector('#app h1')");
            js("location.hash='#study/test-en'");until("!!document.querySelector('[data-vocab=start]')");js("document.querySelector('[data-vocab=start]').click()");until("!!document.querySelector('.vocab-study[data-kind=L0]')");
            assertEquals("true",js("document.querySelector('#review-next-dock [data-vocab=continue]')!==null"));
            screenshot("app-vocab-L0");
            for(int i=0;i<5;i++){js("document.querySelector('[data-vocab=continue]').click()");final int turn=i+1;until("!document.querySelector('[data-vocab=continue]') || document.querySelector('.vocab-stage').innerText.includes('Lượt "+(turn+1)+"')");}
            until("!!document.querySelector('.vocab-study[data-kind=L1]')");
            js("let b=[...document.querySelectorAll('[data-vocab=choice]')].find(b=>b.innerText.includes('nghĩa 0'));document.body.dispatchEvent(new KeyboardEvent('keydown',{key:String(Number(b.dataset.index)+1),bubbles:true}))");until("!!document.querySelector('.vocab-feedback.correct')");screenshot("app-vocab-feedback");
            js("window.vocabReloadMarker=1");runTestOnUiThread(()->activity.web.reload());until("typeof window.vocabReloadMarker==='undefined' && !!document.querySelector('.vocab-feedback.correct')");assertEquals("Dock after reload: "+js("JSON.stringify({hash:location.hash,width:innerWidth,dock:document.querySelector('#review-next-dock')?.innerHTML})"),"true",js("document.querySelector('#review-next-dock [data-vocab=next]')!==null"));
            // Prepare a legitimate L2 queue and one already-played listen. Audio engines are covered separately.
            js("window.l2seed=false;Promise.all([import('https://appassets.androidplatform.net/assets/www/vocabulary-model.js'),import('https://appassets.androidplatform.net/assets/www/learning-session-store.js')]).then(([v,m])=>{let r=indexedDB.open('nho-learning');r.onsuccess=()=>{let tx=r.result.transaction('data','readwrite'),s=tx.objectStore('data'),q=s.get('state');q.onsuccess=()=>{let st=q.result;st.cards.find(c=>c.id==='tc0').learning={...st.cards.find(c=>c.id==='tc0').learning,state:'learning',step:'L2'};let lesson=m.openLearningRecord(st,{id:'audio-test',deckId:'test-en',now:Date.now()});lesson.screen.listens=1;st.vocabularySessions=[lesson];s.put(st,'state')};tx.oncomplete=()=>{r.result.close();window.l2seed=true}}})");until("window.l2seed===true");js("location.hash='#learn/audio-test'");runTestOnUiThread(()->activity.web.reload());until("!!document.querySelector('.vocab-study[data-kind=L2]')");
            assertEquals("false",js("document.querySelector('.vocab-study').innerText.includes('apple') || document.querySelector('.vocab-study').innerText.includes('nghĩa 0')"));screenshot("app-vocab-L2");
            js("document.querySelector('#vocab-answer').value='apple';document.querySelector('#vocab-answer-form').requestSubmit()");until("!!document.querySelector('.vocab-feedback.correct')");
            assertEquals("true",js("document.documentElement.scrollWidth<=innerWidth+1"));
            js("document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))");until("!document.querySelector('.vocab-feedback')");
        }finally{
            js("window.restored=false;let r=indexedDB.open('nho-learning');r.onsuccess=()=>{let tx=r.result.transaction('data','readwrite'),s=tx.objectStore('data'),q=s.get('ui-original');q.onsuccess=()=>{if(q.result)s.put(q.result,'state')};tx.oncomplete=()=>{r.result.close();window.restored=true}}");until("window.restored===true");
            runTestOnUiThread(()->activity.finish());
        }
    }

    void seedGradingLesson(String word,String step,String id)throws Throwable{
        js("window.gradingSeeded=false;Promise.all([import('https://appassets.androidplatform.net/assets/www/vocabulary-model.js'),import('https://appassets.androidplatform.net/assets/www/learning-session-store.js')]).then(([v,m])=>{const st=v.migrateVocabulary({version:1,settings:{goal:20,newLimit:10},decks:[{id:'grade-en',name:'Kiểm tra cách viết',subject:'Tiếng Anh',englishSide:'front',description:''}],cards:['"+word+"','factory','garden'].map((front,i)=>({id:'gc'+i,deckId:'grade-en',front,back:i===0?'từ đang luyện':'nghĩa '+i,note:'',tags:'',seen:i>0,due:123456789,ease:2.5,reps:i>0?1:0,interval:7,lapses:0})),logs:[]});st.cards[0].learning={...st.cards[0].learning,state:'learning',step:'"+step+"'};const row=m.openLearningRecord(st,{id:'"+id+"',deckId:'grade-en',now:Date.now()});row.screen.listens='"+step+"'==='L2'?1:0;st.vocabularySessions=[row];const r=indexedDB.open('nho-learning');r.onsuccess=()=>{const tx=r.result.transaction('data','readwrite'),store=tx.objectStore('data');store.put(st,'state');tx.oncomplete=()=>{r.result.close();window.gradingSeeded=true}}})");until("window.gradingSeeded===true");
        js("location.hash='#learn/"+id+"'");runTestOnUiThread(()->activity.web.reload());until("typeof window.gradingSeeded==='undefined' && !!document.querySelector('.vocab-study[data-kind="+step+"]')");
    }
    public void testGradingTyposHomophonesAndReload()throws Throwable{
        Context c=getInstrumentation().getTargetContext();activity=(LearningActivity)getInstrumentation().startActivitySync(new Intent(c,LearningActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        try{
            until("!!document.querySelector('#app h1')");
            js("window.gradingBackup=false;let r=indexedDB.open('nho-learning');r.onsuccess=()=>{let tx=r.result.transaction('data','readwrite'),store=tx.objectStore('data'),q=store.get('state');q.onsuccess=()=>store.put(q.result,'grading-original');tx.oncomplete=()=>{r.result.close();window.gradingBackup=true}}");until("window.gradingBackup===true");
            seedGradingLesson("apple","L3","grade-typo");
            js("document.querySelector('#vocab-answer').value='aple';document.querySelector('#vocab-answer-form').requestSubmit()");until("!!document.querySelector('.vocab-feedback.partial .grade-comparison ins')");
            assertEquals("true",js("document.querySelector('.vocab-feedback h2').innerText.includes('Gần đúng') && document.querySelector('#review-next-dock [data-vocab=next]')!==null"));
            js("document.querySelector('.vocab-feedback').scrollIntoView({block:'start'})");Thread.sleep(200);screenshot("app-grading-typo");
            js("window.gradeReload=1");runTestOnUiThread(()->activity.web.reload());until("typeof window.gradeReload==='undefined' && !!document.querySelector('.vocab-feedback.partial .grade-comparison ins')");
            js("window.gradeSaved=null;let r=indexedDB.open('nho-learning');r.onsuccess=()=>{let tx=r.result.transaction('data'),q=tx.objectStore('data').get('state');q.onsuccess=()=>{const st=q.result,c=st.cards.find(c=>c.id==='gc0'),log=st.logs.at(-1);window.gradeSaved=log.grade===1&&!log.correct&&log.vocabularyGrade.outcome==='typo'&&c.due===123456789&&c.learning.skillErrors.spelling===1};tx.oncomplete=()=>r.result.close()}");until("window.gradeSaved===true");
            seedGradingLesson("stationary","L2","grade-homophone");
            js("document.querySelector('#vocab-answer').value='stationery';document.querySelector('#vocab-answer-form').requestSubmit()");until("!!document.querySelector('.vocab-feedback.partial')");
            assertEquals("true",js("document.querySelector('.vocab-feedback h2').innerText.includes('Đúng âm')"));
            js("document.querySelector('.vocab-feedback').scrollIntoView({block:'start'})");Thread.sleep(200);screenshot("app-grading-homophone");
            assertEquals("true",js("document.documentElement.scrollWidth<=innerWidth+1"));
            seedGradingLesson("stationary","L3","grade-meaning");
            js("document.querySelector('#vocab-answer').value='stationery';document.querySelector('#vocab-answer-form').requestSubmit()");until("!!document.querySelector('.vocab-feedback.incorrect')");
            assertEquals("true",js("document.querySelector('.vocab-feedback h2').innerText.includes('khác nghĩa')"));
            seedGradingLesson("color","L3","grade-variant");
            js("document.querySelector('#vocab-answer').value='colour';document.querySelector('#vocab-answer-form').requestSubmit()");until("!!document.querySelector('.vocab-feedback.correct')");
            assertEquals("true",js("document.querySelector('.vocab-feedback').innerText.includes('được chấp nhận')"));
        }finally{
            js("window.gradeRestored=false;let r=indexedDB.open('nho-learning');r.onsuccess=()=>{let tx=r.result.transaction('data','readwrite'),store=tx.objectStore('data'),q=store.get('grading-original');q.onsuccess=()=>{if(q.result)store.put(q.result,'state')};tx.oncomplete=()=>{r.result.close();window.gradeRestored=true}}");until("window.gradeRestored===true");
            runTestOnUiThread(()->activity.finish());
        }
    }

    public void testEnglishReviewCorrectsMistakeAndKeepsNote()throws Throwable{
        Context c=getInstrumentation().getTargetContext();activity=(LearningActivity)getInstrumentation().startActivitySync(new Intent(c,LearningActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        try {
            until("!!document.querySelector('.english-hub a[href=\"#english/listen\"]')");
            js("window.reviewSeeded=false;let r=indexedDB.open('nho-learning');r.onsuccess=()=>{let tx=r.result.transaction('data','readwrite'),s=tx.objectStore('data'),q=s.get('state');q.onsuccess=()=>{s.put(q.result,'english-review-original');const st=q.result;st.decks.push({id:'english-ui-test',name:'Bộ thử Tiếng Anh',subject:'Tiếng Anh',description:'',englishSide:'front'});st.cards.push({id:'test-pineapple',deckId:'english-ui-test',front:'pineapple',back:'quả dứa',note:'',tags:'',seen:true,due:123456789,reps:3,interval:7,lapses:0,ease:2.5});st.logs.push({eventId:'english-review-fail-test',cardId:'test-pineapple',time:Date.now()-1000,isNew:false,grade:0,correct:false});s.put(st,'state')};tx.oncomplete=()=>{r.result.close();window.reviewSeeded=true}}");until("window.reviewSeeded===true");
            js("location.hash='#english/mistakes'");runTestOnUiThread(()->activity.web.reload());until("typeof window.reviewSeeded==='undefined' && !!document.querySelector('#vocab-review-note-test-pineapple')");
            js("const f=document.querySelector('#vocab-review-note-test-pineapple');f.elements.note.value='nhớ hai phần của từ';f.requestSubmit()");until("document.querySelector('#toast').textContent.includes('Đã lưu ghi chú')");
            js("location.hash='#english/retry'");until("!!document.querySelector('#english-practice-answer')");
            js("document.querySelector('#english-practice-answer').value='pineaple';document.querySelector('#vocab-review-form').requestSubmit()");until("!!document.querySelector('.vocab-feedback.partial')");
            assertEquals("true",js("!!document.querySelector('#review-next-dock [data-eng=next]')"));
            js("document.querySelector('[data-eng=next]').click()");until("!!document.querySelector('#english-practice-answer')");
            js("document.querySelector('#english-practice-answer').value='pineapple';document.querySelector('#vocab-review-form').requestSubmit()");until("!!document.querySelector('.vocab-feedback.correct')");
            js("location.hash='#english/mistakes'");until("document.querySelector('#app h1').innerText==='Từ sai cuối ngày' && !document.querySelector('#vocab-review-note-test-pineapple')");
            js("location.hash='#deck/english-ui-test'");until("document.querySelector('#app').innerText.includes('nhớ hai phần của từ')");
            js("location.hash='#english/listen/english-ui-test'");until("!!document.querySelector('[data-eng=play]')");
            assertEquals("true",js("!document.querySelector('#english-practice-answer') && !document.querySelector('.english-practice').innerText.includes('pineapple')"));
        } finally {
            js("window.reviewRestored=false;let r=indexedDB.open('nho-learning');r.onsuccess=()=>{let tx=r.result.transaction('data','readwrite'),s=tx.objectStore('data'),q=s.get('english-review-original');q.onsuccess=()=>{if(q.result)s.put(q.result,'state')};tx.oncomplete=()=>{r.result.close();window.reviewRestored=true}}");until("window.reviewRestored===true");
            runTestOnUiThread(()->activity.finish());
        }
    }

    public void testDailyVocabularySettingsAndDueFirst()throws Throwable{
        Context c=getInstrumentation().getTargetContext();activity=(LearningActivity)getInstrumentation().startActivitySync(new Intent(c,LearningActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        try {
            until("!!document.querySelector('.english-hub')");
            js("window.dailySeed=false;let r=indexedDB.open('nho-learning');r.onsuccess=()=>{let tx=r.result.transaction('data','readwrite'),s=tx.objectStore('data'),q=s.get('state');q.onsuccess=()=>{s.put(q.result,'daily-original');const st=q.result;st.logs=[];st.vocabularySessions=[];st.decks.push({id:'daily-ui',name:'Tiếng Anh thử hạn mức',subject:'Tiếng Anh',description:'',englishSide:'front'});st.cards.push(...['papaya','peach','plum'].map((front,i)=>({id:'daily-test-'+i,deckId:'daily-ui',front,back:'nghĩa thử '+i,note:'',tags:'',seen:i===0,due:i===0?1:0,reps:i===0?3:0,interval:1,lapses:0,ease:2.5})));s.put(st,'state')};tx.oncomplete=()=>{r.result.close();window.dailySeed=true}}");until("window.dailySeed===true");
            js("location.hash='#settings'");runTestOnUiThread(()->activity.web.reload());until("typeof window.dailySeed==='undefined' && !!document.querySelector('[name=englishNewLimit]')");
            js("let form=document.querySelector('#settings-form');form.elements.englishNewLimit.value='1';form.requestSubmit()");until("document.querySelector('#toast').textContent.includes('Đã lưu')");
            js("location.hash='#study/daily-ui'");until("!!document.querySelector('[data-vocab=start][data-deck=daily-ui]')");js("document.querySelector('[data-vocab=start][data-deck=daily-ui]').click()");
            until("location.hash==='#english/due/daily-ui' && !!document.querySelector('#english-practice-answer')");
            js("document.querySelector('#english-practice-answer').value='papaya';document.querySelector('#vocab-review-form').requestSubmit()");until("!!document.querySelector('.vocab-feedback.correct')");
            js("document.querySelector('[data-eng=next]').click()");until("!!document.querySelector('[data-after-due=yes]')");
            js("document.querySelector('[data-after-due=yes]').click()");until("location.hash.startsWith('#learn/') && !!document.querySelector('.vocab-study[data-kind=L0]')");
            assertEquals("true",js("document.querySelector('.vocab-header').innerText.includes('1/1') && document.querySelector('.vocab-card').innerText.includes('peach')"));
            js("(()=>{window.savedQuota=null;let r=indexedDB.open('nho-learning');r.onsuccess=()=>{let tx=r.result.transaction('data'),q=tx.objectStore('data').get('state');q.onsuccess=()=>{const st=q.result;window.savedQuota=st.settings.englishNewLimit===1&&st.logs.filter(l=>l.vocabularyIntro==='peach').length===1&&st.cards.find(c=>c.id==='daily-test-0').due===1};tx.oncomplete=()=>r.result.close()}})()");until("window.savedQuota===true");
        } finally {
            js("(()=>{window.dailyRestored=false;let r=indexedDB.open('nho-learning');r.onsuccess=()=>{let tx=r.result.transaction('data','readwrite'),s=tx.objectStore('data'),q=s.get('daily-original');q.onsuccess=()=>{if(q.result)s.put(q.result,'state')};tx.oncomplete=()=>{r.result.close();window.dailyRestored=true}}})()");until("window.dailyRestored===true");
            runTestOnUiThread(()->activity.finish());
        }
    }

    public void testEnglishDashboardPlanResumesAfterReload()throws Throwable{
        Context c=getInstrumentation().getTargetContext();
        activity=(LearningActivity)getInstrumentation().startActivitySync(new Intent(c,LearningActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        try{
            until("!!document.querySelector('.english-hub')");
            js("(()=>{window.planSeed=false;const r=indexedDB.open('nho-learning');r.onsuccess=()=>{const tx=r.result.transaction('data','readwrite'),store=tx.objectStore('data'),q=store.get('state');q.onsuccess=()=>{store.put(q.result,'plan-test-original');const st=q.result;st.englishPlans=[];st.logs=[];st.decks.push({id:'plan-ui-deck',name:'Tiếng Anh thử kế hoạch',subject:'Tiếng Anh',description:'',englishSide:'front'});st.cards.push(...['marigold','blueberry'].map((front,i)=>({id:'plan-test-'+i,deckId:'plan-ui-deck',front,back:'nghĩa '+i,note:'',tags:'',seen:true,due:Date.now()-(2-i)*86400000,reps:3,interval:1,lapses:0,ease:2.5})));store.put(st,'state')};tx.oncomplete=()=>{r.result.close();window.planSeed=true}}})()");until("window.planSeed===true");
            js("location.hash='#english'");runTestOnUiThread(()->activity.web.reload());until("typeof window.planSeed==='undefined' && !!document.querySelector('#vocab-plan-form')");
            js("(()=>{const f=document.querySelector('#vocab-plan-form');f.elements.minutes.value='2';f.requestSubmit()})()");
            until("location.hash.startsWith('#english/plan/') && !!document.querySelector('#english-practice-answer')");
            js("document.querySelector('#english-practice-answer').value='marigold';document.querySelector('#vocab-review-form').requestSubmit()");
            until("!!document.querySelector('.vocab-feedback.correct')");
            js("location.hash='#english'");until("document.querySelector('.english-dashboard').innerText.includes('1/2 câu đã làm')");
            js("window.planReload=1");runTestOnUiThread(()->activity.web.reload());until("typeof window.planReload==='undefined' && document.querySelector('.english-dashboard')?.innerText.includes('1/2 câu đã làm')");
            js("document.querySelector('.english-dashboard a[href^=\"#english/plan/\"]').click()");
            until("!!document.querySelector('.english-practice [data-eng=play]')");
            assertEquals("true",js("!document.querySelector('.english-practice').innerText.includes('blueberry') && document.documentElement.scrollWidth<=innerWidth+1"));
        }finally{
            js("(()=>{window.planRestored=false;const r=indexedDB.open('nho-learning');r.onsuccess=()=>{const tx=r.result.transaction('data','readwrite'),store=tx.objectStore('data'),q=store.get('plan-test-original');q.onsuccess=()=>{if(q.result)store.put(q.result,'state')};tx.oncomplete=()=>{r.result.close();window.planRestored=true}}})()");until("window.planRestored===true");
            runTestOnUiThread(()->activity.finish());
        }
    }

    public void testGrammarExercisesAndScheduledReview()throws Throwable{
        Context c=getInstrumentation().getTargetContext();
        activity=(LearningActivity)getInstrumentation().startActivitySync(new Intent(c,LearningActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        try{
            until("!!document.querySelector('.english-hub a[href=\"#grammar\"]')");
            js("document.querySelector('.english-hub a[href=\"#grammar\"]').click()");
            until("!!document.querySelector('a[href=\"#grammar/present-simple\"]')");
            js("document.querySelector('a[href=\"#grammar/present-simple\"]').click()");
            until("!!document.querySelector('.grammar-rule')");
            js("document.querySelector('a[href=\"#grammar/present-simple/present-simple-1\"]').click()");
            until("!!document.querySelector('#grammar-answer-form')");
            assertEquals("true",js("!document.querySelector('.grammar-question').innerText.includes('My brother studies English every night.')"));
            js("(()=>{const f=document.querySelector('#grammar-answer-form');f.elements.answer.value='My brother studies English every night.';f.requestSubmit()})()");
            until("!!document.querySelector('.grammar-question .vocab-feedback.correct')");
            assertEquals("true",js("!!document.querySelector('#review-next-dock [data-grammar-next]')"));
            js("document.querySelector('[data-grammar-next]').click()");
            until("location.hash.endsWith('/present-simple-2') && !!document.querySelector('#grammar-answer-form')");
            js("(()=>{const f=document.querySelector('#grammar-answer-form');f.elements.answer.value='Does she walks to school?';f.requestSubmit()})()");
            until("!!document.querySelector('.grammar-question .vocab-feedback.incorrect')");
            js("(()=>{window.grammarPersisted=false;const r=indexedDB.open('nho-learning');r.onsuccess=()=>{const tx=r.result.transaction('data','readwrite'),store=tx.objectStore('data'),q=store.get('state');q.onsuccess=()=>{const st=q.result;store.put(st,'grammar-original');const first=st.grammarAttempts.find(a=>a.itemId==='present-simple-1'),second=st.grammarAttempts.find(a=>a.itemId==='present-simple-2');if(first?.correct===true&&second?.correct===false){second.time-=3600000;store.put(st,'state');tx.oncomplete=()=>{r.result.close();window.grammarPersisted=true}}}}})()");until("window.grammarPersisted===true");
            js("location.hash='#grammar'");runTestOnUiThread(()->activity.web.reload());
            until("typeof window.grammarPersisted==='undefined' && !!document.querySelector('a[href=\"#grammar/review/present-simple-2\"]')");
            assertEquals("true",js("document.documentElement.scrollWidth<=innerWidth+1"));
        }finally{
            js("(()=>{window.grammarRestored=false;const r=indexedDB.open('nho-learning');r.onsuccess=()=>{const tx=r.result.transaction('data','readwrite'),store=tx.objectStore('data'),q=store.get('grammar-original');q.onsuccess=()=>{if(q.result)store.put(q.result,'state')};tx.oncomplete=()=>{r.result.close();window.grammarRestored=true}}})()");until("window.grammarRestored===true");
            runTestOnUiThread(()->activity.finish());
        }
    }

    public void testComprehensionTranscriptGateAndReadingHistory()throws Throwable{
        Context c=getInstrumentation().getTargetContext();
        activity=(LearningActivity)getInstrumentation().startActivitySync(new Intent(c,LearningActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        try{
            until("!!document.querySelector('.english-hub a[href=\"#comprehension/listen\"]')");
            js("location.hash='#comprehension/lesson/room-change'");until("!!document.querySelector('#comprehension-player')");
            assertEquals("true",js("document.querySelector('#comprehension-submit').disabled && !document.body.innerText.includes('not room twenty')"));
            // Playback routing and counters are verified with a stub in the JS suite.
            // The isolated emulator does not need a downloaded voice to verify submission.
            js("localStorage.setItem('nho-comprehension-draft:room-change',JSON.stringify({listens:2,answers:[null,null]}));window.comprehensionReload=1");
            runTestOnUiThread(()->activity.web.reload());until("typeof window.comprehensionReload==='undefined' && !!document.querySelector('#comprehension-submit:not(:disabled)')");
            assertEquals("true",js("!document.body.innerText.includes('not room twenty')"));
            js("(()=>{const f=document.querySelector('#comprehension-answer');f.elements.q0.value='9:15';f.querySelector('[name=q1][value=\"1\"]').click();f.requestSubmit()})()");
            until("location.hash.startsWith('#comprehension/result/') && !!document.querySelector('.comprehension-panel details')");
            js("document.querySelector('.comprehension-panel details summary').click()");until("document.body.innerText.includes('not room twenty') && document.body.innerText.includes('2/2 câu đúng')");
            js("location.hash='#comprehension/lesson/bus-note'");until("!!document.querySelector('[name=summary]')");
            js("(()=>{const f=document.querySelector('#comprehension-answer');document.querySelector('[data-reading-mark]').click();f.querySelector('[name=q0][value=\"0\"]').click();f.querySelector('[name=q1][value=\"1\"]').click();f.elements.summary.value='Meet early and bring water.';f.requestSubmit()})()");
            until("document.body.innerText.includes('Meet early and bring water.') && !!document.querySelector('.comprehension-paragraph.marked')");
            js("window.readReload=1");runTestOnUiThread(()->activity.web.reload());
            until("typeof window.readReload==='undefined' && document.body.innerText.includes('Meet early and bring water.')");
            assertEquals("true",js("document.documentElement.scrollWidth<=innerWidth+1"));
        }finally{runTestOnUiThread(()->activity.finish());}
    }

    public void testWritingDraftAndSpeakingRecording()throws Throwable{
        Context c=getInstrumentation().getTargetContext();
        shell("pm grant "+c.getPackageName()+" android.permission.RECORD_AUDIO");
        launchStudy(c);
        try{
            until("!!document.querySelector('.english-hub a[href=\"#production/write\"]')");
            js("document.querySelector('.english-hub a[href=\"#production/write\"]').click()");
            until("!!document.querySelector('a[href^=\"#production/lesson/\"]')");
            js("document.querySelector('a[href^=\"#production/lesson/\"]').click()");
            until("!!document.querySelector('#production-form [name=draft]')");
            js("(()=>{const f=document.querySelector('#production-form');f.elements.draft.value='I study English after class.';f.elements.draft.dispatchEvent(new Event('input',{bubbles:true}));f.querySelector('[name=check]').click();window.productionReload=1})()");
            until("document.querySelector('#production-count').textContent==='5'");
            runTestOnUiThread(()->activity.web.reload());
            until("!window.productionReload && document.querySelector('#production-form [name=draft]')?.value==='I study English after class.'");
            assertEquals("true",js("!!document.querySelector('#production-form [name=check]:checked')"));
            js("document.querySelector('#production-form').requestSubmit()");
            until("location.hash.startsWith('#production/result/') && document.querySelector('#app').innerText.includes('I study English after class.')");
            js("location.hash='#production/speaking/leave-message'");
            until("!!document.querySelector('[data-production=record]:not(:disabled)')");
            js("(()=>{const media=navigator.mediaDevices, gum=media.getUserMedia.bind(media);media.getUserMedia=constraints=>gum(constraints).catch(e=>{window.captureError=e.name+': '+e.message;throw e});document.querySelector('[data-production=record]').click()})()");
            until("!!window.captureError || document.querySelector('[data-production=record]').textContent.includes('Dừng ghi')");
            assertEquals("Android microphone initialization", "null",js("window.captureError || null"));
            Thread.sleep(1300);
            js("document.querySelector('[data-production=record]').click()");
            until("!!document.querySelector('#production-playback audio') && !document.querySelector('#production-submit').disabled");
            js("document.querySelector('#production-form').requestSubmit()");
            until("!!document.querySelector('#production-result-audio audio')");
            js("window.productionReload=1");runTestOnUiThread(()->activity.web.reload());
            until("!window.productionReload && !!document.querySelector('#production-result-audio audio')");
            assertEquals("true",js("document.documentElement.scrollWidth<=innerWidth+1"));
        }finally{stopStudy();}
    }

    public void testNewCardReviewAndFlameReachNativeSummary()throws Throwable{
        Context context=getInstrumentation().getTargetContext();
        SharedPreferences preferences=Vault.prefs(context);
        String priorSummary=preferences.getString("summary",null),priorError=preferences.getString("error",null);
        long priorUpdatedAt=preferences.getLong("updatedAt",0);
        launchStudy(context);
        try{
            until("!!document.querySelector('#app h1')");
            js("""
              (()=>{const r=indexedDB.open('nho-learning');r.onsuccess=()=>{
                const tx=r.result.transaction('data','readwrite'),s=tx.objectStore('data'),q=s.get('state');
                q.onsuccess=()=>{const st=q.result;s.put(st,'sync-android-original');st.decks.push({id:'sync-android-test',name:'Đồng bộ thử',subject:'Toán',description:''});s.put(st,'state');};
                tx.oncomplete=()=>{r.result.close();window.syncAndroidSeeded=true};
              }})()
              """);
            until("window.syncAndroidSeeded===true");
            js("location.hash='#deck/sync-android-test'");
            runTestOnUiThread(()->activity.web.reload());
            until("!window.syncAndroidSeeded && !!document.querySelector('[data-act=card-new]')");
            js("document.querySelector('[data-act=card-new]').click()");
            until("!!document.querySelector('#card-form')");
            js("(()=>{const f=document.querySelector('#card-form');f.elements.front.value='Thẻ mới Android thử';f.elements.back.value='Đáp án Android thử';f.requestSubmit()})()");
            until("document.querySelector('#card-list')?.innerText.includes('Thẻ mới Android thử')");
            js("location.hash='#study/sync-android-test'");
            until("!!document.querySelector('[data-act=start-session][data-id=sync-android-test]')");
            js("document.querySelector('[data-act=start-session][data-id=sync-android-test]').click()");
            until("!!document.querySelector('#flip-card')");
            js("document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}))");
            until("document.querySelector('.top .sub')?.textContent.includes('Lượt 2')");
            js("""
              (()=>{const r=indexedDB.open('nho-learning');r.onsuccess=()=>{
                const q=r.result.transaction('data').objectStore('data').get('state');
                q.onsuccess=async()=>{
                  const payload=q.result,card=payload.cards.find(c=>c.front==='Thẻ mới Android thử');
                  const answer=payload.logs.find(log=>log.cardId===card?.id&&log.correct);
                  if(!answer||card.proficiency.attempts!==1){window.nativeSummaryResult='missing review';return;}
                  try{
                    const native=await import('https://appassets.androidplatform.net/assets/www/native-host.js');
                    await native.nativePublished(payload);
                    window.nativeSummaryResult='saved';
                  }catch(error){window.nativeSummaryResult=String(error);}
                };
              }})()
              """);
            until("typeof window.nativeSummaryResult==='string'");
            assertEquals("Android local review and widget confirmation", "\"saved\"",js("window.nativeSummaryResult"));
            JSONObject summary=new JSONObject(preferences.getString("summary","{}"));
            assertTrue(StudySummary.studiedToday(summary,System.currentTimeMillis()));
            assertTrue(StudySummary.streak(summary,System.currentTimeMillis())>=1);
        }finally{
            js("""
              (()=>{const r=indexedDB.open('nho-learning');r.onsuccess=()=>{
                const tx=r.result.transaction('data','readwrite'),s=tx.objectStore('data'),q=s.get('sync-android-original');
                q.onsuccess=()=>{if(q.result)s.put(q.result,'state');s.delete('sync-android-original');};
                tx.oncomplete=()=>{r.result.close();window.syncAndroidRestored=true};
              }})()
              """);
            until("window.syncAndroidRestored===true");
            preferences.edit().putString("summary",priorSummary).putString("error",priorError).putLong("updatedAt",priorUpdatedAt).commit();
            stopStudy();
        }
    }

    public void testUpdateButtonAppliesStagedReleaseAndKeepsStudyData()throws Throwable{
        Context context=getInstrumentation().getTargetContext();
        AppUpdates updater=new AppUpdates(context);
        updater.prefs.edit().clear().commit();
        android.app.Application application=(android.app.Application)context.getApplicationContext();
        java.util.concurrent.atomic.AtomicReference<LearningActivity> latest=new java.util.concurrent.atomic.AtomicReference<>();
        android.app.Application.ActivityLifecycleCallbacks lifecycle=new android.app.Application.ActivityLifecycleCallbacks(){
            public void onActivityCreated(android.app.Activity a,android.os.Bundle state){if(a instanceof LearningActivity)latest.set((LearningActivity)a);}
            public void onActivityStarted(android.app.Activity a){}
            public void onActivityResumed(android.app.Activity a){}
            public void onActivityPaused(android.app.Activity a){}
            public void onActivityStopped(android.app.Activity a){}
            public void onActivitySaveInstanceState(android.app.Activity a,android.os.Bundle state){}
            public void onActivityDestroyed(android.app.Activity a){}
        };
        application.registerActivityLifecycleCallbacks(lifecycle);
        launchStudy(context);
        try{
            until("!!document.querySelector('#app h1')");
            js("location.hash='#settings'");
            until("!!document.querySelector('#manual-app-update')");
            js("""
              (()=>{const r=indexedDB.open('nho-learning');r.onsuccess=()=>{
                const tx=r.result.transaction('data','readwrite'),store=tx.objectStore('data'),get=store.get('state');
                get.onsuccess=()=>store.put(get.result,'manual-update-test-before');
                tx.oncomplete=()=>{r.result.close();window.updateTestSaved=true};
              }})()
              """);
            until("window.updateTestSaved===true");
            String revision=stageUpdate(context,updater,false);
            js("(()=>{const goal=document.querySelector('#settings-form [name=goal]');goal.value=Number(goal.defaultValue)+1;document.querySelector('#manual-app-update').click()})()");
            until("document.querySelector('#manual-app-update-status').textContent.includes('Hãy lưu')");
            assertEquals("false",js("!!document.querySelector('meta[name=nho-ota-test]')"));
            js("(()=>{const goal=document.querySelector('#settings-form [name=goal]');goal.value=goal.defaultValue;document.querySelector('#manual-app-update').click()})()");
            final LearningActivity previous=activity;
            for(int i=0;i<100&&activity==previous;i++){
                android.app.Activity current=latest.get();
                if(current==previous)current=null;
                if(current instanceof LearningActivity)activity=(LearningActivity)current;
                else Thread.sleep(100);
            }
            until("location.hash==='#settings' && !!document.querySelector('meta[name=nho-ota-test]') && !!document.querySelector('#manual-app-update')");
            assertEquals(revision,updater.prefs.getString("active",""));
            js("""
              (()=>{const r=indexedDB.open('nho-learning');r.onsuccess=()=>{
                const tx=r.result.transaction('data','readwrite'),store=tx.objectStore('data');
                const before=store.get('manual-update-test-before'),after=store.get('state');
                after.onsuccess=()=>{
                  window.studyPreserved=['cards','decks','logs','companion'].every(key=>JSON.stringify(before.result[key])===JSON.stringify(after.result[key]));
                  store.delete('manual-update-test-before');
                };
                tx.oncomplete=()=>r.result.close();
              }})()
              """);
            until("typeof window.studyPreserved==='boolean'");
            assertEquals("true",js("window.studyPreserved"));
        }finally{application.unregisterActivityLifecycleCallbacks(lifecycle);stopStudy();updater.prefs.edit().clear().commit();}
    }
}
