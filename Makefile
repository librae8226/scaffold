.PHONY: help up down restart logs migrate seed test clean shell-backend shell-admin shell-portal build

help:
	@echo "Available commands:"
	@echo "  make up             - Start all services (detached)"
	@echo "  make down           - Stop all services"
	@echo "  make restart        - Restart all services"
	@echo "  make build          - Rebuild all images"
	@echo "  make logs           - Tail logs from all services"
	@echo "  make migrate        - Run database migrations (alembic upgrade head)"
	@echo "  make seed           - Seed database with initial admin account"
	@echo "  make test           - Run backend tests"
	@echo "  make clean          - Remove containers, volumes, and local deps"
	@echo "  make shell-backend  - Open a shell in the backend container"
	@echo "  make shell-admin    - Open a shell in the frontend-admin container"
	@echo "  make shell-portal   - Open a shell in the frontend-portal container"

up:
	docker compose up -d

down:
	docker compose down

restart:
	docker compose restart

build:
	docker compose build

logs:
	docker compose logs -f

migrate:
	docker compose exec backend alembic upgrade head

seed:
	docker compose exec backend python -m scripts.seed

test:
	docker compose exec backend pytest

clean:
	docker compose down -v
	rm -rf backend/.venv
	rm -rf frontend-admin/node_modules
	rm -rf frontend-portal/node_modules

shell-backend:
	docker compose exec backend bash

shell-admin:
	docker compose exec frontend-admin sh

shell-portal:
	docker compose exec frontend-portal sh
