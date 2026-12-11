# Development commands
.PHONY: run test lint migrate db

run:
	uvicorn main:app --reload

test:
	pytest

lint:
	ruff check .
	mypy .
	black --check .
