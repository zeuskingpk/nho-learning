const englishLang=lang=>/^en(?:-|$)/i.test(lang);
const normalized=lang=>lang.toLowerCase().replace('_','-');
export const availableVoices=()=>globalThis.speechSynthesis?.getVoices().filter(voice=>englishLang(normalized(voice.lang)))||[];
export function voiceFor(voices,lang,alternate=false){
  const base=voices.find(voice=>normalized(voice.lang)===normalized(lang))||voices[0];
  if(!alternate)return base;
  return voices.find(voice=>voice!==base&&normalized(voice.lang)===normalized(lang))||voices.find(voice=>voice!==base)||base;
}
export function createSpeechPlayer(notify){
  let generation=0,current;
  const synth=globalThis.speechSynthesis;
  function stop(){
    generation++;
    if(current){current=null;synth?.cancel();}
  }
  function play(lines,{lang,rate}){
    stop();
    if(!synth||!globalThis.SpeechSynthesisUtterance){notify('Thiết bị chưa hỗ trợ phát giọng tiếng Anh.');return;}
    const voices=availableVoices(),token=generation;
    function next(index){
      if(token!==generation||index>=lines.length){current=null;return;}
      const item=lines[index];
      const phrase=new SpeechSynthesisUtterance(item.text);
      const voice=voiceFor(voices,lang,item.voice===1);
      if(voice)phrase.voice=voice;
      phrase.lang=voice?.lang||lang;
      phrase.rate=rate;
      phrase.onend=()=>{if(token===generation)next(index+1);};
      phrase.onerror=event=>{
        if(token!==generation)return;
        current=null;
        if(!['canceled','interrupted'].includes(event.error))notify('Chưa phát được. Kiểm tra giọng tiếng Anh hoặc thử lại.');
      };
      current=phrase;
      try{synth.speak(phrase);}catch{current=null;notify('Chưa phát được âm thanh. Hãy thử lại.');}
    }
    next(0);
  }
  return {play,stop};
}
