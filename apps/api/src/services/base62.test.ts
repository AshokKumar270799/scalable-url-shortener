import assert from "node:assert/strict";
import test from "node:test";

import { Base62Service } from "./base62.js";

test("encodes known bigint values", () => {
  assert.equal(Base62Service.encode(0n), "0");
  assert.equal(Base62Service.encode(1n), "1");
  assert.equal(Base62Service.encode(61n), "Z");
  assert.equal(Base62Service.encode(62n), "10");
  assert.equal(Base62Service.encode(3843n), "ZZ");
});

test("decodes known base62 values", () => {
  assert.equal(Base62Service.decode("0"), 0n);
  assert.equal(Base62Service.decode("1"), 1n);
  assert.equal(Base62Service.decode("Z"), 61n);
  assert.equal(Base62Service.decode("10"), 62n);
  assert.equal(Base62Service.decode("ZZ"), 3843n);
});

test("round-trips large bigint values", () => {
  const values = [
    0n,
    999n,
    62n ** 4n,
    1234567890123456789n,
    9223372036854775807n,
  ];

  for (const value of values) {
    const encoded = Base62Service.encode(value);
    const decoded = Base62Service.decode(encoded);
    assert.equal(decoded, value);
  }
});

test("throws for invalid inputs", () => {
  assert.throws(() => Base62Service.encode(-1n), RangeError);
  assert.throws(() => Base62Service.decode(""), RangeError);
  assert.throws(() => Base62Service.decode("hello!"), TypeError);
});
