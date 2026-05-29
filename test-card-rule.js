const CardType = {
    Single: "single",
    Pair: "pair",
    Triple: "triple",
    TripleWithOne: "triple_with_one",
    TripleWithTwo: "triple_with_two",
    Straight: "straight",
    DoubleStraight: "double_straight",
    Aircraft: "aircraft",
    AircraftWithWings: "aircraft_with_wings",
    FourWithTwo: "four_with_two",
    Bomb: "bomb",
    Rocket: "rocket",
    Invalid: "invalid"
};

class CardRuleManager {
    static CARD_VALUES = {
        3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9, 10: 10,
        11: 11, 12: 12, 13: 13, 14: 14, 15: 15, 16: 16, 17: 17
    };

    static getCardValue(card) {
        return this.CARD_VALUES[card] || 0;
    }

    static sortCards(cards) {
        return [...cards].sort((a, b) => this.getCardValue(a) - this.getCardValue(b));
    }

    static countCards(cards) {
        const count = new Map();
        for (const card of cards) {
            count.set(card, (count.get(card) || 0) + 1);
        }
        return count;
    }

    static getCardCounts(countMap) {
        return Array.from(countMap.entries())
            .map(([card, count]) => ({ card, count }))
            .sort((a, b) => {
                if (b.count !== a.count) return b.count - a.count;
                return this.getCardValue(a.card) - this.getCardValue(b.card);
            });
    }

    static isRocket(cards) {
        if (cards.length !== 2) return false;
        return cards.includes(16) && cards.includes(17);
    }

    static isBomb(cards) {
        if (cards.length !== 4) return false;
        return cards.every(card => card === cards[0]);
    }

    static isSingle(cards) {
        return cards.length === 1;
    }

    static isPair(cards) {
        if (cards.length !== 2) return false;
        return cards[0] === cards[1];
    }

    static isTriple(cards) {
        if (cards.length !== 3) return false;
        return cards.every(card => card === cards[0]);
    }

    static isTripleWithOne(cards) {
        if (cards.length !== 4) return false;
        const countMap = this.countCards(cards);
        const counts = this.getCardCounts(countMap);
        return counts.length === 2 && counts[0].count === 3 && counts[1].count === 1;
    }

    static isTripleWithTwo(cards) {
        if (cards.length !== 5) return false;
        const countMap = this.countCards(cards);
        const counts = this.getCardCounts(countMap);
        return counts.length === 2 && counts[0].count === 3 && counts[1].count === 2;
    }

    static isStraight(cards) {
        if (cards.length < 5) return false;
        const sorted = this.sortCards(cards);
        for (const card of sorted) {
            if (card >= 15) return false;
        }
        for (let i = 1; i < sorted.length; i++) {
            if (this.getCardValue(sorted[i]) - this.getCardValue(sorted[i - 1]) !== 1) {
                return false;
            }
        }
        return true;
    }

    static isDoubleStraight(cards) {
        if (cards.length < 6 || cards.length % 2 !== 0) return false;
        const countMap = this.countCards(cards);
        const uniqueCards = Array.from(countMap.keys()).sort((a, b) => this.getCardValue(a) - this.getCardValue(b));
        if (uniqueCards.length < 3) return false;
        for (const [card, count] of countMap) {
            if (count !== 2 || card >= 15) return false;
        }
        for (let i = 1; i < uniqueCards.length; i++) {
            if (this.getCardValue(uniqueCards[i]) - this.getCardValue(uniqueCards[i - 1]) !== 1) {
                return false;
            }
        }
        return true;
    }

    static findConsecutiveTriples(countMap) {
        const triples = [];
        for (const [card, count] of countMap) {
            if (count >= 3 && card < 15) {
                triples.push(card);
            }
        }
        if (triples.length < 2) return null;
        triples.sort((a, b) => this.getCardValue(a) - this.getCardValue(b));
        for (let i = 1; i < triples.length; i++) {
            if (this.getCardValue(triples[i]) - this.getCardValue(triples[i - 1]) !== 1) {
                return null;
            }
        }
        return triples;
    }

    static isAircraft(cards) {
        if (cards.length < 6 || cards.length % 3 !== 0) return false;
        const countMap = this.countCards(cards);
        const triples = this.findConsecutiveTriples(countMap);
        if (!triples) return false;
        return triples.length * 3 === cards.length;
    }

