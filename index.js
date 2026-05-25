const BACKEND_URL = ""; // Menyimpan alamat lokasi titik akhir peladen backend FastAPI

const classDatabase = { // Basis data informasi panduan pengelolaan sampah berdasarkan nama kelas model
    "battery": { name: "Baterai", isB3: true, guide: ["Simpan di tempat kering.", "Jangan dibuang ke tempat sampah biasa.", "Kirim ke fasilitas pengolahan limbah B3."] },
    "biological": { name: "Sampah Organik", isB3: false, guide: ["Bisa dijadikan pupuk kompos.", "Pisahkan dari sampah anorganik.", "Jangan dicampur plastik."] },
    "brown-glass": { name: "Kaca Coklat", isB3: false, guide: ["Bilas sisa cairan.", "Jangan sampai pecah di tempat umum.", "Salurkan ke bank sampah."] },
    "cardboard": { name: "Kardus", isB3: false, guide: ["Lipat hingga pipih.", "Jaga agar tetap kering.", "Berikan ke pengepul atau bank sampah."] },
    "clothes": { name: "Pakaian Bekas", isB3: false, guide: ["Cuci bersih sebelum didonasikan.", "Bisa didaur ulang menjadi lap pembersih.", "Salurkan ke yayasan donasi."] },
    "green-glass": { name: "Kaca Hijau", isB3: false, guide: ["Bilas sisa cairan.", "Pisahkan tutup botol.", "Salurkan ke bank sampah."] },
    "metal": { name: "Logam", isB3: false, guide: ["Bersihkan dari sisa kotoran.", "Kumpulkan kaleng/besi bekas.", "Jual ke pengepul rongsokan."] },
    "paper": { name: "Kertas", isB3: false, guide: ["Jauhkan dari air dan minyak.", "Kumpulkan dalam tumpukan rapi.", "Daur ulang menjadi kertas baru."] },
    "plastic": { name: "Plastik", isB3: false, guide: ["Bilas botol plastik atau wadah.", "Remukkan untuk menghemat ruang.", "Kirim ke bank sampah."] },
    "shoes": { name: "Sepatu", isB3: false, guide: ["Bersihkan sol dari tanah.", "Jika layak pakai, donasikan.", "Jika rusak, buang ke sampah umum."] },
    "trash": { name: "Sampah Umum", isB3: true, guide: ["Masukkan ke kantong sampah tertutup.", "Hindari kontaminasi silang.", "Buang ke tempat sampah yang sesuai."] },
    "white-glass": { name: "Kaca Bening", isB3: false, guide: ["Bilas sisa cairan.", "Pisahkan dari sampah lain.", "Salurkan ke bank sampah."] },
    "Unknown": { name: "Tidak Dikenali", isB3: false, guide: ["Objek tidak sesuai kategori.", "Pastikan gambar fokus.", "Coba ambil ulang dengan pencahayaan terang."] }
};

const btnUpload = document.getElementById("btnUpload"); // Mengambil elemen tombol untuk aksi unggah berkas gambar
const btnCamera = document.getElementById("btnCamera"); // Mengambil elemen tombol untuk mengaktifkan fitur kamera langsung
const fileInput = document.getElementById("fileInput"); // Mengambil elemen input tipe berkas yang tersembunyi
const inputContainer = document.getElementById("inputContainer"); // Mengambil elemen wadah menu utama pilihan input unggahan
const cameraContainer = document.getElementById("cameraContainer"); // Mengambil elemen wadah area tampilan siaran langsung kamera
const cameraFeed = document.getElementById("cameraFeed"); // Mengambil elemen pemutar video untuk menampilkan siaran kamera
const btnCloseCamera = document.getElementById("btnCloseCamera"); // Mengambil elemen tombol untuk menutup mode kamera aktif
const canvas = document.getElementById("canvas"); // Mengambil elemen kanvas tersembunyi untuk manipulasi pemotongan gambar piksel
const dropZone = document.getElementById("dropZone"); // Mengambil elemen area sensitif untuk penyeretan dokumen gambar

