#!/bin/bash

# Renkler
GREEN='\033[0;32m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🚀 Docker Down-Up Time Testi Başlıyor...${NC}\n"

# 1. DOWN TESTİ
echo -e "${RED}🛑 Servisler durduruluyor (docker-compose down)...${NC}"
start_time=$(date +%s)
docker-compose down
end_time=$(date +%s)
down_duration=$((end_time - start_time))
echo -e "${GREEN}✅ Servisler durduruldu! Süre: ${down_duration} saniye.${NC}\n"

# 2. UP TESTİ
echo -e "${BLUE}🆙 Servisler başlatılıyor (docker-compose up -d)...${NC}"
start_time=$(date +%s)
docker-compose up -d

echo -e "⏳ Servislerin 'Healthy' olması bekleniyor (bu biraz zaman alabilir)..."

# Bekleme döngüsü (Maksimum 120 saniye)
timeout=120
elapsed=0
while [ $elapsed -lt $timeout ]; do
    # Tüm servislerin durumunu kontrol et
    STATUS=$(docker ps --format "{{.Names}}: {{.Status}}" | grep -E "medusa-db-app|medusa-redis-app|medusa-backend-app")
    HEALTHY_COUNT=$(echo "$STATUS" | grep "(healthy)" | wc -l)
    
    # Kaç servis hedefleniyor (3: db, redis, backend)
    if [ "$HEALTHY_COUNT" -eq 3 ]; then
        break
    fi
    
    echo -ne "   Beklenen süre: ${elapsed}s / ${timeout}s (Hazır servis: ${HEALTHY_COUNT}/3)\r"
    sleep 2
    elapsed=$((elapsed + 2))
done

end_time=$(date +%s)
up_duration=$((end_time - start_time))

echo -e "\n"
echo -e "-------------------------------------------"
echo -e "${BLUE}📊 TEST SONUÇLARI:${NC}"
echo -e "   Kapanış Süresi (Down): ${down_duration} sn"
echo -e "   Açılış ve Hazır Olma Süresi (Up): ${up_duration} sn"
echo -e "-------------------------------------------"

if [ "$HEALTHY_COUNT" -eq 3 ]; then
    echo -e "${GREEN}✨ TÜM SİSTEM AYAKTA VE SAĞLIKLI!${NC}"
else
    echo -e "${RED}⚠️ UYARI: Bazı servisler beklenen sürede healthy olmadı!${NC}"
    docker ps
fi
