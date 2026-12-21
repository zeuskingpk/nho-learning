package vn.nho.study;

final class Cursor {
    int index;
    boolean back;
    final int size;
    Cursor(int index, boolean back, int size) {
        this.index=index;
        this.back=back;
        this.size=size;
    }
    static String face(boolean back,String word,String meaning) {
        if(!back)return word;
        return meaning.trim().isEmpty()?"Chưa có nghĩa tiếng Việt":meaning;
    }
    static String goalSummary(String saved) {
        int separator=saved.indexOf(" · ");
        if(separator<0)return "";
        return saved.substring(separator+3).replace(" ngày liên tiếp"," ngày").replace(" mục tiêu ngày"," mục tiêu");
    }
    void move(String action) {
            if ("flip".equals(action) && index<size) { back=!back; return; }
            if ("prev".equals(action)) index=Math.max(0,index-1);
            if ("next".equals(action)) index=Math.min(size,index+1);
            if ("flip".equals(action) && index>=size) index=0;
            back=false;
        }
 }
