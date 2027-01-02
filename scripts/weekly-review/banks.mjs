// Public generic curriculum only. Never store learner-specific flags, answers or ink here.
import weather from '../../units/school-english-l3/lesson-data.js';
import subjects from '../../units/school-english-l4/lesson-data.js';
import details from '../../units/school-english-l3/word-details.js';
const cn = (id,lesson,kind,prompt,answer,options,source) => ({id,lesson,kind,prompt,answer,options,source,section:kind==='choice'?'形近字辨析':'手寫練習'});
const d = id => 'https://dict.concised.moe.edu.tw/dictView.jsp?ID='+id;
export const chinese = [
cn('q01',7,'write','橋上裝了欄＿（ㄍㄢ），讓行人安全通過。','杆',null,d(13734)),
cn('q02',7,'write','依注音寫語詞：ㄌㄢˊ ㄍㄢ。','欄杆',null,d(13734)),
cn('q03',7,'choice','浴室牆面貼了ㄘˊ ㄓㄨㄢ。選出課本用字。','磁磚',['滋磚','磁磚','慈磚'],d(37820)),
cn('q04',7,'write','請解釋「欄杆」（ㄌㄢˊ ㄍㄢ）。','用柱條做成、有阻隔作用的圍欄。',null,d(13734)),
cn('q05',8,'write','聽見熟悉的＿律（ㄒㄩㄢˊ），大家跟著哼唱。','旋',null,d(28610)),
cn('q06',8,'write','依注音寫語詞：ㄒㄩㄢˊ ㄌㄩˋ。','旋律',null,d(28610)),
cn('q07',8,'choice','歌聲的ㄒㄩㄢˊ ㄌㄩˋ令人心情愉快。','旋律',['旅律','旋率','旋律'],d(28610)),
cn('q08',8,'write','解釋「旋律」（ㄒㄩㄢˊ ㄌㄩˋ）。','依節奏組織連續奏出的樂音。',null,d(28610)),
cn('q09',9,'write','志工把告示翻＿（ㄧˋ）成英文。','譯',null,d(5513)),
cn('q10',9,'write','依注音寫語詞：ㄈㄢ ㄧˋ。','翻譯',null,d(5513)),
cn('q11',9,'choice','申請資料時要確認ㄏㄨˋ ㄐㄧˊ登記。','戶籍',['戶藉','戶籍','戶集'],d(19993)),
cn('q12',9,'write','解釋「翻譯」（ㄈㄢ ㄧˋ）。','用另一種語言表達原來的內容。',null,d(5513)),
cn('q13',10,'write','老師耐心規＿（ㄑㄩㄢˋ）同學改過。','勸',null,d(17195)),
cn('q14',10,'write','依注音寫語詞：ㄍㄨㄟ ㄑㄩㄢˋ。','規勸',null,d(17195)),
cn('q15',10,'choice','姐姐耐心ㄍㄨㄟ ㄑㄩㄢˋ弟弟不要說謊。','規勸',['規勸','歸勸','規權'],d(17195)),
cn('q16',10,'write','解釋「規勸」（ㄍㄨㄟ ㄑㄩㄢˋ）。','用正確的道理勸人改過。',null,d(17195)),
cn('q17',11,'write','依注音寫語詞：ㄕㄨ ˙ㄗ。','梳子',null,d(35288)),
cn('q18',11,'choice','其他作品相比之下ㄢˋ ㄖㄢˊ ㄕ ㄙㄜˋ。','黯然失色',['暗然失色','黯然失色','黯然失設'],d(39833)),
cn('q19',11,'write','解釋「黯然失色」（ㄢˋ ㄖㄢˊ ㄕ ㄙㄜˋ）。','變得黯淡而失去光彩。',null,d(39833)),
cn('q20',11,'write','解釋「恍然大悟」（ㄏㄨㄤˇ ㄖㄢˊ ㄉㄚˋ ㄨˋ）。','突然完全明白。',null,d(21029)),
cn('q21',12,'write','山林非常＿靜（ㄧㄡ）。','幽',null,d(41221)),
cn('q22',12,'write','依注音寫語詞：ㄍㄨㄟˋ ㄏㄨㄚ。','桂花',null,d(17283)),
cn('q23',12,'choice','小徑遠離市區，十分ㄧㄡ ㄐㄧㄥˋ。','幽靜',['幼靜','幽淨','幽靜'],d(41221)),
cn('q24',12,'write','依課本解釋「澗」（ㄐㄧㄢˋ）。','兩三山間的流水。',null,'課本指定注釋'),
cn('q25',12,'write','依課本解釋「空」（ㄎㄨㄥ）。','安靜無聲。',null,'課本指定注釋'),
cn('q26',12,'write','解釋「幽靜」（ㄧㄡ ㄐㄧㄥˋ）。','優雅而清靜。',null,d(41221))
];
const image = (lesson,word) => '../../units/school-english-l'+lesson+'/images/'+word.toLowerCase().replaceAll(' ','-')+'.webp';
export const words=[...weather.words.map(w=>[3,...w]),...subjects.words.map(w=>[4,...w])].map(([lesson,word,meaning,emoji],i)=>({id:'w'+String(i+1).padStart(2,'0'),lesson,word,meaning,emoji,image:image(lesson,word),hint:details[word.toLowerCase()]?.[0]||details[word]?.[0]||'',example:details[word.toLowerCase()]?.[1]||details[word]?.[1]||'',translation:details[word.toLowerCase()]?.[2]||details[word]?.[2]||''}));
const en = (id,lesson,section,prompt,answer,opts,listen,imgs) => ({id,lesson,section,prompt,answer,options:opts,listen,images:imgs,kind:opts?'choice':'write'});
export const english=[
en('q01',3,'Listen and Choose｜辨音','聽單字，選出第一個音。','/k/',['/s/','/k/'],'cold'),
en('q02',3,'Listen and Choose｜辨音','聽單字，選出第一個音。','/s/',['/k/','/s/'],'city'),
en('q03',3,'Listen and Circle｜聽句選圖','聽句子，選出正確圖片。','rainy',['sunny','rainy','windy'],'It is rainy today.',3),
en('q04',3,'Listen and Circle｜聽句選圖','聽句子，選出正確圖片。','cloudy',['cloudy','hot','cool'],'It is cloudy today.',3),
en('q05',4,'Listen and Circle｜聽句選圖','聽句子，選出正確圖片。','science',['English','music','science'],'I like science.',4),
en('q06',4,'Listen and Circle｜聽句選圖','聽句子，選出正確圖片。','PE',['PE','math','art'],'I have PE class today.',4),
en('q07',3,'Listen and Mark O or X｜聽對話判圖','圖片是寒冷的天氣。聽對話是否符合圖片。','O',['O','X'],'Is it cold? Yes, it is.',null),
en('q08',4,'Listen and Mark O or X｜聽對話判圖','圖片是音樂課。聽對話是否符合圖片。','X',['O','X'],'Do you like music? No, I don’t. I like art.',null),
en('q09',3,'Listen and Circle｜聽句選圖','聽句子，選出正確圖片。','warm',['cold','warm','windy'],'It is warm.',3),
en('q10',4,'Listen and Circle｜聽句選圖','聽句子，選出正確圖片。','Chinese',['math','Chinese','social studies'],'I like Chinese.',4),
en('q11',3,'Read and Check｜讀寫','看圖，選出正確的句子。','It is windy.',['It is rainy.','It is windy.','It is hot.'],null,'windy'),
en('q12',4,'Read and Check｜讀寫','看圖，選出正確的句子。','I like music.',['I like math.','I like science.','I like music.'],null,'music'),
en('q13',3,'拼字手寫','看圖，寫出英文單字。','sunny',null,null,'sunny'),
en('q14',3,'拼字手寫','看圖，寫出英文單字。','cloudy',null,null,'cloudy'),
en('q15',4,'拼字手寫','看圖，寫出英文單字。','English',null,null,'English'),
en('q16',4,'拼字手寫','看圖，寫出英文單字。','social studies',null,null,'social studies'),
en('q17',3,'Answer the Questions｜完整句','How’s the weather today?（用 but 連接圖片中的兩種天氣）','It’s sunny but cold.',null,null,['sunny','cold']),
en('q18',3,'Answer the Questions｜完整句','Is it cold? 先簡答，再詳答。','No, it isn’t. It is hot.',null,null,'hot'),
en('q19',4,'Answer the Questions｜完整句','What subject do you like?','I like art.',null,null,'art'),
en('q20',4,'Answer the Questions｜完整句','Friday: science. Do you have math class on Friday? 先簡答，再詳答。','No, I don’t. I have science class on Friday.',null,null,'science')
];
english[6].prompt='看圖，聽對話是否符合圖片。';english[6].images='cold';
english[7].prompt='看圖，聽對話是否符合圖片。';english[7].images='music';
export const vocabulary=words.map(w=>({...w,id:w.id,kind:'write',section:'單字拼字',prompt:'寫出英文單字：'+w.meaning,answer:w.word}));
// 2027-01-01: independent original exercises, not historical school exams.
export const chinese0101=[
cn('q01',7,'write','看臺旁有一道隔開觀眾與球場的金屬圍欄。請寫出符合意義的二字語詞。','欄杆',null,d(13734)),
cn('q02',7,'write','請寫出「欄杆」的完整注音。','ㄌㄢˊ ㄍㄢ',null,d(13734)),
cn('q03',7,'write','陽臺邊緣需要加裝＿＿，以維護安全。（ㄌㄢˊ ㄍㄢ）','欄杆',null,d(13734)),
cn('q04',7,'choice','洗手臺旁的＿＿貼得很整齊。（ㄘˊ ㄓㄨㄢ）','磁磚',['慈磚','滋磚','磁磚'],d(37820)),
cn('q05',8,'write','忘了歌詞，卻還能哼出整首歌的＿＿。','旋律',null,d(28610)),
cn('q06',8,'write','請寫出「旋律」的完整注音。','ㄒㄩㄢˊ ㄌㄩˋ',null,d(28610)),
cn('q07',8,'write','用自己的話說明：為什麼說一首曲子有「旋律」？','樂音依照節奏連續組織而成。',null,d(28610)),
cn('q08',8,'choice','曲子剛開始的ㄒㄩㄢˊ ㄌㄩˋ很輕柔。','旋律',['旋率','旋律','旅律'],d(28610)),
cn('q09',9,'write','把展覽說明改用日文表達，這個工作叫什麼？','翻譯',null,d(5513)),
cn('q10',9,'write','請寫出「翻譯」的完整注音。','ㄈㄢ ㄧˋ',null,d(5513)),
cn('q11',9,'write','請寫出「戶籍」的完整注音。','ㄏㄨˋ ㄐㄧˊ',null,d(19993)),
cn('q12',9,'choice','搬家後要依規定辦理ㄏㄨˋ ㄐㄧˊ遷移。','戶籍',['戶藉','戶集','戶籍'],d(19993)),
cn('q13',10,'write','同學亂丟紙屑，小安說明理由，勸他改正。請用二字語詞形容小安的做法。','規勸',null,d(17195)),
cn('q14',10,'write','請寫出「規勸」的完整注音。','ㄍㄨㄟ ㄑㄩㄢˋ',null,d(17195)),
cn('q15',10,'write','朋友犯錯時，有人用道理勸他改正。請解釋這種「規勸」的意思。','用正確的道理勸人改過。',null,d(17195)),
cn('q16',10,'choice','他接受朋友善意的ㄍㄨㄟ ㄑㄩㄢˋ。','規勸',['歸勸','規勸','規權'],d(17195)),
cn('q17',11,'write','新紙燈一亮，旁邊的小燈顯得不亮眼。寫出符合情境的四字成語。','黯然失色',null,d(39833)),
cn('q18',11,'write','請寫出「黯然失色」的完整注音。','ㄢˋ ㄖㄢˊ ㄕ ㄙㄜˋ',null,d(39833)),
cn('q19',11,'write','原本看不懂題目，聽完解說後突然完全明白。請寫出四字成語。','恍然大悟',null,d(21029)),
cn('q20',11,'choice','頓時明白事情的真相：ㄏㄨㄤˇ ㄖㄢˊ ㄉㄚˋ ㄨˋ。','恍然大悟',['晃然大悟','恍然大悟','恍然大物'],d(21029)),
cn('q21',12,'write','竹林小徑幾乎沒有聲響，景緻清靜。請寫出符合情境的二字語詞。','幽靜',null,d(41221)),
cn('q22',12,'write','請寫出「幽靜」的完整注音。','ㄧㄡ ㄐㄧㄥˋ',null,d(41221)),
cn('q23',12,'write','依課本注釋，兩三山間的流水稱為什麼？','澗',null,'課本指定注釋'),
cn('q24',12,'choice','依課本注釋，哪個字表示安靜無聲？','空',['澗','空','朝'],'課本指定注釋')
];
export const english0101=[
en('q01',3,'Listen and Choose｜辨音','聽單字，選出第一個音。','/s/',['/s/','/k/'],'cent'),
en('q02',3,'Listen and Circle｜聽句選圖','聽句子，選出正確圖片。','windy',['hot','sunny','windy'],'It is windy this morning.',3),
en('q03',3,'Listen and Circle｜聽句選圖','聽句子，選出正確圖片。','cool',['cool','warm','hot'],'It is cool today.',3),
en('q04',4,'Listen and Circle｜聽句選圖','聽句子，選出正確圖片。','art',['math','art','PE'],'I have art class today.',4),
en('q05',4,'Listen and Circle｜聽句選圖','聽句子，選出正確圖片。','music',['music','science','Chinese'],'I like music very much.',4),
en('q06',3,'Listen and Mark O or X｜聽對話判圖','看圖，聽對話是否符合圖片。','X',['O','X'],'Is it sunny? Yes, it is.','rainy'),
en('q07',4,'Listen and Mark O or X｜聽對話判圖','看圖，聽對話是否符合圖片。','O',['O','X'],'Do you like English? Yes, I do.','English'),
en('q08',4,'Listen and Choose｜聽力','聽句子，選出星期。','Tuesday',['Monday','Tuesday','Friday'],'I have math class on Tuesday.'),
en('q09',3,'Listen and Write｜聽寫','聽音，寫出重複的英文天氣單字。','cloudy',null,'Cloudy. It is cloudy this morning. Cloudy.'),
en('q10',4,'Listen and Write｜課表','Thursday: music；Tuesday: ____。聽句子，寫出週二科目單字。','science',null,'I have science class on Tuesday.'),
en('q11',3,'Read and Check｜讀圖','看圖，選出正確句子。','It is warm.',['It is warm.','It is cold.','It is windy.'],null,'warm'),
en('q12',4,'Read and Check｜讀圖','看圖，選出正確句子。','I like PE.',['I like PE.','I like art.','I like science.'],null,'PE'),
en('q13',3,'Read and Choose｜文法','Is it hot? No, it _____.','isn’t',['is','am','isn’t']),
en('q14',4,'Read and Choose｜文法','Do you have art class on Monday? Yes, I _____.','do',['do','does','am']),
en('q15',3,'拼字手寫','看圖，寫出英文單字。','windy',null,null,'windy'),
en('q16',4,'拼字手寫','看圖，寫出英文單字。','math',null,null,'math'),
en('q17',3,'Answer the Questions｜完整句','How’s the weather today?（用 and 連接兩種天氣）','It is rainy and cool.',null,null,['rainy','cool']),
en('q18',3,'Answer the Questions｜完整句','Is it warm? 先簡答，再詳答。','Yes, it is. It is warm.',null,null,'warm'),
en('q19',4,'Answer the Questions｜完整句','What subject do you like?','I like PE.',null,null,'PE'),
en('q20',4,'Answer the Questions｜完整句','Tuesday: science. Do you have music class on Tuesday? 先簡答，再詳答。','No, I don’t. I have science class on Tuesday.',null,null,'science')
];
export const banks={'zh-20261225':{title:'國語五上期末複習｜12/25',questions:chinese},'en-20261225':{title:'英文五上期末複習｜12/25',questions:english},'zh-20270101':{title:'國語五上期末複習｜1/1',questions:chinese0101},'en-20270101':{title:'英文五上期末複習｜1/1',questions:english0101},'school-spelling':{title:'學校課程背單字｜第三、四課',questions:vocabulary}};
