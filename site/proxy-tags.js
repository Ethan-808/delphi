// Analyst-assigned historical filer groups by SEC identifier. No deal status is implied.
const proxyTags={
 "20520": [
  9,
  "Frontier Communications Parent, Inc."
 ],
 "22701": [
  9,
  "COMMUNICATIONS SYSTEMS INC"
 ],
 "103145": [
  1,
  "VEECO INSTRUMENTS INC"
 ],
 "743316": [
  1,
  "MAXIM INTEGRATED PRODUCTS INC"
 ],
 "743988": [
  1,
  "XILINX INC"
 ],
 "797721": [
  9,
  "VIASAT INC"
 ],
 "817720": [
  1,
  "SYNAPTICS Inc"
 ],
 "849399": [
  4,
  "NortonLifeLock Inc."
 ],
 "877890": [
  3,
  "CITRIX SYSTEMS INC"
 ],
 "896841": [
  5,
  "AVID TECHNOLOGY, INC."
 ],
 "914025": [
  9,
  "PLANTRONICS INC /CA/"
 ],
 "927355": [
  9,
  "TESSCO TECHNOLOGIES INC"
 ],
 "929940": [
  5,
  "ASPEN TECHNOLOGY INC /DE/"
 ],
 "944480": [
  5,
  "GSE SYSTEMS INC"
 ],
 "1002517": [
  5,
  "Nuance Communications, Inc."
 ],
 "1005757": [
  5,
  "CSG SYSTEMS INTERNATIONAL INC"
 ],
 "1006269": [
  9,
  "LORAL SPACE & COMMUNICATIONS INC."
 ],
 "1013462": [
  5,
  "ANSYS INC"
 ],
 "1014052": [
  9,
  "Digerati Technologies, Inc."
 ],
 "1038074": [
  1,
  "SILICON LABORATORIES INC."
 ],
 "1043604": [
  9,
  "JUNIPER NETWORKS INC"
 ],
 "1058057": [
  1,
  "MARVELL TECHNOLOGY GROUP LTD"
 ],
 "1073349": [
  7,
  "BOTTOMLINE TECHNOLOGIES INC"
 ],
 "1089511": [
  9,
  "ALASKA COMMUNICATIONS SYSTEMS GROUP INC"
 ],
 "1091667": [
  9,
  "CHARTER COMMUNICATIONS, INC. /MO/"
 ],
 "1118417": [
  5,
  "MODEL N, INC."
 ],
 "1124610": [
  3,
  "VMWARE, INC."
 ],
 "1131554": [
  3,
  "SYNCHRONOSS TECHNOLOGIES INC"
 ],
 "1137789": [
  2,
  "Seagate Technology plc"
 ],
 "1138639": [
  9,
  "Infinera Corp"
 ],
 "1145057": [
  4,
  "FORESCOUT TECHNOLOGIES, INC"
 ],
 "1159167": [
  6,
  "IROBOT CORP"
 ],
 "1160951": [
  7,
  "DUCK CREEK TECHNOLOGIES, INC."
 ],
 "1166388": [
  5,
  "VERINT SYSTEMS INC"
 ],
 "1178697": [
  9,
  "SONIM TECHNOLOGIES INC"
 ],
 "1212458": [
  4,
  "PROOFPOINT INC"
 ],
 "1227025": [
  0,
  "NEOPHOTONICS CORP"
 ],
 "1272830": [
  9,
  "VONAGE HOLDINGS CORP"
 ],
 "1273931": [
  7,
  "MONEYGRAM INTERNATIONAL INC"
 ],
 "1288847": [
  5,
  "Five9, Inc."
 ],
 "1304421": [
  9,
  "Consolidated Communications Holdings, Inc."
 ],
 "1325702": [
  1,
  "MAGNACHIP SEMICONDUCTOR Corp"
 ],
 "1337619": [
  7,
  "ENVESTNET, INC."
 ],
 "1348036": [
  5,
  "AVALARA, INC."
 ],
 "1353283": [
  4,
  "SPLUNK INC"
 ],
 "1355754": [
  5,
  "INSTRUCTURE INC"
 ],
 "1361113": [
  4,
  "VARONIS SYSTEMS INC"
 ],
 "1366561": [
  5,
  "SMARTSHEET INC"
 ],
 "1370880": [
  4,
  "Mandiant, Inc."
 ],
 "1382821": [
  11,
  "Redfin Corp"
 ],
 "1385867": [
  5,
  "Coupa Software Inc"
 ],
 "1391127": [
  3,
  "Limelight Networks, Inc."
 ],
 "1395848": [
  1,
  "ADESTO TECHNOLOGIES Corp"
 ],
 "1404123": [
  8,
  "1Life Healthcare Inc"
 ],
 "1418819": [
  9,
  "Iridium Communications Inc."
 ],
 "1420302": [
  5,
  "LogMeIn, Inc."
 ],
 "1423774": [
  5,
  "ZUORA INC"
 ],
 "1437352": [
  5,
  "EVERBRIDGE, INC."
 ],
 "1448056": [
  3,
  "NEW RELIC, INC."
 ],
 "1463172": [
  5,
  "Zendesk, Inc."
 ],
 "1496963": [
  5,
  "Squarespace, Inc."
 ],
 "1535379": [
  3,
  "Cloudera, Inc."
 ],
 "1540184": [
  5,
  "Medallia, Inc."
 ],
 "1540755": [
  5,
  "Anaplan, Inc."
 ],
 "1549346": [
  11,
  "Shutterstock, Inc."
 ],
 "1594109": [
  11,
  "GrubHub Inc."
 ],
 "1607939": [
  11,
  "Udemy, Inc."
 ],
 "1609151": [
  5,
  "Weave Communications, Inc."
 ],
 "1627014": [
  7,
  "Black Knight, Inc."
 ],
 "1627857": [
  4,
  "Sailpoint Technologies Holdings, Inc."
 ],
 "1639225": [
  8,
  "Livongo Health, Inc."
 ],
 "1643269": [
  3,
  "Sumo Logic, Inc."
 ],
 "1644675": [
  4,
  "Mimecast Ltd"
 ],
 "1651235": [
  0,
  "Acacia Communications, Inc."
 ],
 "1653558": [
  7,
  "Priority Technology Holdings, Inc."
 ],
 "1664998": [
  4,
  "KnowBe4, Inc."
 ],
 "1676238": [
  5,
  "Braze, Inc."
 ],
 "1679826": [
  4,
  "Ping Identity Holding Corp."
 ],
 "1682325": [
  5,
  "GTY Technology Holdings Inc."
 ],
 "1689923": [
  5,
  "Alteryx, Inc."
 ],
 "1699838": [
  3,
  "Confluent, Inc."
 ],
 "1701732": [
  5,
  "Altair Engineering Inc."
 ],
 "1704596": [
  7,
  "EVO Payments, Inc."
 ],
 "1704760": [
  3,
  "American Virtual Cloud Technologies, Inc."
 ],
 "1708055": [
  9,
  "Ribbon Communications Inc."
 ],
 "1720671": [
  3,
  "HashiCorp, Inc."
 ],
 "1721947": [
  5,
  "Jamf Holding Corp."
 ],
 "1725057": [
  5,
  "Dayforce, Inc."
 ],
 "1725579": [
  5,
  "Pluralsight, Inc."
 ],
 "1725872": [
  7,
  "BM Technologies, Inc."
 ],
 "1739936": [
  5,
  "MOMENTIVE GLOBAL INC."
 ],
 "1764925": [
  5,
  "Slack Technologies, Inc."
 ],
 "1769759": [
  6,
  "Monogram Technologies Inc."
 ],
 "1783317": [
  4,
  "McAfee Corp."
 ],
 "1818201": [
  7,
  "CCC Intelligent Solutions Holdings Inc."
 ],
 "1819394": [
  5,
  "Matterport, Inc./DE"
 ],
 "1819974": [
  1,
  "SkyWater Technology, Inc"
 ],
 "1827075": [
  5,
  "CVENT HOLDING CORP."
 ],
 "1827980": [
  6,
  "Embark Technology, Inc."
 ],
 "1837686": [
  5,
  "Vimeo, Inc."
 ],
 "1839341": [
  2,
  "Core Scientific, Inc./tx"
 ],
 "1850906": [
  8,
  "Singular Genomics Systems, Inc."
 ],
 "1974138": [
  7,
  "NCR Atleos Corp"
 ]
}
