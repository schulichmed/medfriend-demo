/* The Resp half of the Imaging page: chest films, and the thoracic imaging lecture, in the shape guide.js uses.
   Films are from the PoM 1 respirology decks and class notes. Kept by hand; tools/build_pages.py counts and stamps it. */
window.CHEST=[
 {
  "id": "chest-read",
  "h": "Read a chest film",
  "rules": [
   [
    "D · Details",
    "Name, date of birth, which view, when it was taken."
   ],
   [
    "R · RIPE",
    "Rotation: clavicle ends the same distance from the spinous process. Inspiration: anterior rib 5 to 6, or posterior rib 8 to 10, at the dome of the diaphragm. Picture: angle, all of both lungs. Exposure: disc spaces just visible."
   ],
   [
    "S · Soft tissue, bones",
    "Ribs, clavicles, sternum, spine, breast shadows."
   ],
   [
    "A · Airway, mediastinum",
    "Is the trachea central? Do not miss a pushed or pulled trachea."
   ],
   [
    "B · Breathing",
    "Compare left with right, zone by zone. Do not miss a pneumothorax."
   ],
   [
    "C · Circulation",
    "Heart under half the chest width, on an upright PA only. Borders sharp?"
   ],
   [
    "D · Diaphragm",
    "Both angles sharp? Do not miss free air under it."
   ],
   [
    "E · Extras",
    "Tubes, lines, wires, leads, pacemaker."
   ]
  ],
  "conds": [],
  "normals": [
   {
    "s": "mod",
    "lec": "PoM 1 Introduction to Thoracic Radiology",
    "l": "Normal chest",
    "i": [
     [
      "img/cx/nl-pa.jpg",
      "PA",
      null
     ],
     [
      "img/cx/nl-lat.jpg",
      "Lateral",
      null
     ]
    ],
    "f": "Normal PA and lateral. No opacity, edges sharp, heart under half the chest width.",
    "t": true
   },
   {
    "s": "mod",
    "lec": "PoM 1 Introduction to Thoracic Radiology",
    "l": "Normal chest",
    "i": [
     [
      "img/cx/nl5-pa.jpg",
      "PA",
      null
     ],
     [
      "img/cx/nl5-lat.jpg",
      "Lateral",
      null
     ]
    ],
    "f": "Normal upright PA and lateral. Lungs clear, both costophrenic angles sharp, trachea central.",
    "t": true
   },
   {
    "s": "mod",
    "lec": "PoM 1 Introduction to Thoracic Radiology",
    "l": "Normal chest",
    "i": [
     [
      "img/cx/nl4-pa.jpg",
      "PA",
      null
     ],
     [
      "img/cx/nl4-lat.jpg",
      "Lateral",
      null
     ]
    ],
    "f": "Normal PA and lateral. Breast shadows make both bases look whiter: compare the two sides before you call it.",
    "t": true
   },
   {
    "s": "mod",
    "lec": "PoM 1 Alveolar Causes of Dyspnea",
    "l": "Normal chest",
    "i": [
     [
      "img/cx/nl2-pa.jpg",
      "PA",
      null
     ]
    ],
    "f": "Normal PA. Clear lungs, sharp angles, normal heart size.",
    "t": true
   },
   {
    "s": "mod",
    "lec": "PoM 1 Alveolar Causes of Dyspnea",
    "l": "Normal chest",
    "i": [
     [
      "img/cx/nl3-pa.jpg",
      "PA",
      null
     ]
    ],
    "f": "Normal PA. The curved shadows at the bases are breast tissue.",
    "t": true
   },
   {
    "s": "cn",
    "l": "Normal chest",
    "i": [
     [
      "img/cx/nl6-pa.jpg",
      "PA",
      null
     ],
     [
      "img/cx/nl6-lat.jpg",
      "Lateral",
      null
     ]
    ],
    "f": "Normal PA and lateral. Count 9 to 10 posterior ribs above the diaphragm for a good breath in.",
    "t": true
   }
  ],
  "anims": [],
  "notes": [],
  "sub": "DRS ABCDE, the views, and normal anatomy with labels",
  "plates": [
   {
    "t": "Which view is it?",
    "items": [
     {
      "i": "img/cx/p-rad1-021.jpg",
      "t": "PA and lateral",
      "p": "The standard pair. The heart sits next to the film, so its size is true. The lateral shows behind the heart and the posterior angle.",
      "src": "PoM 1 Introduction to Thoracic Radiology"
     },
     {
      "i": "img/cx/p-rad1-024.jpg",
      "t": "AP, the portable one",
      "p": "The heart is further from the film, so it looks bigger than it is. Do not call a big heart on an AP.",
      "src": "PoM 1 Introduction to Thoracic Radiology"
     },
     {
      "i": "img/cx/p-rad1-026.jpg",
      "t": "Supine and sitting",
      "p": "Lying down, an effusion spreads out behind the lung as a haze, and vessels look full. Sit the patient up and the fluid falls to the base.",
      "src": "PoM 1 Introduction to Thoracic Radiology"
     },
     {
      "i": "img/cx/p-rad1-030.jpg",
      "t": "Lateral decubitus",
      "p": "Lying on the side, free fluid runs along the chest wall (red line). Helps with an effusion, a pneumothorax, or lung hidden by fluid.",
      "src": "PoM 1 Introduction to Thoracic Radiology"
     },
     {
      "i": "img/cx/p-rad1-032.jpg",
      "t": "Lordotic",
      "p": "Angled to lift the clavicles off the apices (circled).",
      "src": "PoM 1 Introduction to Thoracic Radiology"
     },
     {
      "i": "img/cx/p-rad1-028.jpg",
      "t": "Breathing in, breathing out",
      "p": "A small pneumothorax (arrow) is easier to see on the film breathing out: the lung shrinks but the air in the pleura does not. Also shows a paralysed half of the diaphragm.",
      "src": "PoM 1 Introduction to Thoracic Radiology"
     }
    ]
   },
   {
    "t": "Normal anatomy",
    "items": [
     {
      "i": "img/cx/p-rad1-037.jpg",
      "t": "RIPE on a real film",
      "p": "Clavicle ends even about the spinous process, enough ribs, vertebral bodies just visible.",
      "src": "PoM 1 Introduction to Thoracic Radiology"
     },
     {
      "i": "img/cx/p-rad1-041.jpg",
      "t": "Bones, PA",
      "p": "Clavicle, rib, intercostal space, vertebral column.",
      "src": "PoM 1 Introduction to Thoracic Radiology"
     },
     {
      "i": "img/cx/p-rad1-042.jpg",
      "t": "Bones, lateral",
      "p": "Sternum in front, vertebral column behind.",
      "src": "PoM 1 Introduction to Thoracic Radiology"
     },
     {
      "i": "img/cx/p-rad1-045.jpg",
      "t": "Airway",
      "p": "Trachea, carina, right and left main bronchi.",
      "src": "PoM 1 Introduction to Thoracic Radiology"
     },
     {
      "i": "img/cx/p-rad1-046.jpg",
      "t": "Lateral view",
      "p": "The lungs should get darker as you go down the spine. If they get whiter, something is there.",
      "src": "PoM 1 Introduction to Thoracic Radiology"
     },
     {
      "i": "img/cx/p-rad1-047.jpg",
      "t": "Mediastinum",
      "p": "Superior, anterior, middle and posterior. The compartment narrows the differential for a mass.",
      "src": "PoM 1 Introduction to Thoracic Radiology"
     },
     {
      "i": "img/cx/p-rad1-056.jpg",
      "t": "Heart size",
      "p": "Widest heart over widest chest: normal is under 50% on an upright PA.",
      "src": "PoM 1 Introduction to Thoracic Radiology"
     },
     {
      "i": "img/cx/p-rad1-057.jpg",
      "t": "Right heart",
      "p": "The right atrium makes the right border. The right ventricle sits in front, seen on the lateral.",
      "src": "PoM 1 Introduction to Thoracic Radiology"
     },
     {
      "i": "img/cx/p-rad1-058.jpg",
      "t": "Left heart",
      "p": "The left ventricle makes most of the left border. The left atrium sits at the back.",
      "src": "PoM 1 Introduction to Thoracic Radiology"
     },
     {
      "i": "img/cx/p-rad1-059.jpg",
      "t": "Great vessels",
      "p": "SVC, aortic arch, right and left descending pulmonary arteries.",
      "src": "PoM 1 Introduction to Thoracic Radiology"
     },
     {
      "i": "img/cx/p-rad1-061.jpg",
      "t": "Diaphragms",
      "p": "Sharp costophrenic angles on both sides.",
      "src": "PoM 1 Introduction to Thoracic Radiology"
     },
     {
      "i": "img/cx/p-rad1-063.jpg",
      "t": "Posterior angles",
      "p": "The deepest point, seen on the lateral. Fluid blunts it here first.",
      "src": "PoM 1 Introduction to Thoracic Radiology"
     },
     {
      "i": "img/cx/p-rad1-066.jpg",
      "t": "Pleura and fissures",
      "p": "Parietal pleura lines the wall (red), visceral pleura covers the lung and dips into the fissures (green).",
      "src": "PoM 1 Introduction to Thoracic Radiology"
     }
    ]
   },
   {
    "t": "Which lobe?",
    "items": [
     {
      "i": "img/cx/p-rad1-050.jpg",
      "t": "Right upper lobe",
      "p": "Sits above the minor fissure.",
      "src": "PoM 1 Introduction to Thoracic Radiology"
     },
     {
      "i": "img/cx/p-rad1-051.jpg",
      "t": "Right middle lobe",
      "p": "In front, beside the right heart border.",
      "src": "PoM 1 Introduction to Thoracic Radiology"
     },
     {
      "i": "img/cx/p-rad1-052.jpg",
      "t": "Right lower lobe",
      "p": "Behind, and it reaches higher than you expect.",
      "src": "PoM 1 Introduction to Thoracic Radiology"
     },
     {
      "i": "img/cx/p-rad1-053.jpg",
      "t": "Left upper lobe",
      "p": "Includes the lingula, beside the left heart border.",
      "src": "PoM 1 Introduction to Thoracic Radiology"
     },
     {
      "i": "img/cx/p-rad1-054.jpg",
      "t": "Left lower lobe",
      "p": "Behind the heart: easy to miss on the PA.",
      "src": "PoM 1 Introduction to Thoracic Radiology"
     }
    ]
   },
   {
    "t": "Lines and tubes",
    "items": [
     {
      "i": "img/cx/p-rad1-068.jpg",
      "t": "Tubes and lines",
      "p": "Tracheal tube, central lines, NG tube, ECG leads.",
      "src": "PoM 1 Introduction to Thoracic Radiology"
     },
     {
      "i": "img/cx/p-rad1-069.jpg",
      "t": "Pacemaker, wires, valve",
      "p": "Pacemaker; sternotomy wires and a prosthetic heart valve.",
      "src": "PoM 1 Introduction to Thoracic Radiology"
     }
    ]
   }
  ],
  "sys": "resp"
 },
 {
  "id": "chest-airspace",
  "h": "White patches: airspace",
  "sub": "Pneumonia, edema, TB, cavities",
  "rules": [
   [
    "Airspace = fluffy",
    "Air sacs filled with pus, water or blood. The patches run together, and air bronchograms can show through."
   ],
   [
    "One lobe or many?",
    "One lobe: lobar pneumonia. Patches: bronchopneumonia. Both hila: edema."
   ],
   [
    "Look for a hole",
    "Air inside the white means a cavity: abscess, TB, cancer, vasculitis."
   ]
  ],
  "conds": [
   {
    "k": "cx-lobar",
    "n": "Lobar pneumonia",
    "signs": [
     "White, fluffy opacity in one lobe",
     "The other lung is clear"
    ],
    "no": [
     "Flat air-fluid level",
     "Large heart"
    ],
    "like": [
     "cx-abscess",
     "cx-mass"
    ],
    "say": "There is a dense opacity confined to one lobe of the right lung. The left lung is clear. This fits a lobar pneumonia.",
    "sr": [],
    "films": [
     {
      "s": "mod",
      "lec": "PoM 1 Alveolar Causes of Dyspnea",
      "l": "Lecture film",
      "i": [
       [
        "img/cx/lob-rul.jpg",
        "",
        {
         "a": [
          1000,
          750,
          [
           [
            250,
            315,
            -90,
            "Right upper lobe opacity"
           ],
           [
            220,
            431,
            90,
            "Sharp edge at the fissure"
           ]
          ]
         ]
        }
       ]
      ],
      "f": "Dense opacity in the right upper lobe, with a sharp lower edge at the minor fissure. Community acquired pneumonia.",
      "t": true
     },
     {
      "s": "mod",
      "lec": "PoM 1 Alveolar Causes of Dyspnea",
      "l": "Lecture film",
      "i": [
       [
        "img/cx/lob-rml.jpg",
        "",
        {
         "a": [
          400,
          439,
          [
           [
            120,
            272,
            180,
            "Right middle lobe opacity"
           ]
          ]
         ]
        }
       ]
      ],
      "f": "Hazy opacity in the right middle zone beside the heart. The case: 26 years old, fever, purulent sputum, crackles over the right middle lobe.",
      "t": true
     },
     {
      "s": "mod",
      "lec": "PoM 1 Pneumonia",
      "l": "Lecture film",
      "i": [
       [
        "img/cx/lob-rll.jpg",
        "PA",
        null
       ],
       [
        "img/cx/lob-rll-lat.jpg",
        "Lateral",
        null
       ]
      ],
      "f": "Airspace opacity in the right lower lobe on both views (arrows).",
      "t": false
     }
    ]
   },
   {
    "k": "cx-broncho",
    "n": "Bronchopneumonia (patchy)",
    "signs": [
     "Patches in more than one area",
     "Edges are ill-defined"
    ],
    "no": [
     "Flat air-fluid level",
     "Opacity stays in one lobe"
    ],
    "like": [
     "cx-tb",
     "cx-atypical",
     "cx-edema",
     "cx-dah",
     "cx-lobar"
    ],
    "say": "There are multiple patchy, ill-defined opacities that do not respect one lobe. This fits a bronchopneumonia.",
    "sr": [],
    "films": [
     {
      "s": "mod",
      "lec": "PoM 1 Pneumonia",
      "l": "Lecture film",
      "i": [
       [
        "img/cx/bro-1.jpg",
        "",
        {
         "a": [
          625,
          552,
          [
           [
            125,
            276,
            180,
            "Patchy opacities"
           ]
          ]
         ]
        }
       ]
      ],
      "f": "Many small patches through the right lung, with some at the left base. Shown in the lecture as bronchopneumonia.",
      "t": true
     },
     {
      "s": "mod",
      "lec": "PoM 1 Alveolar Causes of Dyspnea",
      "l": "Lecture film",
      "i": [
       [
        "img/cx/bro-2.jpg",
        "",
        {
         "a": [
          962,
          1000,
          [
           [
            250,
            660,
            180,
            "Patchy opacity"
           ],
           [
            770,
            690,
            0,
            "Patchy opacity"
           ]
          ]
         ]
        }
       ]
      ],
      "f": "Patchy opacity in both lower zones. Community acquired pneumonia.",
      "t": true
     }
    ]
   },
   {
    "k": "cx-atypical",
    "n": "Interstitial (atypical) pneumonia",
    "signs": [
     "Fine lines and haze, not solid white",
     "Both lungs, not one lobe"
    ],
    "no": [
     "Flat air-fluid level",
     "Dense opacity with a sharp edge"
    ],
    "like": [
     "cx-ipf",
     "cx-edema",
     "cx-dah",
     "cx-broncho",
     "cx-sarc34",
     "cx-tb"
    ],
    "say": "There is diffuse reticular and hazy change through both lungs, without one dense lobe. This fits an interstitial, or atypical, pneumonia.",
    "sr": [],
    "films": [
     {
      "s": "mod",
      "lec": "PoM 1 Alveolar Causes of Dyspnea",
      "l": "Lecture film",
      "i": [
       [
        "img/cx/aty-1.jpg",
        "",
        null
       ]
      ],
      "f": "Diffuse change through both lungs. The case: 32 years old, HIV positive, one day of fever and dyspnea. In an immunocompromised host the list of organisms is long, so test early.",
      "t": true
     },
     {
      "s": "mod",
      "lec": "PoM 1 Pneumonia",
      "l": "Lecture film",
      "i": [
       [
        "img/cx/aty-2.jpg",
        "",
        null
       ]
      ],
      "f": "Lecture example of the interstitial pattern: more lines and haze than solid opacity.",
      "t": false,
      "why": "Subtle: use it to learn the look"
     },
     {
      "s": "cn",
      "l": "Class notes film",
      "i": [
       [
        "img/cx/aty-3.jpg",
        "PA",
        null
       ],
       [
        "img/cx/aty-3-lat.jpg",
        "Lateral",
        null
       ]
      ],
      "f": "Pneumonia with hazy opacity, seen best at the bases.",
      "t": false,
      "why": "Subtle: use it to learn the look"
     }
    ]
   },
   {
    "k": "cx-edema",
    "n": "Pulmonary edema",
    "signs": [
     "Opacity on both sides, around the hila (batwing)",
     "Large heart"
    ],
    "no": [
     "Opacity stays in one lobe",
     "Flat air-fluid level"
    ],
    "like": [
     "cx-atypical",
     "cx-dah",
     "cx-broncho",
     "cx-ipf"
    ],
    "say": "The heart is enlarged, with bilateral perihilar airspace opacity in a batwing pattern. This fits pulmonary edema from heart failure.",
    "sr": [],
    "films": [
     {
      "s": "mod",
      "lec": "PoM 1 Alveolar Causes of Dyspnea",
      "l": "Lecture film",
      "i": [
       [
        "img/cx/ede-1.jpg",
        "",
        {
         "a": [
          802,
          795,
          [
           [
            217,
            413,
            180,
            "Batwing opacity"
           ],
           [
            602,
            413,
            0,
            "Batwing opacity"
           ]
          ]
         ]
        }
       ]
      ],
      "f": "Bilateral batwing opacity spreading from the hila. The heart borders are lost in it.",
      "t": true
     },
     {
      "s": "mod",
      "lec": "PoM 1 Pulmonary Hypertension",
      "l": "Lecture film",
      "i": [
       [
        "img/cx/ede-2.jpg",
        "",
        null
       ]
      ],
      "f": "Large heart with perihilar opacity on both sides, in left heart failure.",
      "t": true
     },
     {
      "s": "cn",
      "l": "Class notes film",
      "i": [
       [
        "img/cx/ede-3.jpg",
        "PA",
        null
       ],
       [
        "img/cx/ede-3-lat.jpg",
        "Lateral",
        null
       ]
      ],
      "f": "More markings through both lungs. This is the interstitial stage, before the air sacs fill: look for Kerley B lines at the edges.",
      "t": false,
      "why": "Interstitial stage, no batwing yet"
     }
    ]
   },
   {
    "k": "cx-tb",
    "n": "Tuberculosis",
    "signs": [
     "Patchy opacity in the upper zones",
     "Edges are ill-defined"
    ],
    "no": [
     "Opacity at the bases",
     "Large heart"
    ],
    "like": [
     "cx-sarc34",
     "cx-broncho",
     "cx-mass",
     "cx-atypical",
     "cx-lobar",
     "cx-abscess"
    ],
    "say": "There is ill-defined, patchy opacity in the upper zones. With the right history, this is TB until proven otherwise: isolate and send sputum.",
    "sr": [],
    "films": [
     {
      "s": "rp",
      "r": "8632",
      "by": "Assoc Prof Frank Gaillard",
      "slug": "8632",
      "lec": "PoM 1 Hemoptysis",
      "l": "Tuberculosis",
      "i": [
       [
        "img/cx/tb-1.jpg",
        "",
        {
         "a": [
          983,
          1000,
          [
           [
            265,
            230,
            180,
            "Patchy right upper zone opacity"
           ]
          ]
         ]
        }
       ]
      ],
      "f": "Patchy opacity through the right upper zone. Tuberculosis.",
      "t": true
     },
     {
      "s": "mod",
      "lec": "PoM 1 TB and NTM Infections",
      "l": "Lecture film",
      "i": [
       [
        "img/cx/tb-2.jpg",
        "PA",
        {
         "a": [
          825,
          903,
          [
           [
            165,
            244,
            180,
            "Upper zone opacity"
           ],
           [
            602,
            181,
            0,
            "Upper zone opacity"
           ]
          ]
         ]
        }
       ],
       [
        "img/cx/tb-2-ct.jpg",
        "CT",
        null
       ]
      ],
      "f": "Patchy opacity in both upper zones. The CT shows the cavities the film only hints at.",
      "t": true
     },
     {
      "s": "mod",
      "lec": "PoM 1 TB and NTM Infections",
      "l": "Lecture film",
      "i": [
       [
        "img/cx/tb-3.jpg",
        "PA",
        null
       ],
       [
        "img/cx/tb-3-ct.jpg",
        "CT",
        null
       ]
      ],
      "f": "26 years old, no symptoms. The film is close to normal. The CT shows a patch of nodules in the right upper lobe.",
      "t": false,
      "why": "Subtle on the film: the CT shows it"
     },
     {
      "s": "mod",
      "lec": "PoM 1 TB and NTM Infections",
      "l": "Lecture film",
      "i": [
       [
        "img/cx/tb-4.jpg",
        "PA",
        null
       ],
       [
        "img/cx/tb-4-ct.jpg",
        "CT",
        null
       ]
      ],
      "f": "28 years old with cough, fever and dyspnea, and a concern about active TB. Subtle on the film. The CT shows small nodules along the airways.",
      "t": false,
      "why": "Subtle on the film: the CT shows it"
     }
    ]
   },
   {
    "k": "cx-abscess",
    "n": "Abscess or cavity",
    "signs": [
     "A pocket of air inside a white area",
     "Flat air-fluid level"
    ],
    "no": [
     "Opacity on both sides around the hila",
     "Large heart"
    ],
    "like": [
     "cx-mass",
     "cx-tb",
     "cx-lobar"
    ],
    "say": "There is a cavity in the right lung with an air-fluid level. This fits a lung abscess. The differential for a cavity also has TB, fungus, cancer and vasculitis.",
    "sr": [],
    "films": [
     {
      "s": "rp",
      "r": "30554",
      "by": "Dr Abu-Rahmeh Zuhair",
      "slug": "30554",
      "lec": "PoM 1 Hemoptysis",
      "l": "Lung abscess",
      "i": [
       [
        "img/cx/abs-1.jpg",
        "PA",
        {
         "a": [
          1000,
          976,
          [
           [
            240,
            278,
            -90,
            "Air-fluid level"
           ]
          ]
         ]
        }
       ],
       [
        "img/cx/abs-1-lat.jpg",
        "Lateral",
        null
       ]
      ],
      "f": "Thick-walled cavity in the right upper zone with an air-fluid level. Lung abscess.",
      "t": true
     },
     {
      "s": "mod",
      "lec": "PoM 1 Pneumonia",
      "l": "Lecture film",
      "i": [
       [
        "img/cx/abs-2.jpg",
        "",
        {
         "a": [
          538,
          500,
          [
           [
            113,
            298,
            90,
            "Air-fluid level"
           ]
          ]
         ]
        }
       ]
      ],
      "f": "Opacity at the right base with a flat air-fluid level. Shown in the lecture under aspiration pneumonia, which can cavitate.",
      "t": true
     },
     {
      "s": "mod",
      "lec": "PoM 1 Pneumonia",
      "l": "Lecture film",
      "i": [
       [
        "img/cx/abs-3.jpg",
        "PA",
        {
         "a": [
          654,
          545,
          [
           [
            216,
            136,
            180,
            "Pockets of air"
           ]
          ]
         ]
        }
       ],
       [
        "img/cx/abs-3-ct.jpg",
        "CT",
        null
       ]
      ],
      "f": "65 years old with alcoholism, fever and weight loss. Right upper zone opacity with pockets of air. The CT confirms a cavity. The lavage grew Enterobacter cloacae.",
      "t": false,
      "why": "No air-fluid level: the CT shows the cavity"
     },
     {
      "s": "rp",
      "r": "26223",
      "by": "Dr Ian Bickle",
      "slug": "26223",
      "lec": "PoM 1 Hemoptysis",
      "l": "Aspergilloma",
      "i": [
       [
        "img/cx/abs-4.jpg",
        "PA",
        null
       ],
       [
        "img/cx/abs-4-ct.jpg",
        "CT",
        null
       ]
      ],
      "f": "Thin ring at the right apex. On CT, a ball sits inside the cavity: an aspergilloma.",
      "t": false,
      "why": "A fungus ball, not an air-fluid level"
     },
     {
      "s": "rp",
      "r": "16217",
      "by": "Dr Yale Rosen",
      "slug": "16217",
      "lec": "PoM 1 Hemoptysis",
      "l": "Granulomatosis with polyangiitis",
      "i": [
       [
        "img/cx/abs-5.jpg",
        "PA",
        null
       ]
      ],
      "f": "Large opacity in the left upper zone. The lecture shows it as a cavitary lesion from vasculitis (GPA).",
      "t": false,
      "why": "The hole is hard to see on this film"
     }
    ]
   },
   {
    "k": "cx-dah",
    "n": "Diffuse alveolar hemorrhage",
    "signs": [
     "Haze through both lungs",
     "Not limited to one lobe"
    ],
    "no": [
     "Opacity stays in one lobe"
    ],
    "like": [
     "cx-edema",
     "cx-atypical",
     "cx-broncho"
    ],
    "say": "There is diffuse bilateral airspace opacity. The film cannot tell blood from water or pus: falling hemoglobin, hemoptysis and bloody lavage returns make the call.",
    "sr": [],
    "films": [
     {
      "s": "rp",
      "r": "14859",
      "by": "Dr Sajoscha Sorrentino",
      "slug": "14859",
      "lec": "PoM 1 Hemoptysis",
      "l": "Diffuse alveolar hemorrhage",
      "i": [
       [
        "img/cx/dah-1.jpg",
        "",
        null
       ]
      ],
      "f": "Diffuse haze through both lungs. Diffuse alveolar hemorrhage.",
      "t": false,
      "why": "The film alone cannot tell this from edema"
     }
    ]
   }
  ],
  "normals": "chest-read",
  "anims": [],
  "notes": [],
  "sys": "resp"
 },
 {
  "id": "chest-pleura",
  "h": "Around the lung: pleura",
  "sub": "Pleural effusion, pneumothorax",
  "rules": [
   [
    "Fluid falls",
    "Upright, it fills the angle and curves up the wall (meniscus)."
   ],
   [
    "Air rises",
    "No lung markings beyond a thin white edge."
   ],
   [
    "Then find the trachea",
    "Pushed away from a pneumothorax means tension. Treat before you image."
   ]
  ],
  "conds": [
   {
    "k": "cx-effusion",
    "n": "Pleural effusion",
    "signs": [
     "Costophrenic angle is gone",
     "White at the base with a curved top (meniscus)"
    ],
    "no": [
     "No lung markings at the edge",
     "Flat, low diaphragm"
    ],
    "like": [
     "cx-wo-push",
     "cx-abscess"
    ],
    "say": "There is a homogeneous opacity at the base with loss of the costophrenic angle and a meniscus. This is a pleural effusion.",
    "sr": [],
    "films": [
     {
      "s": "mod",
      "lec": "PoM 1 Introduction to Thoracic Radiology",
      "l": "Lecture film",
      "i": [
       [
        "img/cx/eff-1.jpg",
        "Sitting",
        {
         "a": [
          1000,
          915,
          [
           [
            140,
            522,
            180,
            "Top of the fluid"
           ]
          ]
         ]
        }
       ],
       [
        "img/cx/eff-1-sup.jpg",
        "Supine example",
        null
       ]
      ],
      "f": "Large right pleural effusion, sitting. The supine film from the lecture shows how fluid layers behind the lung as a haze.",
      "t": true
     },
     {
      "s": "mod",
      "lec": "PoM 1 Introduction to Thoracic Radiology",
      "l": "Lecture film",
      "i": [
       [
        "img/cx/eff-2.jpg",
        "PA",
        {
         "a": [
          367,
          450,
          [
           [
            95,
            230,
            180,
            "Top of the fluid"
           ]
          ]
         ]
        }
       ],
       [
        "img/cx/eff-2-dec.jpg",
        "Decubitus",
        null
       ]
      ],
      "f": "Right effusion on the PA. On the decubitus view the free fluid runs along the chest wall.",
      "t": true
     },
     {
      "s": "cn",
      "l": "Class notes film",
      "i": [
       [
        "img/cx/eff-3.jpg",
        "PA",
        {
         "a": [
          944,
          1000,
          [
           [
            755,
            470,
            0,
            "Meniscus"
           ]
          ]
         ]
        }
       ],
       [
        "img/cx/eff-3-lat.jpg",
        "Lateral",
        null
       ]
      ],
      "f": "Large left effusion. The fluid climbs the chest wall, a meniscus.",
      "t": true
     }
    ]
   },
   {
    "k": "cx-ptx",
    "n": "Pneumothorax",
    "signs": [
     "No lung markings at the edge",
     "Thin white line: the edge of the lung"
    ],
    "no": [
     "Costophrenic angle is gone"
    ],
    "like": [],
    "say": "There is a visible lung edge with no markings beyond it. This is a pneumothorax. I would check that the trachea is central, to rule out tension.",
    "sr": [],
    "films": [
     {
      "s": "cn",
      "l": "Class notes film",
      "i": [
       [
        "img/cx/ptx-1.jpg",
        "",
        null
       ]
      ],
      "f": "Large right pneumothorax. The lung has shrunk to the hilum (arrow), with only black beside it.",
      "t": false,
      "why": "Arrow drawn on the film"
     },
     {
      "s": "mod",
      "lec": "PoM 1 Introduction to Thoracic Radiology",
      "l": "Lecture film",
      "i": [
       [
        "img/cx/ptx-2-ex.jpg",
        "Breathing out",
        null
       ],
       [
        "img/cx/ptx-2-in.jpg",
        "Breathing in",
        null
       ]
      ],
      "f": "Small left pneumothorax (arrow), easier to see breathing out than breathing in.",
      "t": false,
      "why": "Arrow drawn on the film"
     }
    ]
   }
  ],
  "normals": "chest-read",
  "anims": [],
  "notes": [],
  "sys": "resp"
 },
 {
  "id": "chest-interstitial",
  "h": "Lines and nets: interstitial",
  "sub": "IPF, sarcoidosis",
  "rules": [
   [
    "Interstitial = lines",
    "A net (reticular) or dots (nodular), not fluffy white."
   ],
   [
    "Bases or tops?",
    "IPF: bases and edges. Late sarcoidosis: upper zones."
   ],
   [
    "Then CT",
    "High-resolution CT shows honeycombing and settles the pattern."
   ]
  ],
  "conds": [
   {
    "k": "cx-ipf",
    "n": "Idiopathic pulmonary fibrosis",
    "signs": [
     "Net of fine lines (reticular)",
     "Worst at the bases and edges"
    ],
    "no": [
     "Both hila enlarged",
     "Upper zones worst, bases spared"
    ],
    "like": [
     "cx-atypical",
     "cx-edema",
     "cx-sarc34",
     "cx-brx"
    ],
    "say": "There are bilateral reticular opacities, worst at the bases and the periphery. This fits pulmonary fibrosis. I would order a high-resolution CT to look for honeycombing.",
    "sr": [],
    "films": [
     {
      "s": "mod",
      "lec": "PoM 1 Interstitial Causes of Dyspnea",
      "l": "Lecture film",
      "i": [
       [
        "img/cx/ipf-1.jpg",
        "PA",
        {
         "a": [
          550,
          540,
          [
           [
            82,
            416,
            180,
            "Net of lines"
           ],
           [
            484,
            373,
            0,
            "Net of lines"
           ]
          ]
         ]
        }
       ],
       [
        "img/cx/ipf-1-ct.jpg",
        "CT",
        null
       ]
      ],
      "f": "Reticular change at both bases and edges. The case: 65 years old, months of dyspnea and dry cough, clubbing, bibasal crackles. The CT shows the change under the pleura.",
      "t": true
     },
     {
      "s": "mod",
      "lec": "PoM 1 Pulmonary Hypertension",
      "l": "Lecture film",
      "i": [
       [
        "img/cx/ipf-2.jpg",
        "",
        {
         "a": [
          593,
          597,
          [
           [
            71,
            412,
            180,
            "Net of lines"
           ],
           [
            534,
            388,
            0,
            "Net of lines"
           ]
          ]
         ]
        }
       ]
      ],
      "f": "Reticular change through both lungs, worst lower down. IPF, shown as a cause of group 3 pulmonary hypertension.",
      "t": true
     },
     {
      "s": "cn",
      "l": "Class notes film",
      "i": [
       [
        "img/cx/ipf-3.jpg",
        "PA",
        {
         "img": "img/cx/ipf-3-mk.jpg"
        }
       ]
      ],
      "f": "Fibrosis at both edges, with shaggy heart borders.",
      "t": true
     },
     {
      "s": "mod",
      "lec": "PoM 1 Introduction to Thoracic Radiology",
      "l": "Lecture film",
      "i": [
       [
        "img/cx/ipf-4-ct.jpg",
        "CT",
        null
       ]
      ],
      "f": "High-resolution CT: honeycombing, worst at the back and under the pleura (Lederer DJ et al, N Engl J Med 2018).",
      "t": false,
      "why": "CT only"
     },
     {
      "s": "mod",
      "lec": "PoM 1 Interstitial Causes of Dyspnea",
      "l": "Lecture film",
      "i": [
       [
        "img/cx/ipf-5-ct.jpg",
        "CT",
        null
       ]
      ],
      "f": "Honeycomb lung on CT, the end stage.",
      "t": false,
      "why": "CT only"
     }
    ]
   },
   {
    "k": "cx-sarc12",
    "n": "Sarcoidosis, stage I or II",
    "signs": [
     "Both hila enlarged",
     "The same on both sides"
    ],
    "no": [
     "Honeycombing at the bases",
     "Upper zones scarred"
    ],
    "like": [
     "cx-ph",
     "cx-sarc34"
    ],
    "say": "Both hila are enlarged and symmetric. In a young adult this fits sarcoidosis. Clear lungs make it stage I, infiltrates as well make it stage II.",
    "sr": [],
    "films": [
     {
      "s": "mod",
      "lec": "PoM 1 Interstitial Causes of Dyspnea",
      "l": "Lecture film",
      "i": [
       [
        "img/cx/sar-1.jpg",
        "",
        {
         "a": [
          584,
          543,
          [
           [
            193,
            277,
            180,
            "Enlarged hilum"
           ],
           [
            409,
            255,
            0,
            "Enlarged hilum"
           ]
          ]
         ]
        }
       ]
      ],
      "f": "Stage I: both hila enlarged, lungs clear.",
      "t": true
     },
     {
      "s": "mod",
      "lec": "PoM 1 Interstitial Causes of Dyspnea",
      "l": "Lecture film",
      "i": [
       [
        "img/cx/sar-2.jpg",
        "",
        {
         "a": [
          407,
          351,
          [
           [
            134,
            200,
            180,
            "Enlarged hilum"
           ],
           [
            277,
            165,
            0,
            "Enlarged hilum"
           ]
          ]
         ]
        }
       ]
      ],
      "f": "Stage II: both hila enlarged, with infiltrates.",
      "t": true
     }
    ]
   },
   {
    "k": "cx-sarc34",
    "n": "Sarcoidosis, stage III or IV",
    "signs": [
     "Lines and scarring in the upper zones",
     "Bases spared"
    ],
    "no": [
     "Worst at the bases and edges",
     "Both hila enlarged"
    ],
    "like": [
     "cx-tb",
     "cx-atypical",
     "cx-ipf",
     "cx-sarc12"
    ],
    "say": "There are bilateral upper zone opacities with scarring, and the bases are spared. With known sarcoidosis this is stage IV, fibrosis.",
    "sr": [],
    "films": [
     {
      "s": "mod",
      "lec": "PoM 1 Interstitial Causes of Dyspnea",
      "l": "Lecture film",
      "i": [
       [
        "img/cx/sar-4.jpg",
        "",
        {
         "a": [
          410,
          438,
          [
           [
            139,
            197,
            180,
            "Upper zone scarring"
           ],
           [
            312,
            188,
            0,
            "Upper zone scarring"
           ]
          ]
         ]
        }
       ]
      ],
      "f": "Stage IV: end-stage fibrosis in both upper zones.",
      "t": true
     },
     {
      "s": "mod",
      "lec": "PoM 1 Interstitial Causes of Dyspnea",
      "l": "Lecture film",
      "i": [
       [
        "img/cx/sar-3.jpg",
        "PA",
        null
       ],
       [
        "img/cx/sar-3-ct.jpg",
        "CT",
        null
       ]
      ],
      "f": "Stage III: infiltrates without big hila. The case: 35 years old with dry cough and mild joint pain. The CT shows many small nodules.",
      "t": false,
      "why": "Subtle on the film: the CT shows it"
     }
    ]
   }
  ],
  "normals": "chest-read",
  "anims": [],
  "notes": [],
  "sys": "resp"
 },
 {
  "id": "chest-mass",
  "h": "Nodules and masses",
  "sub": "Primary tumour, metastases",
  "rules": [
   [
    "Nodule or mass?",
    "Under 3 cm is a nodule. Over 3 cm is a mass: cancer until proven otherwise."
   ],
   [
    "One or many?",
    "One: primary, granuloma, hamartoma. Many: metastases, infection."
   ],
   [
    "Worry about",
    "Spiky edge, upper lobe, larger size, off-centre calcium. Popcorn or central calcium is benign."
   ],
   [
    "Next step",
    "Look at an old film first. Then CT, then PET-CT and tissue."
   ]
  ],
  "conds": [
   {
    "k": "cx-mass",
    "n": "Primary lung tumour",
    "signs": [
     "One localized opacity",
     "The other lung is clear"
    ],
    "no": [
     "Several round nodules",
     "Large heart"
    ],
    "like": [
     "cx-lobar",
     "cx-abscess",
     "cx-tb"
    ],
    "say": "There is a single localized opacity in the right lung. In a smoker I would treat this as cancer until proven otherwise, compare old films and order a CT.",
    "sr": [],
    "films": [
     {
      "s": "rp",
      "r": "36846",
      "by": "Assoc Prof Craig Hacking",
      "slug": "36846",
      "lec": "PoM 1 Hemoptysis",
      "l": "Non-small cell lung cancer",
      "i": [
       [
        "img/cx/mas-1.jpg",
        "",
        {
         "a": [
          1000,
          938,
          [
           [
            320,
            305,
            180,
            "Right upper zone mass"
           ]
          ]
         ]
        }
       ]
      ],
      "f": "Opacity in the right upper zone with a lucent centre. Cavitating non-small cell lung cancer.",
      "t": true
     },
     {
      "s": "cn",
      "l": "Class notes film",
      "i": [
       [
        "img/cx/mas-2.jpg",
        "",
        null
       ]
      ],
      "f": "Mass beside the right hilum (arrows). There is metalwork from an old left rib repair.",
      "t": false,
      "why": "Arrows drawn on the film"
     },
     {
      "s": "mod",
      "lec": "PoM 1 Lung Nodules and Masses",
      "l": "Lecture film",
      "i": [
       [
        "img/cx/mas-3-ct.jpg",
        "CT",
        null
       ],
       [
        "img/cx/mas-3-pet.jpg",
        "PET-CT",
        null
       ]
      ],
      "f": "67 years old, 50 pack-years, hemoptysis and weight loss. A 4.6 cm mass in the right upper lobe that is partly hollow, with mediastinal nodes. It lights up on PET.",
      "t": false,
      "why": "CT and PET only"
     },
     {
      "s": "mod",
      "lec": "PoM 1 Lung Nodules and Masses",
      "l": "Lecture film",
      "i": [
       [
        "img/cx/mas-4-ct.jpg",
        "CT",
        null
       ]
      ],
      "f": "Mass over 3 cm on CT.",
      "t": false,
      "why": "CT only"
     }
    ]
   },
   {
    "k": "cx-mets",
    "n": "Metastases",
    "signs": [
     "Round nodules with sharp edges",
     "More than one, in different zones"
    ],
    "no": [
     "Flat air-fluid level",
     "One localized opacity"
    ],
    "like": [],
    "say": "There are multiple round, well-defined nodules in both lungs. This fits metastases. I would look for a primary.",
    "sr": [],
    "films": [
     {
      "s": "cn",
      "l": "Class notes film",
      "i": [
       [
        "img/cx/met-1.jpg",
        "",
        {
         "a": [
          1000,
          954,
          [
           [
            684,
            294,
            0,
            "Round nodule"
           ],
           [
            720,
            382,
            0,
            "Round nodule"
           ],
           [
            830,
            553,
            0,
            "Round nodule"
           ]
          ]
         ]
        }
       ]
      ],
      "f": "Several round nodules, easiest to see on the left. The small bright rings are ECG dots, not nodules.",
      "t": true
     }
    ]
   }
  ],
  "normals": "chest-read",
  "anims": [],
  "notes": [],
  "sys": "resp"
 },
 {
  "id": "chest-airvessel",
  "h": "Airways and vessels",
  "sub": "COPD, bronchiectasis, PE, pulmonary hypertension",
  "rules": [
   [
    "Too black?",
    "Trapped air: COPD. No markings at all: pneumothorax."
   ],
   [
    "A normal film and short of breath",
    "Think pulmonary embolism. Order a CT pulmonary angiogram or a V/Q scan."
   ],
   [
    "Big hila, both sides",
    "Vessels: pulmonary hypertension. Nodes: sarcoidosis."
   ]
  ],
  "conds": [
   {
    "k": "cx-copd",
    "n": "COPD, hyperinflated",
    "signs": [
     "Dark, long lungs",
     "Flat diaphragm"
    ],
    "no": [
     "Costophrenic angle is gone",
     "Large heart"
    ],
    "like": [],
    "say": "The lungs are hyperinflated and hyperlucent, with flattened diaphragms and a barrel chest on the lateral. This fits COPD.",
    "sr": [],
    "films": [
     {
      "s": "cn",
      "l": "Class notes film",
      "i": [
       [
        "img/cx/copd-1.jpg",
        "PA",
        null
       ],
       [
        "img/cx/copd-1-lat.jpg",
        "Lateral",
        null
       ]
      ],
      "f": "Hyperinflated lungs, flat diaphragm and a narrow heart. Barrel chest on the lateral.",
      "t": true
     }
    ]
   },
   {
    "k": "cx-brx",
    "n": "Bronchiectasis",
    "signs": [
     "Ring shadows and tram lines",
     "Spread through both lungs"
    ],
    "no": [
     "Flat diaphragm",
     "Costophrenic angle is gone"
    ],
    "like": [
     "cx-ipf",
     "cx-tb",
     "cx-broncho",
     "cx-atypical"
    ],
    "say": "There are ring shadows and thickened airway walls through both lungs. This fits bronchiectasis. A CT confirms it.",
    "sr": [],
    "films": [
     {
      "s": "mod",
      "lec": "PoM 1 Hemoptysis",
      "l": "Lecture film",
      "i": [
       [
        "img/cx/brx-1.jpg",
        "",
        {
         "a": [
          1000,
          998,
          [
           [
            390,
            539,
            180,
            "Ring shadows"
           ],
           [
            230,
            609,
            180,
            "Ring shadows"
           ]
          ]
         ]
        }
       ]
      ],
      "f": "Widespread ring shadows and thick airway walls. Bronchiectasis. The slide credits Dr Abu-Rahmeh Zuhair, Radiopaedia.org.",
      "t": true
     }
    ]
   },
   {
    "k": "cx-pe",
    "n": "Pulmonary embolism",
    "signs": [
     "Film: often normal, sometimes a wedge against the pleura",
     "CT: a gap in the contrast inside a pulmonary artery",
     "V/Q: air gets there, blood does not"
    ],
    "no": [],
    "like": [],
    "say": "The chest film can be normal. The CT pulmonary angiogram shows a filling defect in a pulmonary artery. This is a pulmonary embolism.",
    "sr": [],
    "films": [
     {
      "s": "mod",
      "lec": "PoM 1 Introduction to Thoracic Radiology",
      "l": "Lecture film",
      "i": [
       [
        "img/cx/pe-1-ct.jpg",
        "CT",
        null
       ]
      ],
      "f": "Clot in the right pulmonary artery (arrow), without contrast (a) and with contrast (b). Chien CH et al, BMC Medical Imaging 2019.",
      "t": false,
      "why": "CT, arrow drawn on it"
     },
     {
      "s": "mod",
      "lec": "PoM 1 Pulmonary Hypertension",
      "l": "Lecture film",
      "i": [
       [
        "img/cx/pe-2-v.jpg",
        "Ventilation",
        null
       ],
       [
        "img/cx/pe-2-q.jpg",
        "Perfusion",
        null
       ],
       [
        "img/cx/pe-2-ct.jpg",
        "CT angiogram",
        null
       ]
      ],
      "f": "Chronic clot. Ventilation is close to even but perfusion is patchy: a mismatch. The CT angiogram is from the same slide.",
      "t": false,
      "why": "V/Q and CT"
     },
     {
      "s": "cn",
      "l": "Class notes film",
      "i": [
       [
        "img/cx/pe-3.jpg",
        "",
        null
       ]
      ],
      "f": "Wedge-shaped opacity against the pleura on the left: lung that has lost its blood supply.",
      "t": false,
      "why": "Small, low quality copy"
     }
    ]
   },
   {
    "k": "cx-ph",
    "n": "Pulmonary hypertension",
    "signs": [
     "Large pulmonary arteries at the hila",
     "Lateral: right ventricle fills the space behind the sternum"
    ],
    "no": [
     "Flat diaphragm",
     "Ring shadows and tram lines"
    ],
    "like": [
     "cx-sarc12"
    ],
    "say": "The central pulmonary arteries are enlarged, and the right ventricle fills the retrosternal space on the lateral. This fits pulmonary hypertension. I would order an echo.",
    "sr": [],
    "films": [
     {
      "s": "mod",
      "lec": "PoM 1 Pulmonary Hypertension",
      "l": "Lecture film",
      "i": [
       [
        "img/cx/ph-1.jpg",
        "PA",
        {
         "a": [
          692,
          728,
          [
           [
            228,
            364,
            180,
            "Large pulmonary artery"
           ],
           [
            436,
            269,
            0,
            "Large pulmonary artery"
           ]
          ]
         ]
        }
       ],
       [
        "img/cx/ph-1-lat.jpg",
        "Lateral",
        null
       ]
      ],
      "f": "Large pulmonary arteries on the PA, large right ventricle behind the sternum on the lateral.",
      "t": true
     }
    ]
   }
  ],
  "normals": "chest-read",
  "anims": [],
  "notes": [],
  "sys": "resp"
 },
 {
  "id": "chest-whiteout",
  "h": "One whole side is white",
  "sub": "Pushed away or pulled over?",
  "rules": [
   [
    "Find the trachea and heart",
    "They tell you which way the pressure goes."
   ],
   [
    "Pushed away",
    "Something was added: a large effusion or a tumour."
   ],
   [
    "Pulled over",
    "Something was lost: collapse, or a lung removed."
   ]
  ],
  "conds": [
   {
    "k": "cx-wo-push",
    "n": "White-out, pushed away",
    "signs": [
     "One whole side is white",
     "Trachea and heart pushed away from it"
    ],
    "no": [
     "Trachea and heart pulled toward it"
    ],
    "like": [
     "cx-effusion"
    ],
    "say": "The left hemithorax is white and the midline is pushed to the right. Something is taking up space: a large effusion or a tumour.",
    "sr": [],
    "films": [
     {
      "s": "cn",
      "l": "Class notes film",
      "i": [
       [
        "img/cx/wo-1.jpg",
        "",
        null
       ]
      ],
      "f": "White left side with the midline pushed to the right. A space-occupying process. Sternotomy wires are in place.",
      "t": true
     }
    ]
   },
   {
    "k": "cx-wo-pull",
    "n": "White-out, pulled over",
    "signs": [
     "One whole side is white",
     "Trachea and heart pulled toward it"
    ],
    "no": [
     "Trachea and heart pushed away from it"
    ],
    "like": [
     "cx-effusion"
    ],
    "say": "The left hemithorax is white and the midline is pulled to the left. Volume has been lost: collapse, or a pneumonectomy.",
    "sr": [],
    "films": [
     {
      "s": "cn",
      "l": "Class notes film",
      "i": [
       [
        "img/cx/wo-2.jpg",
        "",
        {
         "a": [
          919,
          1000,
          [
           [
            625,
            420,
            0,
            "Airway pulled left"
           ]
          ]
         ]
        }
       ]
      ],
      "f": "White left side with the airway and heart pulled to the left. A space-restricting process.",
      "t": true
     }
    ]
   }
  ],
  "normals": "chest-read",
  "anims": [],
  "notes": [],
  "sys": "resp"
 },
 {
  "id": "chest-beyond",
  "h": "CT, V/Q, ultrasound, MRI",
  "sub": "Which scan, and what it looks like",
  "rules": [
   [
    "CT",
    "Far more detail than a film, at a high radiation dose. Contrast for vessels, high-resolution for the interstitium."
   ],
   [
    "V/Q scan",
    "Shows function, not anatomy. Used for pulmonary embolism."
   ],
   [
    "Ultrasound",
    "Air blocks it, so use it for effusion, consolidation, pleura, and to guide a needle or chest tube."
   ],
   [
    "MRI",
    "No radiation, any plane, but air in the lung makes it hard. Pancoast tumour, brachial plexus, aorta, heart."
   ]
  ],
  "conds": [],
  "normals": [],
  "anims": [],
  "notes": [],
  "plates": [
   {
    "t": "CT",
    "items": [
     {
      "i": "img/cx/p-rad1-005.jpg",
      "t": "Two windows, one slice",
      "p": "Soft tissue window on the left shows the heart and vessels. Lung window on the right shows the lung.",
      "src": "PoM 1 Introduction to Thoracic Radiology"
     },
     {
      "i": "img/cx/p-rad1-006.jpg",
      "t": "Contrast finds the clot",
      "p": "The arrow marks a clot in the right pulmonary artery: without contrast (a), then with contrast (b).",
      "src": "PoM 1 Introduction to Thoracic Radiology, from Chien CH et al, BMC Medical Imaging 2019"
     },
     {
      "i": "img/cx/p-rad1-007.jpg",
      "t": "High-resolution CT",
      "p": "Honeycombing in pulmonary fibrosis.",
      "src": "PoM 1 Introduction to Thoracic Radiology, from Lederer DJ et al, N Engl J Med 2018"
     }
    ]
   },
   {
    "t": "Nuclear medicine",
    "items": [
     {
      "i": "img/cx/p-d051-106.jpg",
      "t": "V/Q, normal",
      "p": "Perfusion on top, ventilation below. The shapes match and fill in evenly.",
      "src": "PoM 1 Pulmonary Hypertension"
     },
     {
      "i": "img/cx/p-rad1-009.jpg",
      "t": "V/Q, the views",
      "p": "Ventilation beside perfusion, from each angle. Read them in pairs: a gap in perfusion only is a mismatch, and suggests an embolism.",
      "src": "PoM 1 Introduction to Thoracic Radiology"
     },
     {
      "i": "img/cx/p-d051-107.jpg",
      "t": "V/Q mismatch",
      "p": "Air gets there, blood does not. Chronic clot, with the CT angiogram beside it.",
      "src": "PoM 1 Pulmonary Hypertension"
     },
     {
      "i": "img/cx/p-d060-014.jpg",
      "t": "PET-CT",
      "p": "Sugar uptake lights up a tumour. It can find a spread nobody suspected. Unreliable under 8 mm.",
      "src": "PoM 1 Lung Nodules and Masses"
     }
    ]
   },
   {
    "t": "Ultrasound",
    "items": [
     {
      "i": "img/cx/p-rad1-011.jpg",
      "t": "Six patterns",
      "p": "A-lines are normal. Many B-lines mean a wet or stiff lung. The bottom row has an irregular pleura, consolidation and an effusion.",
      "src": "PoM 1 Introduction to Thoracic Radiology, from Cogliati C et al, Eur J Intern Med 2021"
     },
     {
      "i": "img/cx/p-rad1-013.jpg",
      "t": "Effusion",
      "p": "Black fluid above the diaphragm, with collapsed lung floating in it.",
      "src": "PoM 1 Introduction to Thoracic Radiology"
     }
    ]
   },
   {
    "t": "MRI",
    "items": [
     {
      "i": "img/cx/p-rad1-015.jpg",
      "t": "Cardiac MRI",
      "p": "Right and left chambers on two planes.",
      "src": "PoM 1 Introduction to Thoracic Radiology, from Peacock AJ et al, Eur Respir Rev 2013"
     },
     {
      "i": "img/cx/p-rad1-016.jpg",
      "t": "Lung MRI",
      "p": "A research technique that makes the lung visible.",
      "src": "PoM 1 Introduction to Thoracic Radiology, from Sheikh K et al, Cogent Medicine 2017"
     }
    ]
   }
  ],
  "sys": "resp"
 }
];
