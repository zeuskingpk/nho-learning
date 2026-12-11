package io.github.zeuskingpk.nhowidget;

import android.content.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.concurrent.*;
import java.util.function.Consumer;
import org.json.*;

/** Each Activity pins one immutable revision. Downloading never reloads a lesson. */
final class AppUpdates {
    static final String BASE="https://zeuskingpk.github.io/nho-learning/";
    private static final ExecutorService EXEC=Executors.newSingleThreadExecutor();
    private static boolean checking;
    private static long lastCheck=0;
    static boolean networkEnabled=true;
    final Context context;final File root;final SharedPreferences prefs;
    AppUpdates(Context c){context=c.getApplicationContext();root=new File(c.getNoBackupFilesDir(),"web-updates");prefs=c.getSharedPreferences("app-updates",Context.MODE_PRIVATE);}
    private int hostVersion(){try{return context.getPackageManager().getPackageInfo(context.getPackageName(),0).versionCode;}catch(Exception e){return 0;}}
    private File valid(String id){
        if(!UpdateArchive.revision(id))return null;
        File dir=new File(root,id);
        try{if(id.equals(new String(Files.readAllBytes(new File(dir,".complete").toPath()),StandardCharsets.UTF_8))&&new File(dir,"index.html").isFile())return dir;}catch(IOException ignored){}
        return null;
    }
    synchronized File select(){
        // A new APK already includes fresh code. This preference file contains no study data.
        if(prefs.getInt("host",0)!=hostVersion())prefs.edit().clear().putInt("host",hostVersion()).commit();
        String trial=prefs.getString("trial","");
        if(!trial.isEmpty())prefs.edit().putString("bad",trial).putString("active",prefs.getString("previous","")).remove("trial").commit();
        String pending=prefs.getString("pending","");
        if(valid(pending)!=null&&!pending.equals(prefs.getString("bad",""))){
            prefs.edit().putString("previous",prefs.getString("active","")).putString("active",pending).putString("trial",pending).remove("pending").commit();
        }
        return valid(prefs.getString("active",""));
    }
    synchronized void ready(File selected){
        if(selected!=null&&selected.getName().equals(prefs.getString("trial","")))prefs.edit().remove("trial").commit();
    }
    boolean hasPending(){String p=prefs.getString("pending","");return valid(p)!=null&&!p.equals(prefs.getString("bad",""));}
    void check(){
        synchronized(AppUpdates.class){
            if(!networkEnabled||checking||System.currentTimeMillis()-lastCheck<60000)return;
            checking=true;
        }
        EXEC.execute(()->{
            try{checkLatest();}catch(Exception ignored){/* Keep the working app. */}
            finally{synchronized(AppUpdates.class){checking=false;lastCheck=System.currentTimeMillis();}}
        });
    }
    void checkNow(Consumer<String> result){
        EXEC.execute(()->{
            String status;
            try{
                status=networkEnabled?checkLatest():hasPending()?"ready":"offline";
            }catch(Exception error){status=hasPending()?"ready":"failed";}
            result.accept(status);
        });
    }
    private String checkLatest()throws Exception{
        JSONObject m=new JSONObject(new String(download(BASE+"app-update.json?t="+System.currentTimeMillis(),16384),StandardCharsets.UTF_8));
        if(m.getInt("schema")!=1||m.getInt("nativeApi")!=1||m.getInt("minVersionCode")>hostVersion())return "unsupported";
        String id=m.getString("revision");int size=m.getInt("bytes");
        if(!UpdateArchive.revision(id)||!id.equals(m.getString("sha256"))||size<=0||size>UpdateArchive.MAX_ZIP)throw new IOException("Invalid update");
        if(id.equals(prefs.getString("bad","")))return "reverted";
        if(id.equals(prefs.getString("active","")))return "current";
        if(valid(id)==null){
            byte[] bytes=download(BASE+"app-updates/"+id+".zip",size);
            if(bytes.length!=size)throw new IOException("Incomplete download");
            stage(bytes,id);
        }
        if(!prefs.edit().putString("pending",id).commit())throw new IOException("Could not save update");
        return "ready";
    }
    void stage(byte[] bytes,String id)throws Exception{
        if(!UpdateArchive.revision(id))throw new IOException("Invalid revision");
        if(!root.isDirectory()&&!root.mkdirs())throw new IOException("No storage");
        File temp=new File(root,"stage-"+java.util.UUID.randomUUID());
        UpdateArchive.extract(bytes,id,temp);
        File destination=new File(root,id);
        if(destination.exists()){UpdateArchive.remove(temp);if(valid(id)==null)throw new IOException("Damaged cached update");}
        else if(!temp.renameTo(destination)){UpdateArchive.remove(temp);throw new IOException("Could not install update");}
    }
    private static byte[] download(String address,int max)throws Exception{
        HttpURLConnection connection=(HttpURLConnection)new URL(address).openConnection();
        connection.setInstanceFollowRedirects(false);connection.setConnectTimeout(15000);connection.setReadTimeout(20000);connection.setUseCaches(false);
        connection.setRequestProperty("Cache-Control","no-cache");
        try{
            if(connection.getResponseCode()!=200||connection.getContentLengthLong()>max)throw new IOException("Update unavailable");
            try(InputStream in=connection.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){
                byte[] buf=new byte[16384];int n;while((n=in.read(buf))!=-1){if(out.size()+n>max)throw new IOException("Response too large");out.write(buf,0,n);}return out.toByteArray();
            }
        }finally{connection.disconnect();}
    }
}
