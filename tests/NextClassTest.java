package vn.nho.study;
import java.time.Instant;
public class NextClassTest {
 public static void main(String[] args){
  long now=Instant.parse("2026-12-21T01:00:00Z").toEpochMilli(),hour=60*NextClass.MINUTE;
  NextClass near=new NextClass("Triết",now+hour,60);
  NextClass far=new NextClass("Giải tích",now+2*NextClass.DAY,45);
  assert NextClass.choose(far,near,now)==near;
  assert NextClass.choose(near,far,now)==near;
  assert near.label(now).equals("Còn 1 giờ");
  assert near.detail().equals("21/12 · 09:00 – 10:00");
  assert far.label(now).equals("Ngày kia");
  assert far.label(now+16*hour).equals("Ngày mai");
  assert near.label(now+hour).equals("Đang học");
  assert NextClass.choose(null,near,near.end)==null;
  assert NextClass.choose(null,new NextClass("Đêm",now-9*hour,600),now)!=null;
  assert near.refreshAt(near.start)==near.end;
  assert near.refreshAt(near.start-1000)==near.start;
  System.out.println("Vietnam time, ordering, ongoing, overnight and ended slots passed");
 }
}
