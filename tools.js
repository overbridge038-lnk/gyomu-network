/* =========================================================
   出荷業務ツール集 ― 設定（ここだけ直せばOK）
   ---------------------------------------------------------
   ツールを直したら：
     1. そのツールの ver を今日の日付にする
     2. SITE_VER も今日の日付にする
     3. GitHub に push する
   → タブレットは次にWi-Fiにつながったとき
     「新しい版があります」と表示されます
   ========================================================= */

var SITE_VER = '2026-12-24l';

/* GitHub Pages の場所（各ツールのリポジトリはここの下にある） */
var BASE = 'https://overbridge038-lnk.github.io/';

/* 工場マップの画像（使わないときは空欄）
   ※ 寸法入りの図面はPublicリポジトリに載せないため、
     ふだんは下の MAP_WALLS（寸法なしの外形線）で描きます */
var MAP_IMAGE = '';

/* マップの表示範囲（左, 上, 幅, 高さ） */
var MAP_VIEW = '20 -60 970 610';  /* 内容の範囲（x40〜970・y-45〜530）に合わせて余白を詰め、大きく表示。2026-12-18d：上に AI業務課の帯を足した */

/* 建物の外形線（物と情報の流れ図では使わない） */
var MAP_WALLS = [];

/* ---------------------------------------------------------
   エリア（物と情報の流れ図のボタン）
   x, y, w, h : 位置と大きさ（横1000 × 縦600 の方眼で指定）
   tools      : このエリアで使うツールの id（下の TOOLS と合わせる）
   --------------------------------------------------------- */