let stream = null; // Variabel global untuk menyimpan objek data aliran kendali kamera aktif
let detectionInterval = null; // Variabel global untuk menyimpan referensi pengulangan waktu deteksi otomatis
let isDetecting = false; // Variabel penanda status untuk mencegah tumpang tindih proses pengiriman data prediksi

function navigateTo(page) { // Fungsi untuk mengatur perpindahan antar halaman utama aplikasi pilah pilih sampah
    if (page === "team") { // Memeriksa jika tujuan perpindahan navigasi menuju ke halaman perkenalan tim
        if (stream) closeCamera(); // Mematikan fitur siaran kamera secara aman jika terdeteksi masih menyala
        document.getElementById("mainPage").classList.add("hidden"); // Menyembunyikan tampilan halaman utama deteksi objek
        document.getElementById("teamPage").classList.remove("hidden"); // Memunculkan susunan tampilan informasi profil anggota tim
        window.scrollTo({ top: 0, behavior: "smooth" }); // Menggulirkan layar browser secara halus menuju ke bagian paling atas
    } else { // Jika tujuan navigasi kembali ke halaman utama aplikasi
        document.getElementById("teamPage").classList.add("hidden"); // Menyembunyikan susunan halaman informasi profil tim
        document.getElementById("mainPage").classList.remove("hidden"); // Menampilkan kembali halaman utama area deteksi sampah
        window.scrollTo({ top: 0, behavior: "smooth" }); // Menggulirkan posisi layar secara halus kembali ke atas halaman utama
    }
}

btnUpload.addEventListener("click", () => fileInput.click()); // Memicu klik pada input berkas tersembunyi saat tombol unggah ditekan

dropZone.addEventListener("dragover", (e) => { // Mengatur perubahan gaya visual area saat ada berkas yang diseret di atasnya
    e.preventDefault(); // Membatalkan aksi bawaan browser agar operasi penyeretan berkas diizinkan
    btnUpload.classList.add("border-emerald-500", "bg-emerald-500/10"); // Menambahkan kelas CSS warna hijau pada bingkai area seret
});

dropZone.addEventListener("dragleave", () => { // Mengembalikan gaya visual area seret saat berkas dipindahkan keluar bingkai
    btnUpload.classList.remove("border-emerald-500", "bg-emerald-500/10"); // Menghapus kelas CSS warna hijau aksen dari bingkai seret
});

dropZone.addEventListener("drop", (e) => { // Menangani aksi saat dokumen gambar dilepaskan tepat di dalam area target
    e.preventDefault(); // Menghentikan perilaku standar browser yang membuka berkas gambar secara langsung
    btnUpload.classList.remove("border-emerald-500", "bg-emerald-500/10"); // Memulihkan tampilan awal bingkai area seret berkas
    const file = e.dataTransfer.files[0]; // Mengambil objek data berkas pertama yang dijatuhkan oleh pengguna
    if (file && file.type.startsWith("image/")) handleFileSelection(file); // Memproses berkas jika valid berjenis format citra gambar
});

fileInput.addEventListener("change", (e) => { // Menangkap perubahan kondisi saat pengguna memilih berkas lewat jendela sistem
    if (e.target.files[0]) handleFileSelection(e.target.files[0]); // Menjalankan pemrosesan jika terdeteksi ada satu berkas terpilih
});

function handleFileSelection(file) { // Fungsi untuk memproses visualisasi awal gambar statis yang dimasukkan pengguna
    const reader = new FileReader(); // Membuat objek pembaca dokumen dari API standar browser web
    reader.onload = function(event) { // Menetapkan fungsi aksi setelah proses pembacaan dokumen selesai dilakukan
        const img = document.getElementById("previewImage"); // Mengambil elemen visual penampil gambar statis
        img.src = event.target.result; // Memasukkan hasil konversi data alamat dasar pembacaan ke sumber gambar pratinjau
        img.classList.remove("hidden"); // Menampilkan elemen gambar pratinjau ke layar pengguna
        inputContainer.classList.add("hidden"); // Menyembunyikan kotak menu utama pemilihan metode input dokumen
    };
    reader.readAsDataURL(file); // Membaca data berkas fisik dan mengubahnya menjadi format string alamat data lokal
    processStaticFile(file); // Mengirimkan berkas fisik langsung menuju fungsi pengolahan data ke peladen backend
}

