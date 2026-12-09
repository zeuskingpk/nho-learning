package io.github.zeuskingpk.nhowidget;

import org.json.*;
import java.text.Normalizer;
import java.time.*;
import java.util.*;

/** Only derived counts are retained on disk; never the vocabulary or answer history. */
public final class StudySummary {
    public static final ZoneId ZONE=ZoneId.of("Asia/Ho_Chi_Minh");
    public static String day(long time){return Instant.ofEpochMilli(time).atZone(ZONE).toLocalDate().toString();}
    static String wordKey(String s){return Normalizer.normalize(s,Normalizer.Form.NFKC).toLowerCase(Locale.ROOT).replace('’','\'').replace('‘','\'').trim().replaceAll("\\s+"," ").replaceAll("[.!?]+$","").trim();}
    static boolean english(JSONObject d){
        String s=Normalizer.normalize(d.optString("subject")+" "+d.optString("name"),Normalizer.Form.NFD).replaceAll("\\p{M}","").toLowerCase(Locale.ROOT);
        if((s.matches(".*\\btoan\\b.*")&&!s.matches(".*(an toan|thuat toan).*"))||s.matches(".*(\\ba1 kma\\b|\\bkma.*\\bc[12]\\.).*"))return false;
        return s.matches(".*(tieng anh|english|tu vung).*");
    }
    public static boolean mastered(JSONObject card){JSONObject p=card.optJSONObject("proficiency");return p!=null&&p.optInt("attempts")>0&&p.optDouble("score")>=85;}
    static JSONArray array(JSONObject o,String key){JSONArray a=o.optJSONArray(key);return a==null?new JSONArray():a;}
    static void addDay(Set<String> days,String day){try{if(LocalDate.parse(day).toString().equals(day))days.add(day);}catch(Exception ignored){}}
    public static JSONObject fromPayload(JSONObject s)throws JSONException{
        if(s.optInt("version")!=1||s.optJSONArray("decks")==null||s.optJSONArray("cards")==null||s.optJSONArray("logs")==null)throw new JSONException("Unsupported snapshot");
        Map<String,JSONObject> decks=new HashMap<>();Map<String,int[]> counts=new HashMap<>();
        JSONArray ds=s.getJSONArray("decks"),cards=s.getJSONArray("cards");Set<String> known=new HashSet<>(),awards=new HashSet<>(),days=new TreeSet<>();Map<String,Integer> daily=new TreeMap<>();
        for(int i=0;i<ds.length();i++){JSONObject d=ds.getJSONObject(i);decks.put(d.getString("id"),d);counts.put(d.getString("id"),new int[2]);}
        int total=0,strong=0;
        for(int i=0;i<cards.length();i++){
            JSONObject c=cards.getJSONObject(i),d=decks.get(c.getString("deckId"));if(d==null)throw new JSONException("Orphan card");
            total++;counts.get(d.getString("id"))[0]++;
            if(mastered(c)){strong++;counts.get(d.getString("id"))[1]++;if(english(d)){String word=c.optString(d.optString("englishSide").equals("back")?"back":"front");String key=wordKey(word);if(!key.isEmpty()){known.add(key);awards.add(key);}}}
        }
        JSONObject companion=s.optJSONObject("companion");
        if(companion!=null){JSONArray a=array(companion,"awards"),dates=array(companion,"days");for(int i=0;i<a.length();i++){String key=a.getJSONObject(i).optString("key");if(!key.isEmpty())awards.add(key);}for(int i=0;i<dates.length();i++)addDay(days,dates.optString(i));}
        JSONArray logs=s.getJSONArray("logs");for(int i=0;i<logs.length();i++){JSONObject l=logs.getJSONObject(i);long time=l.optLong("time",-1);if(time>=0){String day=day(time);daily.put(day,daily.getOrDefault(day,0)+1);if(!l.optBoolean("exposure"))days.add(day);}}
        JSONArray attempts=array(s,"exerciseAttempts");for(int i=0;i<attempts.length();i++){JSONObject a=attempts.getJSONObject(i);JSONObject answers=a.optJSONObject("answers");long time=a.optLong("finishedAt",-1);if("submitted".equals(a.optString("status"))&&answers!=null&&answers.length()>0&&time>=0)days.add(day(time));}
        JSONArray deadlines=new JSONArray();for(int i=0;i<ds.length();i++){JSONObject d=ds.getJSONObject(i),dl=d.optJSONObject("deadline");if(dl==null)continue;try{
            String date=dl.getString("date");LocalDate.parse(date);int warning=dl.getInt("warningDays");if(warning<1||warning>30)continue;int[] c=counts.get(d.getString("id"));
            deadlines.put(new JSONObject().put("name",d.optString("name")).put("date",date).put("warningDays",warning).put("total",c[0]).put("mastered",c[1]));
        }catch(Exception ignored){}}
        return new JSONObject().put("version",1).put("total",total).put("mastered",strong).put("english",known.size()).put("xp",awards.size()).put("days",new JSONArray(days)).put("daily",new JSONObject(daily)).put("deadlines",deadlines);
    }
    public static int streak(JSONObject s,long now){Set<String> days=new HashSet<>();JSONArray a=array(s,"days");for(int i=0;i<a.length();i++)days.add(a.optString(i));LocalDate cursor=LocalDate.parse(day(now));if(!days.contains(cursor.toString()))cursor=cursor.minusDays(1);int n=0;while(days.contains(cursor.toString())){n++;cursor=cursor.minusDays(1);}return n;}
    public static boolean studiedToday(JSONObject s,long now){JSONArray a=array(s,"days");String today=day(now);for(int i=0;i<a.length();i++)if(a.optString(i).equals(today))return true;return false;}
    public static int todayCount(JSONObject s,long now){JSONObject daily=s.optJSONObject("daily");return daily==null?0:daily.optInt(day(now));}
    public static long due(JSONObject d){return LocalDate.parse(d.optString("date")).plusDays(1).atStartOfDay(ZONE).toInstant().toEpochMilli();}
    public static boolean complete(JSONObject d){return d.optInt("total")>0&&d.optInt("mastered")==d.optInt("total");}
    public static String status(JSONObject d,long now){if(complete(d))return "complete";long left=due(d)-now;return left<=0?"overdue":left<=d.optInt("warningDays")*86400000L?"urgent":"active";}
    public static List<JSONObject> deadlines(JSONObject s){List<JSONObject> result=new ArrayList<>();JSONArray a=array(s,"deadlines");for(int i=0;i<a.length();i++){JSONObject d=a.optJSONObject(i);if(d!=null)result.add(d);}result.sort(Comparator.comparing((JSONObject d)->complete(d)).thenComparingLong(StudySummary::due));return result;}
}