var AREAS = [
  /* 新規立ち上がり（2026-12-22・ユーザー依頼：品質の左横に新しい工程） */
  { id: 'shinki', icon: '🚀', name: '新規立ち上がり',
    names: { id: 'Produk Baru', tl: 'Bagong Produkto', en: 'New Launch' },
    x: 40, y: 50, w: 142, h: 130, tools: ['sinki-jyutyuu'] },

  /* 品質（2026-12-15・ユーザー決定：事務所の左横に新しい工程） */
  { id: 'hinshitsu', icon: '🛡️', name: '品質',
    names: { id: 'Kualitas', tl: 'Kalidad', en: 'Quality' },
    x: 194, y: 50, w: 146, h: 130, tools: ['fuguai'] },

  /* AI業務課（2026-12-18d・ユーザー依頼）：流れ図のいちばん上に、全工程をおおう横長の帯＝工場全体を見わたす「見張り台」。
     （真ん中の上は 事務所⇄出荷場 の線〔ユーザー決定〕と重なるため、帯にした）
     staff ＝ AI社員（名前入り）。watch ＝ その社員が見回っている工程（その工程の箱に黄色の札「📦 在庫監視ヨーコ」を出す）。
     ポータルのURLは Public のため書かない（表紙 ⚙ で端末ごとに入れる。在庫カウントの「🔍なぜ？」と同じ保存場所 zaikoCountCfg.ai） */
  { id: 'ai', icon: '🤖', name: 'AI業務課',
    names: { id: 'Divisi AI', tl: 'AI Department', en: 'AI Department' },
    x: 40, y: -45, w: 930, h: 72, band: true, tools: ['ai-portal'],
    staff: [
      { icon: '🚨', name: 'AIまとめニキ', short: 'まとめニキ', watch: 'shukka',
        role: '出荷漏れ照合の結果を取り込んで、案件にまとめる',
        roles: { id: 'Mengambil hasil cek kebocoran pengiriman dan merangkumnya jadi kasus', tl: 'Kinukuha ang resulta ng shipping miss check at ginagawang kaso', en: 'Imports shipping-miss check results and turns them into cases' } },
      { icon: '🔍', name: 'AIなぜなぜbot', short: 'なぜなぜbot',
        role: '案件ごとに「なぜ？」をくり返して、原因の候補を調べる',
        roles: { id: 'Bertanya “kenapa?” berulang untuk mencari penyebab tiap kasus', tl: 'Paulit-ulit na nagtatanong ng “bakit?” para hanapin ang sanhi', en: 'Asks “why?” repeatedly to find likely causes for each case' } },
      { icon: '👑', name: 'AI最優先主任', short: '最優先主任',
        role: '案件の優先度を決めて、いちばん先にやることを示す',
        roles: { id: 'Menentukan prioritas kasus dan menunjukkan yang harus dikerjakan dulu', tl: 'Nagtatakda ng priyoridad at ipinapakita ang uunahin', en: 'Sets case priority and shows what to do first' } },
      { icon: '📦', name: '在庫監視ヨーコ', short: '在庫監視ヨーコ', watch: 'store',
        role: '在庫カウントを見回り、在庫不足なら追加振出し・外注への前倒しを出す',
        roles: { id: 'Memantau hitung stok; jika kurang, memberi tambahan pengeluaran dan percepatan ke subkon', tl: 'Binabantayan ang stock count; kapag kulang, nagbibigay ng dagdag na order at pagpapaaga sa subcon', en: 'Patrols stock counts; on shortage, suggests extra release and pull-in from subcontractors' } },
      /* 2026-12-18f：週・月のまとめ担当。img ＝ キャラクターのアイコン（オリジナル・img/ai-hikari.svg） */
      { icon: '📊', img: 'img/ai-hikari.svg', name: '週月ひかり', short: '週月ひかり',
        role: '週・月度ごとに異常をまとめ、何が問題かと取り組む内容（TPS）を出す',
        roles: { id: 'Merangkum masalah per minggu/bulan dan memberi saran perbaikan (TPS)', tl: 'Ibinubuod ang mga problema bawat linggo/buwan at nagmumungkahi ng gagawin (TPS)', en: 'Summarizes issues by week and month and suggests what to work on (TPS)' } },
      /* 2026-12-22：6人目。不良が起きたら、まずここへ入れる。どのツールに何を織り込めば防げるかの対策案を出す（ポータルの「🩹 救Q箱」タブ）。img/ai-kyuq.png ＝キャラクターの顔（丸） */
      { icon: '🩹', img: 'img/ai-kyuq.png', name: '救Q箱', short: '救Q箱',
        role: '不良が起きたら、まず入れる。どのツールに何を織り込めば防げるか、対策案を出す',
        roles: { id: 'Masukkan dulu saat terjadi cacat; mengusulkan alat mana yang perlu ditambah agar tidak terulang', tl: 'Unang ilagay kapag may depekto; nagmumungkahi kung aling tool ang dapat dagdagan para maiwasan', en: 'Drop defects in first; proposes which tool to build the countermeasure into' } }
    ] },

  { id: 'office', icon: '🏢', name: '事務所',
    names: { id: 'Kantor', tl: 'Opisina', en: 'Office' },
    x: 352, y: 50, w: 160, h: 130, tools: ['uriage', 'mitsumori', 'naiji', 'shukka-houkoku', 'shikyu-naiji'] },

  { id: 'ukeire', icon: '📥', name: '受入・素材',
    names: { id: 'Penerimaan', tl: 'Receiving', en: 'Receiving' },
    x: 40, y: 400, w: 170, h: 130, tools: ['kakeoki'] },

  { id: 'kake', icon: '🪝', name: '掛け',
    names: { id: 'Gantung', tl: 'Hanging', en: 'Hanging' },
    x: 250, y: 400, w: 170, h: 130, tools: ['seisan', 'point'] },

  { id: 'dasshi', icon: '🧼', name: '脱脂工程',
    names: { id: 'Degreasing', tl: 'Degreasing', en: 'Degreasing' },
    x: 460, y: 220, w: 170, h: 130, tools: ['dasshi'] },

  { id: 'tosou', icon: '🎨', name: '塗装',
    names: { id: 'Pengecatan', tl: 'Painting', en: 'Painting' },
    x: 460, y: 400, w: 170, h: 130, tools: [] },

  { id: 'kensa', icon: '🔬', name: '検査',
    names: { id: 'Inspeksi', tl: 'Inspection', en: 'Inspection' },
    x: 670, y: 400, w: 150, h: 130, tools: ['seisan', 'point'] },

  { id: 'store', icon: '🗄️', name: 'ストア',
    names: { id: 'Gudang', tl: 'Store', en: 'Store' },
    x: 670, y: 210, w: 150, h: 130, tools: ['zaiko-count', 'sango', 'fts-hirota-zaiko', 'fts-honsha-zaiko'] },

  { id: 'kojo', icon: '🏭', name: '工場レイアウト',
    names: { id: 'Tata Letak Pabrik', tl: 'Layout ng Pabrika', en: 'Factory Layout' },
    x: 830, y: 50, w: 140, h: 130, br: 2, tools: ['shukkaba-layout', 'dasshi-layout'] },

  { id: 'shukka', icon: '🚚', name: '出荷場',
    names: { id: 'Pengiriman', tl: 'Shipping', en: 'Shipping' },
    x: 850, y: 210, w: 120, h: 320,
    tools: ['gohin', 'hojuu-yobidashi', 'shukka-more-view', 'gohin-fts', 'sekisai', 'kounyu-kanban', 'hayami', 'tsumitsuke', 'shukka-more-auto', 'rinkan-yama', 'shogo-matome', 'ticket-shogo', 'furidashi', 'kanri-sheet', 'tebiki'],
    /* フォルダー（2026-12-11・ユーザー決定）。パネルで折りたたんで見せる。tools の並びがフォルダー内の並び。num:true は①②…の番号を名前の前に出す。
       フォルダーに入っていないツール（長押しで移したもの）は、フォルダーの下にそのまま並ぶ。 */
    folders: [
      { id: 'shukka-pick', icon: '🧺', name: '集荷場', names: { id: 'Area Pengambilan', tl: 'Pickup Area', en: 'Pickup Area' },
        tools: ['gohin', 'hojuu-yobidashi', 'shukka-more-view'] },
      { id: 'shukka-fts', icon: '🏷️', name: 'ＦＴＳ集荷場', names: { id: 'Area Pengambilan FTS', tl: 'FTS Pickup Area', en: 'FTS Pickup Area' },
        tools: ['gohin-fts', 'sekisai', 'kounyu-kanban'] },
      { id: 'shukka-kj1', icon: '🗂️', name: '現場工務①', names: { id: 'Teknik Lapangan ①', tl: 'Field Engineering ①', en: 'Field Engineering ①' }, num: true,
        tools: ['hayami', 'tsumitsuke', 'shukka-more-auto', 'rinkan-yama', 'shogo-matome'] },
      { id: 'shukka-kj2', icon: '📝', name: '現場工務②', names: { id: 'Teknik Lapangan ②', tl: 'Field Engineering ②', en: 'Field Engineering ②' },
        tools: ['ticket-shogo', 'furidashi', 'kanri-sheet'] }
    ] }
];

