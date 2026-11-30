import slugify from 'slugify';
const { hexoid } = require('hexoid');

export function slugifyName(name?: string): string {
  if (name) {
    const filteredName = name.slice(0, 30);

    return slugify(filteredName, { lower: true })
      .concat('-')
      .concat(hexoid(12)());
  }

  return hexoid(12)();
}