btnCamera.addEventListener("click", async () => { // Menambahkan pendengar peristiwa saat tombol kamera diklik
    inputContainer.classList.add("hidden"); // Menyembunyikan wadah pilihan input awal dari layar
    cameraContainer.classList.remove("hidden"); // Menampilkan wadah antarmuka siaran kamera utama
    
    let overlay = document.getElementById("cameraOverlay"); // Mencari elemen lapisan kotak fokus pada struktur dokumen
    if (!overlay) { // Memeriksa apakah lapisan kotak fokus tersebut belum dibuat sebelumnya
        overlay = document.createElement("div"); // Membuat elemen divisi baru untuk panduan fokus
        overlay.id = "cameraOverlay"; // Memberikan identitas khusus pada lapisan fokus tersebut
        overlay.style.position = "absolute"; // Mengatur posisi elemen agar melayang secara independen
        overlay.style.top = "50%"; // Mendorong elemen ke tengah secara vertikal
        overlay.style.left = "50%"; // Mendorong elemen ke tengah secara horizontal
        overlay.style.transform = "translate(-50%, -50%)"; // Menyelaraskan titik tengah elemen tepat di tengah layar
        overlay.style.width = "224px"; // Menetapkan ukuran lebar area potong menjadi dua ratus dua puluh empat piksel
        overlay.style.height = "224px"; // Menetapkan ukuran tinggi area potong menjadi dua ratus dua puluh empat piksel
        overlay.style.border = "4px dashed #10b981"; // Membuat garis batas putus putus dengan warna hijau
        overlay.style.borderRadius = "12px"; // Membulatkan sudut kotak panduan agar terlihat modern
        overlay.style.boxShadow = "0 0 0 9999px rgba(0, 0, 0, 0.5)"; // Memberikan efek gelap pekat pada area luar kotak hijau
        overlay.style.pointerEvents = "none"; // Membiarkan sentuhan jari tembus ke elemen di bawahnya
        overlay.style.zIndex = "10"; // Menaruh kotak panduan pada lapisan paling atas
        
        cameraContainer.style.position = "relative"; // Menjadikan wadah kamera sebagai jangkar elemen absolut
        cameraContainer.style.overflow = "hidden"; // Memotong sisa bayangan gelap yang keluar dari wadah kamera
        cameraContainer.appendChild(overlay); // Memasukkan lapisan fokus hijau ke dalam wadah pemutar video
    }
    
    try { // Memulai blok percobaan akses ke modul kamera gawai
        stream = await navigator.mediaDevices.getUserMedia({ // Meminta izin ke sistem operasi untuk menggunakan modul kamera
            video: { // Mendefinisikan pengaturan parameter untuk aliran video yang diminta
                facingMode: "environment", // Meminta sistem untuk mengutamakan kamera belakang gawai
                width: { ideal: 1080 }, // Mengharapkan resolusi horizontal pada angka seribu delapan puluh piksel
                height: { ideal: 1080 }, // Mengharapkan resolusi vertikal pada angka seribu delapan puluh piksel
                advanced: [{ focusMode: "continuous" }] // Mengaktifkan mode pencarian fokus lensa secara terus menerus
            } 
        }); // Menutup pengaturan parameter permintaan akses kamera
        
        cameraFeed.srcObject = stream; // Mengarahkan aliran data optik langsung ke elemen pemutar video antarmuka
        
        cameraFeed.onloadedmetadata = () => { // Menunggu hingga informasi awal video berhasil dibaca sepenuhnya
            cameraFeed.play(); // Memutar siaran langsung dari kamera di layar gawai
        }; // Menutup fungsi penanganan pemutaran kamera
        
        const videoTrack = stream.getVideoTracks()[0]; // Mengambil trek video pertama dari aliran siaran langsung
        
        setTimeout(async () => { // Memulai fungsi penundaan waktu sebelum mengeksekusi penyalaan senter
            try { // Memulai blok percobaan modifikasi perangkat keras kamera
                const capabilities = videoTrack.getCapabilities(); // Membaca daftar kemampuan yang dimiliki oleh modul lensa gawai
                if (capabilities.torch) { // Memeriksa ketersediaan modul senter pada daftar kemampuan tersebut
                    await videoTrack.applyConstraints({ // Menerapkan aturan baru pada trek video yang sedang berjalan
                        advanced: [{ torch: true }] // Memerintahkan sistem untuk menyalakan lampu senter kamera
                    }); // Menutup perintah penerapan aturan senter
                } // Menutup logika pengecekan ketersediaan senter
            } catch (error) { // Menangkap kegagalan jika senter tidak bisa dihidupkan
                console.error("Gagal menyalakan senter", error); // Mencetak detail kegagalan penyalaan senter pada konsol peramban
            } // Menutup penanganan kesalahan pada modul senter
        }, 500); // Menetapkan jeda waktu lima ratus milidetik untuk memberikan waktu bagi kamera menyala sempurna
        
        detectionInterval = setInterval(autoCaptureAndPredict, 1500); // Menjalankan pengulangan penangkapan dan klasifikasi setiap satu setengah detik
        
    } catch (err) { // Menangkap penolakan izin akses kamera atau ketiadaan perangkat
        alert("Akses kamera ditolak atau gawai tidak mendukung."); // Memperingatkan pengguna tentang kegagalan inisialisasi modul kamera
        closeCamera(); // Menghentikan seluruh proses dan memulihkan antarmuka ke mode unggah berkas
    } // Menutup blok peringatan kegagalan kamera utama
}); // Menutup keseluruhan fungsi klik pendengar tombol kamera

