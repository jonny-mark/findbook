import type { AnimalId } from './types';

/** 猎户的三位伙计。价格即打赏档位，能力决定搜索范围与用时。 */
export interface AnimalProfile {
  id: AnimalId;
  name: string;
  latin: string;
  price: number;
  rangeKm: number;
  smell: number;
  ability: '一般' | '较强' | '很强';
  abilityScore: number;
  minutes: number;
  blurb: string;
  traits: string[];
  palette: { body: string; shade: string; accent: string };
}

export const ANIMALS: AnimalProfile[] = [
  {
    id: 'spaniel',
    name: '西班牙猎犬',
    latin: 'Spanish Spaniel',
    price: 299,
    rangeKm: 20,
    smell: 18,
    ability: '一般',
    abilityScore: 1,
    minutes: 60,
    blurb: '鼻子贴着地面走，慢，但肯把每一条巷子都闻一遍。适合记得书名、只是不知道在哪儿的读者。',
    traits: ['认路', '不怕慢', '喜欢旧书店'],
    palette: { body: '#B98F5C', shade: '#8A6640', accent: '#E9D6B4' },
  },
  {
    id: 'rattlesnake',
    name: '响尾蛇',
    latin: 'Rattlesnake',
    price: 399,
    rangeKm: 40,
    smell: 38,
    ability: '较强',
    abilityScore: 2,
    minutes: 10,
    blurb: '不走大路，贴着书脊的缝隙游过去。你给的信息越像「一条线索」，它回来得越快。',
    traits: ['安静', '精准', '贴着书架走'],
    palette: { body: '#5B6B4E', shade: '#3C4A33', accent: '#C9C08C' },
  },
  {
    id: 'cheetah',
    name: '美洲猎豹',
    latin: 'American Cheetah',
    price: 499,
    rangeKm: 100,
    smell: 58,
    ability: '很强',
    abilityScore: 3,
    minutes: 3,
    blurb: '只跑直线，也只跑最准的那条。范围大、鼻子灵，你要找的那本通常经不起它三分钟。',
    traits: ['极速', '视野开阔', '一击即中'],
    palette: { body: '#C08A3E', shade: '#8F6220', accent: '#F0DDBA' },
  },
];

export function animalById(id: AnimalId): AnimalProfile {
  return ANIMALS.find((a) => a.id === id) || ANIMALS[0];
}

export function isAnimalId(value: string): value is AnimalId {
  return ANIMALS.some((a) => a.id === value);
}

export const HUNTER = {
  name: '猎户',
  motto: '「书不会跑，跑的是我这几条腿。」',
  intro:
    '我住在这间书阁后面的小屋里，养着三位伙计：一只西班牙猎犬、一条响尾蛇、一头美洲猎豹。你打赏哪一档，我就放谁出门。',
};
