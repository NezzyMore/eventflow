export const getURL = (path: string = '') => {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    const url = new URL(path, siteUrl);
    return url.toString();
};
