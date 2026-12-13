const { load } = require('./support/harness');

test.each([
    [0, '0 Byte'],
    [1, '1.00 Bytes'],
    [1023, '1023.00 Bytes'],
    [1024, '1.00 KB'],
    [1536, '1.50 KB'],
    [1024 * 1024, '1.00 MB'],
    [5 * 1024 ** 3, '5.00 GB'],
])('formats %p bytes as %p', (bytes, expected) => {
    expect(load('src/helpers/fileSize')(bytes)).toBe(expected);
});
