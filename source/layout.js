window.YANJING={
  "title": "神笔绘燕京 / 美术第一天",
  "version": "day01-v1",
  "units": "metres",
  "coordinates": "Y up, +Z forward",
  "floorY": 0,
  "player": {
    "position": [
      0,
      1,
      0
    ],
    "height": 1.7,
    "radius": 0.3,
    "speed": 3.5
  },
  "bridgeWidth": 2,
  "mainPassage": 5,
  "cameras": [
    {
      "id": "CAM01_ENTRY",
      "position": [
        9,
        8,
        -18
      ],
      "target": [
        0,
        4,
        17
      ],
      "ortho": 25
    },
    {
      "id": "CAM02_COURT",
      "position": [
        19,
        18,
        6
      ],
      "target": [
        0,
        0.9,
        23.2
      ],
      "ortho": 24
    },
    {
      "id": "CAM03_BELL",
      "position": [
        23,
        23,
        18
      ],
      "target": [
        0,
        1.6,
        44
      ],
      "ortho": 32
    },
    {
      "id": "CAM00_OVERVIEW",
      "position": [
        44,
        60,
        -17
      ],
      "target": [
        0,
        0,
        28
      ],
      "ortho": 72
    }
  ],
  "colors": {
    "sand": "#F0CCB9",
    "wall": "#DF8B79",
    "stone": "#E6D6C5",
    "roof": "#658891",
    "ink": "#293747",
    "sky": "#83CFD1",
    "shadow": "#B77B89",
    "accent": "#D95756",
    "paper": "#FFF4DB",
    "wind": "#88B5AC",
    "ring": "#E4BD6B",
    "stop": "#8495B8",
    "floor": "#ECC3AD"
  },
  "objects": [
    {
      "id": "SC01_SpawnFloor",
      "type": "cube",
      "pos": [
        0,
        -0.3,
        1
      ],
      "size": [
        7,
        0.6,
        6
      ],
      "mat": "floor"
    },
    {
      "id": "SC01_ArrivalFloor",
      "type": "cube",
      "pos": [
        0,
        -0.3,
        10.5
      ],
      "size": [
        7,
        0.6,
        7
      ],
      "mat": "floor"
    },
    {
      "id": "P01_BRIDGE",
      "type": "cube",
      "pos": [
        0,
        -0.12,
        5.5
      ],
      "size": [
        2,
        0.24,
        3
      ],
      "mat": "paper",
      "bridge": true,
      "collider": true
    },
    {
      "id": "SC01_ParapetA_-1",
      "type": "cube",
      "pos": [
        -3.4,
        0.6,
        1
      ],
      "size": [
        0.25,
        1.2,
        6
      ],
      "mat": "wall"
    },
    {
      "id": "SC01_ParapetB_-1",
      "type": "cube",
      "pos": [
        -3.4,
        0.6,
        10.5
      ],
      "size": [
        0.25,
        1.2,
        7
      ],
      "mat": "wall"
    },
    {
      "id": "SC01_ParapetA_1",
      "type": "cube",
      "pos": [
        3.4,
        0.6,
        1
      ],
      "size": [
        0.25,
        1.2,
        6
      ],
      "mat": "wall"
    },
    {
      "id": "SC01_ParapetB_1",
      "type": "cube",
      "pos": [
        3.4,
        0.6,
        10.5
      ],
      "size": [
        0.25,
        1.2,
        7
      ],
      "mat": "wall"
    },
    {
      "id": "SC01_EntryFrame_L",
      "type": "cube",
      "pos": [
        -2.85,
        1.6,
        -1
      ],
      "size": [
        0.9,
        3.2,
        1
      ],
      "mat": "wall"
    },
    {
      "id": "SC01_EntryFrame_R",
      "type": "cube",
      "pos": [
        2.85,
        1.6,
        -1
      ],
      "size": [
        0.9,
        3.2,
        1
      ],
      "mat": "wall"
    },
    {
      "id": "SC01_EntryFrame_Lintel",
      "type": "cube",
      "pos": [
        0,
        3.3,
        -1
      ],
      "size": [
        6.6,
        0.6,
        1
      ],
      "mat": "wall"
    },
    {
      "id": "SC01_EntryFrame_Roof",
      "type": "roof",
      "pos": [
        0,
        3.65,
        -1
      ],
      "size": [
        7.4,
        0.85,
        2.4
      ],
      "mat": "roof"
    },
    {
      "id": "SC01_ExitFrame_L",
      "type": "cube",
      "pos": [
        -2.85,
        1.6,
        12.4
      ],
      "size": [
        0.9,
        3.2,
        1
      ],
      "mat": "wall"
    },
    {
      "id": "SC01_ExitFrame_R",
      "type": "cube",
      "pos": [
        2.85,
        1.6,
        12.4
      ],
      "size": [
        0.9,
        3.2,
        1
      ],
      "mat": "wall"
    },
    {
      "id": "SC01_ExitFrame_Lintel",
      "type": "cube",
      "pos": [
        0,
        3.3,
        12.4
      ],
      "size": [
        6.6,
        0.6,
        1
      ],
      "mat": "wall"
    },
    {
      "id": "SC01_ExitFrame_Roof",
      "type": "roof",
      "pos": [
        0,
        3.65,
        12.4
      ],
      "size": [
        7.4,
        0.85,
        2.4
      ],
      "mat": "roof"
    },
    {
      "id": "P01_Node_3.85",
      "type": "cylinder",
      "pos": [
        0,
        0.035,
        3.85
      ],
      "size": [
        0.24,
        0.07,
        0.24
      ],
      "mat": "accent",
      "node": true,
      "collider": false
    },
    {
      "id": "P01_Node_7.15",
      "type": "cylinder",
      "pos": [
        0,
        0.035,
        7.15
      ],
      "size": [
        0.24,
        0.07,
        0.24
      ],
      "mat": "accent",
      "node": true,
      "collider": false
    },
    {
      "id": "SC02_CourtyardFloor",
      "type": "cube",
      "pos": [
        0,
        -0.35,
        23
      ],
      "size": [
        20,
        0.7,
        18
      ],
      "mat": "floor"
    },
    {
      "id": "SC02_Wall_-10",
      "type": "cube",
      "pos": [
        -10,
        1.75,
        23
      ],
      "size": [
        0.5,
        3.5,
        18
      ],
      "mat": "wall"
    },
    {
      "id": "SC02_Wall_10",
      "type": "cube",
      "pos": [
        10,
        1.75,
        23
      ],
      "size": [
        0.5,
        3.5,
        18
      ],
      "mat": "wall"
    },
    {
      "id": "SC02_BackWallL",
      "type": "cube",
      "pos": [
        -6.35,
        1.7,
        31.5
      ],
      "size": [
        7.3,
        3.4,
        0.5
      ],
      "mat": "wall"
    },
    {
      "id": "SC02_BackWallR",
      "type": "cube",
      "pos": [
        6.35,
        1.7,
        31.5
      ],
      "size": [
        7.3,
        3.4,
        0.5
      ],
      "mat": "wall"
    },
    {
      "id": "SC02_ExitGate_L",
      "type": "cube",
      "pos": [
        -2.95,
        1.6,
        31.5
      ],
      "size": [
        0.9,
        3.2,
        1
      ],
      "mat": "wall"
    },
    {
      "id": "SC02_ExitGate_R",
      "type": "cube",
      "pos": [
        2.95,
        1.6,
        31.5
      ],
      "size": [
        0.9,
        3.2,
        1
      ],
      "mat": "wall"
    },
    {
      "id": "SC02_ExitGate_Lintel",
      "type": "cube",
      "pos": [
        0,
        3.3,
        31.5
      ],
      "size": [
        6.8,
        0.6,
        1
      ],
      "mat": "wall"
    },
    {
      "id": "SC02_ExitGate_Roof",
      "type": "roof",
      "pos": [
        0,
        3.65,
        31.5
      ],
      "size": [
        7.6,
        0.85,
        2.4
      ],
      "mat": "roof"
    },
    {
      "id": "GATE02_Door",
      "type": "cube",
      "pos": [
        0,
        1.45,
        31.5
      ],
      "size": [
        4.9,
        2.9,
        0.18
      ],
      "mat": "roof",
      "door": true
    },
    {
      "id": "WIND01_Base",
      "type": "cylinder",
      "pos": [
        -6,
        0.25,
        22
      ],
      "size": [
        1.1,
        0.5,
        1.1
      ],
      "mat": "stone"
    },
    {
      "id": "WIND01_Pole",
      "type": "cylinder",
      "pos": [
        -6,
        1.6,
        22
      ],
      "size": [
        0.12,
        2.8,
        0.12
      ],
      "mat": "ink"
    },
    {
      "id": "WIND01_Hub",
      "type": "sphere",
      "pos": [
        -6,
        2.8,
        22
      ],
      "size": [
        0.4,
        0.4,
        0.35
      ],
      "mat": "accent",
      "collider": false
    },
    {
      "id": "WIND01_Blade_0",
      "type": "cube",
      "pos": [
        -5.35,
        2.8,
        22
      ],
      "size": [
        0.9,
        0.25,
        0.1
      ],
      "mat": "paper",
      "rotation": [
        0,
        0,
        0
      ],
      "collider": false,
      "group": "WIND01"
    },
    {
      "id": "WIND01_Blade_1",
      "type": "cube",
      "pos": [
        -6,
        3.4499999999999997,
        22
      ],
      "size": [
        0.9,
        0.25,
        0.1
      ],
      "mat": "paper",
      "rotation": [
        0,
        0,
        90
      ],
      "collider": false,
      "group": "WIND01"
    },
    {
      "id": "WIND01_Blade_2",
      "type": "cube",
      "pos": [
        -6.65,
        2.8,
        22
      ],
      "size": [
        0.9,
        0.25,
        0.1
      ],
      "mat": "paper",
      "rotation": [
        0,
        0,
        180
      ],
      "collider": false,
      "group": "WIND01"
    },
    {
      "id": "WIND01_Blade_3",
      "type": "cube",
      "pos": [
        -6,
        2.15,
        22
      ],
      "size": [
        0.9,
        0.25,
        0.1
      ],
      "mat": "paper",
      "rotation": [
        0,
        0,
        270
      ],
      "collider": false,
      "group": "WIND01"
    },
    {
      "id": "FLAG01_Pole",
      "type": "cylinder",
      "pos": [
        -8,
        2,
        25
      ],
      "size": [
        0.08,
        4,
        0.08
      ],
      "mat": "ink"
    },
    {
      "id": "FLAG01_Cloth",
      "type": "cube",
      "pos": [
        -7.25,
        3.35,
        25
      ],
      "size": [
        1.5,
        0.65,
        0.06
      ],
      "mat": "paper",
      "collider": false
    },
    {
      "id": "SYM_WIND_SC02_Post",
      "type": "cube",
      "pos": [
        -4.9,
        1,
        20.6
      ],
      "size": [
        0.16,
        2,
        0.16
      ],
      "mat": "ink"
    },
    {
      "id": "SYM_WIND_SC02_Board",
      "type": "cube",
      "pos": [
        -4.9,
        2.1,
        20.6
      ],
      "size": [
        1.25,
        1,
        0.12
      ],
      "mat": "paper",
      "symbol": "wind",
      "collider": false
    },
    {
      "id": "BELL01_Frame_L",
      "type": "cube",
      "pos": [
        4.45,
        1.6,
        23
      ],
      "size": [
        0.9,
        3.2,
        1
      ],
      "mat": "wall"
    },
    {
      "id": "BELL01_Frame_R",
      "type": "cube",
      "pos": [
        7.55,
        1.6,
        23
      ],
      "size": [
        0.9,
        3.2,
        1
      ],
      "mat": "wall"
    },
    {
      "id": "BELL01_Frame_Lintel",
      "type": "cube",
      "pos": [
        6,
        3.3,
        23
      ],
      "size": [
        4,
        0.6,
        1
      ],
      "mat": "wall"
    },
    {
      "id": "BELL01_Frame_Roof",
      "type": "roof",
      "pos": [
        6,
        3.65,
        23
      ],
      "size": [
        4.800000000000001,
        0.85,
        2.4
      ],
      "mat": "roof"
    },
    {
      "id": "BELL01_Body",
      "type": "cylinder",
      "pos": [
        6,
        2.1,
        23
      ],
      "size": [
        0.7,
        1.4,
        0.7
      ],
      "mat": "ring",
      "bell": true
    },
    {
      "id": "BELL01_Lip",
      "type": "cylinder",
      "pos": [
        6,
        1.45,
        23
      ],
      "size": [
        0.83,
        0.14,
        0.83
      ],
      "mat": "ring"
    },
    {
      "id": "SYM_RING_SC02_Post",
      "type": "cube",
      "pos": [
        4.9,
        1,
        20.6
      ],
      "size": [
        0.16,
        2,
        0.16
      ],
      "mat": "ink"
    },
    {
      "id": "SYM_RING_SC02_Board",
      "type": "cube",
      "pos": [
        4.9,
        2.1,
        20.6
      ],
      "size": [
        1.25,
        1,
        0.12
      ],
      "mat": "paper",
      "symbol": "ring",
      "collider": false
    },
    {
      "id": "STOP01_Track",
      "type": "cube",
      "pos": [
        -3.3,
        0.025,
        28.3
      ],
      "size": [
        4.8,
        0.05,
        1
      ],
      "mat": "stone",
      "collider": false
    },
    {
      "id": "STOP01_Plinth",
      "type": "cube",
      "pos": [
        -1.1,
        0.2,
        28.3
      ],
      "size": [
        1,
        0.4,
        1.3
      ],
      "mat": "stop"
    },
    {
      "id": "CUB01_Body",
      "type": "cube",
      "pos": [
        -5.2,
        0.33,
        28.3
      ],
      "size": [
        0.4675,
        0.4675,
        0.66
      ],
      "mat": "stone",
      "group": "CUB01",
      "collider": false
    },
    {
      "id": "CUB01_Head",
      "type": "sphere",
      "pos": [
        -5.2,
        0.671,
        28.564
      ],
      "size": [
        0.385,
        0.385,
        0.385
      ],
      "mat": "stone",
      "group": "CUB01",
      "collider": false
    },
    {
      "id": "CUB01_Mane",
      "type": "sphere",
      "pos": [
        -5.2,
        0.6160000000000001,
        28.454
      ],
      "size": [
        0.49500000000000005,
        0.48400000000000004,
        0.37400000000000005
      ],
      "mat": "roof",
      "group": "CUB01",
      "collider": false
    },
    {
      "id": "CUB01_Leg_-0.28_-0.38",
      "type": "cube",
      "pos": [
        -5.354,
        0.11000000000000001,
        28.091
      ],
      "size": [
        0.14850000000000002,
        0.22000000000000003,
        0.18700000000000003
      ],
      "mat": "stone",
      "group": "CUB01",
      "collider": false
    },
    {
      "id": "CUB01_Leg_-0.28_0.38",
      "type": "cube",
      "pos": [
        -5.354,
        0.11000000000000001,
        28.509
      ],
      "size": [
        0.14850000000000002,
        0.22000000000000003,
        0.18700000000000003
      ],
      "mat": "stone",
      "group": "CUB01",
      "collider": false
    },
    {
      "id": "CUB01_Leg_0.28_-0.38",
      "type": "cube",
      "pos": [
        -5.046,
        0.11000000000000001,
        28.091
      ],
      "size": [
        0.14850000000000002,
        0.22000000000000003,
        0.18700000000000003
      ],
      "mat": "stone",
      "group": "CUB01",
      "collider": false
    },
    {
      "id": "CUB01_Leg_0.28_0.38",
      "type": "cube",
      "pos": [
        -5.046,
        0.11000000000000001,
        28.509
      ],
      "size": [
        0.14850000000000002,
        0.22000000000000003,
        0.18700000000000003
      ],
      "mat": "stone",
      "group": "CUB01",
      "collider": false
    },
    {
      "id": "CUB01_Nose",
      "type": "sphere",
      "pos": [
        -5.2,
        0.6160000000000001,
        28.762
      ],
      "size": [
        0.14300000000000002,
        0.099,
        0.099
      ],
      "mat": "ink",
      "group": "CUB01",
      "collider": false
    },
    {
      "id": "SYM_STOP_SC02_Post",
      "type": "cube",
      "pos": [
        -1.1,
        1,
        29.2
      ],
      "size": [
        0.16,
        2,
        0.16
      ],
      "mat": "ink"
    },
    {
      "id": "SYM_STOP_SC02_Board",
      "type": "cube",
      "pos": [
        -1.1,
        2.1,
        29.2
      ],
      "size": [
        1.25,
        1,
        0.12
      ],
      "mat": "paper",
      "symbol": "stop",
      "collider": false
    },
    {
      "id": "SC03_CourtFloor",
      "type": "cube",
      "pos": [
        0,
        -0.35,
        36.5
      ],
      "size": [
        26,
        0.7,
        10
      ],
      "mat": "floor"
    },
    {
      "id": "SC03_SideWall_-13",
      "type": "cube",
      "pos": [
        -13,
        1.2,
        36.5
      ],
      "size": [
        0.45,
        2.4,
        10
      ],
      "mat": "wall"
    },
    {
      "id": "SC03_SideWall_13",
      "type": "cube",
      "pos": [
        13,
        1.2,
        36.5
      ],
      "size": [
        0.45,
        2.4,
        10
      ],
      "mat": "wall"
    },
    {
      "id": "LION03_Body",
      "type": "cube",
      "pos": [
        0,
        0.63,
        36.5
      ],
      "size": [
        0.8925,
        0.8925,
        1.26
      ],
      "mat": "stone",
      "group": "LION03",
      "collider": false
    },
    {
      "id": "LION03_Head",
      "type": "sphere",
      "pos": [
        0,
        1.281,
        37.004
      ],
      "size": [
        0.735,
        0.735,
        0.735
      ],
      "mat": "stone",
      "group": "LION03",
      "collider": false
    },
    {
      "id": "LION03_Mane",
      "type": "sphere",
      "pos": [
        0,
        1.1760000000000002,
        36.794
      ],
      "size": [
        0.9450000000000001,
        0.924,
        0.7140000000000001
      ],
      "mat": "roof",
      "group": "LION03",
      "collider": false
    },
    {
      "id": "LION03_Leg_-0.28_-0.38",
      "type": "cube",
      "pos": [
        -0.29400000000000004,
        0.21000000000000002,
        36.101
      ],
      "size": [
        0.28350000000000003,
        0.42000000000000004,
        0.35700000000000004
      ],
      "mat": "stone",
      "group": "LION03",
      "collider": false
    },
    {
      "id": "LION03_Leg_-0.28_0.38",
      "type": "cube",
      "pos": [
        -0.29400000000000004,
        0.21000000000000002,
        36.899
      ],
      "size": [
        0.28350000000000003,
        0.42000000000000004,
        0.35700000000000004
      ],
      "mat": "stone",
      "group": "LION03",
      "collider": false
    },
    {
      "id": "LION03_Leg_0.28_-0.38",
      "type": "cube",
      "pos": [
        0.29400000000000004,
        0.21000000000000002,
        36.101
      ],
      "size": [
        0.28350000000000003,
        0.42000000000000004,
        0.35700000000000004
      ],
      "mat": "stone",
      "group": "LION03",
      "collider": false
    },
    {
      "id": "LION03_Leg_0.28_0.38",
      "type": "cube",
      "pos": [
        0.29400000000000004,
        0.21000000000000002,
        36.899
      ],
      "size": [
        0.28350000000000003,
        0.42000000000000004,
        0.35700000000000004
      ],
      "mat": "stone",
      "group": "LION03",
      "collider": false
    },
    {
      "id": "LION03_Nose",
      "type": "sphere",
      "pos": [
        0,
        1.1760000000000002,
        37.382
      ],
      "size": [
        0.273,
        0.189,
        0.189
      ],
      "mat": "ink",
      "group": "LION03",
      "collider": false
    },
    {
      "id": "SC03_StartPier_wind",
      "type": "cube",
      "pos": [
        -8,
        -0.25,
        40.8
      ],
      "size": [
        3.4,
        0.5,
        1.6
      ],
      "mat": "stone"
    },
    {
      "id": "SC03_EndPier_wind",
      "type": "cube",
      "pos": [
        -8,
        -0.3,
        46
      ],
      "size": [
        4.6,
        0.6,
        3.8
      ],
      "mat": "floor"
    },
    {
      "id": "P03_BRIDGE_wind",
      "type": "cube",
      "pos": [
        -8,
        -0.12,
        43
      ],
      "size": [
        2,
        0.24,
        2.8
      ],
      "mat": "paper",
      "bridge": true,
      "route": "wind"
    },
    {
      "id": "P03_Node_wind_41.6",
      "type": "cylinder",
      "pos": [
        -8,
        0.035,
        41.6
      ],
      "size": [
        0.24,
        0.07,
        0.24
      ],
      "mat": "accent",
      "node": true,
      "route": "wind",
      "collider": false
    },
    {
      "id": "P03_Node_wind_44.4",
      "type": "cylinder",
      "pos": [
        -8,
        0.035,
        44.4
      ],
      "size": [
        0.24,
        0.07,
        0.24
      ],
      "mat": "accent",
      "node": true,
      "route": "wind",
      "collider": false
    },
    {
      "id": "SYM_wind_SC03_Post",
      "type": "cube",
      "pos": [
        -6.45,
        1,
        40.4
      ],
      "size": [
        0.16,
        2,
        0.16
      ],
      "mat": "ink"
    },
    {
      "id": "SYM_wind_SC03_Board",
      "type": "cube",
      "pos": [
        -6.45,
        2.1,
        40.4
      ],
      "size": [
        1.25,
        1,
        0.12
      ],
      "mat": "paper",
      "symbol": "wind",
      "collider": false
    },
    {
      "id": "SC03_StartPier_ring",
      "type": "cube",
      "pos": [
        0,
        -0.25,
        40.8
      ],
      "size": [
        3.4,
        0.5,
        1.6
      ],
      "mat": "stone"
    },
    {
      "id": "SC03_EndPier_ring",
      "type": "cube",
      "pos": [
        0,
        -0.3,
        46
      ],
      "size": [
        4.6,
        0.6,
        3.8
      ],
      "mat": "floor"
    },
    {
      "id": "P03_BRIDGE_ring",
      "type": "cube",
      "pos": [
        0,
        -0.12,
        43
      ],
      "size": [
        2,
        0.24,
        2.8
      ],
      "mat": "paper",
      "bridge": true,
      "route": "ring"
    },
    {
      "id": "P03_Node_ring_41.6",
      "type": "cylinder",
      "pos": [
        0,
        0.035,
        41.6
      ],
      "size": [
        0.24,
        0.07,
        0.24
      ],
      "mat": "accent",
      "node": true,
      "route": "ring",
      "collider": false
    },
    {
      "id": "P03_Node_ring_44.4",
      "type": "cylinder",
      "pos": [
        0,
        0.035,
        44.4
      ],
      "size": [
        0.24,
        0.07,
        0.24
      ],
      "mat": "accent",
      "node": true,
      "route": "ring",
      "collider": false
    },
    {
      "id": "SYM_ring_SC03_Post",
      "type": "cube",
      "pos": [
        1.55,
        1,
        40.4
      ],
      "size": [
        0.16,
        2,
        0.16
      ],
      "mat": "ink"
    },
    {
      "id": "SYM_ring_SC03_Board",
      "type": "cube",
      "pos": [
        1.55,
        2.1,
        40.4
      ],
      "size": [
        1.25,
        1,
        0.12
      ],
      "mat": "paper",
      "symbol": "ring",
      "collider": false
    },
    {
      "id": "SC03_StartPier_stop",
      "type": "cube",
      "pos": [
        8,
        -0.25,
        40.8
      ],
      "size": [
        3.4,
        0.5,
        1.6
      ],
      "mat": "stone"
    },
    {
      "id": "SC03_EndPier_stop",
      "type": "cube",
      "pos": [
        8,
        -0.3,
        46
      ],
      "size": [
        4.6,
        0.6,
        3.8
      ],
      "mat": "floor"
    },
    {
      "id": "P03_BRIDGE_stop",
      "type": "cube",
      "pos": [
        8,
        -0.12,
        43
      ],
      "size": [
        2,
        0.24,
        2.8
      ],
      "mat": "paper",
      "bridge": true,
      "route": "stop"
    },
    {
      "id": "P03_Node_stop_41.6",
      "type": "cylinder",
      "pos": [
        8,
        0.035,
        41.6
      ],
      "size": [
        0.24,
        0.07,
        0.24
      ],
      "mat": "accent",
      "node": true,
      "route": "stop",
      "collider": false
    },
    {
      "id": "P03_Node_stop_44.4",
      "type": "cylinder",
      "pos": [
        8,
        0.035,
        44.4
      ],
      "size": [
        0.24,
        0.07,
        0.24
      ],
      "mat": "accent",
      "node": true,
      "route": "stop",
      "collider": false
    },
    {
      "id": "SYM_stop_SC03_Post",
      "type": "cube",
      "pos": [
        9.55,
        1,
        40.4
      ],
      "size": [
        0.16,
        2,
        0.16
      ],
      "mat": "ink"
    },
    {
      "id": "SYM_stop_SC03_Board",
      "type": "cube",
      "pos": [
        9.55,
        2.1,
        40.4
      ],
      "size": [
        1.25,
        1,
        0.12
      ],
      "mat": "paper",
      "symbol": "stop",
      "collider": false
    },
    {
      "id": "WIND03_Base",
      "type": "cylinder",
      "pos": [
        -8,
        0.5,
        46.4
      ],
      "size": [
        1.25,
        1,
        1.25
      ],
      "mat": "wind"
    },
    {
      "id": "WIND03_Pole",
      "type": "cylinder",
      "pos": [
        -8,
        2,
        46.4
      ],
      "size": [
        0.12,
        3,
        0.12
      ],
      "mat": "ink"
    },
    {
      "id": "WIND03_Banner",
      "type": "cube",
      "pos": [
        -7.3,
        3,
        46.4
      ],
      "size": [
        1.4,
        0.7,
        0.05
      ],
      "mat": "paper",
      "collider": false
    },
    {
      "id": "STOP03_Platform",
      "type": "cube",
      "pos": [
        8,
        0.15,
        46.5
      ],
      "size": [
        2.4,
        0.3,
        2.4
      ],
      "mat": "stop"
    },
    {
      "id": "SC03_TowerFloor",
      "type": "cube",
      "pos": [
        0,
        -0.35,
        53.5
      ],
      "size": [
        9,
        0.7,
        11.2
      ],
      "mat": "floor"
    },
    {
      "id": "TOWER_Column_-3.2_50",
      "type": "cylinder",
      "pos": [
        -3.2,
        2.5,
        50
      ],
      "size": [
        0.24,
        5,
        0.24
      ],
      "mat": "wall"
    },
    {
      "id": "TOWER_Column_-3.2_56",
      "type": "cylinder",
      "pos": [
        -3.2,
        2.5,
        56
      ],
      "size": [
        0.24,
        5,
        0.24
      ],
      "mat": "wall"
    },
    {
      "id": "TOWER_Column_3.2_50",
      "type": "cylinder",
      "pos": [
        3.2,
        2.5,
        50
      ],
      "size": [
        0.24,
        5,
        0.24
      ],
      "mat": "wall"
    },
    {
      "id": "TOWER_Column_3.2_56",
      "type": "cylinder",
      "pos": [
        3.2,
        2.5,
        56
      ],
      "size": [
        0.24,
        5,
        0.24
      ],
      "mat": "wall"
    },
    {
      "id": "TOWER_BeamFront",
      "type": "cube",
      "pos": [
        0,
        4.6,
        50
      ],
      "size": [
        7.2,
        0.5,
        0.55
      ],
      "mat": "wall"
    },
    {
      "id": "TOWER_BeamBack",
      "type": "cube",
      "pos": [
        0,
        4.6,
        56
      ],
      "size": [
        7.2,
        0.5,
        0.55
      ],
      "mat": "wall"
    },
    {
      "id": "TOWER_Roof",
      "type": "roof",
      "pos": [
        0,
        5,
        53
      ],
      "size": [
        9,
        1.8,
        8.5
      ],
      "mat": "roof"
    },
    {
      "id": "TOWER_Bell",
      "type": "cylinder",
      "pos": [
        0,
        3,
        52.7
      ],
      "size": [
        1.1,
        2.1,
        1.1
      ],
      "mat": "ring",
      "bell": true
    },
    {
      "id": "TOWER_BellLip",
      "type": "cylinder",
      "pos": [
        0,
        1.95,
        52.7
      ],
      "size": [
        1.25,
        0.18,
        1.25
      ],
      "mat": "ring"
    },
    {
      "id": "GATE03_Door",
      "type": "cube",
      "pos": [
        0,
        1.4,
        49.3
      ],
      "size": [
        5.6,
        2.8,
        0.18
      ],
      "mat": "roof",
      "door": true
    },
    {
      "id": "RELIEF03_Board",
      "type": "cube",
      "pos": [
        3.1,
        1.4,
        48.8
      ],
      "size": [
        1.2,
        1.6,
        0.18
      ],
      "mat": "paper",
      "symbol": "ring",
      "collider": false
    },
    {
      "id": "LANTERN_0",
      "type": "cube",
      "pos": [
        -8.8,
        0.4,
        17
      ],
      "size": [
        0.42,
        0.8,
        0.42
      ],
      "mat": "paper"
    },
    {
      "id": "LANTERN_Cap_0",
      "type": "cube",
      "pos": [
        -8.8,
        0.84,
        17
      ],
      "size": [
        0.6,
        0.12,
        0.6
      ],
      "mat": "roof"
    },
    {
      "id": "LANTERN_1",
      "type": "cube",
      "pos": [
        8.7,
        0.4,
        27
      ],
      "size": [
        0.42,
        0.8,
        0.42
      ],
      "mat": "paper"
    },
    {
      "id": "LANTERN_Cap_1",
      "type": "cube",
      "pos": [
        8.7,
        0.84,
        27
      ],
      "size": [
        0.6,
        0.12,
        0.6
      ],
      "mat": "roof"
    },
    {
      "id": "LANTERN_2",
      "type": "cube",
      "pos": [
        -11.5,
        0.4,
        38
      ],
      "size": [
        0.42,
        0.8,
        0.42
      ],
      "mat": "paper"
    },
    {
      "id": "LANTERN_Cap_2",
      "type": "cube",
      "pos": [
        -11.5,
        0.84,
        38
      ],
      "size": [
        0.6,
        0.12,
        0.6
      ],
      "mat": "roof"
    }
  ],
  "routes": [
    {
      "id": "wind",
      "x": -8,
      "path": [
        [
          0,
          0,
          36.5
        ],
        [
          -8,
          0,
          40.5
        ],
        [
          -8,
          0,
          46.4
        ]
      ],
      "result": "return"
    },
    {
      "id": "ring",
      "x": 0,
      "path": [
        [
          0,
          0,
          36.5
        ],
        [
          0,
          0,
          40.5
        ],
        [
          0,
          0,
          52
        ]
      ],
      "result": "complete"
    },
    {
      "id": "stop",
      "x": 8,
      "path": [
        [
          0,
          0,
          36.5
        ],
        [
          8,
          0,
          40.5
        ],
        [
          8,
          0,
          46.5
        ]
      ],
      "result": "recall"
    }
  ]
};