const KITCHEN_ROOT = "./public/assets/kitchen/";

export const KITCHEN_BACKGROUNDS = {
  emptyPan: `${KITCHEN_ROOT}main-background/empty-pan.png`,
  butterPan: `${KITCHEN_ROOT}main-background/butter-pan.png`,
  onionPan: `${KITCHEN_ROOT}main-background/onion-pan.png`,
  tomatoGingerPan: `${KITCHEN_ROOT}main-background/tanato+ginger.png`,
  gravyPan: `${KITCHEN_ROOT}main-background/water+spices+cream+kaju.png`,
  paneerPan: `${KITCHEN_ROOT}main-background/paneer-pan.png`,
  methiPan: `${KITCHEN_ROOT}main-background/methi-pan.png`,
};

// Head anchor coordinates (percent of 16:9 stage) for Atharv's faceless figure in main-background/*.png
export const ATHARV_HEAD_ANCHORS = {
  emptyPan: { left: 28.4, top: 34.8, width: 7.4 },
  butterPan: { left: 31.3, top: 31.2, width: 7.4 },
  onionPan: { left: 31.3, top: 31.2, width: 7.4 },
  tomatoGingerPan: { left: 31.3, top: 31.2, width: 7.4 },
  gravyPan: { left: 31.3, top: 31.2, width: 7.4 },
  paneerPan: { left: 31.3, top: 31.2, width: 7.4 },
  methiPan: { left: 31.3, top: 31.2, width: 7.4 },
};

// Interactive hotspot coordinates (percent of 16:9 stage) matching the actual background artwork
export const BACKGROUND_DRAG_SOURCES = {
  // Scene 02 (empty-pan.png right-side INGREDIENTS card, top-left slot: Butter & Ghee)
  butter: { left: "76.2%", top: "30.8%", width: "9.8%", height: "14.2%", label: "DRAG BUTTER" },
  // Scene 03 (cutting-board/empty.png left bowls/tray)
  onion: { left: "5.5%", top: "15.5%", width: "11%", height: "19%", label: "DRAG ONIONS" },
  tomato: { left: "0.5%", top: "37%", width: "8.5%", height: "15%", label: "DRAG TOMATO" },
  "ginger-garlic": { left: "0.5%", top: "48%", width: "9.5%", height: "18%", label: "DRAG GINGER" },
  paneer: { left: "5.5%", top: "68%", width: "11%", height: "19%", label: "DRAG PANEER" },
  // Scene 04 (blender/empty-blender.png left tomato bowl)
  blenderTomato: { left: "12.5%", top: "50%", width: "17%", height: "22%", label: "DRAG TOMATOES" },
  // Scene 06 (main-background/*-pan.png right-side 3x3 INGREDIENTS grid)
  tomatoGinger: { left: "72.8%", top: "64.8%", width: "8.2%", height: "12.5%", label: "DRAG PUREE" },
  spicesCream: { left: "82.2%", top: "64.8%", width: "8.2%", height: "12.5%", label: "DRAG SPICES" },
  finalPaneer: { left: "82.2%", top: "79.2%", width: "8.2%", height: "12.5%", label: "DRAG PANEER" },
  finalMethi: { left: "91.2%", top: "79.2%", width: "8.2%", height: "12.5%", label: "DRAG METHI" },
};

// Scene 05: Direct hotspots on the circular spice box (spice-try-main.png)
export const SPICE_BOX_HOTSPOTS = {
  haldi: { left: "15.8%", top: "26.5%", width: "9.5%", height: "15%" },
  chilly: { left: "25.4%", top: "22.5%", width: "9.5%", height: "15%" },
  "garam-masala": { left: "34.6%", top: "26.5%", width: "9.5%", height: "15%" },
  cardamom: { left: "40.2%", top: "40.0%", width: "9.5%", height: "15%" },
  cloves: { left: "39.8%", top: "55.2%", width: "9.5%", height: "15%" },
  methi: { left: "10.6%", top: "40.5%", width: "9.5%", height: "15%" },
  cinnamon: { left: "23.5%", top: "47.5%", width: "9.5%", height: "13%" },
};

// Scene 05: 7 bowl slots on the right-hand wooden tray
export const SPICE_TRAY_SLOTS = [
  { left: "62.4%", top: "45.0%" },
  { left: "71.5%", top: "45.0%" },
  { left: "80.6%", top: "45.0%" },
  { left: "58.6%", top: "55.8%" },
  { left: "84.4%", top: "55.8%" },
  { left: "62.4%", top: "66.2%" },
  { left: "71.5%", top: "66.2%" },
];

export const FACE_EXPRESSIONS = {
  normal: `${KITCHEN_ROOT}face-expression/normal.png`,
  happy: `${KITCHEN_ROOT}face-expression/happy.png`,
  whink: `${KITCHEN_ROOT}face-expression/whink.png`,
  shocked: `${KITCHEN_ROOT}face-expression/shocked.png`,
  angery: `${KITCHEN_ROOT}face-expression/angery.png`,
  delicous: `${KITCHEN_ROOT}face-expression/delicous.png`,
};

