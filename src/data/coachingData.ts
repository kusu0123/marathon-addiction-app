import {
  AccentMission,
  ExperienceLevel,
  SimulationResult,
  TrainingIntensity,
  UserProfile,
  YearlySimulation,
} from '../types';

export const HABIT_THRESHOLD_STAMPS = 3;

export const EXPERIENCE_OPTIONS: {
  value: ExperienceLevel;
  label: string;
  sub: string;
}[] = [
    { value: 'zero', label: 'ほぼゼロ', sub: '階段で息が切れるレベル' },
    { value: 'sometimes', label: 'たまに運動', sub: '週1回くらい体を動かす' },
    { value: 'regular', label: 'そこそこ走る', sub: '5〜10kmなら走れる' },
  ];

export const INTENSITY_OPTIONS: {
  value: TrainingIntensity;
  label: string;
  sub: string;
}[] = [
    { value: 'easy', label: 'ゆるめ', sub: '楽しく' },
    { value: 'normal', label: '普通', sub: 'まあまあ頑張る' },
    { value: 'hard', label: '厳しめ', sub: 'ストイックに追い込む' },
  ];

export const SLOT_DUMMY_TIMES = [
  'サブ3.5達成！ 3時間24分',
  'サブ4達成！ 3時間52分',
  '夢のサブ3！ 2時間58分',
  '余裕の完走！ 4時間18分',
  'サブ4突破！ 3時間46分',
  '鉄人領域！ 3時間11分',
];

export const SLOT_DUMMY_REWARDS = [
  '睡眠の質が劇的向上',
  'ラーメンを罪悪感なく食べられる体質に',
  '仕事の集中力が午後の眠気知らずに',
  'ストレス耐性がバグレベルに上昇',
  '毎朝の目覚めがカフェイン不要レベルに',
  '実年齢より8歳若く見られる心肺機能',
];

export const ACCENT_MISSIONS: AccentMission[] = [
  {
    id: 'sprint-500',
    title: 'ラスト500m全力ダッシュ（きついけど終わると気持ちいい）',
    description:
      '最後の500mだけ息が上がるペースに切り替えよう。ランナーズハイが一気に発動します。',
    brainTag: 'ランナーズハイ直撃',
    bonusXp: '体力 +4 / 中毒度 +5%',
  },
  {
    id: 'no-watch',
    title: '時計を見ずに体内時計だけで走る日',
    description:
      'タイムや距離の数字を一切見ずに、自分の呼吸と足音だけに集中。マインドフルネス効果で脳の疲労をリセット。',
    brainTag: '前頭葉リフレッシュ',
    bonusXp: '精神力 +5 / 中毒度 +4%',
  },
  {
    id: 'reverse-route',
    title: 'いつもと逆回りのコースで走る',
    description:
      '見慣れた風景を逆から見るだけで、脳は「新しい環境」と認識。新規性ドーパミンがドバドバ分泌されます。',
    brainTag: '新規性ドーパミン',
    bonusXp: '精神力 +4 / 中毒度 +5%',
  },
  {
    id: 'ultra-long',
    title: '限界の距離までゆるジョグ',
    description:
      '限界までゆっくり走ることで毛細血管も密かに増殖します。',
    brainTag: '苦痛バイアス解除',
    bonusXp: '体力 +3 / 筋力 +6',
  },
  {
    id: 'hill-rebel',
    title: '坂道を1本だけ見つけて“重力への反逆”を楽しむ',
    description:
      'たった1本の坂を登り切るだけで強烈な達成感（自己効力感）を獲得。脚のバネとメンタルが同時に覚醒します。',
    brainTag: '自己効力感ブースト',
    bonusXp: '筋力 +5 / 精神力 +3',
  },
  {
    id: 'music-tempo',
    title: '音楽とともにアップテンポでラン',
    description:
      'アップテンポな1曲に合わせてピッチを固定。聴覚と運動野が同期し、疲労感が最大15%カットされます。',
    brainTag: '運動野シンクロ',
    bonusXp: '体力 +4 / ドーパミン +12',
  },
];

