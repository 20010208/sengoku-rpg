// ドット絵スプライトデータ & レンダリング
// グリッド: 12列 x 16行、各セル = pixelSize px

const SPRITES = {
  COLORS: {
    k: '#111111', // 黒
    s: '#f5c48a', // 肌
    e: '#2a1500', // 目
    g: '#d4a000', // 金
    r: '#cc2200', // 赤
    y: '#e8c000', // 黄
    b: '#1a4a8a', // 青
    m: '#cc7744', // 口
    G: '#555555', // 灰
    L: '#aaaaaa', // 薄灰
    '.': null,
  },

  maps: {
    // 織田信長: 黒金兜、赤甲冑
    nobunaga: [
      '....kkkk....',
      '...kkkkkk...',
      '..kkgkkgkk..',
      '..ksssssskk.',
      '..kse..esk..',
      '..ksssssskk.',
      '..ksskkssk..',
      '...kssssk...',
      '.kkrrrrrrkk.',
      '.krrrrrrrk..',
      '.krrrrrrrk..',
      '..krr..rrk..',
      '..krk..krk..',
      '..krk..krk..',
      '..kkk..kkk..',
      '............',
    ],

    // 豊臣秀吉: 黄金の笠、明るい笑顔
    hideyoshi: [
      '....yyyy....',
      '...yyyyyy...',
      '..kkyyyykk..',
      '..ksssssskk.',
      '..kse..esk..',
      '..ksssssskk.',
      '..ks.mm.sk..',
      '...kssssk...',
      '.kkyyyyyykk.',
      '.kyyyyyyyk..',
      '.kyyyyyyyk..',
      '..kyy..yyk..',
      '..kyk..kyk..',
      '..kyk..kyk..',
      '..kkk..kkk..',
      '............',
    ],

    // 徳川家康: 黒青兜、青甲冑、無口な表情
    ieyasu: [
      '....kkkk....',
      '...kkkkkk...',
      '..kkbkkbkk..',
      '..ksssssskk.',
      '..kse..esk..',
      '..ksssssskk.',
      '..kskkkksk..',
      '...kssssk...',
      '.kkbbbbbbkk.',
      '.kbbbbbbbbk.',
      '.kbbbbbbbbk.',
      '..kbb..bbk..',
      '..kbk..kbk..',
      '..kbk..kbk..',
      '..kkk..kkk..',
      '............',
    ],

    // 足軽・雑魚兵: 灰色の簡素な甲冑
    soldier: [
      '....kkkk....',
      '...kLLLLk...',
      '..kkLLLLkk..',
      '..ksssssskk.',
      '..kse..esk..',
      '..ksssssskk.',
      '..ksk..ksk..',
      '...kssssk...',
      '.kkGGGGGGkk.',
      '.kGGGGGGGGk.',
      '.kGGGGGGGGk.',
      '..kGG..GGk..',
      '..kGk..kGk..',
      '..kGk..kGk..',
      '..kkk..kkk..',
      '............',
    ],

    // ボス武将: 幅広の黒赤兜、赤甲冑
    boss: [
      '...kkkkkk...',
      '..kkkkkkkk..',
      '..krkkkrkk..',
      '..ksssssskk.',
      '..kseeeesk..',
      '..ksssssskk.',
      '..kskkkksk..',
      '...kssssk...',
      '.kkrrrrrrkk.',
      '.krrrrrrrk..',
      '.krrrrrrrk..',
      '..krr..rrk..',
      '..krk..krk..',
      '..krk..krk..',
      '..kkk..kkk..',
      '............',
    ],
  },

  render(name, pixelSize = 6) {
    const rows = this.maps[name];
    if (!rows) return '';
    const cols = 12;
    const w = cols * pixelSize;
    const h = rows.length * pixelSize;
    let rects = '';
    rows.forEach((row, ry) => {
      for (let cx = 0; cx < Math.min(row.length, cols); cx++) {
        const ch = row[cx];
        if (ch === '.') continue;
        const color = this.COLORS[ch];
        if (!color) continue;
        rects += `<rect x="${cx * pixelSize}" y="${ry * pixelSize}" width="${pixelSize}" height="${pixelSize}" fill="${color}"/>`;
      }
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="image-rendering:pixelated;display:block">${rects}</svg>`;
  },

  svgHTML(name, pixelSize = 6) {
    return this.render(name, pixelSize) || '';
  },
};
