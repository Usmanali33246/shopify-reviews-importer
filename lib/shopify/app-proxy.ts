
import { createHmac } from 'crypto';

export function validateSignature(query: URLSearchParams | Record<string, string>): boolean {
    const parameters = query instanceof URLSearchParams
        ? Object.fromEntries(query.entries())
        : query;

    const { signature, ...rest } = parameters;
    if (!signature) return false;

    const sortedKey = Object.keys(rest).sort().reduce((acc, key) => {
        return acc + `${key}=${Array.isArray(rest[key]) ? rest[key].join(',') : rest[key]}`;
    }, '');

    const calculatedSignature = createHmac('sha256', process.env.SHOPIFY_API_SECRET!)
        .update(sortedKey)
        .digest('hex');

    return calculatedSignature === signature;
}
