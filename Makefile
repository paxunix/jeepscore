.PHONY: build test init install

build: dist/jeepscore.html

dist/jeepscore.html: jeepscore.html
	mkdir -p dist
	cp $< $@

test: build
	./node_modules/.bin/playwright test tests

init:
	@node -e 'if (parseInt(process.versions.node, 10) < 20) process.exit(1)' || { echo "Install Node.js 20 or newer to run browser tests." >&2; exit 1; }
	npm --version

install: init
	npm ci --include=dev
	./node_modules/.bin/playwright install chromium --only-shell
