package vn.nho.study;
public class FlashCursorTest {
    public static void main(String[] args) {
        Cursor c = new Cursor(0,false,3);
        c.move("prev"); assert c.index==0;
        c.move("flip"); assert c.back;
        c.move("flip"); assert !c.back;
        c.move("next"); c.move("flip"); assert c.index==1 && c.back;
        c.move("next"); assert c.index==2 && !c.back;
        c.move("next"); c.move("next"); assert c.index==3 && !c.back;
        c.move("prev"); assert c.index==2;
        c.move("next"); c.move("flip"); assert c.index==0 && !c.back;
        c = new Cursor(0,false,0);
        c.move("flip"); c.move("next"); assert c.index==0 && !c.back;
        System.out.println("Widget navigation passed");
    }
}
