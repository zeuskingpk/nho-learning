import {hasNative,nativeCall} from './native-host.js';
import {subjectFolder} from './folders.js';
import {englishSide} from './learning.js';

export function pronunciationText(card,deck){
 if(!card||!deck||subjectFolder(deck)!=='Tiếng Anh')return '';
 return String(englishSide(deck)==='back'?card.back:card.front).normalize('NFC').trim().replace(/\s+/g,' ');
}
export function englishVoice(voices){
 const english=voices.filter(v=>/^en(?:[-_]|$)/i.test(v.lang));
 return english.find(v=>/^en[-_]US$/i.test(v.lang)&&v.localService)||english.find(v=>/^en[-_]US$/i.test(v.lang))||english.find(v=>v.default)||english[0]||null;
}
// Called only by a deliberate speaker click, never by card rendering or grading.
export function createPronunciation({synth=globalThis.speechSynthesis,Utterance=globalThis.SpeechSynthesisUtterance,notify=()=>{},changed=()=>{},setTimer=setTimeout,clearTimer=clearTimeout}={}){
 let current=null,timer=null,generation=0;
 if(hasNative()){
  const stop=()=>{current=null;changed(false);nativeCall('stopSpeech').catch(()=>{});};
  window.addEventListener('nho-speech-ended',()=>{current=null;changed(false);});
  return {stop,async play(text){text=String(text||'').trim();if(!text)return;if(current===text){stop();return;}current=text;changed(true);try{await nativeCall('speak',{text});}catch(e){current=null;changed(false);notify(e.message);}}};
 }
 function stop(){generation++;clearTimer(timer);timer=null;if(current){current=null;try{synth.cancel();}catch{}}changed(false);}
 function play(text){
  text=String(text||'').trim();if(!text)return;
  if(!synth||!Utterance){notify('Trình duyệt này chưa hỗ trợ phát âm. Hãy mở web bằng Chrome hoặc Safari.');return;}
  if(current?.text===text){stop();return;}
  stop();const token=generation;
  try{
   const voices=synth.getVoices(),voice=englishVoice(voices);
   if(voices.length&&!voice){notify('Thiết bị chưa có giọng tiếng Anh. Hãy thêm giọng tiếng Anh trong cài đặt giọng nói của thiết bị rồi thử lại.');return;}
   const speech=new Utterance(text);speech.lang=voice?.lang||'en-US';if(voice)speech.voice=voice;speech.rate=.9;speech.pitch=1;speech.volume=1;current=speech;
   const done=()=>{if(token!==generation)return;clearTimer(timer);timer=null;current=null;changed(false);};
   speech.onstart=()=>{if(token!==generation)return;clearTimer(timer);timer=null;changed(true);};
   speech.onend=done;
   speech.onerror=e=>{if(token!==generation)return;done();if(!['canceled','interrupted'].includes(e.error))notify('Chưa phát được âm thanh. Kiểm tra âm lượng, kết nối mạng hoặc giọng tiếng Anh rồi bấm loa để thử lại.');};
   changed(true);timer=setTimer(()=>{if(token!==generation||!current)return;stop();notify('Giọng đọc chưa sẵn sàng. Bạn thử bấm loa lại nhé.');},8000);
   synth.resume();synth.speak(speech);
  }catch{stop();notify('Chưa phát được âm thanh. Bạn thử bấm loa lại nhé.');}
 }
 return {play,stop};
}