    static isAircraftWithWings(cards) {
        const countMap = this.countCards(cards);
        const triples = this.findConsecutiveTriples(countMap);
        if (!triples || triples.length < 2) {
            return { valid: false, mainCards: [], wingCards: [] };
        }
        const mainCardCount = triples.length * 3;
        const remainingCount = cards.length - mainCardCount;
        if (remainingCount !== triples.length && remainingCount !== triples.length * 2) {
            return { valid: false, mainCards: [], wingCards: [] };
        }
        const wingCards = [];
        const mainCards = [];
        triples.forEach(card => {
            for (let i = 0; i < 3; i++) {
                mainCards.push(card);
            }
        });
        const tempCountMap = new Map(countMap);
        triples.forEach(card => {
            tempCountMap.set(card, (tempCountMap.get(card) || 0) - 3);
            if (tempCountMap.get(card) === 0) {
                tempCountMap.delete(card);
            }
        });
        const wingCounts = this.getCardCounts(tempCountMap);
        const expectedWingCount = remainingCount / triples.length;
        for (const { card, count } of wingCounts) {
            if (count !== expectedWingCount) {
                return { valid: false, mainCards: [], wingCards: [] };
            }
            for (let i = 0; i < count; i++) {
                wingCards.push(card);
            }
        }
        return { valid: true, mainCards, wingCards };
    }

    static isFourWithTwo(cards) {
        if (cards.length !== 6 && cards.length !== 8) return false;
        const countMap = this.countCards(cards);
        const counts = this.getCardCounts(countMap);
        if (counts[0].count !== 4) return false;
        if (cards.length === 6) {
            return counts.length === 2 || (counts.length === 3 && counts[1].count === 1 && counts[2].count === 1);
        }
        return counts.length === 2 || (counts.length === 3 && counts[1].count === 2 && counts[2].count === 2);
    }

    static identifyCardType(cards) {
        if (!cards || cards.length === 0) {
            return { type: CardType.Invalid, power: 0, length: 0 };
        }
        const sorted = this.sortCards(cards);
        if (this.isRocket(sorted)) {
            return { type: CardType.Rocket, power: 1000, length: 2 };
        }
        if (this.isBomb(sorted)) {
            return { type: CardType.Bomb, power: sorted[0], length: 4 };
        }
        if (this.isSingle(sorted)) {
            return { type: CardType.Single, power: sorted[0], length: 1 };
        }
        if (this.isPair(sorted)) {
            return { type: CardType.Pair, power: sorted[0], length: 2 };
        }
        if (this.isTriple(sorted)) {
            return { type: CardType.Triple, power: sorted[0], length: 3 };
        }
        if (this.isTripleWithOne(sorted)) {
            const countMap = this.countCards(sorted);
            const counts = this.getCardCounts(countMap);
            return { type: CardType.TripleWithOne, power: counts[0].card, length: 4 };
        }
        if (this.isTripleWithTwo(sorted)) {
            const countMap = this.countCards(sorted);
            const counts = this.getCardCounts(countMap);
            return { type: CardType.TripleWithTwo, power: counts[0].card, length: 5 };
        }
        if (this.isStraight(sorted)) {
            return { type: CardType.Straight, power: sorted[sorted.length - 1], length: sorted.length };
        }
        if (this.isDoubleStraight(sorted)) {
            const uniqueCards = Array.from(this.countCards(sorted).keys()).sort((a, b) => this.getCardValue(a) - this.getCardValue(b));
            return { type: CardType.DoubleStraight, power: uniqueCards[uniqueCards.length - 1], length: sorted.length };
        }
        if (this.isAircraft(sorted)) {
            const countMap = this.countCards(sorted);
            const triples = this.findConsecutiveTriples(countMap);
            return { type: CardType.Aircraft, power: triples[triples.length - 1], length: sorted.length };
        }
        const aircraftResult = this.isAircraftWithWings(sorted);
        if (aircraftResult.valid) {
            const countMap = this.countCards(sorted);
            const triples = this.findConsecutiveTriples(countMap);
            return { 
                type: CardType.AircraftWithWings, 
                power: triples[triples.length - 1], 
                length: sorted.length,
                mainCards: aircraftResult.mainCards,
                wingCards: aircraftResult.wingCards
            };
        }
        if (this.isFourWithTwo(sorted)) {
            const countMap = this.countCards(sorted);
            const counts = this.getCardCounts(countMap);
            return { type: CardType.FourWithTwo, power: counts[0].card, length: sorted.length };
        }
        return { type: CardType.Invalid, power: 0, length: 0 };
    }

    static compareCards(prevTurn, currentTurn) {
        const currentResult = this.identifyCardType(currentTurn);
        if (currentResult.type === CardType.Invalid) {
            return false;
        }
        if (currentResult.type === CardType.Rocket) {
            return true;
        }
        if (prevTurn.type === CardType.Rocket) {
            return false;
        }
        if (currentResult.type === CardType.Bomb) {
            if (prevTurn.type !== CardType.Bomb) {
                return true;
            }
            return currentResult.power > prevTurn.power;
        }
        if (prevTurn.type === CardType.Bomb) {
            return false;
        }
        if (currentResult.type !== prevTurn.type) {
            return false;
        }
        if (currentResult.length !== prevTurn.length) {
            return false;
        }
        return currentResult.power > prevTurn.power;
    }
}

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

module.exports = { CardRuleManager, CardType };
