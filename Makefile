.PHONY: build test init install run help

build: dist/jeepscore.html ## Package the downloadable HTML file (default).

dist/jeepscore.html: jeepscore.html
	mkdir -p dist
	cp $< $@

test: build ## Run the offline browser tests.
	./node_modules/.bin/playwright test tests

init: ## Check Node.js and npm.
	@node -e 'if (parseInt(process.versions.node, 10) < 20) process.exit(1)' || { echo "Install Node.js 20 or newer to run browser tests." >&2; exit 1; }
	npm --version

install: init ## Install test dependencies and headless Chromium.
	npm ci --include=dev
	./node_modules/.bin/playwright install chromium --only-shell

# Open the built file using the desktop opener or a supplied browser command.
run: build ## Open the built file in a desktop browser.
	@if [ -n "$(BROWSER)" ]; then $(BROWSER) dist/jeepscore.html; \
	elif command -v xdg-open >/dev/null; then xdg-open dist/jeepscore.html; \
	elif command -v open >/dev/null; then open dist/jeepscore.html; \
	else echo "Open dist/jeepscore.html in your browser." >&2; exit 1; fi

help: ## List the available targets.
	@awk -F '(:| ## )' '/^[a-z]+:.* ## / { printf "  %-9s %s\n", $$1, $$3 }' Makefile
