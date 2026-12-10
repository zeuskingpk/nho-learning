package io.github.zeuskingpk.nhowidget;
import org.junit.Test;
import static org.junit.Assert.*;
import java.io.*;
import java.nio.file.*;
import java.util.zip.*;

public class UpdateArchiveTest {
    byte[] archive(String extra)throws Exception{
        ByteArrayOutputStream out=new ByteArrayOutputStream();try(ZipOutputStream zip=new ZipOutputStream(out)){
            for(String path:new String[]{"index.html","app.js","native-host.js","core.js","catalog.js",extra}){zip.putNextEntry(new ZipEntry(path));zip.write("test".getBytes());zip.closeEntry();}
        }return out.toByteArray();
    }
    @Test public void completeBundleExtractsAndIsMarked()throws Exception{
        byte[] bytes=archive("vendor/pdf.min.mjs");File parent=Files.createTempDirectory("nho-update-test").toFile(),target=new File(parent,"revision");
        try{UpdateArchive.extract(bytes,UpdateArchive.hash(bytes),target);assertTrue(new File(target,"vendor/pdf.min.mjs").isFile());assertTrue(new File(target,".complete").isFile());}finally{UpdateArchive.remove(parent);}
    }
    @Test public void refusesTraversalAbsoluteAndExecutableFiles()throws Exception{
        for(String path:new String[]{"../outside.js","/outside.js","assets/../../outside.js","assets//bad.js","assets/./bad.js","code.dex","app.apk","C:/bad.js","assets\\bad.js"}){
            byte[] bytes=archive(path);File parent=Files.createTempDirectory("nho-update-test").toFile(),target=new File(parent,"revision");
            try{try{UpdateArchive.extract(bytes,UpdateArchive.hash(bytes),target);fail(path);}catch(IOException expected){}assertFalse(new File(target,".complete").exists());assertFalse(new File(parent,"outside.js").exists());}finally{UpdateArchive.remove(parent);}
        }
    }
    @Test public void damagedDownloadNeverCreatesAnUpdate()throws Exception{
        byte[] bytes=archive("extra.js");String hash=UpdateArchive.hash(bytes);bytes[10]^=1;File parent=Files.createTempDirectory("nho-update-test").toFile(),target=new File(parent,"revision");
        try{try{UpdateArchive.extract(bytes,hash,target);fail();}catch(IOException expected){}assertFalse(target.exists());}finally{UpdateArchive.remove(parent);}
    }
    @Test public void incompleteBundleRejected()throws Exception{
        ByteArrayOutputStream out=new ByteArrayOutputStream();try(ZipOutputStream zip=new ZipOutputStream(out)){zip.putNextEntry(new ZipEntry("index.html"));zip.write(1);zip.closeEntry();}
        byte[] bytes=out.toByteArray();File parent=Files.createTempDirectory("nho-update-test").toFile(),target=new File(parent,"revision");
        try{try{UpdateArchive.extract(bytes,UpdateArchive.hash(bytes),target);fail();}catch(IOException expected){}assertFalse(target.exists());}finally{UpdateArchive.remove(parent);}
    }
}
