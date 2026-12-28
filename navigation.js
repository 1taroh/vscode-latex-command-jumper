'use strict';

function commandOffsets(text) {
  const offsets = [];
  // The next code unit is either the paired backslash or a non-target.
  for (let index = text.indexOf('\\'); index !== -1; index = text.indexOf('\\', index + 2)) {
    offsets.push(index);
  }
  return offsets;
}

function jumpOffset(offsets, from, direction) {
  let low = 0;
  let high = offsets.length;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (offsets[middle] < from || (direction === 'right' && offsets[middle] === from)) {
      low = middle + 1;
    } else {
      high = middle;
    }
  }
  return offsets[direction === 'left' ? low - 1 : low];
}

module.exports = { commandOffsets, jumpOffset };
