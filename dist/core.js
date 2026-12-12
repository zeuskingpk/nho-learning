import {validateToeicAttempts} from './toeic-progress.js';
import {validateReadingTurns} from './reading-practice-model.js';
import {validateGrammarTurns} from './grammar-turns.js';
import {validateRoadmapAttempts} from './roadmap-model.js';
import {validateProductionAttempts} from './production-model.js';
import {validateComprehensionAttempts} from './comprehension-model.js';
import {validateGrammarAttempts} from './grammar-model.js';
import {validateEnglishPlans} from './english-plan.js';
import {validEnglishNewLimit} from './vocabulary-daily.js';
import {validateLearningRecords} from './learning-session-store.js';
import {validateVocabularyState} from './vocabulary-model.js';
import {validDeadline} from './deadline-core.js';
import {validCompanion} from './companion-core.js';
import {validExercises} from './exercise-core.js';
import {sm2Schedule,scheduledCards} from './scheduler.js';
import {validProficiency} from './adaptive.js';
export const dayKey=(t=Date.now())=>{const d=new Date(t);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
export const schedule=sm2Schedule;
export const eligible=scheduledCards;
export function validate(s){if(s?.version!==1||!Array.isArray(s.decks)||!Array.isArray(s.cards)||!Array.isArray(s.logs)||!s.settings)throw Error('Tệp không đúng định dạng sao lưu Nhớ.');const ids=new Set();for(const d of s.decks){if(typeof d.id!=='string'||!/^[a-zA-Z0-9_-]+$/.test(d.id)||ids.has(d.id)||typeof d.name!=='string'||!d.name.trim()||typeof d.subject!=='string'||typeof d.description!=='string')throw Error('Bộ thẻ không hợp lệ.');if(d.englishSide!==undefined&&!['front','back','off'].includes(d.englishSide))throw Error('Cấu hình tiếng Anh không hợp lệ.');if(!validDeadline(d.deadline))throw Error('Deadline bộ thẻ không hợp lệ.');ids.add(d.id)}const cards=new Set();for(const c of s.cards){if(typeof c.id!=='string'||!/^[a-zA-Z0-9_-]+$/.test(c.id)||cards.has(c.id)||!ids.has(c.deckId)||typeof c.front!=='string'||typeof c.back!=='string'||!c.front.trim()||!c.back.trim()||typeof c.note!=='string'||typeof c.tags!=='string'||typeof c.seen!=='boolean'||!['due','ease','reps','interval','lapses'].every(k=>Number.isFinite(c[k])&&c[k]>=0))throw Error('Dữ liệu thẻ không hợp lệ.');if(c.createdAt!==undefined&&c.createdAt!==null&&(!Number.isFinite(c.createdAt)||c.createdAt<0))throw Error('Ngày tạo thẻ không hợp lệ.');if(c.acceptedEnglish!==undefined&&(typeof c.acceptedEnglish!=='string'||c.acceptedEnglish.length>3000))throw Error('Đáp án tương đương không hợp lệ.');if(c.proficiency!==undefined&&!validProficiency(c.proficiency))throw Error('Mức thuần thục không hợp lệ.');if(c.consecutiveLapses!==undefined&&(!Number.isInteger(c.consecutiveLapses)||c.consecutiveLapses<0))throw Error('Số lần sai không hợp lệ.');cards.add(c.id)}if(!Number.isInteger(s.settings.newLimit)||s.settings.newLimit<0||s.settings.newLimit>1000||!Number.isInteger(s.settings.goal)||s.settings.goal<1||s.settings.goal>500)throw Error('Cài đặt không hợp lệ.');if(s.settings.reviewLimit!==undefined&&(!Number.isInteger(s.settings.reviewLimit)||s.settings.reviewLimit<0||s.settings.reviewLimit>10000))throw Error('Giới hạn ôn không hợp lệ.');for(const l of s.logs)if(typeof l.cardId!=='string'||!Number.isFinite(l.time)||!Number.isInteger(l.grade)||l.grade<0||l.grade>3||typeof l.isNew!=='boolean')throw Error('Lịch sử học không hợp lệ.');if(!validCompanion(s.companion))throw Error('Dữ liệu EXP hoặc chuỗi học không hợp lệ.');for(const k of ['petSound','petMotion'])if(s.settings[k]!==undefined&&typeof s.settings[k]!=='boolean')throw Error('Cài đặt linh vật không hợp lệ.');if(!validExercises(s))throw Error('Dữ liệu bài tập hoặc lịch sử làm bài không hợp lệ.');if(s.settings.englishNewLimit!==undefined&&!validEnglishNewLimit(s.settings.englishNewLimit))throw Error('Giới hạn từ mới Tiếng Anh không hợp lệ.');validateVocabularyState(s);validateLearningRecords(s);validateEnglishPlans(s);validateGrammarAttempts(s);validateComprehensionAttempts(s);validateProductionAttempts(s);validateRoadmapAttempts(s);validateGrammarTurns(s);validateReadingTurns(s);validateToeicAttempts(s);return s;}

