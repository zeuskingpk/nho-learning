package vn.nho.study;

import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.*;
import java.net.URL;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.concurrent.atomic.AtomicBoolean;
import javax.net.ssl.HttpsURLConnection;

@CapacitorPlugin(name = "NhoUpdate")
public class NhoUpdatePlugin extends Plugin {
    private static final AtomicBoolean busy = new AtomicBoolean();

    private PackageInfo current() throws PackageManager.NameNotFoundException {
        return getContext().getPackageManager().getPackageInfo(getContext().getPackageName(), PackageManager.GET_SIGNATURES);
    }

    @PluginMethod public void version(PluginCall call) {
        try {
            PackageInfo app = current();
            call.resolve(new JSObject().put("code", app.versionCode).put("name", app.versionName));
        } catch (Exception e) { call.reject("Không đọc được phiên bản Nhớ."); }
    }

    @PluginMethod public void install(PluginCall call) {
        if (!busy.compareAndSet(false,true)) { call.reject("Bản mới đang được tải."); return; }
        new Thread(() -> {
            try {
                int code = call.getInt("code", 0);
                int size = call.getInt("size", 0);
                String digest = call.getString("digest", "");
                PackageInfo app = current();
                if (code <= app.versionCode || size <= 0 || size > 104857600 || !digest.matches("[a-f0-9]{64}")) {
                    call.reject("Gói cập nhật không hợp lệ."); return;
                }
                PackageManager pm = getContext().getPackageManager();
                if (Build.VERSION.SDK_INT >= 26 && !pm.canRequestPackageInstalls()) {
                    Intent permission = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + app.packageName));
                    launch(call, permission, true);
                    return;
                }
                File apk = new File(getContext().getCacheDir(), "nho-" + digest + ".apk");
                if (!valid(apk, size, digest)) {
                    String url = "https://github.com/zeuskingpk/nho-learning/releases/download/android-" + code + "/Nho-Android-" + code + ".apk";
                    download(new URL(url), apk, size);
                    if (!valid(apk, size, digest)) { call.reject("Tệp tải về không khớp. Hãy thử lại."); return; }
                }
                PackageInfo next = pm.getPackageArchiveInfo(apk.getAbsolutePath(), PackageManager.GET_SIGNATURES);
                if (next == null || !app.packageName.equals(next.packageName) || next.versionCode != code ||
                        app.signatures == null || app.signatures.length == 0 || !Arrays.equals(app.signatures, next.signatures)) {
                    call.reject("Gói cài hoặc chữ ký không khớp. Giữ nguyên ứng dụng hiện tại, đừng gỡ cài đặt."); return;
                }
                Uri uri = FileProvider.getUriForFile(getContext(), app.packageName + ".fileprovider", apk);
                launch(call, new Intent(Intent.ACTION_VIEW).setDataAndType(uri, "application/vnd.android.package-archive")
                        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION), false);
            } catch (Exception e) { call.reject("Không tải được bản mới. Hãy kiểm tra mạng và dung lượng trống."); }
            finally { busy.set(false); }
        }, "NhoUpdate").start();
    }

    private void launch(PluginCall call, Intent intent, boolean permission) {
        getActivity().runOnUiThread(() -> {
            try {
                getActivity().startActivity(intent);
                call.resolve(new JSObject().put("permission", permission));
            } catch (Exception e) { call.reject("Không mở được trình cài đặt Android."); }
        });
    }

    private static boolean valid(File file, int size, String hash) throws Exception {
        if (!file.isFile() || file.length() != size) return false;
        MessageDigest md = MessageDigest.getInstance("SHA-256");
        try (InputStream input = new FileInputStream(file)) {
            byte[] buf = new byte[32768];
            int n;
            while ((n = input.read(buf)) != -1) md.update(buf, 0, n);
        }
        StringBuilder result = new StringBuilder();
        for (byte b : md.digest()) result.append(String.format(java.util.Locale.ROOT, "%02x", b & 255));
        return hash.equals(result.toString());
    }

    private static void download(URL url, File file, int size) throws IOException {
        for (int i = 0; i < 5; i++) {
            String host = url.getHost();
            if (!"https".equals(url.getProtocol()) || !(host.equals("github.com") || host.equals("release-assets.githubusercontent.com")
                    || host.equals("objects.githubusercontent.com"))) throw new IOException();
            HttpsURLConnection conn = (HttpsURLConnection) url.openConnection();
            try {
                conn.setInstanceFollowRedirects(false);
                conn.setConnectTimeout(15000);
                conn.setReadTimeout(30000);
                int status = conn.getResponseCode();
                if (status >= 300 && status < 400) {
                    url = new URL(url, conn.getHeaderField("Location"));
                    continue;
                }
                if (status != 200) throw new IOException();
                try (InputStream input = conn.getInputStream(); OutputStream out = new FileOutputStream(file)) {
                    byte[] buf = new byte[32768];
                    int n, remaining = size;
                    while ((n = input.read(buf)) != -1) {
                        if ((remaining -= n) < 0) throw new IOException();
                        out.write(buf, 0, n);
                    }
                }
                return;
            } finally { conn.disconnect(); }
        }
        throw new IOException();
    }
}
