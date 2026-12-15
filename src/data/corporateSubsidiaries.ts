/**
 * corporateSubsidiaries.ts
 * ニコル・グループ 5大事業会社ページの構成データ・フォールバック定義（Single Source of Truth）
 */

export type SubsidiarySlug =
	| "nicole-automobiles"
	| "nicole-cars"
	| "nicole-competizione"
	| "nicole-motorcars"
	| "nicole-racing-japan";

export interface FacilityItem {
	name: string;
	type: string;
	postal: string;
	address: string;
	tel: string;
	fax?: string;
	hours: string;
	closed: string;
	image: string;
	mapUrl: string;
	desc?: string;
}

export interface NetworkSection {
	category: string;
	categorySub: string;
	locations: FacilityItem[];
}

export interface GalleryItem {
	src: string;
	alt: string;
	num: string;
	title: string;
	caption: string;
}

export interface AwardCardItem {
	title: string;
	badge: string;
	desc: string;
	svgIndex?: number;
}

export interface ActionBannerLink {
	label: string;
	href: string;
	variant: "primary" | "outline";
}

export interface ActionBannerConfig {
	title: string;
	desc: string;
	links: ActionBannerLink[];
}

export interface RelatedArticleFallback {
	title: string;
	date: string;
	category: string;
	brand: string;
	url: string;
	img: string;
}

export interface SubsidiaryConfig {
	slug: SubsidiarySlug;
	defaultTitle: string;
	pageTitleSuffix: string;
	defaultDescription: string;
	heroAlt: string;
	defaultHeroImage: string;
	defaultHeroPhrase: string;
	defaultAboutTitle: string;
	defaultAboutLead: string;
	defaultAboutImage: string;
	defaultAboutImageCaption: string;
	defaultAboutText: string;
	// 拠点セクション設定
	facilitiesSectionId: "showrooms" | "showroom" | "network" | "offices";
	facilitiesNavLabel: string;
	facilitiesTitle: string;
	facilitiesSubtitle: string;
	facilitiesMode: "stack" | "network";
	showFacilityDesc?: boolean;
	defaultFacilities?: FacilityItem[];
	defaultNetworkSections?: NetworkSection[];
	actionBanner?: ActionBannerConfig;
	// 会社基本データ
	defaultNameEn: string;
	defaultEstablished: string;
	defaultRepresentative: string;
	defaultPostal: string;
	defaultAddress: string;
	defaultTel: string;
	defaultFax: string;
	defaultBusinessList: string[];
	profileAreaLabel?: string;
	profileBrandLabel?: string;
	// 受賞実績
	awardsSubtitle?: string;
	awardsLayout?: "grid" | "featured";
	awardsList?: AwardCardItem[];
	// ギャラリー
	defaultGallery: GalleryItem[];
	gallerySubtitle: string;
	// 関連記事
	articlesSubtitle: string;
	defaultArticleBrand: string;
	defaultArticleImage: string;
	defaultArticleTitle: string;
	defaultArticleDate: string;
	fallbackArticles: RelatedArticleFallback[];
	// JSON-LD
	orgType: "AutoDealer" | "Organization";
	orgAlternateName: string;
	orgLogo?: string;
	orgImage?: string;
	orgPostalCode: string;
	orgAddressRegion: string;
	orgAddressLocality: string;
	orgStreetAddress: string;
	orgTelephone: string;
}