export const INGREDIENTS = {
  butter: `${KITCHEN_ROOT}ingrident/butter.png`,
  onion: `${KITCHEN_ROOT}ingrident/onion.png`,
  choppedOnion: `${KITCHEN_ROOT}ingrident/chopped-onion.png`,
  tomato: `${KITCHEN_ROOT}ingrident/tamato.png`,
  tomatoGrinded: `${KITCHEN_ROOT}ingrident/tamato-grinded.png`,
  gingerGarlic: `${KITCHEN_ROOT}ingrident/ginger+garlic.png`,
  gingerGarlicPaste: `${KITCHEN_ROOT}ingrident/garlic-ginger-peast.png`,
  paneer: `${KITCHEN_ROOT}ingrident/paneer.png`,
  cutPaneer: `${KITCHEN_ROOT}ingrident/cutted-paneer.png`,
  cream: `${KITCHEN_ROOT}ingrident/cream.png`,
  kaju: `${KITCHEN_ROOT}ingrident/kaju.png`,
  methi: `${KITCHEN_ROOT}ingrident/mathi.png`,
  mixedSpices: `${KITCHEN_ROOT}ingrident/mixed-spices.png`,
};

export const CUTTING_BOARD_STEPS = [
  {
    id: "onion",
    label: "Onions",
    emptyBoard: `${KITCHEN_ROOT}cutting-board/empty.png`,
    uncutItem: INGREDIENTS.onion,
    boardUncut: `${KITCHEN_ROOT}cutting-board/onion.png`,
    boardCut: `${KITCHEN_ROOT}cutting-board/chopped-onion.png`,
    preparedIcon: INGREDIENTS.choppedOnion,
  },
  {
    id: "tomato",
    label: "Tomatoes",
    emptyBoard: `${KITCHEN_ROOT}cutting-board/empty.png`,
    uncutItem: INGREDIENTS.tomato,
    boardUncut: `${KITCHEN_ROOT}cutting-board/tamto.png`,
    boardCut: `${KITCHEN_ROOT}cutting-board/chopped-tamto.png`,
    preparedIcon: INGREDIENTS.tomato,
  },
  {
    id: "ginger-garlic",
    label: "Ginger & Garlic",
    emptyBoard: `${KITCHEN_ROOT}cutting-board/empty.png`,
    uncutItem: INGREDIENTS.gingerGarlic,
    boardUncut: `${KITCHEN_ROOT}cutting-board/ginger.png`,
    boardCut: `${KITCHEN_ROOT}cutting-board/chopped-ginger.png`,
    preparedIcon: INGREDIENTS.gingerGarlicPaste,
  },
  {
    id: "paneer",
    label: "Paneer",
    emptyBoard: `${KITCHEN_ROOT}cutting-board/empty.png`,
    uncutItem: INGREDIENTS.paneer,
    boardUncut: `${KITCHEN_ROOT}cutting-board/paneer.png`,
    boardCut: `${KITCHEN_ROOT}cutting-board/chopped-paneer.png`,
    preparedIcon: INGREDIENTS.cutPaneer,
  },
];

export const BLENDER_ASSETS = {
  empty: `${KITCHEN_ROOT}blender/empty-blender.png`,
  withTomatoes: `${KITCHEN_ROOT}blender/tanato-blender.png`,
  puree: INGREDIENTS.tomatoGrinded,
};

export const SPICE_TRAY_MAIN = `${KITCHEN_ROOT}spice-tray/spice-try-main.png`;

export const SPICE_ITEMS = [
  { id: "haldi", label: "Turmeric (Haldi)", icon: `${KITCHEN_ROOT}spice-tray/haldi.png`, required: true },
  { id: "chilly", label: "Red Chilli", icon: `${KITCHEN_ROOT}spice-tray/chilly-powder.png`, required: true },
  { id: "garam-masala", label: "Garam Masala", icon: `${KITCHEN_ROOT}spice-tray/garam-masala.png`, required: true },
  { id: "cardamom", label: "Green Cardamom", icon: `${KITCHEN_ROOT}spice-tray/green-cardmom.png`, required: true },
  { id: "cinnamon", label: "Cinnamon", icon: `${KITCHEN_ROOT}spice-tray/cinnamon_sticks.png`, required: true },
  { id: "methi", label: "Kasuri Methi", icon: `${KITCHEN_ROOT}spice-tray/methi.png`, required: true },
  { id: "cloves", label: "Whole Cloves (Too Strong!)", icon: `${KITCHEN_ROOT}spice-tray/long.png`, required: false },
];

export function getAllKitchenAssetUrls() {
  return [
    ...Object.values(KITCHEN_BACKGROUNDS),
    ...Object.values(FACE_EXPRESSIONS),
    ...Object.values(INGREDIENTS),
    `${KITCHEN_ROOT}cutting-board/empty.png`,
    ...CUTTING_BOARD_STEPS.flatMap((s) => [s.boardUncut, s.boardCut]),
    BLENDER_ASSETS.empty,
    BLENDER_ASSETS.withTomatoes,
    SPICE_TRAY_MAIN,
    ...SPICE_ITEMS.map((s) => s.icon),
  ];
}
