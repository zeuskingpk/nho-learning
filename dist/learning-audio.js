import {englishVoice} from './pronunciation.js';
import {hasNative,nativeCall} from './native-host.js';
import {validAudioUrl} from './vocabulary-model.js';

export function createLearningAudio({synth=globalThis.speechSynthesis,Utterance=globalThis.SpeechSynthesisUtterance,AudioClass=globalThis.Audio,
  native=hasNative(),call=nativeCall,changed=()=>{},notify=()=>{},setTimer=setTimeout,clearTimer=clearTimeout}={}) {
  let generation=0,media=null,speech=null,timer=null,cancelPending=null,voices=synth?.getVoices()||[],capabilities={};
  const onVoices=()=>{voices=synth?.getVoices()||[];};
  synth?.addEventListener?.('voiceschanged',onVoices);
  if(native)call('bootstrap').then(v=>{capabilities=v?.capabilities||{};}).catch(()=>{});
  const stop=()=>{generation++;clearTimer(timer);timer=null;cancelPending?.();cancelPending=null;if(media){media.pause();media.removeAttribute('src');media.load?.();media=null;}if(speech){speech=null;synth?.cancel();}if(native)call('stopSpeech').catch(()=>{});changed(false);};
  function synthesis(text,slow,token){
    return new Promise(resolve=>{
      if(!synth||!Utterance){resolve(false);return;}
      const voice=englishVoice(voices);
      if(voices.length&&!voice){resolve(false);return;}
      let settled=false;
      const done=ok=>{if(settled)return;settled=true;clearTimer(timer);cancelPending=null;resolve(ok);};
      cancelPending=()=>done(false);
      try{
        speech=new Utterance(text);speech.lang=voice?.lang||'en-US';if(voice)speech.voice=voice;speech.rate=slow?.7:1;
        speech.onstart=()=>{if(token===generation){changed(true);done(true);}};
        speech.onend=()=>{if(token===generation){speech=null;changed(false);done(true);}};
        speech.onerror=()=>{if(token===generation){speech=null;changed(false);done(false);}};
        timer=setTimer(()=>{if(token===generation){stop();done(false);}},8000);
        synth.resume();synth.speak(speech);
      }catch{done(false);}
    });
  }
  async function play({word,audioUrl=''},slow=false){
    stop();const token=generation;
    if(!word?.trim())return false;
    if(audioUrl&&validAudioUrl(audioUrl)&&AudioClass){
      try{
        if(native&&capabilities.audioFile)await call('allowAudio',{url:new URL(audioUrl,location.href).href});
        if(token!==generation)return false;
        media=new AudioClass(audioUrl);media.playbackRate=slow?.7:1;
        const loaded=await new Promise(resolve=>{
          let settled=false;const finish=ok=>{if(settled)return;settled=true;clearTimer(timer);cancelPending=null;resolve(ok);};
          cancelPending=()=>finish(false);
          media.onplaying=()=>{if(token===generation){changed(true);finish(true);}};
          media.onended=()=>{if(token===generation)changed(false);};
          media.onerror=()=>{if(token===generation){changed(false);finish(false);}};
          timer=setTimer(()=>finish(false),8000);
          const attempt=media.play();attempt?.catch(()=>finish(false));
        });
        if(token!==generation)return false;
        if(loaded)return true;
        media?.pause();media=null;notify('Tệp âm thanh chưa mở được; chuyển sang giọng đọc tiếng Anh.');
      }catch{if(token!==generation)return false;}
    }
    if(native&&(!slow||capabilities.speechRate)){
      try{const ok=await call('speak',{text:word,rate:slow?.7:1});if(token!==generation)return false;changed(ok!==false);return ok!==false;}catch(e){notify(e.message);return false;}
    }
    if(slow&&native&&!synth){notify('Bản ứng dụng này chưa hỗ trợ tốc độ chậm. Bạn vẫn có thể nghe thường hoặc dùng bản web.');return false;}
    const ok=await synthesis(word,slow,token);
    if(!ok&&token===generation)notify('Chưa phát được âm thanh. Kiểm tra giọng tiếng Anh hoặc mạng rồi thử lại; lượt này không tính vào số lần nghe.');
    return ok;
  }
  const ended=()=>changed(false);globalThis.window?.addEventListener('nho-speech-ended',ended);
  return {play,stop,destroy(){stop();synth?.removeEventListener?.('voiceschanged',onVoices);globalThis.window?.removeEventListener('nho-speech-ended',ended);}};
}
