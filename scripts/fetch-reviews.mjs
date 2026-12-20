import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const REQUIRED_ENV = [
  'GBP_CLIENT_ID',
  'GBP_CLIENT_SECRET',
  'GBP_REFRESH_TOKEN',
  'GBP_ACCOUNT_ID',
  'GBP_LOCATION_ID',
];

const STAR_MAP = {
  ONE: 1,
  TWO: 2,
  THREE: 3,
  FOUR: 4,
  FIVE: 5,
};

function requireEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

async function getAccessToken({ clientId, clientSecret, refreshToken }) {
  const body = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    refresh_token: refreshToken,
    grant_type: 'refresh_token',
  });

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });

  if (!res.ok) {
    throw new Error(`OAuth token exchange failed (${res.status}): ${await res.text()}`);
  }

  const data = await res.json();
  if (!data.access_token) throw new Error('OAuth response did not include access_token');
  return data.access_token;
}

async function main() {
  const missing = REQUIRED_ENV.filter((key) => !process.env[key]);
  if (missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  const accessToken = await getAccessToken({
    clientId: requireEnv('GBP_CLIENT_ID'),
    clientSecret: requireEnv('GBP_CLIENT_SECRET'),
    refreshToken: requireEnv('GBP_REFRESH_TOKEN'),
  });

  const accountId = requireEnv('GBP_ACCOUNT_ID');
  const locationId = requireEnv('GBP_LOCATION_ID');
  const url = `https://mybusiness.googleapis.com/v4/accounts/${encodeURIComponent(accountId)}/locations/${encodeURIComponent(locationId)}/reviews?pageSize=5&orderBy=updateTime%20desc`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    throw new Error(`Google Business Profile API failed (${res.status}): ${await res.text()}`);
  }

  const data = await res.json();
  const reviews = (data.reviews ?? [])
    .slice(0, 5)
    .map((review) => ({
      author: review.reviewer?.displayName?.trim() || 'Google User',
      rating: STAR_MAP[review.starRating] ?? 5,
      comment: (review.comment ?? '').trim(),
      updateTime: review.updateTime ?? review.createTime ?? null,
    }))
    .filter((review) => review.comment.length > 0);

  if (!reviews.length) {
    throw new Error('API returned no reviews with text; keeping existing reviews.json unchanged.');
  }

  const payload = {
    averageRating: typeof data.averageRating === 'number' ? Number(data.averageRating.toFixed(1)) : null,
    totalReviewCount: typeof data.totalReviewCount === 'number' ? data.totalReviewCount : reviews.length,
    updatedAt: new Date().toISOString(),
    reviews,
  };

  const outPath = resolve(process.cwd(), 'reviews.json');
  await writeFile(outPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  console.log(`Updated ${outPath} with ${reviews.length} reviews.`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
