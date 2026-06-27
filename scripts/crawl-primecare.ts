import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type {
  Address,
  CareHome,
  CareType,
  FAQ,
  KnowledgeSection,
  PrimeCareKnowledgeBase,
  Service,
} from '../lib/primecare-knowledge';

const BASE_URL = 'https://www.primecaregroup.co.uk';

const CRAWL_URLS = [
  `${BASE_URL}/`,
  `${BASE_URL}/about-prime-care-group/`,
  `${BASE_URL}/our-homes/`,
  `${BASE_URL}/our-homes/st-johns-nursing-home/`,
  `${BASE_URL}/our-homes/gibsons-lodge-nursing-home/`,
  `${BASE_URL}/contact-us/`,
  `${BASE_URL}/knowledge-hub/`,
  `${BASE_URL}/knowledge-hub/dementia/`,
  `${BASE_URL}/knowledge-hub/paying-for-care/`,
  `${BASE_URL}/knowledge-hub/our-response-to-covid-19/`,
  `${BASE_URL}/knowledge-hub/making-a-lasting-power-of-attorney/`,
  `${BASE_URL}/knowledge-hub/do-you-have-a-safeguarding-concern/`,
];

function htmlToText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|h[1-6]|li|tr)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&rsquo;/g, "'")
    .replace(/&#8217;/g, "'")
    .replace(/&ldquo;/g, '"')
    .replace(/&rdquo;/g, '"')
    .replace(/\s+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

function extractTitle(html: string): string {
  const match = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  return match?.[1]?.replace(/\s*-\s*Prime Care Group\s*$/i, '').trim() ?? 'Untitled';
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2);
}

function uniqueKeywords(...sources: string[]): string[] {
  return [...new Set(sources.flatMap(tokenize))].slice(0, 40);
}

function splitIntoSections(text: string, sourceUrl: string, category: KnowledgeSection['category']): KnowledgeSection[] {
  const blocks = text
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter((block) => block.length > 80);

  return blocks.map((block, index) => {
    const title = block.split('\n')[0].slice(0, 120);
    return {
      id: `${category}-${sourceUrl.split('/').filter(Boolean).pop() ?? 'page'}-${index}`,
      category,
      title,
      content: block,
      keywords: uniqueKeywords(title, block),
      sourceUrl,
    };
  });
}

async function fetchPage(url: string): Promise<{ url: string; html: string; text: string; title: string }> {
  const response = await fetch(url, {
    headers: { 'User-Agent': 'PrimeCareKnowledgeBot/1.0' },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status}`);
  }

  const html = await response.text();
  return {
    url,
    html,
    text: htmlToText(html),
    title: extractTitle(html),
  };
}

function buildCareHomes(): CareHome[] {
  const stJohnsAddress: Address = {
    street: '129 Haling Park Road',
    city: 'South Croydon, Surrey',
    postcode: 'CR2 6NN',
    fullAddress: '129 Haling Park Road, South Croydon CR2 6NN',
  };

  const gibsonsAddress: Address = {
    street: "Gibson's Hill",
    city: 'Streatham, London',
    postcode: 'SW16 3ES',
    fullAddress: "Gibson's Hill, London SW16 3ES",
  };

  return [
    {
      id: 'st-johns-nursing-home',
      name: "St John's Nursing Home",
      slug: 'st-johns-nursing-home',
      beds: 58,
      location: 'South Croydon, Surrey',
      address: stJohnsAddress,
      description:
        "St John's Nursing Home is a well-established 58-bed nursing home located in a quiet residential area in South Croydon, Surrey. Our aim is to provide a safe and comfortable environment with a happy and homely atmosphere. The home is set on 3 floors with a large landscaped garden.",
      contact: {
        manager: 'Innocent Anokute',
        phone: '020 8688 3053',
        email: 'manager@stjohnsnursinghome.co.uk',
      },
      careProvided: [
        'Age 55+',
        'Dementia',
        'Alzheimer\'s',
        'Mental health',
        'Old age',
        'Physical disability',
        'Sensory impairment',
        'Challenging behaviour',
        'Convalescent care',
        'Palliative care',
        'Physiotherapy',
        'Respite care',
      ],
      facilities: [
        'Close to local shops',
        'Secure landscaped gardens',
        'Lift and stair lift',
        'Wheelchair access',
        'Minibus and public transport nearby',
        'Residents welcome to bring own furniture',
        'Phone and television point in room',
        'Residents Internet Access',
      ],
      roomInfo: '48 single rooms, 5 shared rooms, 18 rooms with ensuite WC',
      website: 'stjohnsnursinghome.co.uk',
      sourceUrl: `${BASE_URL}/our-homes/st-johns-nursing-home/`,
    },
    {
      id: 'gibsons-lodge-nursing-home',
      name: "Gibson's Lodge Nursing Home",
      slug: 'gibsons-lodge-nursing-home',
      beds: 52,
      location: 'Streatham, London',
      address: gibsonsAddress,
      description:
        "Gibson's Lodge is a 52-bed nursing home located in Streatham. Situated in a quiet, leafy suburban street close to the park but conveniently located for transport links, shops and local facilities. The home provides a real home-from-home atmosphere with cultural diversity among residents and staff.",
      contact: {
        manager: 'Don McCleod',
        phone: '020 8670 4098',
        email: 'manager@gibsonslodge.co.uk',
      },
      careProvided: [
        'Age 50+',
        'Dementia',
        'Alzheimer\'s',
        'Mental health conditions',
        'Learning disability',
        'Physical disability',
        'Sensory impairment',
        'Parkinson\'s Disease',
        'Cancer care',
        'Challenging behaviour',
        'Epilepsy',
        'Respite care',
      ],
      facilities: [
        'Close to local shops',
        'Gardens for residents',
        'Ground floor accommodation',
        'Lift and stair lift',
        'Wheelchair access',
        'Pets welcome by arrangement',
        'Phone and television point in room',
        'Residents Internet Access',
        'Minibus or nearby public transport',
      ],
      roomInfo: '41 single rooms, 6 shared rooms, 31 rooms with ensuite WC',
      sourceUrl: `${BASE_URL}/our-homes/gibsons-lodge-nursing-home/`,
    },
  ];
}

function buildServices(): Service[] {
  return [
    {
      id: 'nursing-care',
      name: 'Nursing Care',
      description:
        '24-hour professional nursing care with trained nurses on-site for residents with medical support needs.',
      sourceUrl: `${BASE_URL}/`,
    },
    {
      id: 'residential-care',
      name: 'Residential Care',
      description:
        'Safe environments with accommodation and personal care in a home-from-home setting.',
      sourceUrl: `${BASE_URL}/`,
    },
    {
      id: 'dementia-care',
      name: 'Dementia Care',
      description:
        'Specialist dementia-friendly care with qualified staff, personalised care plans, and safe environments.',
      sourceUrl: `${BASE_URL}/knowledge-hub/dementia/`,
    },
    {
      id: 'respite-care',
      name: 'Respite Care',
      description:
        'Temporary short-term care providing breaks in care routines on a permanent or respite basis.',
      sourceUrl: `${BASE_URL}/our-homes/st-johns-nursing-home/`,
    },
    {
      id: 'palliative-care',
      name: 'Palliative Care',
      description:
        'Compassionate end-of-life care tailored to individual needs, preferences and wishes.',
      sourceUrl: `${BASE_URL}/our-homes/st-johns-nursing-home/`,
    },
    {
      id: 'personalised-care-plans',
      name: 'Personalised Care Plans',
      description:
        'Individual care plans tailored to each resident\'s needs, preferences and wishes with input from families.',
      sourceUrl: `${BASE_URL}/knowledge-hub/dementia/`,
    },
    {
      id: 'activities-programme',
      name: 'Activities Programme',
      description:
        'Varied programme of activities including reminiscence therapy, arts and crafts, physical activities, and social events.',
      sourceUrl: `${BASE_URL}/our-homes/st-johns-nursing-home/`,
    },
    {
      id: 'home-cooked-meals',
      name: 'Home-Cooked Meals',
      description:
        'Nutritious meals prepared from scratch daily, catering for all dietary, cultural and faith-based requirements.',
      sourceUrl: `${BASE_URL}/about-prime-care-group/`,
    },
  ];
}

function buildCareTypes(): CareType[] {
  const bothHomes = ["St John's Nursing Home", "Gibson's Lodge Nursing Home"];

  return [
    {
      id: 'nursing',
      name: 'Nursing Care',
      description: 'Medical support with trained nurses on-site, available 24 hours a day.',
      availableAt: bothHomes,
      sourceUrl: `${BASE_URL}/`,
    },
    {
      id: 'residential',
      name: 'Residential Care',
      description: 'Accommodation and personal care in a warm, homely environment.',
      availableAt: bothHomes,
      sourceUrl: `${BASE_URL}/`,
    },
    {
      id: 'dementia',
      name: 'Dementia Care',
      description:
        'Specialist care for residents with dementia and Alzheimer\'s, with dementia-qualified staff on duty 24 hours.',
      availableAt: bothHomes,
      sourceUrl: `${BASE_URL}/knowledge-hub/dementia/`,
    },
    {
      id: 'respite',
      name: 'Respite Care',
      description: 'Short-term temporary care for breaks in care routines.',
      availableAt: bothHomes,
      sourceUrl: `${BASE_URL}/our-homes/st-johns-nursing-home/`,
    },
    {
      id: 'palliative',
      name: 'Palliative Care',
      description: 'Comfort-focused care for residents with serious illness.',
      availableAt: ["St John's Nursing Home"],
      sourceUrl: `${BASE_URL}/our-homes/st-johns-nursing-home/`,
    },
    {
      id: 'mental-health',
      name: 'Mental Health Care',
      description: 'Support for residents with mental health conditions and challenging behaviour.',
      availableAt: bothHomes,
      sourceUrl: `${BASE_URL}/our-homes/gibsons-lodge-nursing-home/`,
    },
  ];
}

function buildFaqs(): FAQ[] {
  return [
    {
      id: 'what-is-dementia',
      question: 'What is dementia?',
      answer:
        'Dementia describes a wide range of symptoms including memory loss, difficulty with thinking, problem-solving and communicating. Common types include Alzheimer\'s disease, fronto-temporal dementia, vascular dementia and dementia with Lewy bodies.',
      category: 'dementia',
      sourceUrl: `${BASE_URL}/knowledge-hub/dementia/`,
    },
    {
      id: 'dementia-friendly-homes',
      question: 'Are Prime Care homes suitable for people with dementia?',
      answer:
        'Yes. Each home is suitable for people living with dementia, with dementia-qualified and experienced staff on duty 24 hours a day. Residents are involved in personal care plans and families are consulted.',
      category: 'dementia',
      sourceUrl: `${BASE_URL}/knowledge-hub/dementia/`,
    },
    {
      id: 'paying-for-care-thresholds',
      question: 'What are the financial thresholds for care funding in England?',
      answer:
        'If you have capital under £14,250 you pay nothing from savings. Between £14,250 and £23,250 you receive partial local authority support. Above £23,250 you cover the full cost. Property value may be considered when moving to a care home.',
      category: 'funding',
      sourceUrl: `${BASE_URL}/knowledge-hub/paying-for-care/`,
    },
    {
      id: 'care-costs-cap',
      question: 'Is there a cap on care costs?',
      answer:
        'From October 2023, the Government introduced a £86,000 cap on personal care costs over a lifetime in England. Further details may be updated as legislation evolves.',
      category: 'funding',
      sourceUrl: `${BASE_URL}/knowledge-hub/paying-for-care/`,
    },
    {
      id: 'nhs-continuing-care',
      question: 'Am I entitled to NHS Continuing Care?',
      answer:
        'Everyone is entitled to free nursing care regardless of savings. NHS Continuing Care may cover all needs including social care and residential costs if you have a serious health condition, subject to assessment.',
      category: 'funding',
      sourceUrl: `${BASE_URL}/knowledge-hub/paying-for-care/`,
    },
    {
      id: 'lasting-power-of-attorney',
      question: 'What is a Lasting Power of Attorney?',
      answer:
        'An LPA lets you choose someone to manage your affairs if you lose capacity. Types include Property and Financial Affairs, and Health and Welfare. Health and Welfare LPAs only apply once capacity is lost.',
      category: 'legal',
      sourceUrl: `${BASE_URL}/knowledge-hub/making-a-lasting-power-of-attorney/`,
    },
    {
      id: 'safeguarding-concern',
      question: 'How do I raise a safeguarding concern?',
      answer:
        'Prime Care takes safeguarding seriously and follows national policies and their Adult Social Care Safeguarding Policy. Contact the home or info@primecaregroup.co.uk for immediate questions.',
      category: 'safeguarding',
      sourceUrl: `${BASE_URL}/knowledge-hub/do-you-have-a-safeguarding-concern/`,
    },
    {
      id: 'book-a-visit',
      question: 'How can I book a visit to a care home?',
      answer:
        'You can book a guided tour via the website booking form or contact a home directly. A team member will show you around and answer questions. General enquiries: info@primecaregroup.co.uk.',
      category: 'contact',
      sourceUrl: `${BASE_URL}/contact-us/`,
    },
    {
      id: 'covid-visitors',
      question: 'What are the visitor requirements?',
      answer:
        'Visitors are encouraged with safeguards including vaccination, lateral flow testing on visit day, face masks, and sanitised indoor spaces. Outdoor visits are preferred when weather allows.',
      category: 'covid',
      sourceUrl: `${BASE_URL}/knowledge-hub/our-response-to-covid-19/`,
    },
    {
      id: 'visiting-times',
      question: 'Are there set visiting times?',
      answer:
        'No. Prime Care has no set visiting times. Families are welcome to visit wherever residents feel most comfortable — in gardens, lounges, or residents\' own rooms.',
      category: 'general',
      sourceUrl: `${BASE_URL}/about-prime-care-group/`,
    },
  ];
}

function buildStructuredSections(
  careHomes: CareHome[],
  services: Service[],
  careTypes: CareType[],
  faqs: FAQ[]
): KnowledgeSection[] {
  const sections: KnowledgeSection[] = [];

  for (const home of careHomes) {
    sections.push({
      id: `home-${home.id}`,
      category: 'care_home',
      title: home.name,
      content: [
        home.description,
        `Location: ${home.location}`,
        `Address: ${home.address.fullAddress}`,
        `Beds: ${home.beds}`,
        `Manager: ${home.contact.manager}`,
        `Phone: ${home.contact.phone}`,
        `Email: ${home.contact.email}`,
        `Care provided: ${home.careProvided.join(', ')}`,
        `Facilities: ${home.facilities.join(', ')}`,
        `Rooms: ${home.roomInfo}`,
      ].join('\n'),
      keywords: uniqueKeywords(
        home.name,
        home.location,
        home.address.fullAddress,
        ...home.careProvided,
        ...home.facilities
      ),
      sourceUrl: home.sourceUrl,
    });
  }

  for (const service of services) {
    sections.push({
      id: `service-${service.id}`,
      category: 'service',
      title: service.name,
      content: service.description,
      keywords: uniqueKeywords(service.name, service.description),
      sourceUrl: service.sourceUrl,
    });
  }

  for (const careType of careTypes) {
    sections.push({
      id: `care-type-${careType.id}`,
      category: 'care_type',
      title: careType.name,
      content: `${careType.description} Available at: ${careType.availableAt.join(', ')}.`,
      keywords: uniqueKeywords(careType.name, careType.description, ...careType.availableAt),
      sourceUrl: careType.sourceUrl,
    });
  }

  for (const faq of faqs) {
    sections.push({
      id: `faq-${faq.id}`,
      category: 'faq',
      title: faq.question,
      content: faq.answer,
      keywords: uniqueKeywords(faq.question, faq.answer, faq.category),
      sourceUrl: faq.sourceUrl,
    });
  }

  sections.push({
    id: 'contact-general',
    category: 'contact',
    title: 'Prime Care Group Contact Details',
    content: [
      'General enquiries: info@primecaregroup.co.uk',
      "St John's Nursing Home — Manager: Innocent Anokute, Phone: 020 8688 3053, Email: manager@stjohnsnursinghome.co.uk",
      "Gibson's Lodge Nursing Home — Manager: Don McCleod, Phone: 020 8670 4098, Email: manager@gibsonslodge.co.uk",
      'Book a visit via the website or contact a home directly for a guided tour.',
    ].join('\n'),
    keywords: uniqueKeywords(
      'contact',
      'phone',
      'email',
      'book visit',
      'info@primecaregroup.co.uk',
      'South Croydon',
      'Streatham'
    ),
    sourceUrl: `${BASE_URL}/contact-us/`,
  });

  sections.push({
    id: 'organization-about',
    category: 'general',
    title: 'About Prime Care Group',
    content:
      'Prime Care Group was established over 30 years ago by founder Nizar Baloo. The group operates two care homes in South Croydon and Streatham, employing around 500 staff and caring for more than 150 older people. They are an intentionally small, independent provider offering personalised nursing and residential care in a home-from-home setting.',
    keywords: uniqueKeywords(
      'Prime Care Group',
      'Nizar Baloo',
      'South London',
      'independent',
      'nursing',
      'residential',
      'home from home'
    ),
    sourceUrl: `${BASE_URL}/about-prime-care-group/`,
  });

  return sections;
}

function categorizeUrl(url: string): KnowledgeSection['category'] {
  if (url.includes('/our-homes/')) return 'care_home';
  if (url.includes('/contact-us')) return 'contact';
  if (url.includes('/knowledge-hub/')) return 'faq';
  return 'general';
}

async function buildKnowledgeBase(): Promise<PrimeCareKnowledgeBase> {
  const careHomes = buildCareHomes();
  const services = buildServices();
  const careTypes = buildCareTypes();
  const faqs = buildFaqs();
  const addresses = careHomes.map((home) => home.address);

  const structuredSections = buildStructuredSections(careHomes, services, careTypes, faqs);
  const crawledSections: KnowledgeSection[] = [];

  for (const url of CRAWL_URLS) {
    try {
      const page = await fetchPage(url);
      const pageSections = splitIntoSections(page.text, page.url, categorizeUrl(page.url));

      crawledSections.push({
        id: `page-${page.url.split('/').filter(Boolean).pop() ?? 'home'}`,
        category: categorizeUrl(page.url),
        title: page.title,
        content: page.text.slice(0, 4000),
        keywords: uniqueKeywords(page.title, page.text.slice(0, 2000)),
        sourceUrl: page.url,
      });

      crawledSections.push(...pageSections.slice(0, 8));
      console.log(`Crawled: ${url}`);
    } catch (error) {
      console.warn(`Skipped ${url}:`, error instanceof Error ? error.message : error);
    }
  }

  const sections = [...structuredSections, ...crawledSections];

  return {
    metadata: {
      sourceUrl: BASE_URL,
      lastCrawledAt: new Date().toISOString(),
      version: '1.0.0',
      crawledPages: CRAWL_URLS,
    },
    organization: {
      name: 'Prime Care Group',
      tagline: 'Prime – a place to call home',
      description:
        'An independent provider of exceptional nursing and residential care across two care homes in South London, offering personalised care in a home-from-home setting.',
      foundedBy: 'Nizar Baloo',
      establishedYears: 30,
      staffCount: 500,
      residentCount: 150,
      regions: ['South Croydon', 'Streatham', 'South London'],
      differentiators: [
        'Intentionally small independent provider',
        'Home-from-home personalised care',
        'No strict visiting times',
        'Individual meal preferences catered for',
        'Residents can personalise their rooms',
        'Full activities programme',
      ],
      sourceUrl: `${BASE_URL}/about-prime-care-group/`,
    },
    contact: {
      generalEmail: 'info@primecaregroup.co.uk',
      bookingInfo:
        'Book a guided tour via the website form or contact a home manager directly.',
      privacyEmail: 'info@primecaregroup.co.uk',
    },
    addresses,
    careHomes,
    services,
    careTypes,
    faqs,
    sections,
  };
}

async function main(): Promise<void> {
  const knowledgeBase = await buildKnowledgeBase();
  const outputPath = path.join(process.cwd(), 'data', 'primecare-knowledge.json');

  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, `${JSON.stringify(knowledgeBase, null, 2)}\n`, 'utf-8');

  console.log(`Knowledge base saved to ${outputPath}`);
  console.log(
    `Sections: ${knowledgeBase.sections.length}, Homes: ${knowledgeBase.careHomes.length}, FAQs: ${knowledgeBase.faqs.length}`
  );
}

main().catch((error) => {
  console.error('Crawl failed:', error);
  process.exit(1);
});
