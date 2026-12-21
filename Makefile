.PHONY: help lint typecheck test test-contracts slice test-training test-desktop test-player test-stage test-quiz test-tools-guide test-progress test-final-project test-widgets-sim test-widgets-dataset-builder

help:
	python tools/dev.py help

.PHONY: run-desktop build-desktop
run-desktop:
	python tools/dev.py run-desktop

build-desktop:
	python tools/dev.py build-desktop

lint:
	python tools/dev.py lint

typecheck:
	python tools/dev.py typecheck

test:
	python tools/dev.py test

test-contracts:
	python tools/dev.py test-contracts

slice:
	python tools/dev.py slice

test-training:
	python tools/dev.py test-training

test-desktop:
	python tools/dev.py test-desktop

test-player:
	python tools/dev.py test-player

test-stage:
	python tools/dev.py test-stage

test-quiz:
	python tools/dev.py test-quiz

test-tools-guide:
	python tools/dev.py test-tools-guide

test-progress:
	python tools/dev.py test-progress

test-final-project:
	python tools/dev.py test-final-project

test-widgets-sim:
	python tools/dev.py test-widgets-sim

test-widgets-dataset-builder:
	python tools/dev.py test-widgets-dataset-builder
