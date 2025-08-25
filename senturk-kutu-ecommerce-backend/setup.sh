docker-compose -f ../docker-compose.yml down -v
docker-compose -f ../docker-compose.yml up -d

yarn medusa db:migrate

yarn medusa exec src/scripts/seed.ts

yarn dev