import * as Dotenv from 'dotenv';
import process from 'process';
import { getJson } from 'serpapi';
import { Pool } from 'pg';
import { saveToDb } from '../database/saveToDb.ts';

Dotenv.config();
const apiKey = process.env.SERPAPI_API_KEY;
const pgPassword = process.env.PG_PASSWORD;
const pgUser = process.env.PG_USER;

const positionTitles: string[] = [
  '"PR"',
  '"Communications"',
  '"Public Relations"',
  '"Marketing Communications"',
  '"Influencer Marketing"',
  '"Creator Partnerships"',
  '"Digital Communications"',
  '"Content and Social Media"',
  '"Social Media and Communications"',
  '"Campaign"',
  '"Brand Communications"',
  '"External Communications"',
];

const positionTitlesQuery: string = '(' + positionTitles.join(' OR ') + ')';

// const toolsMentioned: string[] = ['"Playwright"', '"Cypress"', '"XCUITest"'];

// const toolsMentionedQuery: string = '(' + toolsMentioned.join(' OR ') + ')';

// Keywords that indicate remote work availability
const remoteKeywords: string[] = [
  '"remote"',
  '"work from home"',
  '"distributed"',
  '"globally distributed"',
  '"remote-first"',
  '"remote-friendly"',
  '"anywhere"',
  '"fully remote"',
];

const remoteKeywordsQuery: string = '(' + remoteKeywords.join(' OR ') + ')';

const remoteOptions: string[] = [
  '"fully remote"',
  '"remote-first"',
  '"worldwide"',
  '"any location"',
  '"anywhere in the world"',
  '"distributed team"'
]

const remoteOptionQuery: string = '(' + remoteOptions.join(' OR ') + ')';

const includeSites: string[] = [
  'jobs.lever.co',
  'recruitee.com',
  'workable.com',
  'greenhouse.io',
  'jobvite.com',
  'bamboohr.com',
  'ashbyhq.com',
  'applytojob.com',
  'comeet.com',
  'pinpointhq.com',
  'trakstar.com',
  'breezy.hr',
  'trinethire.com',
  'icims.com',
  'smartrecruiters.com'
];

const includeSitesQuery: string =
  '(' + includeSites.map((site) => `site:${site}`).join(' OR ') + ')';

const excludeTerms: string[] = [
  'On-site', 
  'Hybrid',
  'Georgia', 
  'Tbilisi', 
  'Serbia', 
  'Armenia', 
  'Yerevan', 
  'India', 
  'Philippines', 
  'Bengaluru', 
  'Hyderabad', 
];
const excludeQuery: string = excludeTerms.map((term) => `-"${term}"`).join(' ');

const finalQuery = [
  includeSitesQuery,
  positionTitlesQuery,
  // toolsMentionedQuery,
  remoteKeywordsQuery,
  excludeQuery,
].join(' ');

console.log('finalQuery:', finalQuery);

// Pagination loop
const numPerPage = 10; // Google typically returns 10 results per page
const totalPages = 5; // Fetch first 5 pages
const allResults: any[] = [];

for (let i = 0; i < totalPages; i++) {
  const params = {
    engine: 'google',
    q: finalQuery,
    as_qdr: 'd30',
    // as_eq:
    //   'Georgia, Tbilisi, Serbia, Armenia, Yerevan, India, Philippines, Bengaluru, Hyderabad, On-site, Hybrid, PHP, Java, Python',
    api_key: apiKey,
    start: i * numPerPage, // 0 for first page, 10 for second, 20 for third
  };



  // Fetch results for this page
  const response = await getJson(params);
  const results = response.organic_results || [];
  allResults.push(...results);
}

// --- Log all results ---
console.log(`Fetched ${allResults.length} results across ${totalPages} pages.`);
allResults.forEach((r, idx) => {
  console.log(`Result ${idx + 1}: ${r.title} - ${r.link}`);
  // console.log(`Result ${idx + 1}: ${JSON.stringify(r, null, 2)}`);
});

saveToDb(allResults);
