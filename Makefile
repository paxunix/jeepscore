.PHONY: build

build: dist/jeepscore.html

dist/jeepscore.html: jeepscore.html
	mkdir -p dist
	cp $< $@
