# ── ArgusTradOps Makefile ─────────────────────────────────────────────────────
# Usage: make <target>

REGISTRY       ?= registry.finspot.in
API_IMAGE      ?= $(REGISTRY)/argustradops/api
FRONTEND_IMAGE ?= $(REGISTRY)/argustradops/frontend
TAG            ?= $(shell git rev-parse --short HEAD)
NAMESPACE      ?= finspot
RELEASE        ?= argustradops
ES_URL         ?= http://localhost:9200
PG_URL         ?= postgresql://argus:argus_dev_secret@localhost:5432/argustradops

.PHONY: help dev build push deploy rollback db-migrate es-setup logs test clean

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | \
	  awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

# ── Local Development ─────────────────────────────────────────────────────────
dev: ## Start full local stack (docker compose)
	cp -n argustradops.env.example .env || true
	docker compose up -d
	@echo "✅ Stack up:"
	@echo "   Frontend:      http://localhost:3000"
	@echo "   API:           http://localhost:8000/docs"
	@echo "   Prometheus:    http://localhost:9090"
	@echo "   Grafana:       http://localhost:3001  (admin/admin)"
	@echo "   Kibana:        http://localhost:5601"

dev-down: ## Stop local stack
	docker compose down

dev-logs: ## Tail logs for all services
	docker compose logs -f --tail=100

dev-api: ## Run API locally (no Docker)
	pip install -r argustradops_requirements.txt
	K8S_INCLUSTER=false uvicorn argustradops_api:app --reload --host 0.0.0.0 --port 8000

dev-frontend: ## Run frontend dev server
	npm install
	VITE_API_URL=http://localhost:8000 npm run dev

# ── Build ─────────────────────────────────────────────────────────────────────
build: ## Build both Docker images
	docker build -t $(API_IMAGE):$(TAG) -t $(API_IMAGE):latest -f Dockerfile.api .
	docker build -t $(FRONTEND_IMAGE):$(TAG) -t $(FRONTEND_IMAGE):latest -f Dockerfile.frontend .
	@echo "✅ Built: $(API_IMAGE):$(TAG)"
	@echo "✅ Built: $(FRONTEND_IMAGE):$(TAG)"

build-api: ## Build API image only
	docker build -t $(API_IMAGE):$(TAG) -f Dockerfile.api .

build-frontend: ## Build frontend image only
	docker build -t $(FRONTEND_IMAGE):$(TAG) -f Dockerfile.frontend .

push: build ## Build and push images to registry
	docker push $(API_IMAGE):$(TAG)
	docker push $(API_IMAGE):latest
	docker push $(FRONTEND_IMAGE):$(TAG)
	docker push $(FRONTEND_IMAGE):latest

# ── Kubernetes / Helm ─────────────────────────────────────────────────────────
helm-deps: ## Update Helm dependencies
	helm dependency update ./helm/$(RELEASE)

deploy: helm-deps ## Deploy to K8s cluster (uses current kubectl context)
	helm upgrade --install $(RELEASE) ./helm/$(RELEASE) \
	  --namespace $(NAMESPACE) \
	  --create-namespace \
	  --set api.image.tag=$(TAG) \
	  --set frontend.image.tag=$(TAG) \
	  --atomic \
	  --timeout 10m \
	  --wait
	@echo "✅ Deployed $(RELEASE):$(TAG) → $(NAMESPACE)"

deploy-dry-run: helm-deps ## Dry-run Helm deploy (diff only)
	helm upgrade --install $(RELEASE) ./helm/$(RELEASE) \
	  --namespace $(NAMESPACE) \
	  --set api.image.tag=$(TAG) \
	  --set frontend.image.tag=$(TAG) \
	  --dry-run --debug 2>&1 | head -100

rollback: ## Rollback to previous Helm release
	helm rollback $(RELEASE) 0 --namespace $(NAMESPACE) --wait
	@echo "⏪ Rolled back $(RELEASE)"

helm-status: ## Show Helm release status
	helm status $(RELEASE) --namespace $(NAMESPACE)

k8s-status: ## Show all ArgusTradOps pods
	kubectl get pods,svc,ingress -n $(NAMESPACE) -l app.kubernetes.io/name=argustradops

logs: ## Tail API pod logs
	kubectl logs -n $(NAMESPACE) -l app.kubernetes.io/component=api --tail=100 -f

logs-frontend: ## Tail frontend pod logs
	kubectl logs -n $(NAMESPACE) -l app.kubernetes.io/component=frontend --tail=50 -f

# ── Database ──────────────────────────────────────────────────────────────────
db-migrate: ## Apply PostgreSQL schema
	psql $(PG_URL) -f postgres/schema.sql
	@echo "✅ Schema applied"

db-seed: ## Apply seed data
	psql $(PG_URL) -f postgres/seed.sql
	@echo "✅ Seed data applied"

db-reset: ## Drop and recreate database (DEV ONLY)
	@read -p "⚠  This will DROP the argustradops database. Continue? [y/N] " yn; \
	  [ "$$yn" = "y" ] || exit 1
	psql postgres://argus:argus_dev_secret@localhost:5432/postgres \
	  -c "DROP DATABASE IF EXISTS argustradops;" \
	  -c "CREATE DATABASE argustradops OWNER argus;"
	$(MAKE) db-migrate db-seed

db-shell: ## Open psql shell
	psql $(PG_URL)

# ── Elasticsearch ─────────────────────────────────────────────────────────────
es-setup: ## Create Elasticsearch indices
	ELASTICSEARCH_URL=$(ES_URL) bash elasticsearch/setup_indices.sh

es-status: ## Check Elasticsearch cluster health
	curl -s $(ES_URL)/_cluster/health | python3 -m json.tool

# ── Testing ───────────────────────────────────────────────────────────────────
test: ## Run API tests
	pytest tests/ -v --tb=short

test-api: ## Smoke test live API endpoints
	@echo "Testing /health..."
	curl -sf http://localhost:8000/health | python3 -m json.tool
	@echo "\nTesting /api/v1/live..."
	curl -sf http://localhost:8000/api/v1/live | python3 -m json.tool
	@echo "\nTesting /api/v1/fix/sessions..."
	curl -sf http://localhost:8000/api/v1/fix/sessions | python3 -m json.tool

lint: ## Lint Python + Helm
	ruff check argustradops_api.py
	helm lint ./helm/$(RELEASE)

# ── Secrets ───────────────────────────────────────────────────────────────────
create-secret: ## Create K8s secret from .env file
	kubectl create secret generic argustradops-secrets \
	  --namespace $(NAMESPACE) \
	  --from-env-file=.env \
	  --dry-run=client -o yaml | kubectl apply -f -
	@echo "✅ Secret argustradops-secrets applied"

# ── Cleanup ───────────────────────────────────────────────────────────────────
clean: ## Remove local Docker images
	docker rmi $(API_IMAGE):$(TAG) $(FRONTEND_IMAGE):$(TAG) 2>/dev/null || true

clean-all: ## Full cleanup (docker compose down + volumes)
	docker compose down -v --remove-orphans
	docker rmi $(API_IMAGE):latest $(FRONTEND_IMAGE):latest 2>/dev/null || true