/* ---------------------------------------------------------
   つながり（物と情報の流れ）
   type: 'mono'（物の流れ・実線） / 'info'（情報の流れ・点線）
   bend: 曲がり具合（0でまっすぐ。マイナスで反対側に曲がる）
   --------------------------------------------------------- */
var LINKS = [
  { from: 'ukeire', to: 'kake',   type: 'mono' },
  { from: 'kake',   to: 'tosou',  type: 'mono' },
  { from: 'tosou',  to: 'kensa',  type: 'mono' },
  { from: 'kensa',  to: 'store',  type: 'mono' },
  { from: 'store',  to: 'shukka', type: 'mono' },
  { from: 'dasshi', to: 'shukka', type: 'mono', bend: 0.25 },
  { from: 'office', to: 'shukka', type: 'info', label: '受注・指示', bend: -0.45 },
  { from: 'office', to: 'ukeire', type: 'info', label: '発注・振出し', bend: 0.12 },
  { from: 'office', to: 'tosou',  type: 'info', label: '塗装数', bend: 0.6 },
  { from: 'shukka', to: 'office', type: 'info', label: '出荷実績', bend: 0.55 }
];
/* AI見回り（AI業務課の staff の watch）は、ここには書かない。流れ図では見回られている工程に黄色の札、パネルに「AI見回り」を出す */

/* ---------------------------------------------------------
   ツール
   file  : 開く場所。GitHubの別リポジトリは BASE + 'リポジトリ名/'、
           このリポジトリの中は 'tools/〇〇.html'
   verUrl: ver を読み取るページ（file と違うときだけ）
   ver   : ツールの版（日付）。別リポジトリのツールは、Wi-Fiにつながると
           ツール本体の画面から ver を自動で読み取って表示する（ここは予備）
   names : 他言語名（なければ日本語を表示）
   --------------------------------------------------------- */
