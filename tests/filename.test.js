const {test}=require('node:test'); const assert=require('node:assert/strict'); const {prepareTitle,buildFilename}=require('../extension/filename');
const cases=[
['JJWXC URL 1','https://www.jjwxc.net/onebook.php?novelid=5833245&chapterid=1','穿进赛博游戏后干掉BOSS成功上位','穿进赛博游戏后干掉BOSS成功上位','1'],
['JJWXC URL 25','https://www.jjwxc.net/onebook.php?novelid=5833245&chapterid=25','穿进赛博游戏后干掉BOSS成功上位','穿进赛博游戏后干掉BOSS成功上位','25'],
['Fanqie 1','https://fanqienovel.com/reader/6985746826607788574','北派盗墓笔记第1章 离家在线免费阅读_番茄小说官网','北派盗墓笔记','1'],
['Fanqie 8','https://fanqienovel.com/reader/6985746826607788574','北派盗墓笔记第8章 水缸在线免费阅读_番茄小说官网','北派盗墓笔记','8'],
['Chinese numeral','https://example.com/a','小说第一百二十八章 夜','小说','128'],
['English chapter','https://example.com/a','Novel - Chapter 25','Novel','25'],
['ordinary page','https://example.com/a','News today','News today',''],
['Fanqie opaque ID','https://fanqienovel.com/reader/6985746826607788574','Novel','Novel','']];
for(const [name,url,title,expected,chapter] of cases) test(name,()=>{const a=prepareTitle({url,title});assert.equal(a.title,expected);assert.equal(a.chapterNumber,chapter);assert.equal(buildFilename('Translated Title',a.chapterNumber),'Translated Title'+(chapter?' CH'+chapter:'')+'.txt');});
test('long title retains suffix',()=>{const f=buildFilename('a'.repeat(300),'128');assert.equal(f.length,154);assert.ok(f.endsWith(' CH128.txt'));});
test('invalid Windows characters',()=>assert.equal(buildFilename('A:B/C?','1'),'A-B-C- CH1.txt'));
test('duplicate suffix',()=>assert.equal(buildFilename('Novel CH8','8'),'Novel CH8.txt'));
test('reserved name',()=>assert.equal(buildFilename('CON',''),'_CON.txt'));
test('Fanqie document title preferred over metadata',()=>assert.equal(prepareTitle({url:'https://fanqienovel.com/reader/123',title:'离家',pageTitle:'北派盗墓笔记第1章 离家在线免费阅读_番茄小说官网'}).title,'北派盗墓笔记'));
test('JJWXC URL overrides heading',()=>assert.equal(prepareTitle({url:'https://www.jjwxc.net/onebook.php?chapterid=25',title:'Novel',chapterNumber:'2'}).chapterNumber,'25'));
