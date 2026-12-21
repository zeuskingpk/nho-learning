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
        void move(String action) {
            if ("flip".equals(action) && index<size) { back=!back; return; }
            if ("prev".equals(action)) index=Math.max(0,index-1);
            if ("next".equals(action)) index=Math.min(size,index+1);
            if ("flip".equals(action) && index>=size) index=0;
            back=false;
        }
 }
