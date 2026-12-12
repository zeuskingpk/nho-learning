// Compose a view of the catalog; persisted cards, logs and decks are not mutated.
export function withToeicVocabulary(catalog, supplementary) {
  if (!catalog || supplementary?.version!==1 || !Array.isArray(supplementary.words)) return catalog;
  const words={...catalog.words};
  const topics=catalog.topics.slice();
  const ids=new Set([...topics.map(t=>t.id),'grammar-notes','toeic','other']);
  for(const topic of supplementary.topics??[]){
    if(typeof topic?.id!=='string'||!/^toeic-f-[a-z0-9-]+$/.test(topic.id)||typeof topic.name!=='string'||!topic.name.trim()||ids.has(topic.id)) continue;
    ids.add(topic.id);topics.push({id:topic.id,name:topic.name});
  }
  for(const link of supplementary.existingTopicLinks??[]){
    const current=words[link.id??link.wordId];
    if(!current||!Array.isArray(link.topics))continue;
    words[current.id]={...current,sourceRefs:[...(current.sourceRefs??[]),...(Array.isArray(link.sourceRefs)?link.sourceRefs:[])],topics:[...new Set([...current.topics,...link.topics.filter(x=>ids.has(x))])]};
  }
  for(const word of supplementary.words){
    if(!word||typeof word.id!=='string'||!/^toeic-f-[a-z0-9-]+$/.test(word.id)||Object.hasOwn(words,word.id)||
      typeof word.headword!=='string'||!word.headword.trim()||typeof word.viMeaning!=='string'||!word.viMeaning.trim()||
      !Array.isArray(word.topics)||!Array.isArray(word.examples)||!Array.isArray(word.collocations))continue;
    const assigned=[...new Set(word.topics.filter(id=>ids.has(id)))];
    if(assigned.length)words[word.id]={...word,topics:assigned};
  }
  return {...catalog,words,topics};
}
