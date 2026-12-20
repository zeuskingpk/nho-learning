package vn.nho.study;

import android.content.Intent;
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
    @PluginMethod public void update(PluginCall call) {
        getContext().getSharedPreferences("nho", 0).edit()
            .putString("summary", call.getString("summary", "")).apply();
        StudyWidget.refresh(getContext());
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
