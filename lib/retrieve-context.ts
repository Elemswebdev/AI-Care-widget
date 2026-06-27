import knowledgeBase from '@/data/primecare-knowledge.json';
import type {
  KnowledgeCategory,
  KnowledgeSection,
  PrimeCareKnowledgeBase,
  RetrieveContextOptions,
  RetrieveContextResult,
  RetrievedContext,
} from './primecare-knowledge';

const DEFAULT_LIMIT = 5;
const DEFAULT_MIN_SCORE = 1;

export interface SearchStrategy {
  readonly name: 'keyword' | 'vector';
  search(
    query: string,
    sections: KnowledgeSection[],
    options: Required<Pick<RetrieveContextOptions, 'limit' | 'minScore'>> &
      Pick<RetrieveContextOptions, 'categories'>
  ): RetrievedContext[];
}

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenizeQuery(query: string): string[] {
  const stopWords = new Set([
    'the',
    'and',
    'for',
    'are',
    'but',
    'not',
    'you',
    'all',
    'can',
    'had',
    'her',
    'was',
    'one',
    'our',
    'out',
    'day',
    'get',
    'has',
    'him',
    'his',
    'how',
    'its',
    'may',
    'new',
    'now',
    'old',
    'see',
    'two',
    'way',
    'who',
    'did',
    'she',
    'use',
    'what',
    'when',
    'where',
    'which',
    'with',
    'about',
    'have',
    'this',
    'that',
    'from',
    'they',
    'been',
    'will',
    'would',
    'there',
    'their',
    'does',
    'into',
    'your',
    'need',
    'much',
  ]);

  return normalizeText(query)
    .split(' ')
    .filter((token) => token.length > 2 && !stopWords.has(token));
}

function scoreSection(section: KnowledgeSection, queryTokens: string[]): RetrievedContext | null {
  if (queryTokens.length === 0) {
    return null;
  }

  const searchableText = normalizeText(
    [section.title, section.content, section.keywords.join(' ')].join(' ')
  );

  const matchedKeywords: string[] = [];
  let score = 0;

  for (const token of queryTokens) {
    if (section.keywords.some((keyword) => keyword.includes(token) || token.includes(keyword))) {
      score += 3;
      matchedKeywords.push(token);
      continue;
    }

    if (normalizeText(section.title).includes(token)) {
      score += 4;
      matchedKeywords.push(token);
      continue;
    }

    if (searchableText.includes(token)) {
      score += 1;
      matchedKeywords.push(token);
    }
  }

  if (score === 0) {
    return null;
  }

  const coverageBoost = matchedKeywords.length / queryTokens.length;
  score += Math.round(coverageBoost * 2);

  return {
    section,
    score,
    matchedKeywords: [...new Set(matchedKeywords)],
  };
}

export class KeywordSearchStrategy implements SearchStrategy {
  readonly name = 'keyword' as const;

  search(
    query: string,
    sections: KnowledgeSection[],
    options: Required<Pick<RetrieveContextOptions, 'limit' | 'minScore'>> &
      Pick<RetrieveContextOptions, 'categories'>
  ): RetrievedContext[] {
    const queryTokens = tokenizeQuery(query);

    if (queryTokens.length === 0) {
      return [];
    }

    const filteredSections = options.categories?.length
      ? sections.filter((section) => options.categories!.includes(section.category))
      : sections;

    return filteredSections
      .map((section) => scoreSection(section, queryTokens))
      .filter((result): result is RetrievedContext => result !== null && result.score >= options.minScore)
      .sort((a, b) => b.score - a.score)
      .slice(0, options.limit);
  }
}

/**
 * Vector search can be added later by implementing SearchStrategy
 * and passing it to retrieveContext via the strategy option.
 */
export class VectorSearchStrategy implements SearchStrategy {
  readonly name = 'vector' as const;

  search(): RetrievedContext[] {
    throw new Error(
      'Vector search is not yet implemented. Use KeywordSearchStrategy or omit the strategy option.'
    );
  }
}

let cachedKnowledgeBase: PrimeCareKnowledgeBase | null = null;
let activeStrategy: SearchStrategy = new KeywordSearchStrategy();

function getKnowledgeBase(): PrimeCareKnowledgeBase {
  if (!cachedKnowledgeBase) {
    cachedKnowledgeBase = knowledgeBase as PrimeCareKnowledgeBase;
  }

  return cachedKnowledgeBase;
}

export function setSearchStrategy(strategy: SearchStrategy): void {
  activeStrategy = strategy;
}

export function getSearchStrategy(): SearchStrategy {
  return activeStrategy;
}

export function retrieveContext(
  question: string,
  options: RetrieveContextOptions = {}
): RetrieveContextResult {
  const limit = options.limit ?? DEFAULT_LIMIT;
  const minScore = options.minScore ?? DEFAULT_MIN_SCORE;
  const { categories } = options;

  const trimmedQuestion = question.trim();

  if (!trimmedQuestion) {
    return {
      query: trimmedQuestion,
      contexts: [],
      strategy: 'keyword',
    };
  }

  const sections = getKnowledgeBase().sections;
  const contexts = activeStrategy.search(trimmedQuestion, sections, {
    limit,
    minScore,
    categories,
  });

  return {
    query: trimmedQuestion,
    contexts,
    strategy: activeStrategy.name,
  };
}

export function retrieveContextText(
  question: string,
  options: RetrieveContextOptions = {}
): string {
  const result = retrieveContext(question, options);

  if (result.contexts.length === 0) {
    return '';
  }

  return result.contexts
    .map(({ section }) => `## ${section.title}\n${section.content}`)
    .join('\n\n');
}

export function getSectionsByCategory(category: KnowledgeCategory): KnowledgeSection[] {
  return getKnowledgeBase().sections.filter((section) => section.category === category);
}

export function getKnowledgeBaseData(): PrimeCareKnowledgeBase {
  return getKnowledgeBase();
}
