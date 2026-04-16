const BASE62_ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const BASE = BigInt(BASE62_ALPHABET.length);

const charToValue = new Map<string, bigint>(
  [...BASE62_ALPHABET].map((char, index) => [char, BigInt(index)]),
);

export class Base62Service {
  static encode(id: bigint): string {
    if (id < 0n) {
      throw new RangeError("Base62 encoding only supports non-negative integers.");
    }

    if (id === 0n) {
      return BASE62_ALPHABET[0];
    }

    let value = id;
    let encoded = "";

    while (value > 0n) {
      const remainder = Number(value % BASE);
      encoded = BASE62_ALPHABET[remainder] + encoded;
      value /= BASE;
    }

    return encoded;
  }

  static decode(shortCode: string): bigint {
    if (shortCode.length === 0) {
      throw new RangeError("Base62 short code cannot be empty.");
    }

    let value = 0n;

    for (const char of shortCode) {
      const mapped = charToValue.get(char);

      if (mapped === undefined) {
        throw new TypeError(`Invalid Base62 character: "${char}"`);
      }

      value = value * BASE + mapped;
    }

    return value;
  }
}
