package io.github.zeuskingpk.nhowidget;

import java.io.*;
import java.nio.file.Files;
import java.security.MessageDigest;
import java.util.*;
import java.util.zip.*;

/** No Android/storage dependencies: only extracts public application assets into a new directory. */
final class UpdateArchive {
    static final int MAX_ZIP=32*1024*1024, MAX_EXPANDED=96*1024*1024, MAX_FILES=1500;
    static boolean revision(String s){return s!=null&&s.matches("[a-f0-9]{64}");}
    static String hash(byte[] bytes)throws Exception{
        StringBuilder b=new StringBuilder();for(byte v:MessageDigest.getInstance("SHA-256").digest(bytes))b.append(String.format(Locale.ROOT,"%02x",v&255));return b.toString();
    }
    static void extract(byte[] bytes,String sha,File target)throws Exception{
        if(bytes.length>MAX_ZIP||!revision(sha)||!hash(bytes).equals(sha))throw new IOException("Invalid update checksum");
        if(target.exists()||!target.mkdirs())throw new IOException("Update directory already exists");
        Set<String> names=new HashSet<>();long total=0;int count=0;
        try(ZipInputStream zip=new ZipInputStream(new ByteArrayInputStream(bytes))){
            ZipEntry e;byte[] buf=new byte[16384];
            while((e=zip.getNextEntry())!=null){
                String name=e.getName();
                if(e.isDirectory()||name.length()>240||!name.matches("[A-Za-z0-9_./-]+")||Arrays.stream(name.split("/",-1)).anyMatch(p->p.isEmpty()||p.equals(".")||p.equals(".."))||!names.add(name)||++count>MAX_FILES)throw new IOException("Unsafe archive path");
                if(!name.matches(".*\\.(html|js|mjs|css|json|png|webp|jpg|jpeg|svg|ico|woff|woff2|ttf|mp3|wav|ogg|webmanifest|txt)")&&!name.endsWith("LICENSE"))throw new IOException("Unsupported asset");
                File file=new File(target,name);
                if(!file.getCanonicalPath().startsWith(target.getCanonicalPath()+File.separator))throw new IOException("Path outside update");
                File parent=file.getParentFile();if(!parent.isDirectory()&&!parent.mkdirs())throw new IOException("No storage");
                try(OutputStream out=new FileOutputStream(file)){int n;while((n=zip.read(buf))!=-1){total+=n;if(total>MAX_EXPANDED)throw new IOException("Update too large");out.write(buf,0,n);}}
            }
            for(String required:new String[]{"index.html","app.js","native-host.js","core.js","catalog.js"})if(!names.contains(required))throw new IOException("Incomplete app");
            Files.write(new File(target,".complete").toPath(),sha.getBytes(java.nio.charset.StandardCharsets.UTF_8));
        }catch(Exception error){remove(target);throw error;}
    }
    // Only called for freshly created update staging directories, never user-data directories.
    static void remove(File file)throws IOException{
        if(file.isDirectory()){File[] files=file.listFiles();if(files!=null)for(File child:files)remove(child);}
        if(file.exists()&&!file.delete())throw new IOException("Could not remove update staging file");
    }
}
