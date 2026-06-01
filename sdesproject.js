// --- Sabit Parametreler ---
const P10 = [3, 5, 2, 7, 4, 10, 1, 9, 8, 6];
const P8 = [6, 3, 7, 4, 8, 5, 10, 9];
const P4 = [2, 4, 3, 1];
const IP = [2, 6, 3, 1, 4, 8, 5, 7];
const IP_INV = [4, 1, 3, 5, 7, 2, 8, 6];
const EP = [4, 1, 2, 3, 2, 3, 4, 1];

const S0 = [
    [1, 0, 3, 2],
    [3, 2, 1, 0],
    [0, 2, 1, 3],
    [3, 1, 3, 2]
];

const S1 = [
    [0, 1, 2, 3],
    [2, 0, 1, 3],
    [3, 0, 1, 0],
    [2, 1, 0, 3]
];

// --- Permütasyon ve Kaydırma ---
function permute(giris, tablo) {
    let sonuc = [];
    for (let i = 0; i < tablo.length; i++) {
        sonuc.push(giris[tablo[i] - 1]);
    }
    return sonuc;
}

function shiftLeft(bitler, miktar) {
    let kopya = bitler.slice();
    for (let i = 0; i < miktar; i++) {
        kopya.push(kopya.shift());
    }
    return kopya;
}

// --- Anahtar Zamanlama ---
function altAnahtarUret(anahtar10Bit) {
    let p10Sonuc = permute(anahtar10Bit, P10);
    let sol = p10Sonuc.slice(0, 5);
    let sag = p10Sonuc.slice(5, 10);
    
    // LS-1
    sol = shiftLeft(sol, 1);
    sag = shiftLeft(sag, 1);
    let k1 = permute(sol.concat(sag), P8);
    
    // LS-2
    sol = shiftLeft(sol, 2);
    sag = shiftLeft(sag, 2);
    let k2 = permute(sol.concat(sag), P8);
    
    return { k1: k1, k2: k2 };
}

// --- Şifreleme İşlemleri ---
function sKutusuBak(bitler, tablo) {
    let satir = parseInt("" + bitler[0] + bitler[3], 2);
    let sutun = parseInt("" + bitler[1] + bitler[2], 2);
    let deger = tablo[satir][sutun].toString(2).padStart(2, '0');
    return [parseInt(deger[0]), parseInt(deger[1])];
}

function fK_Fonksiyonu(bitler, anahtar) {
    let sol = bitler.slice(0, 4);
    let sag = bitler.slice(4, 8);
    let epSag = permute(sag, EP);
    
    let xorSonuc = [];
    for (let i = 0; i < 8; i++) {
        xorSonuc.push(epSag[i] ^ anahtar[i]);
    }
    
    let s0 = sKutusuBak(xorSonuc.slice(0, 4), S0);
    let s1 = sKutusuBak(xorSonuc.slice(4, 8), S1);
    let p4 = permute(s0.concat(s1), P4);
    
    let yeniSol = [];
    for (let i = 0; i < 4; i++) {
        yeniSol.push(sol[i] ^ p4[i]);
    }
    return yeniSol.concat(sag);
}

// --- Ana Şifreleme ve Şifre Çözme Fonksiyonları ---
function sifrele(metin, anahtar) {
    let anahtarlar = altAnahtarUret(anahtar);
    let bitler = permute(metin, IP); // IP
    bitler = fK_Fonksiyonu(bitler, anahtarlar.k1); // fK1
    bitler = bitler.slice(4, 8).concat(bitler.slice(0, 4)); // SW
    bitler = fK_Fonksiyonu(bitler, anahtarlar.k2); // fK2
    return permute(bitler, IP_INV); // IP-1
}

function sifreCoz(sifreli, anahtar) {
    let anahtarlar = altAnahtarUret(anahtar);
    let bitler = permute(sifreli, IP);
    bitler = fK_Fonksiyonu(bitler, anahtarlar.k2); // Önce K2
    bitler = bitler.slice(4, 8).concat(bitler.slice(0, 4)); // SW
    bitler = fK_Fonksiyonu(bitler, anahtarlar.k1); // Sonra K1
    return permute(bitler, IP_INV);
}

// --- TEST VE DOĞRULAMA (Referans: T-01 ve T-02) ---
const testKey = [0, 1, 1, 1, 1, 1, 1, 1, 0, 1];
const testPlain = [1, 0, 1, 0, 1, 0, 1, 0];
const sifreli = sifrele(testPlain, testKey);
console.log("T-01 Sifreli Cikti: ", sifreli.join(''));
console.log("Beklenen:            00010110");const acik = sifreCoz(sifreli, testKey);
console.log("T-02 Cozulmus Metin:", acik.join(''));
console.log("Beklenen:            10101010");

// --- T-03 Testi Kontrolü ---
const key_T03 = [1, 0, 1, 0, 0, 0, 0, 0, 1, 0];
const plain_T03 = [0, 1, 1, 1, 0, 0, 1, 0];

const result_T03 = sifrele(plain_T03, key_T03);
console.log("T-03 Sonucu:", result_T03.join(''));""