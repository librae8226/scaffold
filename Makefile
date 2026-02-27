.PHONY: help up down restart logs migrate seed test

help:
	@echo "Available commands:"
	@echo "  make up          - Start all services"
	@echo "  make down        - Stop all services"
	@echo "  make restart     - Restart all services"
	@echo "  make logs        - View logs from all services"
	@echo "  make migrate     - Run database migrations"
	@echo "  make seed        - Seed database with initial data"
	@echo "  make test        - Run backend tests"
	@echo "  make clean       - Remove all containers and volumes"

up:
	docker compose up -d

down:
	docker compose down

restart:
	docker compose restart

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
