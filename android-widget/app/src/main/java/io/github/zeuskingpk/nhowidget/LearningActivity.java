package io.github.zeuskingpk.nhowidget;

import android.Manifest;
import android.app.*;
import android.content.pm.PackageManager;
import android.appwidget.AppWidgetManager;
import android.content.*;
import android.graphics.Color;
import android.net.Uri;
import android.os.*;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.util.Base64;
import android.view.*;
import android.webkit.*;
import android.widget.Toast;
import androidx.webkit.*;
import org.json.*;
import java.io.*;
import java.util.*;

/** Packaged fallback plus immutable, verified web updates at the same storage origin. */
public class LearningActivity extends Activity {
    static final String ORIGIN="https://appassets.androidplatform.net";
    static final String HOME=ORIGIN+"/assets/www/index.html";
    WebView web; private boolean appReady; private AppUpdates updates; private File selectedUpdate; private ValueCallback<Uri[]> picker;private byte[] exportBytes;
    private static final int MICROPHONE_REQUEST=73;
    private PermissionRequest pendingMicrophone;
    private boolean resumed, reopeningForUpdate, openedFromUpdate;
    private TextToSpeech speech;private boolean speechReady;
    static boolean trusted(Uri u){return u!=null&&"https".equals(u.getScheme())&&"appassets.androidplatform.net".equals(u.getHost())&&(u.getPort()==-1||u.getPort()==443);}
    @Override public void onCreate(Bundle saved){super.onCreate(saved);
        getWindow().setStatusBarColor(Color.rgb(16,30,42));getWindow().setNavigationBarColor(Color.rgb(16,30,42));
        web=new WebView(this);web.setBackgroundColor(Color.rgb(16,30,42));setContentView(web);
        if(Build.VERSION.SDK_INT>=35)web.setOnApplyWindowInsetsListener((v,insets)->{android.graphics.Insets b=insets.getInsets(WindowInsets.Type.systemBars());v.setPadding(b.left,b.top,b.right,b.bottom);return insets;});
        WebSettings settings=web.getSettings();settings.setJavaScriptEnabled(true);settings.setDomStorageEnabled(true);settings.setAllowFileAccess(false);settings.setAllowContentAccess(false);settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);settings.setMediaPlaybackRequiresUserGesture(true);
        updates=new AppUpdates(this);selectedUpdate=updates.select();
        WebViewAssetLoader.Builder loader=new WebViewAssetLoader.Builder();
        if(selectedUpdate==null)loader.addPathHandler("/assets/",new WebViewAssetLoader.AssetsPathHandler(this));
        else loader.addPathHandler("/assets/www/",new WebViewAssetLoader.InternalStoragePathHandler(this,selectedUpdate));
        WebViewAssetLoader assets=loader.build();
        // Every activity sees one coherent revision, including its CSS and lazy-loaded modules.
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        web.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest request){
                Uri u=request.getUrl();if(trusted(u)){WebResourceResponse r=assets.shouldInterceptRequest(u);if(r==null)return blocked();
                    if(u.getPath()!=null&&u.getPath().endsWith(".mjs"))r.setMimeType("text/javascript");
                    if("text/html".equals(r.getMimeType()))r.setResponseHeaders(Map.of("Cache-Control","no-store","Content-Security-Policy","default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' https: blob:; connect-src 'self' https://api.github.com; worker-src 'self' blob:; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'none'"));return r;}
                if("https".equals(u.getScheme())&&"api.github.com".equals(u.getHost())&&u.getPort()==-1)return null;
                if("GET".equals(request.getMethod())&&!request.isForMainFrame()&&audioUrls.contains(u.toString()))return null;
                return blocked();
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest request){if(trusted(request.getUrl()))return false;if(request.isForMainFrame()&&request.hasGesture())external(request.getUrl());return true;}
        });
        web.setWebChromeClient(new WebChromeClient(){
            @Override public void onPermissionRequest(PermissionRequest request){
                if(pendingMicrophone!=null||!microphoneAllowed(request)){request.deny();return;}
                if(checkSelfPermission(Manifest.permission.RECORD_AUDIO)==PackageManager.PERMISSION_GRANTED){
                    request.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                    return;
                }
                pendingMicrophone=request;
                requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO},MICROPHONE_REQUEST);
            }
            @Override public void onPermissionRequestCanceled(PermissionRequest request){
                if(request==pendingMicrophone)pendingMicrophone=null;
            }
            @Override public boolean onShowFileChooser(WebView view,ValueCallback<Uri[]> callback,FileChooserParams params){
            if(picker!=null)picker.onReceiveValue(null);picker=callback;
            try{Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE,params.getMode()==FileChooserParams.MODE_OPEN_MULTIPLE);startActivityForResult(i,71);}catch(Exception e){picker.onReceiveValue(null);picker=null;}return true;
        }});
        if(WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER))WebViewCompat.addWebMessageListener(web,"NhoNative",Collections.singleton(ORIGIN),(view,message,origin,main,reply)->{
            if(!main||!trusted(origin))return;
            String raw=message.getData();if(raw==null||raw.length()>29*1024*1024)return;
            try{JSONObject call=new JSONObject(raw);String id=call.getString("id"),action=call.getString("action");JSONObject data=call.optJSONObject("data");handle(id,action,data==null?new JSONObject():data,reply);}catch(Exception e){notice("Không thực hiện được thao tác. Hãy thử lại.");}
        });else notice("Hãy cập nhật Android System WebView để đồng bộ và phát âm trong ứng dụng.");
        speech=new TextToSpeech(this,status->{speechReady=status==TextToSpeech.SUCCESS;});
        speech.setOnUtteranceProgressListener(new UtteranceProgressListener(){public void onStart(String id){}public void onDone(String id){speechEnded();}public void onError(String id){speechEnded();}});
        openedFromUpdate=saved!=null&&saved.getBoolean("manual-update");
        web.loadUrl(HOME+(openedFromUpdate?"#settings":"#study".equals(getIntent().getStringExtra("route"))?"#study":"#home"));
        SyncJob.schedule(this,false);
    }
    private boolean microphoneAllowed(PermissionRequest request){
        String current=web.getUrl();
        return trusted(request.getOrigin())&&current!=null&&current.startsWith(HOME+"#production/speaking/")
            &&Arrays.equals(request.getResources(),new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
    }
    @Override public void onRequestPermissionsResult(int code,String[] permissions,int[] results){
        super.onRequestPermissionsResult(code,permissions,results);
        if(code!=MICROPHONE_REQUEST||pendingMicrophone==null)return;
        PermissionRequest request=pendingMicrophone;
        pendingMicrophone=null;
        if(results.length==1&&results[0]==PackageManager.PERMISSION_GRANTED&&microphoneAllowed(request))
            request.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
        else request.deny();
    }
    private final java.util.Set<String> audioUrls=java.util.concurrent.ConcurrentHashMap.newKeySet();
    private WebResourceResponse blocked(){return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));}
    private void notice(String message){runOnUiThread(()->Toast.makeText(this,message,Toast.LENGTH_LONG).show());}
    private void reply(JavaScriptReplyProxy proxy,String id,Object data,String error){runOnUiThread(()->{if(isDestroyed())return;try{JSONObject result=new JSONObject().put("id",id);if(error!=null)result.put("error",error);else result.put("data",data==null?JSONObject.NULL:data);proxy.postMessage(result.toString());}catch(Exception ignored){}});}
    private void handle(String id,String action,JSONObject data,JavaScriptReplyProxy proxy)throws Exception{
        switch(action){
            case "appReady":
                appReady=true;updates.ready(selectedUpdate);reply(proxy,id,true,null);
                if(openedFromUpdate){openedFromUpdate=false;notice("Đã áp dụng bản cập nhật Nhớ.");}
                break;
            case "bootstrap":reply(proxy,id,new JSONObject().put("config",Vault.config(this)==null?JSONObject.NULL:Vault.config(this)).put("capabilities",new JSONObject().put("speechRate",true).put("audioFile",true).put("microphone",true).put("manualUpdate",true)),null);break;
            case "checkUpdate":
                if(!isUpdateSettings()){reply(proxy,id,null,"Mở Cài đặt để cập nhật Nhớ.");break;}
                updates.checkNow(status->reply(proxy,id,status,null));
                break;
            case "applyUpdate":
                applyManualUpdate(id,proxy);
                break;
            case "config":GitHubSync.EXEC.execute(()->{try{
                JSONObject c=data.optJSONObject("config");if(c==null){SyncJob.cancel(this);Vault.clear(this);}else{
                    if(!GitHubSync.valid(c.getString("owner"),c.getString("repo"),c.getString("token")))throw new Exception();
                    JSONObject old=Vault.config(this);if(old==null||!old.optString("owner").equals(c.getString("owner"))||!old.optString("repo").equals(c.getString("repo"))||!old.optString("token").equals(c.getString("token")))Vault.save(this,c);
                    SyncJob.schedule(this,false);
                }NhoWidget.updateAll(this);reply(proxy,id,true,null);
            }catch(Exception e){reply(proxy,id,null,"Không lưu được kết nối trên điện thoại.");}});break;
            case "published":GitHubSync.EXEC.execute(()->{try{
                JSONObject summary=StudySummary.fromPayload(data.getJSONObject("payload"));if(!Vault.prefs(this).edit().putString("summary",summary.toString()).putLong("updatedAt",System.currentTimeMillis()).remove("error").commit())throw new Exception();
                NhoWidget.updateAll(this);reply(proxy,id,true,null);
            }catch(Exception e){reply(proxy,id,null,"Chưa cập nhật được widget.");}});break;
            case "settings":startActivity(new Intent(this,MainActivity.class));reply(proxy,id,true,null);break;
            case "pinWidget":AppWidgetManager m=AppWidgetManager.getInstance(this);if(m.isRequestPinAppWidgetSupported())m.requestPinAppWidget(new ComponentName(this,NhoWidget.class),null,null);else notice("Nhấn giữ màn hình chính → Widget → Nhớ.");reply(proxy,id,true,null);break;
            case "external":external(Uri.parse(data.getString("url")));reply(proxy,id,true,null);break;
            case "allowAudio":Uri audioUri=Uri.parse(data.getString("url"));if(!"https".equals(audioUri.getScheme())||audioUri.getHost()==null||audioUri.getUserInfo()!=null||data.getString("url").length()>2048){reply(proxy,id,null,"Địa chỉ âm thanh không hợp lệ.");break;}audioUrls.clear();audioUrls.add(audioUri.toString());reply(proxy,id,true,null);break;
            case "stopSpeech":if(speech!=null)speech.stop();reply(proxy,id,true,null);break;
            case "speak":String word=data.getString("text");if(!speechReady||speech.setLanguage(Locale.US)<0||word.length()>10000){reply(proxy,id,null,"Chưa có giọng tiếng Anh. Hãy thêm giọng trong cài đặt giọng nói Android.");break;}speech.setSpeechRate((float)Math.max(.7,Math.min(1.0,data.optDouble("rate",.9))));int result=speech.speak(word,TextToSpeech.QUEUE_FLUSH,null,"nho-word");reply(proxy,id,result==TextToSpeech.SUCCESS,result==TextToSpeech.SUCCESS?null:"Chưa phát được âm thanh.");break;
            case "saveFile":
                if(exportBytes!=null){reply(proxy,id,null,"Hãy hoàn tất lưu tệp đang mở trước.");break;}
                byte[] bytes=Base64.decode(data.getString("base64"),Base64.DEFAULT);if(bytes.length>20*1024*1024)throw new Exception();
                String name=data.optString("name","nho-sao-luu.json").replaceAll("[^\\p{L}\\p{N}._ -]","_");if(name.length()>120)name=name.substring(name.length()-120);
                String mime=data.optString("mime");if(!Arrays.asList("application/json","text/csv","text/plain","text/tab-separated-values").contains(mime))mime="application/octet-stream";
                exportBytes=bytes;try{startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(mime).putExtra(Intent.EXTRA_TITLE,name),72);reply(proxy,id,true,null);}catch(Exception e){exportBytes=null;reply(proxy,id,null,"Không mở được nơi lưu tệp.");}break;
            default:reply(proxy,id,null,"Thao tác chưa được hỗ trợ.");
        }
    }
    private void external(Uri uri){if(!"https".equals(uri.getScheme()))return;try{startActivity(new Intent(Intent.ACTION_VIEW,uri));}catch(Exception e){notice("Không mở được liên kết.");}}
    private void speechEnded(){runOnUiThread(()->{if(!isDestroyed())web.evaluateJavascript("window.dispatchEvent(new Event('nho-speech-ended'))",null);});}
    @Override protected void onActivityResult(int request,int result,Intent data){super.onActivityResult(request,result,data);
        if(request==71&&picker!=null){picker.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result,data));picker=null;}
        if(request==72){byte[] bytes=exportBytes;exportBytes=null;if(result==RESULT_OK&&data!=null&&data.getData()!=null&&bytes!=null){Uri uri=data.getData();GitHubSync.EXEC.execute(()->{try(OutputStream out=getContentResolver().openOutputStream(uri)){if(out==null)throw new IOException();out.write(bytes);notice("Đã lưu bản sao.");}catch(Exception e){notice("Chưa lưu được tệp. Dữ liệu học vẫn còn trong app.");}});}}
    }
    @Override protected void onNewIntent(Intent intent){super.onNewIntent(intent);setIntent(intent);if("#study".equals(intent.getStringExtra("route")))web.evaluateJavascript("location.hash='#study'",null);}
    private boolean isUpdateSettings(){return appReady&&resumed&&!isFinishing()&&!isDestroyed()&&(HOME+"#settings").equals(web.getUrl());}
    private void applyManualUpdate(String id,JavaScriptReplyProxy proxy){
        if(!isUpdateSettings()||!updates.hasPending()||reopeningForUpdate){reply(proxy,id,false,null);return;}
        web.evaluateJavascript("typeof window.nhoUpdateSafe==='function' && window.nhoUpdateSafe(true)",safe->{
            if(!"true".equals(safe)||!isUpdateSettings()||!updates.hasPending()||reopeningForUpdate){
                reply(proxy,id,false,null);
                return;
            }
            reopeningForUpdate=true;
            reply(proxy,id,true,null);
            recreate();
        });
    }
    @Override protected void onSaveInstanceState(Bundle state){
        super.onSaveInstanceState(state);
        state.putBoolean("manual-update",reopeningForUpdate);
    }
    @Override protected void onResume(){super.onResume();resumed=true;if(updates!=null){
        if(appReady&&updates.hasPending())web.evaluateJavascript("typeof window.nhoUpdateSafe==='function' && window.nhoUpdateSafe()",safe->{if("true".equals(safe)&&!isFinishing()&&!isDestroyed())recreate();});
        updates.check();
    }}
    @Override protected void onPause(){resumed=false;if(web!=null)web.evaluateJavascript("window.dispatchEvent(new Event('nho-native-background'))",null);if(speech!=null)speech.stop();super.onPause();}
    @Override public void onBackPressed(){web.evaluateJavascript("(()=>{const d=document.querySelector('dialog[open]');if(d){d.close();return true}return false})()",value->{if("true".equals(value))return;if(web.canGoBack())web.goBack();else finish();});}
    @Override protected void onDestroy(){if(pendingMicrophone!=null){pendingMicrophone.deny();pendingMicrophone=null;}if(picker!=null)picker.onReceiveValue(null);if(speech!=null){speech.stop();speech.shutdown();}if(web!=null)web.destroy();super.onDestroy();}
}

