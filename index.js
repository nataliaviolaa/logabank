function fmtCurrency(x) {
  try {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(x);
  } catch {
    return x;
  }
}
function fmtNumber(x, digits = 2) {
  return Number(x).toFixed(digits);
}

document.addEventListener('DOMContentLoaded', () => {
  const opEl = document.getElementById('operation');
  opEl.addEventListener('change', onOperationChange);
  onOperationChange(); 
});

function onOperationChange() {
  const op = document.getElementById('operation').value;
  const tEl = document.getElementById('t');
  const AEl = document.getElementById('A');
  const rEl = document.getElementById('r');
  const freqEl = document.getElementById('freq');

  tEl.style.display = 'block';
  AEl.style.display = 'block';
  rEl.style.display = 'block';
  if (freqEl) freqEl.style.display = 'inline-block';

  if (op === 'time') {
    tEl.style.display = 'none';
  } else if (op === 'finalAmount') {
    AEl.style.display = 'none'; 
  } else if (op === 'rate') {
    rEl.style.display = 'none';
    if (freqEl) freqEl.style.display = 'inline-block';
  }
}

function calculate() {
  const op = document.getElementById('operation').value;
  const P = parseFloat(document.getElementById('P').value);
  const rInput = document.getElementById('r').value;
  const r = (rInput !== '') ? parseFloat(rInput) / 100 : null;
  const tInput = document.getElementById('t').value;
  const t = (tInput !== '') ? parseFloat(tInput) : null;
  const AInput = document.getElementById('A').value;
  const A = (AInput !== '') ? parseFloat(AInput) : null;
  const n = document.getElementById('freq') ? parseInt(document.getElementById('freq').value) : 1;

  if (isNaN(P) || P <= 0) {
    showPopup('Kesalahan', 'Isi jumlah awal (P) yang valid (lebih dari 0).', false);
    return;
  }

  function validR(val) {
    return (val !== null && !isNaN(val) && val > 0 && val < 100); 
  }

  let title = 'Hasil Perhitungan';
  let message = '';

  if (op === 'time') {
    if (A === null || isNaN(A) || A <= P) {
      showPopup('Kesalahan', 'Isi target A (> P) yang valid untuk menghitung waktu.', false);
      return;
    }
    if (!validR(rInput ? r*100 : null)) {
      showPopup('Kesalahan', 'Isi suku bunga r yang valid (0 < r < 100).', false);
      return;
    }

    const base = 1 + r / n;
    if (base <= 0) {
      showPopup('Kesalahan', 'Kombinasi bunga/frekuensi menghasilkan nilai tidak valid.', false);
      return;
    }
    const tValue = Math.log(A / P) / (n * Math.log(base));
    if (!isFinite(tValue) || tValue < 0) {
      showPopup('Kesalahan', 'Hasil waktu tidak valid (cek input).', false);
      return;
    }

    const warning = tValue > 200 ? '\n⚠ Hasil sangat besar (>200 tahun). Periksa input atau ubah frekuensi.' : '';

    message += `Target: ${fmtCurrency(A)}\nJumlah awal: ${fmtCurrency(P)}\nBunga: ${(r*100).toFixed(2)}% per tahun (compounded ${n}x per tahun)\n\n`;
    message += `Perhitungan:\n t = ln(A/P) / (n·ln(1 + r/n))\n t = ln(${(A/P).toFixed(6)}) / (${n} · ln(${base.toFixed(8)}))\n\n`;
    message += `Hasil: sekitar ${fmtNumber(tValue, 2)} tahun.${warning}`;

    showPopup(title, message, true);
    return;
  }

  else if (op === 'finalAmount') {
    if (t === null || isNaN(t) || t <= 0) {
      showPopup('Kesalahan', 'Isi waktu t yang valid (>0) untuk menghitung jumlah akhir.', false);
      return;
    }
    if (!validR(rInput ? r*100 : null)) {
      showPopup('Kesalahan', 'Isi suku bunga r yang valid (0 < r < 100).', false);
      return;
    }

    const AValue = P * Math.pow(1 + r / n, n * t);
    message += `Jumlah awal: ${fmtCurrency(P)}\nBunga: ${(r*100).toFixed(2)}% per tahun (compounded ${n}x)\nWaktu: ${fmtNumber(t, 2)} tahun\n\n`;
    message += `Perhitungan:\n A = P(1 + r/n)^(n·t)\n A = ${fmtCurrency(P)} × (1 + ${ (r/n).toFixed(6) })^(${n} × ${t})\n\n`;
    message += `Hasil: ${fmtCurrency(AValue)} (${fmtNumber(AValue,0)})`;
    showPopup(title, message, true);
    return;
  }

  else if (op === 'rate') {
    if (A === null || isNaN(A) || A <= P) {
      showPopup('Kesalahan', 'Isi target A (> P) yang valid untuk menghitung suku bunga.', false);
      return;
    }
    if (t === null || isNaN(t) || t <= 0) {
      showPopup('Kesalahan', 'Isi waktu t yang valid (>0) untuk menghitung suku bunga.', false);
      return;
    }

    const root = Math.pow(A / P, 1 / (n * t));
    const rValue = n * (root - 1); 
    const rPercent = rValue * 100;

    if (!isFinite(rValue) || rValue <= -0.9999) {
      showPopup('Kesalahan', 'Hasil bunga tidak valid. Periksa input.', false);
      return;
    }
    message += `Target: ${fmtCurrency(A)}\nJumlah awal: ${fmtCurrency(P)}\nWaktu: ${fmtNumber(t,2)} tahun\nCompounding: ${n}x per tahun\n\n`;
    message += `Perhitungan:\n 1 + r/n = (A/P)^(1/(n·t))\n r = n · ( (A/P)^(1/(n·t)) - 1 )\n\n`;
    message += `Hasil: diperlukan bunga ≈ ${rPercent.toFixed(2)}% per tahun.`;

    showPopup(title, message, true);
    return;
  }

  showPopup('Kesalahan', 'Operasi tidak dikenali.', false);
}

function showPopup(title, message, success = true) {
  const popup = document.getElementById("popup");
  const popupTitle = document.getElementById("popup-title");
  const popupMsg = document.getElementById("popup-message");

  popupTitle.textContent = title;
  popupMsg.innerHTML = '<pre style="white-space:pre-wrap; text-align:left;">' + message + '</pre>';
  popupTitle.style.color = success ? "#2563eb" : "#E53935";

  popup.style.display = "flex";
}

function closePopup() {
  document.getElementById("popup").style.display = "none";
}

function showPage(id) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  const target = document.getElementById(id);
  if (target) target.classList.add("active");
  else console.error('Page not found:', id);
}
