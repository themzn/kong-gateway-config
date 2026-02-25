.PHONY: help start stop restart logs status test validate clean

help:
	@echo "Kong Gateway Commands:"
	@echo "  make start     - Start Kong Gateway"
	@echo "  make stop      - Stop Kong Gateway"
	@echo "  make restart   - Restart Kong Gateway"
	@echo "  make logs      - View Kong logs (follow)"
	@echo "  make status    - Check Kong status"
	@echo "  make test      - Run all tests"
	@echo "  make validate  - Validate kong.yml config"
	@echo "  make clean     - Stop and remove everything"

start:
	@mkdir -p logs
	@echo "Starting Kong Gateway..."
	@docker-compose up -d
	@echo "Waiting for Kong to be ready..."
	@sleep 5
	@curl -s http://localhost:8001/status > /dev/null && echo "✓ Kong is running!" || echo "✗ Kong failed to start"

stop:
	@echo "Stopping Kong Gateway..."
	@docker-compose down

restart:
	@echo "Restarting Kong Gateway..."
	@docker-compose restart
	@sleep 3
	@curl -s http://localhost:8001/status > /dev/null && echo "✓ Kong restarted!" || echo "✗ Kong failed to restart"

logs:
	@docker-compose logs -f kong

status:
	@echo "Kong Gateway Status:"
	@curl -s http://localhost:8001/status | jq . || echo "Kong is not responding"

test:
	@./test-all.sh

validate:
	@echo "Validating kong.yml configuration..."
	@docker run --rm -v $(PWD)/kong.yml:/kong.yml kong:3.5-alpine kong config parse /kong.yml

clean:
	@echo "Removing Kong containers and logs..."
	@docker-compose down -v
	@rm -rf logs/*.log
	@echo "✓ Cleanup complete"
