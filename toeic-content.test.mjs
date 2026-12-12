import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';

const root=new URL('./dist/',import.meta.url);
const data=JSON.parse(fs.readFileSync(new URL('data/english/toeic-practice.json',root)));

test('each TOEIC audio track has playable media, answer inputs and a transcript',()=>{
  const tracks=data.listening.flatMap(unit=>unit.tracks);
  assert.equal(tracks.length,30);
  for(const track of tracks){
    assert.ok(track.questions.length,track.id);
    assert.ok(track.transcriptText.length||track.transcriptPictures?.length,track.id);
    assert.match(track.audio,/\.mp3$/);
    for(const file of [track.audio,...(track.transcriptPictures||[]),...track.questions.map(q=>q.picture).filter(Boolean)]){
      assert.ok(fs.statSync(new URL(file,root)).size>0,file);
    }
    assert.equal(new Set(track.questions.map(q=>q.number)).size,track.questions.length,track.id);
    for(const question of track.questions){
      assert.ok(question.prompt.trim(),track.id);
      assert.doesNotMatch(question.prompt,/\*NAN|\*File/,track.id);
      if(question.gradeText)assert.ok(question.answer.trim(),track.id);
      else if(Object.keys(question.options).length)assert.ok(Object.hasOwn(question.options,question.answer),track.id);
    }
  }
});

test('the graphic and numbered questions in file 4.5 were imported from the handout',()=>{
  const track=data.listening[3].tracks.find(item=>item.id==='4.5');
  assert.equal(track.questions[0].prompt,'What industry does the speaker work in?');
  assert.equal(track.questions[1].options.C,'Designs');
  assert.ok(track.questions[1].picture);
});