export const SUBSIDIARY_CONFIGS: Record<SubsidiarySlug, SubsidiaryConfig> = {
	"nicole-automobiles": {
		slug: "nicole-automobiles",
		defaultTitle: "ニコル・オートモビルズ合同会社",
		pageTitleSuffix: "ALPINA | Nicole Group 公式",
		defaultDescription:
			"BMW ALPINAの日本総輸入元として46年の歴史を紡いできたニコル・オートモビルズ合同会社の企業情報です。2026年以降も在庫車・認定中古車および正規アフターサービスを提供。ニコル世田谷ショールーム、ニコル青山ショールームの拠点情報をご案内します。",
		heroAlt: "ニコル・オートモビルズ合同会社 BMW ALPINA",
		defaultHeroImage: "/uploads/2026/02/青山ショールーム202603.jpg",
		defaultHeroPhrase:
			"独国アルピナ社（BMW ALPINA）日本総代理店として46年。8,000台を超える特別な名車を日本のお客様へお届けしてまいりました。2026年以降も在庫車・認定中古車の販売と正規アフターサービスを通じて、孤高のクラフトマンシップと唯一無二の走りの世界をお支えします。",
		defaultAboutTitle: "46年の歴史が紡ぐ、<br />孤高のクラフトマンシップと信頼。",
		defaultAboutLead: "日本総代理店として8,000台におよぶ名車を日本のお客様にお届けしてきた誇り",
		defaultAboutImage: "/uploads/2026/02/世田谷ショールーム2026.jpg",
		defaultAboutImageCaption: "BMW ALPINA クラフトマンシップ",
		defaultAboutText:
			"ニコル・オートモビルズ合同会社は、独国アルピナ社（BMW ALPINA）の日本総代理店として、1982年の会社設立以来、46年の長きにわたり8,000台におよぶ名車を日本の選ばれたお客様にお届けしてまいりました。\n\n2025年12月31日のアルピナ社によるBMW社への商標譲渡完了を経て、2026年1月1日以降も、ニコル世田谷ショールーム、ニコル青山ショールーム、ならびに全国のBMW正規ディーラー・ネットワークを通じて、引き続き在庫車および認定中古車を中心とした販売と、純正部品の供給、熟練の専任メカニックによる高水準のアフターサービスを提供し続けています。\n\nクラフトマンシップへの深い敬意と情熱、そして半世紀近くにわたり培った専門知識をもとに、オーナーの皆様が愛車とともに過ごす豊かな時間を末永くお支えいたします。",
		facilitiesSectionId: "showrooms",
		facilitiesNavLabel: "ショールーム案内",
		facilitiesTitle: "ショールームのご案内",
		facilitiesSubtitle:
			"青山および世田谷に構える正規ショールーム。落ち着いた空間で特別な名車と専門スタッフがお客様をお迎えします。",
		facilitiesMode: "stack",
		showFacilityDesc: false,
		defaultFacilities: [
			{
				name: "ニコル青山ショールーム",
				type: "正規ショールーム / サービス受付",
				postal: "〒107-0052",
				address: "東京都港区赤坂7-1-15",
				tel: "03-3478-3511",
				fax: "03-3478-1343",
				hours: "10:00～18:00",
				closed: "火曜日・水曜日",
				image: "/uploads/2026/02/青山ショールーム202603.jpg",
				mapUrl: "https://maps.app.goo.gl/YjNHp4AiNNcgfc4V9",
				desc: "港区赤坂・青山通りに面したフラッグシップショールーム。BMW ALPINA各モデルの展示を行っています。",
			},
			{
				name: "ニコル世田谷ショールーム",
				type: "正規ショールーム / サービス受付",
				postal: "〒158-0091",
				address: "東京都世田谷区中町1-1-1",
				tel: "03-5758-2500",
				fax: "03-5758-2525",
				hours: "10:00～18:00",
				closed: "火曜日・水曜日",
				image: "/uploads/2026/02/世田谷ショールーム2026.jpg",
				mapUrl: "https://maps.app.goo.gl/6zBR2V99Vz5WFdin9",
				desc: "世田谷区中町に位置するショールーム。BMW ALPINAの認定中古車やアフターサービスのご相談を承ります。",
			},
		],
		actionBanner: {
			title: "ニコル・オートモビルズ 公式サイト & オンラインストア",
			desc: "在庫車・認定中古車情報や、正規アクセサリー・ライフスタイルコレクションをご案内しています。",
			links: [
				{ label: "オフィシャル・サイト", href: "https://nicole-automobiles.com/", variant: "primary" },
				{ label: "オンライン・ショップ", href: "https://nicole-automobiles.shop/", variant: "outline" },
			],
		},
		defaultNameEn: "Nicole Automobiles LLC",
		defaultEstablished: "1982年",
		defaultRepresentative: "代表職務執行者 社長 ミヒャエル・ヴィット（Michael Witt）",
		defaultPostal: "〒107-0052",
		defaultAddress: "東京都港区赤坂7-1-15",
		defaultTel: "03-3478-3511",
		defaultFax: "03-3478-1343",
		defaultBusinessList: [
			"BMW ALPINA 在庫車および認定中古車の販売・査定・買取",
			"BMW ALPINA アフターサービス・車検・法定点検・整備修理",
			"BMW ALPINA 純正部品・アクセサリー・公式グッズ販売",
			"公式オンラインショップ（nicole-automobiles.shop）の運営",
			"自動車保険代理店業務",
		],
		profileAreaLabel: "東京都",
		profileBrandLabel: "ALPINA（アルピナ）",
		defaultGallery: [
			{
				src: "/uploads/2026/03/DSC8995-2.jpg",
				alt: "BMW ALPINA ブルー & デコライン エクステリア",
				num: "01",
				title: "エクステリア・デザイン",
				caption: "アルピナ ブルーと伝統のデコラインが放つ唯一無二のエクステリア",
			},
			{
				src: "/uploads/2026/03/ALPINA_CLASSIC_Newsletter_EOP_G2X_08.jpg",
				alt: "BMW ALPINA ラヴァリナ・レザー インテリア",
				num: "02",
				title: "インテリア・クラフトマンシップ",
				caption: "熟練職人の手縫いによる極上のラヴァリナ・レザーインテリア",
			},
			{
				src: "/uploads/2026/02/世田谷ショールーム2026.jpg",
				alt: "ニコル世田谷ショールーム 展示スペース",
				num: "03",
				title: "世田谷ショールーム",
				caption: "洗練された空間で名車と向き合うニコル世田谷ショールーム",
			},
			{
				src: "/uploads/2026/02/青山ショールーム202603.jpg",
				alt: "ニコル青山ショールーム 展示スペース",
				num: "04",
				title: "青山ショールーム",
				caption: "落ち着いた洗練の空間で名車と向き合う青山ショールーム",
			},
		],
		gallerySubtitle: "BMW ALPINAのディテールと、ショールームの洗練された佇まい。",
		articlesSubtitle: "BMW ALPINAの歴史やクラフトマンシップ、認定中古車の価値を紐解く特集記事をご紹介します。",
		defaultArticleBrand: "ALPINA",
		defaultArticleImage: "/uploads/2026/03/DSC8995-2.jpg",
		defaultArticleTitle: "ALPINA特集記事",
		defaultArticleDate: "2026.03.15",
		fallbackArticles: [
			{
				title: "ブッフローエが日本に託した、最後の傑作",
				date: "2026.03.15",
				category: "Cars",
				brand: "ALPINA",
				url: "/magazine/202603_bornandmadeinbuchloe/",
				img: "/uploads/2026/03/DSC8995-2.jpg",
			},
			{
				title: "一時代の終幕、ミュンヘンのBMW工場からの旅立ち",
				date: "2026.03.10",
				category: "Cars",
				brand: "ALPINA",
				url: "/magazine/202603_alpina-farewell-munich/",
				img: "/uploads/wp/2026/03/ALPINA_CLASSIC_Newsletter_EOP_G2X_08.jpg",
			},
			{
				title: "愛車の輝きを10年守る。プロテクションフィルムの選び方と「メーカー直結施工」の真価",
				date: "2026.06.25",
				category: "Cars",
				brand: "ALPINA",
				url: "/magazine/202606_nicole_protection-film/",
				img: "/uploads/2026/06/DSC8395-e1782193339640.jpg",
			},
			{
				title: "BMW / MINI / Rolls-Royce / Ferrari｜認定中古車とは？メリット・保証・点検・選び方について",
				date: "2026.07.06",
				category: "Buyer's Guide",
				brand: "ALPINA",
				url: "/magazine/202607_nicole_certified-used-cars-guide/",
				img: "/uploads/2026/07/★ALL_Generated_Image_whwtoswhwtoswhwt.jpg",
			},
		],
		orgType: "AutoDealer",
		orgAlternateName: "Nicole Automobiles LLC",
		orgPostalCode: "107-0052",
		orgAddressRegion: "東京都",
		orgAddressLocality: "港区赤坂",
		orgStreetAddress: "7-1-15",
		orgTelephone: "03-3478-3511",
	},

	"nicole-cars": {
		slug: "nicole-cars",
		defaultTitle: "ニコル・カーズ合同会社",
		pageTitleSuffix: "BMW・MINI正規ディーラー | Nicole Group 公式",
		defaultDescription:
			"BMWならびにMINI正規ディーラー ニコル・カーズ合同会社の企業情報です。東京・神奈川エリアにBMW新車ショールーム5拠点、MINIショールーム3拠点、サービスセンター1拠点、BMW・MINI併設の認定中古車センター2箇所（BMW 2拠点・MINI 2拠点）を展開。全国BMW最優秀ディーラー賞7度受賞（全国唯一）、全国BMW最優秀・優秀ディーラー賞通算23回獲得の実績を誇ります。",
		heroAlt: "ニコル・カーズ合同会社 BMW / MINI 正規ディーラー",
		defaultHeroImage: "/uploads/2026/01/Nicole-BMW-本社.jpg",
		defaultHeroPhrase:
			"BMWならびにMINIの正規ディーラーとして、東京・神奈川エリアに13拠点のネットワークを展開。全国唯一となる「全国BMW最優秀ディーラー賞7度受賞」、通算23回におよぶ最優秀・優秀ディーラー賞の栄誉とともに、走る歓びと安心をお届けします。",
		defaultAboutTitle: "走る歓びと最高の安心を。<br />全国屈指の実績を誇る正規ディーラー。",
		defaultAboutLead: "1988年の設立以来、選ばれ続ける最高峰のホスピタリティと技術力",
		defaultAboutImage: "/uploads/2026/02/Nicole-BMW-横浜港北支店.jpg",
		defaultAboutImageCaption: "Nicole BMW ショールーム",
		defaultAboutText:
			"ニコル・カーズ合同会社は、1988年にBMW正規ディーラーとして設立され、現在ではMINI正規ディーラー事業も含めて東京都内にBMW新車ショールーム1拠点、神奈川エリアにBMW新車ショールーム4拠点、MINIショールーム3拠点、総合サービスセンター1拠点、ならびにBMW・MINI併設の認定中古車センター2箇所（BMW 2拠点・MINI 2拠点）の計13拠点を展開しています。\n\n国内の全BMW正規ディーラーを対象としたアワードにおいて、全国唯一となる「全国BMW最優秀ディーラー賞」を前人未到の7度受賞。最優秀・優秀ディーラー賞を通算23回獲得し、MINI部門においても最優秀・優秀ディーラー賞を通算3度獲得するなど、販売実績、顧客満足度、アフターセールス技術のすべてにおいて国内最高峰の信頼を確立してまいりました。\n\n最新鋭の設備を備えた指定サービス工場と多数のBMWマイスターが常駐し、新車のご検討から日々の点検・車検、メンテナンス、認定中古車のお乗り換えまで、お客様の豊かなカーライフを一貫してサポートいたします。",
		facilitiesSectionId: "network",
		facilitiesNavLabel: "拠点ネットワーク",
		facilitiesTitle: "拠点ネットワーク（全13拠点）",
		facilitiesSubtitle:
			"東京・神奈川エリアに広がる新車ショールーム、認定中古車センター、総合サービス拠点をカテゴリー別にご案内します。",
		facilitiesMode: "network",
		defaultNetworkSections: [
			{
				category: "BMW 新車ショールーム",
				categorySub: "BMW Authorized Showrooms",
				locations: [
					{
						name: "Nicole BMW 本社（川崎）",
						type: "ショールーム",
						postal: "〒212-0005",
						address: "神奈川県川崎市幸区戸手2-5-7",
						tel: "044-511-2000",
						fax: "044-541-2400",
						hours: "10:00～18:00",
						closed: "水曜日（祝日を除く）",
						image: "/uploads/2026/01/Nicole-BMW-本社.jpg",
						mapUrl: "https://maps.app.goo.gl/LRAu7RxGhwoWZJLk7",
					},
					{
						name: "Nicole BMW 横浜港北支店",
						type: "ショールーム",
						postal: "〒224-0025",
						address: "神奈川県横浜市都筑区早渕3-21-28",
						tel: "045-592-1200",
						fax: "045-592-9100",
						hours: "10:00～18:00",
						closed: "水曜日（祝日を除く）",
						image: "/uploads/2026/02/Nicole-BMW-横浜港北支店.jpg",
						mapUrl: "https://maps.app.goo.gl/n5Bt9tK2uzbaJALr9",
					},
					{
						name: "Nicole BMW 青葉宮前支店",
						type: "ショールーム",
						postal: "〒216-0003",
						address: "神奈川県川崎市宮前区有馬3-2-1",
						tel: "044-854-0080",
						fax: "044-854-0085",
						hours: "10:00～18:00",
						closed: "水曜日（祝日を除く）",
						image: "/uploads/2026/02/NicoleBMW青葉宮前2025.jpg",
						mapUrl: "https://maps.app.goo.gl/niQwHG7q6ib3RT3L7",
					},
					{
						name: "Nicole BMW 新百合ヶ丘支店",
						type: "ショールーム",
						postal: "〒215-0031",
						address: "神奈川県川崎市麻生区片平1-5-11",
						tel: "044-959-1100",
						fax: "044-959-1102",
						hours: "10:00～18:00",
						closed: "水曜日（祝日を除く）",
						image: "/uploads/2026/02/BMW_MINI_BPS_MININEXT新百合ヶ丘2025-1.jpg",
						mapUrl: "https://maps.app.goo.gl/ggX3HybcerUhqLSD7",
					},
					{
						name: "Nicole BMW 大田支店",
						type: "ショールーム",
						postal: "〒143-0021",
						address: "東京都大田区北馬込1-16-11 1階",
						tel: "03-3777-6600",
						fax: "03-3777-6605",
						hours: "10:00～18:00",
						closed: "水曜日（祝日を除く）",
						image: "/uploads/2026/02/NicoleBMW大田支店2025.jpg",
						mapUrl: "https://maps.app.goo.gl/aXvo4yoRVMav5uaQ8",
					},
				],
			},
			{
				category: "BMW 認定中古車センター",
				categorySub: "BMW Premium Selection",
				locations: [
					{
						name: "BMW Premium Selection 横浜港北",
						type: "認定中古車",
						postal: "〒224-0045",
						address: "神奈川県横浜市都筑区東方町279",
						tel: "045-948-2000",
						fax: "045-948-2002",
						hours: "10:00～18:00",
						closed: "水曜日（祝日を除く）",
						image: "/uploads/2026/02/BPS_MININEXT横浜港北2026.jpg",
						mapUrl: "https://maps.app.goo.gl/mTZkw87LNvt4ou5W9",
					},
					{
						name: "BMW Premium Selection 新百合ヶ丘",
						type: "認定中古車",
						postal: "〒215-0031",
						address: "神奈川県川崎市麻生区片平1-5-11",
						tel: "044-959-1100",
						fax: "044-959-1102",
						hours: "10:00～18:00",
						closed: "水曜日（祝日を除く）",
						image: "/uploads/2026/02/BMW_MINI_BPS_MININEXT新百合ヶ丘2025.jpg",
						mapUrl: "https://maps.app.goo.gl/CfMjtNckxgbUuBEE6",
					},
				],
			},
			{
				category: "BMW 総合サービスセンター",
				categorySub: "Nicole BMW Service Centre",
				locations: [
					{
						name: "Nicole BMW Service Centre",
						type: "サービス工場",
						postal: "〒224-0062",
						address: "神奈川県横浜市都筑区葛が谷15-46",
						tel: "045-943-2000",
						fax: "045-943-2002",
						hours: "9:00～18:00",
						closed: "水曜日（祝日を除く）",
						image: "/uploads/2026/02/BMWサービスセンター.jpg",
						mapUrl: "https://maps.app.goo.gl/494fK2cR8ZqL6J6J8",
					},
				],
			},
			{
				category: "MINI 正規ショールーム",
				categorySub: "MINI Authorized Showrooms",
				locations: [
					{
						name: "MINI 港北",
						type: "ショールーム",
						postal: "〒224-0007",
						address: "神奈川県横浜市都筑区荏田南1-1-79",
						tel: "045-948-6600",
						fax: "045-948-6602",
						hours: "10:00～18:00",
						closed: "水曜日（祝日を除く）",
						image: "/uploads/2026/02/MINI-港北.jpg",
						mapUrl: "https://maps.app.goo.gl/kXvPq9JpW9pQyUuB9",
					},
					{
						name: "MINI 都筑",
						type: "ショールーム",
						postal: "〒224-0021",
						address: "神奈川県横浜市都筑区北山田1-11-10",
						tel: "045-590-6600",
						fax: "045-590-6602",
						hours: "10:00～18:00",
						closed: "水曜日（祝日を除く）",
						image: "/uploads/2026/02/MINI都筑202610.jpg",
						mapUrl: "https://maps.app.goo.gl/YjQY9k5nZ2x3r4B87",
					},
					{
						name: "MINI 新百合ヶ丘",
						type: "ショールーム",
						postal: "〒215-0031",
						address: "神奈川県川崎市麻生区片平1-5-11",
						tel: "044-959-1132",
						fax: "044-959-1135",
						hours: "10:00～18:00",
						closed: "水曜日（祝日を除く）",
						image: "/uploads/2026/02/NicoleBMW新百合ヶ丘2025-2.jpg",
						mapUrl: "https://maps.app.goo.gl/ggX3HybcerUhqLSD7",
					},
				],
			},
			{
				category: "MINI 認定中古車センター",
				categorySub: "MINI NEXT",
				locations: [
					{
						name: "MINI NEXT 横浜港北",
						type: "認定中古車",
						postal: "〒224-0045",
						address: "神奈川県横浜市都筑区東方町279",
						tel: "045-948-2000",
						fax: "045-948-2002",
						hours: "10:00～18:00",
						closed: "水曜日（祝日を除く）",
						image: "/uploads/2026/02/DSC9048.jpg",
						mapUrl: "https://maps.app.goo.gl/mTZkw87LNvt4ou5W9",
					},
					{
						name: "MINI NEXT 新百合ヶ丘",
						type: "認定中古車",
						postal: "〒215-0031",
						address: "神奈川県川崎市麻生区片平1-5-11",
						tel: "044-959-1132",
						fax: "044-959-1135",
						hours: "10:00～18:00",
						closed: "水曜日（祝日を除く）",
						image: "/uploads/2026/02/NicoleBMW新百合ヶ丘2025.jpg",
						mapUrl: "https://maps.app.goo.gl/CfMjtNckxgbUuBEE6",
					},
				],
			},
		],
		actionBanner: {
			title: "BMW / MINI 公式オンラインサービス",
			desc: "正規ラインナップの最新情報や、認定中古車の最新在庫をご確認いただけます。",
			links: [
				{ label: "BMW 認定中古車検索", href: "https://locator.bmw.co.jp/", variant: "primary" },
				{ label: "MINI 認定中古車検索", href: "https://locator.mini.jp/", variant: "outline" },
			],
		},
		defaultNameEn: "Nicole Cars LLC",
		defaultEstablished: "1988年",
		defaultRepresentative: "代表職務執行者 社長 ミヒャエル・ヴィット（Michael Witt）",
		defaultPostal: "〒212-0005",
		defaultAddress: "神奈川県川崎市幸区戸手2-5-7",
		defaultTel: "044-511-2000",
		defaultFax: "044-541-2400",
		defaultBusinessList: [
			"BMW新車およびMINI新車の販売",
			"BMW Premium Selection / MINI NEXT 認定中古車の販売・査定・買取",
			"車検・法定点検・一般整備・リコール対応・板金塗装修理",
			"BMW / MINI 純正部品・アクセサリー・ライフスタイルコレクション販売",
			"自動車保険代理店業務",
		],
		profileAreaLabel: "東京都1拠点・神奈川県12拠点",
		profileBrandLabel: "BMW、MINI",
		awardsSubtitle: "卓越したサービス品質と確かな信頼に裏打ちされた、数々の受賞歴をご紹介します。",
		awardsLayout: "grid",
		awardsList: [
			{
				title: "全国BMW最優秀ディーラー賞",
				badge: "全国唯一 7度受賞",
				desc: "日本国内の正規BMWディーラーネットワークにおいて、前人未到の7度にわたる全国最優秀ディーラー賞を受賞。販売実績・顧客満足度・技術力すべてにおいて国内最高峰の評価を獲得しています。",
				svgIndex: 14,
			},
			{
				title: "全国BMW最優秀・優秀ディーラー賞",
				badge: "通算23回獲得",
				desc: "設立以来、全国BMWディーラーアワードにおいて最優秀・優秀ディーラー賞を通算23回受賞。長年にわたり安定した卓越のサービス品質を継続しています。",
				svgIndex: 13,
			},
			{
				title: "全国MINI最優秀・優秀ディーラー賞",
				badge: "通算3度獲得",
				desc: "MINIブランドの洗練された世界観と卓越したアフターセールスが高く評価され、全国最優秀・優秀ディーラー賞を通算3度獲得しています。",
				svgIndex: 15,
			},
		],
		defaultGallery: [],
		gallerySubtitle: "Nicole BMW・MINIが誇るショールーム空間と最新鋭サービスファシリティ。",
		articlesSubtitle: "BMWおよびMINIの最新モデル解説、テクノロジー、認定中古車の選び方に関する特集記事をご紹介します。",
		defaultArticleBrand: "BMW",
		defaultArticleImage: "/uploads/2026/02/DSC2293-scaled.avif",
		defaultArticleTitle: "BMW & MINI 特集記事",
		defaultArticleDate: "2026.10.22",
		fallbackArticles: [
			{
				title: "i7・740徹底比較！新型7シリーズ後悔しない選び方",
				date: "2026.10.22",
				category: "Buyer's Guide",
				brand: "BMW",
				url: "/magazine/202610_bmw-i7-740-comparison/",
				img: "/uploads/2026/10/169P90636141_lowRes_bmw-i7-60-xdrive-04--scaled-e1792659841606.jpg",
			},
			{
				title: "世界初の助手席画面も！新型BMW 7シリーズ先進装備の衝撃",
				date: "2026.10.15",
				category: "Cars",
				brand: "BMW",
				url: "/magazine/202610_bmw-7-series-advanced-features/",
				img: "/uploads/2026/10/P90638737_lowRes_the-display-and-oper-1.jpg",
			},
			{
				title: "「BIG LOVE」があふれた一日。みんなで彩ったMINIと、大盛況のガチャ抽選会",
				date: "2026.10.08",
				category: "People",
				brand: "MINI",
				url: "/magazine/202610_mini-big-love-event-report/",
				img: "/uploads/2026/10/DSC6593-1-scaled.jpg",
			},
			{
				title: "BMW / MINI / Rolls-Royce / Ferrari｜認定中古車とは？メリット・保証・点検・選び方について",
				date: "2026.07.06",
				category: "Buyer's Guide",
				brand: "BMW",
				url: "/magazine/202607_nicole_certified-used-cars-guide/",
				img: "/uploads/2026/07/★ALL_Generated_Image_whwtoswhwtoswhwt.jpg",
			},
		],
		orgType: "AutoDealer",
		orgAlternateName: "Nicole Cars LLC",
		orgPostalCode: "212-0005",
		orgAddressRegion: "神奈川県",
		orgAddressLocality: "川崎市幸区",
		orgStreetAddress: "戸手2-5-7",
		orgTelephone: "044-511-2000",
	},

	"nicole-competizione": {
		slug: "nicole-competizione",
		defaultTitle: "Nicole Competizione合同会社",
		pageTitleSuffix: "フェラーリ正規ディーラー | Nicole Group 公式",
		defaultDescription:
			"イタリアが誇る至高の跳ね馬 フェラーリ正規販売代理店 Nicole Competizione合同会社の企業情報です。横浜みなとみらいの新車ショールーム、都筑区川向町のプレオウンド（認定中古車）ショールームならびに最新鋭サービスセンターを展開。2年連続となる「全国フェラーリ最優秀ディーラー賞（2024・2025）」を受賞。",
		heroAlt: "Nicole Competizione合同会社 メインショールーム",
		defaultHeroImage: "/uploads/2026/02/トーンカーブ-1-e1773743622630-1.jpg",
		defaultHeroPhrase:
			"イタリアが誇る至高の跳ね馬「フェラーリ」正規販売代理店。全国最優秀ディーラー賞 2年連続受賞（2024・2025）。横浜みなとみらいの新車ショールーム、都筑区川向町のプレオウンドショールームとサービスセンターの3拠点体制で、フェラーリが織りなす特別な世界観とライフスタイルをお届けします。",
		defaultAboutTitle: "情熱と卓越の跳ね馬。<br />お客様と紡ぐ揺るぎない信頼。",
		defaultAboutLead: "フェラーリ正規販売代理店として、包括的なサービスと比類なき体験をお届けします",
		defaultAboutImage: "/uploads/wp/2026/02/Z7A8366_re_web-1024x683.avif",
		defaultAboutImageCaption: "フェラーリ アトリエ（Nicole Competizione Atelier）",
		defaultAboutText:
			"Nicole Competizione合同会社は、イタリアが誇る至高のラグジュアリースポーツカーブランド「フェラーリ」の正規販売代理店として、2014年8月に設立されました。\n\n横浜みなとみらいに位置する新車ショールーム、都筑区川向町に展開する認定中古車（プレオウンド）ショールーム、ならびに最新鋭の設備を備えたサービスセンターの3拠点体制を敷き、新車のご購入からパーソナライゼーション、認定中古車のご提案、点検・車検・レストアに至るまで、一貫した最高峰のサービスを提供しています。\n\n設立10年目となる2024年に初の「全国フェラーリ最優秀ディーラー賞」を獲得、さらに2025年にも2年連続となる最優秀ディーラー賞を受賞。世界水準の情熱と高度な専門技術をもって、オーナーの皆様の情熱的なフェラーリライフを誠心誠意サポートいたします。",
		facilitiesSectionId: "showrooms",
		facilitiesNavLabel: "拠点案内",
		facilitiesTitle: "拠点のご案内",
		facilitiesSubtitle:
			"横浜みなとみらいと都筑区に展開する3つの正規ネットワーク。新車、認定中古車、アフターセールスの全方位でフェラーリの世界を支えます。",
		facilitiesMode: "stack",
		showFacilityDesc: true,
		defaultFacilities: [
			{
				name: "Nicole Competizione ショールーム",
				type: "新車ショールーム",
				postal: "〒220-0012",
				address: "神奈川県横浜市西区みなとみらい3-3-3",
				tel: "045-680-4465",
				fax: "045-680-4466",
				hours: "10:00～18:00",
				closed: "水曜日",
				image: "/uploads/2026/02/トーンカーブ-1-e1773743622630-1-1024x683.jpg",
				mapUrl: "https://maps.google.com/?q=Nicole+Competizione+ショールーム+横浜市西区みなとみらい3-3-3",
				desc: "最新のコーポレートアイデンティティに基づき設計された新車ショールーム。特別な一台を形づくる「アトリエ」や、プライベート商談ラウンジを完備しています。",
			},
			{
				name: "Nicole Competizione プレオウンド ショールーム",
				type: "認定中古車ショールーム",
				postal: "〒224-0044",
				address: "神奈川県横浜市都筑区川向町2003-6",
				tel: "045-577-3817",
				fax: "045-577-3818",
				hours: "10:00～18:00",
				closed: "水曜日",
				image: "/uploads/2026/02/24_0206_nicol_kohoku_34664_re_re-e1773743709911-2-1024x683.jpg",
				mapUrl: "https://maps.google.com/?q=Nicole+Competizione+プレオウンド+ショールーム+横浜市都筑区川向町2003-6",
				desc: "フェラーリ本国の厳格な最大202項目に及ぶテクニカルインスペクションをクリアした「Ferrari Approved」認定中古車を取り揃えています。",
			},
			{
				name: "Nicole Competizione サービスセンター",
				type: "指定サービス工場",
				postal: "〒224-0044",
				address: "神奈川県横浜市都筑区川向町2003-6",
				tel: "045-577-3824",
				fax: "045-577-3825",
				hours: "09:30～18:00",
				closed: "水曜日（祝日を除く）",
				image: "/uploads/2026/02/24_0206_nicol_kohoku_34664_re_re-e1773743709911-1-1024x683.jpg",
				mapUrl: "https://maps.google.com/?q=Nicole+Competizione+サービスセンター+横浜市都筑区川向町2003-6",
				desc: "フェラーリ本国マラネッロ指定の最新鋭診断テスターと専用工具を備え、メーカー公式認定を受けた熟練テクニシャンが点検・車検・レストアを執り行います。",
			},
		],
		defaultNameEn: "Nicole Competizione LLC",
		defaultEstablished: "2014年8月",
		defaultRepresentative: "代表職務執行者 社長 ミヒャエル・ヴィット（Michael Witt）",
		defaultPostal: "〒220-0012",
		defaultAddress: "神奈川県横浜市西区みなとみらい3-3-3",
		defaultTel: "045-680-4465",
		defaultFax: "045-680-4466",
		defaultBusinessList: [
			"フェラーリ新車販売およびアフターセールス",
			"フェラーリ認定中古車「Ferrari Approved」の販売・査定・買取",
			"フェラーリ純正部品・アクセサリーの販売",
			"アトリエによるパーソナライゼーション（オーダーメイド）の相談・受注",
			"正規指定サービス工場における車検・法定点検・メンテナンス・クラシケレストア",
		],
		profileAreaLabel: "神奈川県横浜市",
		profileBrandLabel: "Ferrari（フェラーリ）",
		awardsSubtitle: "世界のフェラーリ正規ディーラーネットワークおよび日本国内において最高峰の栄誉を獲得。",
		awardsLayout: "grid",
		awardsList: [
			{
				title: "フェラーリ サービス部門 世界一",
				badge: "2025年度 世界一",
				desc: "世界60以上の市場で展開されるフェラーリ正規ディーラーにおいて、2025年度サービス部門最高賞「Global Top Service Dealer Award 2025」を受賞。高度な整備技術と顧客満足度が世界最高水準として評価されました。",
				svgIndex: 34,
			},
			{
				title: "全国フェラーリ最優秀ディーラー賞",
				badge: "2年連続受賞（2024・2025）",
				desc: "日本国内の正規フェラーリディーラーネットワークにおいて、販売実績、顧客満足度、アフターセールス品質、ブランド基準遵守のすべてにおいて最高峰の評価を獲得。設立10年目の2024年に続き、2025年にも栄冠を手にしました。",
				svgIndex: 17,
			},
		],
		defaultGallery: [
			{
				src: "/uploads/2026/02/トーンカーブ-1-e1773743622630-1-1024x683.jpg",
				alt: "Nicole Competizione メインショールーム展示エリア",
				num: "01",
				title: "メインショールーム",
				caption: "横浜みなとみらいに位置する最新CI基準の跳ね馬展示フロア",
			},
			{
				src: "/uploads/wp/2026/02/Z7A8366_re_web-1024x683.avif",
				alt: "Nicole Competizione アトリエ・パーソナライゼーション空間",
				num: "02",
				title: "アトリエ（Atelier）",
				caption: "内外装マテリアルを選び世界に一台を仕立てるパーソナライゼーション空間",
			},
			{
				src: "/uploads/2026/02/24_0206_nicol_kohoku_34664_re_re-e1773743709911-2-1024x683.jpg",
				alt: "Nicole Competizione プレオウンドショールーム 展示スペース",
				num: "03",
				title: "プレオウンドショールーム",
				caption: "厳格な品質基準をクリアしたFerrari Approved認定中古車展示フロア",
			},
			{
				src: "/uploads/wp/2026/08/24_0206_nicol_kohoku_33477_re_web-1024x683.jpg",
				alt: "Nicole Competizione サービスセンター ワークショップ",
				num: "04",
				title: "サービスセンター・テクニカルベイ",
				caption: "マラネッロ基準の専用診断テスターと設備を備えるテクニカルベイ",
			},
			{
				src: "/uploads/wp/2026/02/24_0206_nicol_kohoku_35084_re_web-1024x683.avif",
				alt: "Nicole Competizione オーナーズラウンジ",
				num: "05",
				title: "オーナーズラウンジ",
				caption: "フェラーリのヘリテージを感じながら寛げるプライベートラウンジ",
			},
		],
		gallerySubtitle: "Nicole Competizioneが誇る最新ショールーム、アトリエ、テクニカルベイの空間。",
		articlesSubtitle:
			"オウンドメディア「Nicole Connect」より、フェラーリに関する最新情報やオーナー向け解説記事をお届けします。",
		defaultArticleBrand: "Ferrari",
		defaultArticleImage: "/uploads/wp/2026/08/DSC2894-scaled.jpg",
		defaultArticleTitle: "フェラーリ特集記事",
		defaultArticleDate: "2026.08.26",
		fallbackArticles: [
			{
				title: "フェラーリ認定中古車は買い？最大202項目点検・保証・維持費を解説",
				date: "2026.08.26",
				category: "Buyer's Guide",
				brand: "Ferrari",
				url: "/magazine/202608_ferrari_approved-guide/",
				img: "/uploads/wp/2026/08/DSC2894-scaled.jpg",
			},
			{
				title: "初めてのフェラーリ購入ガイド｜新車vs認定中古車・モデル選び・納期の現実",
				date: "2026.08.21",
				category: "Buyer's Guide",
				brand: "Ferrari",
				url: "/magazine/202608_ferrari_first-guide/",
				img: "/uploads/wp/2026/08/3220231013-DSC06916-強化-NR-scaled.jpg",
			},
			{
				title: "フェラーリ初のフル電動モデル「LUCE（ルーチェ）」日本上陸",
				date: "2026.08.17",
				category: "Cars",
				brand: "Ferrari",
				url: "/magazine/202608_ferrari_luce/",
				img: "/uploads/wp/2026/08/DSC4983-3.jpg",
			},
			{
				title: "フェラーリスタの心を揺さぶる体験。その世界観を支えるマーケターの視点",
				date: "2026.08.07",
				category: "People",
				brand: "Ferrari",
				url: "/magazine/202608_ferrari_marketing/",
				img: "/uploads/wp/2026/08/DSC8263-e1786070601479.jpg",
			},
		],
		orgType: "AutoDealer",
		orgAlternateName: "Nicole Competizione LLC",
		orgPostalCode: "220-0012",
		orgAddressRegion: "神奈川県",
		orgAddressLocality: "横浜市西区",
		orgStreetAddress: "みなとみらい3-3-3",
		orgTelephone: "045-680-4465",
	},

	"nicole-motorcars": {
		slug: "nicole-motorcars",
		defaultTitle: "Nicole MotorCars合同会社",
		pageTitleSuffix: "ロールス・ロイス・モーター・カーズ正規ディーラー | Nicole Group 公式",
		defaultDescription:
			"英国ロールス・ロイス・モーター・カーズ正規販売代理店 Nicole MotorCars合同会社の企業情報です。横浜みなとみらいに日本初となる最新CIショールームを構え、2024年には世界一となる「グローバル・ビスポーク・オブ・ザ・イヤー」を受賞。卓越したクラフトマンシップと比類なきビスポーク体験をご提供いたします。",
		heroAlt: "Nicole MotorCars合同会社 ロールス・ロイス・モーター・カーズ横浜",
		defaultHeroImage: "/uploads/2026/02/20240119RRYokohama_Photo07-scaled.avif",
		defaultHeroPhrase:
			"英国ロールス・ロイス・モーター・カーズ正規販売代理店。横浜みなとみらいに日本初となる最新CIショールームを構え、2024年には世界一となる「グローバル・ビスポーク・オブ・ザ・イヤー」を受賞。比類なき頂点のクラフトマンシップと、選ばれたお客様のための至高の体験をお届けします。",
		defaultAboutTitle: "世界最高峰のラグジュアリーと、<br />比類なき歓びをお届けする。",
		defaultAboutLead: "2009年の設立以来、卓越した実績と信頼を積み重ねてきた正規ディーラー",
		defaultAboutImage: "/uploads/2026/02/DSC07169-scaled.avif",
		defaultAboutImageCaption: "ビスポーク・アトリエ（Bespoke Atelier Yokohama）",
		defaultAboutText:
			"Nicole MotorCars合同会社は、2009年に英国ロールス・ロイス・モーター・カーズより神奈川エリアの正規ディーラーとして指名を受け設立されました。\n\n以来、世界最高峰の自動車ブランドにふさわしい最高水準のホスピタリティと技術力を磨き続け、横浜みなとみらいの地でお客様一人ひとりの想いに寄り添うパーソナルなサービスを展開してまいりました。\n\n2024年には、日本初となる最新CIに基づいた新ショールームをオープン。開放感あふれる最新鋭の空間には、特別なビスポーク・アトリエを完備し、素材やペイントカラー、ステッチの細部に至るまで妥協なく追求できる環境を整えています。\n\n同年、全世界のロールス・ロイス正規代理店を対象としたアワードにおいて、世界一となる「グローバル・ビスポーク・オブ・ザ・イヤー」を受賞。世界基準で認められた提案力と情熱をもって、限られたお客様へ一生涯記憶に残る感動をお届けしています。",
		facilitiesSectionId: "showroom",
		facilitiesNavLabel: "ショールーム案内",
		facilitiesTitle: "ショールームのご案内",
		facilitiesSubtitle: "横浜みなとみらいに位置する、最新CIに基づいたロールス・ロイス正規ショールームです。",
		facilitiesMode: "stack",
		showFacilityDesc: false,
		defaultFacilities: [
			{
				name: "ロールス・ロイス・モーター・カーズ横浜",
				type: "正規ショールーム / ビスポーク・ラウンジ",
				postal: "〒220-0012",
				address: "神奈川県横浜市西区みなとみらい4-2-1",
				tel: "045-680-4500",
				fax: "045-680-4501",
				hours: "10:00～18:00",
				closed: "水曜日",
				image: "/uploads/2026/02/rr_20261008-1024x683.jpg",
				mapUrl: "https://maps.google.com/?q=ロールス・ロイス・モーター・カーズ横浜+横浜市西区みなとみらい4-2-1",
				desc: "国内初となる最新CIショールーム。世界に一台だけのビスポークを仕立てるアトリエとラウンジを完備。",
			},
		],
		defaultNameEn: "Nicole MotorCars LLC",
		defaultEstablished: "2009年",
		defaultRepresentative: "代表職務執行者 社長 ミヒャエル・ヴィット（Michael Witt）",
		defaultPostal: "〒220-0012",
		defaultAddress: "神奈川県横浜市西区みなとみらい4-2-1",
		defaultTel: "045-680-4500",
		defaultFax: "045-680-4501",
		defaultBusinessList: [
			"ロールス・ロイス・モーター・カーズ新車販売およびアフターセールス",
			"ロールス・ロイス認定中古車「プロビナンス（Provenance）」の販売・査定・買取",
			"ロールス・ロイス純正部品・アクセサリーの販売",
			"ビスポーク（完全オーダーメイド）のご相談・オーダー受付",
			"自動車保険代理店業務",
		],
		profileAreaLabel: "神奈川県横浜市",
		profileBrandLabel: "Rolls-Royce Motor Cars（ロールス・ロイス・モーター・カーズ）",
		awardsSubtitle: "世界最高峰のロールス・ロイス正規代理店ネットワークにおいて認められた卓越した栄誉。",
		awardsLayout: "grid",
		awardsList: [
			{
				title: "ロールス・ロイス ビスポーク・ディーラー・オブ・ザ・イヤー",
				badge: "2024年 世界一受賞",
				desc: "全世界のロールス・ロイス・ディーラーを対象とした「グローバル・ビスポーク・オブ・ザ・イヤー2024」において世界一を獲得。完全オーダーメイド「ビスポーク」における卓越した提案力と顧客満足度が世界最高峰として高く評価されました。",
				svgIndex: 16,
			},
			{
				title: "日本初 ロールス・ロイス新世代CIショールーム",
				badge: "日本初 新CI導入",
				desc: "2024年、横浜みなとみらいに日本国内初となるロールス・ロイス新世代ビジュアル・アイデンティティ（CI）ショールームをオープン。ブランドの世界観を体感できる最先端のラグジュアリー拠点として機能しています。",
				svgIndex: 14,
			},
		],
		defaultGallery: [
			{
				src: "/uploads/2026/02/20240119RRYokohama_Photo07-scaled.avif",
				alt: "ロールス・ロイス・モーター・カーズ横浜 最新CIショールーム展示スペース",
				num: "01",
				title: "メインショールーム",
				caption: "最新CIに基づき設計されたメインショールーム展示フロア",
			},
			{
				src: "/uploads/2026/02/DSC07169-scaled.avif",
				alt: "ロールス・ロイス・モーター・カーズ横浜 ビスポーク・アトリエ",
				num: "02",
				title: "ビスポーク・アトリエ",
				caption: "世界に一台だけの車を仕立てるビスポーク・アトリエ",
			},
			{
				src: "/uploads/2026/02/20240119RRYokohama_Photo10-scaled.avif",
				alt: "ロールス・ロイス・モーター・カーズ横浜 プライベート商談ラウンジ",
				num: "03",
				title: "プライベートラウンジ",
				caption: "優雅で落ち着いた対話をお届けするプライベート商談ラウンジ",
			},
			{
				src: "/uploads/2026/02/DSC07532-scaled.avif",
				alt: "ロールス・ロイス ビスポーク マテリアルサンプルコレクション",
				num: "04",
				title: "マテリアルサンプル",
				caption: "最高品質のレザー、ウッド、ペイントカラーのマテリアルサンプル",
			},
			{
				src: "/uploads/2026/02/DSC07521-scaled.avif",
				alt: "ロールス・ロイス・モーター・カーズ横浜 ショールームエントランス",
				num: "05",
				title: "エントランス",
				caption: "洗練されたラグジュアリーの世界観へと誘うエントランス",
			},
			{
				src: "/uploads/2026/02/O0A0165-scaled.avif",
				alt: "ロールス・ロイス ディテール クラフトマンシップ",
				num: "06",
				title: "クラフトマンシップ",
				caption: "比類なき頂点のクラフトマンシップが息づく車両ディテール",
			},
		],
		gallerySubtitle: "日本初となる最新CIを導入したショールームの内観とビスポーク空間。",
		articlesSubtitle: "ロールス・ロイスの魅力や最新情報、認定中古車、メンテナンスに関する特集記事をご紹介します。",
		defaultArticleBrand: "Rolls-Royce",
		defaultArticleImage: "/uploads/2026/02/20240119RRYokohama_Photo07-scaled.avif",
		defaultArticleTitle: "ロールス・ロイス特集記事",
		defaultArticleDate: "2026.09.03",
		fallbackArticles: [
			{
				title: "世界が認めた「究極の一台」を創る場所。ロールス・ロイス・モーター・カーズ横浜が体現するビスポークの真髄",
				date: "2026.03.20",
				category: "People",
				brand: "Rolls-Royce",
				url: "/magazine/202603_rolls-royce_yokohama_bespoke/",
				img: "/uploads/2026/02/DSC07169-scaled.avif",
			},
			{
				title: "ロールス・ロイス認定中古車は買い？プロビナンスの保証と価値",
				date: "2026.09.03",
				category: "Buyer's Guide",
				brand: "Rolls-Royce",
				url: "/magazine/202609_rolls-royce_provenance-worth-it/",
				img: "/uploads/2026/08/Rolls-Royce-Cullinan-Series-II-Captain-Finished-in-Monteverde-Image-9-2025-scaled-e1787725475530.jpg",
			},
			{
				title: "2026年版 ロールス・ロイス スペクター補助金ガイド（CEV補助金・助成情報）",
				date: "2026.06.03",
				category: "Buyer's Guide",
				brand: "Rolls-Royce",
				url: "/magazine/202606_rolls-royce_ev-subsidy-guide/",
				img: "/uploads/2026/06/cq5dam.web_-e1780380151979.jpg",
			},
			{
				title: "ロールス・ロイス・モーター・カーズ横浜、名誉あるディーラー・アワード受賞",
				date: "2026.04.15",
				category: "Cars",
				brand: "Rolls-Royce",
				url: "/magazine/202604_rollsroyce_award2025/",
				img: "/uploads/2026/02/20240119RRYokohama_Photo07-scaled.avif",
			},
		],
		orgType: "AutoDealer",
		orgAlternateName: "ロールス・ロイス・モーター・カーズ横浜",
		orgLogo: "https://www.nicole.co.jp/brands/rolls-royce.svg",
		orgImage: "https://www.nicole.co.jp/uploads/2026/02/rr_20261008.jpg",
		orgPostalCode: "220-0012",
		orgAddressRegion: "神奈川県",
		orgAddressLocality: "横浜市西区",
		orgStreetAddress: "みなとみらい4-2-1",
		orgTelephone: "045-680-4500",
	},

	"nicole-racing-japan": {
		slug: "nicole-racing-japan",
		defaultTitle: "ニコル・レーシング・ジャパン合同会社",
		pageTitleSuffix: "グループ中枢・シェアードサービス | Nicole Group 公式",
		defaultDescription:
			"ニコル・グループの創業母体であるニコル・レーシング・ジャパン合同会社の企業情報です。1977年の設立以来、グループ全体の経営資源最適化、シェアードサービス（経理・財務・総務・人事・法務）、マーケティング戦略、IT基盤統括などの中枢機能を担っています。",
		heroAlt: "ニコル・レーシング・ジャパン 横浜本社 外観",
		defaultHeroImage: "/uploads/locations/office-yokohama/01-exterior.webp",
		defaultHeroPhrase:
			"1977年設立。ニコル・グループの創業母体であり、グループの事業成長を支える中枢機能。シェアードサービス機能（経理・財務・総務・人事・法務）と戦略的マーケティングを集約し、各事業会社がお客様へのサービス提供に専念できる強固な経営支援とシナジー最大化を推進しています。",
		defaultAboutTitle: "グループの経営資源を最適化し、<br />未来の持続的成長を牽引する。",
		defaultAboutLead: "1977年の創業以来、グループ各社の自律とシナジーを両立させる中枢基盤",
		defaultAboutImage: "/uploads/locations/office-kawasaki/01-exterior.webp",
		defaultAboutImageCaption: "ニコル・レーシング・ジャパン 川崎本社",
		defaultAboutText:
			"ニコル・レーシング・ジャパン合同会社は、1977年3月、レーシングドライバーであり創業者のC. H. ニコルによって設立されたニコル・グループの創業母体です。\n\n以来、BMW、MINI、Rolls-Royce、Ferrari、ALPINAといった世界最高峰のモビリティブランドを展開するグループ各社の中枢として、経営企画、コーポレートガバナンス、ITシステム基盤の構築・統括を担ってまいりました。\n\nまた、経理・財務、人事・労務、総務、法務などの管理部門機能を「シェアードサービス」として集約。各事業会社の業務効率化と標準化を推進することで、現場のディーラー各拠点がお客様への最高峰のホスピタリティとサービス提供に専念できる強固な組織体制を確立しています。",
		facilitiesSectionId: "offices",
		facilitiesNavLabel: "オフィス案内",
		facilitiesTitle: "オフィスのご案内",
		facilitiesSubtitle: "川崎本社と横浜みなとみらいの2拠点においてグループ全体の管理・企画機能を展開しています。",
		facilitiesMode: "stack",
		showFacilityDesc: true,
		defaultFacilities: [
			{
				name: "ニコル・レーシング・ジャパン 川崎本社",
				type: "グループ管理統轄・シェアードサービス",
				postal: "〒212-0005",
				address: "神奈川県川崎市幸区戸手2-5-7",
				tel: "044-541-3011",
				fax: "044-541-3036",
				hours: "09:00 ～ 18:00",
				closed: "土曜日・日曜日・祝日",
				image: "/uploads/locations/office-kawasaki/01-exterior.webp",
				mapUrl: "https://maps.google.com/?q=神奈川県川崎市幸区戸手2-5-7",
				desc: "創業の地である川崎に構えるグループ管理拠点。経理・財務、人事、総務部門が集約されています。",
			},
			{
				name: "ニコル・レーシング・ジャパン 横浜本社",
				type: "グループ管理統轄・シェアードサービス",
				postal: "〒220-0012",
				address: "神奈川県横浜市西区みなとみらい4-4-2 横浜ブルーアベニュー13F",
				tel: "045-228-8360",
				fax: "045-228-8361",
				hours: "09:00 ～ 18:00",
				closed: "土曜日・日曜日・祝日",
				image: "/uploads/locations/office-yokohama/01-exterior.webp",
				mapUrl: "https://maps.google.com/?q=神奈川県横浜市西区みなとみらい4-4-2+横浜ブルーアベニュー",
				desc: "みなとみらいエリアに位置するグループの経営企画、マーケティング、IT部門の中枢拠点です。",
			},
		],
		defaultNameEn: "Nicole Racing Japan LLC",
		defaultEstablished: "1977年3月（グループ創業母体）",
		defaultRepresentative: "代表職務執行者 社長 ミヒャエル・ヴィット（Michael Witt）",
		defaultPostal: "〒220-0012",
		defaultAddress: "神奈川県横浜市西区みなとみらい4-4-2 横浜ブルーアベニュー13F",
		defaultTel: "045-228-8360",
		defaultFax: "045-228-8361",
		defaultBusinessList: [
			"ニコル・グループ各社の経営企画・事業統轄",
			"シェアードサービス業務（経理、財務、総務、人事、労務、法務等の管理部門機能の集約・受託）",
			"グループ全体のブランディングおよびマーケティング戦略の立案・実行",
			"オウンドメディア「Nicole Connect」の企画・運営",
			"ITシステムインフラの企画・構築・運用およびデジタルトランスフォーメーション（DX）推進",
			"損害保険・生命保険代理店業務",
		],
		defaultGallery: [],
		gallerySubtitle: "ニコル・グループの中枢機能を担う横浜および川崎オフィスの空間。",
		articlesSubtitle: "オウンドメディア「Nicole Connect」より、ニコル・グループの活動やカルチャーに関する特集記事をお届けします。",
		defaultArticleBrand: "Nicole Group",
		defaultArticleImage: "/uploads/2026/07/★ALL_Generated_Image_whwtoswhwtoswhwt.jpg",
		defaultArticleTitle: "Nicole Group 特集記事",
		defaultArticleDate: "2026.07.06",
		fallbackArticles: [
			{
				title: "BMW / MINI / Rolls-Royce / Ferrari｜認定中古車とは？メリット・保証・点検・選び方について",
				date: "2026.07.06",
				category: "Buyer's Guide",
				brand: "Nicole Group",
				url: "/magazine/202607_nicole_certified-used-cars-guide/",
				img: "/uploads/2026/07/★ALL_Generated_Image_whwtoswhwtoswhwt.jpg",
			},
			{
				title: "愛車の輝きを10年守る。プロテクションフィルムの選び方と「メーカー直結施工」の真価",
				date: "2026.06.25",
				category: "Cars",
				brand: "Nicole Group",
				url: "/magazine/202606_nicole_protection-film/",
				img: "/uploads/2026/06/DSC8395-e1782193339640.jpg",
			},
			{
				title: "Webマガジン 「Nicole Connect」へようこそ",
				date: "2026.03.01",
				category: "People",
				brand: "Nicole Group",
				url: "/magazine/202603_welcome_nicoleconnect/",
				img: "/uploads/wp/2026/03/32P90454290_highRes_the-new-bmw-7-series-scaled.jpg",
			},
			{
				title: "ニコル・グループが「ウルトラ・ラグジュアリー・パフォーマンス・アワード」を受賞",
				date: "2026.07.20",
				category: "Cars",
				brand: "Nicole Group",
				url: "/magazine/202607_ultra_luxury_performance_award/",
				img: "/uploads/wp/2026/07/DSC03567-scaled.jpg",
			},
		],
		orgType: "Organization",
		orgAlternateName: "Nicole Racing Japan LLC",
		orgPostalCode: "220-0012",
		orgAddressRegion: "神奈川県",
		orgAddressLocality: "横浜市西区",
		orgStreetAddress: "みなとみらい4-4-2 横浜ブルーアベニュー13F",
		orgTelephone: "045-228-8360",
	},
};
