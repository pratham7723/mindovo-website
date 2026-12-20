export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  keywords: string[];
  publishedAt: string;
  updatedAt?: string;
  readTime: number;
  category: string;
  categorySlug: string;
  author: {
    name: string;
    role: string;
  };
}

export const blogCategories = [
  "Game Reviews",
  "How to Play",
  "Party Ideas",
  "Gifting Guides",
  "Wellness & Play",
] as const;

export const blogs: BlogPost[] = [
  {
    id: "bollywood-battle-card-game-review",
    slug: "bollywood-battle-card-game-review",
    title: "Bollywood Battle Card Game Review: Is It the Best Indian Party Game?",
    excerpt:
      "We put Bollywood Battle — Mindovo's cinematic trivia card game — through the ultimate party test. Here's everything you need to know before buying.",
    publishedAt: "2025-06-10",
    readTime: 7,
    category: "Game Reviews",
    categorySlug: "game-reviews",
    keywords: [
      "Bollywood Battle",
      "Bollywood battle card game",
      "Bollywood Battle review",
      "Bollywood party game India",
      "best Bollywood trivia game",
      "party games India",
      "Indian card game",
      "Mindovo Bollywood Battle",
    ],
    author: { name: "Mindovo Team", role: "Games & Play" },
    content: `<h2>What Is Bollywood Battle?</h2><p>Bollywood Battle is a fast-paced Bollywood trivia card game by <strong>Mindovo</strong> — a premium Indian games and puzzles brand based in Rajkot, Gujarat. It is designed for 3 to 12 players, ages 14 and above, and promises 30–45 minutes of non-stop cinematic entertainment.</p><p>The game packs <strong>220 premium linen-finish cards</strong> covering iconic Bollywood dialogues, songs, actors, scenes, and trivia across multiple difficulty levels — from Easy to Filmi Expert.</p><h2>Unboxing Experience</h2><p>First impressions matter, and Bollywood Battle nails it. The box is a stunning cinematic rigid black-and-gold case that feels premium right out of the wrapper. Inside you will find 220 linen-finish game cards, 2 card holder compartments, and a dedicated discard tray for smooth gameplay. It is the kind of packaging that makes gifting it to someone feel genuinely special — a far cry from the flimsy boxes most Indian party games come in.</p><h2>Three Game Modes</h2><p>Bollywood Battle has three distinct game modes that keep things fresh across multiple sessions. Classic Trivia has you answering Bollywood questions across four difficulty levels. Guess the Hook has you humming or describing a song without saying the film title. Dumb Charades has you miming iconic Bollywood movie titles without speaking a word.</p><h2>Who Is It Best For?</h2><p>Bollywood Battle is perfect for family get-togethers and house parties, office team-building game nights, Diwali and Holi festive celebrations, birthday parties for Bollywood enthusiasts, and anyone searching for the best party game in India. It works with 3 to 12 players and suits ages 14 and above.</p><h2>Verdict</h2><p>If you are looking for the best party card game in India that combines nostalgia, laughter, and genuine competition — Bollywood Battle is an easy recommendation. At ₹999, it delivers exceptional value for group entertainment that lasts for years. It currently holds a <strong>4.9/5 rating based on 42 verified customer reviews</strong>.</p><p><strong>Our Rating: 4.9 / 5 ⭐</strong></p>`,
  },
  {
    id: "best-party-games-india",
    slug: "best-party-games-india",
    title: "7 Best Party Games in India for Family Game Night (2025)",
    excerpt:
      "From Bollywood trivia to classic board games — here are the 7 best party games in India right now, ranked for groups, families, and office teams.",
    publishedAt: "2025-07-01",
    readTime: 8,
    category: "Party Ideas",
    categorySlug: "party-ideas",
    keywords: [
      "best party games India",
      "party games India",
      "family game night India",
      "party card games India",
      "Bollywood Battle card game",
      "indoor games for parties",
      "game night ideas India",
      "buy party games online India",
    ],
    author: { name: "Mindovo Team", role: "Games & Play" },
    content: `<h2>Why Party Games Matter More Than Ever</h2><p>In a world dominated by screens, the best party games in India are those that get people off their phones and into real conversation, laughter, and friendly competition. Whether it is a Diwali gathering, a birthday party, or a casual Sunday with family — the right game changes everything. Here are the 7 best party games available in India right now.</p><h2>1. Bollywood Battle by Mindovo — Best Overall Party Card Game</h2><p><strong>Price: ₹999 | Players: 3–12 | Age: 14+</strong></p><p>Bollywood Battle is the standout Indian party card game of 2025. With 220 premium linen-finish cards covering dialogues, songs, actors, and challenges across three game modes — it is endlessly replayable and works brilliantly for groups of all sizes. The cinematic rigid box makes it an instant gifting favourite too. It is the only Bollywood trivia card game in India with this level of card quality, game depth, and packaging polish. Rated 4.9/5 by Indian families and party hosts.</p><h2>2. Mindovo Jigsaw Puzzle — Best for Calm Evenings</h2><p><strong>Price: ₹799 | Players: 1–5 | Age: 8–99</strong></p><p>For game nights that call for something slower and more meditative, the Mindovo 300-Piece Jigsaw Puzzle is ideal. Its velvet-matte anti-glare finish eliminates eye strain under dining room lights — making long puzzle sessions genuinely relaxing.</p><h2>3. Dumb Charades — Classic Favourite</h2><p>A timeless Indian party game that requires zero investment. Works best with 6 or more players split into two teams. For a ready-to-play version with Bollywood-specific content, Bollywood Battle's built-in Dumb Charades mode is the upgraded alternative.</p><h2>4. Taboo by Hasbro — Best Import Party Game</h2><p><strong>Price: ~₹1,200 | Players: 4+ | Age: 13+</strong></p><p>Taboo is a word-guessing party game where you describe a word without using five forbidden clue words. It is excellent for English-speaking groups and adapts well to office parties.</p><h2>5. Codenames — Best Strategy Party Game</h2><p><strong>Price: ~₹1,500 | Players: 2–8 | Age: 14+</strong></p><p>Codenames is a word-association spy game where team captains give one-word clues to help their team identify secret agents. One of the best thinking-based party games in India.</p><h2>6. Jenga — Best Tactile Party Game</h2><p><strong>Price: ~₹800 | Players: 2+ | Age: 6+</strong></p><p>Jenga remains one of the most universally loved party games in India. Simple, tactile, and creates genuine suspense as the tower grows taller.</p><h2>7. UNO — Best Quick-Play Card Game</h2><p><strong>Price: ~₹350 | Players: 2–10 | Age: 7+</strong></p><p>UNO is the ultimate filler game — fast, social, and works across all age groups. A must-have in any game collection.</p><h2>Final Verdict</h2><p>For a premium, uniquely Indian party experience with the best production quality in its category — <strong>Bollywood Battle by Mindovo</strong> is the clear choice for the best party card game in India.</p>`,
  },
  {
    id: "how-to-play-bollywood-battle",
    slug: "how-to-play-bollywood-battle",
    title: "How to Play Bollywood Battle: Rules, Game Modes & Winning Tips",
    excerpt:
      "A complete step-by-step guide to playing Bollywood Battle by Mindovo — rules, setup, all three game modes, and pro tips to dominate game night.",
    publishedAt: "2025-06-25",
    readTime: 6,
    category: "How to Play",
    categorySlug: "how-to-play",
    keywords: [
      "how to play Bollywood Battle",
      "Bollywood Battle rules",
      "Bollywood Battle game modes",
      "Bollywood battle card game instructions",
      "Bollywood trivia card game",
      "Mindovo Bollywood Battle",
      "party game rules India",
    ],
    author: { name: "Mindovo Team", role: "Games & Play" },
    content: `<h2>What You Need to Get Started</h2><p>Before your first round of Bollywood Battle, you need the Bollywood Battle box with 220 premium linen-finish cards, 3 to 12 players (best enjoyed with 5 or more), and a flat surface for the two card holder compartments and the discard tray. No dice, no tokens, no app required — just the cards and your group's collective Bollywood knowledge.</p><h2>Setting Up the Game</h2><p>Place the two card holder compartments in the centre of the table. Shuffle the card deck and split it evenly between both holders. Set the discard tray at one end — this is where played cards go. Divide players into two teams of equal size, or play free-for-all with 3–5 players. The youngest player goes first.</p><h2>Game Mode 1: Classic Trivia</h2><p>The active player draws a card and reads a Bollywood trivia question aloud. Questions are categorised by difficulty from Easy (recent blockbusters) to Filmi Expert (only true Bollywood buffs). The opposing team answers first; a correct answer scores a point. An incorrect answer gives the active team a chance to steal.</p><h2>Game Mode 2: Guess the Hook</h2><p>One player draws a card and must hum, whistle, or describe a Bollywood song or dialogue — without saying the movie title or character name. Their team has 60 seconds to guess the correct film. Act out emotions and gestures freely — the more dramatic, the better the guesses.</p><h2>Game Mode 3: Dumb Charades</h2><p>The acting player draws a card showing a Bollywood film title and must mime the entire title without speaking. Their team guesses within 90 seconds. Start by signalling the number of words using fingers, then mime each word individually.</p><h2>Winning the Game</h2><p>The game ends when all cards have been played through once. The team or player with the most points wins. For shorter sessions, set a target score — first to 15 points wins — instead of playing through the full deck.</p><h2>Where to Buy Bollywood Battle</h2><p>Bollywood Battle is available directly at <a href="/products/bollywood-battle">mindovo.in/products/bollywood-battle</a> for ₹999. It ships across India and arrives in a premium cinematic rigid box — gift-ready with no additional wrapping needed.</p>`,
  },
  {
    id: "jigsaw-puzzle-benefits-adults",
    slug: "jigsaw-puzzle-benefits-adults",
    title: "5 Science-Backed Benefits of Jigsaw Puzzles for Adults",
    excerpt:
      "Jigsaw puzzles are not just for kids. Here are 5 research-backed reasons why completing a puzzle is one of the best things adults can do for their mind and wellbeing.",
    publishedAt: "2025-05-20",
    readTime: 5,
    category: "Wellness & Play",
    categorySlug: "wellness-play",
    keywords: [
      "jigsaw puzzle benefits adults",
      "jigsaw puzzle benefits India",
      "benefits of jigsaw puzzles",
      "screen-free activities adults India",
      "Mindovo jigsaw puzzle",
      "premium jigsaw puzzle India",
      "mindfulness activities India",
      "cognitive benefits puzzle",
    ],
    author: { name: "Mindovo Team", role: "Games & Play" },
    content: `<h2>Why Adults Should Do More Jigsaw Puzzles</h2><p>At Mindovo, we believe in the power of screen-free, hands-on play — not just for children, but for every adult who wants to reclaim focus, connection, and calm in an increasingly distracted world. Here are five science-backed benefits of jigsaw puzzles for adults that might surprise you.</p><h2>1. Improves Short-Term Memory</h2><p>Completing a jigsaw puzzle requires your brain to remember shapes, colours, and patterns — and then match them spatially across the puzzle board. Research in the Frontiers in Aging Neuroscience journal found that visual-spatial puzzle tasks significantly strengthen working memory in adults of all ages. The Mindovo 300-Piece Jigsaw Puzzle includes a zone-letter sorting system (A–F printed on the back of each piece) that actively engages this memory loop as you organise, recall, and fit pieces from different sections.</p><h2>2. Reduces Stress and Anxiety</h2><p>Puzzle solving triggers a state of flow — a deeply focused but mentally relaxed state where the brain is engaged but not overwhelmed. This is similar to meditation. The repetitive, gentle task of searching for and fitting pieces calms the nervous system and lowers cortisol levels. The velvet-matte anti-glare finish on the Mindovo Jigsaw Puzzle eliminates eye strain under artificial light — so your puzzle session stays relaxing from start to finish.</p><h2>3. Strengthens Problem-Solving Skills</h2><p>Jigsaw puzzles require constant strategic thinking: Do I sort by colour or shape? Do I build the border first? Which zone should I tackle next? This kind of flexible, goal-oriented thinking exercises the prefrontal cortex — the part of the brain responsible for planning and decision-making.</p><h2>4. Promotes Mindful Offline Connection</h2><p>One of the most underrated benefits of jigsaw puzzles is that they create genuine shared experiences. When two or three people sit around a puzzle together, they naturally talk, collaborate, and connect — without a screen in sight. In India especially, family puzzle nights are becoming a cherished alternative to passive TV watching.</p><h2>5. Boosts Dopamine Production</h2><p>Every time you fit a piece correctly, your brain releases a small amount of dopamine — the neurotransmitter associated with pleasure and motivation. This keeps you engaged, makes the experience rewarding, and leaves you feeling genuinely accomplished when the final piece snaps into place.</p><h2>Get Started with the Mindovo Jigsaw Puzzle</h2><p>The <a href="/products/jigsaw-puzzle">Mindovo 300-Piece Jigsaw Puzzle</a> is designed for adults and families: eco-friendly recycled blueboard pieces, velvet-matte anti-glare coating, a zone-letter sorting system, and a luxury rigid gift box with gold foil detailing. Available directly at <a href="/products/jigsaw-puzzle">mindovo.in</a> with pan-India delivery.</p>`,
  },
  {
    id: "mindovo-gift-guide",
    slug: "mindovo-gift-guide",
    title: "Mindovo Gift Guide: Best Games & Puzzles for Every Occasion",
    excerpt:
      "Looking for a memorable gift in India? Mindovo's premium games and puzzles make perfect gifts for birthdays, Diwali, housewarmings, and corporate events.",
    publishedAt: "2025-07-15",
    readTime: 5,
    category: "Gifting Guides",
    categorySlug: "gifting-guides",
    keywords: [
      "Mindovo gift guide",
      "best games to gift India",
      "Bollywood Battle gift",
      "jigsaw puzzle gift India",
      "party games gift India",
      "Diwali gift games India",
      "housewarming gift India",
      "corporate gifting games India",
      "premium gift box games",
    ],
    author: { name: "Mindovo Team", role: "Games & Play" },
    content: `<h2>Why Mindovo Makes the Perfect Gift</h2><p>In a world of generic gift cards and forgettable impulse buys, Mindovo products stand out for one simple reason: they create experiences, not just objects. Every Mindovo product is presented in premium rigid packaging — gold-foil stamped, gift-ready, and tactile in a way that makes the unboxing itself feel like an event.</p><h2>For Birthday Parties and House Parties: Bollywood Battle</h2><p><strong>₹999 | 3–12 Players | Ages 14+</strong></p><p>Bollywood Battle is the instant life-of-the-party gift. Hand it over at a birthday gathering and you can guarantee it gets opened on the spot. The cinematic black-and-gold rigid box has a wow unboxing factor that works brilliantly as a standalone gift or paired with something personal. Best for Bollywood fans, party hosts, film enthusiasts, and group households.</p><h2>For Housewarmings: Mindovo Jigsaw Puzzle</h2><p><strong>₹799 | 1–5 Players | Ages 8–99</strong></p><p>A luxury jigsaw puzzle is one of the most thoughtful housewarming gifts you can give. It signals that you want their new home to be filled with calm, beautiful moments. The Mindovo Jigsaw Puzzle's gold-foil gift box looks stunning under a gift table, and the velvet-matte anti-glare pieces make the puzzle session itself a pleasure. Best for new homeowners, families with children, couples, and design-conscious gifting.</p><h2>For Diwali and Festive Gifting</h2><p>Both Mindovo products are designed with festive gifting in mind. The premium rigid boxes eliminate the need for gift wrapping — just add a greeting card and you are done. They are appropriate for extended family gifting, colleague appreciation, and neighbour gifts. Bundle Bollywood Battle and the Jigsaw Puzzle together for a complete game night kit — a truly stand-out Diwali gift.</p><h2>For Corporate Events and Team Gifting</h2><p>Mindovo products work beautifully as corporate gifting items for Q4 events, team milestones, and client appreciation. They are premium, universally enjoyable, and carry a strong Made in India story. For bulk orders and corporate pricing, reach out at <a href="mailto:support@mindovo.in">support@mindovo.in</a>.</p><h2>Shop Mindovo Gifts</h2><p>Both products are available directly on <a href="/products">mindovo.in</a> with fast shipping across India. Bollywood Battle is available at ₹999 and the Mindovo Jigsaw Puzzle at ₹799.</p>`,
  },
];

export function getBlogBySlug(slug: string): BlogPost | undefined {
  return blogs.find((b) => b.slug === slug);
}

export function getRelatedBlogs(currentSlug: string, limit = 3): BlogPost[] {
  return blogs.filter((b) => b.slug !== currentSlug).slice(0, limit);
}
