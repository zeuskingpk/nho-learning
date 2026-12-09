package io.github.zeuskingpk.nhowidget;
import org.junit.Test;
import static org.junit.Assert.*;
import org.json.*;
import java.time.Instant;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;

public class StudySummaryTest {
    @Test public void parityWithWebFixtures()throws Exception{
        try(InputStream in=getClass().getResourceAsStream("/web-parity.json")){
            assertNotNull(in);JSONArray fixtures=new JSONArray(new String(in.readAllBytes(),StandardCharsets.UTF_8));
            for(int i=0;i<fixtures.length();i++){
                JSONObject f=fixtures.getJSONObject(i),s=StudySummary.fromPayload(f.getJSONObject("payload")),e=f.getJSONObject("expected");long now=f.getLong("now");
                for(String field:new String[]{"total","mastered","english","xp"})assertEquals(f.optString("name")+": "+field,e.getInt(field),s.getInt(field));
                assertEquals(e.getInt("streak"),StudySummary.streak(s,now));assertEquals(e.getBoolean("studiedToday"),StudySummary.studiedToday(s,now));assertEquals(e.getInt("todayCount"),StudySummary.todayCount(s,now));
                JSONArray expected=e.getJSONArray("deadlines");assertEquals(expected.length(),StudySummary.deadlines(s).size());
                for(int j=0;j<expected.length();j++){JSONObject d=StudySummary.deadlines(s).get(j),a=expected.getJSONObject(j);assertEquals(a.getString("status"),StudySummary.status(d,now));assertEquals(a.getInt("mastered"),d.getInt("mastered"));assertEquals(a.getInt("total"),d.getInt("total"));}
            }
        }
    }
    @Test public void dueAtVietnamMidnight()throws Exception{
        JSONObject d=new JSONObject("{date:'2026-12-10',warningDays:3,total:10,mastered:2}");long midnight=Instant.parse("2026-12-10T17:00:00Z").toEpochMilli();
        assertEquals(midnight,StudySummary.due(d));assertEquals("urgent",StudySummary.status(d,midnight-1));assertEquals("overdue",StudySummary.status(d,midnight));
        d.put("mastered",10);assertEquals("complete",StudySummary.status(d,midnight+1));d.put("total",0).put("mastered",0);assertFalse(StudySummary.complete(d));
    }
    @Test public void rejectsMissingSnapshotArrays()throws Exception{
        try{StudySummary.fromPayload(new JSONObject("{version:1,cards:[],decks:[]}"));fail("Should reject missing logs");}catch(JSONException expected){}
    }
    @Test public void retainsOnlySummaryNotPrivateCardContents()throws Exception{
        JSONObject payload=new JSONObject("{version:1,decks:[{id:'d',name:'English',subject:'English'}],cards:[{deckId:'d',front:'VERY_PRIVATE_WORD',back:'secret',proficiency:{attempts:5,score:85}}],logs:[]}");
        String json=StudySummary.fromPayload(payload).toString();assertFalse(json.contains("VERY_PRIVATE_WORD"));assertFalse(json.contains("secret"));assertFalse(json.contains("token"));
    }
}