export const SMALL_STEP_MISSIONS = [
  {
    title: '玄関でシューズを履いて外で5分歩くだけ',
    detail: '走らなくてOK！靴を履いてドアを開けた瞬間、脳の「作業興奮」スイッチが入ります。',
    distanceKm: 0.5,
  },
  {
    title: '家の周りをゆっくり1周（約7分）だけジョグ',
    detail: '会話できるくらい超ゆるいペースでOK。脳に「運動＝気持ちいい」と刷り込みます。',
    distanceKm: 1.0,
  },
  {
    title: 'お気に入りの曲を2曲分だけ外で動く',
    detail: '曲が終わったら即終了でOK！物足りないくらいで止めると、翌日また走りたくなります。',
    distanceKm: 1.5,
  },
  {
    title: '10分ジョグ＋最後に30秒だけ軽快に走る',
    detail: '最後の30秒の爽快感（ピーク・エンドの法則）が、あなたの脳をマラソン中毒へ導きます。',
    distanceKm: 2.0,
  },
  {
    title: '15分間の気ままなフリーラン',
    detail: 'もう立派なランナーの脳回路が形成されつつあります。風を感じてドーパミンを浴びよう！',
    distanceKm: 2.5,
  },
];

export const RESCUE_MISSIONS = [
  '今日は玄関で深呼吸するだけでOK！',
  '今日はランニングシューズを5秒眺めるだけで合格！',
  '今日は玄関で靴紐を1回結ぶだけでストリーク継続！',
  '今日はベランダや玄関先で外の空気を吸うだけで満点！',
];

export const OVER_PRAISE_MESSAGES = [
  '天才か！？脳の報酬系が完全に覚醒しました！！今日のあなたは全人類の上位1%の行動力です！',
  '神レベル！！シューズを履いて一歩踏み出した時点で大勝利！あなたの海馬と前頭葉が歓喜の舞を踊っています！',
  '圧倒的すぎる！！今この瞬間、あなたの脳内でドーパミンとランナーズハイが爆発しています！',
  '最高傑作の1日！！過去の自分を完全に置き去りにしました！この快感、もう二度と手放せませんね！？',
  '伝説の幕開け！！「走る＝最強の快楽」という神経回路がさらに太く焼き付きました！素晴らしすぎます！',
];

export const RACE_PRESETS = [
  { name: '東京ネオンシティマラソン', defaultDays: 84 },
  { name: '湘南オーシャンビュー・フル', defaultDays: 70 },
  { name: '大阪ドーパミン国際マラソン', defaultDays: 98 },
];

