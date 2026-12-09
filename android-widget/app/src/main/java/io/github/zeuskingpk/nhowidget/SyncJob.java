package io.github.zeuskingpk.nhowidget;
import android.app.job.*;
import android.content.*;
import android.os.Handler;
import android.os.Looper;
import java.util.concurrent.ConcurrentHashMap;

public class SyncJob extends JobService {
    static final int PERIODIC=601,MANUAL=602;
    private final ConcurrentHashMap<Integer,Task> tasks=new ConcurrentHashMap<>();
    static final long INTERVAL=15*60000L;
    static JobInfo job(Context c,boolean manual){
        JobInfo.Builder b=new JobInfo.Builder(manual?MANUAL:PERIODIC,new ComponentName(c,SyncJob.class)).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setBackoffCriteria(60000,JobInfo.BACKOFF_POLICY_EXPONENTIAL);
        if(manual)b.setMinimumLatency(0);else b.setPeriodic(INTERVAL,5*60000L).setPersisted(true);
        return b.build();
    }
    static boolean needsSchedule(JobInfo pending,boolean manual){return pending==null||(!manual&&pending.getIntervalMillis()!=INTERVAL);}
    static void schedule(Context c,boolean manual){
        if(!Vault.connected(c))return;JobScheduler scheduler=c.getSystemService(JobScheduler.class);
        if(needsSchedule(scheduler.getPendingJob(manual?MANUAL:PERIODIC),manual))scheduler.schedule(job(c,manual));
    }
    static void cancel(Context c){JobScheduler s=c.getSystemService(JobScheduler.class);s.cancel(PERIODIC);s.cancel(MANUAL);}
    private static class Task{volatile boolean stopped;}
    @Override public boolean onStartJob(JobParameters params){Task task=new Task();tasks.put(params.getJobId(),task);GitHubSync.EXEC.execute(()->{if(task.stopped)return;boolean ok=GitHubSync.sync(getApplicationContext());new Handler(Looper.getMainLooper()).post(()->{if(tasks.remove(params.getJobId(),task)&&!task.stopped)jobFinished(params,!ok&&Vault.connected(this));});});return true;}
    @Override public boolean onStopJob(JobParameters params){Task t=tasks.remove(params.getJobId());if(t!=null)t.stopped=true;return true;}
}
