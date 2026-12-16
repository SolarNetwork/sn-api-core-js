import test from "ava";

import { urlQueryParse, urlQueryEncode } from "../../main/net/urls.js";

test("encode:simple", (t) => {
	t.is(urlQueryEncode({ foo: "bar" }), "foo=bar");
});

test("encode:array", (t) => {
	t.is(urlQueryEncode({ foo: ["one", "two"] }), "foo=one&foo=two");
});

test("encode:multi", (t) => {
	t.is(
		urlQueryEncode({ foo: "bar", bim: "bam", life: 42 }),
		"foo=bar&bim=bam&life=42"
	);
});

test("encode:escaped", (t) => {
	t.is(
		urlQueryEncode({ foo: "sn == crazy & cool!" }),
		"foo=sn%20%3D%3D%20crazy%20%26%20cool!"
	);
});

test("encode:custom", (t) => {
	t.is(
		urlQueryEncode({ foo: "bar" }, function (v) {
			return (v as string).toUpperCase();
		}),
		"FOO=BAR"
	);
});

test("parse:simple", (t) => {
	t.deepEqual(urlQueryParse("foo=bar"), { foo: "bar" });
});

test("parse:leadingQuestion", (t) => {
	t.deepEqual(urlQueryParse("?foo=bar"), { foo: "bar" });
});

test("parse:array", (t) => {
	t.deepEqual(urlQueryParse("foo=one&foo=two"), { foo: ["one", "two"] });
});

test("parse:array:forced", (t) => {
	t.deepEqual(urlQueryParse("foo=one&bar=two", new Set(["foo"])), {
		foo: ["one"],
		bar: "two",
	});
});

test("parse:multi", (t) => {
	t.deepEqual(urlQueryParse("foo=bar&bim=bam&life=42"), {
		foo: "bar",
		bim: "bam",
		life: "42",
	});
});

test("parse:escaped", (t) => {
	t.deepEqual(urlQueryParse("foo=sn%20%3D%3D%20crazy%20%26%20cool!"), {
		foo: "sn == crazy & cool!",
	});
});

test("parse:empty", (t) => {
	t.deepEqual(urlQueryParse(""), {});
	t.deepEqual(urlQueryParse("?"), {});
});

test("parse:plusAsSpace", (t) => {
	t.deepEqual(urlQueryParse("foo=a+b&bar+baz=c"), {
		foo: "a b",
		"bar baz": "c",
	});
});

test("parse:encodedPlus", (t) => {
	t.deepEqual(urlQueryParse("foo=%2B%26"), { foo: "+&" });
});

test("parse:valueWithEquals", (t) => {
	t.deepEqual(urlQueryParse("foo=p=q&bar=a==b="), {
		foo: "p=q",
		bar: "a==b=",
	});
});

test("parse:nameOnly", (t) => {
	t.deepEqual(urlQueryParse("flag&foo=bar&empty="), {
		flag: "",
		foo: "bar",
		empty: "",
	});
});

test("parse:nameOnly:repeated", (t) => {
	t.deepEqual(urlQueryParse("flag&flag=&flag=x"), { flag: ["", "", "x"] });
});

test("parse:nameOnly:forced", (t) => {
	t.deepEqual(urlQueryParse("flag", new Set(["flag"])), { flag: [""] });
});

test("parse:emptyNameIgnored", (t) => {
	t.deepEqual(urlQueryParse("=x&&foo=bar&"), { foo: "bar" });
});

test("parse:array:forced:repeated", (t) => {
	t.deepEqual(urlQueryParse("foo=one&foo=two", new Set(["foo"])), {
		foo: ["one", "two"],
	});
});

test("parse:decodedAsServer", (t) => {
	t.deepEqual(urlQueryParse("?b=2&a=x%20y&a=z+w&c=p=q&flag&d=%2B%26"), {
		b: "2",
		a: ["x y", "z w"],
		c: "p=q",
		flag: "",
		d: "+&",
	});
});