export function formatMinutesToJapanese(totalMinutes: number): string {
  const clamped = Math.max(150, Math.min(350, Math.round(totalMinutes)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${h}時間${m.toString().padStart(2, '0')}分`;
}

function getTimeBadge(minutes: number, year: 1 | 2 | 3): string {
  if (minutes < 180) return '伝説のサブ3達成！';
  if (minutes < 210) return '圧巻のサブ3.5達成！';
  if (minutes < 240) return 'サブ4達成！';
  if (minutes < 270) return year === 1 ? '初フル快走！' : 'サブ4.5突破！';
  if (minutes < 300) return '感動のサブ5完走！';
  return '堂々の初完走！';
}

export function calculateSimulation(profile: UserProfile): SimulationResult {
  // Base 3-year marathon time in minutes
  let baseMinutes = 265; // 4h25m

  if (profile.experience === 'sometimes') baseMinutes -= 22;
  if (profile.experience === 'regular') baseMinutes -= 45;

  if (profile.intensity === 'normal') baseMinutes -= 18;
  if (profile.intensity === 'hard') baseMinutes -= 38;

  // Age adjustment (gentle, optimistic for motivation)
  const ageDelta = Math.max(0, profile.age - 35) * 0.45;
  const year3Minutes = Math.round(
    Math.max(175, Math.min(305, baseMinutes + ageDelta))
  );
  const year2Minutes = Math.min(330, year3Minutes + 22);
  const year1Minutes = Math.min(350, year2Minutes + 28);

  const intensityBonus =
    profile.intensity === 'hard' ? 22 : profile.intensity === 'normal' ? 14 : 8;
  const expBase =
    profile.experience === 'regular' ? 76 : profile.experience === 'sometimes' ? 68 : 60;

  const year3Stats = {
    stamina: Math.min(99, expBase + intensityBonus),
    mental: Math.min(99, expBase + intensityBonus - 2),
    strength: Math.min(99, expBase + intensityBonus - 5),
  };

  const year2Stats = {
    stamina: Math.max(40, year3Stats.stamina - 16),
    mental: Math.max(40, year3Stats.mental - 14),
    strength: Math.max(38, year3Stats.strength - 16),
  };

  const year1Stats = {
    stamina: Math.max(28, year2Stats.stamina - 18),
    mental: Math.max(30, year2Stats.mental - 16),
    strength: Math.max(25, year2Stats.strength - 18),
  };

  const year1Time = formatMinutesToJapanese(year1Minutes);
  const year2Time = formatMinutesToJapanese(year2Minutes);
  const year3Time = formatMinutesToJapanese(year3Minutes);

  const year3Rewards =
    profile.intensity === 'hard'
      ? [
        '睡眠の質が劇的向上（布団に入って3分で爆睡）',
        'ラーメンを罪悪感なく食べられる燃焼体質に',
        '体脂肪率が激減し、鏡を見るのが楽しくなる',
      ]
      : [
        '睡眠の質が劇的向上（布団に入って3分で爆睡）',
        'ラーメンを罪悪感なく食べられる燃焼体質に',
        '夕方の脳疲労が消え、仕事・勉強の集中力が倍増',
      ];

  const year3Comment =
    year3Minutes < 240
      ? '脳科学的に見ても、あなたには「ランナーズハイ中毒」になる圧倒的な素質があります。3年後、サブ4の景色を一緒に見に行きましょう！'
      : '今はまだ信じられないかもしれませんが、極小ステップ×脳内物質ハックを続ければ3年後のあなたは別人です。今日から脳を書き換えましょう！';

  const yearly: YearlySimulation[] = [
    {
      year: 1,
      phaseTitle: '1年後 // 習慣化ブレイクスルー期',
      predictedTime: year1Time,
      predictedMinutes: year1Minutes,
      timeHeadline: `${getTimeBadge(year1Minutes, 1)} ${year1Time}`,
      statGains: year1Stats,
      rewards: [
        '朝の目覚めがスッキリして二度寝が激減',
        '階段の上り下りで息が切れなくなる',
        '「走らないとちょっと気持ち悪い」感覚が芽生える',
      ],
      coachComment:
        'まずは1年後！極小ステップで脳の抵抗を突破し、人生初のフルマラソン完走ラインに到達しています。まだ序章です、2年後も回してみましょう！',
    },
    {
      year: 2,
      phaseTitle: '2年後 // ランナーズハイ定着期',
      predictedTime: year2Time,
      predictedMinutes: year2Minutes,
      timeHeadline: `${getTimeBadge(year2Minutes, 2)} ${year2Time}`,
      statGains: year2Stats,
      rewards: [
        'ストレスを感じたら走るだけで脳内完全リセット',
        '心肺機能が覚醒し、午後の眠気が消滅',
        '休日の過ごし方が完全にランナー仕様に変化',
      ],
      coachComment:
        '2年目でタイムが一気に20分以上短縮！脳の報酬系が「走る＝最高の快楽」と完全学習しました。さあ、いよいよ最終形態の3年後へ！',
    },
    {
      year: 3,
      phaseTitle: '3年後 // 完全覚醒・マラソン中毒の極み',
      predictedTime: year3Time,
      predictedMinutes: year3Minutes,
      timeHeadline: `${getTimeBadge(year3Minutes, 3)} ${year3Time}`,
      statGains: year3Stats,
      rewards: year3Rewards,
      coachComment: year3Comment,
    },
  ];

  return {
    predictedTime: year3Time,
    predictedMinutes: year3Minutes,
    timeHeadline: yearly[2].timeHeadline,
    statGains: year3Stats,
    rewards: year3Rewards,
    coachComment: year3Comment,
    yearly,
  };
}

export function getAddictionRank(level: number): {
  title: string;
  color: string;
} {
  if (level >= 95) return { title: 'Lv.MAX 伝説のマラソン廃人', color: 'text-[#ff6b00]' };
  if (level >= 75) return { title: 'Lv.4 重度ランナーズハイ中毒', color: 'text-[#39ff14]' };
  if (level >= 50) return { title: 'Lv.3 マラソン依存期', color: 'text-[#39ff14]' };
  if (level >= 25) return { title: 'Lv.2 玄関シューズ習慣期', color: 'text-emerald-300' };
  return { title: 'Lv.1 中毒予備軍（入り口）', color: 'text-slate-300' };
}

export function getVirtualDate(dayOffset: number): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + dayOffset);
  return d;
}

export function getVirtualDateKey(dayOffset: number): string {
  const d = getVirtualDate(dayOffset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getVirtualDateLabel(dayOffset: number): string {
  const d = getVirtualDate(dayOffset);
  const m = d.getMonth() + 1;
  const day = d.getDate();
  return `${m}/${day}`;
}

export function getVirtualDateFullLabel(dayOffset: number): string {
  const d = getVirtualDate(dayOffset);
  const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
  const y = d.getFullYear();
  const m = d.getMonth() + 1;
  const day = d.getDate();
  const w = weekdays[d.getDay()];
  return `${y}/${m}/${day}(${w})`;
}