function closeCamera() { // Fungsi untuk menghentikan operasional fitur kamera dan membersihkan sisa memori pelacakan
    if (detectionInterval) { clearInterval(detectionInterval); detectionInterval = null; } // Menghapus siklus interval waktu pengambilan gambar otomatis
    if (stream) { stream.getTracks().forEach(track => track.stop()); stream = null; } // Mematikan fungsi kerja seluruh sensor lensa kamera aktif
    cameraContainer.classList.add("hidden"); // Menyembunyikan wadah area visual pemutar siaran langsung video kamera
    inputContainer.classList.remove("hidden"); // Menampilkan kembali menu utama pemilihan metode input dokumen gambar
    resetDemo(); // Menjalankan fungsi pembersihan seluruh data hasil analisa klasifikasi sebelumnya
}
btnCloseCamera.addEventListener("click", closeCamera); // Menghubungkan tombol tutup dengan fungsi penutupan kamera aktif secara aman

async function autoCaptureAndPredict() { // Fungsi asinkronus untuk memotong area tengah gambar kamera secara otomatis dan berkala
    if (isDetecting) return; // Menghentikan eksekusi jika proses pengiriman data prediksi sebelumnya terdeteksi belum tuntas
    if (!cameraFeed.videoWidth || !cameraFeed.videoHeight) return; // Memastikan data resolusi dimensi video kamera sudah tersedia sempurna
    
    isDetecting = true; // Mengaktifkan penanda proses pendeteksian sedang berjalan ke sistem aplikasi
    
    const minDim = Math.min(cameraFeed.videoWidth, cameraFeed.videoHeight); // Mengambil nilai dimensi ukuran terpendek dari resolusi kamera aktif
    
    canvas.width = 224; // Mengunci ukuran lebar kanvas manipulasi gambar tepat pada standar model yaitu 224 piksel
    canvas.height = 224; // Mengunci ukuran tinggi kanvas manipulasi gambar tepat pada standar model yaitu 224 piksel
    
    const startX = (cameraFeed.videoWidth - minDim) / 2; // Menghitung titik kordinat awal pemotongan horizontal tepat di tengah video
    const startY = (cameraFeed.videoHeight - minDim) / 2; // Menghitung titik kordinat awal pemotongan vertikal tepat di tengah video
    
    const ctx = canvas.getContext("2d"); // Mengaktifkan konteks pengerjaan gambar dua dimensi pada media kanvas tersembunyi
    
    ctx.drawImage( // Melakukan pemotongan dan pengecilan dimensi gambar objek langsung dari komponen pemutar video kamera
        cameraFeed, // Sumber data gambar utama diambil dari komponen pemutar siaran video aktif
        startX, startY, minDim, minDim, // Parameter pemotongan area persegi tepat di tengah resolusi asli kamera gawai
        0, 0, 224, 224 // Parameter penggambaran ulang hasil potong ke media kanvas ukuran standar dua ratus dua puluh empat
    );
    
    canvas.toBlob(async (blob) => { // Mengonversi data visual kanvas menjadi objek bita digital dengan format kompresi
        const formData = new FormData(); // Membuat objek formulir digital untuk membungkus data kiriman HTTP POST
        formData.append("file", new File([blob], "frame.jpg", { type: "image/jpeg" })); // Memasukkan objek bita gambar ke formulir dengan nama pengenal berkas
        try { // Memulai blok percobaan pengiriman data gambar menuju ke sistem peladen backend
            const response = await fetch(`${BACKEND_URL}/predict`, { method: "POST", body: formData }); // Mengirimkan formulir gambar ke endpoint prediksi backend
            if (response.ok) { // Memeriksa jika peladen backend memberikan status respons sukses
                const result = await response.json(); // Mengurai data respons hasil analisa klasifikasi dari peladen menjadi objek JSON
                showLiveResult(result.class, result.confidence, 0); // Menampilkan visualisasi data hasil kategori sampah yang berhasil dideteksi
            }
        } catch (error) { // Menangkap kesalahan jika jalur komunikasi jaringan ke peladen backend terputus
            console.error(error); // Menuliskan detail log kesalahan sistem pada konsol inspeksi peramban
        } finally { // Blok kode yang akan selalu dijalankan setelah proses percobaan selesai dilakukan
            isDetecting = false; // Mengembalikan status penanda deteksi ke posisi siap untuk siklus pengambilan berikutnya
        }
    }, "image/jpeg", 0.85); // Mengompresi gambar hasil potong ke format JPEG dengan tingkat kualitas optimal 85 persen
}

