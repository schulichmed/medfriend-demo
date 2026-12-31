/* Arrhythmias: how the impulse travels. The ECG page's opening animation.
   Adapted from "Arrhythmias: how the impulse travels" by ECGpedia / Cardionetworks Foundation
   (https://en.ecgpedia.org/animations/arrhythmias.html), licensed CC BY-NC-SA 3.0
   (https://creativecommons.org/licenses/by-nc-sa/3.0/). Changes: restyled for MedFriend
   (colours, type, layout), ids prefixed, runs inside the page (no embed messages or hash routing),
   keys scoped to the strip, and slower and still by default for readers who ask for less motion.
   This adapted file is shared under the same licence, CC BY-NC-SA 3.0. */
(function () {
  'use strict';
  function el(id) { return document.getElementById(id); }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  var L = 6000;                                 // every rhythm is a loop of 6 seconds (times in ms)
  var BLUE = '#1d2b53', ACC = '#7a3fb0', IMP = '#ffd200', IMPO = '#5c4200', PINK = '#d6336c';
  var M = {"routes":{"tr1":[[258,334],[300,318],[360,298],[430,284],[468,292],[492,325],[518,380],[532,450],[533,520],[522,590],[511,660],[509,720],[514,770],[508,800],[486,819]],"tr2":[[258,334],[288,356],[316,394],[334,455],[351,527],[392,552],[420,598],[436,650],[443,700],[452,748],[468,792],[486,819]],"tr3":[[258,334],[215,352],[179,368],[133,430],[108,520],[108,590],[124,660],[164,701],[240,722],[320,726],[364,729],[380,748],[379,790],[372,840],[368,880],[367,900],[400,889],[440,871],[472,846],[486,819]],"bach":[[258,334],[291,322],[360,298],[460,280],[520,286],[576,293],[640,268],[700,232],[758,209],[840,195],[906,198]],"bachA":[[906,198],[960,250],[1000,330],[1030,420],[1046,500]],"bachB":[[906,198],[946,262],[968,340],[976,441]],"avn":[[486,819],[506,813],[528,806],[546,801],[554,799]],"his":[[554,799],[566.9,821.2],[580.7,823.5],[597.4,822.4],[609.9,821.7],[622.2,822.2],[634.2,824.5],[646.2,829.3],[658.1,837.1],[670.0,848.6],[676.0,856.0]],"lbb":[[676.0,856.0],[687.1,869.2],[697.4,884.3],[706.9,901.1],[715.7,919.4],[724.0,939.1],[731.9,959.9],[739.4,981.8],[746.6,1004.4],[753.7,1027.7],[760.7,1051.5],[767.7,1075.6],[774.9,1099.9],[782.3,1124.0],[787.6,1142.3],[793.0,1160.7],[798.1,1179.2],[803.1,1197.8],[807.9,1216.5],[812.5,1235.3],[817.1,1254.1],[821.7,1273.1],[826.2,1292.1],[830.7,1311.2],[835.4,1330.3],[840.1,1349.5],[845.0,1368.7],[850.0,1388.0],[854.9,1408.3],[859.0,1428.7],[862.5,1449.0],[865.7,1469.0],[868.6,1488.4],[871.5,1507.0],[874.6,1524.5],[878.1,1540.7],[887.0,1568.4],[899.8,1588.2],[918.0,1598.0],[943.2,1599.5],[965.7,1592.8],[985.6,1579.5],[1003.1,1560.9],[1018.2,1538.5],[1031.1,1513.7],[1042.0,1488.0],[1048.4,1470.8],[1054.3,1454.8],[1059.9,1439.7],[1068.8,1417.4],[1075.6,1402.3],[1083.5,1386.4],[1094.4,1365.9],[1106.0,1343.3],[1115.7,1322.3],[1123.5,1302.4],[1129.4,1282.9],[1133.2,1263.2],[1134.9,1242.7],[1134.6,1225.3],[1134.4,1203.1],[1136.4,1179.1],[1139.4,1163.1],[1144.1,1147.7],[1155.0,1127.0]],"rbb":[[677.0,858.0],[661.9,874.0],[650.0,891.8],[641.0,911.3],[634.9,932.6],[631.5,955.3],[630.6,979.5],[632.0,1005.0],[635.5,1035.1],[640.7,1065.6],[647.0,1096.6],[650.4,1112.2],[653.9,1128.1],[657.5,1144.1],[661.0,1160.2],[664.5,1176.6],[667.9,1193.2],[671.1,1210.0],[674.0,1227.0],[677.4,1250.9],[678.5,1274.3],[676.5,1296.6],[670.6,1317.4],[659.9,1336.1],[643.7,1352.1],[621.0,1365.0],[601.5,1370.4],[580.9,1375.6],[561.2,1384.3],[547.3,1395.3],[535.2,1410.3],[524.6,1427.1],[513.6,1444.1],[500.3,1459.5],[479.5,1472.8],[462.4,1477.7],[444.2,1478.9],[425.5,1476.4],[406.7,1470.4],[388.4,1460.9],[371.0,1448.0],[376.6,1425.7],[375.8,1404.2],[379.0,1385.1],[384.4,1366.6],[390.2,1347.0],[394.7,1324.4],[396.0,1297.0],[395.0,1281.0]],"lbbA":[[676.0,856.0],[687.1,869.2]],"lbbS":[[676.0,856.0],[687.1,869.2]],"pacav":[[872,508],[770,580],[700,680],[630,745],[565,752],[512,772],[492,800],[486,819]],"fl":[[256.9,692.2],[249.2,712.7],[241.8,733.0],[234.7,752.9],[228.0,772.0],[221.2,790.5],[214.3,808.8],[208.0,826.3],[203.0,842.8],[200.0,858.0],[198.8,872.1],[198.9,885.3],[200.6,897.2],[210.0,916.0],[228.9,926.4],[241.3,929.1],[255.2,930.5],[270.0,931.0],[286.4,930.3],[304.6,928.2],[323.8,925.2],[343.2,921.6],[362.0,918.0],[380.3,914.2],[398.7,909.9],[417.0,905.4],[434.8,900.7],[452.0,896.0],[468.7,891.3],[485.1,886.4],[501.0,881.6],[516.0,876.7],[530.0,872.0],[543.1,867.8],[555.5,864.1],[567.0,860.3],[586.0,850.0],[598.8,836.0],[606.9,817.8],[610.0,806.0],[612.5,791.9],[614.1,775.8],[615.1,758.1],[615.7,739.4],[616.0,720.0],[616.2,699.5],[616.0,677.7],[615.5,655.2],[614.5,632.4],[613.0,610.0],[611.1,587.5],[608.7,564.5],[605.9,541.7],[602.3,520.0],[598.0,500.0],[592.9,481.8],[587.1,464.8],[580.5,449.1],[573.2,434.8],[565.0,422.0],[555.5,410.5],[544.8,400.3],[533.5,391.6],[522.3,384.8],[502.7,377.6],[485.6,379.0],[468.0,386.0],[448.6,397.8],[438.6,405.7],[428.4,414.5],[418.0,424.0],[407.5,434.1],[396.7,445.1],[385.8,456.9],[374.9,469.9],[364.0,484.0],[353.1,499.6],[342.0,516.6],[331.0,534.6],[320.2,553.2],[310.0,572.0],[300.3,591.2],[291.0,611.1],[282.0,631.4],[273.3,651.8],[265.0,672.0],[256.9,692.2]],"flav":[[526.6,873.2],[516,852],[500,834],[486,819]],"nrt":[[356,905],[384,899],[412,887],[440,873],[468,857],[496,839],[522,822],[542,808],[554,799],[528,800],[500,806],[478,794],[462,764],[448,734],[434,706],[429.1,708.4],[422.1,711.6],[414.5,716.1],[408.0,722.0],[402.8,729.7],[398.0,738.9],[393.8,749.1],[390.0,760.0],[386.9,771.7],[384.4,784.2],[382.2,797.2],[380.0,810.0],[378.0,822.6],[376.4,835.3],[374.5,847.9],[372.0,860.0],[368.2,872.7],[363.5,885.6],[359.1,897.0],[356,905]],"nrtS":[[356,905],[384,899],[412,887],[440,873],[468,857],[496,839],[522,822],[542,808],[554,799]],"nrtF":[[554,799],[528,800],[500,806],[478,794],[462,764],[448,734],[434,706]],"nrtB":[[434.0,706.0],[429.1,708.4],[422.1,711.6],[414.5,716.1],[408.0,722.0],[402.8,729.7],[398.0,738.9],[393.8,749.1],[390.0,760.0],[386.9,771.7],[384.4,784.2],[382.2,797.2],[380.0,810.0],[378.0,822.6],[376.4,835.3],[374.5,847.9],[372.0,860.0],[368.2,872.7],[363.5,885.6],[359.1,897.0],[356,905]],"ap":[[1214,748],[1218,694],[1206,628],[1190,588]],"apv":[[1155.0,1127.0],[1182,1108],[1210,1030],[1226,940],[1228,850],[1222,790],[1214,748]],"laback":[[1190,588],[1130,572],[1030,590],[900,640],[780,690],[690,730],[620,748],[560,748],[508,768],[490,798],[486,819]],"scarCh":[[1251.8,1262.8],[1234.6,1265.9],[1221.3,1248.1],[1200.5,1257.8],[1186.1,1240.2],[1165.7,1248.5],[1146.7,1237.8]],"scarA":[[1146.7,1237.8],[1149.0,1223.6],[1150.7,1213.0],[1152.8,1200.1],[1155.4,1184.1],[1158.5,1165.4],[1161.8,1145.4],[1165.0,1125.7],[1167.9,1105.3],[1170.7,1084.0],[1173.8,1064.1],[1177.6,1048.0],[1182.4,1036.5],[1193.9,1022.5],[1207.5,1015.1],[1223.1,1014.1],[1238.5,1015.5],[1253.7,1019.2],[1265.7,1028.9],[1274.5,1044.8],[1277.2,1057.2],[1278.5,1074.2],[1278.6,1095.0],[1277.8,1117.3],[1276.2,1138.9],[1273.7,1160.7],[1270.0,1183.2],[1266.1,1204.5],[1262.6,1222.3],[1259.4,1236.4],[1256.3,1247.8],[1251.8,1262.8]],"scarB":[[1146.7,1237.8],[1142.5,1251.8],[1139.3,1262.2],[1135.4,1274.8],[1130.6,1290.4],[1124.9,1308.9],[1118.9,1328.5],[1113.2,1347.8],[1107.3,1367.4],[1101.1,1387.9],[1095.9,1407.2],[1092.8,1423.4],[1092.2,1435.8],[1096.3,1453.1],[1105.2,1465.6],[1118.6,1473.6],[1133.0,1479.3],[1148.3,1482.8],[1163.4,1479.3],[1178.6,1468.8],[1186.4,1458.6],[1194.6,1443.6],[1203.2,1424.6],[1211.7,1403.9],[1219.4,1383.5],[1226.4,1362.9],[1233.1,1341.3],[1239.0,1320.8],[1243.7,1303.4],[1247.1,1289.6],[1249.3,1278.1],[1251.8,1262.8]],"mrt":[[913.1,250.3],[894.9,246.6],[876.1,244.6],[857.6,244.2],[840.0,245.0],[823.1,247.0],[806.4,250.2],[790.3,255.0],[775.4,261.5],[762.0,270.0],[750.2,280.2],[739.6,291.9],[730.3,305.5],[722.4,321.4],[716.0,340.0],[711.4,362.2],[708.5,387.7],[706.9,415.1],[705.9,443.0],[705.0,470.0],[704.2,496.5],[703.8,523.4],[703.9,550.2],[704.6,575.9],[706.0,600.0],[707.9,623.0],[710.3,645.4],[713.3,666.3],[717.2,684.8],[722.0,700.0],[726.6,711.6],[736.4,726.2],[760.0,733.0],[781.5,733.8],[808.7,732.3],[839.1,729.3],[870.4,725.6],[900.0,722.0],[929.3,718.8],[959.8,715.3],[989.8,711.3],[1017.1,706.4],[1040.0,700.0],[1058.2,692.8],[1073.0,684.9],[1084.7,675.7],[1093.6,664.3],[1100.0,650.0],[1103.3,632.0],[1103.2,610.8],[1100.8,587.6],[1096.7,563.6],[1092.0,540.0],[1086.2,516.4],[1078.9,492.1],[1070.4,467.6],[1061.3,443.4],[1052.0,420.0],[1042.7,396.8],[1032.9,373.4],[1022.7,350.9],[1011.7,330.1],[1000.0,312.0],[987.5,296.8],[974.3,283.7],[960.3,272.7],[945.6,263.5],[930.0,256.0],[913.1,250.3]],"mrtav":[[709.0,633.6],[640,722],[570,748],[508,768],[490,798],[486,819]],"fatav":[[1076,304],[900,250],[700,240],[600,300],[560,420],[530,600],[505,740],[486,819]],"pk0":[[677.5,1261.5],[684.6,1281.9],[691.7,1299.6],[698.8,1315.8],[705.4,1331.3],[711.4,1347.2],[716.7,1364.5],[722.2,1388.9],[725.2,1403.5],[728.2,1417.9],[731.1,1432.2],[734.0,1446.3],[736.9,1460.4],[739.9,1474.4],[742.8,1488.4],[745.9,1502.4],[749.0,1516.4],[752.3,1530.6],[755.7,1544.9],[759.2,1559.3],[763.0,1574.0],[765.7,1591.6],[764.6,1606.8],[756.6,1624.8],[742.2,1636.9],[722.5,1643.2],[705.5,1644.9],[686.9,1644.5],[669.0,1641.4],[651.4,1636.0],[634.0,1628.7],[616.6,1619.7],[598.9,1609.5],[578.6,1597.3],[555.5,1584.6],[532.3,1572.4],[509.5,1560.4],[487.4,1548.0],[466.5,1535.0],[447.0,1520.7],[428.0,1504.1],[408.7,1486.9],[390.5,1470.2],[373.5,1453.8],[358.0,1437.1],[344.1,1420.1],[332.2,1402.3],[327.0,1393.0]],"pk1":[[340.0,1412.0],[336.2,1398.2],[336.0,1383.7],[338.6,1368.0],[343.0,1350.4],[348.1,1330.3],[353.1,1307.0],[357.0,1280.0]],"pk2":[[1133.0,1245.0],[1127.1,1232.1],[1119.8,1219.4],[1111.7,1206.2],[1103.0,1191.9],[1094.2,1175.5],[1085.8,1156.5],[1078.0,1134.0]],"pk3":[[1089.5,1374.4],[1087.9,1358.0],[1085.5,1342.7],[1082.4,1328.1],[1078.4,1314.1],[1073.7,1300.4],[1068.1,1286.8],[1065.0,1280.0]],"pk4":[[1053.0,1449.0],[1047.7,1432.9],[1044.1,1415.7],[1041.6,1398.1],[1039.4,1380.7],[1036.9,1364.0],[1033.3,1348.6],[1028.0,1335.0],[1022.6,1321.9],[1018.8,1305.0],[1019.3,1288.1],[1023.0,1275.0]],"pk5":[[1034.9,1343.3],[1042.2,1322.9],[1046.3,1305.7],[1047.8,1290.6],[1045.7,1270.2],[1042.0,1256.6],[1037.0,1242.0]],"pk6":[[733.4,1451.0],[725.6,1469.4],[714.9,1483.7],[702.1,1494.5],[687.9,1502.3],[673.1,1507.8],[658.2,1511.6],[643.0,1514.9],[628.0,1521.9],[613.9,1531.7],[600.4,1542.8],[587.0,1553.4],[573.5,1562.2],[559.4,1567.3],[552.0,1568.0]],"pk7":[[383.8,1384.4],[393.3,1367.2],[404.2,1353.2],[417.2,1341.8],[432.4,1332.0],[438.0,1329.0]],"pk8":[[740.0,1494.0],[730.9,1506.3],[728.5,1521.9],[727.1,1536.4],[723.0,1554.0],[714.8,1565.8],[701.1,1574.8],[684.5,1580.4],[667.8,1581.8],[658.0,1580.0]],"pk9":[[1038.0,1494.0],[1020.3,1491.0],[1003.9,1483.2],[989.8,1470.5],[978.9,1452.7],[974.0,1438.0],[968.2,1419.2],[960.4,1401.5],[951.9,1384.6],[943.7,1368.4],[939.0,1358.0]],"pk10":[[944.7,1369.5],[943.6,1388.8],[945.4,1405.3],[948.8,1423.6],[953.0,1443.6],[954.1,1465.8],[951.3,1488.4],[945.0,1510.2],[935.5,1530.0],[923.2,1546.4],[908.3,1558.2],[900.0,1562.0]],"pk11":[[327.0,1386.0],[315.8,1372.3],[306.4,1356.7],[299.0,1338.9],[293.6,1318.8],[291.0,1304.0]],"pk12":[[659.0,1348.0],[650.5,1359.7],[632.8,1378.0],[614.7,1391.6],[596.5,1402.4],[578.8,1412.6],[562.1,1424.5],[546.9,1440.1],[536.8,1455.0],[524.8,1470.9],[514.9,1481.5],[503.8,1491.8],[491.5,1501.3],[478.2,1509.5],[464.0,1516.0]],"pk13":[[885.5,1443.1],[894.0,1426.5],[898.9,1406.7],[900.6,1392.5],[901.1,1378.1],[900.4,1362.4],[898.1,1346.3],[894.7,1331.2],[890.9,1317.0],[887.0,1303.3],[883.5,1289.7],[880.0,1269.0]],"pk14":[[901.0,1371.0],[911.9,1358.7],[919.9,1346.8],[927.4,1329.9],[930.3,1314.5],[929.0,1297.0]],"pk15":[[563.0,1371.0],[548.0,1363.4],[535.5,1355.0],[520.8,1340.9],[510.1,1324.4],[502.8,1305.1],[501.0,1298.0]],"pk16":[[831.0,1280.0],[845.0,1281.9],[858.9,1270.8],[863.5,1255.2],[864.5,1234.2],[861.8,1208.5],[859.1,1194.1],[855.5,1178.9],[851.0,1163.0]],"pk17":[[1017.0,1264.0],[1013.5,1247.7],[1009.1,1232.0],[1004.3,1216.7],[999.5,1201.6],[995.1,1186.4],[991.4,1171.0],[989.0,1155.0]],"pk18":[[629.0,1336.0],[616.7,1322.1],[608.1,1307.5],[600.8,1292.3],[592.8,1276.6],[586.0,1266.0]]},"pt":{"sa":[258,334],"pac":[872,508],"fat":[1076,304],"pvc":[300,1500],"esc":[772,1104],"rvot":[681,968],"vc":[720,1200],"nrtA":[434,706],"apA":[1190,588],"scarExit":[1146.7,1237.8],"scarIn":[1251.8,1262.8]},"af":[[650,262,470,440],[300,470,270,370]],"stat":{"avnrt":"<style>#arr-lab .avnl{display:none}</style><!--top--><g font-size=\"38\" fill=\"#222\" stroke=\"#fff\" stroke-width=\"8\" stroke-opacity=\".8\" style=\"paint-order:stroke\"><path d=\"M396,668 L432,704 M338,868 L380,896\" stroke=\"#fff\" stroke-width=\"13\" stroke-linecap=\"round\" fill=\"none\" stroke-opacity=\".9\"/><path d=\"M396,668 L432,704 M338,868 L380,896\" stroke=\"#7a3fb0\" stroke-width=\"7.5\" stroke-linecap=\"round\" fill=\"none\" stroke-opacity=\"1\"/><text x=\"286\" y=\"664\" text-anchor=\"middle\">fast pathway</text><text x=\"226\" y=\"866\" text-anchor=\"middle\">slow pathway</text></g>","avrt":"<path d=\"M1214,748 L1218,694 L1206,628 L1190,588\" stroke=\"#7a1fa2\" stroke-width=\"22\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\" opacity=\".55\"/><!--top--><g font-size=\"38\" fill=\"#222\" stroke=\"#fff\" stroke-width=\"8\" stroke-opacity=\".8\" style=\"paint-order:stroke\"><path d=\"M1118,606 L1186,634\" stroke=\"#fff\" stroke-width=\"13\" stroke-linecap=\"round\" fill=\"none\" stroke-opacity=\".9\"/><path d=\"M1118,606 L1186,634\" stroke=\"#7a3fb0\" stroke-width=\"7.5\" stroke-linecap=\"round\" fill=\"none\" stroke-opacity=\"1\"/><text x=\"1022\" y=\"596\" text-anchor=\"middle\">accessory</text><text x=\"1022\" y=\"636\" text-anchor=\"middle\">pathway</text></g>","fat":"<!--top--><g font-size=\"38\" fill=\"#222\" stroke=\"#fff\" stroke-width=\"8\" stroke-opacity=\".8\" style=\"paint-order:stroke\"><path d=\"M1004,300 L1042,302\" stroke=\"#fff\" stroke-width=\"13\" stroke-linecap=\"round\" fill=\"none\" stroke-opacity=\".9\"/><path d=\"M1004,300 L1042,302\" stroke=\"#7a3fb0\" stroke-width=\"7.5\" stroke-linecap=\"round\" fill=\"none\" stroke-opacity=\"1\"/><text x=\"826\" y=\"312\" text-anchor=\"middle\">atrial ectopic focus</text></g>","lamrt":"<style>#arr-lab .lbbl{display:none}</style><!--top--><g font-size=\"38\" fill=\"#222\" stroke=\"#fff\" stroke-width=\"8\" stroke-opacity=\".8\" style=\"paint-order:stroke\"><text x=\"960\" y=\"850\" text-anchor=\"middle\">mitral valve</text></g>","ivt":"<g stroke-linejoin=\"round\"><path d=\"M1125,1478L1140,1485L1149,1484L1158,1480L1165,1476L1172,1472L1179,1464L1186,1454L1194,1444L1201,1432L1209,1417L1216,1399L1225,1381L1233,1359L1244,1328L1260,1265L1272,1202L1277,1170L1280,1143L1280,1121L1280,1103L1279,1086L1278,1071L1276,1060L1273,1051L1270,1040L1266,1028L1261,1021L1255,1019L1246,1020L1230,1019L1215,1019L1206,1022L1199,1024L1194,1026L1188,1030L1183,1040L1179,1051L1174,1062L1170,1074L1167,1090L1164,1109L1161,1129L1157,1151L1151,1180L1139,1237L1125,1291L1116,1321L1109,1345L1104,1364L1101,1381L1098,1396L1095,1411L1094,1423L1095,1432L1096,1440L1098,1448L1102,1454L1107,1459L1113,1466Z\" fill=\"#d9c3b8\" stroke=\"#9a857b\" stroke-width=\"3\" opacity=\".93\"/><path d=\"M1145,1223L1138,1251L1253,1279L1260,1249Z\" fill=\"#f0a89b\" opacity=\".95\"/><path d=\"M1203,1235L1213,1241L1219,1239L1224,1234L1228,1231L1232,1229L1235,1225L1239,1219L1242,1215L1245,1209L1247,1202L1250,1192L1253,1185L1256,1177L1260,1162L1263,1132L1265,1103L1265,1090L1265,1079L1264,1071L1263,1063L1263,1055L1263,1047L1261,1042L1258,1039L1256,1033L1255,1025L1252,1020L1247,1021L1241,1023L1230,1024L1220,1025L1214,1027L1210,1028L1206,1025L1202,1025L1199,1030L1197,1037L1194,1041L1191,1044L1189,1051L1187,1061L1186,1073L1185,1084L1184,1098L1182,1123L1178,1148L1175,1162L1173,1175L1173,1183L1174,1190L1174,1197L1173,1205L1174,1210L1177,1213L1179,1216L1182,1219L1186,1221L1190,1221L1194,1226Z\" fill=\"#8f8f8f\" stroke=\"#5e5e5e\" stroke-width=\"3.5\"/><path d=\"M1128,1471L1139,1472L1144,1473L1148,1475L1153,1474L1158,1468L1162,1463L1165,1462L1168,1463L1172,1459L1176,1453L1181,1445L1185,1435L1189,1423L1194,1408L1203,1383L1212,1357L1216,1343L1218,1333L1219,1325L1221,1315L1223,1305L1224,1296L1223,1290L1222,1285L1220,1282L1216,1282L1211,1283L1208,1279L1205,1272L1195,1268L1184,1268L1179,1268L1174,1266L1171,1265L1167,1267L1163,1271L1160,1274L1156,1281L1153,1290L1150,1298L1146,1304L1143,1309L1139,1318L1134,1332L1126,1357L1117,1383L1112,1397L1109,1407L1107,1416L1105,1424L1105,1431L1107,1434L1108,1437L1108,1444L1106,1453L1106,1459L1109,1462L1113,1465L1117,1469Z\" fill=\"#8f8f8f\" stroke=\"#5e5e5e\" stroke-width=\"3.5\"/><path d=\"M1190,1208 L1204,1164\" stroke=\"#c9c9c9\" stroke-width=\"4\" stroke-linecap=\"round\" opacity=\".7\"/><path d=\"M1227,1184 L1226,1137\" stroke=\"#c9c9c9\" stroke-width=\"4\" stroke-linecap=\"round\" opacity=\".7\"/><path d=\"M1213,1142 L1228,1097\" stroke=\"#c9c9c9\" stroke-width=\"4\" stroke-linecap=\"round\" opacity=\".7\"/><path d=\"M1241,1104 L1241,1058\" stroke=\"#c9c9c9\" stroke-width=\"4\" stroke-linecap=\"round\" opacity=\".7\"/><path d=\"M1202,1091 L1212,1045\" stroke=\"#c9c9c9\" stroke-width=\"4\" stroke-linecap=\"round\" opacity=\".7\"/><path d=\"M1172,1285 L1165,1330\" stroke=\"#c9c9c9\" stroke-width=\"4\" stroke-linecap=\"round\" opacity=\".7\"/><path d=\"M1195,1322 L1173,1364\" stroke=\"#c9c9c9\" stroke-width=\"4\" stroke-linecap=\"round\" opacity=\".7\"/><path d=\"M1164,1354 L1158,1401\" stroke=\"#c9c9c9\" stroke-width=\"4\" stroke-linecap=\"round\" opacity=\".7\"/><path d=\"M1174,1400 L1154,1442\" stroke=\"#c9c9c9\" stroke-width=\"4\" stroke-linecap=\"round\" opacity=\".7\"/><path d=\"M1133,1396 L1122,1441\" stroke=\"#c9c9c9\" stroke-width=\"4\" stroke-linecap=\"round\" opacity=\".7\"/></g><!--top--><g font-size=\"38\" fill=\"#222\" stroke=\"#fff\" stroke-width=\"8\" stroke-opacity=\".8\" style=\"paint-order:stroke\"><path d=\"M1189,1099 L1040,1118 M1189,1247 L1010,1300\" stroke=\"#fff\" stroke-width=\"13\" stroke-linecap=\"round\" fill=\"none\" stroke-opacity=\".9\"/><path d=\"M1189,1099 L1040,1118 M1189,1247 L1010,1300\" stroke=\"#7a3fb0\" stroke-width=\"7.5\" stroke-linecap=\"round\" fill=\"none\" stroke-opacity=\"1\"/><text x=\"960\" y=\"1112\" text-anchor=\"middle\">scar</text><text x=\"900\" y=\"1312\" text-anchor=\"middle\">channel</text></g>"},"labels":"<g font-size=\"38\" stroke-width=\"8\"><path d=\"M252,236 L258,296 M668,752 L624,812 M588,1000 L626,1000 M846,1706 L880,1612\" stroke=\"#fff\" stroke-width=\"13\" stroke-linecap=\"round\" fill=\"none\" stroke-opacity=\".9\"/><path d=\"M252,236 L258,296 M668,752 L624,812 M588,1000 L626,1000 M846,1706 L880,1612\" stroke=\"#7a3fb0\" stroke-width=\"7.5\" stroke-linecap=\"round\" fill=\"none\" stroke-opacity=\"1\"/><path class=\"lbbl\" d=\"M786,858 L726,922\" stroke=\"#fff\" stroke-width=\"13\" stroke-linecap=\"round\" fill=\"none\" stroke-opacity=\".9\"/><path class=\"lbbl\" d=\"M786,858 L726,922\" stroke=\"#7a3fb0\" stroke-width=\"7.5\" stroke-linecap=\"round\" fill=\"none\" stroke-opacity=\"1\"/><path class=\"avnl\" d=\"M370,762 L450,776\" stroke=\"#fff\" stroke-width=\"13\" stroke-linecap=\"round\" fill=\"none\" stroke-opacity=\".9\"/><path class=\"avnl\" d=\"M370,762 L450,776\" stroke=\"#7a3fb0\" stroke-width=\"7.5\" stroke-linecap=\"round\" fill=\"none\" stroke-opacity=\"1\"/><text x=\"250\" y=\"226\" text-anchor=\"middle\">sinus node</text><text x=\"294\" y=\"774\" text-anchor=\"middle\" class=\"avnl\">AV node</text><text x=\"738\" y=\"744\" text-anchor=\"middle\">His bundle</text><text x=\"418\" y=\"1012\" text-anchor=\"middle\">right bundle branch</text><text x=\"952\" y=\"852\" text-anchor=\"middle\" class=\"lbbl\">left bundle branch</text><text x=\"846\" y=\"1742\" text-anchor=\"middle\">Purkinje fibres</text></g>","ss":4.0,"rs":4.0,"clipFromHeart":false,"wr":{"fat":1221,"A":998,"V":822,"pac":940,"pvc":1258,"esc":804,"nrt":836,"ap":1197,"rvot":861,"scar":1194},"ext":[["pk0",44.4,96.3,22],["pk1",95.1,104.8,17],["pk2",67.9,73.2,17],["pk3",62.9,67.1,17],["pk4",60.2,68.0,17],["pk5",65.0,70.7,17],["pk6",55.6,71.7,17],["pk7",67.1,71.7,17],["pk8",58.1,68.1,17],["pk9",58.2,66.0,17],["pk10",65.5,77.1,22],["pk11",96.3,102.8,17],["pk12",48.5,63.5,17],["pk13",71.8,87.0,22],["pk14",78.2,86.9,17],["pk15",52.6,58.4,17],["pk16",40.4,46.6,22],["pk17",68.0,74.1,17],["pk18",49.0,53.8,17]],"sw":3.2,"ws":17};                           // the heart drawing: routes, special spots, labels (models/*.json)
  var Z = M.ss, IW = 3.9 * Z, HEAD = 9 * Z, WMIN = 0.3, TAIL = 130, SW = M.sw || 1;   // SW: scale of the thin outlines (large drawings)
  function wr(k, d) { return (M.wr && M.wr[k]) || d; }   // radius of a wave through the muscle: from the model when given

  // ------------------------------------------------------------------ routes in the heart (coordinates of the ECGpedia drawing)
  var PT = M.routes, SA = M.pt.sa;
  function mk(p) { var c = [0]; for (var i = 1; i < p.length; i++) c.push(c[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { p: p, c: c, L: c[c.length - 1] }; }
  var P = {}; Object.keys(PT).forEach(function (k) { P[k] = mk(PT[k]); });

  // ------------------------------------------------------------------ building a rhythm: impulse routes, spread through the muscle, ECG
  var S;
  function seg(p, t0, t1, o) { o = o || {}; S.segs.push({ q: typeof p === 'string' ? P[p] : mk(p), t0: t0, t1: t1, f0: o.f0 || 0, f1: o.f1 === undefined ? 1 : o.f1, end: o.end || null, linger: o.linger || 0, tail: o.tail || TAIL, hs: o.hs || HEAD }); }
  function wave(clip, c, t0, dur, r, r0) { S.waves.push({ clip: clip, c: c, t0: t0, dur: dur, r: r, r0: r0 || 0 }); }      // r0: radius at which the wave front starts
  function fire(c, t) { S.fires.push({ c: c, t: t }); }
  var LI = 0;                                   // the lead that g() adds to (rhythms shown in more than one lead)
  function g(c, a, s) { S.comps.push([c, a, s, LI]); }
  function pWave(t, kind) { if (kind === 'ect') { g(t + 42, -0.09, 16); g(t + 74, 0.05, 13); } else if (kind === 'retro') g(t, -0.12, 14); else if (kind === 'v1') { g(t + 44, 0.07, 13); g(t + 72, -0.05, 13); } else g(t + 50, 0.12, 20); }
  function qrs(t, kind, rr) {                    // lead II; t = start of the QRS; rr = cycle length, sets the place of the T wave
    var f = clamp01(((rr || 750) - 333) / 417), tT = 190 + 100 * f, sT = 34 + 20 * f;
    if (kind === 'wn') { g(t + 22, 0.12, 11); g(t + 78, -1.05, 30); g(t + 146, 0.1, 16); g(t + tT + 45, 0.36, sT + 4); }            // wide, mainly negative
    else if (kind === 'wp') { g(t + 68, 1.12, 29); g(t + 138, -0.22, 19); g(t + tT + 50, -0.36, sT + 4); }                          // wide, positive
    else if (kind === 'esc') { g(t + 62, 0.85, 27); g(t + 128, -0.2, 18); g(t + tT + 60, -0.3, sT + 6); }                           // escape beat
    else if (kind === 'v1l') { g(t + 14, 0.08, 6); g(t + 72, -1.15, 27); g(t + 152, 0.1, 22); g(t + tT + 55, 0.34, sT + 6); }      // lead V1 in left bundle branch block: small r, deep broad S, upright T
    else if (kind === 'v1r') { g(t + 16, 0.22, 7); g(t + 42, -0.4, 9); g(t + 92, 0.95, 17); g(t + tT + 40, -0.22, sT + 2); }      // lead V1 in right bundle branch block: rSR', inverted T
    else { g(t + 12, -0.07, 6); g(t + 34, 1, 8.5); g(t + 56, -0.2, 7.5); if (kind === 'rb') g(t + 80, -0.3, 16); g(t + tT, 0.28, sT); }   // narrow (rb: with a broad S wave)
    S.qrs.push(t);
  }
  function atria(tP, o) {                        // sinus node fires at tP; returns the moment the impulse reaches the AV node
    o = o || {};
    fire(SA, tP); seg('tr1', tP + 5, tP + 70); seg('tr2', tP + 5, tP + 70); seg('tr3', tP + 5, tP + 70);
    seg('bach', tP + 5, tP + 58); seg('bachA', tP + 58, tP + 76); seg('bachB', tP + 58, tP + 78);
    wave('A', SA, tP, 95, wr('A', 270 * M.rs)); pWave(tP, o.p);
    return tP + 70;
  }
  function vent(t, lbbEnd) {                     // from the start of the His bundle to the ventricles; returns the start of the QRS
    seg('his', t, t + 25); seg('lbb', t + 25, lbbEnd || t + 72, { tail: 110 }); seg('rbb', t + 25, t + 72, { tail: 110 });
    if (M.ext) M.ext.forEach(function (b) { seg(b[0], t + b[1], t + b[2], { tail: 90, hs: b[3] }); });   // Purkinje branches of the drawing: [route, start, end, size of the arrow head]
    else { seg('lbbA', t + 30, t + 54); seg('lbbS', t + 36, t + 54); }
    wave('V', M.pt.vc, t + 30, 70, wr('V', 190 * M.rs));
    return t + 30;
  }
  // bundle branch block: which Purkinje branches belong to which bundle, and how far the muscle wave has to travel
  function dTo(q, k) { var p = P[k].p, m = 1e9, i; for (i = 0; i < p.length; i++) m = Math.min(m, Math.hypot(p[i][0] - q[0], p[i][1] - q[1])); return m; }
  var XS = { lbb: [], rbb: [] }, TREE = { lbb: ['lbb'], rbb: ['rbb'] };      // a branch belongs to the bundle whose tree it grows from (trunk or an earlier branch)
  if (M.ext) M.ext.slice().sort(function (a, b) { return a[1] - b[1]; }).forEach(function (b) {
    var q = P[b[0]].p[0], d = {}; ['lbb', 'rbb'].forEach(function (k) { d[k] = Math.min.apply(null, TREE[k].map(function (r) { return dTo(q, r); })); });
    var sd = d.lbb <= d.rbb ? 'lbb' : 'rbb'; XS[sd].push(b); TREE[sd].push(b[0]);
  });
  function sidePts(k) { var o = P[k].p.slice(Math.floor(P[k].p.length / 3)); XS[k].forEach(function (b) { o = o.concat(P[b[0]].p); }); if (!M.ext && k === 'lbb') o = o.concat(P.lbbA.p, P.lbbS.p); return o; }
  function reach(c, pts) { var m = 0, i; for (i = 0; i < pts.length; i++) m = Math.max(m, Math.hypot(pts[i][0] - c[0], pts[i][1] - c[1])); return m; }
  function ventBlock(t, bl) {                    // bl: the blocked bundle branch ('lbb' or 'rbb'); returns the start of the QRS
    var ok = bl === 'lbb' ? 'rbb' : 'lbb', own = sidePts(ok), c = [0, 0];
    own.forEach(function (q) { c[0] += q[0] / own.length; c[1] += q[1] / own.length; });
    seg('his', t, t + 25); seg(ok, t + 25, t + 72, { tail: 110 });
    seg(bl, t + 25, t + 36, { f1: 0.09, end: 'block', linger: 300 });
    if (M.ext) XS[ok].forEach(function (b) { seg(b[0], t + b[1], t + b[2], { tail: 90, hs: b[3] }); });
    else if (ok === 'lbb') { seg('lbbA', t + 30, t + 54); seg('lbbS', t + 36, t + 54); }
    var d0 = Math.hypot(c[0] - M.pt.vc[0], c[1] - M.pt.vc[1]);
    wave('V', c, t + 30, 55, Math.max(reach(c, own) * 1.1, d0));                // the ventricle of the healthy bundle branch: fast, through the Purkinje fibres
    wave('V', c, t + 78, 95, reach(c, sidePts(bl)) * 1.15, d0 * 0.85);           // then slowly, from muscle cell to muscle cell, through the septum into the other ventricle
    return t + 30;
  }
  function av(tA, delay, block) {                // through the AV node (delay in ms) and on; block: 'avn' or 'his'
    if (block === 'avn') { seg('avn', tA, tA + 45, { f1: 0.55, end: 'block', linger: 300 }); return null; }
    seg('avn', tA, tA + delay);
    if (block === 'his') { seg('his', tA + delay, tA + delay + 25, { f1: 0.92, end: 'block', linger: 300 }); return null; }
    return vent(tA + delay);
  }
  function sinusDissociated(n) {                 // the atria keep their own sinus rhythm; the impulses are stopped in the AV node
    for (var j = 0; j < n; j++) { var tP = 140 + j * L / n; av(atria(tP), 0, 'avn'); }
  }
  // VT from an infarct scar: the parts of the channel as [start, end as a share of the cycle, start, end as a fraction of the channel]. Slowest at the entrance, faster in the middle,
  // slow again at the exit; the outer loops are fast and fall inside the QRS (Anter 2016, Martin 2018; literature/NOTES_scar_vt.md). The channel takes 55% of the cycle.
  var CHP = [[0, 0.28, 0, 0.3], [0.28, 0.4, 0.3, 0.7], [0.4, 0.55, 0.7, 1]], CH = 0.55;
  var RH = {
    sinus: { chip: 'Sinus rhythm', name: 'Sinus rhythm', rate: '80 per minute',
      what: 'The sinus node fires about 60 to 100 times per minute. The impulse spreads over both atria and waits briefly in the AV node. Then it runs fast through the His bundle and the bundle branches to both ventricles.',
      ecg: 'A P wave before every QRS complex. The PR interval is the same in every beat (0.12 to 0.20 s). The QRS is narrow.',
      build: function () { for (var k = 0; k < 8; k++) { var tP = 100 + 750 * k; qrs(av(atria(tP), 60), 'n', 750); } } },
    pac: { chip: 'PAC', name: 'Premature atrial complex (PAC)', rate: 'extra beat from the atria',
      what: 'A spot in the atria fires early, before the sinus node does. The impulse takes the normal route to the ventricles. The sinus node is reset, so the next normal beat comes a little late.',
      ecg: 'An early P wave with a different shape, followed by a normal, narrow QRS.',
      stat: function () { return star(M.pt.pac); },
      notes: [{ t: 1400, text: 'early P wave, other shape', dy: -1 }],
      build: function () {
        var rr = 4700 / 6, F = M.pt.pac, ts = [100, 100 + rr], k, t = 100 + rr + 480;
        fire(F, t); wave('A', F, t, 95, wr('pac', 250 * M.rs * (M.clipFromHeart ? 1 : 1.5))); seg('pacav', t + 5, t + 60); pWave(t, 'ect'); qrs(av(t + 60, 75), 'n', 600);
        for (k = 0; k < 5; k++) ts.push(t + 820 + k * rr);
        ts.forEach(function (tP) { qrs(av(atria(tP), 60), 'n', rr); });
      } },
    pvc: { chip: 'PVC', name: 'Premature ventricular complex (PVC)', rate: 'extra beat from the ventricles',
      what: 'A spot in the ventricle fires early. The impulse spreads slowly from muscle cell to muscle cell, not through the fast conduction system. The next sinus impulse finds the AV node and ventricles not yet recovered, and is blocked.',
      ecg: 'An early, wide QRS without a P wave before it. Then a pause, after which the sinus rhythm goes on in step.',
      stat: function () { return star(M.pt.pvc); },
      notes: [{ t: 1500, text: 'wide QRS, no P wave before it', dy: -1 }],
      build: function () {
        for (var k = 0; k < 8; k++) {
          var tP = 100 + 750 * k, tA = atria(tP);
          if (k === 2 || k === 6) { av(tA, 0, 'avn'); var t = tP - 180; fire(M.pt.pvc, t); wave('V', M.pt.pvc, t, 150, wr('pvc', 210 * M.rs)); qrs(t, 'wn', 750); }
          else qrs(av(tA, 60), 'n', 750);
        }
      } },
    avb1: { chip: '1st degree', name: 'First-degree AV block', rate: '80 per minute',
      what: 'Every impulse reaches the ventricles, but the AV node conducts slowly.',
      ecg: 'The PR interval is longer than 0.20 s and the same in every beat. No beat is dropped.',
      notes: [{ t: 1780, text: 'long PR interval', dy: 1, span: [1600, 1920] }],
      build: function () { for (var k = 0; k < 8; k++) qrs(av(atria(100 + 750 * k), 220), 'n', 750); } },
    wenck: { chip: '2nd degree, type I', name: 'Second-degree AV block, type I (Wenckebach)', rate: 'atria 80 per minute',
      what: 'The AV node conducts a little more slowly with every beat, until one impulse is blocked. The node then has time to recover and the cycle starts again. The block is usually in the AV node itself.',
      ecg: 'The PR interval gets longer beat by beat. Then a P wave is not followed by a QRS. The beats come in groups.',
      notes: [{ t: 2400, text: 'P wave without QRS', dy: -1 }],
      build: function () { var d = [80, 160, 220, -1]; for (var k = 0; k < 8; k++) { var tA = atria(100 + 750 * k), dd = d[k % 4]; if (dd < 0) av(tA, 0, 'avn'); else qrs(av(tA, dd), 'n', 750); } } },
    mobitz: { chip: '2nd degree, type II', name: 'Second-degree AV block, type II (Mobitz II)', rate: 'atria 80 per minute',
      what: 'Now and then an impulse is suddenly blocked, without warning. The block is usually below the AV node, in the His bundle or the bundle branches. It can progress to complete block.',
      ecg: 'The PR interval is constant. Suddenly a P wave is not followed by a QRS. The QRS is often wide.',
      notes: [{ t: 1650, text: 'P wave without QRS, PR was constant', dy: -1 }],
      build: function () { for (var k = 0; k < 8; k++) { var tA = atria(100 + 750 * k); if (k === 2 || k === 6) av(tA, 60, 'his'); else qrs(av(tA, 60), 'rb', 750); } } },
    avb3: { chip: '3rd degree', name: 'Third-degree (complete) AV block', rate: 'atria 70, ventricles 40 per minute',
      what: 'No impulse passes from the atria to the ventricles. A slower pacemaker below the block takes over: an escape rhythm. The atria and the ventricles beat independently.',
      ecg: 'P waves and QRS complexes have no fixed relation. There are more P waves than QRS complexes. The escape rhythm is slow and regular, and wide when it comes from the ventricle.',
      stat: function () { return star(M.pt.esc); },
      notes: [{ t: 1007, text: 'P waves march through, independent of the QRS', dy: -1 }],
      build: function () {
        for (var j = 0; j < 7; j++) av(atria(100 + j * L / 7), 60, 'his');
        for (var k = 0; k < 4; k++) { var t = 420 + 1500 * k; fire(M.pt.esc, t); wave('V', M.pt.esc, t, 120, wr('esc', 200 * M.rs)); qrs(t, 'esc', 1100); }
      } },
    lbbb: { chip: 'LBBB', name: 'Left bundle branch block (LBBB)', rate: '80 per minute', lead: 'V1',
      what: 'The impulse cannot pass through the left bundle branch. The right ventricle is activated normally through the right bundle branch. From there the impulse spreads slowly, from muscle cell to muscle cell, through the septum to the left ventricle, which is activated late.',
      ecg: 'The QRS is wide: 0.12 s or more. In lead V1 it is mainly negative (a deep, broad S wave). In leads I and V6 it is a broad, notched R wave without a Q wave. The ST segment and the T wave point away from the QRS.',
      notes: [{ t: 1798, text: 'wide QRS, negative in V1', dy: -1 }],
      build: function () { for (var k = 0; k < 8; k++) { var tA = atria(100 + 750 * k, { p: 'v1' }); seg('avn', tA, tA + 60); qrs(ventBlock(tA + 60, 'lbb'), 'v1l', 750); } } },
    rbbb: { chip: 'RBBB', name: 'Right bundle branch block (RBBB)', rate: '80 per minute', lead: 'V1',
      what: 'The impulse cannot pass through the right bundle branch. The left ventricle and the septum are activated normally. The right ventricle is activated late, by slow spread through the muscle.',
      ecg: 'The QRS is wide: 0.12 s or more. Lead V1 shows an rSR′ pattern: a small r wave, an S wave and a late, broad second R wave. Leads I and V6 show a broad S wave at the end of the QRS.',
      notes: [{ t: 1852, text: 'rSR′ in V1', dy: -1 }],
      build: function () { for (var k = 0; k < 8; k++) { var tA = atria(100 + 750 * k, { p: 'v1' }); seg('avn', tA, tA + 60); qrs(ventBlock(tA + 60, 'rbb'), 'v1r', 750); } } },
    fat: { chip: 'Focal AT', name: 'Focal atrial tachycardia (focal AT)', rate: '130 per minute', need: 'fatav',
      what: 'One spot in the atria fires fast and regularly, faster than the sinus node, which gets no chance to fire. Every impulse spreads over the atria from that spot and takes the normal route to the ventricles. Common spots are the pulmonary veins in the left atrium, as here, and the crista terminalis in the side wall of the right atrium. After an ablation for atrial fibrillation a focal tachycardia often comes from the left atrium, for example from a pulmonary vein that conducts again. The tachycardia often speeds up when it starts and slows down before it stops.',
      ecg: 'A fast, regular rhythm with a P wave before every QRS. The P wave has a different shape from the sinus P wave: here it is broad and notched in lead II, because the left atrium is activated first and the right atrium late. Unlike in atrial flutter, the ECG is flat between the atrial waves; at this rate the P wave follows directly on the T wave. The QRS is narrow.',
      stat: function () { return star(M.pt.fat); },
      notes: [{ t: 1479, text: 'broad, notched P wave before every QRS', dy: 1 }],
      build: function () {
        var p = L / 13, F = M.pt.fat, k, t;       // P wave: one part for the left atrium, a later one for the right atrium (as in the chart of atrial extra beats)
        for (k = 0; k < 13; k++) { t = k * p + 40; fire(F, t); wave('A', F, t, 116, wr('fat', 250 * M.rs)); seg('fatav', t + 5, t + 85); g(t + 34, 0.115, 14); g(t + 74, 0.105, 17); qrs(av(t + 85, 60), 'n', p); }
      } },
    lamrt: { chip: 'Macro-re-entry AT', name: 'Macro-re-entrant atrial tachycardia (atypical flutter)', rate: 'atria 240, ventricles 60 per minute', need: 'mrt',
      what: 'One impulse circles through the atrium along a fixed route, but not round the tricuspid valve as in typical flutter. It is often seen in the left atrium after an ablation for atrial fibrillation, and also after heart surgery: scars and ablation lines form the circuit. Here it runs round the mitral valve; another common circuit runs over the roof, round the pulmonary veins. The AV node lets only some of the rounds through: here one in four.',
      ecg: 'Regular atrial waves, but not the typical sawtooth. Their shape depends on the circuit: here they are positive in lead II, with a flat piece in between. The ECG alone cannot tell where the circuit runs.',
      notes: [{ t: 1375, text: 'regular atrial waves, no sawtooth', dy: 1 }],
      build: function () {
        var p = L / 24, k;
        for (k = 0; k < 24; k++) {
          seg('mrt', k * p, (k + 1) * p, { tail: 95 });
          var tA = k * p + 0.36 * p;
          if (k % 4 === 1) { seg('mrtav', tA, tA + 30); qrs(av(tA + 30, 70), 'n', 1000); } else seg('mrtav', tA, tA + 30, { f1: 0.85, end: 'block', linger: 50, tail: 60 });
        }
        S.base = function (tt) { var x = ((tt + 0.9 * p) % p) / p, s = x < 0.62 ? Math.sin(Math.PI * x / 0.62) : 0; return 0.115 * s * s - 0.012; };
      } },
    af: { chip: 'Atrial fibrillation', name: 'Atrial fibrillation', rate: 'ventricles about 90 per minute, irregular',
      what: 'Many chaotic impulses move through the atria, often started from the pulmonary veins. The atria no longer contract. The AV node lets impulses through at irregular moments.',
      ecg: 'No P waves and a restless baseline. The QRS complexes are narrow and completely irregular.',
      notes: [{ t: 2330, text: 'no P waves, irregular rhythm', dy: -1 }],
      build: function () {
        var rr = [560, 820, 480, 900, 640, 540, 860, 700, 500], t = 260, i, r = rng(7), k;
        for (i = 0; i < rr.length; i++) { qrs(av(t - 95, 60), 'n', rr[i]); t += rr[i]; }
        for (k = 0; k < 190; k++) {                // short chaotic wavelets in both atria
          var q = M.af[r() < 0.55 ? 0 : 1], c = [q[0] + r() * q[2], q[1] + r() * q[3]], a = r() * 6.283, d = (9 + r() * 6) * Z, b = (r() - 0.5) * 12 * Z, t0 = k * L / 190 + r() * 25;
          seg([[c[0] - Math.cos(a) * d, c[1] - Math.sin(a) * d], [c[0] - Math.sin(a) * b, c[1] + Math.cos(a) * b], [c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d]], t0, t0 + 170, { tail: 120, hs: 6 * Z });
        }
        var ph = [r() * 6.283, r() * 6.283, r() * 6.283, r() * 6.283];
        S.base = function (tt) { var x = 2 * Math.PI * tt / L; return 0.035 * Math.sin(33 * x + ph[0]) + 0.03 * Math.sin(41 * x + ph[1]) + 0.024 * Math.sin(47 * x + ph[2]) + 0.018 * Math.sin(53 * x + ph[3]); };
      } },
    afl: { chip: 'Atrial flutter', name: 'Atrial flutter', rate: 'atria 320, ventricles 80 per minute',
      what: 'One impulse circles around the tricuspid valve in the right atrium, about 300 times per minute. The AV node lets only some of the rounds through: here one in four. Often it is one in two, which gives a heart rate of about 150 per minute.',
      ecg: 'Sawtooth flutter waves instead of P waves, best seen in leads II, III and aVF. The rhythm is usually regular.',
      notes: [{ t: 1250, text: 'sawtooth flutter waves', dy: 1 }],
      build: function () {
        var p = L / 32, k;
        for (k = 0; k < 32; k++) {
          seg('fl', k * p, (k + 1) * p, { tail: 85 });
          var tA = k * p + 0.36 * p;
          if (k % 4 === 1) { seg('flav', tA, tA + 22); qrs(av(tA + 22, 70), 'n', 750); } else seg('flav', tA, tA + 22, { f1: 0.8, end: 'block', linger: 50, tail: 60 });
        }
        S.base = function (tt) { var x = ((tt + 0.55 * p) % p) / p; return -0.2 * (x < 0.78 ? x / 0.78 : (1 - x) / 0.22) + 0.09; };
      } },
    avnrt: { chip: 'AVNRT', name: 'AV nodal re-entry tachycardia (AVNRT)', rate: '180 per minute',
      what: 'A small circuit in and around the AV node. The impulse goes down the slow pathway and back up the fast pathway, round and round. With every round the ventricles and the atria are activated at almost the same time.',
      ecg: 'A fast, regular rhythm with narrow QRS complexes. The P wave is hidden in the end of the QRS: a small extra “s” in lead II and an extra “r” in V1.',
      notes: [{ t: 1275, text: 'P wave hidden in the end of the QRS', dy: 1 }],
      build: function () {
        var p = L / 18, k;
        for (k = 0; k < 18; k++) {
          var t = k * p + 0.5 * p;
          if (P.nrtS) { seg('nrtS', k * p, t, { tail: 120 }); seg('nrtF', t, t + 32, { tail: 120 }); seg('nrtB', t + 32, (k + 1) * p, { tail: 120 }); }   // slow pathway down (slowly), fast pathway up (fast), back through the atrium
          else seg('nrt', k * p, (k + 1) * p, { tail: 120 });
          var tq = vent(t); wave('A', M.pt.nrtA, t + 20, 75, wr('nrt', 240 * M.rs * (M.clipFromHeart ? 1 : 1.5))); pWave(tq + 78, 'retro'); qrs(tq, 'n', p); }
      } },
    avrt: { chip: 'AVRT', name: 'AV re-entry tachycardia (AVRT)', rate: '180 per minute',
      what: 'A large circuit. The impulse goes down through the AV node to the ventricles, and back up to the atria through an extra connection between ventricle and atrium (accessory pathway), as in Wolff-Parkinson-White syndrome.',
      ecg: 'A fast, regular rhythm with narrow QRS complexes. The P wave comes clearly after the QRS, in the ST segment.',
      notes: [{ t: 1235, text: 'P wave after the QRS', dy: 1 }],
      build: function () {
        var p = L / 18, k;
        for (k = 0; k < 18; k++) {
          var t0 = k * p; seg('avn', t0, t0 + 70); var tq = P.apv ? vent(t0 + 70) : vent(t0 + 70, t0 + 172);
          if (P.apv) seg('apv', t0 + 142, t0 + 172);   // through the muscle from the end of the Purkinje fibres to the accessory pathway
          seg('ap', t0 + 172, t0 + 196); seg('laback', t0 + 196, t0 + p); wave('A', M.pt.apA, t0 + 196, 85, wr('ap', 250 * M.rs * (M.clipFromHeart ? 1 : 1.5))); pWave(tq + 132, 'retro'); qrs(tq, 'n', p);
        }
      } },
    ivt: { chip: 'VT after infarction', name: 'Ventricular tachycardia from an infarct scar', rate: '170 per minute',
      what: 'The scar of an old heart attack is not solid: strands of surviving muscle run through it. Here such a channel lies between two areas of dense scar. The impulse passes through the channel slowly, slowest where it enters and where it leaves. Outside the scar it travels fast: it spreads over both ventricles and at the same time runs round the scar on both sides, back to the entrance of the channel. This figure of eight is the most common form. The atria often keep their own, slower rhythm.',
      ecg: 'A fast rhythm with wide QRS complexes. The QRS starts when the impulse leaves the scar; its shape depends on that exit site. While the impulse is in the channel, too little muscle is active to show on the ECG: about half of every round is hidden. P waves, if you can see them, have no relation to the QRS.',
      notes: [{ t: 1610, text: 'wide QRS, here negative in lead II', dy: 1 }],
      build: function () {
        var p = L / 17, k, T0, tx;                 // tx: the moment the impulse leaves the scar; the QRS starts there
        for (k = 0; k < 17; k++) {
          T0 = k * p;
          if (P.scarCh) {                          // slowly through the channel in the scar, then fast round the scar on both sides, back to the entrance of the channel
            tx = T0 + CH * p; CHP.forEach(function (c) { seg('scarCh', T0 + c[0] * p, T0 + c[1] * p, { f0: c[2], f1: c[3], tail: 60, hs: 6 * Z }); }); seg('scarA', tx, T0 + p, { tail: 105, hs: 7 * Z }); seg('scarB', tx, T0 + p, { tail: 105, hs: 7 * Z });
          } else { seg('scar', T0, T0 + p, { tail: 125 }); tx = T0 + 0.34 * p; }
          wave('V', M.pt.scarExit, tx, 150, wr('scar', 215 * M.rs)); qrs(tx, 'wn', p);
        }
        sinusDissociated(7);
      } }
  };
  var GROUPS = [['', ['sinus']], ['Extra beats', ['pac', 'pvc']], ['AV block', ['avb1', 'wenck', 'mobitz', 'avb3']], ['Bundle branch block', ['lbbb', 'rbbb']], ['Atria', ['af', 'afl', 'fat', 'lamrt']], ['Re-entry', ['avnrt', 'avrt']], ['Ventricles', ['ivt']]];
  var FIRST = 'sinus', LABELS = null;
  /*VARIANT*/
  GROUPS.forEach(function (gr) { gr[1] = gr[1].filter(function (k) { return !RH[k].need || P[RH[k].need]; }); });      // a rhythm that needs a route the drawing does not have is left out
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function star(c) {                             // marks the spot of an extra pacemaker
    var o = '', i, a, r;
    for (i = 0; i < 10; i++) { a = -Math.PI / 2 + i * Math.PI / 5; r = (i % 2 ? 3.2 : 7.5) * Z; o += (i ? 'L' : 'M') + (c[0] + r * Math.cos(a)).toFixed(1) + ',' + (c[1] + r * Math.sin(a)).toFixed(1); }
    return '<path d="' + o + 'Z" fill="#c040c0" stroke="#6d1f7a" stroke-width="' + SW + '" opacity=".75"/>';
  }
  var cache = {};
  function leadsOf(key) { return RH[key].leads || [RH[key].lead || 'II']; }
  function rhythm(key) {
    if (cache[key]) return cache[key];
    LI = 0; S = { segs: [], waves: [], fires: [], comps: [], qrs: [], base: null };
    RH[key].build();
    var n = L / 2, E = [], e, i, j, c, z, li;
    for (li = 0; li < leadsOf(key).length; li++) { e = new Float32Array(n + 1); for (i = 0; i <= n; i++) e[i] = S.base ? S.base(i * 2, li) : 0; E.push(e); }
    for (j = 0; j < S.comps.length; j++) {     // the ECG is the sum of small bell-shaped waves; the loop has no seam
      c = S.comps[j]; e = E[c[3] || 0]; var i0 = Math.floor((c[0] - 5 * c[2]) / 2), i1 = Math.ceil((c[0] + 5 * c[2]) / 2);
      for (i = i0; i <= i1; i++) { z = (i * 2 - c[0]) / c[2]; e[((i % n) + n) % n] += c[1] * Math.exp(-0.5 * z * z); }
    }
    E.forEach(function (x) { x[n] = x[0]; }); S.ecgs = E; S.ecg = E[0];
    return (cache[key] = S);
  }

  // ------------------------------------------------------------------ drawing the impulse in the heart
  function at(q, f) {
    var d = clamp01(f) * q.L;
    for (var i = 1; i < q.p.length; i++) if (q.c[i] >= d) { var u = (d - q.c[i - 1]) / ((q.c[i] - q.c[i - 1]) || 1), a = q.p[i - 1], b = q.p[i]; return [a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1])]; }
    return q.p[q.p.length - 1];
  }
  function subf(q, f0, f1) {                     // points between two fractions of a route, each with its own fraction
    var a = at(q, f0), b = at(q, f1), out = [[a[0], a[1], f0]];
    for (var i = 0; i < q.p.length; i++) if (q.c[i] > f0 * q.L && q.c[i] < f1 * q.L) out.push([q.p[i][0], q.p[i][1], q.c[i] / q.L]);
    out.push([b[0], b[1], f1]); return out;
  }
  function pl(pts) { return pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); }
  function line(pts, w, col) { return '<polyline points="' + pl(pts) + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linejoin="round" stroke-linecap="round"/>'; }
  function trim(pts, dist) {
    var out = pts.slice();
    while (out.length >= 2) {
      var a = out[out.length - 1], b = out[out.length - 2], sg = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (sg > dist) { var u = dist / sg; out[out.length - 1] = a.map(function (v, k) { return v + (b[k] - v) * u; }); return out; }
      dist -= sg; out.pop();
    }
    return [];
  }
  function head(tip, frm, s) {
    var a = Math.atan2(tip[1] - frm[1], tip[0] - frm[0]), tx = tip[0] + Math.cos(a) * s * 0.35, ty = tip[1] + Math.sin(a) * s * 0.35;
    return '<polygon points="' + pl([[tx, ty], [tx - s * Math.cos(a - 0.42), ty - s * Math.sin(a - 0.42)], [tx - s * Math.cos(a + 0.42), ty - s * Math.sin(a + 0.42)]]) + '" fill="' + IMP + '" stroke="' + IMPO + '" stroke-width="' + (0.9 * SW).toFixed(1) + '" stroke-linejoin="round"/>';
  }
  function bars(p, frm) {                        // two short bars: the impulse is blocked here
    var a = Math.atan2(p[1] - frm[1], p[0] - frm[0]), dark = '', light = '';
    [5 * Z, 9 * Z].forEach(function (off) {
      var cx = p[0] + Math.cos(a) * off, cy = p[1] + Math.sin(a) * off, px = Math.cos(a + 1.35) * 6.5 * Z, py = Math.sin(a + 1.35) * 6.5 * Z;
      dark += line([[cx - px, cy - py], [cx + px, cy + py]], 3.6 * Z, IMPO); light += line([[cx - px * 0.88, cy - py * 0.88], [cx + px * 0.88, cy + py * 0.88]], 1.9 * Z, '#ff5a3c');
    });
    return dark + light;
  }
  function frac(s, t) { var u = (Math.min(Math.max(t, s.t0), s.t1) - s.t0) / ((s.t1 - s.t0) || 1); return s.f0 + (s.f1 - s.f0) * u; }
  function geom(s, t) {                          // the lit part of one route at time t
    var ling = s.end ? s.linger : 0, TA = s.tail;
    if (t < s.t0) return null;
    var tail = t <= s.t1 ? t - TA : (t <= s.t1 + ling ? s.t1 - TA : t - ling - TA);
    if (tail >= s.t1 || (s.end === 'block' && t > s.t1 + ling)) return null;
    var pts = subf(s.q, frac(s, Math.max(tail, s.t0)), frac(s, t)), n = pts.length;
    if (n < 2 || Math.hypot(pts[0][0] - pts[n - 1][0], pts[0][1] - pts[n - 1][1]) < 0.3) return null;
    var te = tail + TA, df = (s.f1 - s.f0) || 1e-9, hd = t <= s.t1 + ling, shaft = hd ? trim(pts, s.hs * 0.45) : pts;
    shaft = shaft.map(function (p) { var age = te - (s.t0 + (p[2] - s.f0) / df * (s.t1 - s.t0)); return [p[0], p[1], IW * (WMIN + (1 - WMIN) * clamp01(1 - age / TA))]; });
    return { shaft: shaft, head: hd ? [pts[n - 1], pts[Math.max(0, n - 3)]] : null, hs: s.hs, block: s.end === 'block' && t >= s.t1 };
  }
  function ribbon(sh, extra, col) {              // tapered band
    var out = '', i = 0, n = sh.length;
    while (i < n - 1) { var w = Math.round(sh[i][2] * 2) / 2, j = i + 1; while (j < n - 1 && Math.round(sh[j][2] * 2) / 2 === w) j++; out += line(sh.slice(i, j + 1), (w + extra).toFixed(1), col); i = j; }
    return out;
  }
  function drawHeart(t) {
    var R = rhythm(cur), G = [], o = '<g clip-path="url(#arr-clipH)">', i, gm;
    R.waves.forEach(function (w) {               // spread through the muscle
      [t, t + L].forEach(function (tt) {
        var u = (tt - w.t0) / w.dur; if (u < 0 || u > 1.35) return;
        var a = u < 1 ? 1 : 1 - (u - 1) / 0.35, r = w.r0 + (w.r - w.r0) * Math.min(1, u);
        o += '<circle cx="' + w.c[0] + '" cy="' + w.c[1] + '" r="' + r.toFixed(1) + '" fill="rgba(255,210,0,' + (0.26 * a).toFixed(2) + ')" stroke="' + IMP + '" stroke-width="' + (M.ws || 5) + '" stroke-opacity="' + (u < 1 ? 0.7 : 0).toFixed(2) + '" clip-path="url(#arr-clip' + w.clip + ')"/>';
      });
    });
    R.fires.forEach(function (f) {               // a pacemaker fires
      [t, t + L].forEach(function (tt) {
        var u = (tt - f.t) / 130; if (u < 0 || u > 1) return;
        o += '<circle cx="' + f.c[0] + '" cy="' + f.c[1] + '" r="' + ((4 + 9 * u) * Z).toFixed(1) + '" fill="' + IMP + '" fill-opacity="' + (0.9 * (1 - u)).toFixed(2) + '" stroke="' + IMPO + '" stroke-width="' + (1.2 * SW).toFixed(1) + '" stroke-opacity="' + (1 - u).toFixed(2) + '"/>';
      });
    });
    o += '</g>';
    for (i = 0; i < R.segs.length; i++) { gm = geom(R.segs[i], t) || geom(R.segs[i], t + L); if (gm) G.push(gm); }
    for (i = 0; i < G.length; i++) if (G[i].shaft.length >= 2) o += ribbon(G[i].shaft, 1.7 * Z, IMPO);
    for (i = 0; i < G.length; i++) if (G[i].head) o += head(G[i].head[0], G[i].head[1], G[i].hs);
    for (i = 0; i < G.length; i++) if (G[i].shaft.length >= 2) o += ribbon(G[i].shaft, 0, IMP);
    for (i = 0; i < G.length; i++) if (G[i].block) o += bars(G[i].head[0], G[i].head[1]);
    el('arr-dyn').innerHTML = o;
  }

  // ------------------------------------------------------------------ ECG strip (canvas), ECG paper as on ECGpedia
  var cv = el('arr-strip'), g2 = cv.getContext('2d'), layer = null, GG = null;
  function X(t) { return GG.x0 + t / L * (GG.x1 - GG.x0); }
  function buildStrip() {
    var box = el('arr-stripbox'), w = box.clientWidth, h = box.clientHeight, dpr = Math.min(2.5, window.devicePixelRatio || 1);
    if (!w || !h) return;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    var x0 = 1, x1 = w - 1, big = (x1 - x0) / 30, mv = Math.min(2 * big, (h - 56) / 2.3);       // 30 big boxes of 0.2 s; 1 mV = 2 big boxes when it fits
    var rows = leadsOf(cur).length, small = big / 5, rh = rows > 1 ? Math.round((h - 26) / rows / small) * small : 0, bases = [22 + (h - 26) * 0.6], k;
    if (rows > 1) { mv = Math.min(2 * big, rh * 0.52); bases = []; for (k = 0; k < rows; k++) bases.push(22 + Math.round(rh * 0.55 / small) * small + k * rh); }   // one row per lead, each base line on the grid
    GG = { w: w, h: h, dpr: dpr, x0: x0, x1: x1, big: big, mv: mv, y0: 22, y1: h - 4, base: bases[0], bases: bases, rows: rows, rh: rh };
    layer = drawLayer();
  }
  function drawLayer() {
    var c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height;
    var g = c.getContext('2d'), R = rhythm(cur), i, x, y, small = GG.big / 5;
    g.scale(GG.dpr, GG.dpr); g.fillStyle = '#fff'; g.fillRect(0, 0, GG.w, GG.h);
    g.save(); g.beginPath(); g.rect(GG.x0, GG.y0, GG.x1 - GG.x0, GG.y1 - GG.y0); g.clip();
    g.fillStyle = '#fff8f8'; g.fillRect(GG.x0, GG.y0, GG.x1 - GG.x0, GG.y1 - GG.y0);
    function grid(step, col, lw) {
      g.strokeStyle = col; g.lineWidth = lw; g.beginPath();
      for (x = GG.x0; x <= GG.x1 + 0.5; x += step) { g.moveTo(x, GG.y0); g.lineTo(x, GG.y1); }
      for (y = GG.base; y <= GG.y1; y += step) { g.moveTo(GG.x0, y); g.lineTo(GG.x1, y); }
      for (y = GG.base - step; y >= GG.y0; y -= step) { g.moveTo(GG.x0, y); g.lineTo(GG.x1, y); }
      g.stroke();
    }
    if (small >= 3) grid(small, '#f8d3d6', 0.5);
    grid(GG.big, '#f0a5ab', 0.75);
    g.strokeStyle = BLUE; g.lineWidth = 1.7; g.lineJoin = 'round';
    R.ecgs.forEach(function (ecg, r) { g.beginPath(); for (i = 0; i <= L / 2; i++) { x = X(i * 2); y = GG.bases[r] - ecg[i] * GG.mv; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); });
    g.restore();
    g.fillStyle = '#222'; g.font = 'bold 13px "Source Sans 3", system-ui, sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'left';
    if (GG.rows === 1) g.fillText('ECG, lead ' + leadsOf(cur)[0], GG.x0 + 2, 10);
    else { g.fillText('ECG', GG.x0 + 2, 10); leadsOf(cur).forEach(function (nm, r) { var yy = GG.bases[r] - GG.rh * 0.55 + 12; g.lineWidth = 3.5; g.strokeStyle = 'rgba(255,255,255,.9)'; g.strokeText(nm, GG.x0 + 4, yy); g.fillText(nm, GG.x0 + 4, yy); }); }
    (RH[cur].notes || []).forEach(function (nt) {   // pink pointer with a few words, as in the ECGpedia figures
      var rw = nt.lead || 0, xi = X(nt.t), v = R.ecgs[rw][Math.round(nt.t / 2)], up = nt.dy < 0, ya = GG.bases[rw] - v * GG.mv + (up ? -7 : 7);
      var yb = GG.rows === 1 ? (up ? GG.y0 + 13 : GG.y1 - 13) : (up ? GG.bases[rw] - GG.rh * 0.55 + 12 : GG.bases[rw] + GG.rh * 0.45 - 11);
      g.font = 'bold 12.5px "Source Sans 3", system-ui, sans-serif'; var tw = g.measureText(nt.text).width, xt = Math.min(GG.x1 - tw - 4, Math.max(GG.x0 + 34, xi - tw / 2));
      g.strokeStyle = PINK; g.fillStyle = PINK; g.lineWidth = 2;
      if (nt.span) { g.beginPath(); g.moveTo(X(nt.span[0]), ya + 9); g.lineTo(X(nt.span[1]), ya + 9); g.moveTo(X(nt.span[0]), ya + 5); g.lineTo(X(nt.span[0]), ya + 13); g.moveTo(X(nt.span[1]), ya + 5); g.lineTo(X(nt.span[1]), ya + 13); g.stroke(); }
      else if (Math.abs(yb - ya) > 14) {
        g.beginPath(); g.moveTo(xi, yb + (up ? 8 : -8)); g.lineTo(xi, ya + (up ? -6 : 6)); g.stroke();
        g.beginPath(); g.moveTo(xi, ya); g.lineTo(xi - 5, ya + (up ? -9 : 9)); g.lineTo(xi + 5, ya + (up ? -9 : 9)); g.closePath(); g.fill();
      }
      g.textAlign = 'left'; g.lineWidth = 3.5; g.strokeStyle = 'rgba(255,255,255,.9)'; g.strokeText(nt.text, xt, yb); g.fillText(nt.text, xt, yb);
    });
    return c;
  }
  function drawStrip(t) {
    if (!GG) return;
    g2.setTransform(1, 0, 0, 1, 0, 0); g2.drawImage(layer, 0, 0); g2.setTransform(GG.dpr, 0, 0, GG.dpr, 0, 0);
    if (started) {
      var x = X(t);
      g2.fillStyle = 'rgba(34,34,34,.78)'; g2.fillRect(x - 1, GG.y0, 2, GG.y1 - GG.y0);
      g2.beginPath(); g2.arc(x, GG.y0, 6, 0, 6.2832); g2.fillStyle = ACC; g2.fill(); g2.strokeStyle = '#fff'; g2.lineWidth = 1.5; g2.stroke();
    }
  }

  // ------------------------------------------------------------------ player and controls
  var SPEEDS = [{ name: 'Slow', rate: 0.3 }, { name: 'Very slow', rate: 0.12 }, { name: 'Real time', rate: 1 }];
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cur = FIRST, t = 150, playing = false, started = false, speed = calm ? 1 : 0, last = null;
  function draw() { drawHeart(t); drawStrip(t); if (RH[cur].tick) RH[cur].tick(t); }
  function tick(now) {
    if (!playing) return;
    if (last === null) last = now;
    var dt = Math.min(100, now - last); last = now;
    t = (t + dt * SPEEDS[speed].rate) % L; draw(); requestAnimationFrame(tick);
  }
  function play(on) {
    playing = on; started = started || on; last = null;
    el('arr-play').innerHTML = on ? '<svg width="12" height="13" viewBox="0 0 12 13" aria-hidden="true" style="vertical-align:-1px;margin-right:7px"><rect x="1.5" y="0.5" width="2.6" height="12" rx="0.6" fill="#fff"/><rect x="7.9" y="0.5" width="2.6" height="12" rx="0.6" fill="#fff"/></svg>Pause' : '&#9654; Play';
    el('arr-big').hidden = started; draw(); if (on) requestAnimationFrame(tick);
  }
  function seek(tt) { t = ((tt % L) + L) % L; started = true; el('arr-big').hidden = true; draw(); }
  function choose(key) {
    cur = key; var r = RH[key];
    [].forEach.call(document.querySelectorAll('#arr-choices .chip'), function (b) { b.setAttribute('aria-checked', b.dataset.key === key ? 'true' : 'false'); });
    el('arr-info').innerHTML = '<h3>' + r.name + '</h3><p class="rate">' + r.rate + '</p><dl><dt>What happens</dt><dd>' + r.what + '</dd><dt>On the ECG</dt><dd>' + r.ecg + '</dd></dl>' + (r.extra ? r.extra() : '');
    el('arr-extra').innerHTML = r.figure ? r.figure() : '';
    var nr = leadsOf(key).length; el('arr-stripbox').style.height = nr > 1 ? (40 + nr * (window.innerWidth <= 700 ? (nr > 2 ? 84 : 96) : (nr > 2 ? 100 : 112))) + 'px' : '';
    var st = (M.stat[key] || '').split('<!--top-->');      // what follows this mark is drawn over the impulse (notes that must stay readable)
    el('arr-stat').innerHTML = (r.stat ? r.stat() : '') + st[0]; el('arr-stattop').innerHTML = st[1] || '';
    if (!started) t = 150; else t = 0;
    if (GG) buildStrip(); draw();
  }
  function build() {
    el('arr-choices').innerHTML = GROUPS.map(function (gr) {
      return '<span class="grp" role="radiogroup" aria-label="' + (gr[0] || 'Normal') + '">' + (gr[0] ? '<span class="lab">' + gr[0] + '</span>' : '') + gr[1].map(function (k) { return '<button type="button" class="chip" role="radio" data-key="' + k + '">' + RH[k].chip + '</button>'; }).join('') + '</span>';
    }).join('');
    el('arr-speeds').innerHTML = SPEEDS.map(function (s, i) { return '<button type="button" class="chip" role="radio" data-s="' + i + '" aria-checked="' + (i === speed) + '">' + s.name + '</button>'; }).join(' ');
    if (M.clipFromHeart) {
      var subs = document.querySelectorAll('#arr-hh path')[2].getAttribute('d').split(/(?=[Mm])/), best = '', area = 0, tmp = document.createElementNS('http://www.w3.org/2000/svg', 'path'), abs = [0, 0];
      el('arr-stat').appendChild(tmp);
      subs.forEach(function (d, i) {              // the outer contour of the heart is the largest part of this shape
        var m = /^[Mm]\s*(-?[\d.]+)[ ,]+(-?[\d.]+)/.exec(d), dd = d;
        if (m) { if (d.charAt(0) === 'm' && i) { abs = [abs[0] + +m[1], abs[1] + +m[2]]; dd = 'M' + abs[0] + ',' + abs[1] + d.slice(m[0].length); } else abs = [+m[1], +m[2]]; }
        tmp.setAttribute('d', dd); var bb = tmp.getBBox(); if (bb.width * bb.height > area) { area = bb.width * bb.height; best = dd; }
        try { var e = tmp.getPointAtLength(tmp.getTotalLength()); abs = [e.x, e.y]; } catch (x) {}
      });
      el('arr-stat').removeChild(tmp);
      el('arr-clipH').innerHTML = '<path d="' + best + '" transform="translate(-26,0) ' + el('arr-hh').getAttribute('transform') + '"/>';
    }
    el('arr-lab').innerHTML = LABELS === null ? M.labels : LABELS;
  }
  el('arr-choices').addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (b) choose(b.dataset.key); });
  el('arr-speeds').addEventListener('click', function (e) {
    var b = e.target.closest('.chip'); if (!b) return;
    speed = +b.dataset.s; [].forEach.call(document.querySelectorAll('#arr-speeds .chip'), function (x, i) { x.setAttribute('aria-checked', i === speed ? 'true' : 'false'); });
  });
  el('arr-play').addEventListener('click', function () { play(!playing); });
  el('arr-big').addEventListener('click', function () { play(true); });
  var dragging = false;
  function scrubTo(e) { var r = cv.getBoundingClientRect(); seek(Math.min(L - 1, clamp01((e.clientX - r.left - GG.x0) / (GG.x1 - GG.x0)) * L)); }
  cv.addEventListener('pointerdown', function (e) { if (!GG) return; play(false); dragging = true; try { cv.setPointerCapture(e.pointerId); } catch (x) {} scrubTo(e); e.preventDefault(); });
  cv.addEventListener('pointermove', function (e) { if (dragging) scrubTo(e); });
  ['pointerup', 'pointercancel'].forEach(function (n) { cv.addEventListener(n, function () { dragging = false; }); });
  el('arr-strip').addEventListener('keydown', function (e) {
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); play(!playing); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); play(false); seek(t + (e.key === 'ArrowLeft' ? -10 : 10)); }
  });
  if (window.ResizeObserver) {
    new ResizeObserver(function () { if (!GG || GG.w !== el('arr-stripbox').clientWidth || GG.h !== el('arr-stripbox').clientHeight) { buildStrip(); draw(); } }).observe(el('arr-stripbox'));
  } else window.addEventListener('resize', function () { buildStrip(); draw(); });

  build(); buildStrip(); choose(FIRST);
  window.ecgArrhythmias = { RH: RH, rhythm: rhythm, leadsOf: leadsOf, choose: choose, seek: seek, play: play, L: L,
    state: function () { return { cur: cur, t: t, playing: playing, started: started }; } };
})();
