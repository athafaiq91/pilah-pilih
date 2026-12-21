# Pilah Pilih

Pilah Pilih adalah aplikasi web klasifikasi gambar sampah berbasis Python dan model deep learning ResNet (`resnet_model_RGB.pth`). Aplikasi ini membantu pengguna mengenali jenis sampah dari gambar yang diunggah melalui antarmuka web sederhana, dilengkapi konfigurasi Docker serta alur sinkronisasi otomatis ke Hugging Face Spaces menggunakan GitHub Actions.

## Fitur Utama

* **Klasifikasi Gambar Berbasis Deep Learning**: Memproses gambar yang diunggah pengguna menggunakan model ResNet (`resnet_model_RGB.pth`) pada backend Python (`app.py`).
* **Antarmuka Web Ringan**: Halaman frontend (`index.html` dan `index.js`) yang langsung berinteraksi dengan endpoint backend untuk menampilkan hasil prediksi.
* **Siap Deployment dengan Docker**: Tersedia `Dockerfile` untuk membangun dan menjalankan aplikasi dalam container secara konsisten.
* **Sinkronisasi Otomatis ke Hugging Face Spaces**: Dilengkapi workflow GitHub Actions (`.github/workflows/sync-hf.yml`) untuk memperbarui deployment di Hugging Face setiap kali ada perubahan di repositori.

## Teknologi yang Digunakan

* **Backend & Machine Learning**: Python, PyTorch (ResNet), `requirements.txt`
* **Frontend**: HTML, JavaScript (`index.html`, `index.js`)
* **Deployment & Otomasi**: Docker, GitHub Actions, Hugging Face Spaces

## Struktur Proyek

```text
pilah-pilih/
├── .github/
│   └── workflows/
│       └── sync-hf.yml          # Workflow sinkronisasi otomatis ke Hugging Face Spaces
├── .gitattributes               # Konfigurasi Git LFS untuk file besar
├── Dockerfile                   # Konfigurasi container untuk deployment
├── README.md                    # Dokumentasi proyek
├── app.py                       # Aplikasi backend dan inferensi model
├── index.html                   # Halaman utama antarmuka web
├── index.js                     # Logika interaksi frontend dan request API
├── requirements.txt             # Daftar dependensi Python
├── resnet_model_RGB.pth         # File bobot model ResNet terlatih (Git LFS)
└── tim-picture.jpg              # Aset gambar pendukung (Git LFS)
```

## Cara Menjalankan di Lokal

### Persyaratan

* **Python 3** dan **pip**
* **Git LFS** (karena file model `resnet_model_RGB.pth` dikelola menggunakan Git LFS)

### 1. Menjalankan Secara Langsung

1. Clone repositori ini:
   ```bash
   git clone https://github.com/athafaiq91/pilah-pilih.git
   cd pilah-pilih
   ```

2. Pastikan file Git LFS sudah terunduh:
   ```bash
   git lfs pull
   ```

3. Pasang dependensi Python:
   ```bash
   pip install -r requirements.txt
   ```

4. Jalankan aplikasi:
   ```bash
   python app.py
   ```

### 2. Menjalankan dengan Docker

1. Bangun image Docker:
   ```bash
   docker build -t pilah-pilih .
   ```

2. Jalankan container:
   ```bash
   docker run -p 7860:7860 pilah-pilih
   ```
   *(Sesuaikan port dengan konfigurasi di dalam `app.py` dan `Dockerfile` jika berbeda.)*

## Lisensi

Proyek ini dibuat untuk keperluan pembelajaran dan portofolio.
