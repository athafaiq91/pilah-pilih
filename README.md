---
title: PilahPilih
emoji: ♻️
colorFrom: green
colorTo: green
sdk: docker
app_port: 7860
pinned: false
disable_embedding: false
show_window: true
---

# PilahPilih

Aplikasi web untuk mengklasifikasikan foto sampah menggunakan model ResNet-50 (PyTorch) dan backend FastAPI. Frontend statis (`index.html`, `index.js`) disajikan langsung oleh server FastAPI yang sama.

## Kategori sampah

Model (`resnet_model_RGB.pth`) mengenali 12 kelas:

`battery`, `biological`, `brown-glass`, `cardboard`, `clothes`, `green-glass`, `metal`, `paper`, `plastic`, `shoes`, `trash`, `white-glass`

Jika nilai keyakinan (confidence) prediksi kurang dari `0.5`, API mengembalikan `Tidak Dikenali`. Kelas `battery` dan `trash` ditandai dengan `isB3: true`.

## Menjalankan secara lokal

Pastikan bobot model `resnet_model_RGB.pth` sudah terunduh melalui Git LFS, lalu jalankan:

```bash
pip install -r requirements.txt
uvicorn app:app --host 0.0.0.0 --port 7860
```

Buka `http://localhost:7860` di browser.

## Menjalankan dengan Docker

```bash
docker build -t pilahpilih .
docker run -p 7860:7860 pilahpilih
```

## Endpoint API

`GET /` menyajikan halaman utama (`index.html`).

`GET /ping` mengembalikan `{"status": "alive"}` tanpa menjalankan inferensi model.

`POST /predict` menerima file gambar melalui multipart form field `file` dan mengembalikan JSON berisi hasil klasifikasi:

```json
{
  "class": "plastic",
  "confidence": 0.91,
  "isB3": false
}
```

*(Angka `confidence` di atas hanya contoh format respons.)*

## Struktur file

```text
.
├── app.py                # Server FastAPI dan inferensi PyTorch (ResNet-50)
├── index.html            # Antarmuka web
├── index.js              # Logika frontend
├── resnet_model_RGB.pth  # Bobot model terlatih (disimpan via Git LFS)
├── requirements.txt      # Dependensi Python
├── Dockerfile            # Konfigurasi container pada port 7860
└── tim-picture.jpg       # Gambar tim
```
