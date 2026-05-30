# Mengimpor modul io untuk mengelola operasi input dan output
import io

# Mengimpor pustaka utama PyTorch untuk pemrosesan tensor
import torch

# Mengimpor modul jaringan saraf tiruan dari PyTorch
import torch.nn as nn

# Mengimpor fungsi fungsional seperti aktivasi dan softmax
import torch.nn.functional as F

# Mengimpor kumpulan arsitektur model standar seperti ResNet
import torchvision.models as models

# Mengimpor pustaka untuk transformasi dan prapemrosesan gambar
import torchvision.transforms as transforms

# Mengimpor komponen inti FastAPI untuk membuat aplikasi
from fastapi import FastAPI, File, UploadFile

# Mengimpor modul untuk mengatasi kebijakan keamanan lintas asal akses
from fastapi.middleware.cors import CORSMiddleware

# Mengimpor modul antarmuka pemrosesan gambar
from PIL import Image

# Mengimpor kelas untuk menyajikan file sebagai respons
from fastapi.responses import FileResponse

# Mengimpor modul untuk menyajikan file statis
from fastapi.staticfiles import StaticFiles

# Membuat instance aplikasi utama FastAPI
app = FastAPI()

# Menyajikan file statis dari direktori saat ini
app.mount("/static", StaticFiles(directory="."), name="static")

# Menambahkan lapisan pengaturan keamanan akses pada aplikasi
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mendefinisikan kelas struktur model kustom
class ResNet95(nn.Module):
    
    # Fungsi inisialisasi arsitektur jaringan
    def __init__(self, num_classes):
        
        # Menjalankan fungsi inisialisasi dari kelas induk
        super().__init__()
        
        # Memuat cetak biru arsitektur dasar
        self.network = models.resnet50()
        
        # Mengambil jumlah dimensi fitur masukan
        num_ftrs = self.network.fc.in_features
        
        # Mengganti lapisan klasifikasi akhir
        self.network.fc = nn.Sequential(
            nn.Linear(num_ftrs, 512),
            nn.ReLU(),
            nn.Dropout(0.4),
            nn.Linear(512, num_classes)
        )

    # Fungsi untuk menjalankan alur inferensi data
    def forward(self, xb):
        
        # Mengembalikan hasil kalkulasi fitur gambar
        return self.network(xb)

# Daftar susunan nama kategori objek sampah
classes = ['battery', 'biological', 'brown-glass', 'cardboard', 'clothes', 'green-glass', 'metal', 'paper', 'plastic', 'shoes', 'trash', 'white-glass']

# Menetapkan batas minimum tingkat keyakinan prediksi
THRESHOLD = 0.5

# Mengaktifkan pemrosesan berbasis kartu grafis jika tersedia
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# Membuat objek model baru
model = ResNet95(len(classes))

# Memuat bobot parameter yang telah dilatih
model.load_state_dict(torch.load("resnet_model_RGB.pth", map_location=device))

# Memindahkan seluruh komputasi objek model ke memori perangkat
model.to(device)

# Mengubah status model ke mode evaluasi
model.eval()

# Menyusun rangkaian tahapan prapemrosesan gambar
transform = transforms.Compose([
    transforms.Resize(256),
    transforms.CenterCrop(224),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

# Mengarahkan rute halaman utama situs menuju dokumen HTML
@app.get("/")
async def serve_frontend():
    return FileResponse("index.html")

# Menetapkan rute tautan API khusus untuk mengecek status keaktifan aplikasi (anti-sleep)
@app.get("/ping")
async def ping_server():
    
    # Mengembalikan status hidup sederhana tanpa memproses model AI
    return {"status": "alive"}

# Menetapkan rute tautan API untuk menerima data prediksi
@app.post("/predict")
async def predict_image(file: UploadFile = File(...)):
    
    # Membaca seluruh aliran data dari berkas unggahan
    image_bytes = await file.read()
    
    # Membuka data sebagai objek gambar format warna RGB
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    
    # Menjalankan prapemrosesan gambar
    img_tensor = transform(img).unsqueeze(0).to(device)
    
    # Membuka blokir kalkulasi tanpa menghitung gradien
    with torch.no_grad():
        
        # Menjalankan tensor gambar ke dalam model
        output = model(img_tensor)
        
        # Mengonversi nilai keluaran mentah menjadi probabilitas
        probabilities = F.softmax(output, dim=1)
        
        # Mengambil nilai probabilitas tertinggi beserta indeks posisi kelas
        confidence, predicted_idx = torch.max(probabilities, 1)
        
    # Mengambil nilai numerik murni tingkat keyakinan prediksi
    confidence_val = confidence.item()
    
    # Memeriksa apakah nilai keyakinan prediksi di bawah ambang batas
    if confidence_val < THRESHOLD:
        
        # Mengembalikan respons khusus jika objek tidak dikenali
        return {
            "class": "Tidak Dikenali",
            "confidence": confidence_val,
            "isB3": False
        }
    
    # Mendapatkan nama teks kategori sampah berdasarkan indeks posisi
    predicted_class = classes[predicted_idx.item()]
    
    # Mengembalikan data hasil analisa klasifikasi akhir
    return {
        "class": predicted_class,
        "confidence": float(confidence_val),
        "isB3": predicted_class in ['battery', 'trash']
    }