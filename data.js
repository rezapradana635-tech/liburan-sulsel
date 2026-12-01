// DATA: titik awal, tempat wisata, dan basis aturan fuzzy (ubah di sini)
const ORG=[["Pusat Kota (Losari)",-5.1477,119.4327],["Ujung Pandang",-5.135,119.415],["Mariso",-5.16,119.41],["Mamajang",-5.165,119.42],["Tamalate",-5.19,119.415],["Rappocini",-5.178,119.442],["Panakkukang",-5.156,119.452],["Manggala",-5.17,119.485],["Tamalanrea (Unhas)",-5.133,119.488],["Tallo",-5.11,119.43],["Biringkanaya",-5.095,119.525],["Bandara Sultan Hasanuddin",-5.0617,119.554],["UNM Gunungsari (Pettarani)",-5.168,119.436],["UNM Parangtambung",-5.2,119.424]]; // koordinat perkiraan
// n,jenis,kab,lat,lon,biaya,faktor jalan,catatan
const P=[
["Pantai Losari","Pantai dan kota","Makassar",-5.1436,119.4066,30000,1.2,"Ikon kota, ramai saat sore sampai malam."],
["Benteng Fort Rotterdam","Sejarah","Makassar",-5.1342,119.4054,40000,1.2,"Benteng peninggalan Kerajaan Gowa-Tallo, ada museum La Galigo."],
["Pulau Lae-Lae","Pulau","Makassar",-5.1334,119.3893,70000,1.0,"Naik perahu dari dermaga dekat Fort Rotterdam."],
["Pulau Samalona","Pulau dan snorkeling","Makassar",-5.1255,119.341,150000,1.0,"Air jernih, cocok snorkeling. Naik perahu sewa."],
["Rammang-Rammang","Karst dan alam","Maros",-4.9547,119.633,120000,1.3,"Karst terbesar kedua dunia, naik perahu menyusuri sungai."],
["Bantimurung","Air terjun dan alam","Maros",-4.9942,119.6836,100000,1.3,"Taman Nasional Babul, dikenal dengan kupu-kupu."],
["Leang-Leang","Situs prasejarah","Maros",-4.9803,119.682,90000,1.3,"Lukisan gua prasejarah dan pemandangan karst."],
["Malino","Pegunungan","Gowa",-5.2689,119.8528,150000,1.35,"Udara sejuk, kebun teh, dan hutan pinus."],
["Air Terjun Takapala","Air terjun","Gowa",-5.238,119.803,120000,1.35,"Air terjun dekat jalur menuju Malino."],
["Danau Mawang","Danau","Gowa",-5.28,119.533,80000,1.3,"Danau tenang untuk piknik dan bersepeda."],
["Pantai Seruni","Pantai","Bantaeng",-5.556,119.952,200000,1.3,"Pantai dengan ombak besar dan wisata kuliner."],
["Tanjung Bira","Pantai","Bulukumba",-5.608,120.456,450000,1.3,"Pasir putih terkenal. Cocok menginap semalam."],
["Toraja (Rantepao)","Budaya dan pegunungan","Toraja Utara",-2.97,119.9,900000,1.35,"Rumah adat Tongkonan dan pemakaman tradisional. Perjalanan ±8–9 jam."],
["Trans Studio Makassar","Taman hiburan","Makassar",-5.1969,119.3969,300000,1.2,"Taman hiburan indoor di kawasan Tanjung Bunga, ada mal dan kuliner. Harga tiket berubah saat akhir pekan."],
["Pantai Akkarena","Pantai dan kuliner","Makassar",-5.175,119.3945,50000,1.2,"Pantai di Tanjung Bunga, ramai saat sore untuk melihat matahari terbenam."],
["Masjid 99 Kubah","Wisata religi","Makassar",-5.1455,119.3965,30000,1.2,"Masjid dengan arsitektur 99 kubah di kawasan pantai, masuk gratis."],
["Masjid Amirul Mukminin","Wisata religi","Makassar",-5.1438,119.4,30000,1.2,"Masjid terapung di tepi Pantai Losari."],
["Pulau Kayangan","Pulau","Makassar",-5.137,119.399,80000,1.0,"Pulau dekat dermaga Losari, naik perahu sebentar."],
["Pulau Kodingareng Keke","Pulau dan snorkeling","Makassar",-5.1217,119.3059,170000,1.0,"Pulau kecil dengan perairan jernih, naik perahu sewa."],
["Pulau Barrang Lompo","Pulau","Makassar",-5.0475,119.3283,100000,1.0,"Pulau berpenghuni dengan suasana kampung nelayan, naik perahu."],
["Benteng Somba Opu","Sejarah dan budaya","Makassar",-5.204,119.4025,50000,1.25,"Bekas benteng Kerajaan Gowa dengan kompleks rumah adat Sulawesi Selatan."],
["Pelabuhan Paotere","Sejarah dan budaya","Makassar",-5.11,119.414,30000,1.2,"Pelabuhan rakyat dengan kapal pinisi, ramai saat pagi."],
["Monumen Mandala","Sejarah","Makassar",-5.1495,119.414,30000,1.2,"Monumen perjuangan Pembebasan Irian Barat di tengah kota."],
["Pantai Tanjung Bayang","Pantai","Makassar",-5.24,119.397,50000,1.3,"Pantai di selatan kota, lebih sepi dari Losari."]
]; // koordinat dan biaya perkiraan, cek ulang di Google Maps / situs pengelola

// ---- Himpunan fuzzy & basis aturan (parameter dari proposal bagian 7) ----
const RA=[["kurang",x=>trap(x,0,0,.8,1)],["cukup",x=>trap(x,.8,1,1.3,1.8)],["longgar",x=>trap(x,1.3,1.8,3,3)]];
const RJ=[["dekat",x=>trap(x,0,0,.3,.6)],["sedang",x=>tri(x,.3,.6,.9)],["jauh",x=>trap(x,.6,.9,1.5,1.5)]];
const OUT=[x=>trap(x,0,0,25,50),x=>tri(x,25,50,75),x=>trap(x,50,75,100,100)];
const RULE=[[0,0,0],[0,1,0],[0,2,0],[1,0,2],[1,1,1],[1,2,0],[2,0,2],[2,1,2],[2,2,1]]; // [ra,rj,out]

// ---- Batas masukan (cakupan wisata hanya di Sulawesi Selatan) ----
const MAX_ANGGARAN=3000000, MAX_JARAK=400;

// ---- Lama liburan (asumsi sederhana, boleh diubah) ----
// harian = tambahan biaya per hari berikutnya (penginapan + makan), jarak = pengali batas jarak pengguna
const DURASI={1:{harian:0,jarak:1},2:{harian:250000,jarak:1.5},3:{harian:250000,jarak:2}};
