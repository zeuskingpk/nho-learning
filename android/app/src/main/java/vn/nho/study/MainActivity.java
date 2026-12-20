package vn.nho.study;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override public void onCreate(android.os.Bundle state) {
        registerPlugin(StudyPlugin.class);
        super.onCreate(state);
    }
}
