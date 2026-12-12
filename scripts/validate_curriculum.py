"""Validate the Nhớ sample and compare it with the supplied profile CSVs."""
import argparse
from collections import Counter, defaultdict
import csv
import json
from pathlib import Path
import re

LEVELS = ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')
FIELDS = {'id', 'headword', 'pos', 'cefr', 'tier', 'freqRank', 'topics',
          'viMeaning', 'ipa', 'examples', 'collocations', 'wordFamily', 'note', 'reviewed'}
INFLECTIONS = {'is': 'be', 'am': 'be', 'are': 'be', 'was': 'be', 'were': 'be',
               'children': 'child', 'men': 'man', 'women': 'woman', 'has': 'have'}

def tokens(text):
    return re.findall(r"[a-z]+(?:'[a-z]+)?", text.lower().replace('’', "'"))

def read_csv(path):
    with path.open(encoding='utf-8-sig', newline='') as handle:
        return list(csv.DictReader(handle))

def unique_keys(pairs):
    result={}
    for key,value in pairs:
        if key in result:
            raise ValueError(f'Duplicate JSON key: {key}')
        result[key]=value
    return result

def checks(root, profiles, grammar_csv):
    catalog = json.loads((root/'curriculum.json').read_text(encoding='utf-8'),object_pairs_hook=unique_keys)
    failures, audit = [], []
    def check(condition, message):
        if not condition:
            failures.append(message)
    check(catalog['version'] == 1, 'Unsupported catalog version')
    possible = defaultdict(set)
    ranking = {}
    for number, row in enumerate(profiles, 1):
        key = (row['headword'].lower(), row['pos'])
        ranking.setdefault(key, (row['CEFR'], number))
        possible[key[0]].add(row['CEFR'])
    topic_ids = {topic['id'] for topic in catalog['topics']}
    check(len(topic_ids) == len(catalog['topics']), 'Duplicate topic ID')
    word_ids = set()
    for id, word in catalog['words'].items():
        missing = FIELDS-word.keys()
        if missing:
            failures.append(f'{id}: missing {", ".join(sorted(missing))}')
            continue
        key = (word['headword'].lower(), word['pos'])
        check(id == word['id'] and id == re.sub(r'[^a-z0-9]+','-', '-'.join(key)).strip('-') and id not in word_ids, f'{id}: invalid or duplicate word ID')
        word_ids.add(id)
        legacy=word.get('legacy',False)
        editorial=word.get('editorial') in {'nho-core','nho-topic'}
        rank_ok=word['cefr'] in LEVELS and isinstance(word['freqRank'],int) and word['freqRank']>0
        check(word['tier'] in {'core','extended'} and (rank_ok or (legacy and word['cefr'] is None and word['freqRank'] is None) or (editorial and (word['cefr'] in LEVELS or word.get('editorial')=='nho-topic' and word['cefr'] is None and bool(word['topics'])) and word['freqRank'] is None)), f'{id}: invalid tier, level or rank')
        check(word['reviewed'] is False or word['reviewed'] is True, f'{id}: reviewed must be boolean')
        check(bool((editorial or word['ipa'].strip()) and word['viMeaning'].strip()), f'{id}: empty IPA or meaning')
        check((legacy or editorial or bool(word['topics'])) and set(word['topics']) <= topic_ids, f'{id}: unknown or missing topic')
        if profiles and not editorial and (not legacy or rank_ok):
            check(ranking.get(key) == (word['cefr'], word['freqRank']), f'{id}: source POS, level or row order mismatch')
        check(1 <= len(word['examples']) <= 2, f'{id}: expected one or two examples')
        for example in word['examples']:
            line=tokens(example['en'])
            pattern=tokens(word['headword'])
            check(legacy or any(line[i:i+len(pattern)]==pattern for i in range(len(line))),f'{id}: English example is missing its headword')
            check(bool(example['vi'].strip()),f'{id}: empty example translation')
            if legacy or editorial or not profiles or word['cefr'] not in LEVELS:
                continue
            for token in line:
                variant=INFLECTIONS.get(token,token)
                levels=possible.get(variant) or (possible.get(variant[:-1]) if variant.endswith('s') else None)
                if not levels:
                    failures.append(f'{id}: example token “{token}” is missing from the profiles')
                elif all(LEVELS.index(level)>LEVELS.index(word['cefr']) for level in levels):
                    failures.append(f'{id}: example token “{token}” is above {word["cefr"]} ({"/".join(sorted(levels))})')
    grammar_ids=set()
    source={row['ID']:row['CEFR-J Level'] for row in grammar_csv}
    for row in catalog['grammar']:
        id=row['id']
        check(id not in grammar_ids,f'{id}: duplicate lesson ID')
        grammar_ids.add(id)
        if 'questions' in row:
            check(row['reviewed'] in (True,False) and bool(row['formula'] and row['commonErrorsVi']),f'{id}: incomplete lesson')
            check([q['kind'] for q in row['questions']]==['choice','fill','correction','order','translation'],f'{id}: missing progressive exercise types')
            check(all(q.get('explanationVi') and ('answer' in q or 'answers' in q) for q in row['questions']),f'{id}: missing answer or explanation')
            check(len(row['cloze'])>=5 and all(front.count('___')==1 and back for front,back in row['cloze']),f'{id}: need at least five valid cloze prompts')
        refs=row['references']
        offsets=[]
        for ref in refs:
            if source:
                check(ref['id'] in source and ref['level']==source[ref['id']],f'{id}: grammar source level mismatch for {ref["id"]}')
            if ref['level'][:2]!=row['level']:
                offsets.append(f'{ref["point"]} → {ref["level"] or "trống trong CSV"} (#{ref["id"]})')
        audit.append((id,row['title'],'; '.join(offsets) or ('Cùng cấp trong các dòng đã đối chiếu' if refs else 'Chưa tìm được mã đối chiếu trực tiếp')))
    for path in sorted((root/'a1').glob('unit-*.json')):
        unit=json.loads(path.read_text(encoding='utf-8'))
        if unit['version']==2:
            check(all(catalog['words'].get(id,{}).get('unitWordId') for id in unit['vocabularyRefs']),f'{path.name}: missing vocabulary reference')
            check(unit['grammarRef'] in catalog['unitGrammar'],f'{path.name}: missing grammar reference')
            check(set(unit['curriculumGrammarRefs'])<=grammar_ids,f'{path.name}: missing linked lesson')
    pack_ids=set()
    for pack in catalog['packs']:
        check(pack['id'] not in pack_ids,f'{pack["id"]}: duplicate pack ID')
        pack_ids.add(pack['id'])
        check(len(pack['words'])==len(set(pack['words'])) and set(pack['words'])<=word_ids,f'{pack["id"]}: repeated or missing word')
        check(all(catalog['words'][id]['cefr']==pack['level'] for id in pack['words'] if id in word_ids),f'{pack["id"]}: level mismatch')
    curriculum_ids=set()
    scheduled=set()
    for lesson in catalog.get('cefrLessons',[]):
        ids=lesson['words']
        check(lesson['id'] not in curriculum_ids and lesson['level'] in LEVELS,f'{lesson["id"]}: invalid CEFR lesson')
        curriculum_ids.add(lesson['id'])
        check(0<len(ids)<=15 and len(ids)==len(set(ids)) and set(ids)<=word_ids,f'{lesson["id"]}: invalid word batch')
        check(not scheduled.intersection(ids),f'{lesson["id"]}: duplicate curriculum assignment')
        check(all(catalog['words'][id]['cefr']==lesson['level'] for id in ids if id in word_ids),f'{lesson["id"]}: CEFR mismatch')
        scheduled.update(ids)
    placement=catalog['placement']
    results=Counter((item['level'],item['real']) for item in placement)
    check(len({item['word'] for item in placement})==40 and all(results[level,real]==5 for level in LEVELS[:4] for real in (True,False)),'Placement must have 40 distinct, balanced items')
    if profiles:
        for item in placement:
            matches=possible.get(item['word'],set())
            check(item['level'] in matches if item['real'] else not matches, f'Placement source mismatch: {item["word"]}')
    return failures,audit

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--root',type=Path,default=Path('dist/data/english'))
    parser.add_argument('--vocabulary',type=Path,help='CEFR-J Vocabulary Profile v1.5 CSV')
    parser.add_argument('--octanove',type=Path,help='Octanove C1/C2 Profile v1.0 CSV')
    parser.add_argument('--grammar',type=Path,help='CEFR-J Grammar Profile 20180315 CSV')
    parser.add_argument('--audit',type=Path,help='Write the Vietnamese crosswalk as Markdown')
    args=parser.parse_args()
    profiles=sum((read_csv(path) for path in (args.vocabulary,args.octanove) if path),[])
    failures,audit=checks(args.root, profiles, read_csv(args.grammar) if args.grammar else [])
    if args.audit:
        lines=['# Đối chiếu lộ trình ngữ pháp với CEFR-J','',
               'So sánh cấp độ của mã trong CSV 20180315 với cấp độ đề xuất. Một bài có nhiều cấu trúc. Các mã mức tổng quát chỉ phản ánh phạm vi của chính mã đó. Cấp độ lộ trình đề xuất vẫn được giữ.','',
               '| Bài | Chủ điểm | Chênh lệch trong các mã đã đối chiếu |','|---|---|---|',
               *(f'| {id} | {title} | {findings} |' for id,title,findings in audit),'']
        args.audit.write_text('\n'.join(lines),encoding='utf-8')
    if not profiles:
        print('Structural validation only. Supply --vocabulary and --octanove to check example levels and word order.')
    for error in failures:print(error)
    print(f'{len(failures)} errors; {len(audit)} grammar lessons reviewed for source references.')
    return int(bool(failures))

if __name__=='__main__':
    raise SystemExit(main())
