import { CardRuleManager, CardType } from './CardRuleManager';

console.log('===== 斗地主牌型校验与比较测试 =====\n');

const testCases = [
    { cards: [3], name: '单张3' },
    { cards: [3, 3], name: '对子3' },
    { cards: [3, 3, 3], name: '三张3' },
    { cards: [3, 3, 3, 4], name: '三带一3334' },
    { cards: [3, 3, 3, 4, 4], name: '三带二33344' },
    { cards: [3, 4, 5, 6, 7], name: '顺子3-7' },
    { cards: [3, 3, 4, 4, 5, 5], name: '连对334455' },
    { cards: [3, 3, 3, 4, 4, 4], name: '飞机333444' },
    { cards: [3, 3, 3, 4, 4, 4, 5, 6], name: '飞机带单翅33344456' },
    { cards: [3, 3, 3, 4, 4, 4, 5, 5, 6, 6], name: '飞机带双翅3334445566' },
    { cards: [3, 3, 3, 3, 4, 5], name: '四带二333345' },
    { cards: [3, 3, 3, 3], name: '炸弹3333' },
    { cards: [16, 17], name: '火箭' },
    { cards: [2, 2, 2, 2], name: '炸弹2222' },
    { cards: [3, 4, 5, 6, 8], name: '无效顺子(缺7)' },
    { cards: [3, 3, 4, 4, 6, 6], name: '无效连对(缺5)' },
];

console.log('1. 牌型识别测试:');
console.log('----------------');
testCases.forEach((test, index) => {
    const result = CardRuleManager.identifyCardType(test.cards);
    console.log(`${index + 1}. ${test.name}:`);
    console.log(`   牌型: ${result.type}`);
    console.log(`   权重: ${result.power}`);
    console.log(`   长度: ${result.length}`);
    console.log();
});

console.log('\n2. 牌型比较测试:');
console.log('----------------');

const compareTests = [
    { prev: [3], current: [4], name: '单张3 vs 单张4' },
    { prev: [10], current: [11], name: '单张10 vs 单张J' },
    { prev: [3, 3], current: [4, 4], name: '对子33 vs 对子44' },
    { prev: [3, 3, 3], current: [4, 4, 4], name: '三张333 vs 三张444' },
    { prev: [3, 4, 5, 6, 7], current: [4, 5, 6, 7, 8], name: '顺子3-7 vs 4-8' },
    { prev: [3, 3, 4, 4, 5, 5], current: [4, 4, 5, 5, 6, 6], name: '连对334455 vs 445566' },
    { prev: [3, 3, 3, 3], current: [4, 4, 4, 4], name: '炸弹3333 vs 炸弹4444' },
    { prev: [3, 3, 3, 3], current: [16, 17], name: '炸弹3333 vs 火箭' },
    { prev: [3, 4, 5, 6, 7], current: [3, 3, 3, 3], name: '顺子 vs 炸弹' },
    { prev: [3, 3, 4, 4, 5, 5], current: [4, 5, 6, 7, 8], name: '连对 vs 不同长度顺子' },
];

compareTests.forEach((test, index) => {
    const prevResult = CardRuleManager.identifyCardType(test.prev);
    const result = CardRuleManager.compareCards(prevResult, test.current);
    console.log(`${index + 1}. ${test.name}:`);
    console.log(`   结果: ${result ? '可以出' : '不能出'}`);
    console.log();
});

console.log('===== 测试完成 =====');
