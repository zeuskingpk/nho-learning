package vn.nho.study;

import android.content.Intent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.os.Build;
import com.getcapacitor.JSObject;
import android.speech.tts.TextToSpeech;
import java.util.Locale;
import android.app.Activity;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

@CapacitorPlugin(name = "Study")
public class StudyPlugin extends Plugin {
    private TextToSpeech voice;
    private PluginCall pending;
    private boolean ready;

    @PluginMethod public void speak(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            if (pending != null) pending.resolve();
            pending = call;
            if (ready) { pronounce(); return; }
            if (voice != null) return;
            voice = new TextToSpeech(getContext().getApplicationContext(), status -> {
                if (voice == null) return;
                ready = status == TextToSpeech.SUCCESS && voice.setLanguage(Locale.US) >= 0;
                if (!ready) {
                    voice.shutdown();
                    voice = null;
                    if (pending != null) pending.reject("English voice unavailable");
                    pending = null;
                    return;
                }
                voice.setSpeechRate(0.9f);
                pronounce();
            });
        });
    }

    private void pronounce() {
        PluginCall call = pending;
        pending = null;
        if (call == null) return;
        String text = call.getString("text", "");
        if (voice.speak(text, TextToSpeech.QUEUE_FLUSH, null, call.getCallbackId()) == TextToSpeech.ERROR)
            call.reject("Speech unavailable");
        else call.resolve();
    }

    private void silence() {
        if (pending != null) pending.resolve();
        pending = null;
        if (voice != null) voice.stop();
    }

    @PluginMethod public void silence(PluginCall call) {
        getActivity().runOnUiThread(() -> { silence(); call.resolve(); });
    }

    @Override protected void handleOnPause() { silence(); }
    @Override protected void handleOnDestroy() {
        silence();
        if (voice != null) voice.shutdown();
        voice = null;
        ready = false;
    }

    @PluginMethod public void pinWidget(PluginCall call) {
        final Class<?> provider;
        switch (call.getString("kind", "")) {
            case "flash": provider = FlashWidget.class; break;
            case "goals": case "schedule": provider = StudyWidget.class; break;
            default: call.reject("Unknown widget"); return;
        }
        Activity activity = getActivity();
        if (activity == null || Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            call.resolve(new JSObject().put("requested", false));
            return;
        }
        activity.runOnUiThread(() -> {
            try {
                AppWidgetManager manager = AppWidgetManager.getInstance(activity);
                boolean requested = manager != null && manager.isRequestPinAppWidgetSupported()
                    && manager.requestPinAppWidget(new ComponentName(activity, provider), null, null);
                // Android may still ask for confirmation or the user may cancel.
                call.resolve(new JSObject().put("requested", requested));
            } catch (RuntimeException ex) {
                call.reject("Widget request unavailable");
            }
        });
    }

    @PluginMethod public void update(PluginCall call) {
        String summary = call.getString("summary","");
        boolean changed = !summary.equals(getContext().getSharedPreferences("nho",0).getString("summary",""));
        getContext().getSharedPreferences("nho", 0).edit()
            .putString("widgetSchedule",call.getString("schedule","[]"))
            .putString("flameDay", call.getBoolean("studied", false) ? call.getString("day","") : "")
            .putString("summary", summary).apply();
        StudyWidget.refresh(getContext());
        if (changed) FlashWidget.refresh(getContext());
        FlashWidget.sync(getContext(),call.getString("day",""),call.getString("cards","[]"));
        call.resolve();
    }

    @PluginMethod public void save(PluginCall call) {
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType(call.getString("mime","application/json"));
        intent.putExtra(Intent.EXTRA_TITLE, call.getString("name","nho.json"));
        startActivityForResult(call, intent, "writeDocument");
    }

    @ActivityCallback private void writeDocument(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Intent data = result.getData();
        if (result.getResultCode() != Activity.RESULT_OK || data == null || data.getData() == null) {
            call.reject("Đã hủy lưu");
            return;
        }
        try (OutputStream stream = getContext().getContentResolver().openOutputStream(data.getData(),"wt")) {
            if (stream == null) throw new java.io.IOException();
            stream.write(call.getString("content","").getBytes(StandardCharsets.UTF_8));
        } catch (Exception e) {
            call.reject("Không thể lưu tệp");
            return;
        }
        call.resolve();
    }
}
