package vn.nho.study;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;

final class NextClass {
    static final long MINUTE=60000L, DAY=1440*MINUTE, OFFSET=420*MINUTE;
    final String subject;
    final long start,end;
    NextClass(String name,long at,int minutes){
        subject=name;
        start=at;
        end=start+minutes*MINUTE;
    }
    static NextClass choose(NextClass current,NextClass candidate,long now){
        if(candidate.end<=now || candidate.subject.trim().isEmpty())return current;
        return current==null || candidate.start<current.start ? candidate : current;
    }
    private static String format(long at,String pattern){
        SimpleDateFormat f=new SimpleDateFormat(pattern,Locale.US);
        f.setTimeZone(TimeZone.getTimeZone("Asia/Ho_Chi_Minh"));
        return f.format(new Date(at));
    }
    long days(long now){return (start+OFFSET)/DAY-(now+OFFSET)/DAY;}
    String label(long now){
        if(now>=start)return "Đang học";
        long days=days(now);
        if(days==1)return "Ngày mai";
        if(days==2)return "Ngày kia";
        if(days>2)return "Sắp tới";
        long minutes=(start-now+MINUTE-1)/MINUTE;
        if(minutes<60)return "Còn "+minutes+" phút";
        return "Còn "+minutes/60+" giờ"+(minutes%60==0?"":" "+minutes%60+" phút");
    }
    String detail(){
        return format(start,"dd/MM · HH:mm")+" – "+format(end,"HH:mm");
    }
    long refreshAt(long now){
        if(now>=start)return end;
        long midnight=((now+OFFSET)/DAY+1)*DAY-OFFSET;
        return Math.min(start,days(now)>0?midnight:now+5*MINUTE);
    }
}