async function processStaticFile(file) { // Fungsi asinkronus untuk mengirim dan mengolah berkas gambar unggahan statis ke peladen
    document.getElementById("placeholderResult").classList.add("hidden"); // Menyembunyikan tampilan teks panduan hasil awal aplikasi
    document.getElementById("detectionResult").classList.add("hidden"); // Menyembunyikan komponen hasil deteksi lama agar tidak membingungkan
    document.getElementById("loadingAI").classList.remove("hidden"); // Memunculkan animasi pemuat tanda model AI sedang bekerja menganalisis
    const formData = new FormData(); // Membuat wadah formulir data baru untuk proses unggahan berkas tunggal
    formData.append("file", file); // Memasukkan objek fisik dokumen gambar unggahan ke dalam formulir digital
    const startTime = performance.now(); // Mencatat waktu awal dalam satuan milidetik sebelum pengiriman data berlangsung
    try { // Memulai blok pengiriman berkas statis menuju ke peladen backend
        const response = await fetch(`${BACKEND_URL}/predict`, { method: "POST", body: formData }); // Mengirim data berkas ke endpoint klasifikasi peladen
        const result = await response.json(); // Mengonversi hasil analisa akhir peladen menjadi bentuk data objek JSON
        showLiveResult(result.class, result.confidence, Math.round(performance.now() - startTime)); // Menampilkan hasil kategori beserta durasi total pemrosesan
        document.getElementById("loadingAI").classList.add("hidden"); // Menyembunyikan kembali animasi indikator pemuat analisa kecerdasan buatan
        document.getElementById("btnReset").classList.remove("hidden"); // Memunculkan tombol reset untuk membersihkan halaman uji coba
    } catch (error) { // Menangani kondisi jika terjadi gangguan operasional pada sistem peladen backend
        alert("Server error."); // Memberikan kotak pesan peringatan gangguan peladen kepada pengguna aplikasi
        resetDemo(); // Memulihkan tampilan menu uji coba aplikasi kembali ke kondisi kosong semula
    }
}

