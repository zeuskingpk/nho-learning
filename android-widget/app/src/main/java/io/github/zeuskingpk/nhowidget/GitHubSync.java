package io.github.zeuskingpk.nhowidget;

import android.content.Context;
import android.util.Base64;
import org.json.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.Executors;
import java.util.concurrent.ExecutorService;
import javax.net.ssl.HttpsURLConnection;

final class GitHubSync {
    static final ExecutorService EXEC=Executors.newSingleThreadExecutor();
    private static final int MAX=28*1024*1024;
    static boolean valid(String owner,String repo,String token){return owner.matches("[A-Za-z0-9][A-Za-z0-9-]{0,38}")&&repo.matches("[A-Za-z0-9._-]{1,100}")&&!repo.equals(".")&&!repo.equals("..")&&token.length()>=20&&token.length()<1000&&!token.matches(".*\\s.*");}
    static JSONObject get(String path,String token)throws Exception{
        // A fixed API origin and disabled redirects prevent forwarding credentials elsewhere.
        HttpsURLConnection con=(HttpsURLConnection)new URL("https://api.github.com"+path).openConnection();
        con.setInstanceFollowRedirects(false);con.setConnectTimeout(15000);con.setReadTimeout(15000);
        con.setRequestProperty("Authorization","Bearer "+token);con.setRequestProperty("Accept","application/vnd.github+json");con.setRequestProperty("X-GitHub-Api-Version","2022-11-28");con.setRequestProperty("User-Agent","NhoWidget/1.0");
        try{int code=con.getResponseCode();if(code!=200)throw new IOException(code==401?"Khóa hết hạn hoặc không hợp lệ — mở ⚙.":code==403||code==429?"GitHub giới hạn hoặc thiếu quyền — thử lại sau / mở ⚙.":code==404?"Chưa thấy kho hoặc nho-data.json — kiểm tra ⚙ và đồng bộ web.":"GitHub chưa trả dữ liệu. Thử làm mới sau.");
            if(con.getContentLengthLong()>MAX)throw new IOException("Dữ liệu quá lớn để tải widget.");
            try(InputStream in=con.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){byte[] bytes=new byte[8192];int n,total=0;while((n=in.read(bytes))!=-1){total+=n;if(total>MAX)throw new IOException("Dữ liệu quá lớn để tải widget.");out.write(bytes,0,n);}return new JSONObject(out.toString(StandardCharsets.UTF_8.name()));}
        }finally{con.disconnect();}
    }
    static String message(Exception e){if(e instanceof IOException&&e.getMessage()!=null&&e.getMessage().matches("^(Khóa|GitHub|Chưa thấy|Dữ liệu|Kho dữ liệu).*"))return e.getMessage();return "Chưa cập nhật được — kiểm tra mạng và khóa trong ⚙.";}
    static boolean sync(Context c){
        try{
            JSONObject config=Vault.config(c);if(config==null){NhoWidget.updateAll(c);return false;}
            String owner=config.getString("owner"),repo=config.getString("repo"),token=config.getString("token");if(!valid(owner,repo,token))throw new IOException("Khóa hoặc tên kho không hợp lệ.");
            String root="/repos/"+owner+"/"+repo;JSONObject repository=get(root,token);if(!repository.optBoolean("private"))throw new IOException("Kho dữ liệu phải là Private, chọn nho-data.");
            JSONObject file=get(root+"/contents/nho-data.json?ref="+URLEncoder.encode(repository.optString("default_branch","main"),StandardCharsets.UTF_8.name()),token);
            if(!"file".equals(file.optString("type"))||file.optLong("size")>20000000)throw new IOException("Dữ liệu quá lớn hoặc sai định dạng.");
            if(!"base64".equals(file.optString("encoding"))){String sha=file.optString("sha");if(!sha.matches("[a-fA-F0-9]{40,64}"))throw new JSONException("Bad sha");file=get(root+"/git/blobs/"+sha,token);}
            if(!"base64".equals(file.optString("encoding")))throw new JSONException("Bad encoding");
            byte[] decoded=Base64.decode(file.getString("content"),Base64.DEFAULT);if(decoded.length>20000000)throw new IOException("Dữ liệu quá lớn để tải widget.");
            JSONObject envelope=new JSONObject(new String(decoded,StandardCharsets.UTF_8));if(envelope.optInt("schema")!=1)throw new JSONException("Unknown schema");
            JSONObject summary=StudySummary.fromPayload(envelope.getJSONObject("payload"));
            if(!Vault.prefs(c).edit().putString("summary",summary.toString()).putLong("updatedAt",System.currentTimeMillis()).remove("error").commit())throw new IOException("Dữ liệu chưa lưu được trên điện thoại.");
            NhoWidget.updateAll(c);return true;
        }catch(Exception e){Vault.prefs(c).edit().putString("error",message(e)).apply();NhoWidget.updateAll(c);return false;}
    }
}
