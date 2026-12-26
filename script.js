/* KONFIGURASI */
const weddingDate = new Date("2027-01-03T10:00:00+07:00").getTime();
// Tempel URL Web App Google Apps Script milik Nency & Afiif di sini
const scriptURL = "https://script.google.com/macros/s/AKfycbyTblKjynZJtssImzi1eHYI1llkWy_JzsjL4jg82L7hsxuCpcLLL-xCPOUlEvzUmHwltg/exec";
let invitationOpened = false;

/* 1. BUKA UNDANGAN */
function openInvitation() {
  if (invitationOpened) return;
  invitationOpened = true;
  const cover = document.getElementById("cover");
  const invitation = document.getElementById("invitation");
  const music = document.getElementById("music");
  // Musik diputar langsung saat tombol diklik agar tidak diblokir browser
  if (music) music.play().catch(() => {});
  cover.style.opacity = "0";
  setTimeout(() => {
    cover.style.display = "none";
    invitation.style.display = "flex";
    window.scrollTo(0, 0);
  }, 700);
}

/* 2. NAMA TAMU DARI URL (?to=Nama+Tamu) */
const guest = new URLSearchParams(window.location.search).get("to");
if (guest) {
  document.getElementById("guest-name").textContent = guest;
  document.getElementById("guest-left").textContent = guest;
}

/* 3. ANIMASI SCROLL */
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add("show");
  });
}, { threshold: 0.05 });
document.querySelectorAll(".phone-wrapper section").forEach(s => observer.observe(s));

/* 4. HITUNG MUNDUR RESEPSI */
function updateCountdown() {
  const distance = Math.max(0, weddingDate - Date.now());
  const values = {
    days: Math.floor(distance / 86400000),
    hours: Math.floor(distance / 3600000) % 24,
    minutes: Math.floor(distance / 60000) % 60,
    seconds: Math.floor(distance / 1000) % 60
  };
  for (const id in values) {
    document.getElementById(id).textContent = String(values[id]).padStart(2, "0");
  }
}
setInterval(updateCountdown, 1000);
updateCountdown();

/* 5. UCAPAN & DOA */
const form = document.getElementById("wish-form");
const wishList = document.getElementById("wish-list");

function createWishCard(name, message) {
  const card = document.createElement("div");
  card.className = "wish-card";
  const title = document.createElement("strong");
  const text = document.createElement("p");
  title.textContent = name;
  text.textContent = message;
  card.append(title, text);
  return card;
}

async function loadWish() {
  if (!scriptURL) return;
  try {
    const response = await fetch(scriptURL + "?t=" + Date.now());
    if (!response.ok) throw new Error("HTTP Error: " + response.status);
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error("Format data tidak sesuai.");
    const rows = data.filter((item, index) => {
      if (!Array.isArray(item)) return false;
      const name = String(item[0] ?? "").trim();
      const message = String(item[2] ?? "").trim();
      if (!name || !message) return false;
      return !(index === 0 && name.toLowerCase() === "nama");
    });
    wishList.innerHTML = "";
    rows.reverse().forEach(item => wishList.appendChild(createWishCard(item[0], item[2])));
  } catch (error) {
    console.error("Gagal memuat ucapan:", error);
    wishList.innerHTML = "<p>Ucapan belum dapat dimuat. Silakan coba beberapa saat lagi.</p>";
  }
}

form.addEventListener("submit", async e => {
  e.preventDefault();
  const button = form.querySelector('button[type="submit"]');
  const name = document.getElementById("name").value.trim();
  const attendance = document.getElementById("attendance").value;
  const message = document.getElementById("message").value.trim();
  if (!name || !attendance || !message) {
    alert("Mohon lengkapi semua data.");
    return;
  }
  if (!scriptURL) {
    alert("Fitur ucapan belum diaktifkan.");
    return;
  }
  button.disabled = true;
  button.textContent = "Mengirim...";
  try {
    const response = await fetch(scriptURL, { method: "POST", body: JSON.stringify({ name, attendance, message }) });
    const hasil = await response.json();
    if (hasil.result !== "success") throw new Error(hasil.error || "Gagal menyimpan");
    wishList.prepend(createWishCard(name, message));
    alert("Terima kasih atas ucapan dan doa Anda 🤍");
    form.reset();
    setTimeout(loadWish, 1500);
  } catch (error) {
    console.error("Gagal mengirim ucapan:", error);
    alert("Ucapan gagal dikirim. Periksa koneksi internet Anda.");
  } finally {
    button.disabled = false;
    button.textContent = "Kirim";
  }
});
loadWish();

/* 6. SALIN REKENING (nomor diambil dari kartu yang diklik) */
function copyRekening(button) {
  const number = button.closest(".gift-card").querySelector(".rekening").textContent.replace(/\D/g, "");
  if (!number) {
    alert("Nomor rekening belum diisi.");
    return;
  }
  navigator.clipboard.writeText(number)
    .then(() => alert("Nomor rekening berhasil disalin 🤍"))
    .catch(() => alert("Gagal menyalin. Silakan salin manual."));
}