var TOOLS = [
  /* AI業務課ポータル（Apps Script「AI業務課」）。URLは Public のため書かない：
     cfg: 'ai' ＝ 表紙 ⚙ で入れた URL（localStorage zaikoCountCfg.ai）を開く。未設定の端末は ⚙ を開く */
  { id: 'ai-portal', icon: '🤖', name: 'AI業務課ポータル',
    desc: 'AI社員が見つけた案件（出荷漏れ・在庫不足）を優先度つきで見る。なぜ？・指示書・判断記録・週月まとめ・不良の対策（救Q箱）も',
    names: { id: 'Portal Divisi AI', tl: 'Portal ng AI Department', en: 'AI Department Portal' },
    file: '', cfg: 'ai', ver: '2026-12-21b' },

  { id: 'point', icon: '🔍', name: 'ポイント照合システム',
    desc: 'かんばんQRとポイント表で誤品チェック',
    names: { id: 'Cek Titik', tl: 'Point Check', en: 'Point Check' },
    file: BASE + 'point-shogo/', ver: '2026-11-12' },

  { id: 'gohin', icon: '✅', name: '誤品照合',
    desc: 'かんばんと現品の取り違えを防ぐ',
    names: { id: 'Cek Salah Barang', tl: 'Check ng Maling Piyesa', en: 'Wrong Part Check' },
    file: BASE + 'gohin/', ver: '2026-11-16' },

  { id: 'zaiko-count', icon: '📦', name: '在庫カウント',
    desc: 'パレット・ストアの在庫数を入力',
    names: { id: 'Hitung Stok', tl: 'Bilang ng Stock', en: 'Stock Count' },
    file: 'tools/zaiko-count.html', ver: '2026-12-18' },

  { id: 'hojuu-yobidashi', icon: '🔔', name: '部品供給 呼び出し',
    desc: '部品が少なくなったらボタンを押してリフトマンを呼ぶ。リフトマンの端末は音と全面の点滅で知らせ、「行きます」「届けた」で記録',
    names: { id: 'Panggilan Suplai Part', tl: 'Tawag sa Supply ng Parts', en: 'Parts Supply Call' },
    file: BASE + 'syuuka-hojuu-yobidashi/', ver: '2026-12-08y' },

  { id: 'gohin-fts', icon: '🛡️', name: '誤品照合システム（FTS）',
    desc: 'FTS向けの誤品照合',
    names: { id: 'Cek Salah Barang (FTS)', tl: 'Wrong Part Check (FTS)', en: 'Wrong Part Check (FTS)' },
    file: BASE + 'gihin2-FTS/', ver: '2026-11-12' },

  { id: 'kounyu-kanban', icon: '🧾', name: '購入かんばん便別集計',
    desc: '購入かんばんのQRを便ごとに読み、品番ごとの枚数をA4のExcelにしてドライブ保存・メール送信',
    names: { id: 'Rekap Kanban Pembelian per Pengiriman', tl: 'Purchase Kanban bawat Biyahe', en: 'Purchase Kanban by Delivery' },
    file: BASE + 'FTS-kounyu-kanban-furidashi/', ver: '2026-12-15b' },


  { id: 'hayami', icon: '📊', name: '早見表（eかんばん・EDI受注数の統合）',
    desc: 'eかんばん・EDIの受注数をひとつに',
    file: 'tools/hayamihyo.html', ver: '2026-12-09' },

  { id: 'sekisai', icon: '🚛', name: '積載効率プランナー',
    desc: '便別の積載を算出してExcel出力',
    file: 'tools/sekisai-planner.html', ver: '2026-11-06-2' },

  { id: 'sango', icon: '🏭', name: '三五在庫管理',
    desc: '在庫管理表・内示PDF・受注CSVから在庫と素材発注を算出（ドライブで2台のPCが同じデータ）',
    file: BASE + 'sango-zaiko/', ver: '2026-11-26.8' },

  /* FTS広田 在庫管理（2026-12-22・ストア） */
  { id: 'fts-hirota-zaiko', icon: '🏷️', name: 'FTS広田 在庫管理',
    desc: 'FTS広田（協豊製作所）の在庫を入力・閲覧',
    names: { id: 'Stok FTS Hirota', tl: 'Stock ng FTS Hirota', en: 'FTS Hirota Stock' },
    file: 'tools/fts-hirota-zaiko.html', ver: '2026-12-24' },

  /* FTS本社 在庫管理（2026-12-23・ストア。広田とは別のツール・別のデータ） */
  { id: 'fts-honsha-zaiko', icon: '🏷️', name: 'FTS本社 在庫管理',
    desc: 'FTS本社工場の在庫・振出し・目詰まり調査',
    names: { id: 'Stok FTS Honsha', tl: 'Stock ng FTS Honsha', en: 'FTS Honsha Stock' },
    file: 'tools/fts-honsha-zaiko.html', ver: '2026-12-23e' },

  { id: 'furidashi', icon: '🧾', name: '購入かんばん振出しチェック',
    desc: '振出し表と読取データを照合',
    file: 'tools/furidashi-check.html', ver: '2026-11-03' },

  { id: 'kakeoki', icon: '🗂️', name: '掛け置き管理ツール',
    desc: '内示取込・リミット表作成',
    file: BASE + 'naiji-kanri-tools/', ver: '2026-11-17' },

  { id: 'seisan', icon: '⏱️', name: '生産管理しくみ',
    desc: '段取り・掛け・検査の進み具合とタイムリミット表',
    file: BASE + 'seisankanri-kakeoki-/', ver: '2026-11-17c' },

  { id: 'dasshi', icon: '🧪', name: '脱脂内示データ抽出',
    desc: '内示CSVと脱脂ひな形を照合してExcel出力',
    file: BASE + 'dasshi-naiji-HONDA-/',
    verUrl: BASE + 'dasshi-naiji-HONDA-/%E8%84%B1%E8%84%82%E5%86%85%E7%A4%BA%E3%83%87%E3%83%BC%E3%82%BF%E6%8A%BD%E5%87%BA.html',
    ver: '2026-11-17' },

  /* 不具合集計（2026-12-15）：別リポジトリ overbridge038-lnk/fuguai-shukei。ver はファイルの先頭から約67KBにあるので verBytes で読む範囲を広げる */
  { id: 'fuguai', icon: '📊', name: '不具合集計ダッシュボード',
    desc: '不具合の件数を集計してグラフで見える化',
    names: { id: 'Dasbor Rekap Cacat', tl: 'Dashboard ng Depekto', en: 'Defect Dashboard' },
    file: BASE + 'fuguai-shukei/', ver: '2026-12-09b', verBytes: 200000 },

  /* 新規受注状況（2026-12-22）：別リポジトリ overbridge038-lnk/sinki-jyutyuu-kanri */
  { id: 'sinki-jyutyuu', icon: '🆕', name: '新規受注状況',
    desc: '車型・客先・品番ごとの新規受注の状況と写真を共有',
    names: { id: 'Status Order Baru', tl: 'Status ng Bagong Order', en: 'New Order Status' },
    file: BASE + 'sinki-jyutyuu-kanri/', ver: '2026-12-22p' },

  { id: 'uriage', icon: '💴', name: '売上・仕入照合',
    desc: '売上伝票と仕入明細を照合してOK/NG判定',
    file: 'tools/uriage-shiire.html', ver: '2026-11-17' },

  { id: 'mitsumori', icon: '🧾', name: '見積単価 反映ツール',
    desc: '過去の見積書から品番ごとの単価を探して、見積もり提出書に入れる',
    file: 'tools/mitsumori-tanka.html', ver: '2026-11-17' },

  { id: 'naiji', icon: '📅', name: 'ユニクレア 出荷内示 月度表',
    desc: '出荷ファイルの注文数を月度表に入れ、前回から変わった日を赤字で知らせる',
    file: 'tools/shukka-naiji.html', ver: '2026-11-18' },

  { id: 'shikyu-naiji', icon: '🚚', name: 'ユニクレア 支給内示 月度表',
    desc: '支給ファイルの支給数を月度表に入れ、変わった日を赤字・台数も照合',
    file: 'tools/shikyu-naiji.html', ver: '2026-11-18' },

  { id: 'shukka-houkoku', icon: '📝', name: '高木製作所 出荷数報告書 作成',
    desc: '発注データ（CSV／PDF）から出荷数報告書を作って印刷。両方入れると突き合わせ',
    file: 'tools/shukka-houkoku.html', ver: '2026-11-17b' },

  { id: 'tsumitsuke', icon: '🧱', name: '早見表→積み付け表変換',
    names: { id: 'Konversi Tabel Cepat → Tabel Muat', tl: 'Hayami → Tsumitsuke Conversion', en: 'Quick Table → Loading Table' },
    desc: 'タイムライン早見表から便ごとの積み付け表を作って印刷',
    file: 'tools/tsumitsuke.html', ver: '2026-12-11e' },

  { id: 'ticket-shogo', icon: '🎫', name: 'オーダーチケット照合',
    desc: 'チケットのQRを読んで○をつけ、全部そろったか便ごとに確認。読んだ瞬間に「何便・何時発」を作業者へ表示',
    names: { id: 'Pencocokan Tiket Order', tl: 'Pagtutugma ng Order Ticket', en: 'Order Ticket Check' },
    file: 'tools/ticket-shogo.html', ver: '2026-12-23' },

  { id: 'shogo-matome', icon: '🧮', name: '照合結果まとめ',
    desc: '誤品照合・ハンディの照合をドライブから自動で読み、日付・時間を選んで未処置NGを見つける',
    file: BASE + 'shogo-matome/', ver: '2026-11-18' },

  { id: 'shukka-more-auto', icon: '⏰', name: '出荷漏れ自動照合',
    desc: '受注データと照合記録を決めた時刻に自動で照合して残す',
    file: BASE + 'shukka-more-auto/', ver: '2026-11-23' },

  { id: 'shukka-more-view', icon: '👀', name: '出荷漏れ照合（閲覧用）',
    desc: '照合PCの最新の照合結果を表で見る（60秒ごとに読み直し。⚙ で接続を設定）',
    names: { id: 'Cek Kebocoran (Lihat)', tl: 'Shipping Miss Check (View)', en: 'Shipping Miss Check (View)' },
    file: BASE + 'shukka-more-view/', ver: '2026-11-18b' },

  { id: 'rinkan-yama', icon: '📚', name: '臨かん かんばん山積み',
    desc: '臨かんだけを品番・日付ごとにかんばん枚数で山積みしてExcel出力',
    file: 'tools/rinkan-yamazumi.html', ver: '2026-11-17' },

  { id: 'kanri-sheet', icon: '🗒️', name: '管理シート作成ツール（協豊・FTS広田・三五・協豊塗装数算出・翌週出荷チェック）',
    desc: '内示から週ごとの管理シートと塗装管理表を作る。協豊の塗装数算出・振出し指示表、翌週出荷チェック（土曜補充ストップ）も',
    file: 'tools/kanri-sheet.html', ver: '2026-12-18c' },

  /* 事務作業の手引き（2026-12-24・ユーザー依頼：出荷場の、現場工務②フォルダーの下に単独で置く。folders には入れない） */
  { id: 'tebiki', icon: '📖', name: '事務作業の手引き',
    desc: '毎日の流れ・月末の管理シート作成と保存・夜勤の出荷漏れチェック。日本語・英語・インドネシア語、A4で印刷',
    names: { id: 'Panduan Kerja Kantor', tl: 'Gabay sa Trabaho sa Opisina', en: 'Office Work Guide' },
    file: 'tools/tebiki.html', ver: '2026-12-24l' },

  { id: 'dasshi-layout', icon: '🧱', name: '脱脂レイアウト図',
    desc: '脱脂エリアの配置図。ドラッグ＆ドロップで配置を変え、作業者が動く様子を見る',
    names: { id: 'Tata Letak Degreasing', tl: 'Layout ng Degreasing', en: 'Degreasing Layout' },
    file: BASE + 'dasshi-layout/', ver: '2026-11-30' },

  { id: 'shukkaba-layout', icon: '🏗️', name: '出荷場建屋レイアウト図',
    desc: '出荷場建屋の配置図。ドラッグ＆ドロップで配置を変え、スタッフ・リフト・トラックが動く様子を見る',
    names: { id: 'Tata Letak Gedung Pengiriman', tl: 'Layout ng Gusali ng Pagpapadala', en: 'Shipping Building Layout' },
    file: BASE + 'shukkaba-layout/', ver: '2026-11-30b' }
];
