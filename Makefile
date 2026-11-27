.PHONY: build test

build: dist/jeepscore.html

dist/jeepscore.html: jeepscore.html
	mkdir -p dist
	cp $< $@

test: build
	./node_modules/.bin/playwright test tests
