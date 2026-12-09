import test from 'node:test';
import assert from 'node:assert/strict';
import {pronunciationText,englishVoice,createPronunciation} from './dist/pronunciation.js';
test('pronunciation reads the configured English side only, never the Vietnamese prompt or other subjects',()=>{
 const en={name:'TOEIC',subject:'Tiếng Anh',englishSide:'front'},c={front:'  take\n part in  ',back:'tham gia'};
 assert.equal(pronunciationText(c,en),'take part in');assert.equal(pronunciationText({front:c.back,back:c.front},{...en,englishSide:'back'}),'take part in');
 assert.equal(pronunciationText(c,{...en,englishSide:'off'}),'take part in');assert.equal(pronunciationText(c,{name:'Toán',subject:'Toán',englishSide:'off'}),'');
});
test('voice selection chooses English even when device default is Vietnamese',()=>{
 const vi={lang:'vi-VN',default:true},us={lang:'en-US',localService:true},gb={lang:'en-GB'};
 assert.equal(englishVoice([vi,gb,us]),us);assert.equal(englishVoice([vi,gb]),gb);assert.equal(englishVoice([vi]),null);
});
test('speech is click-only, can replay, cancels overlaps and ignores callbacks from an old utterance',()=>{
 const spoken=[],states=[],errors=[];let cancelled=0;
 const synth={getVoices:()=>[{lang:'en-US'}],resume(){},speak:u=>spoken.push(u),cancel(){cancelled++;}};
 const player=createPronunciation({synth,Utterance:class{constructor(text){this.text=text;}},changed:x=>states.push(x),notify:x=>errors.push(x),setTimer:()=>1,clearTimer(){}});
 assert.equal(spoken.length,0);player.play('apple');assert.equal(spoken[0].text,'apple');assert.equal(spoken[0].lang,'en-US');assert.equal(spoken[0].rate,.9);
 player.play('pear');assert.equal(cancelled,1);assert.equal(spoken.length,2);spoken[0].onerror({error:'network'});assert.equal(errors.length,0);assert.equal(states.at(-1),true);
 spoken[1].onend();assert.equal(states.at(-1),false);player.play('pear');assert.equal(spoken.length,3);player.play('pear');assert.equal(cancelled,2);assert.equal(states.at(-1),false);
});
test('unsupported or missing English voice gives feedback; late-loading voices use an explicit English language',()=>{
 const errors=[],spoken=[];const options={notify:x=>errors.push(x),Utterance:class{constructor(text){this.text=text;}},setTimer:()=>1,clearTimer(){}};
 createPronunciation({...options,synth:null}).play('apple');assert.equal(errors.length,1);
 const synth={getVoices:()=>[{lang:'vi-VN'}],resume(){},speak:u=>spoken.push(u),cancel(){}};
 createPronunciation({...options,synth}).play('apple');assert.equal(spoken.length,0);assert.equal(errors.length,2);
 synth.getVoices=()=>[];const player=createPronunciation({...options,synth});player.play('apple');assert.equal(spoken[0].lang,'en-US');spoken[0].onerror({error:'network'});assert.equal(errors.length,3);
});
