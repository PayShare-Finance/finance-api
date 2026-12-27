import slugify from 'slugify';
import { hexoid } from 'hexoid';

export function slugifyName(name?: string): string {
  if (name) {
    const filteredName: string = name.slice(0, 30);

    return slugify(filteredName, { lower: true })
      .concat('-')
      .concat(hexoid(12)());
  }

  return hexoid(12)();
}
