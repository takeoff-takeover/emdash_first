import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const base = process.env.EMDASH_URL || 'http://localhost:4321';
const slug = '202612_bmw-alpina-b8-46-v8-story';

let n = 0;
const key = () => `b8-${++n}`;

const p = (text, style = 'normal') => ({
  _type: 'block',
  _key: key(),
  style,
  markDefs: [],
  children: [{ _type: 'span', _key: key(), text, marks: [] }],
});

const pWithLink = (before, linkText, href, after = '') => {
  const linkKey = key();
  const children = [];
  if (before) children.push({ _type: 'span', _key: key(), text: before, marks: [] });
  children.push({ _type: 'span', _key: key(), text: linkText, marks: [linkKey] });
  if (after) children.push({ _type: 'span', _key: key(), text: after, marks: [] });
  return {
    _type: 'block',
    _key: key(),
    style: 'normal',
    markDefs: [{ _type: 'link', _key: linkKey, href }],
    children,
  };
};

const h2 = (text) => p(text, 'h2');

const splitMedia = (items) => ({
  _type: 'editorial-tools:split_media',
  _key: key(),
  image_position: 'zigzag',
  media_ratio: '50-50',
  items,
});

const csvCell = (value) => {
  const s = String(value);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

const table = (title, caption, rows) => ({
  _type: 'editorial-tools:table',
  _key: key(),
  title,
  caption,
  raw_csv: rows.map((r) => r.map(csvCell).join(',')).join('\n'),
});

const faq = (items) => ({
  _type: 'editorial-tools:faq',
  _key: key(),
  style: 'accordion',
  items: items.map(([question, answer]) => ({ question, answer })),
});

const notes = (content) => ({
  _type: 'editorial-tools:notes',
  _key: key(),
  content,
});

const featured_image = {
  id: '',
  provider: 'external',
  src: '/uploads/bmw-alpina-b8-46/b8-46-front.webp',
  alt: 'アルピナブルーのBMW ALPINA B8 4.6 Coupé（E36型）フロントクォーター',
};

const data = {
  title: 'BMW ALPINA B8 4.6の物語｜3シリーズにV8を積んだ42か所の改修と執念',
  excerpt:
    'BMW本社が量産を断念した3シリーズ（E36）へのV8搭載。アルピナは42か所の車体改修と専用薄型オイルパンでB8 4.6を完成させました。総生産221台の希少な仕様と、日本に5台だけ渡ったB8 4.0の逸話を紐解きます。',
  featured_image,
  layout: '2col',
  content: [
    p(
      '1995年、ドイツ・ブッフローエのアルピナから異色の一台が世に出ました。3代目BMW 3シリーズ（E36型）のコンパクトな車体に、4.6リッター自然吸気V8エンジンを収めた「BMW ALPINA B8 4.6」です。'
    ),
    p(
      '当時のBMW本社も3シリーズへのV8搭載を試作したものの、量産ラインの制約から計画を見送りました。その難題をアルピナは42か所の車体改修と専用部品群で突破し、1998年までに全4ボディ計221台を送り出しています。'
    ),

    h2('BMWが見送った「3シリーズにV8」を、アルピナが形にできた理由'),
    p(
      '小柄な車体に上位クラスの大排気量エンジンを積む発想は、アルピナの原点ともいえる手法です。1978年には初代3シリーズ（E21型）に5シリーズ用の2.8リッター直列6気筒を載せた「B6 2.8」を、1984年には2代目（E30型）に3.5リッター直列6気筒を収めた「B6 3.5」を世に送り出してきました。'
    ),
    p(
      'E36型3シリーズが1990年に登場したとき、アルピナが次の標的としたのは5シリーズや7シリーズに搭載されていたV型8気筒エンジンでした。大量生産の組み立てラインでは採算も工程も合わない大改造でも、BMW工場での先行改修とブッフローエでの手組みを組み合わせる少数生産体制なら成立させられたのです。'
    ),

    table(
      '3シリーズへ大排気量エンジンを積んだアルピナの系譜',
      '※数値は当時の欧州仕様カタログ値・アーカイブに基づく代表値です。',
      [
        ['モデル名', 'ベース車両', '生産時期', 'エンジン / 排気量', '最高出力', '生産台数'],
        ['BMW ALPINA B6 2.8', '3シリーズ（E21）', '1978〜1983年', '直列6気筒 / 2,788cc', '200〜218PS', '533台'],
        ['BMW ALPINA B6 3.5', '3シリーズ（E30）', '1984〜1990年', '直列6気筒 / 3,430cc', '254〜261PS', '約219台'],
        ['BMW ALPINA B8 4.6', '3シリーズ（E36）', '1995〜1998年', 'V型8気筒 / 4,619cc', '333PS', '221台'],
      ]
    ),

    h2('42か所のボディ改修と「上から吊り下ろす」異例の組み立て'),
    p(
      '本来のE36型は直列4気筒と直列6気筒を前提に設計されており、幅の広いV8エンジンをそのまま載せる空間はありません。そのためB8 4.6用のホワイトボディは、BMW工場の段階で実に42か所もの専用改修を受けてからアルピナへ出荷されました。'
    ),
    p(
      '改修内容は、エンジンルームと室内を隔てる隔壁「バルクヘッド」周辺の加工をはじめ、ステアリングシャフトの取り回し変更、専用ブラケットの溶接、ABSユニットや補機類の移設にまで及びます。左右フレームレールとの隙間が極端に狭かったため、通常のE36のように車体の下からエンジンを持ち上げる方法が使えず、組み立て時は上から垂直に吊り下ろして収めました。'
    ),
    p(
      '最大の障壁となったのが、エンジン下部に位置するオイルパンです。540i用の標準オイルパンでは、足回りを支える骨格「サブフレーム」やステアリングラックと干渉してしまいます。アルピナは底面を極限まで薄く設計した専用の2ピース鋳造オイルパンを新造し、その特殊な形状でも高速走行時に油圧を切らさない専用オイルポンプまで特注して、無理のない搭載位置を成立させました。'
    ),

    splitMedia([
      {
        title: '専用鋳造ブロックの4.6L V8「F2/1」と控えめな佇まい',
        text: 'BMWのM60型V8をベースに、アルピナ専用に鋳造されたブロックとマーレ製ピストン、専用カムシャフトを組み合わせて4,619ccへ拡大。アイドリング直後の1,000rpmで350Nmという太いトルクを生み出しながら、外観はトランクの「B8 4.6」エンブレムと2本出しテールパイプで静かに主張するにとどめています。',
        image: '/uploads/bmw-alpina-b8-46/b8-46-rear.webp',
        image_alt: 'BMW ALPINA B8 4.6 Coupéのリアクォーターと「B8 4.6」エンブレム',
      },
      {
        title: '4ボディ展開とゲトラグ製6速MT専用設計',
        text: 'B8 4.6はクーペやリムジン（セダン）のほか、ツーリングとカブリオレを加えた全4ボディを用意しました。いずれのボディもオートマチックの設定はなく、470Nmの大トルクを受け止めるゲトラグ製6速マニュアルトランスミッション専用とし、リアデフには冷却フィン付きの大型アルミカバーを備えています。',
        image: '/uploads/bmw-alpina-b8-46/b8-46-limousine.webp',
        image_alt: 'アルピナグリーンのBMW ALPINA B8 4.6 Limousine（4ドアセダン）',
      },
    ]),

    h2('V8なのに軽快に曲がる――アルミブロックがもたらした重量バランス'),
    p(
      'コンパクトな3シリーズに4.6リッターV8を積むと聞けば、フロントが重くなり軽快さを失うのではないかと想像しがちです。ところがB8 4.6は、その予想を気持ちよく裏切ります。'
    ),
    p(
      '鍵を握ったのは「オールアルミ製シリンダーブロック」です。ベースとなったM60型V8はアルミ合金で造られていたため、当時のE36型BMW M3が積んでいた鋳鉄ブロックの直列6気筒エンジン（S50型）と比べて、エンジン単体の重量増は最小限にとどまりました。さらにV8は直列6気筒より全長が短く、前輪の車軸に近い低い位置へ後退させて搭載できたことで、ノーズの重さを感じさせない素直な回頭性を保っています。'
    ),
    p(
      '走り味の方向性は、同時代のE36型M3と対照的でした。高回転まで回して鋭い吹け上がりを味わうM3に対し、B8 4.6はわずか1,000rpmで350Nmを発生させます。これはE36型M3（3.2リッター仕様）の最大トルクに匹敵する数値です。高速道路で6速のまま右足を軽く踏み込むだけで、シフトダウンを待たずに280km/h超の領域へ滑らかに加速していく余裕こそ、アルピナが3シリーズにV8を求めた答えでした。'
    ),

    table(
      'BMW ALPINA B8 4.6 主要諸元および生産台数',
      '※欧州仕様カタログ値・アーカイブ記録に基づく代表値。車両重量はボディタイプにより異なります。',
      [
        ['項目', '仕様・数値'],
        ['生産期間', '1995年〜1998年'],
        ['エンジン型式', 'F2/1（M60型ベース 水冷90度V型8気筒DOHC 32バルブ）'],
        ['総排気量', '4,619cc'],
        ['最高出力', '245kW（333PS）/ 5,700rpm'],
        ['最大トルク', '470Nm / 3,900rpm'],
        ['トランスミッション', 'ゲトラグ製 6速マニュアル（MT専用）'],
        ['駆動方式', '後輪駆動（FR）'],
        ['車両重量', '約1,490〜1,510kg'],
        ['0–100km/h加速', '5.6秒'],
        ['最高速度', '280km/h超'],
        ['世界総生産台数', '計221台（リムジン93 / クーペ78 / ツーリング27 / カブリオレ23）'],
      ]
    ),

    h2('日本に5台だけ渡った先駆者「B8 4.0」と、受け継がれる高速ツアラーの流儀'),
    p(
      'B8 4.6の歴史には、日本市場との深い縁を示す逸話が残っています。4.6リッター仕様に先立ち、4.0リッターV8（最高出力313PS）を搭載した先行モデル「BMW ALPINA B8 4.0」がわずか5台だけ生産されました。その5台すべてが、当時の日本総輸入元であったニコル・オートモビルズを通じて日本へ導入されたのです。'
    ),
    p(
      '続くB8 4.6も日本へ正規輸入された台数はごくわずかに限られ、現在では世界的に希少なコレクターズカーとして評価されています。なお、ニコル・オートモビルズによるアルピナの日本総輸入元としての役割は2025年末をもって終了しましたが、ブッフローエで磨かれた「速さと快適性を高い水準で両立させる」思想は今も色褪せていません。'
    ),
    pWithLink(
      'BMW Groupの新体制のもとで動き出した最新のBMW ALPINAについては、',
      'イタリア・ナルドでの300km/h超高速テストを紹介した記事',
      '/magazine/bmw-alpina-nardo-high-speed-testing/',
      'でも詳しくご覧いただけます。3シリーズにV8を収めた1990年代の挑戦を振り返ると、新世代のモデルが掲げる高速ツアラーとしての姿勢がより鮮明に浮かび上がります。'
    ),

    h2('BMW ALPINA B8 4.6 に関するよくある質問'),
    faq([
      [
        'BMW ALPINA B8の排気量は4.7リッターですか、4.6リッターですか？',
        '正確には4,619ccの「4.6リッター（車名：BMW ALPINA B8 4.6）」です。後年の5シリーズベース「B10 V8S（4.8リッター）」などと混同されやすいものの、E36型3シリーズベースのV8モデルは4.0リッター（日本向け5台限定）と4.6リッター（計221台）の2種類です。',
      ],
      [
        'B8 4.6にオートマチック（AT）仕様は存在しますか？',
        '存在しません。B8 4.6は全車がゲトラグ製6速マニュアルトランスミッション専用で生産されました。470Nmの大トルクを自在に操るための設計です。',
      ],
      [
        'なぜBMW本社はE36型3シリーズにV8を搭載しなかったのですか？',
        'BMW本社でも試作は行われましたが、42か所ものボディ改修や専用オイルパン、上からのエンジン搭載といった工程が大量生産ラインに適さず見送られました。少量手組みを行うアルピナだからこそ市販化できたモデルです。',
      ],
      [
        'B8 4.6の世界総生産台数とボディタイプの内訳を教えてください。',
        '1995年から1998年にかけて計221台が生産されました。内訳はリムジン（セダン）93台、クーペ78台、ツーリング27台、カブリオレ23台で、いずれも極めて希少です。',
      ],
    ]),

    notes(
      '※掲載のスペック・生産台数は当時の欧州仕様カタログおよび公開アーカイブ記録に基づく参考値です。\n※ニコル・オートモビルズによるアルピナ（BMW ALPINA）の日本総輸入元としての役割は2025年末をもって終了しております。\n※掲載写真はクリエイティブ・コモンズ・ライセンス（Wikimedia Commons: Alexander Migl [CC BY-SA 4.0], Damian B Oh [CC BY-SA 4.0]）に基づき適切にクレジット管理されたものを使用しています。'
    ),
  ],
};

fs.writeFileSync('seed/article-alpina-b8-46.json', JSON.stringify(data, null, 2) + '\n');
console.log('Saved payload to seed/article-alpina-b8-46.json');

const cli = (...args) => {
  const result = spawnSync(
    process.execPath,
    ['node_modules/emdash/dist/cli/index.mjs', ...args, '--url', base, '--json'],
    { encoding: 'utf8' }
  );
  if (result.status !== 0) throw Error(result.stderr || result.stdout);
  return JSON.parse(result.stdout);
};

const existing = cli('content', 'list', 'magazine', '--limit', '100');
const prior = existing.items.find((item) => item.slug === slug);
let id;
if (prior) {
  const current = cli('content', 'get', 'magazine', prior.id);
  cli(
    'content',
    'update',
    'magazine',
    prior.id,
    '--file',
    'seed/article-alpina-b8-46.json',
    `--rev=${current._rev}`
  );
  id = prior.id;
  console.log('Updated existing entry:', id);
} else {
  const created = cli(
    'content',
    'create',
    'magazine',
    '--file',
    'seed/article-alpina-b8-46.json',
    '--slug',
    slug
  );
  id = created.id || created.item?.id;
  console.log('Created entry:', id);
}
if (!id) throw Error('Missing created/updated entry ID');

const auth = await fetch(`${base}/_emdash/api/auth/dev-bypass`);
if (!auth.ok) throw Error('Local dev authentication failed');
const cookie = auth.headers
  .getSetCookie()
  .map((c) => c.split(';')[0])
  .join('; ');

for (const [taxonomy, term] of [
  ['brand', 'term_brand_alpina'],
  ['category', 'term_mag_cars'],
]) {
  const response = await fetch(`${base}/_emdash/api/content/magazine/${id}/terms/${taxonomy}`, {
    method: 'POST',
    headers: {
      Cookie: cookie,
      'Content-Type': 'application/json',
      'X-EmDash-Request': '1',
      Origin: base,
    },
    body: JSON.stringify({ termIds: [term] }),
  });
  if (!response.ok) {
    throw Error(`Taxonomy assignment failed (${taxonomy}): ${await response.text()}`);
  }
  console.log(`Assigned taxonomy: ${taxonomy} -> ${term}`);
}

const publishRes = await fetch(`${base}/_emdash/api/content/magazine/${id}/publish`, {
  method: 'POST',
  headers: {
    Cookie: cookie,
    'Content-Type': 'application/json',
    'X-EmDash-Request': '1',
    Origin: base,
  },
});
if (!publishRes.ok) {
  throw Error(`Publish failed: ${await publishRes.text()}`);
}
console.log('Published article successfully');
console.log(JSON.stringify({ id, slug, url: `${base}/magazine/${slug}/` }));