function showLiveResult(prediction, confidence, timeMs) { // Fungsi untuk menampilkan seluruh data hasil analisa klasifikasi objek ke komponen antarmuka
    document.getElementById("placeholderResult").classList.add("hidden"); // Memastikan teks panduan pengisian awal dalam posisi tersembunyi
    document.getElementById("detectionResult").classList.remove("hidden"); // Memunculkan seluruh panel visualisasi informasi hasil analisa kategori
    const data = classDatabase[prediction] || classDatabase["Unknown"]; // Mengambil data panduan ekologis berdasarkan string label hasil prediksi model
    document.getElementById("detectedMaterial").innerText = data.name; // Mengubah teks nama material sampah pada layar dengan nama bahasa Indonesia resmi
    document.getElementById("detectionTime").innerText = timeMs; // Menampilkan durasi kecepatan respon pemrosesan sistem dalam satuan milidetik
    document.getElementById("confidenceScore").innerText = "Confidence " + (confidence * 100).toFixed(1) + "%"; // Menampilkan persentase tingkat kepastian prediksi model AI
    const b3Alert = document.getElementById("b3Alert"); // Mengambil elemen kotak tanda bahaya limbah beracun B3
    data.isB3 ? b3Alert.classList.remove("hidden") : b3Alert.classList.add("hidden"); // Mengatur visibilitas kotak peringatan bahaya sesuai status kategori sampah
    const guideList = document.getElementById("ecoGuideList"); // Mengambil elemen daftar berurutan untuk menampung baris panduan daur ulang
    guideList.innerHTML = ""; // Membersihkan seluruh daftar baris teks panduan lama yang menempel pada komponen
    data.guide.forEach(step => { // Melakukan iterasi berulang untuk menyusun setiap butir panduan pengelolaan ekologis yang baru
        const li = document.createElement("li"); // Membuat elemen daftar baris baru untuk komponen daftar informasi
        li.className = "leading-relaxed border-b border-gray-900 pb-2 last:border-0 last:pb-0 flex items-start"; // Menyusun kelas estetika tampilan baris panduan ekologis
        li.innerHTML = '<i class="fa-solid fa-check text-emerald-500 mr-2 mt-1"></i> <span>' + step + '</span>'; // Menyisipkan ikon centang hijau beserta teks instruksi daur ulang
        guideList.appendChild(li); // Memasukkan baris instruksi baru ke dalam komponen daftar utama di halaman web
    });
}

function resetDemo() { // Fungsi untuk mengembalikan kondisi seluruh komponen menu uji coba aplikasi ke format kosong bawaan
    document.getElementById("placeholderResult").classList.remove("hidden"); // Menampilkan kembali teks petunjuk awal pengisian data pengujian
    document.getElementById("detectionResult").classList.add("hidden"); // Menyembunyikan seluruh panel informasi hasil analisa klasifikasi objek
    document.getElementById("loadingAI").classList.add("hidden"); // Menyembunyikan ikon animasi indikator pemuat analisa kecerdasan buatan
    document.getElementById("btnReset").classList.add("hidden"); // Menyembunyikan tombol pengaturan ulang halaman dari pandangan pengguna
    document.getElementById("previewImage").classList.add("hidden"); // Menyembunyikan komponen visual pratinjau gambar statis unggahan
    document.getElementById("previewImage").src = ""; // Menghapus total jejak sumber data gambar lama agar menghemat memori browser

    if (cameraContainer.classList.contains("hidden")) { // Memeriksa jika posisi menu tampilan kamera sedang dalam kondisi mati
        inputContainer.classList.remove("hidden"); // Memunculkan kembali pilihan menu utama kotak seret dan unggah berkas citra
    }

    fileInput.value = ""; // Mengosongkan nilai data objek pada input elemen berkas agar file yang sama bisa dipilih berulang
}