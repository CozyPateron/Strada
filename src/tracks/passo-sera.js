// Passo Sera — the original 24 km route from Lago di Sera to Punta Stella.
// Every route-dependent number the engine builds from lives in this file.
export default {
  id: 'passo-sera',
  name: 'Passo Sera',
  startName: 'Lago di Sera',
  finishName: 'Punta Stella',
  savePrefix: 'strada-passo-sera',
  length: 24000,
  stage: 4000,
  tablePad: 1600,
  waterLevel: -7,
  sections: [
    {name:'Lago di Sera',label:'Lakeside',start:0},
    {name:'Bosco Verde',label:'Old forest',start:4000},
    {name:'San Luca',label:'The villages',start:8000},
    {name:'Val di Rocca',label:'Upper valley',start:12000},
    {name:'Passo delle Aquile',label:'Mountain pass',start:16000},
    {name:'Costa d’Oro',label:'Sunset coast',start:20000}
  ],
  tunnels: [[1472,1648],[5352,5512],[7112,7352],[10400,10560],[12912,13128],[14800,14944],[16312,16720],[19040,19144],[21136,21336],[22960,23152]],
  bridges: [[712,1032],[2896,3128],[5896,6080],[8936,9312],[11304,11576],[14104,14456],[17832,18144],[19712,19928],[20600,20976],[22520,22704],[23592,23792]],
  towns: [[2096,2392],[3248,3520],[7792,8544],[9632,9920],[10720,11112],[12128,12400],[15304,15648],[18640,18840],[21456,21920],[23232,23472]],
  creeks: [[3720,4676],[4968,5264]],
  forests: [[185,593],[1100,1440],[1730,1920],[2512,2776],[3696,5312],[5528,5856],[6224,7056],[7384,7624],[9440,9592],[11592,11960],[12600,12880],[13296,13904],[15016,15208],[15920,16200],[18360,18592],[19360,19648],[22064,22416]],
  // Longitudinal elevation spline [distance, metres].
  elevation: [
    [-1700,48],[-200,68],[0,62],[181,55],[530,61],[1130,85],[1600,67],[2270,34],[2690,25],[2970,39],[3500,20],[4040,38],
    [4700,71],[4960,68],[5540,95],[5910,121],[6400,99],[6760,103],[7350,57],[7800,26],[8400,11],[8750,24],[9170,29],[9610,18],[10106,36],[10740,62],[11060,65],[11450,88],[11720,79],[12410,117],
    [13190,174],[13600,185],[14180,217],[14600,198],[15500,267],[15940,289],[16380,322],[16700,338],[17440,354],[18000,326],[18300,301],[18880,278],[19400,242],[19770,214],[20100,222],[20600,184],[21030,163],[21440,135],[22040,119],[22540,83],[23010,75],[23400,47],[23870,58],[24180,65],[25700,72]
  ],
  // Fixed heading spline [distance, radians] before the procedural bends start.
  heading: [[-1700,0],[-440,-.16],[-189,.31],[-76,-.028],[-12,-.009],[5,.007],[73,.395],[105,.48],[190,-.281],[235,-.336],[317,.385],[376,.416],[468,-.174],[552,-.465],[661,.199],[721,.192],[851,-.354],[999,-.196]],
  // Deterministic bend generator: seeded wander, then per-section scale.
  road: {
    seed: 0xd66e21,
    start: {d: 999, heading: -.196},
    twist: [.9,.93,.84,1.04,1.16,.90],
    spanScale: [118,107,132,100,86,111],
    spanBase: 74,
    spanSpread: 125,
    straight: {chance: .21, length: 28, spread: 26, settle: .945},
    wander: {chance: .73, keep: .48, spread: .51, turn: .15, turnSpread: .57},
    bank: {look: 15, gain: -.114, limit: .065}
  },
  // Gentle vertical waves [amplitude, frequency, phase] in metres.
  undulation: [[1.55,.019,.16],[.8,.0083,.51],[.117,.047,0]],
  // Loose shoulder material on the high pass: distance where it starts,
  // where the line settles and starts ending, and where it is gone.
  drift: {from: 16732, settleFrom: 16926, settleTo: 17980, to: 18344},
  // Carved creek channel on the uphill verge.
  creekCut: {from: 3686, to: 5296, reach: 21},
  // Rain, cloud and drying fronts [start, full, starts fading, gone, strength].
  climate: {
    rain: [
      [4440,4690,4970,5310,.867],
      [5760,6010,6510,6900,.56],
      [12370,12910,13725,14310,1],
      [18510,18780,19150,19660,.39]
    ],
    cover: [
      [4110,4700,5150,5790,.912],
      [5530,5950,6570,7380,.665],
      [11580,12870,13750,14920,.966],
      [18020,18610,19130,19890,.475]
    ],
    damp: [
      [7800,9250,11450,12520,.725],
      [14370,16600,17900,18670,.822]
    ]
  }
}
