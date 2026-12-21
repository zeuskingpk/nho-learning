package vn.nho.study;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override public void onCreate(android.os.Bundle state) {
        registerPlugin(StudyPlugin.class);
        registerPlugin(NhoUpdatePlugin.class);
        super.onCreate(state);
        getOnBackPressedDispatcher().addCallback(this, new androidx.activity.OnBackPressedCallback(true) {
            @Override public void handleOnBackPressed() {
                if (bridge == null) { finish(); return; }
                android.webkit.WebView web = bridge.getWebView();
                web.evaluateJavascript(
                    "(()=>{const d=document.querySelector('dialog[open]');" +
                    "if(d){d.close();return true}" +
                    "return !window.dispatchEvent(new Event('nho-back',{cancelable:true}))})()",
                    handled -> {
                        if ("true".equals(handled) || isFinishing()) return;
                        if (web.canGoBack()) web.goBack();
                        else moveTaskToBack(true);
                    });
            }
        });
    }
}
