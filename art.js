// Small, deterministic landscape illustrations for the three overview tiles.
function landscape(canvas, i) {
  const c = canvas.getContext("2d"),
    w = 420,
    h = 140;
  canvas.width = w * 3;
  canvas.height = h * 3;
  c.scale(3, 3);
  let seed = 200 + i;
  function r() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const [sky, haze, sun, ...tones] = [
    [
      "#d7eafd",
      "#fff8eb",
      "#fff8de",
      "#a0c2e3",
      "#709acc",
      "#447cb1",
      "#265582",
      "#173e66",
    ],
    [
      "#ddf3e9",
      "#fff7d4",
      "#fffec4",
      "#b0d8bb",
      "#80b9a0",
      "#4b9a80",
      "#257760",
      "#105449",
    ],
    [
      "#ffe4cd",
      "#fff2cf",
      "#ffae51",
      "#f6bc7c",
      "#eb945e",
      "#dc7445",
      "#b85032",
      "#853c26",
    ],
  ][i];
  const grad = c.createLinearGradient(0, 0, 0, 120);
  grad.addColorStop(0, sky);
  grad.addColorStop(1, haze);
  c.fillStyle = grad;
  c.fillRect(0, 0, w, h);
  c.fillStyle = sun;
  c.beginPath();
  c.arc([263, 299, 308][i], [60, 55, 57][i], [18, 23, 26][i], 0, Math.PI * 2);
  c.fill();
  function polygon(points, color) {
    c.fillStyle = color;
    c.beginPath();
    points.forEach(([x, y]) => c.lineTo(x, y));
    c.closePath();
    c.fill();
  }
  function tree(x, y, size, color) {
    const side = (dir) =>
      Array.from({ length: 30 }, (_, j) => {
        let k = j / 29;
        return [
          x +
            dir *
              (0.055 + k * 0.115) *
              size *
              (j % 3 == 0 ? 1 : 0.4) *
              (0.6 + r() * 0.5),
          y - size * (1 - 0.87 * k) + r() * 0.03 * size,
        ];
      });
    polygon(
      [
        [x, y - size * 1.14],
        ...side(1),
        [x + 0.015 * size, y],
        [x - 0.015 * size, y],
        ...side(-1).reverse(),
      ],
      color,
    );
  }
  const paths = [
    [
      [0, 122],
      [132, 96],
      [210, 61],
      [242, 81],
      [284, 50],
      [300, 58],
      [342, 19],
      [371, 48],
      [394, 36],
      [420, 56],
    ],
    [
      [0, 122],
      [145, 95],
      [205, 68],
      [254, 82],
      [285, 79],
      [332, 58],
      [356, 66],
      [401, 39],
      [420, 47],
    ],
    [
      [0, 120],
      [163, 88],
      [195, 73],
      [225, 81],
      [257, 68],
      [311, 85],
      [351, 57],
      [373, 58],
      [418, 33],
      [421, 34],
    ],
  ];
  function ridge(points, col, amp, wood = 0) {
    let p = [];
    for (let j = 1; j < points.length; j++) {
      const [a, b] = points[j - 1],
        [d, e] = points[j];
      for (let x = a; x < d; x++) {
        let y =
          b +
          ((x - a) * (e - b)) / (d - a) +
          amp * (0.6 * r() + Math.sin(x * 0.42) * 0.35 + Math.sin(0.15 * x));
        p.push([x, y]);
        if (wood && r() < 0.6) tree(x, y + 2, (0.25 + r() * 0.75) * wood, col);
      }
    }
    polygon([...p, [420, 141], [0, 141]], col);
  }
  ridge(paths[i], tones[0], 1.8);
  if (i === 0) {
    polygon(
      [
        [238, 90],
        [284, 51],
        [272, 74],
        [284, 69],
        [274, 87],
        [342, 19],
        [318, 60],
        [301, 73],
        [295, 84],
        [248, 99],
      ],
      tones[1],
    );
    polygon(
      [
        [343, 19],
        [371, 49],
        [382, 56],
        [390, 81],
        [370, 79],
        [357, 45],
        [349, 43],
      ],
      tones[1],
    );
    polygon(
      [
        [308, 52],
        [342, 18],
        [364, 42],
        [349, 34],
        [350, 41],
        [341, 29],
        [335, 44],
        [332, 36],
      ],
      "#f7fcff",
    );
    polygon(
      [
        [265, 67],
        [284, 49],
        [298, 58],
        [288, 56],
        [280, 63],
        [282, 56],
      ],
      "#eff7ff",
    );
  } else
    ridge(
      [
        [0, 123],
        [140, 90],
        [213, 88],
        [263, 99],
        [344, 80],
        [377, 64],
        [420, 60],
      ],
      tones[1],
      1.1,
      3,
    );
  ridge(
    [
      [0, 138],
      [150, 95],
      [196, 85],
      [257, 93],
      [303, 99],
      [350, 81],
      [420, 69],
    ],
    tones[2],
    1,
    5,
  );
  ridge(
    [
      [0, 143],
      [144, 113],
      [210, 110],
      [247, 115],
      [285, 107],
      [351, 99],
      [420, 75],
    ],
    tones[3],
    1,
    i === 2 ? 3 : 9,
  );
  ridge(
    [
      [0, 149],
      [208, 144],
      [248, 132],
      [289, 130],
      [365, 110],
      [420, 93],
    ],
    tones[4],
    1,
    6,
  );
  if (i !== 2) {
    for (let x = 305; x <= 424; x += 3 + r() * 4)
      tree(
        x,
        133 - (x - 305) * 0.28,
        (8 + (x - 295) * r() * 0.34) * (i == 1 ? 1.55 : 1),
        tones[4],
      );
  } else {
    for (const x of [357, 376, 386, 400, 414]) {
      c.fillStyle = tones[4];
      c.beginPath();
      c.ellipse(x, 125 - (x - 340) * 0.4, 3 + r() * 3, 14 + r() * 15, 0, 0, 7);
      c.fill();
    }
  }
  for (let j = 0; j < 4; j++) {
    const x = (i === 0 ? 194 : 230) + r() * 42,
      y = 28 + r() * 23,
      s = 2 + r() * 3;
    c.strokeStyle = tones[4];
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(x - s, y - 2);
    c.quadraticCurveTo(x - 1, y - 2, x, y);
    c.quadraticCurveTo(x + 2, y - 3, x + s, y - 2);
    c.stroke();
  }
  let f = c.createLinearGradient(66, 0, 267, 0);
  f.addColorStop(0, sky);
  f.addColorStop(0.37, sky + "e0");
  f.addColorStop(1, sky + "00");
  c.fillStyle = f;
  c.fillRect(0, 0, w, h);
  const pixels = c.getImageData(0, 0, w * 3, h * 3);
  for (let k = 0; k < pixels.data.length; k += 4) {
    let z = (r() - 0.5) * 18;
    for (let n = 0; n < 3; n++) pixels.data[k + n] += z;
  }
  c.putImageData(pixels, 0, 0);
}
