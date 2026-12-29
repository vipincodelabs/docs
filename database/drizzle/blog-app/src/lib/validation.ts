// FormData values come from a browser. TypeScript cannot make them trustworthy.
export function field(form: FormData, name: string, min: number, max: number) {
  const value = form.get(name);
  if (typeof value !== 'string') throw new Error(`Missing ${name}`);
  const text = value.trim();
  if (text.length < min || text.length > max) throw new Error(`Invalid ${name} length`);
  return text;
}

export function postId(form: FormData) {
  const value = field(form, 'postId', 36, 36);
  if (!isUuid(value)) throw new Error('Invalid post ID');
  return value;
}

export function isUuid(value: string) {
  return /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(value);
}
