# 🚀 Plaka Tanıma Sistemi - Kurulum Notları

## ⚠️ ÖNEMLİ: Python ve Paket Sürümleri

### Python Sürümü
- **Önerilen:** Python 3.10 veya 3.11
- **Not:** Python 3.12 ile motor/pymongo paketlerinde uyumsuzluk olabilir

### Kritik Paket Sürümleri

```txt
pymongo==4.5.0  ⚠️ DİKKAT: Motor 3.3.1 ile uyumlu
motor==3.3.1
numpy>=2.0.0,<2.3.0  ⚠️ DİKKAT: OpenCV 4.12 ile uyumlu
opencv-python-headless>=4.8.0
```

## 🔧 Kurulum Adımları

### 1. MongoDB Kurulumu
```bash
# MongoDB'yi başlatın
mongod --dbpath <veritabanı-yolu>
```

### 2. Backend Kurulumu
```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
```

### 3. .env Dosyası Oluşturma
Backend klasöründe `.env` dosyası oluşturun:
```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=plate_recognition_db
CORS_ORIGINS=*
```

### 4. Backend Başlatma
```bash
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

### 5. Frontend Kurulumu
```bash
cd frontend
npm install  # veya yarn install
```

### 6. Frontend .env Dosyası
Frontend klasöründe `.env` dosyası oluşturun:
```env
REACT_APP_BACKEND_URL=http://localhost:8001
```

### 7. Frontend Başlatma
```bash
npm start  # veya yarn start
```

## 🎯 İki Dashboard Modu

### 1. Klasik Dashboard (/)
- HTTP streaming
- Stabil ve güvenilir
- Tüm özellikleri içerir

### 2. WebRTC Dashboard (/dashboard-webrtc)
- Socket.IO tabanlı
- Daha hızlı ve akıcı
- Düşük latency
- Gerçek zamanlı streaming

## 🔄 Modlar Arası Geçiş
- Ana dashboard'da: **"WebRTC Moduna Geç"** butonu
- WebRTC dashboard'da: **"Klasik Moda Dön"** butonu

## 🐛 Sorun Giderme

### Motor/PyMongo Import Hatası
```
ImportError: cannot import name '_QUERY_OPTIONS' from 'pymongo.cursor'
```
**Çözüm:** pymongo ve motor sürümlerini requirements.txt'teki gibi ayarlayın

### NumPy/OpenCV Çakışması
```
ERROR: Cannot install numpy==1.26.4 and opencv-python-headless==4.12.0.88
```
**Çözüm:** numpy>=2.0.0 kullanın

### Socket.IO Bağlantı Sorunu
- Backend'in çalıştığından emin olun
- CORS ayarlarını kontrol edin
- Browser console'da hata mesajlarını kontrol edin

## 📦 Gerekli Yazılımlar

1. **Python 3.10 veya 3.11**
2. **Node.js 16+**
3. **MongoDB 5.0+**
4. **Tesseract OCR** (plaka okuma için)
5. **Webcam veya IP Kamera** (test için)

## 🎥 Kamera Yapılandırması

### Webcam
- Type: `webcam`
- URL: `0` (varsayılan kamera) veya `1`, `2` (diğer kameralar)

### RTSP Kamera
- Type: `rtsp`
- URL: `rtsp://kullanici:sifre@192.168.1.100:554/stream`

### HTTP Kamera
- Type: `http`
- URL: `http://192.168.1.100/video.mjpg`

## 📞 Destek

Sorun yaşarsanız:
1. Backend loglarını kontrol edin
2. Frontend console'u kontrol edin
3. MongoDB'nin çalıştığından emin olun
4. Paket sürümlerini kontrol edin

## 🎉 Başarılı Kurulum Kontrolü

Backend çalışıyor mu?
```bash
curl http://localhost:8001/api/
# Beklenen: {"message":"Evo Teknoloji Plaka Tanıma Sistemi API"}
```

Frontend çalışıyor mu?
- Tarayıcıda: `http://localhost:3000`
- Dashboard görünmeli
