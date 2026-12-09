package io.github.zeuskingpk.nhowidget;
import android.content.*;
public class BootReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context c,Intent i){if(Intent.ACTION_BOOT_COMPLETED.equals(i.getAction())||Intent.ACTION_MY_PACKAGE_REPLACED.equals(i.getAction())){NhoWidget.updateAll(c);SyncJob.schedule(c,false);SyncJob.schedule(c,true);}}
}
